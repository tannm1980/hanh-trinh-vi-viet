/**
 * Portal-agnostic Platform SDK wrapper.
 * Automatically bridges CrazyGames SDK or Poki SDK when hosted on those portals,
 * and runs cleanly with zero external errors on standalone Cloudflare / itch.io web builds.
 */

interface CrazyGamesSDK {
  game?: {
    gameplayStart?: () => void;
    gameplayStop?: () => void;
    happytime?: () => void;
  };
  ad?: {
    requestAd?: (
      type: 'midgame' | 'rewarded',
      callbacks: { adStarted?: () => void; adFinished?: () => void; adError?: (err: unknown) => void }
    ) => void;
  };
}

interface PokiSDK {
  gameplayStart?: () => void;
  gameplayStop?: () => void;
  rewardedBreak?: () => Promise<boolean>;
}

declare global {
  interface Window {
    CrazyGames?: { SDK?: CrazyGamesSDK };
    PokiSDK?: PokiSDK;
  }
}

class PlatformSDKManager {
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
