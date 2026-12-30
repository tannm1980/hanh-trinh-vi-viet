import type { CharacterId, HudSnapshot } from '../types';
import type { ChallengeInfo } from '../state/ChallengeManager';

export type ToastKind = 'info' | 'good' | 'warn' | 'bad';

export interface EndlessResult {
  score: number;
  maxCombo: number;
  biomeLabel: string;
  challengeBeaten: boolean;
  canOfferRevive: boolean;
  durationSec: number;
  dailyDateKey?: string;
}

export interface GameBridgeCallbacks {
  onHudUpdate: (snapshot: HudSnapshot) => void;
  onLevelComplete: (levelId: number, mistakes: number) => void;
  onEndlessGameOver: (result: EndlessResult) => void;
  onIngredientCollected: () => void;
  onToast: (message: string, kind: ToastKind) => void;
}

export class GameBridge {
  private callbacks: GameBridgeCallbacks;
  private startLevelHandler?: (levelId: number, charId: CharacterId, isFirstRun: boolean) => void;
  private startEndlessHandler?: (charId: CharacterId, challenge: ChallengeInfo | null, dailyDateKey: string | null) => void;
  private reviveEndlessHandler?: () => void;
  private pauseHandler?: (paused: boolean) => void;
  private stopHandler?: () => void;

  constructor(callbacks: GameBridgeCallbacks) {
    this.callbacks = callbacks;
  }

  registerSceneHandlers(handlers: {
    startLevel: (levelId: number, charId: CharacterId, isFirstRun: boolean) => void;
    startEndless: (charId: CharacterId, challenge: ChallengeInfo | null, dailyDateKey: string | null) => void;
    reviveEndless: () => void;
    setPaused: (paused: boolean) => void;
    stopToIdle: () => void;
  }): void {
    this.startLevelHandler = handlers.startLevel;
    this.startEndlessHandler = handlers.startEndless;
    this.reviveEndlessHandler = handlers.reviveEndless;
    this.pauseHandler = handlers.setPaused;
    this.stopHandler = handlers.stopToIdle;
  }

  startLevel(levelId: number, charId: CharacterId, isFirstRun = false): void {
    this.startLevelHandler?.(levelId, charId, isFirstRun);
  }

  startEndless(charId: CharacterId, challenge: ChallengeInfo | null = null, dailyDateKey: string | null = null): void {
    this.startEndlessHandler?.(charId, challenge, dailyDateKey);
  }

  reviveEndless(): void {
    this.reviveEndlessHandler?.();
  }

  setPaused(paused: boolean): void {
    this.pauseHandler?.(paused);
  }

  stopToIdle(): void {
    this.stopHandler?.();
  }

  emitHud(snapshot: HudSnapshot): void {
    this.callbacks.onHudUpdate(snapshot);
  }

  emitLevelComplete(levelId: number, mistakes: number): void {
    this.callbacks.onLevelComplete(levelId, mistakes);
  }

  emitEndlessGameOver(result: EndlessResult): void {
    this.callbacks.onEndlessGameOver(result);
  }

  emitIngredientCollected(): void {
    this.callbacks.onIngredientCollected();
  }

  emitToast(message: string, kind: ToastKind = 'info'): void {
    this.callbacks.onToast(message, kind);
  }
}
