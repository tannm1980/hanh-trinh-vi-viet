import Phaser from 'phaser';

// High-DPI Canvas2D textures directly faithful to the "Bé Gạo" character sketch!
const SCALE_IN_GAME = 0.37;
const TEX_SCALE = 2; // 2x retina crispness

const TEX_KEYS = {
  wing: 'begao_wing',
  body: 'begao_body',
  faceHappy: 'begao_face_happy',
  faceCrash: 'begao_face_crash',
  hat: 'begao_hat',
  scarfPho: 'begao_scarf_pho'
} as const;

function makeCanvasTexture(
  scene: Phaser.Scene,
  key: string,
  width: number,
  height: number,
  originX: number,
  originY: number,
  drawFn: (ctx: CanvasRenderingContext2D) => void
): void {
  if (scene.textures.exists(key)) return;
  const tex = scene.textures.createCanvas(key, width * TEX_SCALE, height * TEX_SCALE);
  if (!tex) return;
  const ctx = tex.getContext();
  ctx.save();
  ctx.scale(TEX_SCALE, TEX_SCALE);
  ctx.translate(originX, originY);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  drawFn(ctx);
  ctx.restore();
  tex.refresh();
}

export function ensureBeGaoTextures(scene: Phaser.Scene): void {
  // 1. Rice-leaf wing (hinge at SVG (-40, 8) mapped to canvas logical (105, 85))
  makeCanvasTexture(scene, TEX_KEYS.wing, 140, 140, 105, 85, (ctx) => {
    ctx.translate(40, -8);
    const leaf = new Path2D('M-40 8C-95-5-100-45-92-52C-60-55-38-25-40 8Z');
    const vein = new Path2D('M-90-48L-45 4');
    ctx.fillStyle = '#5fbf4a';
    ctx.fill(leaf);
    ctx.strokeStyle = '#1f5a2a';
    ctx.lineWidth = 3.5;
    ctx.stroke(leaf);
    ctx.stroke(vein);
  });

  // 2. Plump pearly rice-grain body + rosy cheeks
  makeCanvasTexture(scene, TEX_KEYS.body, 140, 160, 70, 80, (ctx) => {
    ctx.save();
    ctx.shadowColor = 'rgba(255, 240, 190, 0.5)';
    ctx.shadowBlur = 10;
    const body = new Path2D('M0-62C38-62 56-22 52 16C48 52 24 66-2 66C-32 66-54 46-52 10C-50-30-34-62 0-62Z');
    ctx.fillStyle = '#fffaf0';
    ctx.fill(body);
    ctx.restore();

    const outline = new Path2D('M0-62C38-62 56-22 52 16C48 52 24 66-2 66C-32 66-54 46-52 10C-50-30-34-62 0-62Z');
    ctx.strokeStyle = '#5a3a22';
    ctx.lineWidth = 4.5;
    ctx.stroke(outline);

    ctx.fillStyle = '#ff9d76';
    ctx.beginPath();
    ctx.arc(-24, 20, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(30, 20, 9, 0, Math.PI * 2);
    ctx.fill();
  });

  // 3. Happy expressive face
  makeCanvasTexture(scene, TEX_KEYS.faceHappy, 120, 100, 60, 45, (ctx) => {
    ctx.fillStyle = '#33200f';
    ctx.beginPath();
    ctx.arc(-10, 0, 7.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(22, 0, 7.2, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(-8, -3, 2.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(24, -3, 2.6, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#33200f';
    ctx.lineWidth = 4.2;
    ctx.stroke(new Path2D('M-4 18Q6 30 16 18'));
  });

  // 4. Crash dizzy face (X X eyes + surprised mouth)
  makeCanvasTexture(scene, TEX_KEYS.faceCrash, 120, 100, 60, 45, (ctx) => {
    ctx.strokeStyle = '#33200f';
    ctx.lineWidth = 4.2;
    ctx.stroke(new Path2D('M-18-7L-4 7M-4-7L-18 7M14-7L28 7M28-7L14 7M-4 26Q6 14 16 26'));
  });

  // 5. Golden Nón Lá (conical hat)
  makeCanvasTexture(scene, TEX_KEYS.hat, 170, 130, 85, 112, (ctx) => {
    const hat = new Path2D('M-72-38L0-100L72-38Q0-18-72-38Z');
    const ribs = new Path2D('M-48-50Q0-36 48-50M-24-72Q0-64 24-72');
    ctx.fillStyle = '#f2cf72';
    ctx.fill(hat);
    ctx.strokeStyle = '#8a5f1e';
    ctx.lineWidth = 3.6;
    ctx.stroke(hat);
    ctx.stroke(ribs);
  });

  // 6. Red Phở scarf + quẩy accent (Level 1 charm from sketch)
  makeCanvasTexture(scene, TEX_KEYS.scarfPho, 150, 120, 75, 15, (ctx) => {
    ctx.strokeStyle = '#e9a23b';
    ctx.lineWidth = 9;
    ctx.stroke(new Path2D('M26 46l14 34M36 44l20 30'));
    ctx.strokeStyle = '#d9483b';
    ctx.lineWidth = 12;
    ctx.stroke(new Path2D('M-50 36Q0 58 50 36'));
  });
}

export class BeGaoActor {
  readonly root: Phaser.GameObjects.Container;
  private scene: Phaser.Scene;
  private wingImg: Phaser.GameObjects.Image;
  private bodyGroup: Phaser.GameObjects.Container;
  private faceHappy: Phaser.GameObjects.Image;
  private faceCrash: Phaser.GameObjects.Image;
  private hatImg: Phaser.GameObjects.Image;

  private crashPoseTimer = 0;

  constructor(scene: Phaser.Scene, x: number, y: number, showPhoScarf = false) {
    this.scene = scene;
    ensureBeGaoTextures(scene);

    const invTex = 1 / TEX_SCALE;
    this.root = scene.add.container(x, y);

    // Wing pivots precisely at SVG (-40, 8)
    this.wingImg = scene.add
      .image(-40, 8, TEX_KEYS.wing)
      .setOrigin(105 / 140, 85 / 140)
      .setScale(invTex);

    // Body + face + optional Phở scarf inside bodyGroup for subtle squash-and-stretch
    this.bodyGroup = scene.add.container(0, 0);
    const bodyImg = scene.add.image(0, 0, TEX_KEYS.body).setOrigin(0.5, 0.5).setScale(invTex);
    this.faceHappy = scene.add.image(0, 0, TEX_KEYS.faceHappy).setOrigin(60 / 120, 45 / 100).setScale(invTex);
    this.faceCrash = scene.add
      .image(0, 0, TEX_KEYS.faceCrash)
      .setOrigin(60 / 120, 45 / 100)
      .setScale(invTex)
      .setVisible(false);

    this.bodyGroup.add([bodyImg, this.faceHappy, this.faceCrash]);

    if (showPhoScarf) {
      const scarfImg = scene.add.image(0, 0, TEX_KEYS.scarfPho).setOrigin(75 / 150, 15 / 120).setScale(invTex);
      this.bodyGroup.add(scarfImg);
    }

    // Nón lá sits cleanly atop Bé Gạo's head
    this.hatImg = scene.add.image(0, 0, TEX_KEYS.hat).setOrigin(85 / 170, 112 / 130).setScale(invTex);

    this.root.add([this.wingImg, this.bodyGroup, this.hatImg]);
    this.root.setScale(SCALE_IN_GAME);
  }

  setDepth(depth: number): void {
    this.root.setDepth(depth);
  }

  setAlpha(alpha: number): void {
    this.root.setAlpha(alpha);
  }

  setPosition(x: number, y: number): void {
    this.root.setPosition(x, y);
  }

  destroy(): void {
    this.root.destroy();
  }

  /** Crisp upright flight — Bé Gạo NEVER spins around! */
  updateFlight(dtMs: number, vy: number, elapsedSec: number, isReadyHover: boolean): void {
    if (this.crashPoseTimer > 0) {
      this.crashPoseTimer = Math.max(0, this.crashPoseTimer - dtMs);
      if (this.crashPoseTimer === 0) {
        this.restoreHappyPose();
      }
      return;
    }

    if (isReadyHover) {
      this.wingImg.setAngle(12 + Math.sin(elapsedSec * 7.5) * 14);
      this.root.setAngle(Math.sin(elapsedSec * 3) * 2);
      return;
    }

    // Very gentle tilt (-7° rising to +9° descending) so face & nón lá stay unmistakably readable
    const targetDeg = Phaser.Math.Clamp(vy * 0.022, -7, 9);
    this.root.setAngle(Phaser.Math.Linear(this.root.angle, targetDeg, 0.16));
  }

  /** Expressive wing flap + rice-grain stretch + buoyant nón lá bounce */
  playFlap(): void {
    if (this.crashPoseTimer > 0) {
      this.crashPoseTimer = 0;
      this.restoreHappyPose();
    }

    this.scene.tweens.killTweensOf([this.wingImg, this.bodyGroup, this.hatImg]);

    this.wingImg.setAngle(36);
    this.scene.tweens.add({
      targets: this.wingImg,
      angle: -6,
      duration: 185,
      ease: 'Quad.easeOut'
    });

    this.bodyGroup.setScale(0.94, 1.06);
    this.scene.tweens.add({
      targets: this.bodyGroup,
      scaleX: 1,
      scaleY: 1,
      duration: 190,
      ease: 'Back.easeOut'
    });

    this.hatImg.setPosition(0, -6);
    this.hatImg.setAngle(-4);
    this.scene.tweens.add({
      targets: this.hatImg,
      y: 0,
      angle: 0,
      duration: 210,
      ease: 'Bounce.easeOut'
    });
  }

  playCollectPulse(): void {
    this.scene.tweens.add({
      targets: this.bodyGroup,
      scaleX: 1.08,
      scaleY: 1.08,
      duration: 100,
      yoyo: true,
      ease: 'Sine.easeOut'
    });
  }

  /** Exact crash reaction from the Bé Gạo sketch */
  playCrashPose(): void {
    this.crashPoseTimer = 900;
    this.scene.tweens.killTweensOf([this.wingImg, this.bodyGroup, this.hatImg]);

    this.faceHappy.setVisible(false);
    this.faceCrash.setVisible(true);
    this.wingImg.setAngle(-25);
    this.root.setAngle(14);

    this.hatImg.setPosition(18, -26);
    this.hatImg.setAngle(26);
    this.scene.tweens.add({
      targets: this.hatImg,
      x: 0,
      y: 0,
      angle: 0,
      duration: 650,
      delay: 250,
      ease: 'Back.easeOut'
    });
  }

  private restoreHappyPose(): void {
    this.faceHappy.setVisible(true);
    this.faceCrash.setVisible(false);
    this.hatImg.setPosition(0, 0);
    this.hatImg.setAngle(0);
    this.wingImg.setAngle(0);
    this.root.setAngle(0);
  }
}
