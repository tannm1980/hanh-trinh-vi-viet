import Phaser from 'phaser';
import type { CharacterId } from '../../types';

const SCALE_IN_GAME = 0.37;
const TEX_SCALE = 2;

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

function ensureCharacterTextures(scene: Phaser.Scene, id: CharacterId): void {
  if (id === 'be_gao') {
    makeCanvasTexture(scene, 'bg_wing', 140, 140, 105, 85, (ctx) => {
      ctx.translate(40, -8);
      const leaf = new Path2D('M-40 8C-95-5-100-45-92-52C-60-55-38-25-40 8Z');
      ctx.fillStyle = '#5fbf4a';
      ctx.fill(leaf);
      ctx.strokeStyle = '#1f5a2a';
      ctx.lineWidth = 3.5;
      ctx.stroke(leaf);
      ctx.stroke(new Path2D('M-90-48L-45 4'));
    });

    makeCanvasTexture(scene, 'bg_body', 140, 160, 70, 80, (ctx) => {
      ctx.save();
      ctx.shadowColor = 'rgba(255, 240, 190, 0.5)';
      ctx.shadowBlur = 10;
      const body = new Path2D('M0-62C38-62 56-22 52 16C48 52 24 66-2 66C-32 66-54 46-52 10C-50-30-34-62 0-62Z');
      ctx.fillStyle = '#fffaf0';
      ctx.fill(body);
      ctx.restore();
      ctx.strokeStyle = '#5a3a22';
      ctx.lineWidth = 4.5;
      ctx.stroke(new Path2D('M0-62C38-62 56-22 52 16C48 52 24 66-2 66C-32 66-54 46-52 10C-50-30-34-62 0-62Z'));
      ctx.fillStyle = '#ff9d76';
      ctx.beginPath();
      ctx.arc(-24, 20, 9, 0, Math.PI * 2);
      ctx.arc(30, 20, 9, 0, Math.PI * 2);
      ctx.fill();
    });

    makeCanvasTexture(scene, 'bg_face_ok', 120, 100, 60, 45, (ctx) => {
      ctx.fillStyle = '#33200f';
      ctx.beginPath();
      ctx.arc(-10, 0, 7.2, 0, Math.PI * 2);
      ctx.arc(22, 0, 7.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(-8, -3, 2.6, 0, Math.PI * 2);
      ctx.arc(24, -3, 2.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#33200f';
      ctx.lineWidth = 4.2;
      ctx.stroke(new Path2D('M-4 18Q6 30 16 18'));
    });

    makeCanvasTexture(scene, 'bg_face_bad', 120, 100, 60, 45, (ctx) => {
      ctx.strokeStyle = '#33200f';
      ctx.lineWidth = 4.2;
      ctx.stroke(new Path2D('M-18-7L-4 7M-4-7L-18 7M14-7L28 7M28-7L14 7M-4 26Q6 14 16 26'));
    });

    makeCanvasTexture(scene, 'bg_hat', 170, 130, 85, 112, (ctx) => {
      const hat = new Path2D('M-72-38L0-100L72-38Q0-18-72-38Z');
      ctx.fillStyle = '#f2cf72';
      ctx.fill(hat);
      ctx.strokeStyle = '#8a5f1e';
      ctx.lineWidth = 3.6;
      ctx.stroke(hat);
      ctx.stroke(new Path2D('M-48-50Q0-36 48-50M-24-72Q0-64 24-72'));
    });

    makeCanvasTexture(scene, 'bg_scarf', 150, 120, 75, 15, (ctx) => {
      ctx.strokeStyle = '#e9a23b';
      ctx.lineWidth = 9;
      ctx.stroke(new Path2D('M26 46l14 34M36 44l20 30'));
      ctx.strokeStyle = '#d9483b';
      ctx.lineWidth = 12;
      ctx.stroke(new Path2D('M-50 36Q0 58 50 36'));
    });
    return;
  }

  if (id === 'ca_chep') {
    makeCanvasTexture(scene, 'cc_tail', 120, 120, 95, 60, (ctx) => {
      const tail = new Path2D('M0 0 C-38 -38 -52 -24 -36 0 C-52 24 -38 38 0 0 Z');
      ctx.fillStyle = '#f5b83b';
      ctx.fill(tail);
      ctx.strokeStyle = '#853014';
      ctx.lineWidth = 4;
      ctx.stroke(tail);
    });

    makeCanvasTexture(scene, 'cc_body', 180, 150, 80, 75, (ctx) => {
      // Dorsal & belly fins
      const topFin = new Path2D('M-12 -34 Q14 -64 34 -32');
      const botFin = new Path2D('M-10 34 Q10 58 28 32');
      ctx.fillStyle = '#f2c14e';
      ctx.strokeStyle = '#853014';
      ctx.lineWidth = 4;
      ctx.fill(topFin);
      ctx.stroke(topFin);
      ctx.fill(botFin);
      ctx.stroke(botFin);

      ctx.beginPath();
      ctx.ellipse(8, 0, 56, 38, 0, 0, Math.PI * 2);
      ctx.fillStyle = '#d93b2b';
      ctx.fill();
      ctx.strokeStyle = '#5e1b12';
      ctx.lineWidth = 4.5;
      ctx.stroke();

      // Golden folk scales
      ctx.strokeStyle = '#fce29a';
      ctx.lineWidth = 3.5;
      ctx.stroke(new Path2D('M-24 -12 A14 14 0 0 1 -24 12 M-6 -16 A14 14 0 0 1 -6 16 M12 -14 A14 14 0 0 1 12 14'));

      // Whisker & rosy cheek
      ctx.fillStyle = '#ff9e80';
      ctx.beginPath();
      ctx.arc(34, 12, 7.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#f2c14e';
      ctx.lineWidth = 4;
      ctx.stroke(new Path2D('M58 6 Q74 16 70 28'));
    });

    makeCanvasTexture(scene, 'cc_eye_ok', 60, 60, 30, 30, (ctx) => {
      ctx.fillStyle = '#fffaf0';
      ctx.strokeStyle = '#5e1b12';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, 0, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#26150c';
      ctx.beginPath();
      ctx.arc(3, 0, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.beginPath();
      ctx.arc(5, -2, 2, 0, Math.PI * 2);
      ctx.fill();
    });

    makeCanvasTexture(scene, 'cc_eye_bad', 60, 60, 30, 30, (ctx) => {
      ctx.fillStyle = '#fffaf0';
      ctx.strokeStyle = '#5e1b12';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, 0, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = '#26150c';
      ctx.lineWidth = 3.5;
      ctx.stroke(new Path2D('M-5 -5 L5 5 M5 -5 L-5 5'));
    });
    return;
  }

  if (id === 'chuon_chuon') {
    makeCanvasTexture(scene, 'ct_wing', 150, 140, 80, 70, (ctx) => {
      ctx.fillStyle = '#d94330';
      ctx.strokeStyle = '#4f1b14';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.ellipse(-8, -32, 48, 16, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#f7ce5b';
      ctx.beginPath();
      ctx.ellipse(-8, -32, 24, 7, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#4f9948';
      ctx.strokeStyle = '#1e4d23';
      ctx.beginPath();
      ctx.ellipse(-6, 32, 44, 15, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#f7ce5b';
      ctx.beginPath();
      ctx.ellipse(-6, 32, 22, 6, 0, 0, Math.PI * 2);
      ctx.fill();
    });

    makeCanvasTexture(scene, 'ct_body', 200, 100, 100, 50, (ctx) => {
      ctx.fillStyle = '#d9a452';
      ctx.strokeStyle = '#5a3a1a';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.roundRect(-84, -7, 64, 14, 7);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#438a49';
      ctx.strokeStyle = '#224a24';
      ctx.beginPath();
      ctx.ellipse(12, 0, 42, 21, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#f5d273';
      ctx.strokeStyle = '#5a3a1a';
      ctx.beginPath();
      ctx.arc(50, 0, 22, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#ff9675';
      ctx.beginPath();
      ctx.arc(50, 9, 5.5, 0, Math.PI * 2);
      ctx.fill();
    });

    makeCanvasTexture(scene, 'ct_face_ok', 70, 70, 35, 35, (ctx) => {
      ctx.fillStyle = '#2b190e';
      ctx.beginPath();
      ctx.arc(8, -5, 5.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.beginPath();
      ctx.arc(10, -7, 2, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#2b190e';
      ctx.lineWidth = 3.5;
      ctx.stroke(new Path2D('M6 9 Q13 15 18 8'));
    });

    makeCanvasTexture(scene, 'ct_face_bad', 70, 70, 35, 35, (ctx) => {
      ctx.strokeStyle = '#2b190e';
      ctx.lineWidth = 3.5;
      ctx.stroke(new Path2D('M3 -10 L13 0 M13 -10 L3 0 M6 14 Q12 8 18 14'));
    });
    return;
  }

  if (id === 'den_long') {
    makeCanvasTexture(scene, 'dl_tassel', 60, 80, 30, 10, (ctx) => {
      ctx.strokeStyle = '#c92c24';
      ctx.lineWidth = 6.5;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(0, 34);
      ctx.stroke();
      ctx.fillStyle = '#f2c14e';
      ctx.strokeStyle = '#7a4c14';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, 6, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    });

    makeCanvasTexture(scene, 'dl_body', 160, 150, 80, 75, (ctx) => {
      ctx.save();
      ctx.shadowColor = 'rgba(255, 210, 90, 0.55)';
      ctx.shadowBlur = 14;
      ctx.fillStyle = '#d43126';
      ctx.beginPath();
      ctx.ellipse(0, 0, 60, 50, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      ctx.strokeStyle = '#661611';
      ctx.lineWidth = 4.5;
      ctx.beginPath();
      ctx.ellipse(0, 0, 60, 50, 0, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = '#f7cb59';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.ellipse(0, 0, 32, 50, 0, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = '#f2ba49';
      ctx.strokeStyle = '#7a4c14';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.roundRect(-24, -58, 48, 12, 4);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.roundRect(-22, 46, 44, 11, 4);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#ff9e80';
      ctx.beginPath();
      ctx.arc(-28, 10, 7.5, 0, Math.PI * 2);
      ctx.arc(28, 10, 7.5, 0, Math.PI * 2);
      ctx.fill();
    });

    makeCanvasTexture(scene, 'dl_face_ok', 100, 80, 50, 40, (ctx) => {
      ctx.fillStyle = '#2b190e';
      ctx.beginPath();
      ctx.arc(-16, -4, 6.2, 0, Math.PI * 2);
      ctx.arc(16, -4, 6.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.beginPath();
      ctx.arc(-14, -6, 2.2, 0, Math.PI * 2);
      ctx.arc(18, -6, 2.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#2b190e';
      ctx.lineWidth = 4;
      ctx.stroke(new Path2D('M-10 12 Q0 24 10 12'));
    });

    makeCanvasTexture(scene, 'dl_face_bad', 100, 80, 50, 40, (ctx) => {
      ctx.strokeStyle = '#2b190e';
      ctx.lineWidth = 4;
      ctx.stroke(new Path2D('M-22 -10 L-10 2 M-10 -10 L-22 2 M10 -10 L22 2 M22 -10 L10 2 M-10 20 Q0 10 10 20'));
    });
    return;
  }

  // Chú Tễu Rối Nước
  makeCanvasTexture(scene, 'teu_cape', 130, 120, 95, 75, (ctx) => {
    ctx.translate(34, -14);
    const cape = new Path2D('M-34 14 C-86 2 -92 -34 -80 -42 C-52 -44 -34 -14 -34 14 Z');
    ctx.fillStyle = '#e6533c';
    ctx.fill(cape);
    ctx.strokeStyle = '#7a1c14';
    ctx.lineWidth = 4;
    ctx.stroke(cape);
  });

  makeCanvasTexture(scene, 'teu_body', 160, 180, 80, 95, (ctx) => {
    // Iconic double peach-bun topknots
    ctx.fillStyle = '#2b1d16';
    ctx.strokeStyle = '#f2c14e';
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.arc(-34, -56, 17, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(34, -56, 17, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Red vest
    const vest = new Path2D('M-38 28 Q0 52 38 28 L30 66 Q0 76 -30 66 Z');
    ctx.fillStyle = '#c92e24';
    ctx.fill(vest);
    ctx.strokeStyle = '#661611';
    ctx.lineWidth = 4;
    ctx.stroke(vest);

    // Warm cheerful face base
    ctx.fillStyle = '#ffe0bd';
    ctx.strokeStyle = '#5c3620';
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.arc(0, -10, 50, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#ff8a75';
    ctx.beginPath();
    ctx.arc(-30, 5, 9.5, 0, Math.PI * 2);
    ctx.arc(30, 5, 9.5, 0, Math.PI * 2);
    ctx.fill();
  });

  makeCanvasTexture(scene, 'teu_face_ok', 100, 90, 50, 45, (ctx) => {
    ctx.fillStyle = '#26150c';
    ctx.beginPath();
    ctx.arc(-17, -12, 6.2, 0, Math.PI * 2);
    ctx.arc(17, -12, 6.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(-15, -15, 2.2, 0, Math.PI * 2);
    ctx.arc(19, -15, 2.2, 0, Math.PI * 2);
    ctx.fill();
    const smile = new Path2D('M-15 8 Q0 28 15 8');
    ctx.fillStyle = '#d94a38';
    ctx.fill(smile);
    ctx.strokeStyle = '#5c2016';
    ctx.lineWidth = 3.8;
    ctx.stroke(smile);
  });

  makeCanvasTexture(scene, 'teu_face_bad', 100, 90, 50, 45, (ctx) => {
    ctx.strokeStyle = '#26150c';
    ctx.lineWidth = 4;
    ctx.stroke(new Path2D('M-23 -18 L-11 -6 M-11 -18 L-23 -6 M11 -18 L23 -6 M23 -18 L11 -6 M-12 20 Q0 8 12 20'));
  });
}

export class PlayerActor {
  readonly root: Phaser.GameObjects.Container;
  private scene: Phaser.Scene;
  private charId: CharacterId;
  private flapPart: Phaser.GameObjects.Image;
  private bodyGroup: Phaser.GameObjects.Container;
  private faceHappy: Phaser.GameObjects.Image;
  private faceCrash: Phaser.GameObjects.Image;
  private hatImg?: Phaser.GameObjects.Image;

  private shieldAura: Phaser.GameObjects.Arc;
  private magnetAura: Phaser.GameObjects.Arc;
  private crashPoseTimer = 0;

  constructor(scene: Phaser.Scene, x: number, y: number, charId: CharacterId, showPhoScarf = false) {
    this.scene = scene;
    this.charId = charId;
    ensureCharacterTextures(scene, charId);

    const invTex = 1 / TEX_SCALE;
    this.root = scene.add.container(x, y);

    // Shield & Magnet glowing auras behind character
    this.magnetAura = scene.add.circle(0, 0, 86, 0x4cc9f0, 0.14).setStrokeStyle(5, 0x72efdd, 0.78).setVisible(false);
    this.shieldAura = scene.add.circle(0, 0, 76, 0xffe066, 0.18).setStrokeStyle(6, 0xffd23f, 0.92).setVisible(false);
    this.root.add([this.magnetAura, this.shieldAura]);

    this.bodyGroup = scene.add.container(0, 0);

    if (charId === 'be_gao') {
      this.flapPart = scene.add.image(-40, 8, 'bg_wing').setOrigin(105 / 140, 85 / 140).setScale(invTex);
      const bodyImg = scene.add.image(0, 0, 'bg_body').setOrigin(0.5, 0.5).setScale(invTex);
      this.faceHappy = scene.add.image(0, 0, 'bg_face_ok').setOrigin(60 / 120, 45 / 100).setScale(invTex);
      this.faceCrash = scene.add.image(0, 0, 'bg_face_bad').setOrigin(60 / 120, 45 / 100).setScale(invTex).setVisible(false);
      this.bodyGroup.add([bodyImg, this.faceHappy, this.faceCrash]);
      if (showPhoScarf) {
        const scarf = scene.add.image(0, 0, 'bg_scarf').setOrigin(75 / 150, 15 / 120).setScale(invTex);
        this.bodyGroup.add(scarf);
      }
      this.hatImg = scene.add.image(0, 0, 'bg_hat').setOrigin(85 / 170, 112 / 130).setScale(invTex);
      this.root.add([this.flapPart, this.bodyGroup, this.hatImg]);
    } else if (charId === 'ca_chep') {
      this.flapPart = scene.add.image(-36, 0, 'cc_tail').setOrigin(95 / 120, 60 / 120).setScale(invTex);
      const bodyImg = scene.add.image(0, 0, 'cc_body').setOrigin(80 / 180, 75 / 150).setScale(invTex);
      this.faceHappy = scene.add.image(38, -8, 'cc_eye_ok').setOrigin(0.5, 0.5).setScale(invTex);
      this.faceCrash = scene.add.image(38, -8, 'cc_eye_bad').setOrigin(0.5, 0.5).setScale(invTex).setVisible(false);
      this.bodyGroup.add([bodyImg, this.faceHappy, this.faceCrash]);
      this.root.add([this.flapPart, this.bodyGroup]);
    } else if (charId === 'chuon_chuon') {
      this.flapPart = scene.add.image(0, 0, 'ct_wing').setOrigin(80 / 150, 70 / 140).setScale(invTex);
      const bodyImg = scene.add.image(0, 0, 'ct_body').setOrigin(0.5, 0.5).setScale(invTex);
      this.faceHappy = scene.add.image(50, 0, 'ct_face_ok').setOrigin(0.5, 0.5).setScale(invTex);
      this.faceCrash = scene.add.image(50, 0, 'ct_face_bad').setOrigin(0.5, 0.5).setScale(invTex).setVisible(false);
      this.bodyGroup.add([bodyImg, this.faceHappy, this.faceCrash]);
      this.root.add([this.flapPart, this.bodyGroup]);
    } else if (charId === 'den_long') {
      this.flapPart = scene.add.image(0, 52, 'dl_tassel').setOrigin(30 / 60, 10 / 80).setScale(invTex);
      const bodyImg = scene.add.image(0, 0, 'dl_body').setOrigin(0.5, 0.5).setScale(invTex);
      this.faceHappy = scene.add.image(0, 0, 'dl_face_ok').setOrigin(0.5, 0.5).setScale(invTex);
      this.faceCrash = scene.add.image(0, 0, 'dl_face_bad').setOrigin(0.5, 0.5).setScale(invTex).setVisible(false);
      this.bodyGroup.add([bodyImg, this.faceHappy, this.faceCrash]);
      this.root.add([this.flapPart, this.bodyGroup]);
    } else {
      // Chú Tễu
      this.flapPart = scene.add.image(-34, 14, 'teu_cape').setOrigin(95 / 130, 75 / 120).setScale(invTex);
      const bodyImg = scene.add.image(0, 0, 'teu_body').setOrigin(80 / 160, 95 / 180).setScale(invTex);
      this.faceHappy = scene.add.image(0, 0, 'teu_face_ok').setOrigin(0.5, 0.5).setScale(invTex);
      this.faceCrash = scene.add.image(0, 0, 'teu_face_bad').setOrigin(0.5, 0.5).setScale(invTex).setVisible(false);
      this.bodyGroup.add([bodyImg, this.faceHappy, this.faceCrash]);
      this.root.add([this.flapPart, this.bodyGroup]);
    }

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

  setPowerupVisuals(hasShield: boolean, hasMagnet: boolean): void {
    this.shieldAura.setVisible(hasShield);
    this.magnetAura.setVisible(hasMagnet);
  }

  destroy(): void {
    this.root.destroy();
  }

  /** Crisp upright flight — NEVER spins wildly! */
  updateFlight(dtMs: number, vy: number, elapsedSec: number, isReadyHover: boolean): void {
    if (this.shieldAura.visible) {
      const s = 1 + Math.sin(elapsedSec * 5.5) * 0.06;
      this.shieldAura.setScale(s);
    }
    if (this.magnetAura.visible) {
      const m = 1 + Math.sin(elapsedSec * 7.5) * 0.09;
      this.magnetAura.setScale(m);
    }

    if (this.crashPoseTimer > 0) {
      this.crashPoseTimer = Math.max(0, this.crashPoseTimer - dtMs);
      if (this.crashPoseTimer === 0) {
        this.restoreHappyPose();
      }
      return;
    }

    if (isReadyHover) {
      this.flapPart.setAngle(10 + Math.sin(elapsedSec * 7.5) * 14);
      this.root.setAngle(Math.sin(elapsedSec * 3) * 2);
      return;
    }

    const targetDeg = Phaser.Math.Clamp(vy * 0.022, -7, 9);
    this.root.setAngle(Phaser.Math.Linear(this.root.angle, targetDeg, 0.16));
  }

  playFlap(): void {
    if (this.crashPoseTimer > 0) {
      this.crashPoseTimer = 0;
      this.restoreHappyPose();
    }

    const targets: object[] = [this.flapPart, this.bodyGroup];
    if (this.hatImg) targets.push(this.hatImg);
    this.scene.tweens.killTweensOf(targets);

    const swing = this.charId === 'den_long' ? 24 : 36;
    this.flapPart.setAngle(swing);
    this.scene.tweens.add({
      targets: this.flapPart,
      angle: -8,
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

    if (this.hatImg) {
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

  playCrashPose(): void {
    this.crashPoseTimer = 850;
    const targets: object[] = [this.flapPart, this.bodyGroup];
    if (this.hatImg) targets.push(this.hatImg);
    this.scene.tweens.killTweensOf(targets);

    this.faceHappy.setVisible(false);
    this.faceCrash.setVisible(true);
    this.flapPart.setAngle(-25);
    this.root.setAngle(14);

    if (this.hatImg) {
      this.hatImg.setPosition(18, -26);
      this.hatImg.setAngle(26);
      this.scene.tweens.add({
        targets: this.hatImg,
        x: 0,
        y: 0,
        angle: 0,
        duration: 620,
        delay: 220,
        ease: 'Back.easeOut'
      });
    }
  }

  private restoreHappyPose(): void {
    this.faceHappy.setVisible(true);
    this.faceCrash.setVisible(false);
    if (this.hatImg) {
      this.hatImg.setPosition(0, 0);
      this.hatImg.setAngle(0);
    }
    this.flapPart.setAngle(0);
    this.root.setAngle(0);
  }
}
