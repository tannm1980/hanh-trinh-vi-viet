import type { LevelProgress, SaveData } from '../types';
import { LEVELS } from '../data/levels';

const STORAGE_KEY = 'hanh_trinh_vi_viet_save_v2';

const DEFAULT_SAVE: SaveData = {
  unlockedLevel: 1,
  levels: {},
  muted: false,
  testUnlockAll: false,
  prologueSeen: false,
  tutorialSeen: false,
  endlessBestScore: 0
};

export class SaveManager {
  private data: SaveData;

  constructor() {
    this.data = this.load();
  }

  private load(): SaveData {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return structuredClone(DEFAULT_SAVE);
      const parsed = JSON.parse(raw) as Partial<SaveData>;
      return {
        ...structuredClone(DEFAULT_SAVE),
        ...parsed,
        levels: { ...(parsed.levels ?? {}) }
      };
    } catch {
      return structuredClone(DEFAULT_SAVE);
    }
  }

  private persist(): void {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.data));
    } catch {
      // Ignore storage errors in restricted environments
    }
  }

  getData(): SaveData {
    return this.data;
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

  recordLevelWin(levelId: number, mistakes: number): { stars: number } {
    const stars = mistakes === 0 ? 3 : mistakes === 1 ? 2 : 1;
    const prev = this.data.levels[levelId];

    this.data.levels[levelId] = {
      completed: true,
      stars: Math.max(prev?.stars ?? 0, stars),
      bestMistakes: prev ? Math.min(prev.bestMistakes, mistakes) : mistakes
    };

    if (levelId >= this.data.unlockedLevel && levelId < LEVELS.length) {
      this.data.unlockedLevel = levelId + 1;
    }

    this.persist();
    return { stars };
  }

  setMuted(muted: boolean): void {
    this.data.muted = muted;
    this.persist();
  }

  toggleTestUnlockAll(): boolean {
    this.data.testUnlockAll = !this.data.testUnlockAll;
    this.persist();
    return this.data.testUnlockAll;
  }

  recordEndlessScore(score: number): boolean {
    if (score > this.data.endlessBestScore) {
      this.data.endlessBestScore = score;
      this.persist();
      return true;
    }
    return false;
  }

  resetProgress(): void {
    const muted = this.data.muted;
    this.data = { ...structuredClone(DEFAULT_SAVE), muted };
    this.persist();
  }
}
