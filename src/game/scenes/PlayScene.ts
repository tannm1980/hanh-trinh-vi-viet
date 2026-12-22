import Phaser from 'phaser';
import { getLevelById, LEVELS } from '../../data/levels';
import type { DecoyItem, IngredientItem, LevelConfig } from '../../types';
import { GAME_WIDTH, PHYSICS, PLAYABLE_HEIGHT, PLAYER_X } from '../config';
import type { GameBridge } from '../GameBridge';
import { createCollectibleToken, drawObstacleColumn, drawSkyAndBackdrop, getObstacleWidth } from '../systems/ArtRenderer';
import { BeGaoActor } from '../systems/BeGaoActor';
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

interface ActiveToken {
  container: Phaser.GameObjects.Container;
  x: number;
  baseY: number;
  y: number;
  kind: 'ingredient' | 'decoy' | 'recipe';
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
  private isFirstRunPractice = false;

  // World layers
  private farLayer?: Phaser.GameObjects.Container;
  private midLayer?: Phaser.GameObjects.Container;
  private groundTile?: Phaser.GameObjects.Container;
  private readyBanner?: Phaser.GameObjects.Container;
  private practiceCue?: Phaser.GameObjects.Text;

  // Player state (Single iconic character: Bé Gạo)
  private player?: BeGaoActor;
  private playerY = PLAYABLE_HEIGHT * 0.45;
  private playerVy = 0;
  private invincibilityTimer = 0;
  private respawnInputLockMs = 0;
  private trailCooldown = 0;

  // Gameplay entities
  private obstacles: ObstaclePair[] = [];
  private tokens: ActiveToken[] = [];
  private weatherDrops: WeatherDrop[] = [];
  private distanceSinceLastSpawn = 0;
  private columnsSinceNeededItem = 0;
  private columnCounter = 0;

  // Progression state
  private collectedIds: string[] = [];
  private recipeSpawned = false;
  private mistakes = 0;
  private endlessScore = 0;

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

  create(): void {
    this.bridge.registerSceneHandlers({
      startLevel: (levelId, isFirstRun) => this.setupRun(getLevelById(levelId), false, isFirstRun),
      startEndless: () => this.setupRun(LEVELS[0], true, false),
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

    this.children.removeAll(true);
  }

  private renderBackdrop(level: LevelConfig): void {
    this.clearWorld();
    const layers = drawSkyAndBackdrop(this, level);
    this.farLayer = layers.farLayer;
    this.midLayer = layers.midLayer;
    this.groundTile = layers.groundTile;
    this.groundTile.setDepth(20);
  }

  private clearToIdle(): void {
    this.mode = 'idle';
    this.renderBackdrop(this.currentLevel);
  }

  private setPausedState(paused: boolean): void {
    if (paused && (this.mode === 'playing' || this.mode === 'ready' || this.mode === 'respawn_ready')) {
      this.modeBeforePause = this.mode;
      this.mode = 'paused';
    } else if (!paused && this.mode === 'paused') {
      this.mode = this.modeBeforePause;
    }
  }

  private setupRun(level: LevelConfig, isEndless: boolean, isFirstRun: boolean): void {
    this.currentLevel = level;
    this.isEndless = isEndless;
    this.isFirstRunPractice = isFirstRun && !isEndless;

    this.collectedIds = [];
    this.recipeSpawned = false;
    this.mistakes = 0;
    this.endlessScore = 0;

    // Generous runway so the first pillar never rushes the player right after tapping!
    // First pillar spawns only when distanceSinceLastSpawn reaches columnSpacing (~295px)
    // With initial value 60 (or -25 on first run), player has ~4 to 5 seconds to settle into rhythm!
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

    // Spawn Bé Gạo (wears her cute Phở red scarf on Level 1!)
    this.playerY = PLAYABLE_HEIGHT * 0.44;
    this.playerVy = 0;
    this.player = new BeGaoActor(this, PLAYER_X, this.playerY, !isEndless && level.id === 1);
    this.player.setDepth(30);

    // Ready prompt directly on canvas
    this.readyBanner = this.createBanner(
      this.isFirstRunPractice
        ? '👆 CHẠM NHẸ ĐỂ BÉ GẠO VỖ CÁNH!'
        : isEndless
          ? '♾️ BẾP VÔ TẬN — CHẠM ĐỂ BAY!'
          : '👆 CHẠM MÀN HÌNH ĐỂ BAY!',
      this.isFirstRunPractice
        ? 'Nhấn thả nhịp nhàng (hoặc phím Space) để giữ Bé Gạo bay giữa màn hình.\nCột đầu tiên đến rất chậm để bạn kịp làm quen!'
        : isEndless
          ? 'Bay xa nhất có thể & nhặt nguyên liệu ba miền!'
          : level.mechanicHint
    );
    this.readyBanner.setDepth(40);

    this.mode = 'ready';
    this.emitHudState();
  }

  private createBanner(titleText: string, subtitleText: string): Phaser.GameObjects.Container {
    const c = this.add.container(GAME_WIDTH / 2, PLAYABLE_HEIGHT * 0.62);

    // Animated pulsing tap target + bouncing hand right in the open center so user immediately sees where to tap!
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

    // Clear high-contrast callout card
    const bg = this.add.graphics();
    bg.fillStyle(0x261a12, 0.9);
    bg.fillRoundedRect(-190, -52, 380, 126, 18);
    bg.lineStyle(2.5, 0xf2c14e, 0.95);
    bg.strokeRoundedRect(-190, -52, 380, 126, 18);

    // Bright red-gold "button-like" badge inside canvas
    const pill = this.add.graphics();
    pill.fillStyle(0xc9352b, 1);
    pill.fillRoundedRect(-156, -40, 312, 34, 17);
    pill.lineStyle(1.5, 0xffe07d, 1);
    pill.strokeRoundedRect(-156, -40, 312, 34, 17);

    const title = this.add
      .text(0, -23, titleText, {
        fontSize: '14px',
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
    if (this.mode === 'ready') {
      this.mode = 'playing';
      this.readyBanner?.destroy();
      this.readyBanner = undefined;

      if (this.isFirstRunPractice) {
        this.practiceCue = this.add
          .text(GAME_WIDTH / 2, PLAYABLE_HEIGHT - 44, '✨ Tốt lắm! Chạm nhẹ đều tay để giữ Bé Gạo bay giữa khe nhé!', {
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
      // Short anti-accidental-tap guard after crashing so player deliberately chooses when to fly
      if (this.respawnInputLockMs > 0) return;

      this.mode = 'playing';
      this.readyBanner?.destroy();
      this.readyBanner = undefined;
      this.invincibilityTimer = PHYSICS.invincibilityMs;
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

  update(_time: number, deltaMs: number): void {
    const dt = Math.min(deltaMs / 1000, 0.05);

    if (this.mode === 'idle' || this.mode === 'paused' || this.mode === 'won' || this.mode === 'ended') {
      return;
    }

    this.elapsedTime += dt;
    this.updateWeather(dt);

    // Brief hit-stop beat while Bé Gạo shows the knocked-hat crash reaction
    if (this.mode === 'crashing') {
      this.player?.updateFlight(deltaMs, 0, this.elapsedTime, false);
      return;
    }

    // Hover calmly at start OR after checkpoint respawn — zero gravity until player taps!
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

    const speed = this.isEndless
      ? Math.min(185, 122 + this.endlessScore * 1.1)
      : this.currentLevel.scrollSpeed;

    this.scrollParallax(speed * dt);
    this.updateWindGust();

    // Update smooth leaf-gliding physics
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

    // Gentle ceiling clamp
    if (this.playerY < 32) {
      this.playerY = 32;
      this.playerVy = Math.max(0, this.playerVy);
    }

    // Invincibility timer & blink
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

    // Subtle soft trail
    this.trailCooldown -= dt;
    if (this.trailCooldown <= 0) {
      this.trailCooldown = 0.13;
      this.spawnBreezePuff(PLAYER_X - 18, this.playerY + 4, 0xfff7dc, 1);
    }

    // Ground collision
    if (this.playerY + PHYSICS.playerHitboxRadius >= PLAYABLE_HEIGHT) {
      this.handleCrash();
      return;
    }

    // Spawn columns ONLY after traveling full columnSpacing (no early rush!)
    const spacing = this.isEndless ? 285 : this.currentLevel.columnSpacing;
    this.distanceSinceLastSpawn += speed * dt;
    if (this.distanceSinceLastSpawn >= spacing) {
      this.distanceSinceLastSpawn = 0;
      this.spawnObstacleAndTokens();
    }

    // Update obstacles + collisions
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
          this.endlessScore += 1;
          this.emitHudState();
        }
      }

      if (this.invincibilityTimer <= 0 && this.checkObstacleHit(o, obsWidth)) {
        this.handleCrash();
        return;
      }

      if (o.x < -obsWidth - 30) {
        o.topGfx.destroy();
        o.botGfx.destroy();
        this.obstacles.splice(i, 1);
      }
    }

    // Update collectible tokens
    for (let i = this.tokens.length - 1; i >= 0; i--) {
      const t = this.tokens[i];
      t.x -= speed * dt;
      t.y = t.baseY + Math.sin(this.elapsedTime * 3.4 + t.phase) * 7;
      t.container.setPosition(t.x, t.y);

      if (!t.collected) {
        const dx = t.x - PLAYER_X;
        const dy = t.y - this.playerY;
        const hitDist = t.radius + PHYSICS.playerHitboxRadius + 6;
        if (dx * dx + dy * dy <= hitDist * hitDist) {
          this.handleTokenCollect(t);
          if (this.mode !== 'playing') return;
        }
      }

      if (t.collected || t.x < -60) {
        t.container.destroy();
        this.tokens.splice(i, 1);
      }
    }
  }

  private scrollParallax(dx: number): void {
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

  private updateWindGust(): void {
    if (this.isEndless || this.currentLevel.weatherEffect !== 'wind') return;
    const cycle = this.elapsedTime % 9.5;
    const nowActive = cycle >= 5.8 && cycle <= 8.5;
    if (nowActive !== this.windGustActive) {
      this.windGustActive = nowActive;
      if (nowActive) {
        this.windDirection = Math.sin(this.elapsedTime) >= 0 ? -1 : 1;
        const label =
          this.currentLevel.id === 5
            ? this.windDirection < 0
              ? '💨 Gió Lào nâng lên!'
              : '💨 Gió Lào đẩy xuống!'
            : this.windDirection < 0
              ? '💨 Gió sông Hoài nâng lên!'
              : '💨 Gió sông Hoài thổi nhẹ!';
        this.lastWindNotice = label;
        this.emitHudState();
      } else {
        this.lastWindNotice = '';
        this.emitHudState();
      }
    }
  }

  private spawnObstacleAndTokens(): void {
    this.columnCounter += 1;
    const gapHeight = this.isEndless ? Math.max(185, 225 - this.endlessScore * 0.6) : this.currentLevel.gapHeight;
    const minCenter = 128 + gapHeight / 2;
    const maxCenter = PLAYABLE_HEIGHT - 96 - gapHeight / 2;
    const baseGapY = Phaser.Math.Between(Math.round(minCenter), Math.round(maxCenter));

    const shouldMove = !this.isEndless && this.currentLevel.movingObstacles && this.columnCounter >= 2;
    const moveAmplitude = shouldMove ? (this.currentLevel.id === 10 ? 32 : 26) : 0;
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

    if (this.isEndless) {
      this.spawnEndlessToken(spawnX, safeBaseGapY);
      return;
    }

    if (this.collectedIds.length >= this.currentLevel.ingredients.length) {
      const hasActiveRecipe = this.tokens.some((t) => t.kind === 'recipe' && !t.collected);
      if (!hasActiveRecipe) {
        this.recipeSpawned = true;
        this.spawnToken(spawnX, safeBaseGapY, 'recipe');
        this.emitHudState();
      }
      return;
    }

    this.spawnStoryTokens(spawnX, safeBaseGapY, gapHeight);
  }

  private spawnEndlessToken(x: number, gapY: number): void {
    const randomLevel = LEVELS[Phaser.Math.Between(0, LEVELS.length - 1)];
    const ing = randomLevel.ingredients[Phaser.Math.Between(0, randomLevel.ingredients.length - 1)];
    this.spawnToken(x, gapY, 'ingredient', ing);
  }

  private spawnStoryTokens(x: number, gapY: number, gapHeight: number): void {
    const level = this.currentLevel;
    const remaining = level.ingredients.filter((ing) => !this.collectedIds.includes(ing.id));
    if (remaining.length === 0) return;

    this.columnsSinceNeededItem += 1;
    const nextOrderedIng = remaining[0];
    const shouldGuaranteeNeeded = this.columnsSinceNeededItem >= 2 || this.columnCounter === 1;

    let chosenIng: IngredientItem | null = null;
    if (level.requireOrder) {
      if (shouldGuaranteeNeeded || Math.random() < 0.68) {
        chosenIng = nextOrderedIng;
        this.columnsSinceNeededItem = 0;
      } else if (remaining.length > 1) {
        chosenIng = remaining[Phaser.Math.Between(1, remaining.length - 1)];
      } else {
        chosenIng = nextOrderedIng;
        this.columnsSinceNeededItem = 0;
      }
    } else {
      if (shouldGuaranteeNeeded || Math.random() < 0.8) {
        chosenIng = remaining[Phaser.Math.Between(0, remaining.length - 1)];
        this.columnsSinceNeededItem = 0;
      }
    }

    const hasDecoys = level.decoys.length > 0;
    const spawnDecoyThisColumn = hasDecoys && this.columnCounter >= 2 && Math.random() < 0.45;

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
    kind: 'ingredient' | 'decoy' | 'recipe',
    ingredient?: IngredientItem,
    decoy?: DecoyItem
  ): void {
    const level = this.currentLevel;
    let container: Phaser.GameObjects.Container;

    if (kind === 'recipe') {
      container = createCollectibleToken(this, '📜', 'TRANG SỔ', 'recipe', '#ffd23f');
    } else if (kind === 'decoy' && decoy) {
      container = createCollectibleToken(this, decoy.emoji, decoy.name, 'decoy', '#ff5c5c');
    } else if (ingredient) {
      const orderIndex = level.requireOrder ? level.ingredients.findIndex((i) => i.id === ingredient.id) + 1 : undefined;
      const isNext = level.requireOrder && level.ingredients[this.collectedIds.length]?.id === ingredient.id;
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
      radius: kind === 'recipe' ? 24 : 20,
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

    if (token.kind === 'recipe') {
      this.mode = 'won';
      this.player?.playCollectPulse();
      this.soundMgr.playVictory();
      this.spawnBreezePuff(token.x, token.y, 0xffe066, 20);
      this.time.delayedCall(450, () => {
        this.bridge.emitLevelComplete(this.currentLevel.id, this.mistakes);
      });
      return;
    }

    if (token.kind === 'decoy' && token.decoy) {
      this.mistakes += 1;
      this.player?.playCrashPose();
      this.soundMgr.playDecoyHit();
      this.cameras.main.shake(170, 0.009);
      this.spawnBreezePuff(token.x, token.y, 0xff5252, 10);

      if (this.collectedIds.length > 0) {
        this.collectedIds.pop();
        this.recipeSpawned = false;
        this.bridge.emitToast(`${token.decoy.joke} (-1 nguyên liệu)`, 'bad');
      } else {
        this.bridge.emitToast(token.decoy.joke, 'warn');
      }
      this.emitHudState();
      return;
    }

    if (token.kind === 'ingredient' && token.ingredient) {
      if (this.isEndless) {
        this.endlessScore += 3;
        this.player?.playCollectPulse();
        this.soundMgr.playCollect(this.endlessScore);
        this.spawnBreezePuff(token.x, token.y, 0xffd24c, 8);
        this.bridge.emitToast(`+3 điểm (${token.ingredient.shortName})`, 'good');
        this.emitHudState();
        return;
      }

      if (this.currentLevel.requireOrder) {
        const expected = this.currentLevel.ingredients[this.collectedIds.length];
        if (expected && token.ingredient.id !== expected.id) {
          this.soundMgr.playDecoyHit();
          this.bridge.emitToast(`Cần nhặt "${expected.name}" trước!`, 'warn');
          return;
        }
      }

      if (!this.collectedIds.includes(token.ingredient.id)) {
        this.collectedIds.push(token.ingredient.id);
        this.player?.playCollectPulse();
        this.soundMgr.playCollect(this.collectedIds.length - 1);
        this.spawnBreezePuff(token.x, token.y, 0xffd95c, 12);

        if (this.collectedIds.length >= this.currentLevel.ingredients.length) {
          this.soundMgr.playRecipeReady();
          this.bridge.emitToast('📜 Đủ nguyên liệu! Hãy bay tới nhặt Trang Công Thức!', 'good');
        } else {
          this.bridge.emitToast(`Đã nhặt: ${token.ingredient.name}`, 'good');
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

    if (this.isEndless) {
      this.mode = 'ended';
      this.bridge.emitEndlessGameOver(this.endlessScore);
      return;
    }

    // Freeze action briefly so player sees the impact clearly, then enter calm hover-to-resume state!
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

      // Clean the runway completely so resuming feels just like starting fresh at the checkpoint!
      this.clearObstaclesAndTokens();
      this.distanceSinceLastSpawn = 55;
      this.playerY = PLAYABLE_HEIGHT * 0.44;
      this.playerVy = 0;

      // Reset Bé Gạo cleanly to center & restore happy ready posture
      this.player?.destroy();
      this.player = new BeGaoActor(this, PLAYER_X, this.playerY, !this.isEndless && this.currentLevel.id === 1);
      this.player.setDepth(30);

      const total = this.currentLevel.ingredients.length;
      this.readyBanner?.destroy();
      this.readyBanner = this.createBanner(
        '🔄 QUAY LẠI MỐC — CHẠM ĐỂ BAY TIẾP!',
        `Giữ lại ${keptCount}/${total} nguyên liệu đã nhặt.\nBé Gạo đang lơ lửng an toàn — chạm khi bạn đã sẵn sàng!`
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
      weatherNotice: this.lastWindNotice || undefined
    });
  }
}
