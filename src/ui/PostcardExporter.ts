import type { LevelConfig } from '../types';
import { getChefRank } from '../data/ranks';

export interface GeneratedPostcard {
  dataUrl: string;
  blob: Blob | null;
  fileName: string;
  shareTitle: string;
  shareText: string;
}

function drawBeGaoMiniature(ctx: CanvasRenderingContext2D, cx: number, cy: number, scale: number): void {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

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
export async function generateDishPostcard(level: LevelConfig, stars: number): Promise<GeneratedPostcard> {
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
  ctx.fillText('BƯU THIẾP SỔ BẾP · HÀNH TRÌNH VỊ VIỆT', W / 2, 104);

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
  ctx.fillText('💡 ĐIỀU THÚ VỊ VỀ MÓN ĂN', 124, 684);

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
  ctx.fillText('Khám phá tinh hoa ẩm thực ba miền · Hành Trình Vị Việt', W / 2, 998);

  const safeSlug = level.dishName
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-zA-Z0-9]+/g, '_');

  return finalizeCanvas(
    canvas,
    `HanhTrinhViViet_${safeSlug}.png`,
    `Bưu thiếp ${level.dishName} — Hành Trình Vị Việt`,
    `Mình vừa mở khóa món ${level.dishName} (${level.region}) trong Hành Trình Vị Việt!`
  );
}

/** Generates a 1080x1080 Endless Mode Score & Rank Postcard PNG ready for preview, share, or save */
export async function generateEndlessPostcard(
  score: number,
  bestScore: number,
  maxCombo = 0,
  biomeLabel = 'Miền Bắc · Hà Nội'
): Promise<GeneratedPostcard> {
  const rank = getChefRank(Math.max(score, bestScore));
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
  ctx.fillText('BẾP VÔ TẬN 5 TẦNG · HÀNH TRÌNH VỊ VIỆT', W / 2, 114);

  drawBeGaoMiniature(ctx, W / 2, 286, 1.8);

  ctx.fillStyle = '#5c4637';
  ctx.font = '700 26px "Be Vietnam Pro", "Segoe UI", sans-serif';
  ctx.fillText('DANH HIỆU ĐẠT ĐƯỢC', W / 2, 466);

  ctx.fillStyle = '#9e231b';
  ctx.font = '800 54px "Playfair Display", Georgia, serif';
  ctx.fillText(`${rank.icon} ${rank.title}`, W / 2, 534);

  drawRoundedRect(ctx, 110, 580, W - 220, 260, 24);
  ctx.fillStyle = 'rgba(255, 252, 245, 0.92)';
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = '#d49b26';
  ctx.stroke();

  ctx.fillStyle = '#5c4637';
  ctx.font = '700 23px "Be Vietnam Pro", "Segoe UI", sans-serif';
  ctx.fillText('ĐIỂM LẦN NÀY', W / 2 - 210, 638);
  ctx.fillText('KỶ LỤC CAO NHẤT', W / 2 + 210, 638);

  ctx.fillStyle = '#9e231b';
  ctx.font = '800 84px "Be Vietnam Pro", "Segoe UI", sans-serif';
  ctx.fillText(`${score}`, W / 2 - 210, 732);

  ctx.fillStyle = '#c48418';
  ctx.fillText(`${bestScore}`, W / 2 + 210, 732);

  ctx.fillStyle = '#5c4637';
  ctx.font = '700 23px "Be Vietnam Pro", "Segoe UI", sans-serif';
  ctx.fillText(`🌄 Vùng đạt tới: ${biomeLabel}   ·   🔥 Chuỗi Combo: ${maxCombo}`, W / 2, 804);

  ctx.fillStyle = '#8a5f1e';
  ctx.font = '700 26px "Be Vietnam Pro", "Segoe UI", sans-serif';
  ctx.fillText('Bạn có vượt qua được kỷ lục này cùng Bé Gạo không?', W / 2, 956);

  return finalizeCanvas(
    canvas,
    `HanhTrinhViViet_BepVoTan_${score}.png`,
    `Kỷ lục Bếp Vô Tận (${score} điểm) — Hành Trình Vị Việt`,
    `Mình vừa đạt ${score} điểm (${rank.title}) trong Bếp Vô Tận — Hành Trình Vị Việt!`
  );
}
