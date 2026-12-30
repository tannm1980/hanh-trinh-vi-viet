import { PlatformSDK } from '../platform/PlatformSDK';
import { sanitizeDisplayName } from '../state/ChallengeManager';
import type { CharacterId } from '../types';

export type LeaderboardMode = 'daily' | 'alltime';

export interface LeaderboardEntry {
  nickname: string;
  score: number;
  maxCombo: number;
  charId: CharacterId;
  dateKey: string;
  isLocal?: boolean;
}

export interface SubmitScoreInput {
  nickname: string;
  score: number;
  maxCombo: number;
  charId: CharacterId;
  durationSec: number;
  mode: LeaderboardMode;
  dateKey: string;
}

const LOCAL_LB_KEY = 'gaohop_flavors_lb_local_v1';
const API_BASE = (import.meta.env.VITE_LEADERBOARD_API || 'https://api.gaohop.com').replace(/\/+$/, '');

function loadLocalEntries(): LeaderboardEntry[] {
  try {
    const raw = localStorage.getItem(LOCAL_LB_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as LeaderboardEntry[]) : [];
  } catch {
    return [];
  }
}

function saveLocalEntry(entry: LeaderboardEntry): void {
  try {
    const current = loadLocalEntries();
    current.push({ ...entry, isLocal: true });
    current.sort((a, b) => b.score - a.score || b.maxCombo - a.maxCombo);
    localStorage.setItem(LOCAL_LB_KEY, JSON.stringify(current.slice(0, 30)));
  } catch {
    // ignore storage limits
  }
}

function getLocalFiltered(mode: LeaderboardMode, dateKey: string): LeaderboardEntry[] {
  const all = loadLocalEntries();
  const filtered = mode === 'daily' ? all.filter((e) => e.dateKey === dateKey) : all;
  return filtered.sort((a, b) => b.score - a.score || b.maxCombo - a.maxCombo).slice(0, 20);
}

export async function fetchLeaderboard(
  mode: LeaderboardMode,
  dateKey: string
): Promise<{ entries: LeaderboardEntry[]; online: boolean }> {
  // Strict portals often restrict third-party API calls; keep local fallback instantaneous
  if (PlatformSDK.isPortalBuild()) {
    return { entries: getLocalFiltered(mode, dateKey), online: false };
  }

  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), 3200);
  try {
    const url = new URL(`${API_BASE}/scores`);
    url.searchParams.set('mode', mode);
    if (mode === 'daily') url.searchParams.set('date', dateKey);

    const res = await fetch(url.toString(), { signal: controller.signal });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = (await res.json()) as { entries?: LeaderboardEntry[] };
    if (Array.isArray(data.entries)) {
      return { entries: data.entries, online: true };
    }
    return { entries: getLocalFiltered(mode, dateKey), online: false };
  } catch {
    return { entries: getLocalFiltered(mode, dateKey), online: false };
  } finally {
    window.clearTimeout(timer);
  }
}

export async function submitLeaderboardScore(
  input: SubmitScoreInput
): Promise<{ ok: boolean; online: boolean; rank?: number }> {
  const cleanName = sanitizeDisplayName(input.nickname) || 'Chef';
  const entry: LeaderboardEntry = {
    nickname: cleanName,
    score: Math.max(0, Math.floor(input.score)),
    maxCombo: Math.max(0, Math.floor(input.maxCombo)),
    charId: input.charId,
    dateKey: input.dateKey,
    isLocal: true
  };

  saveLocalEntry(entry);

  if (PlatformSDK.isPortalBuild() || entry.score <= 0) {
    return { ok: true, online: false };
  }

  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), 3800);
  try {
    const res = await fetch(`${API_BASE}/scores`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        nickname: cleanName,
        score: entry.score,
        maxCombo: entry.maxCombo,
        charId: entry.charId,
        durationSec: Math.max(1, Math.round(input.durationSec)),
        mode: input.mode,
        dateKey: input.dateKey
      }),
      signal: controller.signal
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const body = (await res.json()) as { rank?: number };
    return { ok: true, online: true, rank: body.rank };
  } catch {
    return { ok: true, online: false };
  } finally {
    window.clearTimeout(timer);
  }
}
