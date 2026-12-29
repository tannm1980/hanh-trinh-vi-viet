import Phaser from 'phaser';
import type { LevelConfig, ObstacleStyle } from '../../types';
import { GAME_WIDTH, GROUND_HEIGHT, PHYSICS, PLAYABLE_HEIGHT } from '../config';

export function drawSkyAndBackdrop(
  scene: Phaser.Scene,
  level: LevelConfig
): {
  cloudLayer: Phaser.GameObjects.Container;
  farLayer: Phaser.GameObjects.Container;
  midLayer: Phaser.GameObjects.Container;
  groundTile: Phaser.GameObjects.Container;
} {
  const { palette, regionGroup } = level;

  // Vertical gradient sky drawn in bands
  const sky = scene.add.graphics().setDepth(0);
  const steps = 28;
  const topColor = Phaser.Display.Color.IntegerToColor(palette.skyTop);
  const botColor = Phaser.Display.Color.IntegerToColor(palette.skyBottom);
  for (let i = 0; i < steps; i++) {
    const t = i / (steps - 1);
    const col = Phaser.Display.Color.Interpolate.ColorWithColor(topColor, botColor, 100, Math.round(t * 100));
    sky.fillStyle(Phaser.Display.Color.GetColor(col.r, col.g, col.b), 1);
    const bandH = Math.ceil(PLAYABLE_HEIGHT / steps) + 1;
    sky.fillRect(0, Math.floor((i * PLAYABLE_HEIGHT) / steps), GAME_WIDTH, bandH);
  }

  // Sun / Moon orb
  const orbX = level.id === 6 ? 355 : 340;
  const orbY = level.id === 10 ? 220 : 145;
  const orbColor = level.id === 6 ? 0xfff0b5 : 0xffdf9e;
  sky.fillStyle(orbColor, 0.2);
  sky.fillCircle(orbX, orbY, 58);
  sky.fillStyle(orbColor, 0.45);
  sky.fillCircle(orbX, orbY, 36);
  sky.fillStyle(0xfff7dc, 0.85);
  sky.fillCircle(orbX, orbY, 22);

  // Soft scrolling folk clouds layer
  const cloudLayer = scene.add.container(0, 0).setDepth(0.5);
  const cloudG = scene.add.graphics();
  const cloudAlpha = level.id === 6 ? 0.12 : 0.24;
  cloudG.fillStyle(0xfff7e6, cloudAlpha);
  for (let rep = 0; rep < 2; rep++) {
    const ox = rep * GAME_WIDTH;
    const positions = [
      { x: 75, y: 125, r: 24 },
      { x: 245, y: 195, r: 20 },
      { x: 380, y: 112, r: 22 }
    ];
    for (const c of positions) {
      cloudG.fillCircle(ox + c.x, c.y, c.r);
      cloudG.fillCircle(ox + c.x - c.r * 0.85, c.y + 6, c.r * 0.72);
      cloudG.fillCircle(ox + c.x + c.r * 0.85, c.y + 5, c.r * 0.75);
    }
  }
  cloudLayer.add(cloudG);

  // Far parallax layer (width = GAME_WIDTH * 2 for seamless loop)
  const farLayer = scene.add.container(0, 0).setDepth(1);
  const farG = scene.add.graphics();
  farG.fillStyle(palette.farBg, 0.65);

  for (let rep = 0; rep < 2; rep++) {
    const ox = rep * GAME_WIDTH;
    if (regionGroup === 'bac') {
      // Rolling northern limestone hills & pagoda silhouettes
      farG.fillEllipse(ox + 90, PLAYABLE_HEIGHT - 120, 220, 180);
      farG.fillEllipse(ox + 260, PLAYABLE_HEIGHT - 145, 240, 220);
      farG.fillEllipse(ox + 410, PLAYABLE_HEIGHT - 110, 190, 160);
      // Curved temple roof silhouette
      farG.fillTriangle(ox + 235, PLAYABLE_HEIGHT - 220, ox + 285, PLAYABLE_HEIGHT - 220, ox + 260, PLAYABLE_HEIGHT - 252);
    } else if (regionGroup === 'trung') {
      // Imperial citadel & Truong Son mountains
      farG.fillTriangle(ox + 0, PLAYABLE_HEIGHT, ox + 120, PLAYABLE_HEIGHT - 230, ox + 250, PLAYABLE_HEIGHT);
      farG.fillTriangle(ox + 180, PLAYABLE_HEIGHT, ox + 330, PLAYABLE_HEIGHT - 260, ox + 460, PLAYABLE_HEIGHT);
      farG.fillRect(ox + 165, PLAYABLE_HEIGHT - 140, 120, 140);
      farG.fillTriangle(ox + 150, PLAYABLE_HEIGHT - 140, ox + 300, PLAYABLE_HEIGHT - 140, ox + 225, PLAYABLE_HEIGHT - 178);
    } else {
      // Southern horizon: Saigon buildings (Lv7-8) or Mekong coconut groves (Lv9-10)
      if (level.id === 7 || level.id === 8) {
        farG.fillRect(ox + 25, PLAYABLE_HEIGHT - 220, 58, 220);
        farG.fillRect(ox + 95, PLAYABLE_HEIGHT - 175, 48, 175);
        farG.fillRect(ox + 158, PLAYABLE_HEIGHT - 255, 64, 255);
        farG.fillRect(ox + 236, PLAYABLE_HEIGHT - 190, 54, 190);
        farG.fillRect(ox + 306, PLAYABLE_HEIGHT - 235, 62, 235);
        farG.fillRect(ox + 382, PLAYABLE_HEIGHT - 165, 52, 165);
      } else {
        // Coconut palm silhouettes
        for (let px = 40; px < GAME_WIDTH; px += 95) {
          farG.fillRect(ox + px, PLAYABLE_HEIGHT - 155, 8, 155);
          farG.fillEllipse(ox + px - 18, PLAYABLE_HEIGHT - 158, 42, 12);
          farG.fillEllipse(ox + px + 22, PLAYABLE_HEIGHT - 155, 42, 12);
          farG.fillEllipse(ox + px + 2, PLAYABLE_HEIGHT - 168, 28, 14);
        }
      }
    }
  }
  farLayer.add(farG);

  // Mid parallax layer (architectural roofs / trees)
  const midLayer = scene.add.container(0, 0).setDepth(2);
  const midG = scene.add.graphics();
  midG.fillStyle(palette.midBg, 0.85);
  for (let rep = 0; rep < 2; rep++) {
    const ox = rep * GAME_WIDTH;
    for (let x = 0; x < GAME_WIDTH; x += 90) {
      const h = 68 + ((x * 17) % 48);
      midG.fillRect(ox + x + 4, PLAYABLE_HEIGHT - h, 78, h);
      // Traditional pitched roof
      midG.fillTriangle(
        ox + x - 2,
        PLAYABLE_HEIGHT - h,
        ox + x + 88,
        PLAYABLE_HEIGHT - h,
        ox + x + 43,
        PLAYABLE_HEIGHT - h - 22
      );
      // Warm glowing windows on evening levels
      if (level.id === 1 || level.id === 3 || level.id === 6 || level.id === 7) {
        midG.fillStyle(0xffd275, 0.55);
        midG.fillRect(ox + x + 18, PLAYABLE_HEIGHT - h + 16, 12, 14);
        midG.fillRect(ox + x + 48, PLAYABLE_HEIGHT - h + 16, 12, 14);
        midG.fillStyle(palette.midBg, 0.85);
      }
    }
  }
  midLayer.add(midG);

  // Scrolling ground / river strip
  const groundTile = scene.add.container(0, PLAYABLE_HEIGHT);
  const gGround = scene.add.graphics();
  gGround.fillStyle(palette.ground, 1);
  gGround.fillRect(0, 0, GAME_WIDTH * 2, GROUND_HEIGHT);
  // Decorative folk border top line
  gGround.fillStyle(palette.obstacleAccent, 1);
  gGround.fillRect(0, 0, GAME_WIDTH * 2, 7);
  // Pattern stripes / river ripples
  gGround.fillStyle(0xffffff, 0.14);
  for (let x = 0; x < GAME_WIDTH * 2; x += 45) {
    if (level.id === 10 || level.id === 9) {
      gGround.fillRoundedRect(x + 6, 20, 28, 5, 2);
      gGround.fillRoundedRect(x + 18, 42, 24, 4, 2);
    } else {
      gGround.fillRect(x, 12, 22, 6);
      gGround.fillRect(x + 22, 28, 18, 5);
    }
  }
  groundTile.add(gGround);

  return { cloudLayer, farLayer, midLayer, groundTile };
}

export function drawObstacleColumn(
  scene: Phaser.Scene,
  width: number,
  height: number,
  isTop: boolean,
  style: ObstacleStyle,
  mainColor: number,
  accentColor: number
): Phaser.GameObjects.Graphics {
  const g = scene.add.graphics();
  if (height <= 2) return g;

  const halfW = width / 2;
  const x0 = -halfW;

  // Base shaft
  g.fillStyle(mainColor, 1);
  g.fillRoundedRect(x0 + 4, 0, width - 8, height, 6);

  // Subtle folk highlight stripe
  g.fillStyle(0xffffff, 0.14);
  g.fillRect(x0 + 10, 4, 8, Math.max(0, height - 8));

  // Outline
  g.lineStyle(2, 0x261a12, 0.65);
  g.strokeRoundedRect(x0 + 4, 0, width - 8, height, 6);

  // Style-specific Vietnamese cultural details
  if (style === 'bamboo' || style === 'bamboo_grove' || style === 'monkey_bridge') {
    g.fillStyle(accentColor, 1);
    for (let y = 26; y < height - 16; y += 34) {
      g.fillRoundedRect(x0 + 1, y, width - 2, 6, 3);
    }
  } else if (style === 'lantern') {
    // Hanging lantern ornament at the tip
    const tipY = isTop ? height - 24 : 24;
    g.fillStyle(0xd42c24, 1);
    g.fillEllipse(0, tipY, width + 6, 36);
    g.lineStyle(2, 0xf7cb59, 1);
    g.strokeEllipse(0, tipY, width + 6, 36);
    g.strokeEllipse(0, tipY, width * 0.5, 36);
    g.fillStyle(0xf7cb59, 1);
    g.fillRect(-12, tipY - 20, 24, 5);
    g.fillRect(-12, tipY + 15, 24, 5);
  } else if (style === 'tile_roof' || style === 'citadel') {
    // Traditional brickwork lines
    g.lineStyle(1.5, 0x2b1d14, 0.28);
    for (let y = 18; y < height - 14; y += 22) {
      g.lineBetween(x0 + 6, y, x0 + width - 6, y);
    }
  } else if (style === 'billboard' || style === 'clothesline') {
    // Retro sign stripes
    g.fillStyle(accentColor, 0.9);
    for (let y = 16; y < height - 20; y += 44) {
      g.fillRoundedRect(x0 + 10, y, width - 20, 14, 3);
    }
  } else if (style === 'floating_boat') {
    // Painted river boat hull trim + traditional boat eye near cap
    const eyeY = isTop ? height - 18 : 18;
    g.fillStyle(0xfff5e0, 1);
    g.fillEllipse(0, eyeY, 20, 10);
    g.fillStyle(0x1f1916, 1);
    g.fillCircle(0, eyeY, 3.8);
  }

  // Cap at the gap edge so the boundary is unmistakably clear!
  const capH = 18;
  const capY = isTop ? Math.max(0, height - capH) : 0;
  g.fillStyle(accentColor, 1);
  g.fillRoundedRect(x0, capY, width, Math.min(capH, height), 5);
  g.lineStyle(2, 0x261a12, 0.7);
  g.strokeRoundedRect(x0, capY, width, Math.min(capH, height), 5);

  return g;
}

export function createCollectibleToken(
  scene: Phaser.Scene,
  emoji: string,
  label: string,
  kind: 'ingredient' | 'decoy' | 'recipe' | 'golden' | 'bonus_scroll' | 'shield' | 'magnet',
  accentColor: string,
  orderBadge?: number,
  isHighlightedNext?: boolean
): Phaser.GameObjects.Container {
  const container = scene.add.container(0, 0);
  const g = scene.add.graphics();

  if (kind === 'shield' || kind === 'magnet') {
    const isShield = kind === 'shield';
    const glow = isShield ? 0xffe066 : 0x56cfe1;
    const border = isShield ? 0xd99b26 : 0x2a9d8f;
    g.fillStyle(glow, 0.34);
    g.fillCircle(0, 0, 29);
    g.fillStyle(isShield ? 0xfff8dc : 0xe0fbfc, 0.98);
    g.fillCircle(0, 0, 20);
    g.lineStyle(3, border, 1);
    g.strokeCircle(0, 0, 20);
    container.add(g);

    const icon = scene.add
      .text(0, -1, isShield ? '🛡️' : '🧲', { fontSize: '21px', fontFamily: 'Segoe UI Emoji, Apple Color Emoji, sans-serif' })
      .setOrigin(0.5);
    const caption = scene.add
      .text(0, 28, label, {
        fontSize: '10.5px',
        fontStyle: 'bold',
        color: isShield ? '#ffe875' : '#90f1ef',
        stroke: '#24140a',
        strokeThickness: 3,
        fontFamily: 'Be Vietnam Pro, Segoe UI, sans-serif'
      })
      .setOrigin(0.5);
    container.add([icon, caption]);
    return container;
  }

  if (kind === 'recipe' || kind === 'bonus_scroll') {
    // Radiant Golden Recipe Scroll (Story finish OR +10pt Tier 5 Endless Bonus!)
    g.fillStyle(0xffd859, 0.36);
    g.fillCircle(0, 0, 34);
    g.fillStyle(0xf8e7bd, 1);
    g.fillRoundedRect(-20, -24, 40, 48, 6);
    g.lineStyle(3, 0xc77d1a, 1);
    g.strokeRoundedRect(-20, -24, 40, 48, 6);
    g.fillStyle(0xa63126, 1);
    g.fillRoundedRect(-24, -27, 48, 7, 3);
    g.fillRoundedRect(-24, 20, 48, 7, 3);
    container.add(g);

    const icon = scene.add
      .text(0, -2, '📜', { fontSize: '24px', fontFamily: 'Segoe UI Emoji, Apple Color Emoji, sans-serif' })
      .setOrigin(0.5);
    const caption = scene.add
      .text(0, 34, kind === 'bonus_scroll' ? '★ +10Đ' : 'TRANG SỔ', {
        fontSize: '11px',
        fontStyle: 'bold',
        color: '#fff6d1',
        stroke: '#5e2314',
        strokeThickness: 3,
        fontFamily: 'Be Vietnam Pro, Segoe UI, sans-serif'
      })
      .setOrigin(0.5);
    container.add([icon, caption]);
    return container;
  }

  if (kind === 'golden') {
    // Risk-Reward Golden Specialty (+5 pts + Combo boost!)
    g.fillStyle(0xffd23f, 0.38);
    g.fillCircle(0, 0, 30);
    g.fillStyle(0xfff5cc, 1);
    g.fillCircle(0, 0, 21);
    g.lineStyle(3.5, 0xe89b10, 1);
    g.strokeCircle(0, 0, 21);
    container.add(g);

    const icon = scene.add
      .text(0, -1, emoji, { fontSize: '22px', fontFamily: 'Segoe UI Emoji, Apple Color Emoji, sans-serif' })
      .setOrigin(0.5);
    const starTag = scene.add
      .text(15, -16, '★', {
        fontSize: '12px',
        fontStyle: 'bold',
        color: '#2b1506',
        backgroundColor: '#ffd23f',
        padding: { x: 3, y: 0 }
      })
      .setOrigin(0.5);
    const caption = scene.add
      .text(0, 28, '+5Đ', {
        fontSize: '11px',
        fontStyle: 'bold',
        color: '#ffe875',
        stroke: '#4f1e0a',
        strokeThickness: 3,
        fontFamily: 'Be Vietnam Pro, Segoe UI, sans-serif'
      })
      .setOrigin(0.5);
    container.add([icon, starTag, caption]);
    return container;
  }

  if (kind === 'decoy') {
    // Distinct crimson danger token so players instantly recognize decoys
    g.fillStyle(0xc92a2a, 0.26);
    g.fillCircle(0, 0, 25);
    g.fillStyle(0x47151a, 0.94);
    g.fillCircle(0, 0, 19);
    g.lineStyle(2.5, 0xff5c5c, 1);
    g.strokeCircle(0, 0, 19);
    container.add(g);

    const icon = scene.add
      .text(0, -1, emoji, { fontSize: '20px', fontFamily: 'Segoe UI Emoji, Apple Color Emoji, sans-serif' })
      .setOrigin(0.5);
    const cross = scene.add
      .text(14, -14, '✕', {
        fontSize: '12px',
        fontStyle: 'bold',
        color: '#ffffff',
        backgroundColor: '#d92b2b',
        padding: { x: 3, y: 0 }
      })
      .setOrigin(0.5);
    const caption = scene.add
      .text(0, 26, label, {
        fontSize: '10px',
        fontStyle: 'bold',
        color: '#ffd1d1',
        stroke: '#3b0c0c',
        strokeThickness: 3,
        fontFamily: 'Be Vietnam Pro, Segoe UI, sans-serif'
      })
      .setOrigin(0.5);
    container.add([icon, cross, caption]);
    return container;
  }

  // True Ingredient medallion
  const ringColor = isHighlightedNext ? 0xffd23f : Phaser.Display.Color.HexStringToColor(accentColor).color;
  const glowRadius = isHighlightedNext ? 30 : 24;
  g.fillStyle(isHighlightedNext ? 0xffd23f : 0xfff0c2, isHighlightedNext ? 0.36 : 0.24);
  g.fillCircle(0, 0, glowRadius);

  g.fillStyle(0xfdf5e2, 0.96);
  g.fillCircle(0, 0, 20);
  g.lineStyle(isHighlightedNext ? 3.5 : 2.5, ringColor, 1);
  g.strokeCircle(0, 0, 20);
  container.add(g);

  const icon = scene.add
    .text(0, -1, emoji, { fontSize: '21px', fontFamily: 'Segoe UI Emoji, Apple Color Emoji, sans-serif' })
    .setOrigin(0.5);
  const caption = scene.add
    .text(0, 28, label, {
      fontSize: '11px',
      fontStyle: 'bold',
      color: isHighlightedNext ? '#ffe875' : '#fffaf0',
      stroke: '#2b1b12',
      strokeThickness: 3,
      fontFamily: 'Be Vietnam Pro, Segoe UI, sans-serif'
    })
    .setOrigin(0.5);

  container.add([icon, caption]);

  if (orderBadge !== undefined) {
    const badge = scene.add
      .text(15, -15, `${orderBadge}`, {
        fontSize: '11px',
        fontStyle: 'bold',
        color: isHighlightedNext ? '#2b1b12' : '#fff5df',
        backgroundColor: isHighlightedNext ? '#ffd23f' : '#735845',
        padding: { x: 4, y: 1 },
        fontFamily: 'Be Vietnam Pro, Segoe UI, sans-serif'
      })
      .setOrigin(0.5);
    container.add(badge);
  }

  return container;
}

export function getObstacleWidth(): number {
  return PHYSICS.obstacleWidth;
}
