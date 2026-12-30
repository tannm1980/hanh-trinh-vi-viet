import { getCharacterDef, getCharacterName } from '../data/characters';
import { getChefRank, getRankTitle } from '../data/ranks';
import { getLang } from '../i18n';
import { getLocalizedLevel } from '../i18n/levelsEn';
import type { CharacterId, LevelConfig } from '../types';

export interface GeneratedPostcard {
  dataUrl: string;
  blob: Blob | null;
  fileName: string;
  shareTitle: string;
  shareText: string;
}

function drawCharacterMiniature(
  ctx: CanvasRenderingContext2D,
  charId: CharacterId,
  cx: number,
  cy: number,
  scale: number
): void {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  if (charId === 'ca_chep') {
    const tail = new Path2D('M-38 0 C-76 -38 -88 -26 -72 0 C-88 26 -76 38 -38 0 Z');
    ctx.fillStyle = '#f5b83b';
    ctx.fill(tail);
    ctx.strokeStyle = '#853014';
    ctx.lineWidth = 4;
    ctx.stroke(tail);

    ctx.beginPath();
    ctx.ellipse(8, 0, 56, 38, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#d93b2b';
    ctx.fill();
    ctx.strokeStyle = '#5e1b12';
    ctx.lineWidth = 4.5;
    ctx.stroke();

    ctx.strokeStyle = '#fce29a';
    ctx.lineWidth = 3.5;
    ctx.stroke(new Path2D('M-24 -12 A14 14 0 0 1 -24 12 M-6 -16 A14 14 0 0 1 -6 16 M12 -14 A14 14 0 0 1 12 14'));

    ctx.fillStyle = '#fffaf0';
    ctx.beginPath();
    ctx.arc(38, -8, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#5e1b12';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.fillStyle = '#26150c';
    ctx.beginPath();
    ctx.arc(41, -8, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(43, -10, 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    return;
  }

  if (charId === 'chuon_chuon') {
    ctx.fillStyle = '#d9a452';
    ctx.strokeStyle = '#5a3a1a';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.roundRect(-84, -7, 64, 14, 7);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#d94330';
    ctx.strokeStyle = '#4f1b14';
    ctx.beginPath();
    ctx.ellipse(-8, -36, 52, 18, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#f7ce5b';
    ctx.beginPath();
    ctx.ellipse(-8, -36, 26, 7, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#4f9948';
    ctx.strokeStyle = '#1e4d23';
    ctx.beginPath();
    ctx.ellipse(-6, 36, 48, 16, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#438a49';
    ctx.strokeStyle = '#224a24';
    ctx.beginPath();
    ctx.ellipse(14, 0, 42, 22, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#f5d273';
    ctx.strokeStyle = '#5a3a1a';
    ctx.beginPath();
    ctx.arc(52, 0, 22, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#2b190e';
    ctx.beginPath();
    ctx.arc(59, -5, 5.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(61, -7, 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    return;
  }

  if (charId === 'den_long') {
    ctx.strokeStyle = '#c92c24';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(0, 50);
    ctx.lineTo(0, 82);
    ctx.stroke();

    ctx.fillStyle = '#d43126';
    ctx.strokeStyle = '#661611';
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.ellipse(0, 0, 62, 52, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = '#f7cb59';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.ellipse(0, 0, 32, 52, 0, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = '#f2ba49';
    ctx.strokeStyle = '#7a4c14';
    ctx.beginPath();
    ctx.roundRect(-24, -60, 48, 12, 4);
    ctx.roundRect(-22, 46, 44, 11, 4);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#2b190e';
    ctx.beginPath();
    ctx.arc(-18, -4, 6.5, 0, Math.PI * 2);
    ctx.arc(18, -4, 6.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(-16, -7, 2.3, 0, Math.PI * 2);
    ctx.arc(20, -7, 2.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#2b190e';
    ctx.lineWidth = 4;
    ctx.stroke(new Path2D('M-10 14 Q0 26 10 14'));
    ctx.restore();
    return;
  }

  if (charId === 'chu_teu') {
    ctx.fillStyle = '#2b1d16';
    ctx.strokeStyle = '#f2c14e';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(-34, -56, 17, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(34, -56, 17, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#ffe0bd';
    ctx.strokeStyle = '#5c3620';
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.arc(0, -10, 50, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    const vest = new Path2D('M-38 32 Q0 56 38 32 L30 66 Q0 76 -30 66 Z');
    ctx.fillStyle = '#c92e24';
    ctx.fill(vest);
    ctx.strokeStyle = '#661611';
    ctx.lineWidth = 4;
    ctx.stroke(vest);

    ctx.fillStyle = '#ff8a75';
    ctx.beginPath();
    ctx.arc(-30, 4, 9, 0, Math.PI * 2);
    ctx.arc(30, 4, 9, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#26150c';
    ctx.beginPath();
    ctx.arc(-18, -14, 6.5, 0, Math.PI * 2);
    ctx.arc(18, -14, 6.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#5c2016';
    ctx.lineWidth = 4;
    ctx.stroke(new Path2D('M-15 8 Q0 26 15 8'));
    ctx.restore();
    return;
  }

  // Default: Bé Gạo
  const leaf = new Path2D('M-40 8C-95-5-100-45-92-52C-60-55-38-25-40 8Z');
  ctx.fillStyle = '#5fbf4a';
  ctx.fill(leaf);
  ctx.strokeStyle = '#1f5a2a';
  ctx.lineWidth = 3.5;
  ctx.stroke(leaf);
  ctx.stroke(new Path2D('M-90-48L-45 4'));

  const body = new Path2D('M0-62C38-62 56-22 52 16C48 52 24 66-2 66C-32 66-54 46-52 10C-50-30-34-62 0-62Z');
  ctx.fillStyle = '#fffaf0';
  ctx.fill(body);
  ctx.strokeStyle = '#5a3a22';
  ctx.lineWidth = 4.2;
  ctx.stroke(body);

  ctx.fillStyle = '#ff9d76';
  ctx.beginPath();
  ctx.arc(-24, 20, 9, 0, Math.PI * 2);
  ctx.arc(30, 20, 9, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#33200f';
  ctx.beginPath();
  ctx.arc(-10, 0, 7, 0, Math.PI * 2);
  ctx.arc(22, 0, 7, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.arc(-8, -3, 2.5, 0, Math.PI * 2);
  ctx.arc(24, -3, 2.5, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = '#33200f';
  ctx.lineWidth = 4;
  ctx.stroke(new Path2D('M-4 18Q6 30 16 18'));

  ctx.strokeStyle = '#d9483b';
  ctx.lineWidth = 10;
  ctx.stroke(new Path2D('M-50 36Q0 58 50 36'));

  const hat = new Path2D('M-72-38L0-100L72-38Q0-18-72-38Z');
  ctx.fillStyle = '#f2cf72';
  ctx.fill(hat);
  ctx.strokeStyle = '#8a5f1e';
  ctx.lineWidth = 3.6;
  ctx.stroke(hat);
  ctx.stroke(new Path2D('M-48-50Q0-36 48-50M-24-72Q0-64 24-72'));

  ctx.restore();
}

function drawRoundedRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number): void {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number,
  maxLines = 4
): number {
  const words = text.split(/\s+/);
  let line = '';
  let lineCount = 0;

  for (let i = 0; i < words.length; i++) {
    const test = line ? `${line} ${words[i]}` : words[i];
    if (ctx.measureText(test).width > maxWidth && line) {
      lineCount += 1;
      if (lineCount >= maxLines) {
        ctx.fillText(`${line.slice(0, Math.max(0, line.length - 1))}…`, x, y);
        return y + lineHeight;
      }
      ctx.fillText(line, x, y);
      y += lineHeight;
      line = words[i];
    } else {
      line = test;
    }
  }
  if (line) {
    ctx.fillText(line, x, y);
    y += lineHeight;
  }
  return y;
}

/** Loads same-origin image safely without triggering unnecessary CORS failures on mobile WebViews */
function loadImageSafe(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

async function finalizeCanvas(
  canvas: HTMLCanvasElement,
  fileName: string,
  shareTitle: string,
  shareText: string
): Promise<GeneratedPostcard> {
  const dataUrl = canvas.toDataURL('image/png', 0.95);
  const blob = await new Promise<Blob | null>((resolve) => {
    if (typeof canvas.toBlob === 'function') {
      canvas.toBlob((b) => resolve(b), 'image/png', 0.95);
    } else {
      resolve(null);
    }
  });
  return { dataUrl, blob, fileName, shareTitle, shareText };
}

/** Checks if Web Share API with files is supported on this browser */
export function canNativeSharePostcard(postcard: GeneratedPostcard): boolean {
  if (!postcard.blob || typeof File === 'undefined') return false;
  const nav = navigator as Navigator & { canShare?: (data?: ShareData) => boolean };
  if (typeof nav.share !== 'function') return false;
  try {
    const file = new File([postcard.blob], postcard.fileName, { type: 'image/png' });
    return typeof nav.canShare === 'function' ? nav.canShare({ files: [file] }) : false;
  } catch {
    return false;
  }
}

/** MUST be called directly inside a user click handler so iOS Safari / Android Chrome preserve user gesture! */
export async function triggerNativeShare(postcard: GeneratedPostcard): Promise<'shared' | 'cancelled' | 'unsupported'> {
  if (!postcard.blob || typeof File === 'undefined') return 'unsupported';
  const nav = navigator as Navigator & { canShare?: (data?: ShareData) => boolean };
  if (typeof nav.share !== 'function') return 'unsupported';

  try {
    const file = new File([postcard.blob], postcard.fileName, { type: 'image/png' });
    if (typeof nav.canShare === 'function' && !nav.canShare({ files: [file] })) {
      return 'unsupported';
    }
    await nav.share({
      title: postcard.shareTitle,
      text: postcard.shareText,
      files: [file]
    });
    return 'shared';
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') {
      return 'cancelled';
    }
    return 'unsupported';
  }
}

/** Triggers direct file download (works cleanly on Desktop & Chrome/Edge/Android) */
export function triggerDirectDownload(postcard: GeneratedPostcard): void {
  const a = document.createElement('a');
  if (postcard.blob) {
    const blobUrl = URL.createObjectURL(postcard.blob);
    a.href = blobUrl;
    a.download = postcard.fileName;
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.setTimeout(() => URL.revokeObjectURL(blobUrl), 6000);
  } else {
    a.href = postcard.dataUrl;
    a.download = postcard.fileName;
    document.body.appendChild(a);
    a.click();
    a.remove();
  }
}

/** Generates a 1080x1080 Vietnamese Dish Postcard PNG ready for preview, share, or press-and-hold save */
export async function generateDishPostcard(rawLevel: LevelConfig, stars: number): Promise<GeneratedPostcard> {
  const level = getLocalizedLevel(rawLevel);
  const en = getLang() === 'en';
  const dishImg = await loadImageSafe(level.dishImage);
  const W = 1080;
  const H = 1080;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D unavailable');

  ctx.fillStyle = '#8f2019';
  ctx.fillRect(0, 0, W, H);

  const grad = ctx.createLinearGradient(0, 40, 0, H - 40);
  grad.addColorStop(0, '#fcf5e3');
  grad.addColorStop(1, '#eddcb6');
  drawRoundedRect(ctx, 36, 36, W - 72, H - 72, 34);
  ctx.fillStyle = grad;
  ctx.fill();
  ctx.lineWidth = 6;
  ctx.strokeStyle = '#d9a441';
  ctx.stroke();

  ctx.fillStyle = '#9e231b';
  ctx.font = '800 28px "Be Vietnam Pro", "Segoe UI", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(
    en ? 'RECIPE POSTCARD · FLAVORS OF VIETNAM' : 'BƯU THIẾP SỔ BẾP · HÀNH TRÌNH VỊ VIỆT',
    W / 2,
    104
  );

  ctx.strokeStyle = '#d9a441';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(200, 126);
  ctx.lineTo(W - 200, 126);
  ctx.stroke();

  const cx = W / 2;
  const cy = 296;
  const r = 148;
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.closePath();
  ctx.fillStyle = '#fdf6e3';
  ctx.fill();
  ctx.clip();
  if (dishImg) {
    ctx.drawImage(dishImg, cx - r, cy - r, r * 2, r * 2);
  } else {
    ctx.font = '120px "Segoe UI Emoji", "Apple Color Emoji", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(level.dishEmoji, cx, cy + 6);
  }
  ctx.restore();

  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.lineWidth = 8;
  ctx.strokeStyle = '#d49b26';
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = '#9e231b';
  ctx.font = '800 60px "Playfair Display", Georgia, serif';
  ctx.fillText(level.dishName, W / 2, 514);

  ctx.fillStyle = '#5c4637';
  ctx.font = '700 27px "Be Vietnam Pro", "Segoe UI", sans-serif';
  ctx.fillText(`${level.regionLabel} · ${level.region}`, W / 2, 558);

  const starStr = '⭐'.repeat(Math.max(1, stars)) + '☆'.repeat(Math.max(0, 3 - Math.max(1, stars)));
  ctx.font = '40px "Segoe UI Emoji", "Apple Color Emoji", sans-serif';
  ctx.fillText(starStr, W / 2, 610);

  drawRoundedRect(ctx, 88, 638, W - 176, 245, 22);
  ctx.fillStyle = 'rgba(255, 252, 245, 0.9)';
  ctx.fill();
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = 'rgba(196, 146, 59, 0.55)';
  ctx.stroke();

  ctx.textAlign = 'left';
  ctx.fillStyle = '#9e231b';
  ctx.font = '800 24px "Be Vietnam Pro", "Segoe UI", sans-serif';
  ctx.fillText(en ? '💡 FUN CULINARY FACT' : '💡 ĐIỀU THÚ VỊ VỀ MÓN ĂN', 124, 684);

  ctx.fillStyle = '#2b1e16';
  ctx.font = '500 25px "Be Vietnam Pro", "Segoe UI", sans-serif';
  wrapText(ctx, level.recipe.funFact, 124, 728, W - 248, 36, 4);

  ctx.textAlign = 'center';
  ctx.fillStyle = '#5c4637';
  ctx.font = '700 22px "Be Vietnam Pro", "Segoe UI", sans-serif';
  const ingText = level.ingredients.map((i) => `${i.emoji} ${i.shortName}`).join('   ·   ');
  ctx.fillText(ingText, W / 2, 938);

  ctx.fillStyle = '#8a5f1e';
  ctx.font = '700 22px "Be Vietnam Pro", "Segoe UI", sans-serif';
  ctx.fillText(
    en
      ? 'Play free at flavors.gaohop.com · GaoHop Studio'
      : 'Chơi miễn phí tại flavors.gaohop.com · GaoHop Studio',
    W / 2,
    998
  );

  const safeSlug = level.dishName
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-zA-Z0-9]+/g, '_');

  return finalizeCanvas(
    canvas,
    en ? `FlavorsOfVietnam_${safeSlug}.png` : `HanhTrinhViViet_${safeSlug}.png`,
    en ? `${level.dishName} Postcard — Flavors of Vietnam` : `Bưu thiếp ${level.dishName} — Hành Trình Vị Việt`,
    en
      ? `I just unlocked ${level.dishName} (${level.region}) in Flavors of Vietnam!`
      : `Mình vừa mở khóa món ${level.dishName} (${level.region}) trong Hành Trình Vị Việt!`
  );
}

/** Generates a 1080x1080 Endless Mode Score & Rank Postcard PNG ready for preview, share, or save */
export async function generateEndlessPostcard(
  score: number,
  bestScore: number,
  maxCombo = 0,
  biomeLabel = 'Miền Bắc · Hà Nội',
  charId: CharacterId = 'be_gao'
): Promise<GeneratedPostcard> {
  const en = getLang() === 'en';
  const rank = getChefRank(Math.max(score, bestScore));
  const rankTitle = getRankTitle(rank);
  const heroName = getCharacterName(getCharacterDef(charId));
  const W = 1080;
  const H = 1080;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D unavailable');

  ctx.fillStyle = '#8f2019';
  ctx.fillRect(0, 0, W, H);

  const grad = ctx.createLinearGradient(0, 40, 0, H - 40);
  grad.addColorStop(0, '#fcf5e3');
  grad.addColorStop(1, '#ebd7ad');
  drawRoundedRect(ctx, 36, 36, W - 72, H - 72, 34);
  ctx.fillStyle = grad;
  ctx.fill();
  ctx.lineWidth = 6;
  ctx.strokeStyle = '#d9a441';
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.fillStyle = '#9e231b';
  ctx.font = '800 30px "Be Vietnam Pro", "Segoe UI", sans-serif';
  ctx.fillText(
    en ? '5-TIER ENDLESS KITCHEN · FLAVORS OF VIETNAM' : 'BẾP VÔ TẬN 5 TẦNG · HÀNH TRÌNH VỊ VIỆT',
    W / 2,
    114
  );

  drawCharacterMiniature(ctx, charId, W / 2, 286, 1.75);

  ctx.fillStyle = '#5c4637';
  ctx.font = '700 26px "Be Vietnam Pro", "Segoe UI", sans-serif';
  ctx.fillText(en ? 'CHEF RANK EARNED' : 'DANH HIỆU ĐẠT ĐƯỢC', W / 2, 466);

  ctx.fillStyle = '#9e231b';
  ctx.font = '800 52px "Playfair Display", Georgia, serif';
  ctx.fillText(`${rank.icon} ${rankTitle}`, W / 2, 534);

  drawRoundedRect(ctx, 110, 580, W - 220, 260, 24);
  ctx.fillStyle = 'rgba(255, 252, 245, 0.92)';
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = '#d49b26';
  ctx.stroke();

  ctx.fillStyle = '#5c4637';
  ctx.font = '700 23px "Be Vietnam Pro", "Segoe UI", sans-serif';
  ctx.fillText(en ? 'SCORE' : 'ĐIỂM LẦN NÀY', W / 2 - 210, 638);
  ctx.fillText(en ? 'BEST RECORD' : 'KỶ LỤC CAO NHẤT', W / 2 + 210, 638);

  ctx.fillStyle = '#9e231b';
  ctx.font = '800 84px "Be Vietnam Pro", "Segoe UI", sans-serif';
  ctx.fillText(`${score}`, W / 2 - 210, 732);

  ctx.fillStyle = '#c48418';
  ctx.fillText(`${bestScore}`, W / 2 + 210, 732);

  ctx.fillStyle = '#5c4637';
  ctx.font = '700 23px "Be Vietnam Pro", "Segoe UI", sans-serif';
  ctx.fillText(
    en
      ? `🌄 Reached: ${biomeLabel}   ·   🔥 Max Combo: ${maxCombo}`
      : `🌄 Vùng đạt tới: ${biomeLabel}   ·   🔥 Chuỗi Combo: ${maxCombo}`,
    W / 2,
    804
  );

  ctx.fillStyle = '#8a5f1e';
  ctx.font = '700 24px "Be Vietnam Pro", "Segoe UI", sans-serif';
  ctx.fillText(
    en
      ? `Beat this record with ${heroName} at flavors.gaohop.com!`
      : `Vượt kỷ lục này cùng ${heroName} tại flavors.gaohop.com!`,
    W / 2,
    956
  );

  return finalizeCanvas(
    canvas,
    en ? `FlavorsOfVietnam_Endless_${score}.png` : `HanhTrinhViViet_BepVoTan_${score}.png`,
    en ? `Endless Kitchen (${score} pts) — Flavors of Vietnam` : `Kỷ lục Bếp Vô Tận (${score} điểm) — Hành Trình Vị Việt`,
    en
      ? `I scored ${score} pts (${rankTitle}) in Endless Kitchen — Flavors of Vietnam!`
      : `Mình vừa đạt ${score} điểm (${rankTitle}) trong Bếp Vô Tận — Hành Trình Vị Việt!`
  );
}
