/**
 * Portal-agnostic Platform SDK wrapper (GaoHop Studio).
 * Bridges CrazyGames SDK v3 or Poki SDK when hosted on those portals,
 * enforces outbound-link compliance on strict portals via isPortalBuild(),
 * and runs cleanly with zero errors on gaohop.com / itch.io standalone builds.
 */

export type PlatformName = 'crazygames' | 'poki' | 'itch' | 'web';

interface CrazyGamesSDK {
  init?: () => Promise<void>;
  game?: {
    gameplayStart?: () => void;
    gameplayStop?: () => void;
    happytime?: () => void;
    settings?: { muteAudio?: boolean };
    addSettingsChangeListener?: (cb: (settings: { muteAudio?: boolean }) => void) => void;
  };
  ad?: {
    requestAd?: (
      type: 'midgame' | 'rewarded',
      callbacks: { adStarted?: () => void; adFinished?: () => void; adError?: (err: unknown) => void }
    ) => void;
  };
}

interface PokiSDK {
  init?: () => Promise<void>;
  gameplayStart?: () => void;
  gameplayStop?: () => void;
  gameLoadingFinished?: () => void;
  rewardedBreak?: () => Promise<boolean>;
  commercialBreak?: () => Promise<void>;
}

declare global {
  interface Window {
    CrazyGames?: { SDK?: CrazyGamesSDK };
    PokiSDK?: PokiSDK;
  }
}

class PlatformSDKManager {
  private initialized = false;

  getPlatformName(): PlatformName {
    const mode = import.meta.env.VITE_PORTAL_MODE;
    if (mode === 'crazygames' || window.CrazyGames?.SDK) return 'crazygames';
    if (mode === 'poki' || window.PokiSDK) return 'poki';
    if (mode === 'itch' || window.location.hostname.includes('itch.zone')) return 'itch';
    return 'web';
  }

  /** Strict portals (CrazyGames, Poki) disallow outbound links to external studio URLs */
  isPortalBuild(): boolean {
    const name = this.getPlatformName();
    return name === 'crazygames' || name === 'poki';
  }

  init(onPortalMuteChanged?: (muted: boolean) => void): void {
    if (this.initialized) return;
    this.initialized = true;

    try {
      const cg = window.CrazyGames?.SDK;
      if (cg) {
        void cg.init?.().then(() => {
          if (cg.game?.settings?.muteAudio && onPortalMuteChanged) {
            onPortalMuteChanged(true);
          }
          cg.game?.addSettingsChangeListener?.((s) => {
            if (typeof s.muteAudio === 'boolean') {
              onPortalMuteChanged?.(s.muteAudio);
            }
          });
        });
      }
      const poki = window.PokiSDK;
      if (poki) {
        void poki.init?.().then(() => {
          poki.gameLoadingFinished?.();
        });
      }
    } catch {
      // Ignore portal initialization errors outside hosted portal frames
    }
  }

  hasRewardedAdSupport(): boolean {
    return Boolean(window.CrazyGames?.SDK?.ad?.requestAd || window.PokiSDK?.rewardedBreak);
  }

  gameplayStart(): void {
    try {
      window.CrazyGames?.SDK?.game?.gameplayStart?.();
      window.PokiSDK?.gameplayStart?.();
    } catch {
      // Ignore portal SDK errors
    }
  }

  gameplayStop(): void {
    try {
      window.CrazyGames?.SDK?.game?.gameplayStop?.();
      window.PokiSDK?.gameplayStop?.();
    } catch {
      // Ignore portal SDK errors
    }
  }

  happyTime(): void {
    try {
      window.CrazyGames?.SDK?.game?.happytime?.();
    } catch {
      // Ignore portal SDK errors
    }
  }

  async requestRewardedAd(onBeforeAd?: () => void, onAfterAd?: () => void): Promise<boolean> {
    if (window.CrazyGames?.SDK?.ad?.requestAd) {
      return new Promise((resolve) => {
        onBeforeAd?.();
        window.CrazyGames?.SDK?.ad?.requestAd?.('rewarded', {
          adFinished: () => {
            onAfterAd?.();
            resolve(true);
          },
          adError: () => {
            onAfterAd?.();
            resolve(false);
          }
        });
      });
    }

    if (window.PokiSDK?.rewardedBreak) {
      try {
        onBeforeAd?.();
        const rewarded = await window.PokiSDK.rewardedBreak();
        onAfterAd?.();
        return Boolean(rewarded);
      } catch {
        onAfterAd?.();
        return false;
      }
    }

    return false;
  }
}

export const PlatformSDK = new PlatformSDKManager();
