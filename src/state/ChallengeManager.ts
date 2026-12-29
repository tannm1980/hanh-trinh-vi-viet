import { getLang } from '../i18n';

export interface ChallengeInfo {
  targetScore: number;
  challengerName: string;
}

const NAME_STORAGE_KEY = 'hanh_trinh_vi_viet_player_name';

export function sanitizeDisplayName(raw: string): string {
  return raw.replace(/[<>"'&]/g, '').replace(/\s+/g, ' ').trim().slice(0, 24);
}

export function isDevModeUrl(): boolean {
  try {
    const params = new URLSearchParams(window.location.search);
    return params.get('dev') === '1';
  } catch {
    return false;
  }
}

export function parseChallengeFromUrl(): ChallengeInfo | null {
  try {
    const params = new URLSearchParams(window.location.search);
    const rawScore = params.get('challenge');
    if (!rawScore) return null;
    const targetScore = Number.parseInt(rawScore, 10);
    if (!Number.isFinite(targetScore) || targetScore <= 0 || targetScore > 9999) return null;
    const cleanName = sanitizeDisplayName(params.get('from') ?? '');
    return {
      targetScore,
      challengerName: cleanName || (getLang() === 'en' ? 'Friend' : 'Bạn bè')
    };
  } catch {
    return null;
  }
}

export function getSavedPlayerName(): string {
  try {
    return localStorage.getItem(NAME_STORAGE_KEY) ?? '';
  } catch {
    return '';
  }
}

export function savePlayerName(name: string): void {
  try {
    localStorage.setItem(NAME_STORAGE_KEY, sanitizeDisplayName(name));
  } catch {
    // ignore
  }
}

export function buildChallengeUrl(score: number, playerName: string): string {
  const url = new URL(window.location.href);
  url.search = '';
  url.hash = '';
  url.searchParams.set('challenge', String(Math.max(1, Math.floor(score))));
  const cleanName = sanitizeDisplayName(playerName);
  if (cleanName) {
    url.searchParams.set('from', cleanName);
  }
  return url.toString();
}

export async function shareOrCopyChallenge(score: number, playerName: string): Promise<'shared' | 'copied'> {
  const link = buildChallengeUrl(score, playerName);
  const en = getLang() === 'en';
  const displayName = sanitizeDisplayName(playerName) || (en ? 'I' : 'Mình');
  const title = en
    ? `Beat ${score} pts — Flavors of Vietnam`
    : `Thách đấu ${score} điểm — Hành Trình Vị Việt`;
  const text = en
    ? `⚔️ ${displayName} challenges you to beat ${score} pts in Endless Kitchen — Flavors of Vietnam!`
    : `⚔️ ${displayName} thách bạn vượt kỷ lục ${score} điểm trong Bếp Vô Tận — Hành Trình Vị Việt!`;

  if (typeof navigator.share === 'function') {
    try {
      await navigator.share({
        title,
        text,
        url: link
      });
      return 'shared';
    } catch {
      // Fall back to clipboard copy
    }
  }

  if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
    await navigator.clipboard.writeText(`${text}\n${link}`);
    return 'copied';
  }

  const ta = document.createElement('textarea');
  ta.value = `${text}\n${link}`;
  ta.style.position = 'fixed';
  ta.style.opacity = '0';
  document.body.appendChild(ta);
  ta.select();
  document.execCommand('copy');
  ta.remove();
  return 'copied';
}
