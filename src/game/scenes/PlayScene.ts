import Phaser from 'phaser';
import { getLevelById, LEVELS } from '../../data/levels';
import { getChefRank, getEndlessTierParams, getRankTitle } from '../../data/ranks';
import { t } from '../../i18n';
import { getLocalizedLevel } from '../../i18n/levelsEn';
import { PlatformSDK } from '../../platform/PlatformSDK';
import type { ChallengeInfo } from '../../state/ChallengeManager';
import type { CharacterId, DecoyItem, IngredientItem, LevelConfig } from '../../types';
import { GAME_WIDTH, PHYSICS, PLAYABLE_HEIGHT, PLAYER_X } from '../config';
import type { GameBridge } from '../GameBridge';
import { createCollectibleToken, drawObstacleColumn, drawSkyAndBackdrop, getObstacleWidth } from '../systems/ArtRenderer';
import { createSeededRng, hashDateToSeed } from '../systems/DailySeed';
import { PlayerActor } from '../systems/PlayerActor';
import type { SoundManager } from '../systems/SoundManager';

interface ObstaclePair {
  x: number;
  baseGapY: number;
  gapY: number;
  gapHeight: number;
  moveAmplitude: number;
  moveSpeed: number;
  movePhase: number;
  topGfx: Phaser.GameObjects.Graphics;
  botGfx: Phaser.GameObjects.Graphics;
  passed: boolean;
}

type TokenKind = 'ingredient' | 'decoy' | 'recipe' | 'golden' | 'bonus_scroll' | 'shield' | 'magnet';

interface ActiveToken {
  container: Phaser.GameObjects.Container;
  x: number;
  baseY: number;
  y: number;
  kind: TokenKind;
  ingredient?: IngredientItem;
  decoy?: DecoyItem;
  radius: number;
  phase: number;
  collected: boolean;
}

interface WeatherDrop {
  gfx: Phaser.GameObjects.Graphics;
  x: number;
  y: number;
  vx: number;
  vy: number;
}

type SceneMode = 'idle' | 'ready' | 'playing' | 'crashing' | 'respawn_ready' | 'paused' | 'won' | 'ended';

export class PlayScene extends Phaser.Scene {
  private bridge!: GameBridge;
  private soundMgr!: SoundManager;

  private mode: SceneMode = 'idle';
  private modeBeforePause: SceneMode = 'playing';
  private isEndless = false;
  private currentLevel: LevelConfig = LEVELS[0];
  private currentCharId: CharacterId = 'be_gao';
  private isFirstRunPractice = false;

  // World layers
  private cloudLayer?: Phaser.GameObjects.Container;
  private farLayer?: Phaser.GameObjects.Container;
  private midLayer?: Phaser.GameObjects.Container;
  private groundTile?: Phaser.GameObjects.Container;
  private readyBanner?: Phaser.GameObjects.Container;
  private practiceCue?: Phaser.GameObjects.Text;
  private activeMaskGfx?: Phaser.GameObjects.Graphics;

  // Player state
  private player?: PlayerActor;
  private playerY = PLAYABLE_HEIGHT * 0.45;
  private playerVy = 0;
  private invincibilityTimer = 0;
  private respawnInputLockMs = 0;
  private trailCooldown = 0;

  // Power-ups & Second Chance (Endless Mode)
  private hasShield = false;
  private magnetTimerMs = 0;
  private endlessRevivedOnce = false;

  // Gameplay entities
  private obstacles: ObstaclePair[] = [];
  private tokens: ActiveToken[] = [];
  private weatherDrops: WeatherDrop[] = [];
  private distanceSinceLastSpawn = 0;
  private columnsSinceNeededItem = 0;
  private columnCounter = 0;

  // Story progression state
  private collectedIds: string[] = [];
  private recipeSpawned = false;
  private mistakes = 0;
  private canSkipCookingAnim = false;
  private victoryEmitted = false;

  // Endless 5-tier Sawtooth, Combo & Challenge state
  private endlessScore = 0;
  private endlessCombo = 0;
  private endlessMaxCombo = 0;
  private lastEndlessRankMin = 0;
  private currentEndlessBiomeId = 1;
  private currentEndlessBiomeLabel = '';
  private activeChallenge: ChallengeInfo | null = null;
  private challengeBeaten = false;
  private dailyDateKey: string | null = null;
  private rng: () => number = Math.random;
  private runDurationSec = 0;

  // Weather wind cycle
  private elapsedTime = 0;
  private windGustActive = false;
  private windDirection = 1;
  private lastWindNotice = '';

  constructor() {
    super({ key: 'PlayScene' });
  }

  init(data: { bridge: GameBridge; soundMgr: SoundManager }): void {
    this.bridge = data.bridge;
    this.soundMgr = data.soundMgr;
  }

  preload(): void {
    for (const lvl of LEVELS) {
      this.load.image(`dish_${lvl.id}`, lvl.dishImage);
    }
  }

  create(): void {
    this.bridge.registerSceneHandlers({
      startLevel: (levelId, charId, isFirstRun) => this.setupRun(getLocalizedLevel(getLevelById(levelId)), charId, false, isFirstRun, null, null),
      startEndless: (charId, challenge, dailyDateKey) => this.setupRun(getLocalizedLevel(LEVELS[0]), charId, true, false, challenge, dailyDateKey),
      reviveEndless: () => this.performEndlessRevive(),
      setPaused: (paused) => this.setPausedState(paused),
      stopToIdle: () => this.clearToIdle()
    });

    this.input.on('pointerdown', () => this.handleTapInput());
    this.input.keyboard?.on('keydown-SPACE', (ev: KeyboardEvent) => {
      ev.preventDefault();
      this.handleTapInput();
    });
    this.input.keyboard?.on('keydown-UP', (ev: KeyboardEvent) => {
      ev.preventDefault();
      this.handleTapInput();
    });

    this.renderBackdrop(LEVELS[0]);
  }

  private clearObstaclesAndTokens(): void {
    this.obstacles.forEach((o) => {
      o.topGfx.destroy();
      o.botGfx.destroy();
    });
    this.obstacles = [];

    this.tokens.forEach((t) => t.container.destroy());
    this.tokens = [];
  }

  private clearWorld(): void {
    this.time.removeAllEvents();
    this.clearObstaclesAndTokens();

    this.weatherDrops.forEach((w) => w.gfx.destroy());
    this.weatherDrops = [];

    this.player?.destroy();
    this.player = undefined;

    this.readyBanner?.destroy();
    this.readyBanner = undefined;

    this.practiceCue?.destroy();
    this.practiceCue = undefined;

    this.activeMaskGfx?.destroy();
    this.activeMaskGfx = undefined;

    this.cloudLayer = undefined;
    this.farLayer = undefined;
    this.midLayer = undefined;
    this.groundTile = undefined;

    this.children.removeAll(true);
  }

  private renderBackdrop(level: LevelConfig): void {
    this.clearWorld();
    const layers = drawSkyAndBackdrop(this, level);
    this.cloudLayer = layers.cloudLayer;
    this.farLayer = layers.farLayer;
    this.midLayer = layers.midLayer;
    this.groundTile = layers.groundTile;
    this.groundTile.setDepth(20);
  }

  private swapBiomeMidFlight(newLevel: LevelConfig): void {
    this.currentLevel = newLevel;
    this.soundMgr.setBgmRegion(newLevel.regionGroup);

    this.cloudLayer?.destroy();
    this.farLayer?.destroy();
    this.midLayer?.destroy();
    this.groundTile?.destroy();

    this.children.list.slice().forEach((child) => {
      if (child instanceof Phaser.GameObjects.Graphics && child.depth === 0) {
        child.destroy();
      }
    });

    const layers = drawSkyAndBackdrop(this, newLevel);
    this.cloudLayer = layers.cloudLayer;
    this.farLayer = layers.farLayer;
    this.midLayer = layers.midLayer;
    this.groundTile = layers.groundTile;
    this.groundTile.setDepth(20);

    this.weatherDrops.forEach((w) => w.gfx.destroy());
    this.weatherDrops = [];
    this.initWeatherParticles(newLevel);

    const flash = this.add.rectangle(GAME_WIDTH / 2, PLAYABLE_HEIGHT / 2, GAME_WIDTH, PLAYABLE_HEIGHT, 0xffe8a3, 0.36).setDepth(55);
    this.tweens.add({
      targets: flash,
      alpha: 0,
      duration: 550,
      ease: 'Sine.easeOut',
      onComplete: () => flash.destroy()
    });
  }

  private clearToIdle(): void {
    this.mode = 'idle';
    this.soundMgr.stopBgm();
    PlatformSDK.gameplayStop();
    this.renderBackdrop(this.currentLevel);
  }

  private setPausedState(paused: boolean): void {
    if (paused && (this.mode === 'playing' || this.mode === 'ready' || this.mode === 'respawn_ready')) {
      this.modeBeforePause = this.mode;
      this.mode = 'paused';
      PlatformSDK.gameplayStop();
    } else if (!paused && this.mode === 'paused') {
      this.mode = this.modeBeforePause;
      if (this.mode === 'playing') PlatformSDK.gameplayStart();
    }
  }

  private rand(): number {
    return this.rng();
  }

  private randInt(min: number, max: number): number {
    if (max <= min) return min;
    return min + Math.floor(this.rand() * (max - min + 1));
  }

  private setupRun(
    level: LevelConfig,
    charId: CharacterId,
    isEndless: boolean,
    isFirstRun: boolean,
    challenge: ChallengeInfo | null,
    dailyDateKey: string | null
  ): void {
    this.currentLevel = level;
    this.currentCharId = charId;
    this.isEndless = isEndless;
    this.isFirstRunPractice = isFirstRun && !isEndless;
    this.dailyDateKey = isEndless ? dailyDateKey : null;
    this.rng = isEndless && dailyDateKey ? createSeededRng(hashDateToSeed(dailyDateKey)) : Math.random;
    this.runDurationSec = 0;

    this.collectedIds = [];
    this.recipeSpawned = false;
    this.mistakes = 0;
    this.canSkipCookingAnim = false;
    this.victoryEmitted = false;

    this.hasShield = false;
    this.magnetTimerMs = 0;
    this.endlessRevivedOnce = false;

    this.endlessScore = 0;
    this.endlessCombo = 0;
    this.endlessMaxCombo = 0;
    this.lastEndlessRankMin = 0;
    this.currentEndlessBiomeId = 1;
    this.currentEndlessBiomeLabel = getEndlessTierParams(0).biomeLabel;
    this.activeChallenge = isEndless ? challenge : null;
    this.challengeBeaten = false;

    this.distanceSinceLastSpawn = this.isFirstRunPractice ? -25 : 65;
    this.columnsSinceNeededItem = 0;
    this.columnCounter = 0;
    this.elapsedTime = 0;
    this.invincibilityTimer = 0;
    this.respawnInputLockMs = 0;
    this.windGustActive = false;
    this.lastWindNotice = '';

    this.renderBackdrop(level);
    this.initWeatherParticles(level);

    this.playerY = PLAYABLE_HEIGHT * 0.44;
    this.playerVy = 0;
    this.player = new PlayerActor(this, PLAYER_X, this.playerY, charId, !isEndless && level.id === 1);
    this.player.setDepth(30);

    const endlessTitle = challenge
      ? t('canvasChallengeTitle', { score: challenge.targetScore, name: challenge.challengerName.toUpperCase() })
      : this.dailyDateKey
        ? t('canvasDailyTitle', { date: this.dailyDateKey })
        : t('canvasEndlessTitle');
    const endlessSubtitle = challenge
      ? t('canvasChallengeSub')
      : this.dailyDateKey
        ? t('canvasDailySub')
        : t('canvasEndlessSub');

    this.readyBanner = this.createBanner(
      this.isFirstRunPractice ? t('canvasTapFirst') : isEndless ? endlessTitle : t('canvasTapStart'),
      this.isFirstRunPractice ? t('canvasTapFirstHint') : isEndless ? endlessSubtitle : level.mechanicHint
    );
    this.readyBanner.setDepth(40);

    this.mode = 'ready';
    this.emitHudState();
  }

  /** Second Chance revive in Endless Mode: clears runway, keeps score & combo, enters safe hover */
  private performEndlessRevive(): void {
    if (!this.isEndless || this.mode !== 'ended') return;
    this.endlessRevivedOnce = true;

    this.clearObstaclesAndTokens();
    this.distanceSinceLastSpawn = 45;
    this.playerY = PLAYABLE_HEIGHT * 0.44;
    this.playerVy = 0;
    this.windGustActive = false;
    this.lastWindNotice = '';

    this.player?.destroy();
    this.player = new PlayerActor(this, PLAYER_X, this.playerY, this.currentCharId, false);
    this.player.setDepth(30);
    this.player.setPowerupVisuals(this.hasShield, this.magnetTimerMs > 0);

    this.readyBanner?.destroy();
    this.readyBanner = this.createBanner(
      t('canvasTapStart'),
      t('reviveTitle')
    );
    this.readyBanner.setDepth(40);

    this.respawnInputLockMs = 220;
    this.mode = 'respawn_ready';
    this.emitHudState();
  }

  private createBanner(titleText: string, subtitleText: string): Phaser.GameObjects.Container {
    const c = this.add.container(GAME_WIDTH / 2, PLAYABLE_HEIGHT * 0.62);

    const ripple = this.add.circle(0, -108, 22, 0xffe07d, 0.32);
    ripple.setStrokeStyle(3, 0xffe07d, 0.9);
    this.tweens.add({
      targets: ripple,
      scaleX: 1.9,
      scaleY: 1.9,
      alpha: 0,
      duration: 950,
      repeat: -1,
      ease: 'Cubic.easeOut'
    });

    const tapRing = this.add.circle(0, -108, 26, 0x261a12, 0.55);
    tapRing.setStrokeStyle(2.5, 0xffe07d, 1);

    const tapHand = this.add
      .text(2, -106, '👆', {
        fontSize: '30px',
        fontFamily: 'Segoe UI Emoji, Apple Color Emoji, sans-serif'
      })
      .setOrigin(0.5);

    this.tweens.add({
      targets: tapHand,
      y: -98,
      scaleX: 0.92,
      scaleY: 0.92,
      duration: 460,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut'
    });

    const bg = this.add.graphics();
    bg.fillStyle(0x261a12, 0.9);
    bg.fillRoundedRect(-190, -52, 380, 126, 18);
    bg.lineStyle(2.5, 0xf2c14e, 0.95);
    bg.strokeRoundedRect(-190, -52, 380, 126, 18);

    const pill = this.add.graphics();
    pill.fillStyle(0xc9352b, 1);
    pill.fillRoundedRect(-162, -40, 324, 34, 17);
    pill.lineStyle(1.5, 0xffe07d, 1);
    pill.strokeRoundedRect(-162, -40, 324, 34, 17);

    const title = this.add
      .text(0, -23, titleText, {
        fontSize: '13.5px',
        fontStyle: 'bold',
        color: '#fff8e1',
        fontFamily: 'Be Vietnam Pro, Segoe UI, sans-serif'
      })
      .setOrigin(0.5);

    const hint = this.add
      .text(0, 26, subtitleText, {
        fontSize: '12px',
        color: '#fff6e3',
        align: 'center',
        wordWrap: { width: 344 },
        lineSpacing: 4,
        fontFamily: 'Be Vietnam Pro, Segoe UI, sans-serif'
      })
      .setOrigin(0.5);

    this.tweens.add({
      targets: [pill, title],
      scaleX: 1.03,
      scaleY: 1.03,
      duration: 600,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut'
    });

    c.add([ripple, tapRing, tapHand, bg, pill, title, hint]);
    return c;
  }

  private initWeatherParticles(level: LevelConfig): void {
    const count =
      level.weatherVisual === 'rain' ? 42 : level.weatherVisual === 'wind' || level.weatherVisual === 'lantern_breeze' ? 18 : 14;

    for (let i = 0; i < count; i++) {
      const g = this.add.graphics();
      g.setDepth(25);
      let vx = -30;
      let vy = 20;

      if (level.weatherVisual === 'rain') {
        g.lineStyle(1.5, 0xd4e6ff, 0.55);
        g.lineBetween(0, 0, -5, 16);
        vx = -95;
        vy = 390 + Math.random() * 120;
      } else if (level.weatherVisual === 'wind') {
        g.fillStyle(0x7eb85c, 0.72);
        g.fillEllipse(0, 0, 10, 4);
        vx = -(150 + Math.random() * 90);
        vy = 22 + Math.random() * 40;
      } else if (level.weatherVisual === 'petals') {
        g.fillStyle(0xeb4b2f, 0.8);
        g.fillEllipse(0, 0, 8, 5);
        vx = -(45 + Math.random() * 35);
        vy = 40 + Math.random() * 35;
      } else if (level.weatherVisual === 'lantern_breeze') {
        g.fillStyle(0xffd666, 0.65);
        g.fillCircle(0, 0, 2.5);
        vx = -(30 + Math.random() * 35);
        vy = -12 - Math.random() * 18;
      } else {
        g.fillStyle(0xfff4d9, 0.28);
        g.fillCircle(0, 0, 2 + Math.random() * 2.5);
        vx = -(22 + Math.random() * 24);
        vy = -8 + Math.random() * 16;
      }

      const drop: WeatherDrop = {
        gfx: g,
        x: Math.random() * GAME_WIDTH,
        y: Math.random() * PLAYABLE_HEIGHT,
        vx,
        vy
      };
      g.setPosition(drop.x, drop.y);
      this.weatherDrops.push(drop);
    }
  }

  private handleTapInput(): void {
    if (this.mode === 'won' && this.canSkipCookingAnim && !this.victoryEmitted) {
      this.finishVictoryFlow();
      return;
    }

    if (this.mode === 'ready') {
      this.mode = 'playing';
      this.readyBanner?.destroy();
      this.readyBanner = undefined;
      PlatformSDK.gameplayStart();
      this.soundMgr.startBgm(this.currentLevel.regionGroup);

      if (this.isFirstRunPractice) {
        this.practiceCue = this.add
          .text(GAME_WIDTH / 2, PLAYABLE_HEIGHT - 44, t('canvasPracticeCue'), {
            fontSize: '12px',
            fontStyle: 'bold',
            color: '#fff9e6',
            backgroundColor: '#2b1e16cc',
            padding: { x: 10, y: 6 },
            fontFamily: 'Be Vietnam Pro, Segoe UI, sans-serif'
          })
          .setOrigin(0.5)
          .setDepth(35);

        this.time.delayedCall(3800, () => {
          if (this.practiceCue) {
            this.tweens.add({
              targets: this.practiceCue,
              alpha: 0,
              duration: 450,
              onComplete: () => {
                this.practiceCue?.destroy();
                this.practiceCue = undefined;
              }
            });
          }
        });
      }

      this.flap();
      return;
    }

    if (this.mode === 'respawn_ready') {
      if (this.respawnInputLockMs > 0) return;

      this.mode = 'playing';
      this.readyBanner?.destroy();
      this.readyBanner = undefined;
      this.invincibilityTimer = PHYSICS.invincibilityMs;
      PlatformSDK.gameplayStart();
      this.soundMgr.startBgm(this.currentLevel.regionGroup);
      this.flap();
      return;
    }

    if (this.mode === 'playing') {
      this.flap();
    }
  }

  private flap(): void {
    this.playerVy = PHYSICS.flapVelocity;
    this.player?.playFlap();
    this.soundMgr.playFlap();
    this.spawnBreezePuff(PLAYER_X - 18, this.playerY + 4, 0xd8f3b2, 3);
  }

  private getComboMultiplier(): number {
    if (this.endlessCombo >= 6) return 3;
    if (this.endlessCombo >= 3) return 2;
    return 1;
  }

  /** Portal-grade visual juice: crisp floating score/effect popup at pickup location */
  private spawnFloatingText(x: number, y: number, text: string, color = '#ffe875'): void {
    const label = this.add
      .text(x, y - 10, text, {
        fontSize: '16px',
        fontStyle: 'bold',
        color,
        stroke: '#2b150a',
        strokeThickness: 4,
        fontFamily: 'Be Vietnam Pro, Segoe UI, sans-serif'
      })
      .setOrigin(0.5)
      .setDepth(45);

    this.tweens.add({
      targets: label,
      y: y - 56,
      alpha: 0,
      scaleX: 1.15,
      scaleY: 1.15,
      duration: 680,
      ease: 'Cubic.easeOut',
      onComplete: () => label.destroy()
    });
  }

  update(_time: number, deltaMs: number): void {
    const dt = Math.min(deltaMs / 1000, 0.05);

    if (this.mode === 'idle' || this.mode === 'paused' || this.mode === 'won' || this.mode === 'ended') {
      return;
    }

    this.elapsedTime += dt;
    this.updateWeather(dt);

    if (this.mode === 'crashing') {
      this.player?.updateFlight(deltaMs, 0, this.elapsedTime, false);
      return;
    }

    if (this.mode === 'ready' || this.mode === 'respawn_ready') {
      if (this.respawnInputLockMs > 0) {
        this.respawnInputLockMs = Math.max(0, this.respawnInputLockMs - deltaMs);
      }
      if (this.player) {
        this.playerY = PLAYABLE_HEIGHT * 0.44 + Math.sin(this.elapsedTime * 4.0) * 8;
        this.player.setPosition(PLAYER_X, this.playerY);
        this.player.setAlpha(1);
        this.player.updateFlight(deltaMs, 0, this.elapsedTime, true);
      }
      this.scrollParallax(34 * dt);
      return;
    }

    // Update Magnet timer
    this.runDurationSec += dt;
    if (this.magnetTimerMs > 0) {
      const prevSec = Math.ceil(this.magnetTimerMs / 1000);
      this.magnetTimerMs = Math.max(0, this.magnetTimerMs - deltaMs);
      const nextSec = Math.ceil(this.magnetTimerMs / 1000);
      if (nextSec !== prevSec) {
        this.player?.setPowerupVisuals(this.hasShield, this.magnetTimerMs > 0);
        this.emitHudState();
      }
    }

    const tierParams = this.isEndless ? getEndlessTierParams(this.endlessScore) : null;
    const speed = tierParams ? tierParams.scrollSpeed : this.currentLevel.scrollSpeed;

    this.scrollParallax(speed * dt);
    this.updateWindGust(tierParams ? tierParams.allowWind : this.currentLevel.weatherEffect === 'wind');

    let gravity = PHYSICS.gravity;
    if (!this.isEndless && this.currentLevel.weatherEffect === 'rain') {
      gravity += PHYSICS.rainExtraGravity;
    }

    let windForce = 0;
    if (this.windGustActive) {
      windForce = this.windDirection * PHYSICS.windGustVerticalForce;
    }

    this.playerVy = Math.min(PHYSICS.maxFallSpeed, this.playerVy + (gravity + windForce) * dt);
    this.playerY += this.playerVy * dt;

    if (this.playerY < 32) {
      this.playerY = 32;
      this.playerVy = Math.max(0, this.playerVy);
    }

    if (this.invincibilityTimer > 0) {
      this.invincibilityTimer = Math.max(0, this.invincibilityTimer - deltaMs);
      if (this.player) {
        this.player.setAlpha(Math.floor(this.invincibilityTimer / 90) % 2 === 0 ? 0.5 : 1);
      }
    } else if (this.player) {
      this.player.setAlpha(1);
    }

    if (this.player) {
      this.player.setPosition(PLAYER_X, this.playerY);
      this.player.updateFlight(deltaMs, this.playerVy, this.elapsedTime, false);
    }

    this.trailCooldown -= dt;
    if (this.trailCooldown <= 0) {
      this.trailCooldown = 0.13;
      const trailColor = this.isEndless && this.getComboMultiplier() >= 2 ? 0xffd24c : 0xfff7dc;
      this.spawnBreezePuff(PLAYER_X - 18, this.playerY + 4, trailColor, 1);
    }

    if (this.playerY + PHYSICS.playerHitboxRadius >= PLAYABLE_HEIGHT) {
      if (this.tryConsumeShield()) {
        this.playerY = PLAYABLE_HEIGHT - 44;
        this.playerVy = -260;
      } else {
        this.handleCrash();
        return;
      }
    }

    const spacing = tierParams ? tierParams.columnSpacing : this.currentLevel.columnSpacing;
    this.distanceSinceLastSpawn += speed * dt;
    if (this.distanceSinceLastSpawn >= spacing) {
      this.distanceSinceLastSpawn = 0;
      this.spawnObstacleAndTokens();
    }

    const obsWidth = getObstacleWidth();
    for (let i = this.obstacles.length - 1; i >= 0; i--) {
      const o = this.obstacles[i];
      o.x -= speed * dt;

      if (o.moveAmplitude > 0) {
        o.gapY = o.baseGapY + Math.sin(this.elapsedTime * o.moveSpeed + o.movePhase) * o.moveAmplitude;
        this.redrawObstaclePair(o);
      } else {
        o.topGfx.x = o.x;
        o.botGfx.x = o.x;
      }

      if (!o.passed && o.x + obsWidth / 2 < PLAYER_X) {
        o.passed = true;
        if (this.isEndless) {
          this.addEndlessPoints(1);
        }
      }

      if (this.invincibilityTimer <= 0 && this.checkObstacleHit(o, obsWidth)) {
        if (!this.tryConsumeShield()) {
          this.handleCrash();
          return;
        }
      }

      if (o.x < -obsWidth - 30) {
        o.topGfx.destroy();
        o.botGfx.destroy();
        this.obstacles.splice(i, 1);
      }
    }

    for (let i = this.tokens.length - 1; i >= 0; i--) {
      const tkn = this.tokens[i];
      tkn.x -= speed * dt;

      // Magnet pulls safe helpful tokens smoothly toward player (never pulls decoys!)
      const isMagnetEligible =
        this.magnetTimerMs > 0 &&
        (tkn.kind === 'ingredient' || tkn.kind === 'golden' || tkn.kind === 'bonus_scroll');
      if (isMagnetEligible && !tkn.collected) {
        const dx = PLAYER_X - tkn.x;
        const dy = this.playerY - tkn.baseY;
        const dist = Math.hypot(dx, dy);
        if (dist < 190 && dist > 1) {
          const pull = 320 * dt;
          tkn.x += (dx / dist) * pull;
          tkn.baseY += (dy / dist) * pull;
        }
      }

      tkn.y = tkn.baseY + Math.sin(this.elapsedTime * 3.4 + tkn.phase) * 7;
      tkn.container.setPosition(tkn.x, tkn.y);

      if (!tkn.collected) {
        const dx = tkn.x - PLAYER_X;
        const dy = tkn.y - this.playerY;
        const hitDist = tkn.radius + PHYSICS.playerHitboxRadius + 6;
        if (dx * dx + dy * dy <= hitDist * hitDist) {
          this.handleTokenCollect(tkn);
          if (this.mode !== 'playing') return;
        }
      }

      if (tkn.collected || tkn.x < -60) {
        tkn.container.destroy();
        this.tokens.splice(i, 1);
      }
    }
  }

  private tryConsumeShield(): boolean {
    if (!this.hasShield) return false;
    this.hasShield = false;
    this.invincibilityTimer = 1550;
    this.player?.setPowerupVisuals(false, this.magnetTimerMs > 0);
    this.soundMgr.playShieldBreak();
    this.cameras.main.shake(140, 0.008);
    this.spawnBreezePuff(PLAYER_X, this.playerY, 0xffe066, 18);
    this.spawnFloatingText(PLAYER_X, this.playerY, '🛡️!', '#ffe875');
    this.bridge.emitToast(t('toastShieldSaved'), 'good');
    this.emitHudState();
    return true;
  }

  private scrollParallax(dx: number): void {
    if (this.cloudLayer) {
      this.cloudLayer.x -= dx * 0.1;
      if (this.cloudLayer.x <= -GAME_WIDTH) this.cloudLayer.x += GAME_WIDTH;
    }
    if (this.farLayer) {
      this.farLayer.x -= dx * 0.22;
      if (this.farLayer.x <= -GAME_WIDTH) this.farLayer.x += GAME_WIDTH;
    }
    if (this.midLayer) {
      this.midLayer.x -= dx * 0.5;
      if (this.midLayer.x <= -GAME_WIDTH) this.midLayer.x += GAME_WIDTH;
    }
    if (this.groundTile) {
      this.groundTile.x -= dx;
      if (this.groundTile.x <= -GAME_WIDTH) this.groundTile.x += GAME_WIDTH;
    }
  }

  private updateWeather(dt: number): void {
    const gustMul = this.windGustActive ? 1.9 : 1;
    for (const d of this.weatherDrops) {
      d.x += d.vx * gustMul * dt;
      d.y += d.vy * dt;
      if (d.x < -20) d.x = GAME_WIDTH + 15;
      if (d.y > PLAYABLE_HEIGHT + 10) {
        d.y = -15;
        d.x = Math.random() * (GAME_WIDTH + 60);
      }
      if (d.y < -25) {
        d.y = PLAYABLE_HEIGHT - 10;
      }
      d.gfx.setPosition(d.x, d.y);
    }
  }

  private updateWindGust(allowWind: boolean): void {
    if (!allowWind) {
      if (this.windGustActive || this.lastWindNotice) {
        this.windGustActive = false;
        this.lastWindNotice = '';
        this.emitHudState();
      }
      return;
    }

    const cycle = this.elapsedTime % 9.5;
    const telegraph = cycle >= 4.8 && cycle < 5.8;
    const nowActive = cycle >= 5.8 && cycle <= 8.5;

    if (telegraph && this.lastWindNotice !== t('toastWindSoon')) {
      this.windGustActive = false;
      this.lastWindNotice = t('toastWindSoon');
      this.emitHudState();
      return;
    }

    if (nowActive !== this.windGustActive) {
      this.windGustActive = nowActive;
      if (nowActive) {
        this.windDirection = Math.sin(this.elapsedTime) >= 0 ? -1 : 1;
        this.lastWindNotice = this.windDirection < 0 ? t('toastWindUp') : t('toastWindDown');
        this.emitHudState();
      } else {
        this.lastWindNotice = '';
        this.emitHudState();
      }
    }
  }

  private spawnObstacleAndTokens(): void {
    this.columnCounter += 1;

    const storyAssistGap = !this.isEndless ? (this.mistakes >= 5 ? 22 : this.mistakes >= 3 ? 14 : 0) : 0;
    const tierParams = this.isEndless ? getEndlessTierParams(this.endlessScore) : null;

    const gapHeight = tierParams ? tierParams.gapHeight : this.currentLevel.gapHeight + storyAssistGap;
    const minCenter = 128 + gapHeight / 2;
    const maxCenter = PLAYABLE_HEIGHT - 96 - gapHeight / 2;
    const baseGapY = this.randInt(Math.round(minCenter), Math.round(maxCenter));

    let moveAmplitude = 0;
    if (tierParams) {
      if (tierParams.movingChance > 0 && this.rand() < tierParams.movingChance) {
        moveAmplitude = tierParams.tier >= 4 ? 32 : 24;
      }
    } else if (this.currentLevel.movingObstacles && this.columnCounter >= 2) {
      moveAmplitude = this.currentLevel.id === 10 ? 32 : 26;
    }

    const safeBaseGapY = Phaser.Math.Clamp(baseGapY, minCenter + moveAmplitude, maxCenter - moveAmplitude);

    const spawnX = GAME_WIDTH + 54;
    const pair: ObstaclePair = {
      x: spawnX,
      baseGapY: safeBaseGapY,
      gapY: safeBaseGapY,
      gapHeight,
      moveAmplitude,
      moveSpeed: 1.45 + (this.columnCounter % 3) * 0.22,
      movePhase: this.columnCounter * 1.3,
      topGfx: this.add.graphics(),
      botGfx: this.add.graphics(),
      passed: false
    };

    this.redrawObstaclePair(pair);
    this.obstacles.push(pair);

    if (this.isEndless && tierParams) {
      this.spawnEndlessTokens(spawnX, safeBaseGapY, gapHeight, tierParams);
      return;
    }

    if (this.collectedIds.length >= this.currentLevel.ingredients.length) {
      const hasActiveRecipe = this.tokens.some((tk) => tk.kind === 'recipe' && !tk.collected);
      if (!hasActiveRecipe) {
        this.recipeSpawned = true;
        this.spawnToken(spawnX, safeBaseGapY, 'recipe');
        this.emitHudState();
      }
      return;
    }

    this.spawnStoryTokens(spawnX, safeBaseGapY, gapHeight);
  }

  private spawnEndlessTokens(
    x: number,
    gapY: number,
    gapHeight: number,
    tierParams: ReturnType<typeof getEndlessTierParams>
  ): void {
    // Occasional Shield or Magnet power-up (starting around column 4)
    if (this.columnCounter >= 4 && this.columnCounter % 7 === 0) {
      const spawnShield = !this.hasShield && this.rand() < 0.55;
      this.spawnToken(x, gapY, spawnShield ? 'shield' : 'magnet');
      return;
    }

    const randomLevel = getLocalizedLevel(LEVELS[this.randInt(0, LEVELS.length - 1)]);
    const ing = randomLevel.ingredients[this.randInt(0, randomLevel.ingredients.length - 1)];

    if (tierParams.allowBonusScroll && this.columnCounter % 5 === 0) {
      const edgeOffset = (this.rand() < 0.5 ? -1 : 1) * Math.min(58, gapHeight * 0.32);
      this.spawnToken(x, gapY + edgeOffset, 'bonus_scroll');
      return;
    }

    const spawnGolden = tierParams.allowGolden && this.rand() < 0.34;
    const spawnDecoy = tierParams.allowDecoys && this.rand() < 0.36;

    const allDecoys = LEVELS.flatMap((l) => getLocalizedLevel(l).decoys);
    const randomDecoy = allDecoys[this.randInt(0, allDecoys.length - 1)];

    if (spawnGolden && spawnDecoy && randomDecoy) {
      const offset = Math.min(56, gapHeight * 0.3);
      const topReward = this.rand() < 0.5;
      this.spawnToken(x, topReward ? gapY - offset : gapY + offset, 'golden', ing);
      this.spawnToken(x + 10, topReward ? gapY + offset : gapY - offset, 'decoy', undefined, randomDecoy);
    } else if (spawnGolden) {
      const offset = (this.rand() < 0.5 ? -1 : 1) * Math.min(54, gapHeight * 0.29);
      this.spawnToken(x, gapY + offset, 'golden', ing);
    } else if (spawnDecoy && randomDecoy) {
      const offset = Math.min(50, gapHeight * 0.27);
      const topIng = this.rand() < 0.5;
      this.spawnToken(x, topIng ? gapY - offset * 0.65 : gapY + offset * 0.65, 'ingredient', ing);
      this.spawnToken(x + 10, topIng ? gapY + offset : gapY - offset, 'decoy', undefined, randomDecoy);
    } else {
      const jitter = this.randInt(-20, 20);
      this.spawnToken(x, gapY + jitter, 'ingredient', ing);
    }
  }

  private spawnStoryTokens(x: number, gapY: number, gapHeight: number): void {
    const level = this.currentLevel;
    const remaining = level.ingredients.filter((ing) => !this.collectedIds.includes(ing.id));
    if (remaining.length === 0) return;

    const assistActive = this.mistakes >= 3;
    this.columnsSinceNeededItem += 1;
    const nextOrderedIng = remaining[0];
    const shouldGuaranteeNeeded = assistActive || this.columnsSinceNeededItem >= 2 || this.columnCounter === 1;

    let chosenIng: IngredientItem | null = null;
    if (level.requireOrder) {
      if (shouldGuaranteeNeeded || Math.random() < 0.72) {
        chosenIng = nextOrderedIng;
        this.columnsSinceNeededItem = 0;
      } else if (remaining.length > 1) {
        chosenIng = remaining[Phaser.Math.Between(1, remaining.length - 1)];
      } else {
        chosenIng = nextOrderedIng;
        this.columnsSinceNeededItem = 0;
      }
    } else {
      if (shouldGuaranteeNeeded || Math.random() < 0.82) {
        chosenIng = remaining[Phaser.Math.Between(0, remaining.length - 1)];
        this.columnsSinceNeededItem = 0;
      }
    }

    const hasDecoys = level.decoys.length > 0;
    const decoyChance = assistActive ? 0.25 : 0.45;
    const spawnDecoyThisColumn = hasDecoys && this.columnCounter >= 2 && Math.random() < decoyChance;

    if (chosenIng && spawnDecoyThisColumn) {
      const offset = Math.min(54, gapHeight * 0.28);
      const ingOnTop = Math.random() < 0.5;
      const ingY = ingOnTop ? gapY - offset : gapY + offset;
      const decY = ingOnTop ? gapY + offset : gapY - offset;
      const decoy = level.decoys[Phaser.Math.Between(0, level.decoys.length - 1)];

      this.spawnToken(x, ingY, 'ingredient', chosenIng);
      this.spawnToken(x + 8, decY, 'decoy', undefined, decoy);
    } else if (chosenIng) {
      const jitter = Phaser.Math.Between(-22, 22);
      this.spawnToken(x, gapY + jitter, 'ingredient', chosenIng);
    } else if (spawnDecoyThisColumn) {
      const offset = (Math.random() < 0.5 ? -1 : 1) * Math.min(48, gapHeight * 0.26);
      const decoy = level.decoys[Phaser.Math.Between(0, level.decoys.length - 1)];
      this.spawnToken(x, gapY + offset, 'decoy', undefined, decoy);
    }
  }

  private spawnToken(
    x: number,
    y: number,
    kind: TokenKind,
    ingredient?: IngredientItem,
    decoy?: DecoyItem
  ): void {
    const level = this.currentLevel;
    let container: Phaser.GameObjects.Container;

    if (kind === 'shield') {
      container = createCollectibleToken(this, '🛡️', t('hudShieldChip').replace('🛡️ ', ''), 'shield', '#ffe066');
    } else if (kind === 'magnet') {
      container = createCollectibleToken(this, '🧲', t('hudMagnetChip').replace('🧲 ', ''), 'magnet', '#56cfe1');
    } else if (kind === 'recipe' || kind === 'bonus_scroll') {
      container = createCollectibleToken(this, '📜', kind === 'bonus_scroll' ? '+10' : t('canvasScrollLabel'), kind, '#ffd23f');
    } else if (kind === 'decoy' && decoy) {
      container = createCollectibleToken(this, decoy.emoji, decoy.name, 'decoy', '#ff5c5c');
    } else if (kind === 'golden' && ingredient) {
      container = createCollectibleToken(this, ingredient.emoji, '+5', 'golden', '#ffd23f');
    } else if (ingredient) {
      const orderIndex = !this.isEndless && level.requireOrder ? level.ingredients.findIndex((i) => i.id === ingredient.id) + 1 : undefined;
      const isNext = !this.isEndless && level.requireOrder && level.ingredients[this.collectedIds.length]?.id === ingredient.id;
      container = createCollectibleToken(
        this,
        ingredient.emoji,
        ingredient.shortName,
        'ingredient',
        ingredient.color,
        orderIndex,
        isNext
      );
    } else {
      return;
    }

    container.setPosition(x, y);
    container.setDepth(18);
    this.tokens.push({
      container,
      x,
      baseY: y,
      y,
      kind,
      ingredient,
      decoy,
      radius: kind === 'recipe' || kind === 'bonus_scroll' ? 24 : 20,
      phase: Math.random() * Math.PI * 2,
      collected: false
    });
  }

  private redrawObstaclePair(pair: ObstaclePair): void {
    pair.topGfx.destroy();
    pair.botGfx.destroy();

    const width = getObstacleWidth();
    const topHeight = Math.max(0, pair.gapY - pair.gapHeight / 2);
    const botY = pair.gapY + pair.gapHeight / 2;
    const botHeight = Math.max(0, PLAYABLE_HEIGHT - botY);

    const { obstacleMain, obstacleAccent } = this.currentLevel.palette;
    pair.topGfx = drawObstacleColumn(this, width, topHeight, true, this.currentLevel.obstacleStyle, obstacleMain, obstacleAccent);
    pair.topGfx.setPosition(pair.x, 0);
    pair.topGfx.setDepth(12);

    pair.botGfx = drawObstacleColumn(this, width, botHeight, false, this.currentLevel.obstacleStyle, obstacleMain, obstacleAccent);
    pair.botGfx.setPosition(pair.x, botY);
    pair.botGfx.setDepth(12);
  }

  private checkObstacleHit(pair: ObstaclePair, width: number): boolean {
    const r = PHYSICS.playerHitboxRadius;
    const left = pair.x - width / 2 + 5;
    const right = pair.x + width / 2 - 5;

    if (PLAYER_X + r < left || PLAYER_X - r > right) return false;

    const topEdge = pair.gapY - pair.gapHeight / 2;
    const botEdge = pair.gapY + pair.gapHeight / 2;
    return this.playerY - r < topEdge || this.playerY + r > botEdge;
  }

  private handleTokenCollect(token: ActiveToken): void {
    token.collected = true;

    if (token.kind === 'shield') {
      this.hasShield = true;
      this.player?.setPowerupVisuals(true, this.magnetTimerMs > 0);
      this.player?.playCollectPulse();
      this.soundMgr.playPowerup();
      this.spawnBreezePuff(token.x, token.y, 0xffe066, 14);
      this.spawnFloatingText(token.x, token.y, '🛡️ +1', '#ffe875');
      this.bridge.emitToast(t('toastGotShield'), 'good');
      this.emitHudState();
      return;
    }

    if (token.kind === 'magnet') {
      this.magnetTimerMs = 6000;
      this.player?.setPowerupVisuals(this.hasShield, true);
      this.player?.playCollectPulse();
      this.soundMgr.playPowerup();
      this.spawnBreezePuff(token.x, token.y, 0x72efdd, 14);
      this.spawnFloatingText(token.x, token.y, '🧲 6s', '#90f1ef');
      this.bridge.emitToast(t('toastGotMagnet'), 'good');
      this.emitHudState();
      return;
    }

    if (token.kind === 'recipe') {
      this.mode = 'won';
      PlatformSDK.gameplayStop();
      PlatformSDK.happyTime();
      this.playDishCookingCelebration();
      return;
    }

    if (token.kind === 'bonus_scroll') {
      this.endlessCombo += 1;
      this.endlessMaxCombo = Math.max(this.endlessMaxCombo, this.endlessCombo);
      const mult = this.getComboMultiplier();
      const gained = 10 * mult;
      this.player?.playCollectPulse();
      this.soundMgr.playRankUp();
      this.spawnBreezePuff(token.x, token.y, 0xffe066, 18);
      this.spawnFloatingText(token.x, token.y, `+${gained}${mult > 1 ? ` ×${mult}` : ''}`, '#ffe875');
      this.bridge.emitIngredientCollected();
      this.addEndlessPoints(gained);
      return;
    }

    if (token.kind === 'golden' && token.ingredient) {
      this.endlessCombo += 1;
      this.endlessMaxCombo = Math.max(this.endlessMaxCombo, this.endlessCombo);
      const mult = this.getComboMultiplier();
      const gained = 5 * mult;
      this.player?.playCollectPulse();
      this.soundMgr.playCollect(this.endlessCombo + 2);
      this.spawnBreezePuff(token.x, token.y, 0xffd23f, 14);
      this.spawnFloatingText(token.x, token.y, `★ +${gained}${mult > 1 ? ` ×${mult}` : ''}`, '#ffe875');
      this.bridge.emitIngredientCollected();
      this.addEndlessPoints(gained);
      return;
    }

    if (token.kind === 'decoy' && token.decoy) {
      this.player?.playCrashPose();
      this.soundMgr.playDecoyHit();
      this.cameras.main.shake(170, 0.009);
      this.spawnBreezePuff(token.x, token.y, 0xff5252, 10);
      this.spawnFloatingText(token.x, token.y, this.isEndless ? '-2' : '-1', '#ff8585');

      if (this.isEndless) {
        this.endlessCombo = 0;
        this.endlessScore = Math.max(0, this.endlessScore - 2);
        this.bridge.emitToast(t('toastDecoyEndless', { name: token.decoy.name }), 'bad');
        this.emitHudState();
        return;
      }

      this.mistakes += 1;
      if (this.collectedIds.length > 0) {
        this.collectedIds.pop();
        this.recipeSpawned = false;
        this.bridge.emitToast(`${token.decoy.joke} (-1)`, 'bad');
      } else {
        this.bridge.emitToast(token.decoy.joke, 'warn');
      }
      this.emitHudState();
      return;
    }

    if (token.kind === 'ingredient' && token.ingredient) {
      if (this.isEndless) {
        this.endlessCombo += 1;
        this.endlessMaxCombo = Math.max(this.endlessMaxCombo, this.endlessCombo);
        const mult = this.getComboMultiplier();
        const gained = 2 * mult;
        this.player?.playCollectPulse();
        this.soundMgr.playCollect(this.endlessCombo);
        this.spawnBreezePuff(token.x, token.y, 0xffd24c, 8);
        this.spawnFloatingText(token.x, token.y, `+${gained}${mult > 1 ? ` ×${mult}` : ''}`, '#fff3b0');
        this.bridge.emitIngredientCollected();
        this.addEndlessPoints(gained);
        return;
      }

      if (this.currentLevel.requireOrder) {
        const expected = this.currentLevel.ingredients[this.collectedIds.length];
        if (expected && token.ingredient.id !== expected.id) {
          this.soundMgr.playDecoyHit();
          this.bridge.emitToast(t('toastNeedOrder', { name: expected.name }), 'warn');
          return;
        }
      }

      if (!this.collectedIds.includes(token.ingredient.id)) {
        this.collectedIds.push(token.ingredient.id);
        this.player?.playCollectPulse();
        this.soundMgr.playCollect(this.collectedIds.length - 1);
        this.spawnBreezePuff(token.x, token.y, 0xffd95c, 12);
        this.spawnFloatingText(token.x, token.y, `✓ ${token.ingredient.shortName}`, '#b5f59c');
        this.bridge.emitIngredientCollected();

        if (this.collectedIds.length >= this.currentLevel.ingredients.length) {
          this.soundMgr.playRecipeReady();
          this.bridge.emitToast(t('toastRecipeReady'), 'good');
        } else {
          this.bridge.emitToast(t('toastCollected', { name: token.ingredient.name }), 'good');
        }
        this.emitHudState();
      }
    }
  }

  private handleCrash(): void {
    this.soundMgr.playCrash();
    this.player?.playCrashPose();
    this.cameras.main.shake(200, 0.011);
    this.spawnBreezePuff(PLAYER_X, this.playerY, 0xffd580, 12);
    PlatformSDK.gameplayStop();

    if (this.isEndless) {
      this.mode = 'ended';
      this.soundMgr.stopBgm();
      this.bridge.emitEndlessGameOver({
        score: this.endlessScore,
        maxCombo: this.endlessMaxCombo,
        biomeLabel: this.currentEndlessBiomeLabel,
        challengeBeaten: this.challengeBeaten,
        canOfferRevive: !this.endlessRevivedOnce && this.endlessScore >= 10,
        durationSec: Math.max(1, Math.round(this.runDurationSec)),
        dailyDateKey: this.dailyDateKey ?? undefined
      });
      return;
    }

    this.mode = 'crashing';
    this.mistakes += 1;
    const prevCount = this.collectedIds.length;
    const keptCount = Math.floor(prevCount / 2);
    this.collectedIds = this.collectedIds.slice(0, keptCount);
    this.recipeSpawned = false;
    this.windGustActive = false;
    this.lastWindNotice = '';

    this.emitHudState();

    this.time.delayedCall(PHYSICS.crashPauseMs, () => {
      if (this.mode !== 'crashing') return;

      this.clearObstaclesAndTokens();
      this.distanceSinceLastSpawn = 55;
      this.playerY = PLAYABLE_HEIGHT * 0.44;
      this.playerVy = 0;

      this.player?.destroy();
      this.player = new PlayerActor(this, PLAYER_X, this.playerY, this.currentCharId, !this.isEndless && this.currentLevel.id === 1);
      this.player.setDepth(30);

      const total = this.currentLevel.ingredients.length;
      this.readyBanner?.destroy();
      this.readyBanner = this.createBanner(
        t('canvasRespawnTitle'),
        t('canvasRespawnSub', { kept: keptCount, total })
      );
      this.readyBanner.setDepth(40);

      this.respawnInputLockMs = PHYSICS.respawnInputLockMs;
      this.mode = 'respawn_ready';
    });
  }

  private spawnBreezePuff(x: number, y: number, color: number, count: number): void {
    for (let i = 0; i < count; i++) {
      const p = this.add.circle(x, y, Phaser.Math.Between(2, 4), color, 0.88);
      p.setDepth(28);
      const angle = Math.random() * Math.PI * 2;
      const dist = Phaser.Math.Between(14, 42);
      this.tweens.add({
        targets: p,
        x: x + Math.cos(angle) * dist,
        y: y + Math.sin(angle) * dist,
        alpha: 0,
        scale: 0.2,
        duration: Phaser.Math.Between(240, 400),
        onComplete: () => p.destroy()
      });
    }
  }

  private addEndlessPoints(points: number): void {
    this.endlessScore += points;

    if (this.activeChallenge && !this.challengeBeaten && this.endlessScore > this.activeChallenge.targetScore) {
      this.challengeBeaten = true;
      PlatformSDK.happyTime();
      this.soundMgr.playVictory();
      this.spawnBreezePuff(PLAYER_X, this.playerY, 0xffe066, 24);
      this.bridge.emitToast(
        t('toastBeatChallenge', {
          score: this.activeChallenge.targetScore,
          name: this.activeChallenge.challengerName.toUpperCase()
        }),
        'good'
      );
    }

    const tierParams = getEndlessTierParams(this.endlessScore);
    const rank = getChefRank(this.endlessScore);
    this.currentEndlessBiomeLabel = tierParams.biomeLabel;

    let triggeredMilestone = false;
    if (rank.minScore > this.lastEndlessRankMin) {
      this.lastEndlessRankMin = rank.minScore;
      triggeredMilestone = true;
      this.soundMgr.playRankUp();
      this.spawnBreezePuff(PLAYER_X, this.playerY, 0xffe066, 18);
      this.bridge.emitToast(
        t('toastTierUp', {
          tier: tierParams.tier,
          icon: rank.icon,
          title: getRankTitle(rank),
          biome: tierParams.biomeLabel
        }),
        'good'
      );
    }

    if (tierParams.biomeLevelId !== this.currentEndlessBiomeId) {
      this.currentEndlessBiomeId = tierParams.biomeLevelId;
      this.distanceSinceLastSpawn = Math.min(this.distanceSinceLastSpawn, -175);
      this.swapBiomeMidFlight(getLocalizedLevel(getLevelById(tierParams.biomeLevelId)));
      if (!triggeredMilestone) {
        this.bridge.emitToast(t('toastNewBiome', { biome: tierParams.biomeLabel }), 'info');
      }
    }

    this.emitHudState();
  }

  private finishVictoryFlow(): void {
    if (this.victoryEmitted) return;
    this.victoryEmitted = true;
    this.soundMgr.stopBgm();
    this.bridge.emitLevelComplete(this.currentLevel.id, this.mistakes);
  }

  private playDishCookingCelebration(): void {
    this.player?.playCollectPulse();
    this.soundMgr.stopBgm();
    this.soundMgr.playCookingSizzle();
    this.canSkipCookingAnim = false;
    this.victoryEmitted = false;

    const cx = GAME_WIDTH / 2;
    const cy = PLAYABLE_HEIGHT * 0.46;
    const celebLayer = this.add.container(0, 0).setDepth(60);

    const dim = this.add.rectangle(cx, PLAYABLE_HEIGHT / 2 + 38, GAME_WIDTH, PLAYABLE_HEIGHT + 90, 0x24130a, 0);
    celebLayer.add(dim);
    this.tweens.add({ targets: dim, alpha: 0.72, duration: 280 });

    const halo = this.add.circle(cx, cy, 78, 0xffc84d, 0.25).setScale(0.3);
    const pot = this.add.circle(cx, cy, 56, 0xfff8e6, 0.96).setScale(0.2);
    pot.setStrokeStyle(5, 0xd99b26, 1);
    celebLayer.add([halo, pot]);

    this.tweens.add({ targets: halo, scaleX: 1.35, scaleY: 1.35, duration: 680, ease: 'Sine.easeOut' });
    this.tweens.add({ targets: pot, scaleX: 1, scaleY: 1, duration: 360, ease: 'Back.easeOut' });

    const ings = this.currentLevel.ingredients;
    ings.forEach((ing, idx) => {
      const startAngle = (idx / ings.length) * Math.PI * 2 - Math.PI / 2;
      const sx = cx + Math.cos(startAngle) * 145;
      const sy = cy + Math.sin(startAngle) * 145;

      const orb = this.add.container(sx, sy);
      const circle = this.add.circle(0, 0, 22, 0xfdf5e2, 0.98);
      circle.setStrokeStyle(3, 0xf2c14e, 1);
      const icon = this.add
        .text(0, 0, ing.emoji, { fontSize: '22px', fontFamily: 'Segoe UI Emoji, Apple Color Emoji, sans-serif' })
        .setOrigin(0.5);
      orb.add([circle, icon]);
      celebLayer.add(orb);

      this.tweens.add({
        targets: orb,
        x: cx,
        y: cy,
        scaleX: 0.25,
        scaleY: 0.25,
        angle: 180,
        duration: 620,
        delay: idx * 55,
        ease: 'Cubic.easeIn',
        onComplete: () => orb.destroy()
      });
    });

    this.time.delayedCall(680, () => {
      for (let s = 0; s < 10; s++) {
        const puff = this.add.circle(cx + Phaser.Math.Between(-36, 36), cy - 10, Phaser.Math.Between(8, 16), 0xfff8eb, 0.55);
        celebLayer.add(puff);
        this.tweens.add({
          targets: puff,
          y: cy - Phaser.Math.Between(95, 165),
          x: puff.x + Phaser.Math.Between(-24, 24),
          scaleX: 1.9,
          scaleY: 1.9,
          alpha: 0,
          duration: Phaser.Math.Between(650, 950),
          ease: 'Sine.easeOut',
          onComplete: () => puff.destroy()
        });
      }

      this.spawnBreezePuff(cx, cy, 0xffe066, 22);

      const dishKey = `dish_${this.currentLevel.id}`;
      if (this.textures.exists(dishKey)) {
        const img = this.add.image(cx, cy, dishKey).setDisplaySize(134, 134).setScale(0.1);
        this.activeMaskGfx?.destroy();
        const maskGfx = this.make.graphics({});
        maskGfx.fillStyle(0xffffff);
        maskGfx.fillCircle(cx, cy, 67);
        this.activeMaskGfx = maskGfx;
        img.setMask(maskGfx.createGeometryMask());
        const ring = this.add.circle(cx, cy, 69, 0x000000, 0).setStrokeStyle(5, 0xf2c14e, 1).setScale(0.1);
        celebLayer.add([img, ring]);
        this.tweens.add({ targets: ring, scaleX: 1, scaleY: 1, duration: 420, ease: 'Back.easeOut' });
        this.tweens.add({
          targets: img,
          scaleX: 134 / img.width,
          scaleY: 134 / img.height,
          duration: 420,
          ease: 'Back.easeOut'
        });
      } else {
        const icon = this.add
          .text(cx, cy, this.currentLevel.dishEmoji, {
            fontSize: '64px',
            fontFamily: 'Segoe UI Emoji, Apple Color Emoji, sans-serif'
          })
          .setOrigin(0.5)
          .setScale(0.1);
        celebLayer.add(icon);
        this.tweens.add({ targets: icon, scaleX: 1, scaleY: 1, duration: 420, ease: 'Back.easeOut' });
      }

      const doneTag = this.add
        .text(cx, cy - 98, t('canvasCookDone'), {
          fontSize: '14px',
          fontStyle: 'bold',
          color: '#ffe285',
          stroke: '#3b160c',
          strokeThickness: 4,
          fontFamily: 'Be Vietnam Pro, Segoe UI, sans-serif'
        })
        .setOrigin(0.5)
        .setAlpha(0);

      const dishTitle = this.add
        .text(cx, cy + 98, this.currentLevel.dishName, {
          fontSize: '28px',
          fontStyle: 'bold',
          color: '#fff8e6',
          stroke: '#5e1a12',
          strokeThickness: 6,
          fontFamily: 'Playfair Display, Georgia, serif'
        })
        .setOrigin(0.5)
        .setScale(0.6)
        .setAlpha(0);

      const skipHint = this.add
        .text(cx, cy + 138, t('canvasCookSkip'), {
          fontSize: '11px',
          color: '#f5e4bc',
          fontFamily: 'Be Vietnam Pro, Segoe UI, sans-serif'
        })
        .setOrigin(0.5)
        .setAlpha(0);

      celebLayer.add([doneTag, dishTitle, skipHint]);

      this.tweens.add({ targets: doneTag, alpha: 1, y: cy - 104, duration: 380, ease: 'Quad.easeOut' });
      this.tweens.add({ targets: dishTitle, alpha: 1, scaleX: 1, scaleY: 1, duration: 420, ease: 'Back.easeOut' });
      this.tweens.add({ targets: skipHint, alpha: 0.85, delay: 300, duration: 280 });
    });

    this.time.delayedCall(980, () => {
      this.canSkipCookingAnim = true;
    });

    this.time.delayedCall(2150, () => {
      this.finishVictoryFlow();
    });
  }

  private emitHudState(): void {
    this.bridge.emitHud({
      levelId: this.currentLevel.id,
      dishName: this.currentLevel.dishName,
      isEndless: this.isEndless,
      ingredients: this.currentLevel.ingredients,
      collectedIds: [...this.collectedIds],
      requireOrder: this.currentLevel.requireOrder,
      recipeSpawned: this.recipeSpawned,
      mistakes: this.mistakes,
      endlessScore: this.endlessScore,
      endlessCombo: this.endlessCombo,
      endlessMultiplier: this.getComboMultiplier(),
      endlessBiomeLabel: this.currentEndlessBiomeLabel,
      hasShield: this.hasShield,
      magnetSecLeft: Math.ceil(this.magnetTimerMs / 1000),
      dailyDateKey: this.dailyDateKey ?? undefined,
      challengeTarget: this.activeChallenge?.targetScore,
      challengeName: this.activeChallenge?.challengerName,
      challengeBeaten: this.challengeBeaten,
      weatherNotice: this.lastWindNotice || undefined
    });
  }
}
