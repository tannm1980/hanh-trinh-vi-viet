import {
  CHARACTERS,
  characterPortraitSvg,
  getCharacterDef,
  getCharacterDesc,
  getCharacterHint,
  getCharacterName
} from '../data/characters';
import { getLevelById, LEVELS } from '../data/levels';
import { getChefRank, getNextChefRank, getRankTitle } from '../data/ranks';
import type { EndlessResult, GameBridge, ToastKind } from '../game/GameBridge';
import { getUtcDateKey } from '../game/systems/DailySeed';
import type { SoundManager } from '../game/systems/SoundManager';
import { getLang, setLang, t } from '../i18n';
import { getLocalizedLevel } from '../i18n/levelsEn';
import { fetchLeaderboard, type LeaderboardMode, submitLeaderboardScore } from '../net/LeaderboardClient';
import { PlatformSDK } from '../platform/PlatformSDK';
import {
  type ChallengeInfo,
  getSavedPlayerName,
  isDevModeUrl,
  parseChallengeFromUrl,
  savePlayerName,
  shareOrCopyChallenge
} from '../state/ChallengeManager';
import type { SaveManager } from '../state/SaveManager';
import type { CharacterId, HudSnapshot, LevelConfig } from '../types';
import {
  canNativeSharePostcard,
  generateDishPostcard,
  generateEndlessPostcard,
  type GeneratedPostcard,
  triggerDirectDownload,
  triggerNativeShare
} from './PostcardExporter';

const REVIVE_COST_COINS = 30;
const FEEDBACK_STORAGE_KEY = 'hanh_trinh_vi_viet_feedback_v1';

function escapeHtml(raw: string): string {
  return raw
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export class AppUI {
  private root: HTMLElement;
  private toastRoot: HTMLElement;
  private bridge: GameBridge;
  private saveMgr: SaveManager;
  private soundMgr: SoundManager;

  private activeHud: HudSnapshot | null = null;
  private isInGame = false;
  private activeScreen: 'prologue' | 'map' | 'cookbook' | 'finale' = 'prologue';
  private incomingChallenge: ChallengeInfo | null = null;
  private lastRunDailyDateKey: string | null = null;
  private devModeEnabled = false;

  constructor(root: HTMLElement, toastRoot: HTMLElement, bridge: GameBridge, saveMgr: SaveManager, soundMgr: SoundManager) {
    this.root = root;
    this.toastRoot = toastRoot;
    this.bridge = bridge;
    this.saveMgr = saveMgr;
    this.soundMgr = soundMgr;
    this.incomingChallenge = parseChallengeFromUrl();
    this.devModeEnabled = isDevModeUrl();
    if (!this.devModeEnabled && this.saveMgr.getData().testUnlockAll) {
      this.saveMgr.toggleTestUnlockAll();
    }
  }

  init(): void {
    this.syncOuterChrome();
    if (this.incomingChallenge || !this.saveMgr.getData().prologueSeen) {
      this.renderPrologue();
    } else {
      this.renderWorldMap();
    }
  }

  /** Called when browser tab is hidden so gameplay pauses cleanly with a visible resume screen */
  autoPauseOnHide(): void {
    if (!this.isInGame) return;
    if (document.getElementById('pause-modal')) return;
    this.bridge.setPaused(true);
    this.renderPauseOverlay();
  }

  private toggleLanguage(): void {
    const next = getLang() === 'vi' ? 'en' : 'vi';
    setLang(next);
    this.saveMgr.setLang(next);
    this.soundMgr.playClick();
    this.syncOuterChrome();
    if (this.activeScreen === 'prologue') {
      this.renderPrologue();
    } else if (this.activeScreen === 'cookbook') {
      this.renderCookbook();
    } else if (this.activeScreen === 'finale') {
      this.renderFinale();
    } else {
      this.renderWorldMap();
    }
  }

  /** Keeps desktop sidebars and document <title> synchronized with VI / EN toggle */
  private syncOuterChrome(): void {
    const en = getLang() === 'en';
    document.title = en
      ? 'Flavors of Vietnam — Discover Vietnamese Cuisine'
      : 'Hành Trình Vị Việt — Khám Phá Ẩm Thực Ba Miền';

    const leftCard = document.querySelector('.desktop-side-left .side-scroll-card');
    if (leftCard) {
      leftCard.innerHTML = en
        ? `
          <p class="side-kicker">HEIRLOOM RECIPE BOOK</p>
          <h1>Flavors of<br /><span>Vietnam</span></h1>
          <p class="side-desc">
            Fly across North, Central &amp; South Vietnam with charming folk heroes to recover Grandma’s 10 lost
            recipes and light up the <strong>Grand Reunion Feast</strong>.
          </p>
          <div class="side-keys">
            <div><kbd>Click</kbd> / <kbd>Space</kbd> / <kbd>↑</kbd> Flap upward</div>
            <div><kbd>Tap</kbd> Smooth one-hand mobile play</div>
          </div>
        `
        : `
          <p class="side-kicker">SỔ BẾP GIA TRUYỀN</p>
          <h1>Hành Trình<br /><span>Vị Việt</span></h1>
          <p class="side-desc">
            Cùng các linh vật dân gian bay dọc dải đất chữ S, gom lại 10 trang công thức thất lạc để thắp sáng
            <strong>Mâm Cơm Sum Họp</strong>.
          </p>
          <div class="side-keys">
            <div><kbd>Click</kbd> / <kbd>Space</kbd> / <kbd>↑</kbd> Bay lên</div>
            <div><kbd>Chạm</kbd> Chơi 1 tay trên điện thoại</div>
          </div>
        `;
    }

    const rightCard = document.querySelector('.desktop-side-right .side-scroll-card');
    if (rightCard) {
      rightCard.innerHTML = en
        ? `
          <p class="side-kicker">THREE REGIONS JOURNEY</p>
          <ul class="side-legend">
            <li><span class="dot dot-bac"></span><strong>Act I · North:</strong> Phở Bò, Bún Chả, Bánh Đa Cua</li>
            <li><span class="dot dot-trung"></span><strong>Act II · Central:</strong> Bún Bò Huế, Mì Quảng, Cao Lầu</li>
            <li><span class="dot dot-nam"></span><strong>Act III · South:</strong> Cơm Tấm, Bánh Mì, Gỏi Cuốn, Bánh Xèo</li>
          </ul>
          <p class="side-tip">
            Clear Stage 1 to unlock <strong>5-Tier Endless Kitchen</strong> — grab Golden Dishes, Shields, Magnets,
            and challenge friends!
          </p>
        `
        : `
          <p class="side-kicker">TIẾN ĐỘ BA MIỀN</p>
          <ul class="side-legend">
            <li><span class="dot dot-bac"></span><strong>Hồi I · Miền Bắc:</strong> Phở Bò, Bún Chả, Bánh Đa Cua</li>
            <li><span class="dot dot-trung"></span><strong>Hồi II · Miền Trung:</strong> Bún Bò Huế, Mì Quảng, Cao Lầu</li>
            <li><span class="dot dot-nam"></span><strong>Hồi III · Miền Nam:</strong> Cơm Tấm, Bánh Mì, Gỏi Cuốn, Bánh Xèo</li>
          </ul>
          <p class="side-tip">
            Hoàn thành Màn 1 để mở khóa <strong>Bếp Vô Tận 5 Tầng</strong> — săn Đặc Sản Vàng, Khiên Nón Lá, Nam Châm
            và thách đấu bạn bè!
          </p>
        `;
    }
  }

  showToast(message: string, kind: ToastKind = 'info'): void {
    const el = document.createElement('div');
    el.className = `toast toast-${kind}`;
    el.textContent = message;
    this.toastRoot.appendChild(el);
    window.setTimeout(() => {
      el.remove();
    }, 2500);
  }

  updateHud(snapshot: HudSnapshot): void {
    this.activeHud = snapshot;
    if (this.isInGame) {
      this.renderHud();
    }
  }

  onLevelComplete(levelId: number, mistakes: number): void {
    this.isInGame = false;
    const { stars, coinsAwarded, newlyUnlockedChars } = this.saveMgr.recordLevelWin(levelId, mistakes);
    for (const cid of newlyUnlockedChars) {
      this.showToast(t('toastCharUnlocked', { name: getCharacterName(getCharacterDef(cid)) }), 'good');
    }
    const level = getLevelById(levelId);
    this.renderRecipeModal(level, {
      mode: 'victory',
      starsEarned: stars,
      mistakes,
      coinsAwarded,
      newlyUnlockedChars
    });
  }

  onEndlessGameOver(result: EndlessResult): void {
    this.isInGame = false;
    const canAdRevive = PlatformSDK.hasRewardedAdSupport();
    const canCoinRevive = this.saveMgr.getData().coins >= REVIVE_COST_COINS;

    if (result.canOfferRevive && (canAdRevive || canCoinRevive)) {
      this.renderReviveOfferModal(result, canAdRevive, canCoinRevive);
      return;
    }

    this.finalizeEndlessGameOver(result);
  }

  private renderReviveOfferModal(result: EndlessResult, canAdRevive: boolean, canCoinRevive: boolean): void {
    const charId = this.saveMgr.getData().selectedCharacter;
    const coins = this.saveMgr.getData().coins;

    this.root.innerHTML = `
      <div class="screen-backdrop">
        <div class="modal-card" style="text-align:center;">
          <div class="mascot-emblem" style="width:76px;height:76px;margin:0 auto 8px;">
            ${characterPortraitSvg(charId, true)}
          </div>
          <h2 class="folk-title" style="font-size:22px;margin-bottom:6px;">${t('reviveTitle')}</h2>
          <p style="font-size:13px;color:var(--ink-soft);margin:0 0 12px;line-height:1.5;">
            ${t('reviveDesc', { cost: REVIVE_COST_COINS, score: result.score })}
          </p>
          <div style="margin-bottom:14px;">
            <span class="reward-pill">💰 ${coins}</span>
          </div>
          <div style="display:flex;flex-direction:column;gap:9px;">
            ${
              canAdRevive
                ? `<button class="btn btn-play-hero" id="revive-ad" style="padding:12px 14px;font-size:14.5px;">
                    ${t('reviveBtnAd')}
                  </button>`
                : ''
            }
            ${
              canCoinRevive
                ? `<button class="btn ${canAdRevive ? 'btn-gold' : 'btn-play-hero'}" id="revive-coins" style="padding:12px 14px;font-size:14.5px;">
                    ${t('reviveBtnCoins', { cost: REVIVE_COST_COINS })}
                  </button>`
                : ''
            }
            <button class="btn btn-secondary" id="revive-skip">${t('reviveBtnSkip')}</button>
          </div>
        </div>
      </div>
    `;

    this.root.querySelector('#revive-ad')?.addEventListener('click', async () => {
      this.soundMgr.playClick();
      const ok = await PlatformSDK.requestRewardedAd(
        () => this.soundMgr.setTabHidden(true),
        () => this.soundMgr.setTabHidden(false)
      );
      if (ok) {
        this.soundMgr.playPowerup();
        this.isInGame = true;
        this.root.innerHTML = '';
        this.bridge.reviveEndless();
      } else {
        this.finalizeEndlessGameOver(result);
      }
    });

    this.root.querySelector('#revive-coins')?.addEventListener('click', () => {
      if (this.saveMgr.spendCoins(REVIVE_COST_COINS)) {
        this.soundMgr.playPowerup();
        this.isInGame = true;
        this.root.innerHTML = '';
        this.bridge.reviveEndless();
      }
    });

    this.root.querySelector('#revive-skip')?.addEventListener('click', () => {
      this.soundMgr.playClick();
      this.finalizeEndlessGameOver(result);
    });
  }

  private finalizeEndlessGameOver(result: EndlessResult): void {
    const { score, maxCombo, biomeLabel, challengeBeaten, dailyDateKey } = result;
    const { isNewBest, isNewDailyBest, coinsAwarded, newlyUnlockedChars } = this.saveMgr.recordEndlessRun(
      score,
      maxCombo,
      dailyDateKey
    );
    for (const cid of newlyUnlockedChars) {
      this.showToast(t('toastCharUnlocked', { name: getCharacterName(getCharacterDef(cid)) }), 'good');
    }

    const save = this.saveMgr.getData();
    const best = dailyDateKey ? this.saveMgr.getDailyBest(dailyDateKey) : save.endlessBestScore;
    const charId = save.selectedCharacter;
    const rank = getChefRank(score);
    const rankTitle = getRankTitle(rank);
    const nextRank = getNextChefRank(score);
    const needMore = nextRank ? nextRank.minScore - score : 0;

    const safeChallenger = this.incomingChallenge ? escapeHtml(this.incomingChallenge.challengerName) : '';
    const challengeBanner = this.incomingChallenge
      ? challengeBeaten
        ? `<div class="challenge-result-win">${t('challengeWinBanner', { score: this.incomingChallenge.targetScore, name: safeChallenger })}</div>`
        : `<div class="challenge-result-try">${t('challengeTryBanner', {
            need: Math.max(1, this.incomingChallenge.targetScore + 1 - score),
            name: safeChallenger,
            score: this.incomingChallenge.targetScore
          })}</div>`
      : '';

    const unlockBanner =
      newlyUnlockedChars.length > 0
        ? `<div class="unlock-banner">🎉 ${newlyUnlockedChars
            .map((cid) => escapeHtml(getCharacterName(getCharacterDef(cid))))
            .join(', ')} (${t('charUnlocked')})!</div>`
        : '';

    this.root.innerHTML = `
      <div class="screen-backdrop">
        <div class="modal-card" style="text-align:center;">
          <div class="mascot-emblem" style="width:74px;height:74px;margin:0 auto 6px;">${characterPortraitSvg(charId, true)}</div>
          <p class="side-kicker" style="margin-bottom:2px;">${
            dailyDateKey ? `📅 ${dailyDateKey} · ` : ''
          }${t('tierLabel')} ${rank.tier} · ${escapeHtml(biomeLabel).toUpperCase()}</p>
          <h2 class="folk-title" style="font-size:21px;">${rank.icon} ${rankTitle}</h2>
          ${challengeBanner}
          ${unlockBanner}

          <div class="recipe-section" style="display:grid;grid-template-columns:repeat(4,1fr);gap:4px;margin-top:8px;padding:10px 6px;">
            <div>
              <div style="font-size:9.5px;color:var(--ink-soft);font-weight:700;">${t('scoreThisRun')}</div>
              <div style="font-size:24px;font-weight:800;color:var(--lacquer);">${score}</div>
            </div>
            <div>
              <div style="font-size:9.5px;color:var(--ink-soft);font-weight:700;">${t('bestRecord')}</div>
              <div style="font-size:24px;font-weight:800;color:var(--gold);">${best}</div>
            </div>
            <div>
              <div style="font-size:9.5px;color:var(--ink-soft);font-weight:700;">${t('maxComboLabel')}</div>
              <div style="font-size:24px;font-weight:800;color:var(--bamboo);">${maxCombo}</div>
            </div>
            <div>
              <div style="font-size:9.5px;color:var(--ink-soft);font-weight:700;">${t('coinsEarnedLabel')}</div>
              <div style="font-size:21px;font-weight:800;color:#b87710;">+${coinsAwarded}💰</div>
            </div>
          </div>

          ${isNewBest || isNewDailyBest ? `<p style="font-size:12px;font-weight:800;color:var(--bamboo);margin:3px 0;">${t('newPersonalBest')}</p>` : ''}
          ${
            nextRank
              ? `<p style="font-size:11.8px;color:var(--ink-soft);margin:3px 0 8px;">
                  ${t('needMoreForRank', { need: needMore, tier: nextRank.tier, icon: nextRank.icon, title: getRankTitle(nextRank) })}
                </p>`
              : `<p style="font-size:12px;color:var(--lacquer);font-weight:800;margin:3px 0 8px;">
                  ${t('maxRankReached')}
                </p>`
          }

          <div style="display:flex;flex-direction:column;gap:7px;margin-top:6px;">
            <button class="btn btn-play-hero" id="endless-retry" style="padding:11px 16px;font-size:15px;">
              ${t('playAgainFast')}
            </button>
            ${
              score >= 1
                ? `<button class="btn btn-gold" id="endless-submit-lb" style="padding:9px 14px;font-size:13px;">
                    ${t('lbSubmitBtn')}
                  </button>`
                : ''
            }
            <button class="btn btn-primary" id="endless-challenge" style="padding:9px 14px;font-size:12.5px;">
              ${challengeBeaten ? t('sendReplyChallenge') : t('createChallengeLink')}
            </button>
            <div class="modal-actions" style="margin-top:0;">
              <button class="btn btn-secondary" id="endless-share">${t('shareImgBtn')}</button>
              <button class="btn btn-secondary" id="endless-map">${t('mapBtn')}</button>
            </div>
          </div>
        </div>
      </div>
    `;

    this.root.querySelector('#endless-map')?.addEventListener('click', () => {
      this.soundMgr.playClick();
      this.bridge.stopToIdle();
      this.renderWorldMap();
    });
    this.root.querySelector('#endless-retry')?.addEventListener('click', () => {
      this.soundMgr.playClick();
      this.launchEndless(dailyDateKey ?? null);
    });
    this.root.querySelector('#endless-submit-lb')?.addEventListener('click', () => {
      this.soundMgr.playClick();
      this.openLeaderboardSubmitModal(result);
    });
    this.root.querySelector('#endless-challenge')?.addEventListener('click', () => {
      this.soundMgr.playClick();
      this.openChallengeNameModal(Math.max(score, 1));
    });
    this.root.querySelector('#endless-share')?.addEventListener('click', async () => {
      this.soundMgr.playClick();
      try {
        const postcard = await generateEndlessPostcard(score, best, maxCombo, biomeLabel, charId);
        this.openPostcardPreviewModal(postcard);
      } catch {
        this.showToast(getLang() === 'en' ? 'Unable to generate postcard image.' : 'Không thể tạo ảnh Bưu Thiếp.', 'warn');
      }
    });
  }

  /** Custom in-game modal to submit Endless / Daily score anonymously to Top Chefs Leaderboard */
  private openLeaderboardSubmitModal(result: EndlessResult): void {
    document.getElementById('custom-dialog-modal')?.remove();
    const savedName = getSavedPlayerName() || t('challengeDefaultName');
    const mode: LeaderboardMode = result.dailyDateKey ? 'daily' : 'alltime';
    const dateKey = result.dailyDateKey ?? getUtcDateKey();

    const overlay = document.createElement('div');
    overlay.className = 'screen-backdrop';
    overlay.id = 'custom-dialog-modal';
    overlay.style.zIndex = '58';

    overlay.innerHTML = `
      <div class="modal-card" style="text-align:center;">
        <h2 class="folk-title" style="font-size:20px;margin-bottom:6px;">${t('lbSubmitTitle')}</h2>
        <p style="font-size:12.5px;color:var(--ink-soft);margin:0 0 12px;">
          ${t('lbSubmitDesc', { score: result.score })}
        </p>
        <input
          type="text"
          id="lb-name-input"
          class="modal-input"
          maxlength="24"
          value="${escapeHtml(savedName)}"
          placeholder="${escapeHtml(t('challengeDefaultName'))}"
        />
        <div class="modal-actions" style="margin-top:14px;">
          <button class="btn btn-secondary" id="lb-sub-cancel">${t('cancelBtn')}</button>
          <button class="btn btn-primary" id="lb-sub-confirm">${t('lbSubmitConfirm')}</button>
        </div>
      </div>
    `;
    this.root.appendChild(overlay);

    const input = overlay.querySelector<HTMLInputElement>('#lb-name-input');
    input?.focus();
    input?.select();

    overlay.querySelector('#lb-sub-cancel')?.addEventListener('click', () => {
      this.soundMgr.playClick();
      overlay.remove();
    });

    overlay.querySelector('#lb-sub-confirm')?.addEventListener('click', async () => {
      this.soundMgr.playClick();
      const nickname = input?.value.trim() || t('challengeDefaultName');
      savePlayerName(nickname);
      overlay.remove();

      const res = await submitLeaderboardScore({
        nickname,
        score: result.score,
        maxCombo: result.maxCombo,
        charId: this.saveMgr.getData().selectedCharacter,
        durationSec: result.durationSec,
        mode,
        dateKey
      });

      this.showToast(
        res.online && res.rank
          ? t('lbSubmittedOnline', { rank: res.rank })
          : t('lbSubmittedLocal', { score: result.score }),
        'good'
      );
      this.renderLeaderboardModal(mode);
    });
  }

  /** Anonymous Global & Daily Top Chefs Leaderboard Modal (with graceful offline/portal fallback) */
  private renderLeaderboardModal(initialMode: LeaderboardMode = 'daily'): void {
    document.getElementById('leaderboard-modal')?.remove();
    const today = getUtcDateKey();

    const overlay = document.createElement('div');
    overlay.className = 'screen-backdrop';
    overlay.id = 'leaderboard-modal';
    overlay.style.zIndex = '54';

    overlay.innerHTML = `
      <div class="modal-card modal-card-sticky">
        <div class="modal-scroll-body">
          <h2 class="folk-title" style="font-size:20px;text-align:center;margin-bottom:8px;">${t('leaderboardTitle')}</h2>
          <div class="lb-tabs">
            <button class="lb-tab ${initialMode === 'daily' ? 'active' : ''}" data-lb-mode="daily">${t('lbTabDaily')} (${today.slice(5)})</button>
            <button class="lb-tab ${initialMode === 'alltime' ? 'active' : ''}" data-lb-mode="alltime">${t('lbTabAllTime')}</button>
          </div>
          <div id="lb-content" style="text-align:center;padding:18px 8px;font-size:12.5px;color:var(--ink-soft);">
            ${t('lbLoading')}
          </div>
        </div>
        <div class="modal-sticky-footer">
          <button class="btn btn-primary" id="lb-close" style="width:100%;">${t('closeBtn')}</button>
        </div>
      </div>
    `;

    this.root.appendChild(overlay);

    const loadMode = async (mode: LeaderboardMode) => {
      overlay.querySelectorAll<HTMLButtonElement>('.lb-tab').forEach((b) => {
        b.classList.toggle('active', b.dataset.lbMode === mode);
      });
      const content = overlay.querySelector('#lb-content');
      if (content) {
        content.innerHTML = `<div style="padding:18px 8px;font-size:12.5px;color:var(--ink-soft);">${t('lbLoading')}</div>`;
      }
      const { entries, online } = await fetchLeaderboard(mode, today);
      if (!content || !overlay.isConnected) return;

      if (entries.length === 0) {
        content.innerHTML = `
          <div style="padding:20px 8px;font-size:12.5px;color:var(--ink-soft);">${t('lbEmpty')}</div>
          <p class="lb-note">${online ? t('lbOnlineNote') : t('lbOfflineNote')}</p>
        `;
        return;
      }

      const rowsHtml = entries
        .map((item, idx) => {
          const medal = idx === 0 ? '🥇' : idx === 1 ? '🥈' : idx === 2 ? '🥉' : `#${idx + 1}`;
          return `
            <div class="lb-row ${idx < 3 ? 'is-top' : ''}">
              <div class="lb-rank">${medal}</div>
              <div class="lb-avatar">${characterPortraitSvg(item.charId, false)}</div>
              <div class="lb-name">${escapeHtml(item.nickname)}</div>
              <div class="lb-score">${item.score}${t('ptsShort')}</div>
            </div>
          `;
        })
        .join('');

      content.innerHTML = `
        <div class="lb-list">${rowsHtml}</div>
        <p class="lb-note">${online ? t('lbOnlineNote') : t('lbOfflineNote')}</p>
      `;
    };

    overlay.querySelectorAll<HTMLButtonElement>('.lb-tab').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.soundMgr.playClick();
        const mode = (btn.dataset.lbMode as LeaderboardMode) || 'daily';
        void loadMode(mode);
      });
    });

    overlay.querySelector('#lb-close')?.addEventListener('click', () => {
      this.soundMgr.playClick();
      overlay.remove();
    });

    void loadMode(initialMode);
  }

  /** Custom in-game modal replacing window.prompt() (required for CrazyGames / Poki approval) */
  private openChallengeNameModal(targetScore: number): void {
    document.getElementById('custom-dialog-modal')?.remove();
    const savedName = getSavedPlayerName() || t('challengeDefaultName');

    const overlay = document.createElement('div');
    overlay.className = 'screen-backdrop';
    overlay.id = 'custom-dialog-modal';
    overlay.style.zIndex = '58';

    overlay.innerHTML = `
      <div class="modal-card" style="text-align:center;">
        <h2 class="folk-title" style="font-size:20px;margin-bottom:6px;">${t('challengeModalTitle')}</h2>
        <p style="font-size:12.5px;color:var(--ink-soft);margin:0 0 12px;">${t('challengeModalDesc')}</p>
        <input
          type="text"
          id="challenge-name-input"
          class="modal-input"
          maxlength="24"
          value="${escapeHtml(savedName)}"
          placeholder="${escapeHtml(t('challengeDefaultName'))}"
        />
        <div class="modal-actions" style="margin-top:14px;">
          <button class="btn btn-secondary" id="ch-cancel">${t('cancelBtn')}</button>
          <button class="btn btn-primary" id="ch-confirm">${t('challengeCreateBtn')}</button>
        </div>
      </div>
    `;
    this.root.appendChild(overlay);

    const input = overlay.querySelector<HTMLInputElement>('#challenge-name-input');
    input?.focus();
    input?.select();

    overlay.querySelector('#ch-cancel')?.addEventListener('click', () => {
      this.soundMgr.playClick();
      overlay.remove();
    });

    overlay.querySelector('#ch-confirm')?.addEventListener('click', async () => {
      this.soundMgr.playClick();
      const finalName = input?.value.trim() || t('challengeDefaultName');
      savePlayerName(finalName);
      overlay.remove();
      try {
        const res = await shareOrCopyChallenge(targetScore, finalName);
        const en = getLang() === 'en';
        this.showToast(
          res === 'shared'
            ? en
              ? `Challenge (${targetScore} pts) shared!`
              : `Đã gửi lời thách đấu ${targetScore}đ!`
            : en
              ? `Challenge link (${targetScore} pts) copied! Paste & send to friends!`
              : `Đã chép link thách đấu ${targetScore}đ! Dán gửi ngay cho bạn bè nhé!`,
          'good'
        );
      } catch {
        this.showToast(getLang() === 'en' ? 'Could not copy link.' : 'Không thể sao chép link.', 'warn');
      }
    });
  }

  /** Custom in-game modal replacing window.confirm() (required for CrazyGames / Poki approval) */
  private openResetConfirmModal(): void {
    document.getElementById('custom-dialog-modal')?.remove();

    const overlay = document.createElement('div');
    overlay.className = 'screen-backdrop';
    overlay.id = 'custom-dialog-modal';
    overlay.style.zIndex = '58';

    overlay.innerHTML = `
      <div class="modal-card" style="text-align:center;">
        <div style="font-size:34px;margin-bottom:6px;">⚠️</div>
        <h2 class="folk-title" style="font-size:20px;margin-bottom:8px;">${t('resetConfirmTitle')}</h2>
        <p style="font-size:12.5px;color:var(--ink-soft);margin:0 0 14px;line-height:1.5;">
          ${t('resetConfirmBody')}
        </p>
        <div class="modal-actions">
          <button class="btn btn-secondary" id="rst-cancel">${t('cancelBtn')}</button>
          <button class="btn btn-primary" id="rst-confirm">${t('resetConfirmYes')}</button>
        </div>
      </div>
    `;
    this.root.appendChild(overlay);

    overlay.querySelector('#rst-cancel')?.addEventListener('click', () => {
      this.soundMgr.playClick();
      overlay.remove();
    });

    overlay.querySelector('#rst-confirm')?.addEventListener('click', () => {
      this.soundMgr.playClick();
      overlay.remove();
      this.saveMgr.resetProgress();
      this.showToast(t('resetDoneToast'), 'info');
      this.renderPrologue();
    });
  }

  /** Privacy-friendly anonymous in-game Feedback & Dish Request modal */
  private openFeedbackModal(): void {
    document.getElementById('custom-dialog-modal')?.remove();

    const overlay = document.createElement('div');
    overlay.className = 'screen-backdrop';
    overlay.id = 'custom-dialog-modal';
    overlay.style.zIndex = '58';

    overlay.innerHTML = `
      <div class="modal-card" style="text-align:left;">
        <h2 class="folk-title" style="font-size:19px;margin-bottom:6px;">${t('feedbackTitle')}</h2>
        <p style="font-size:12px;color:var(--ink-soft);margin:0 0 10px;line-height:1.48;">
          ${t('feedbackBody')}
        </p>
        <textarea
          id="feedback-textarea"
          class="modal-textarea"
          rows="4"
          maxlength="400"
          placeholder="${escapeHtml(t('feedbackPlaceholder'))}"
        ></textarea>
        <div class="modal-actions" style="margin-top:12px;">
          <button class="btn btn-secondary" id="fb-cancel">${t('cancelBtn')}</button>
          <button class="btn btn-primary" id="fb-send">${t('feedbackSendBtn')}</button>
        </div>
      </div>
    `;
    this.root.appendChild(overlay);

    const textarea = overlay.querySelector<HTMLTextAreaElement>('#feedback-textarea');
    textarea?.focus();

    overlay.querySelector('#fb-cancel')?.addEventListener('click', () => {
      this.soundMgr.playClick();
      overlay.remove();
    });

    overlay.querySelector('#fb-send')?.addEventListener('click', async () => {
      const msg = textarea?.value.trim() ?? '';
      if (!msg) {
        textarea?.focus();
        return;
      }
      this.soundMgr.playClick();
      try {
        const existing = JSON.parse(localStorage.getItem(FEEDBACK_STORAGE_KEY) || '[]') as Array<{
          at: string;
          lang: string;
          text: string;
        }>;
        existing.push({ at: new Date().toISOString(), lang: getLang(), text: msg });
        localStorage.setItem(FEEDBACK_STORAGE_KEY, JSON.stringify(existing.slice(-20)));
      } catch {
        // ignore
      }
      if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        try {
          await navigator.clipboard.writeText(`[Hành Trình Vị Việt v1.1 Feedback] ${msg}`);
        } catch {
          // ignore
        }
      }
      overlay.remove();
      this.showToast(t('feedbackThanks'), 'good');
    });
  }

  /** Reliable cross-platform Postcard Preview overlay (works on Zalo/FB WebView, iOS Safari, Android & Desktop!) */
  private openPostcardPreviewModal(postcard: GeneratedPostcard): void {
    document.getElementById('postcard-preview-modal')?.remove();
    const canShare = canNativeSharePostcard(postcard);

    const overlay = document.createElement('div');
    overlay.className = 'screen-backdrop';
    overlay.id = 'postcard-preview-modal';
    overlay.style.zIndex = '55';

    overlay.innerHTML = `
      <div class="modal-card modal-card-sticky" style="max-height:94%;">
        <div class="modal-scroll-body" style="text-align:center;">
          <p class="side-kicker" style="margin:0 0 4px;">${t('postcardReady')}</p>
          <div class="postcard-preview-wrap">
            <img src="${postcard.dataUrl}" alt="${escapeHtml(postcard.shareTitle)}" class="postcard-preview-img" />
          </div>
          <p class="postcard-save-tip">${t('postcardSaveTip')}</p>
        </div>
        <div class="modal-sticky-footer">
          ${
            canShare
              ? `<button class="btn btn-play-hero" id="pc-native-share" style="width:100%;padding:11px 14px;font-size:14.5px;">
                  ${t('postcardShareBtn')}
                </button>`
              : ''
          }
          <div class="sticky-sub-row">
            <button class="btn ${canShare ? 'btn-gold' : 'btn-primary'}" id="pc-download">${t('postcardDownloadBtn')}</button>
            <button class="btn btn-secondary" id="pc-close">${t('closeBtn')}</button>
          </div>
        </div>
      </div>
    `;

    this.root.appendChild(overlay);

    overlay.querySelector('#pc-native-share')?.addEventListener('click', async () => {
      this.soundMgr.playClick();
      const res = await triggerNativeShare(postcard);
      if (res === 'shared') {
        this.showToast(getLang() === 'en' ? 'Postcard shared!' : 'Đã chia sẻ ảnh Bưu Thiếp thành công!', 'good');
      } else if (res === 'unsupported') {
        triggerDirectDownload(postcard);
        this.showToast(
          getLang() === 'en'
            ? 'Downloaded PNG — or press & hold the image above to save!'
            : 'Đã tải ảnh — hoặc nhấn giữ ảnh phía trên để lưu vào máy!',
          'info'
        );
      }
    });

    overlay.querySelector('#pc-download')?.addEventListener('click', () => {
      this.soundMgr.playClick();
      triggerDirectDownload(postcard);
      this.showToast(
        getLang() === 'en'
          ? 'Downloading PNG! On mobile WebViews, press & hold the image to save.'
          : 'Đang tải ảnh (.png)! Nếu dùng Zalo/FB hãy nhấn giữ trực tiếp vào ảnh để lưu.',
        'good'
      );
    });

    overlay.querySelector('#pc-close')?.addEventListener('click', () => {
      this.soundMgr.playClick();
      overlay.remove();
    });
  }

  /** Modal to browse, unlock (by Stars/Milestones or Kitchen Coins), and select 5 Vietnamese Folk Heroes */
  private renderCharactersModal(): void {
    document.getElementById('characters-modal')?.remove();
    const save = this.saveMgr.getData();

    const cardsHtml = CHARACTERS.map((ch) => {
      const unlocked = this.saveMgr.isCharacterUnlocked(ch.id);
      const selected = save.selectedCharacter === ch.id;
      const name = getCharacterName(ch);
      const desc = getCharacterDesc(ch);
      const hint = getCharacterHint(ch);

      let actionHtml = '';
      if (selected) {
        actionHtml = `<span class="char-selected-badge">${t('charInUse')}</span>`;
      } else if (unlocked) {
        actionHtml = `<button class="btn btn-primary btn-sm char-act-select" data-char-id="${ch.id}">${t('charSelect')}</button>`;
      } else {
        actionHtml = `<button class="btn btn-gold btn-sm char-act-buy" data-char-id="${ch.id}">${t('charUnlockCoins', {
          coins: ch.unlockCostCoins
        })}</button>`;
      }

      return `
        <div class="char-card ${selected ? 'is-selected' : ''} ${unlocked ? '' : 'is-locked'}">
          <div class="char-avatar">${characterPortraitSvg(ch.id, selected)}</div>
          <div class="char-info">
            <div class="char-name">${escapeHtml(name)}</div>
            <div class="char-desc">${escapeHtml(desc)}</div>
            <div class="char-hint">${unlocked ? `✨ ${t('charUnlocked')}` : `🔒 ${escapeHtml(hint)}`}</div>
          </div>
          <div class="char-action">${actionHtml}</div>
        </div>
      `;
    }).join('');

    const overlay = document.createElement('div');
    overlay.className = 'screen-backdrop';
    overlay.id = 'characters-modal';
    overlay.style.zIndex = '50';

    overlay.innerHTML = `
      <div class="modal-card modal-card-sticky">
        <div class="modal-scroll-body">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:4px;">
            <h2 class="folk-title" style="font-size:20px;">${t('charsModalTitle')}</h2>
            <span class="reward-pill">💰 ${save.coins}</span>
          </div>
          <p style="font-size:11.8px;color:var(--ink-soft);margin:0 0 12px;line-height:1.45;">
            ${t('charsModalSub')}
          </p>
          <div class="char-list">${cardsHtml}</div>
        </div>
        <div class="modal-sticky-footer">
          <button class="btn btn-primary" id="chars-close" style="width:100%;">${t('closeBtn')}</button>
        </div>
      </div>
    `;

    this.root.appendChild(overlay);

    overlay.querySelectorAll<HTMLButtonElement>('.char-act-select').forEach((btn) => {
      btn.addEventListener('click', () => {
        const cid = btn.dataset.charId as CharacterId;
        this.soundMgr.playClick();
        this.saveMgr.selectCharacter(cid);
        this.renderCharactersModal();
      });
    });

    overlay.querySelectorAll<HTMLButtonElement>('.char-act-buy').forEach((btn) => {
      btn.addEventListener('click', () => {
        const cid = btn.dataset.charId as CharacterId;
        const res = this.saveMgr.buyCharacterWithCoins(cid);
        if (res.ok) {
          this.soundMgr.playVictory();
          this.showToast(t('toastCharUnlocked', { name: getCharacterName(getCharacterDef(cid)) }), 'good');
          this.renderCharactersModal();
        } else {
          this.soundMgr.playDecoyHit();
          this.showToast(t('toastNotEnoughCoins', { need: res.needMore }), 'warn');
        }
      });
    });

    overlay.querySelector('#chars-close')?.addEventListener('click', () => {
      this.soundMgr.playClick();
      overlay.remove();
      if (this.activeScreen === 'map') {
        this.renderWorldMap();
      } else if (this.activeScreen === 'prologue') {
        this.renderPrologue();
      }
    });
  }

  /** Modal showing 3 Daily Quests with progress bars and Kitchen Coin rewards */
  private renderQuestsModal(): void {
    document.getElementById('quests-modal')?.remove();
    const save = this.saveMgr.getData();
    const en = getLang() === 'en';

    const questsHtml = save.dailyQuests
      .map((q) => {
        const pct = Math.min(100, Math.round((q.progress / Math.max(1, q.target)) * 100));
        const ready = !q.claimed && q.progress >= q.target;
        const title = en ? q.titleEn : q.titleVi;
        let btnHtml = `<span class="quest-progress-pill">${q.progress}/${q.target} · +${q.rewardCoins}💰</span>`;
        if (q.claimed) {
          btnHtml = `<span class="char-selected-badge">${t('questClaimed')}</span>`;
        } else if (ready) {
          btnHtml = `<button class="btn btn-gold btn-sm quest-claim-btn" data-quest-id="${q.id}">${t('questClaim', {
            reward: q.rewardCoins
          })}</button>`;
        }

        return `
          <div class="quest-card ${q.claimed ? 'is-claimed' : ready ? 'is-ready' : ''}">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
              <div class="quest-title">${escapeHtml(title)}</div>
              ${btnHtml}
            </div>
            <div class="quest-bar-bg">
              <div class="quest-bar-fill" style="width:${pct}%;"></div>
            </div>
          </div>
        `;
      })
      .join('');

    const overlay = document.createElement('div');
    overlay.className = 'screen-backdrop';
    overlay.id = 'quests-modal';
    overlay.style.zIndex = '50';

    overlay.innerHTML = `
      <div class="modal-card modal-card-sticky">
        <div class="modal-scroll-body">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:4px;">
            <h2 class="folk-title" style="font-size:20px;">${t('questsModalTitle')}</h2>
            <span class="reward-pill">💰 ${save.coins}</span>
          </div>
          <p style="font-size:11.8px;color:var(--ink-soft);margin:0 0 12px;line-height:1.45;">
            ${t('questsModalSub')}
          </p>
          <div class="quest-list">${questsHtml}</div>
        </div>
        <div class="modal-sticky-footer">
          <button class="btn btn-primary" id="quests-close" style="width:100%;">${t('closeBtn')}</button>
        </div>
      </div>
    `;

    this.root.appendChild(overlay);

    overlay.querySelectorAll<HTMLButtonElement>('.quest-claim-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const qid = btn.dataset.questId ?? '';
        const reward = this.saveMgr.claimQuest(qid);
        if (reward > 0) {
          this.soundMgr.playVictory();
          this.showToast(t('toastQuestClaimed', { reward }), 'good');
          this.renderQuestsModal();
        }
      });
    });

    overlay.querySelector('#quests-close')?.addEventListener('click', () => {
      this.soundMgr.playClick();
      overlay.remove();
      if (this.activeScreen === 'map') {
        this.renderWorldMap();
      }
    });
  }

  private renderPrologue(): void {
    this.isInGame = false;
    this.activeScreen = 'prologue';
    this.bridge.stopToIdle();

    const save = this.saveMgr.getData();
    const nextId = Math.min(save.unlockedLevel, LEVELS.length);
    const nextLvl = getLocalizedLevel(getLevelById(nextId));
    const ch = this.incomingChallenge;
    const langLabel = getLang() === 'vi' ? '🌐 VI' : '🌐 EN';

    const challengeCardHtml = ch
      ? `
        <div class="challenge-invite-box">
          <div style="font-size:11px;font-weight:800;letter-spacing:0.8px;color:#ffe285;">${t('challengeInviteKicker')}</div>
          <div style="font-size:14.5px;font-weight:800;margin:3px 0 8px;">
            ${t('challengeInviteText', { name: escapeHtml(ch.challengerName), score: ch.targetScore })}
          </div>
          <button class="btn btn-gold" id="btn-accept-challenge" style="width:100%;font-size:14px;padding:11px;">
            ${t('challengeAcceptBtn', { score: ch.targetScore })}
          </button>
        </div>
      `
      : '';

    this.root.innerHTML = `
      <div class="screen-full">
        <div class="prologue-top-bar">
          <button class="lang-pill" id="btn-lang-toggle" title="Switch language">${langLabel} ⇄</button>
        </div>
        <div class="prologue-body">
          <div class="mascot-emblem">${characterPortraitSvg(save.selectedCharacter, true)}</div>
          <p class="side-kicker" style="margin-bottom:3px;">${t('kickerCookbook')}</p>
          <h1 class="folk-title" style="font-size:30px;">${t('gameTitle')}</h1>
          <p style="margin:6px 0 0;font-size:12.5px;color:var(--ink-soft);line-height:1.48;max-width:340px;">
            ${t('prologueSub')}
          </p>

          ${challengeCardHtml}

          <div class="prologue-mini-steps">
            <div class="mini-step-pill">
              <span>👆</span>
              <span>${t('stepTap')}</span>
            </div>
            <div class="mini-step-pill">
              <span>🧺</span>
              <span>${t('stepCollect')}</span>
            </div>
            <div class="mini-step-pill">
              <span>📜</span>
              <span>${t('stepUnlock')}</span>
            </div>
          </div>

          <div class="prologue-actions">
            <button class="btn btn-play-hero" id="btn-play-now">
              ▶ ${t('playNow')} · ${t('levelPrefix')} ${nextLvl.id}: ${nextLvl.dishName}
            </button>
            <div class="prologue-secondary-row">
              <button class="btn btn-secondary" id="btn-open-map">${t('selectLevelBtn')}</button>
              <button class="btn btn-secondary" id="btn-open-book-intro">${t('cookbookBtn')}</button>
            </div>
          </div>
        </div>
      </div>
    `;

    this.root.querySelector('#btn-lang-toggle')?.addEventListener('click', () => this.toggleLanguage());

    this.root.querySelector('#btn-accept-challenge')?.addEventListener('click', () => {
      this.soundMgr.playClick();
      this.saveMgr.markPrologueSeen();
      this.saveMgr.markTutorialSeen();
      this.launchEndless();
    });

    this.root.querySelector('#btn-play-now')?.addEventListener('click', () => {
      this.soundMgr.playClick();
      this.saveMgr.markPrologueSeen();
      const firstTime = !this.saveMgr.getData().tutorialSeen;
      this.saveMgr.markTutorialSeen();
      this.launchLevel(nextLvl.id, firstTime);
    });

    this.root.querySelector('#btn-open-map')?.addEventListener('click', () => {
      this.soundMgr.playClick();
      this.saveMgr.markPrologueSeen();
      this.renderWorldMap();
    });

    this.root.querySelector('#btn-open-book-intro')?.addEventListener('click', () => {
      this.soundMgr.playClick();
      this.saveMgr.markPrologueSeen();
      this.renderCookbook();
    });
  }

  private renderWorldMap(): void {
    this.isInGame = false;
    this.activeScreen = 'map';
    this.bridge.stopToIdle();

    const save = this.saveMgr.getData();
    const completed = this.saveMgr.getCompletedLevelIds();
    const totalStars = this.saveMgr.getTotalStars();
    const claimableQuests = this.saveMgr.getClaimableQuestCount();
    const allDone = this.saveMgr.isAllCompleted() || save.testUnlockAll;
    const endlessUnlocked = completed.length >= 1 || save.testUnlockAll || this.incomingChallenge !== null;
    const bestRank = getChefRank(save.endlessBestScore);
    const nextPlayableId = Math.min(save.unlockedLevel, LEVELS.length);
    const nextPlayable = getLocalizedLevel(getLevelById(nextPlayableId));
    const langLabel = getLang() === 'vi' ? '🌐 VI' : '🌐 EN';

    const renderGroup = (groupKey: 'bac' | 'trung' | 'nam', title: string, desc: string): string => {
      const items = LEVELS.filter((l) => l.regionGroup === groupKey);
      const rows = items
        .map((rawLvl) => {
          const lvl = getLocalizedLevel(rawLvl);
          const unlocked = this.saveMgr.isLevelUnlocked(lvl.id);
          const prog = this.saveMgr.getLevelProgress(lvl.id);
          const stars = prog?.stars ?? 0;
          const isCurrent = lvl.id === nextPlayableId && !prog?.completed;
          const rating = unlocked
            ? '⭐'.repeat(stars) + '<span style="opacity:0.25;">⭐</span>'.repeat(3 - stars)
            : '🔒';

          const tags: string[] = [`${lvl.ingredients.length} ${t('ingShortTag')}`];
          if (lvl.decoys.length > 0) tags.push(t('tagDecoy'));
          if (lvl.weatherEffect === 'rain') tags.push(t('tagRain'));
          if (lvl.weatherEffect === 'wind') tags.push(t('tagWind'));
          if (lvl.movingObstacles) tags.push(t('tagMoving'));
          if (lvl.requireOrder) tags.push(t('tagOrder'));

          return `
            <button class="level-row ${unlocked ? '' : 'locked'} ${isCurrent ? 'is-current' : ''}" data-level-id="${lvl.id}">
              <div class="level-badge level-badge-img">
                <img src="${lvl.dishImage}" alt="${lvl.dishName}" class="dish-img-cover" loading="lazy" />
              </div>
              <div class="level-meta">
                <div class="level-name">${t('levelPrefix')} ${lvl.id}: ${lvl.dishName}</div>
                <div class="level-sub">${lvl.region} · ${lvl.subtitle}</div>
                <div class="level-tags">
                  ${tags.map((tg) => `<span class="mini-tag">${tg}</span>`).join('')}
                </div>
              </div>
              <div class="level-right">
                <div class="flames">${rating}</div>
                ${unlocked ? `<div class="play-pill">▶ ${prog?.completed ? t('replayAction') : t('playAction')}</div>` : ''}
              </div>
            </button>
          `;
        })
        .join('');

      return `
        <section class="region-block region-${groupKey}">
          <div class="region-heading">
            <h3>${title}</h3>
            <span>${desc}</span>
          </div>
          <div class="level-list">${rows}</div>
        </section>
      `;
    };

    this.root.innerHTML = `
      <div class="screen-full">
        <header class="map-header map-header-slim">
          <div class="map-header-top">
            <div class="map-brand">🌾 ${t('gameTitle')}</div>
            <div class="header-actions">
              ${
                this.devModeEnabled
                  ? `<button class="hdr-chip ${save.testUnlockAll ? 'is-on' : ''}" id="btn-test-mode" title="Dev Unlock">🧪</button>`
                  : ''
              }
              <button class="hdr-chip" id="btn-lang-map" title="Language">${langLabel}</button>
              <button class="hdr-chip" id="btn-settings" title="Settings">⚙️</button>
            </div>
          </div>
          <div class="map-stat-bar">
            <span class="stat-pill">📜 ${completed.length}/10</span>
            <span class="stat-pill">⭐ ${totalStars}/30</span>
            <span class="stat-pill">💰 ${save.coins}</span>
          </div>
        </header>

        <div class="map-scroll">
          <button class="quick-play-card quick-play-clean" id="btn-quick-play">
            <div class="qp-top">
              <div class="quick-play-thumb">
                <img src="${nextPlayable.dishImage}" alt="${nextPlayable.dishName}" class="dish-img-cover" />
              </div>
              <div class="qp-info">
                <div class="qp-title">${t('levelPrefix')} ${nextPlayable.id}: ${nextPlayable.dishName}</div>
                <div class="qp-sub">${nextPlayable.region} · ${nextPlayable.ingredients.length} ${t('ingredientsUnit')}</div>
              </div>
            </div>
            <span class="qp-cta-full">▶ ${t('playNow')}</span>
          </button>

          <div class="arcade-pair-grid">
            <button class="arcade-tile arcade-tile-endless ${endlessUnlocked ? '' : 'locked'}" id="btn-endless-top">
              <div class="arcade-tile-icon">${endlessUnlocked ? bestRank.icon : '🔒'}</div>
              <div class="arcade-tile-text">
                <div class="arcade-tile-title">${t('tileEndlessTitle')}</div>
                <div class="arcade-tile-sub">${
                  endlessUnlocked
                    ? `${t('endlessBestPrefix')}: ${save.endlessBestScore}${t('ptsShort')}`
                    : t('tileUnlockHint')
                }</div>
              </div>
            </button>

            <button class="arcade-tile arcade-tile-daily ${endlessUnlocked ? '' : 'locked'}" id="btn-daily-top">
              <div class="arcade-tile-icon">${endlessUnlocked ? '📅' : '🔒'}</div>
              <div class="arcade-tile-text">
                <div class="arcade-tile-title">${t('tileDailyTitle')}</div>
                <div class="arcade-tile-sub">${
                  endlessUnlocked
                    ? t('tileTodayBest', { best: this.saveMgr.getDailyBest(getUtcDateKey()) })
                    : t('tileUnlockHint')
                }</div>
              </div>
            </button>
          </div>

          ${renderGroup('bac', t('act1Title'), t('act1Desc'))}
          ${renderGroup('trung', t('act2Title'), t('act2Desc'))}
          ${renderGroup('nam', t('act3Title'), t('act3Desc'))}

          <section class="finale-banner">
            <h3>${t('finaleTitle')}</h3>
            <p>${allDone ? t('finaleUnlockedDesc') : `${t('finaleLockedDesc')} (${completed.length}/10)`}</p>
            <div class="finale-btn-row">
              <button class="btn btn-gold" id="btn-finale" ${allDone ? '' : 'disabled style="opacity:0.5;cursor:not-allowed;"'}>
                ${t('openFeastBtn')}
              </button>
              <button class="btn btn-secondary" id="btn-endless" style="background:rgba(255,255,255,0.2);color:#fff;border-color:rgba(255,255,255,0.4);${
                endlessUnlocked ? '' : 'opacity:0.5;cursor:not-allowed;'
              }" ${endlessUnlocked ? '' : 'disabled'}>
                ${t('endlessBtn')}
              </button>
            </div>
          </section>

          <footer class="map-footer">
            <span>${t('gameTitle')} v1.2</span>
            ${
              !PlatformSDK.isPortalBuild()
                ? `<span> · </span><a href="https://gaohop.com/" target="_blank" rel="noopener" class="footer-link">${t('studioMoreLink')}</a>`
                : ''
            }
          </footer>
        </div>

        <nav class="bottom-dock" aria-label="Main navigation">
          <button class="dock-item" id="btn-cookbook">
            <span class="dock-icon">📖</span>
            <span class="dock-label">${t('dockCookbook')}</span>
          </button>
          <button class="dock-item" id="btn-characters">
            <span class="dock-icon">🎭</span>
            <span class="dock-label">${t('dockHeroes')}</span>
          </button>
          <button class="dock-item" id="btn-quests">
            <span class="dock-icon">📋</span>
            <span class="dock-label">${t('dockQuests')}</span>
            ${claimableQuests > 0 ? `<span class="badge-dot dock-badge">${claimableQuests}</span>` : ''}
          </button>
          <button class="dock-item" id="btn-leaderboard">
            <span class="dock-icon">🏆</span>
            <span class="dock-label">${t('dockRanks')}</span>
          </button>
        </nav>
      </div>
    `;

    this.root.querySelector('#btn-quick-play')?.addEventListener('click', () => {
      this.soundMgr.playClick();
      const firstTime = !this.saveMgr.getData().tutorialSeen;
      this.saveMgr.markTutorialSeen();
      this.launchLevel(nextPlayable.id, firstTime);
    });

    this.root.querySelectorAll<HTMLButtonElement>('.level-row').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = Number(btn.dataset.levelId);
        if (!this.saveMgr.isLevelUnlocked(id)) {
          this.showToast(
            getLang() === 'en' ? 'Complete the previous stage to unlock!' : 'Hoàn thành màn trước để mở khóa!',
            'warn'
          );
          return;
        }
        this.soundMgr.playClick();
        this.renderLevelIntro(getLevelById(id));
      });
    });

    this.root.querySelector('#btn-cookbook')?.addEventListener('click', () => {
      this.soundMgr.playClick();
      this.renderCookbook();
    });

    this.root.querySelector('#btn-characters')?.addEventListener('click', () => {
      this.soundMgr.playClick();
      this.renderCharactersModal();
    });

    this.root.querySelector('#btn-quests')?.addEventListener('click', () => {
      this.soundMgr.playClick();
      this.renderQuestsModal();
    });

    this.root.querySelector('#btn-leaderboard')?.addEventListener('click', () => {
      this.soundMgr.playClick();
      this.renderLeaderboardModal('daily');
    });

    this.root.querySelector('#btn-lang-map')?.addEventListener('click', () => this.toggleLanguage());

    this.root.querySelector('#btn-settings')?.addEventListener('click', () => {
      this.soundMgr.playClick();
      this.renderSettingsModal();
    });

    this.root.querySelector('#btn-test-mode')?.addEventListener('click', () => {
      this.soundMgr.playClick();
      const enabled = this.saveMgr.toggleTestUnlockAll();
      const en = getLang() === 'en';
      this.showToast(
        enabled
          ? en
            ? 'Dev Unlock ON (10 stages + 5 heroes)!'
            : 'Đã bật Dev Unlock (10 màn + 5 nhân vật)!'
          : en
            ? 'Dev Unlock OFF.'
            : 'Đã tắt Dev Unlock.',
        'info'
      );
      this.renderWorldMap();
    });

    this.root.querySelector('#btn-finale')?.addEventListener('click', () => {
      if (!allDone) return;
      this.soundMgr.playClick();
      this.renderFinale();
    });

    this.root.querySelector('#btn-endless-top')?.addEventListener('click', () => {
      if (!endlessUnlocked) {
        this.showToast(t('endlessStripLocked'), 'info');
        return;
      }
      this.soundMgr.playClick();
      this.launchEndless(null);
    });

    this.root.querySelector('#btn-daily-top')?.addEventListener('click', () => {
      if (!endlessUnlocked) {
        this.showToast(t('endlessStripLocked'), 'info');
        return;
      }
      this.soundMgr.playClick();
      this.launchEndless(getUtcDateKey());
    });

    this.root.querySelector('#btn-endless')?.addEventListener('click', () => {
      if (!endlessUnlocked) return;
      this.soundMgr.playClick();
      this.launchEndless();
    });
  }

  /** Clean Settings & Utilities modal keeping the World Map header uncluttered */
  private renderSettingsModal(): void {
    document.getElementById('settings-modal')?.remove();
    const save = this.saveMgr.getData();
    const langText = getLang() === 'vi' ? 'Tiếng Việt' : 'English';

    const overlay = document.createElement('div');
    overlay.className = 'screen-backdrop';
    overlay.id = 'settings-modal';
    overlay.style.zIndex = '52';

    overlay.innerHTML = `
      <div class="modal-card modal-card-sticky">
        <div class="modal-scroll-body">
          <h2 class="folk-title" style="font-size:20px;text-align:center;margin-bottom:12px;">${t('settingsTitle')}</h2>
          <div class="settings-list">
            <button class="settings-row" id="set-bgm">
              <span>${t('settingsMusic')}</span>
              <span class="settings-pill ${save.bgmMuted ? 'is-off' : 'is-on'}">${save.bgmMuted ? t('statusOff') : t('statusOn')}</span>
            </button>
            <button class="settings-row" id="set-sfx">
              <span>${t('settingsSfx')}</span>
              <span class="settings-pill ${save.muted ? 'is-off' : 'is-on'}">${save.muted ? t('statusOff') : t('statusOn')}</span>
            </button>
            <button class="settings-row" id="set-lang">
              <span>${t('settingsLang')}</span>
              <span class="settings-pill is-on">${langText} ⇄</span>
            </button>
            <button class="settings-row" id="set-guide">
              <span>${t('guideBtn')}</span>
              <span style="color:var(--ink-soft);font-weight:700;">→</span>
            </button>
            <button class="settings-row" id="set-feedback">
              <span>${t('feedbackBtn')}</span>
              <span style="color:var(--ink-soft);font-weight:700;">→</span>
            </button>
            <button class="settings-row settings-row-danger" id="set-reset">
              <span>⚠️ ${t('resetProgress')}</span>
              <span style="font-weight:700;">→</span>
            </button>
          </div>
        </div>
        <div class="modal-sticky-footer">
          <button class="btn btn-primary" id="set-close" style="width:100%;">${t('closeBtn')}</button>
        </div>
      </div>
    `;

    this.root.appendChild(overlay);

    overlay.querySelector('#set-bgm')?.addEventListener('click', () => {
      const next = !this.saveMgr.getData().bgmMuted;
      this.saveMgr.setBgmMuted(next);
      this.soundMgr.setBgmMuted(next);
      this.soundMgr.playClick();
      this.renderSettingsModal();
    });

    overlay.querySelector('#set-sfx')?.addEventListener('click', () => {
      const next = !this.saveMgr.getData().muted;
      this.saveMgr.setMuted(next);
      this.soundMgr.setMuted(next);
      if (!next) this.soundMgr.playClick();
      this.renderSettingsModal();
    });

    overlay.querySelector('#set-lang')?.addEventListener('click', () => {
      overlay.remove();
      this.toggleLanguage();
      this.renderSettingsModal();
    });

    overlay.querySelector('#set-guide')?.addEventListener('click', () => {
      this.soundMgr.playClick();
      overlay.remove();
      this.renderQuickTutorial(null);
    });

    overlay.querySelector('#set-feedback')?.addEventListener('click', () => {
      this.soundMgr.playClick();
      overlay.remove();
      this.openFeedbackModal();
    });

    overlay.querySelector('#set-reset')?.addEventListener('click', () => {
      this.soundMgr.playClick();
      overlay.remove();
      this.openResetConfirmModal();
    });

    overlay.querySelector('#set-close')?.addEventListener('click', () => {
      this.soundMgr.playClick();
      overlay.remove();
    });
  }

  private renderQuickTutorial(pendingLevelId: number | null): void {
    const charId = this.saveMgr.getData().selectedCharacter;
    this.root.innerHTML = `
      <div class="screen-backdrop">
        <div class="modal-card" style="text-align:center;">
          <div class="mascot-emblem" style="width:82px;height:82px;margin:0 auto 8px;">${characterPortraitSvg(charId, true)}</div>
          <p class="side-kicker" style="margin-bottom:2px;">${t('tutorialKicker')}</p>
          <h2 class="folk-title" style="font-size:21px;margin-bottom:10px;">${t('tutorialTitle')}</h2>

          <div class="tutorial-step">
            <div class="tutorial-step-icon">👆</div>
            <div>
              <div class="tutorial-step-title">${t('tut1Title')}</div>
              <div class="tutorial-step-desc">${t('tut1Desc')}</div>
            </div>
          </div>

          <div class="tutorial-step">
            <div class="tutorial-step-icon">🧺</div>
            <div>
              <div class="tutorial-step-title">${t('tut2Title')}</div>
              <div class="tutorial-step-desc">${t('tut2Desc')}</div>
            </div>
          </div>

          <div class="tutorial-step">
            <div class="tutorial-step-icon">📜</div>
            <div>
              <div class="tutorial-step-title">${t('tut3Title')}</div>
              <div class="tutorial-step-desc">${t('tut3Desc')}</div>
            </div>
          </div>

          <div class="modal-actions">
            ${
              pendingLevelId !== null
                ? `<button class="btn btn-primary" id="tut-go">${t('tutFlyNow')}</button>`
                : `<button class="btn btn-primary" id="tut-close">${t('tutGotIt')}</button>`
            }
          </div>
        </div>
      </div>
    `;

    this.root.querySelector('#tut-go')?.addEventListener('click', () => {
      this.soundMgr.playClick();
      this.saveMgr.markTutorialSeen();
      if (pendingLevelId !== null) {
        this.launchLevel(pendingLevelId, true);
      }
    });

    this.root.querySelector('#tut-close')?.addEventListener('click', () => {
      this.soundMgr.playClick();
      this.saveMgr.markTutorialSeen();
      this.renderWorldMap();
    });
  }

  private renderLevelIntro(rawLevel: LevelConfig): void {
    const level = getLocalizedLevel(rawLevel);
    const ingListHtml = level.ingredients
      .map(
        (ing) => `
          <span style="display:inline-flex;align-items:center;gap:4px;background:#fff8e8;border:1px solid #d4a64a;border-radius:999px;padding:4px 9px;font-size:11.5px;font-weight:700;">
            ${ing.emoji} ${ing.name}
          </span>
        `
      )
      .join('');

    const decoyHtml =
      level.decoys.length > 0
        ? `
          <div class="recipe-section" style="border-color:rgba(181,51,42,0.35);background:rgba(181,51,42,0.07);">
            <h4>${t('decoyWarnTitle')}</h4>
            <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:4px;">
              ${level.decoys
                .map(
                  (d) =>
                    `<span style="font-size:11.5px;font-weight:700;color:#8f1e1e;background:#ffe8e8;padding:3px 8px;border-radius:999px;">✕ ${d.emoji} ${d.name}</span>`
                )
                .join('')}
            </div>
          </div>
        `
        : '';

    this.root.innerHTML = `
      <div class="screen-backdrop">
        <div class="modal-card modal-card-sticky">
          <div class="modal-scroll-body">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
              <span class="side-kicker" style="margin:0;">${t('levelPrefix').toUpperCase()} ${level.id} · ${level.region.toUpperCase()}</span>
              <button class="btn btn-secondary btn-sm" id="intro-skip">${t('skipBtn')}</button>
            </div>

            <div class="recipe-hero recipe-hero-illustrated">
              <div class="recipe-art-portrait">
                <img src="${level.dishImage}" alt="${level.dishName}" class="dish-img-cover" />
              </div>
              <div>
                <h2 class="folk-title" style="font-size:22px;">${level.dishName}</h2>
                <div style="font-size:12px;color:var(--ink-soft);margin-top:2px;">${level.subtitle}</div>
              </div>
            </div>

            <div class="recipe-section">
              <h4>${t('grandmaStoryTitle')}</h4>
              <p style="font-style:italic;">"${level.introStory}"</p>
            </div>

            <div class="recipe-section">
              <h4>${t('ingredientsToCollect')} ${level.requireOrder ? t('exactOrderNote') : ''}</h4>
              <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:6px;">
                ${ingListHtml}
              </div>
            </div>

            ${decoyHtml}

            <p style="font-size:11.5px;color:var(--ink-soft);margin:4px 0 0;line-height:1.45;">
              💡 ${level.mechanicHint}
            </p>
          </div>

          <div class="modal-sticky-footer">
            <div class="sticky-sub-row">
              <button class="btn btn-secondary" id="intro-back" style="flex:0.45;">${t('backBtn')}</button>
              <button class="btn btn-play-hero" id="intro-play" style="flex:1;padding:11px 14px;font-size:14.5px;">
                ${t('flyNowBtn')}
              </button>
            </div>
          </div>
        </div>
      </div>
    `;

    const startNow = () => {
      this.soundMgr.playClick();
      if (!this.saveMgr.getData().tutorialSeen) {
        this.renderQuickTutorial(level.id);
      } else {
        this.launchLevel(level.id, false);
      }
    };

    this.root.querySelector('#intro-play')?.addEventListener('click', startNow);
    this.root.querySelector('#intro-skip')?.addEventListener('click', startNow);
    this.root.querySelector('#intro-back')?.addEventListener('click', () => {
      this.soundMgr.playClick();
      this.renderWorldMap();
    });
  }

  private launchLevel(levelId: number, isFirstRun = false): void {
    this.isInGame = true;
    this.root.innerHTML = '';
    this.bridge.startLevel(levelId, this.saveMgr.getData().selectedCharacter, isFirstRun);
  }

  private launchEndless(dailyDateKey: string | null = null): void {
    this.isInGame = true;
    this.lastRunDailyDateKey = dailyDateKey;
    this.root.innerHTML = '';
    this.bridge.startEndless(this.saveMgr.getData().selectedCharacter, dailyDateKey ? null : this.incomingChallenge, dailyDateKey);
  }

  private renderHud(): void {
    const hud = this.activeHud;
    if (!hud) return;

    const save = this.saveMgr.getData();
    const sfxMuted = save.muted;
    const bgmMuted = save.bgmMuted;
    const endlessRank = hud.isEndless ? getChefRank(hud.endlessScore) : null;
    const endlessNext = hud.isEndless ? getNextChefRank(hud.endlessScore) : null;
    const mult = hud.endlessMultiplier ?? 1;

    const ingHtml = hud.isEndless
      ? `
          <span class="ing-chip next-required">${endlessRank?.icon ?? '🌾'} ${hud.endlessScore}${t('ptsShort')}</span>
          ${mult > 1 ? `<span class="ing-chip combo-chip">${t('hudComboChip', { mult })}</span>` : ''}
          ${hud.hasShield ? `<span class="ing-chip shield-chip">${t('hudShieldChip')}</span>` : ''}
          ${(hud.magnetSecLeft ?? 0) > 0 ? `<span class="ing-chip magnet-chip">${t('hudMagnetChip')} ${hud.magnetSecLeft}s</span>` : ''}
          ${
            hud.challengeTarget
              ? hud.challengeBeaten
                ? `<span class="ing-chip done">${t('hudChallengeWin', { name: escapeHtml(hud.challengeName ?? '') })}</span>`
                : `<span class="ing-chip" style="border-color:#ff9478;">${t('hudChallengeGoal', {
                    score: hud.challengeTarget,
                    name: escapeHtml(hud.challengeName ?? '')
                  })}</span>`
              : endlessNext
                ? `<span class="ing-chip">${t('hudNeedMoreRank', {
                    need: endlessNext.minScore - hud.endlessScore,
                    icon: endlessNext.icon,
                    tier: endlessNext.tier
                  })}</span>`
                : `<span class="ing-chip done">👑 ${getRankTitle(getChefRank(100))}</span>`
          }
        `
      : hud.ingredients
          .map((ing, idx) => {
            const done = hud.collectedIds.includes(ing.id);
            const isNextRequired = hud.requireOrder && !done && idx === hud.collectedIds.length;
            const cls = done ? 'done' : isNextRequired ? 'next-required' : '';
            const prefix = hud.requireOrder ? `${idx + 1}.` : '';
            return `<span class="ing-chip ${cls}">${done ? '✓' : ing.emoji} ${prefix}${ing.shortName}</span>`;
          })
          .join('');

    const statusBanner = hud.recipeSpawned
      ? `<div class="hud-banner-wrap"><span class="hud-banner">${t('hudRecipeReady')}</span></div>`
      : hud.weatherNotice
        ? `<div class="hud-banner-wrap"><span class="hud-banner" style="background:rgba(48,96,138,0.92);color:#fff;">${hud.weatherNotice}</span></div>`
        : '';

    this.root.innerHTML = `
      <div class="hud-bar">
        <div class="hud-top">
          <div>
            <div class="hud-dish-title">${
              hud.isEndless
                ? hud.dailyDateKey
                  ? t('hudDailyTitle', { tier: endlessRank?.tier ?? 1 })
                  : t('hudEndlessTitle', { tier: endlessRank?.tier ?? 1 })
                : `${t('levelPrefix')} ${hud.levelId}: ${hud.dishName}`
            }</div>
            <div class="hud-sub-badge">${
              hud.isEndless
                ? t('hudEndlessSub', { biome: hud.endlessBiomeLabel ?? '' })
                : t('hudStorySub', { mistakes: hud.mistakes })
            }</div>
          </div>
          <div style="display:flex;gap:5px;">
            <button class="icon-btn ${bgmMuted ? 'is-muted' : ''}" id="hud-bgm" title="BGM">🎵</button>
            <button class="icon-btn ${sfxMuted ? 'is-muted' : ''}" id="hud-mute" title="SFX">${sfxMuted ? '🔇' : '🔊'}</button>
            <button class="icon-btn" id="hud-pause" title="Pause">⏸</button>
          </div>
        </div>
        <div class="hud-ingredients">${ingHtml}</div>
        ${statusBanner}
      </div>
    `;

    this.root.querySelector('#hud-bgm')?.addEventListener('click', (e) => {
      e.stopPropagation();
      const next = !this.saveMgr.getData().bgmMuted;
      this.saveMgr.setBgmMuted(next);
      this.soundMgr.setBgmMuted(next);
      this.renderHud();
    });

    this.root.querySelector('#hud-mute')?.addEventListener('click', (e) => {
      e.stopPropagation();
      const next = !this.saveMgr.getData().muted;
      this.saveMgr.setMuted(next);
      this.soundMgr.setMuted(next);
      this.renderHud();
    });

    this.root.querySelector('#hud-pause')?.addEventListener('click', (e) => {
      e.stopPropagation();
      this.soundMgr.playClick();
      this.bridge.setPaused(true);
      this.renderPauseOverlay();
    });
  }

  private renderPauseOverlay(): void {
    document.getElementById('pause-modal')?.remove();
    const charId = this.saveMgr.getData().selectedCharacter;
    const pauseEl = document.createElement('div');
    pauseEl.className = 'screen-backdrop';
    pauseEl.id = 'pause-modal';
    pauseEl.innerHTML = `
      <div class="modal-card" style="text-align:center;">
        <div class="mascot-emblem" style="width:74px;height:74px;margin:0 auto 8px;">${characterPortraitSvg(charId, false)}</div>
        <h2 class="folk-title" style="font-size:22px;">${t('pauseTitle')}</h2>
        <p style="font-size:13px;color:var(--ink-soft);margin:8px 0 16px;">${t('pauseDesc')}</p>
        <div style="display:flex;flex-direction:column;gap:9px;">
          <button class="btn btn-primary" id="pause-resume">${t('pauseResume')}</button>
          <button class="btn btn-gold" id="pause-restart">${t('pauseRestart')}</button>
          <button class="btn btn-secondary" id="pause-exit">${t('pauseExit')}</button>
        </div>
      </div>
    `;
    this.root.appendChild(pauseEl);

    pauseEl.querySelector('#pause-resume')?.addEventListener('click', () => {
      this.soundMgr.playClick();
      pauseEl.remove();
      this.bridge.setPaused(false);
    });

    pauseEl.querySelector('#pause-restart')?.addEventListener('click', () => {
      this.soundMgr.playClick();
      if (this.activeHud?.isEndless) {
        this.launchEndless(this.lastRunDailyDateKey);
      } else if (this.activeHud) {
        this.launchLevel(this.activeHud.levelId, false);
      }
    });

    pauseEl.querySelector('#pause-exit')?.addEventListener('click', () => {
      this.soundMgr.playClick();
      this.renderWorldMap();
    });
  }

  private renderRecipeModal(
    rawLevel: LevelConfig,
    opts: {
      mode: 'victory' | 'cookbook' | 'finale';
      starsEarned?: number;
      mistakes?: number;
      coinsAwarded?: number;
      newlyUnlockedChars?: CharacterId[];
    }
  ): void {
    const level = getLocalizedLevel(rawLevel);
    const progress = this.saveMgr.getLevelProgress(level.id);
    const stars = opts.starsEarned ?? progress?.stars ?? 0;
    const hasSecret = stars >= 3 || this.saveMgr.getData().testUnlockAll;
    const f = level.recipe.flavors;

    const flavorBars = [
      { label: t('flavorSweet'), val: f.sweet },
      { label: t('flavorSalty'), val: f.salty },
      { label: t('flavorSour'), val: f.sour },
      { label: t('flavorSpicy'), val: f.spicy },
      { label: t('flavorAromatic'), val: f.aromatic }
    ]
      .map(
        (item) => `
          <div class="flavor-item">
            <div>${item.label}</div>
            <div class="flavor-bar-bg"><div class="flavor-bar-fill" style="width:${item.val * 20}%;"></div></div>
          </div>
        `
      )
      .join('');

    const unlockNotice =
      opts.newlyUnlockedChars && opts.newlyUnlockedChars.length > 0
        ? `<div class="unlock-banner" style="margin-top:6px;">🎉 ${opts.newlyUnlockedChars
            .map((cid) => escapeHtml(getCharacterName(getCharacterDef(cid))))
            .join(', ')} (${t('charUnlocked')})!</div>`
        : '';

    const headerBanner =
      opts.mode === 'victory'
        ? `
          <div style="text-align:center;margin-bottom:10px;">
            <div class="side-kicker" style="margin-bottom:2px;">${t('savedToCookbook')}</div>
            <div style="display:flex;align-items:center;justify-content:center;gap:10px;margin:2px 0;">
              <span style="font-size:22px;letter-spacing:3px;">${'⭐'.repeat(stars)}<span style="opacity:0.25;">${'⭐'.repeat(3 - stars)}</span></span>
              ${opts.coinsAwarded ? `<span class="reward-pill">+${opts.coinsAwarded} 💰</span>` : ''}
            </div>
            <div style="font-size:11.5px;color:var(--ink-soft);">
              ${opts.mistakes === 0 ? t('perfectClear') : t('mistakesClear', { mistakes: opts.mistakes ?? 0 })}
            </div>
            ${unlockNotice}
          </div>
        `
        : '';

    let stickyFooterHtml = '';
    if (opts.mode === 'victory') {
      const hasNext = level.id < LEVELS.length;
      const nextDish = hasNext ? getLocalizedLevel(getLevelById(level.id + 1)) : null;
      stickyFooterHtml = `
        <button class="btn btn-play-hero" id="rc-next" style="width:100%;padding:12px 14px;font-size:15px;">
          ${nextDish ? t('playNextDish', { id: nextDish.id, name: nextDish.dishName }) : t('openFeastCta')}
        </button>
        <div class="sticky-sub-row">
          <button class="btn btn-gold" id="rc-share-postcard">${t('shareShort')}</button>
          <button class="btn btn-secondary" id="rc-replay">↻ ${t('replayAction')}</button>
          <button class="btn btn-secondary" id="rc-map">${t('mapBtn')}</button>
        </div>
      `;
    } else if (opts.mode === 'cookbook') {
      stickyFooterHtml = `
        <div class="sticky-sub-row">
          <button class="btn btn-gold" id="rc-share-postcard">${t('sharePostcardBtn')}</button>
          <button class="btn btn-primary" id="rc-close-book">${t('closeBookPage')}</button>
        </div>
      `;
    } else {
      stickyFooterHtml = `
        <div class="sticky-sub-row">
          <button class="btn btn-gold" id="rc-share-postcard">${t('sharePostcardBtn')}</button>
          <button class="btn btn-primary" id="rc-close-finale">${t('backToFeast')}</button>
        </div>
      `;
    }

    this.root.innerHTML = `
      <div class="screen-backdrop">
        <div class="modal-card modal-card-sticky">
          <div class="modal-scroll-body">
            ${headerBanner}

            <div class="recipe-dish-showcase">
              <div class="recipe-showcase-frame">
                <img src="${level.dishImage}" alt="${level.dishName}" class="dish-img-cover" />
              </div>
              <div style="text-align:center;margin-top:8px;">
                <span class="side-kicker" style="margin:0;">${level.regionLabel} · ${level.region}</span>
                <h2 class="folk-title" style="font-size:24px;margin-top:2px;">${level.dishName}</h2>
                <div style="font-size:12px;color:var(--ink-soft);margin-top:2px;">${level.subtitle}</div>
              </div>
            </div>

            <div class="recipe-section">
              <h4>${t('historyTitle')}</h4>
              <p>${level.recipe.history}</p>
            </div>

            <div class="recipe-section">
              <h4>${t('traitsTitle')}</h4>
              <p style="margin-bottom:8px;">${level.recipe.characteristics}</p>
              <div class="flavor-grid">${flavorBars}</div>
            </div>

            <div class="recipe-section">
              <h4>${t('funFactTitle')}</h4>
              <p>${level.recipe.funFact}</p>
            </div>

            <div class="recipe-section secret-box">
              <h4>${t('secretTitle')} ${hasSecret ? '' : t('secretLockedTag')}</h4>
              <p>${hasSecret ? level.recipe.grandmaSecret : t('secretLockedDesc')}</p>
            </div>

            <details class="recipe-details">
              <summary>${t('stepsToggle')}</summary>
              <div class="recipe-details-body">
                <p style="margin:0 0 6px;font-weight:700;color:var(--ink-soft);font-size:12px;">
                  ${level.ingredients.map((i) => `${i.emoji} ${i.shortName}`).join(' · ')}
                </p>
                <ol class="recipe-steps">
                  ${level.recipe.steps.map((s) => `<li>${s}</li>`).join('')}
                </ol>
              </div>
            </details>
          </div>

          <div class="modal-sticky-footer">
            ${stickyFooterHtml}
          </div>
        </div>
      </div>
    `;

    this.root.querySelector('#rc-share-postcard')?.addEventListener('click', async () => {
      this.soundMgr.playClick();
      try {
        const postcard = await generateDishPostcard(rawLevel, Math.max(stars, 1));
        this.openPostcardPreviewModal(postcard);
      } catch {
        this.showToast(getLang() === 'en' ? 'Unable to generate postcard.' : 'Không thể tạo ảnh Bưu Thiếp.', 'warn');
      }
    });

    this.root.querySelector('#rc-map')?.addEventListener('click', () => {
      this.soundMgr.playClick();
      this.renderWorldMap();
    });
    this.root.querySelector('#rc-replay')?.addEventListener('click', () => {
      this.soundMgr.playClick();
      this.launchLevel(level.id, false);
    });
    this.root.querySelector('#rc-next')?.addEventListener('click', () => {
      this.soundMgr.playClick();
      if (level.id < LEVELS.length) {
        this.renderLevelIntro(getLevelById(level.id + 1));
      } else {
        this.renderFinale();
      }
    });
    this.root.querySelector('#rc-close-book')?.addEventListener('click', () => {
      this.soundMgr.playClick();
      this.renderCookbook();
    });
    this.root.querySelector('#rc-close-finale')?.addEventListener('click', () => {
      this.soundMgr.playClick();
      this.renderFinale();
    });
  }

  private renderCookbook(): void {
    this.isInGame = false;
    this.activeScreen = 'cookbook';
    const save = this.saveMgr.getData();
    const completed = this.saveMgr.getCompletedLevelIds();

    const tiles = LEVELS.map((rawLvl) => {
      const lvl = getLocalizedLevel(rawLvl);
      const unlocked = completed.includes(lvl.id) || save.testUnlockAll;
      const stars = this.saveMgr.getLevelProgress(lvl.id)?.stars ?? 0;
      return `
        <button class="cookbook-tile ${unlocked ? '' : 'locked'}" data-book-id="${lvl.id}">
          ${
            unlocked
              ? `<div class="cookbook-art-thumb"><img src="${lvl.dishImage}" alt="${lvl.dishName}" class="dish-img-cover" loading="lazy" /></div>`
              : `<div class="cookbook-art-thumb cookbook-locked-thumb">📜</div>`
          }
          <div style="font-size:13px;font-weight:800;color:var(--ink);">${unlocked ? lvl.dishName : t('pageLocked', { id: lvl.id })}</div>
          <div style="font-size:11px;color:var(--ink-soft);">${unlocked ? lvl.region : t('notFoundYet')}</div>
          <div style="font-size:11px;margin-top:2px;">${unlocked ? '⭐'.repeat(Math.max(stars, save.testUnlockAll ? 1 : 0)) : '🔒'}</div>
        </button>
      `;
    }).join('');

    this.root.innerHTML = `
      <div class="screen-full">
        <header class="map-header">
          <div class="map-header-top">
            <div class="map-brand">${t('cookbookHeader')}</div>
            <button class="btn btn-sm" id="book-back" style="background:rgba(255,255,255,0.2);color:#fff;">${t('backMap')}</button>
          </div>
          <div style="font-size:11.5px;color:#ffecc2;">
            ${t('cookbookSub', { count: completed.length })}
          </div>
        </header>
        <div class="cookbook-grid">${tiles}</div>
      </div>
    `;

    this.root.querySelector('#book-back')?.addEventListener('click', () => {
      this.soundMgr.playClick();
      this.renderWorldMap();
    });

    this.root.querySelectorAll<HTMLButtonElement>('.cookbook-tile').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = Number(btn.dataset.bookId);
        if (!completed.includes(id) && !save.testUnlockAll) {
          this.showToast(
            getLang() === 'en' ? 'Complete this stage to unlock its page!' : 'Hãy hoàn thành màn chơi để thu thập trang sổ này!',
            'info'
          );
          return;
        }
        this.soundMgr.playClick();
        this.renderRecipeModal(getLevelById(id), { mode: 'cookbook' });
      });
    });
  }

  private renderFinale(): void {
    this.isInGame = false;
    this.activeScreen = 'finale';
    this.bridge.stopToIdle();

    const feastButtons = LEVELS.map(
      (lvl) => `
        <button class="feast-dish-btn" data-feast-id="${lvl.id}" title="${lvl.dishName}">
          <div class="feast-dish-thumb"><img src="${lvl.dishImage}" alt="${lvl.dishName}" class="dish-img-cover" loading="lazy" /></div>
          <span>${lvl.dishName}</span>
        </button>
      `
    ).join('');

    this.root.innerHTML = `
      <div class="screen-full">
        <header class="map-header">
          <div class="map-header-top">
            <div class="map-brand">${t('feastHeader')}</div>
            <button class="btn btn-sm" id="finale-back" style="background:rgba(255,255,255,0.2);color:#fff;">${t('backMap')}</button>
          </div>
        </header>
        <div class="map-scroll">
          <div class="recipe-section" style="text-align:center;">
            <h2 class="folk-title" style="font-size:22px;margin-bottom:6px;">${t('feastTitle')}</h2>
            <p>${t('feastDesc')}</p>
          </div>

          <div class="feast-tray">
            <div class="feast-center">
              <div style="font-size:30px;">🟩 🥮 🟩</div>
              <div style="font-size:13px;font-weight:800;letter-spacing:0.4px;">${t('feastCenterTitle')}</div>
              <div style="font-size:11px;opacity:0.9;">${t('feastCenterSub')}</div>
            </div>
            <div class="feast-grid">${feastButtons}</div>
          </div>

          <div class="recipe-section secret-box">
            <h4>${t('grandmaLetterTitle')}</h4>
            <p>${t('grandmaLetterBody')}</p>
          </div>

          <div class="modal-actions" style="margin-top:4px;">
            <button class="btn btn-gold" id="finale-endless">${t('playEndlessBtn')}</button>
            <button class="btn btn-primary" id="finale-map">${t('mapBtn')}</button>
          </div>
        </div>
      </div>
    `;

    this.root.querySelector('#finale-back')?.addEventListener('click', () => {
      this.soundMgr.playClick();
      this.renderWorldMap();
    });
    this.root.querySelector('#finale-map')?.addEventListener('click', () => {
      this.soundMgr.playClick();
      this.renderWorldMap();
    });
    this.root.querySelector('#finale-endless')?.addEventListener('click', () => {
      this.soundMgr.playClick();
      this.launchEndless();
    });
    this.root.querySelectorAll<HTMLButtonElement>('.feast-dish-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = Number(btn.dataset.feastId);
        this.soundMgr.playClick();
        this.renderRecipeModal(getLevelById(id), { mode: 'finale' });
      });
    });
  }
}
