import type { HudSnapshot } from '../types';
import type { ChallengeInfo } from '../state/ChallengeManager';

export type ToastKind = 'info' | 'good' | 'warn' | 'bad';

export interface EndlessResult {
  score: number;
  maxCombo: number;
  biomeLabel: string;
  challengeBeaten: boolean;
}

export interface GameBridgeCallbacks {
  onHudUpdate: (snapshot: HudSnapshot) => void;
  onLevelComplete: (levelId: number, mistakes: number) => void;
  onEndlessGameOver: (result: EndlessResult) => void;
  onToast: (message: string, kind: ToastKind) => void;
}

export class GameBridge {
  private callbacks: GameBridgeCallbacks;
  private startLevelHandler?: (levelId: number, isFirstRun: boolean) => void;
  private startEndlessHandler?: (challenge: ChallengeInfo | null) => void;
  private pauseHandler?: (paused: boolean) => void;
  private stopHandler?: () => void;

  constructor(callbacks: GameBridgeCallbacks) {
    this.callbacks = callbacks;
  }

  registerSceneHandlers(handlers: {
    startLevel: (levelId: number, isFirstRun: boolean) => void;
    startEndless: (challenge: ChallengeInfo | null) => void;
    setPaused: (paused: boolean) => void;
    stopToIdle: () => void;
  }): void {
    this.startLevelHandler = handlers.startLevel;
    this.startEndlessHandler = handlers.startEndless;
    this.pauseHandler = handlers.setPaused;
    this.stopHandler = handlers.stopToIdle;
  }

  startLevel(levelId: number, isFirstRun = false): void {
    this.startLevelHandler?.(levelId, isFirstRun);
  }

  startEndless(challenge: ChallengeInfo | null = null): void {
    this.startEndlessHandler?.(challenge);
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

  emitToast(message: string, kind: ToastKind = 'info'): void {
    this.callbacks.onToast(message, kind);
  }
}
