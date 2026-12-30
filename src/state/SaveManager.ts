import { CHARACTERS, getCharacterDef } from '../data/characters';
import { LEVELS } from '../data/levels';
import { detectDefaultLang, type Lang } from '../i18n';
import type { CharacterId, DailyQuestState, LevelProgress, SaveData } from '../types';

const STORAGE_KEY = 'hanh_trinh_vi_viet_save_v2';

function todayKey(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function createDailyQuests(): DailyQuestState[] {
  return [
    {
      id: 'q_collect',
      type: 'collect_ingredients',
      titleVi: 'Nhặt 10 nguyên liệu trong các chuyến bay',
      titleEn: 'Collect 10 ingredients during flights',
      target: 10,
      progress: 0,
      rewardCoins: 45,
      claimed: false
    },
    {
      id: 'q_combo',
      type: 'reach_combo',
      titleVi: 'Đạt chuỗi Combo 3 lần ở Bếp Vô Tận',
      titleEn: 'Reach a 3-pickup Combo in Endless Kitchen',
      target: 3,
      progress: 0,
      rewardCoins: 55,
      claimed: false
    },
    {
      id: 'q_clear',
      type: 'clear_stage',
      titleVi: 'Hoàn thành 1 màn chơi bất kỳ',
      titleEn: 'Complete any 1 Story stage',
      target: 1,
      progress: 0,
      rewardCoins: 50,
      claimed: false
    }
  ];
}

const DEFAULT_SAVE: SaveData = {
  lang: undefined,
  unlockedLevel: 1,
  levels: {},
  selectedCharacter: 'be_gao',
  unlockedCharacters: ['be_gao'],
  coins: 0,
  dailyQuestDate: todayKey(),
  dailyQuests: createDailyQuests(),
  muted: false,
  bgmMuted: false,
  testUnlockAll: false,
  prologueSeen: false,
  tutorialSeen: false,
  endlessBestScore: 0,
  dailyBestDate: '',
  dailyBestScore: 0
};

export class SaveManager {
  private data: SaveData;

  constructor() {
    this.data = this.load();
    this.ensureDailyQuestsFresh();
    this.syncMilestoneCharacterUnlocks();
  }

  private load(): SaveData {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return structuredClone(DEFAULT_SAVE);
      const parsed = JSON.parse(raw) as Partial<SaveData>;
      return {
        ...structuredClone(DEFAULT_SAVE),
        ...parsed,
        levels: { ...(parsed.levels ?? {}) },
        unlockedCharacters: Array.from(new Set<CharacterId>(['be_gao', ...(parsed.unlockedCharacters ?? [])])),
        dailyQuests: Array.isArray(parsed.dailyQuests) && parsed.dailyQuests.length > 0 ? parsed.dailyQuests : createDailyQuests()
      };
    } catch {
      return structuredClone(DEFAULT_SAVE);
    }
  }

  private persist(): void {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.data));
    } catch {
      // Ignore storage quota errors
    }
  }

  ensureDailyQuestsFresh(): void {
    const today = todayKey();
    if (this.data.dailyQuestDate !== today) {
      this.data.dailyQuestDate = today;
      this.data.dailyQuests = createDailyQuests();
      this.persist();
    }
  }

  getData(): SaveData {
    this.ensureDailyQuestsFresh();
    return this.data;
  }

  getLang(): Lang {
    return this.data.lang ?? detectDefaultLang();
  }

  setLang(lang: Lang): void {
    this.data.lang = lang;
    this.persist();
  }

  markPrologueSeen(): void {
    this.data.prologueSeen = true;
    this.persist();
  }

  markTutorialSeen(): void {
    this.data.tutorialSeen = true;
    this.persist();
  }

  isLevelUnlocked(levelId: number): boolean {
    if (this.data.testUnlockAll) return true;
    return levelId <= this.data.unlockedLevel;
  }

  getLevelProgress(levelId: number): LevelProgress | undefined {
    return this.data.levels[levelId];
  }

  getCompletedLevelIds(): number[] {
    return Object.entries(this.data.levels)
      .filter(([, p]) => p.completed)
      .map(([id]) => Number(id));
  }

  isAllCompleted(): boolean {
    return this.getCompletedLevelIds().length >= LEVELS.length;
  }

  getTotalStars(): number {
    return Object.values(this.data.levels).reduce((acc, p) => acc + (p.stars ?? 0), 0);
  }

  addCoins(amount: number): void {
    if (amount <= 0) return;
    this.data.coins += Math.floor(amount);
    this.persist();
  }

  spendCoins(amount: number): boolean {
    if (amount <= 0) return true;
    if (this.data.coins < amount) return false;
    this.data.coins -= amount;
    this.persist();
    return true;
  }

  recordQuestProgress(type: DailyQuestState['type'], value: number, mode: 'add' | 'max' = 'add'): void {
    this.ensureDailyQuestsFresh();
    let changed = false;
    for (const q of this.data.dailyQuests) {
      if (q.type !== type || q.claimed) continue;
      const next = mode === 'add' ? Math.min(q.target, q.progress + value) : Math.min(q.target, Math.max(q.progress, value));
      if (next !== q.progress) {
        q.progress = next;
        changed = true;
      }
    }
    if (changed) this.persist();
  }

  claimQuest(questId: string): number {
    this.ensureDailyQuestsFresh();
    const q = this.data.dailyQuests.find((item) => item.id === questId);
    if (!q || q.claimed || q.progress < q.target) return 0;
    q.claimed = true;
    this.data.coins += q.rewardCoins;
    this.persist();
    return q.rewardCoins;
  }

  getClaimableQuestCount(): number {
    this.ensureDailyQuestsFresh();
    return this.data.dailyQuests.filter((q) => !q.claimed && q.progress >= q.target).length;
  }

  syncMilestoneCharacterUnlocks(): CharacterId[] {
    const newlyUnlocked: CharacterId[] = [];
    const totalStars = this.getTotalStars();
    const allDone = this.isAllCompleted();
    const bestEndless = this.data.endlessBestScore;

    for (const ch of CHARACTERS) {
      if (this.data.unlockedCharacters.includes(ch.id)) continue;
      const unlockedByMilestone =
        (ch.unlockStars !== undefined && totalStars >= ch.unlockStars) ||
        (ch.unlockAllLevels && allDone) ||
        (ch.unlockEndlessScore !== undefined && bestEndless >= ch.unlockEndlessScore);

      if (unlockedByMilestone) {
        this.data.unlockedCharacters.push(ch.id);
        newlyUnlocked.push(ch.id);
      }
    }

    if (newlyUnlocked.length > 0) this.persist();
    return newlyUnlocked;
  }

  isCharacterUnlocked(id: CharacterId): boolean {
    if (this.data.testUnlockAll) return true;
    return this.data.unlockedCharacters.includes(id);
  }

  selectCharacter(id: CharacterId): boolean {
    if (!this.isCharacterUnlocked(id)) return false;
    this.data.selectedCharacter = id;
    this.persist();
    return true;
  }

  buyCharacterWithCoins(id: CharacterId): { ok: boolean; needMore: number } {
    if (this.isCharacterUnlocked(id)) return { ok: true, needMore: 0 };
    const def = getCharacterDef(id);
    if (this.data.coins < def.unlockCostCoins) {
      return { ok: false, needMore: def.unlockCostCoins - this.data.coins };
    }
    this.data.coins -= def.unlockCostCoins;
    this.data.unlockedCharacters.push(id);
    this.data.selectedCharacter = id;
    this.persist();
    return { ok: true, needMore: 0 };
  }

  recordLevelWin(levelId: number, mistakes: number): { stars: number; coinsAwarded: number; newlyUnlockedChars: CharacterId[] } {
    const stars = mistakes === 0 ? 3 : mistakes === 1 ? 2 : 1;
    const prev = this.data.levels[levelId];
    const isFirstClear = !prev?.completed;
    const coinsAwarded = isFirstClear ? 35 + stars * 10 : 12 + stars * 5;

    this.data.levels[levelId] = {
      completed: true,
      stars: Math.max(prev?.stars ?? 0, stars),
      bestMistakes: prev ? Math.min(prev.bestMistakes, mistakes) : mistakes
    };

    if (levelId >= this.data.unlockedLevel && levelId < LEVELS.length) {
      this.data.unlockedLevel = levelId + 1;
    }

    this.data.coins += coinsAwarded;
    this.recordQuestProgress('clear_stage', 1, 'add');
    const newlyUnlockedChars = this.syncMilestoneCharacterUnlocks();

    this.persist();
    return { stars, coinsAwarded, newlyUnlockedChars };
  }

  setMuted(muted: boolean): void {
    this.data.muted = muted;
    this.persist();
  }

  setBgmMuted(bgmMuted: boolean): void {
    this.data.bgmMuted = bgmMuted;
    this.persist();
  }

  toggleTestUnlockAll(): boolean {
    this.data.testUnlockAll = !this.data.testUnlockAll;
    this.persist();
    return this.data.testUnlockAll;
  }

  getDailyBest(dateKey: string): number {
    return this.data.dailyBestDate === dateKey ? this.data.dailyBestScore : 0;
  }

  recordEndlessRun(
    score: number,
    maxCombo: number,
    dailyDateKey?: string
  ): { isNewBest: boolean; isNewDailyBest: boolean; coinsAwarded: number; newlyUnlockedChars: CharacterId[] } {
    const isNewBest = score > this.data.endlessBestScore;
    if (isNewBest) {
      this.data.endlessBestScore = score;
    }
    let isNewDailyBest = false;
    if (dailyDateKey) {
      const prevDaily = this.data.dailyBestDate === dailyDateKey ? this.data.dailyBestScore : 0;
      if (score > prevDaily) {
        this.data.dailyBestDate = dailyDateKey;
        this.data.dailyBestScore = score;
        isNewDailyBest = true;
      }
    }
    const coinsAwarded = Math.min(120, Math.floor(score * 1.2) + maxCombo * 3);
    this.data.coins += coinsAwarded;
    if (maxCombo > 0) {
      this.recordQuestProgress('reach_combo', maxCombo, 'max');
    }
    const newlyUnlockedChars = this.syncMilestoneCharacterUnlocks();
    this.persist();
    return { isNewBest, isNewDailyBest, coinsAwarded, newlyUnlockedChars };
  }

  resetProgress(): void {
    const muted = this.data.muted;
    const bgmMuted = this.data.bgmMuted;
    const lang = this.data.lang;
    this.data = { ...structuredClone(DEFAULT_SAVE), muted, bgmMuted, lang, dailyQuestDate: todayKey(), dailyQuests: createDailyQuests() };
    this.persist();
  }
}
