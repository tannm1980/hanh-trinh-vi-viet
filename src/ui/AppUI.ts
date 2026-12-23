import { getLevelById, LEVELS } from '../data/levels';
import { getChefRank, getNextChefRank } from '../data/ranks';
import type { EndlessResult, GameBridge, ToastKind } from '../game/GameBridge';
import type { SoundManager } from '../game/systems/SoundManager';
import {
  type ChallengeInfo,
  getSavedPlayerName,
  isDevModeUrl,
  parseChallengeFromUrl,
  savePlayerName,
  shareOrCopyChallenge
} from '../state/ChallengeManager';
import type { SaveManager } from '../state/SaveManager';
import type { HudSnapshot, LevelConfig } from '../types';
import {
  canNativeSharePostcard,
  generateDishPostcard,
  generateEndlessPostcard,
  type GeneratedPostcard,
  triggerDirectDownload,
  triggerNativeShare
} from './PostcardExporter';

function escapeHtml(raw: string): string {
  return raw
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function beGaoSvg(animateWing = true, showScarf = false): string {
  const scarfMarkup = showScarf
    ? `<path d="M-50 36Q0 58 50 36" fill="none" stroke="#d9483b" stroke-width="12"/>
       <path d="M26 46l14 34M36 44l20 30" stroke="#e9a23b" stroke-width="9" stroke-linecap="round"/>`
    : '';
  return `
    <svg viewBox="-110 -110 205 205" role="img" aria-label="Bé Gạo">
      <g class="${animateWing ? 'begao-wing-anim' : ''}" fill="#5fbf4a" stroke="#1f5a2a" stroke-width="3.5" stroke-linejoin="round">
        <path d="M-40 8C-95-5-100-45-92-52C-60-55-38-25-40 8Z"/>
        <path d="M-90-48L-45 4" fill="none"/>
      </g>
      <g>
        <path d="M0-62C38-62 56-22 52 16C48 52 24 66-2 66C-32 66-54 46-52 10C-50-30-34-62 0-62Z" fill="#fffaf0" stroke="#5a3a22" stroke-width="4.2"/>
        <circle cx="-24" cy="20" r="9" fill="#ff9d76"/>
        <circle cx="30" cy="20" r="9" fill="#ff9d76"/>
        <circle cx="-10" cy="0" r="7" fill="#33200f"/>
        <circle cx="22" cy="0" r="7" fill="#33200f"/>
        <circle cx="-8" cy="-3" r="2.5" fill="#fff"/>
        <circle cx="24" cy="-3" r="2.5" fill="#fff"/>
        <path d="M-4 18Q6 30 16 18" fill="none" stroke="#33200f" stroke-width="4" stroke-linecap="round"/>
        ${scarfMarkup}
      </g>
      <g stroke="#8a5f1e" stroke-width="3.5" stroke-linejoin="round">
        <path d="M-72-38L0-100L72-38Q0-18-72-38Z" fill="#f2cf72"/>
        <path d="M-48-50Q0-36 48-50M-24-72Q0-64 24-72" fill="none"/>
      </g>
    </svg>
  `;
}

export class AppUI {
  private root: HTMLElement;
  private toastRoot: HTMLElement;
  private bridge: GameBridge;
  private saveMgr: SaveManager;
  private soundMgr: SoundManager;

  private activeHud: HudSnapshot | null = null;
  private isInGame = false;
  private incomingChallenge: ChallengeInfo | null = null;
  private devModeEnabled = false;

  constructor(root: HTMLElement, toastRoot: HTMLElement, bridge: GameBridge, saveMgr: SaveManager, soundMgr: SoundManager) {
    this.root = root;
    this.toastRoot = toastRoot;
    this.bridge = bridge;
    this.saveMgr = saveMgr;
    this.soundMgr = soundMgr;
    this.incomingChallenge = parseChallengeFromUrl();
    this.devModeEnabled = isDevModeUrl();
    // Ensure public v1.0 users aren't accidentally stuck in leftover testUnlockAll unless ?dev=1 is present
    if (!this.devModeEnabled && this.saveMgr.getData().testUnlockAll) {
      this.saveMgr.toggleTestUnlockAll();
    }
  }

  init(): void {
    // If opened via a Friend Challenge URL (?challenge=...), always show the Title screen with the Challenge banner!
    if (this.incomingChallenge || !this.saveMgr.getData().prologueSeen) {
      this.renderPrologue();
    } else {
      this.renderWorldMap();
    }
  }

  showToast(message: string, kind: ToastKind = 'info'): void {
    const el = document.createElement('div');
    el.className = `toast toast-${kind}`;
    el.textContent = message;
    this.toastRoot.appendChild(el);
    window.setTimeout(() => {
      el.remove();
    }, 2400);
  }

  updateHud(snapshot: HudSnapshot): void {
    this.activeHud = snapshot;
    if (this.isInGame) {
      this.renderHud();
    }
  }

  onLevelComplete(levelId: number, mistakes: number): void {
    this.isInGame = false;
    const { stars } = this.saveMgr.recordLevelWin(levelId, mistakes);
    const level = getLevelById(levelId);
    this.renderRecipeModal(level, {
      mode: 'victory',
      starsEarned: stars,
      mistakes
    });
  }

  onEndlessGameOver(result: EndlessResult): void {
    this.isInGame = false;
    const { score, maxCombo, biomeLabel, challengeBeaten } = result;
    const isNewBest = this.saveMgr.recordEndlessScore(score);
    const best = this.saveMgr.getData().endlessBestScore;
    const rank = getChefRank(score);
    const nextRank = getNextChefRank(score);
    const needMore = nextRank ? nextRank.minScore - score : 0;

    const safeChallenger = this.incomingChallenge ? escapeHtml(this.incomingChallenge.challengerName) : '';
    const challengeBanner = this.incomingChallenge
      ? challengeBeaten
        ? `<div class="challenge-result-win">🏆 Bạn đã ĐÁNH BẠI kỷ lục ${this.incomingChallenge.targetScore}đ của ${safeChallenger}!</div>`
        : `<div class="challenge-result-try">⚔️ Còn thiếu ${Math.max(1, this.incomingChallenge.targetScore + 1 - score)}đ để thắng ${safeChallenger} (${this.incomingChallenge.targetScore}đ)!</div>`
      : '';

    this.root.innerHTML = `
      <div class="screen-backdrop">
        <div class="modal-card" style="text-align:center;">
          <div class="mascot-emblem" style="width:74px;height:74px;margin:0 auto 6px;">${beGaoSvg(true)}</div>
          <p class="side-kicker" style="margin-bottom:2px;">TẦNG ${rank.tier} · ${biomeLabel.toUpperCase()}</p>
          <h2 class="folk-title" style="font-size:21px;">${rank.icon} ${rank.title}</h2>
          ${challengeBanner}

          <div class="recipe-section" style="display:flex;justify-content:space-around;margin-top:8px;">
            <div>
              <div style="font-size:10.5px;color:var(--ink-soft);font-weight:700;">ĐIỂM LẦN NÀY</div>
              <div style="font-size:28px;font-weight:800;color:var(--lacquer);">${score}</div>
            </div>
            <div>
              <div style="font-size:10.5px;color:var(--ink-soft);font-weight:700;">KỶ LỤC</div>
              <div style="font-size:28px;font-weight:800;color:var(--gold);">${best}</div>
            </div>
            <div>
              <div style="font-size:10.5px;color:var(--ink-soft);font-weight:700;">MAX COMBO</div>
              <div style="font-size:28px;font-weight:800;color:var(--bamboo);">${maxCombo}</div>
            </div>
          </div>

          ${isNewBest ? '<p style="font-size:12px;font-weight:800;color:var(--bamboo);margin:3px 0;">🎉 Kỷ lục cá nhân mới!</p>' : ''}
          ${
            nextRank
              ? `<p style="font-size:11.8px;color:var(--ink-soft);margin:3px 0 8px;">
                  🔥 Chỉ còn thiếu <strong>${needMore} điểm</strong> để lên <strong>Tầng ${nextRank.tier}: ${nextRank.icon} ${nextRank.title}</strong>!
                </p>`
              : `<p style="font-size:12px;color:var(--lacquer);font-weight:800;margin:3px 0 8px;">
                  👑 Đỉnh cao Vua Bếp Đất Việt!
                </p>`
          }

          <div style="display:flex;flex-direction:column;gap:8px;margin-top:6px;">
            <button class="btn btn-play-hero" id="endless-retry" style="padding:12px 16px;font-size:15px;">
              ⚡ Chơi Lại Ngay
            </button>
            <button class="btn btn-primary" id="endless-challenge" style="padding:10px 14px;font-size:13px;">
              ⚔️ ${challengeBeaten ? 'Gửi Link Đáp Trả Thách Đấu!' : 'Tạo Link Thách Đấu Bạn Bè'}
            </button>
            <div class="modal-actions" style="margin-top:0;">
              <button class="btn btn-gold" id="endless-share">📸 Khoe Ảnh</button>
              <button class="btn btn-secondary" id="endless-map">🗺️ Bản Đồ</button>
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
      this.launchEndless();
    });
    this.root.querySelector('#endless-challenge')?.addEventListener('click', async () => {
      this.soundMgr.playClick();
      const target = Math.max(score, 1);
      const savedName = getSavedPlayerName();
      const entered = window.prompt('Nhập tên ngắn của bạn để hiện trên lời thách đấu:', savedName || 'Bếp Trưởng');
      if (entered === null) return;
      const finalName = entered.trim() || 'Bếp Trưởng';
      savePlayerName(finalName);
      try {
        const res = await shareOrCopyChallenge(target, finalName);
        this.showToast(
          res === 'shared'
            ? `Đã gửi lời thách đấu ${target}đ!`
            : `Đã chép link thách đấu ${target}đ! Dán gửi ngay qua Zalo / Messenger nhé!`,
          'good'
        );
      } catch {
        this.showToast('Không thể sao chép link trên trình duyệt này.', 'warn');
      }
    });
    this.root.querySelector('#endless-share')?.addEventListener('click', async () => {
      this.soundMgr.playClick();
      try {
        const postcard = await generateEndlessPostcard(score, best, maxCombo, biomeLabel);
        this.openPostcardPreviewModal(postcard);
      } catch {
        this.showToast('Không thể tạo ảnh Bưu Thiếp trên trình duyệt này.', 'warn');
      }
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
          <p class="side-kicker" style="margin:0 0 4px;">📸 BƯU THIẾP ĐÃ SẴN SÀNG</p>
          <div class="postcard-preview-wrap">
            <img src="${postcard.dataUrl}" alt="${escapeHtml(postcard.shareTitle)}" class="postcard-preview-img" />
          </div>
          <p class="postcard-save-tip">
            💡 <strong>Mẹo cho Zalo / Facebook / iPhone:</strong> Nhấn giữ trực tiếp vào bức ảnh bên trên → chọn
            <strong>Lưu ảnh</strong> để đăng ngay lên Zalo / Facebook!
          </p>
        </div>
        <div class="modal-sticky-footer">
          ${
            canShare
              ? `<button class="btn btn-play-hero" id="pc-native-share" style="width:100%;padding:11px 14px;font-size:14.5px;">
                  📤 Chia Sẻ Ngay (Zalo / FB / ...)
                </button>`
              : ''
          }
          <div class="sticky-sub-row">
            <button class="btn ${canShare ? 'btn-gold' : 'btn-primary'}" id="pc-download">⬇️ Tải Ảnh (.png)</button>
            <button class="btn btn-secondary" id="pc-close">Đóng</button>
          </div>
        </div>
      </div>
    `;

    this.root.appendChild(overlay);

    overlay.querySelector('#pc-native-share')?.addEventListener('click', async () => {
      this.soundMgr.playClick();
      const res = await triggerNativeShare(postcard);
      if (res === 'shared') {
        this.showToast('Đã chia sẻ ảnh Bưu Thiếp thành công!', 'good');
      } else if (res === 'unsupported') {
        triggerDirectDownload(postcard);
        this.showToast('Đã tải ảnh — hoặc nhấn giữ ảnh phía trên để lưu vào máy!', 'info');
      }
    });

    overlay.querySelector('#pc-download')?.addEventListener('click', () => {
      this.soundMgr.playClick();
      triggerDirectDownload(postcard);
      this.showToast('Đang tải ảnh (.png)! Nếu dùng Zalo/FB hãy nhấn giữ trực tiếp vào ảnh để lưu.', 'good');
    });

    overlay.querySelector('#pc-close')?.addEventListener('click', () => {
      this.soundMgr.playClick();
      overlay.remove();
    });
  }

  private renderPrologue(): void {
    this.isInGame = false;
    this.bridge.stopToIdle();

    const nextId = Math.min(this.saveMgr.getData().unlockedLevel, LEVELS.length);
    const nextLvl = getLevelById(nextId);
    const ch = this.incomingChallenge;

    const challengeCardHtml = ch
      ? `
        <div class="challenge-invite-box">
          <div style="font-size:11px;font-weight:800;letter-spacing:0.8px;color:#ffe285;">⚔️ LỜI THÁCH ĐẤU TỪ BẠN BÈ</div>
          <div style="font-size:14.5px;font-weight:800;margin:3px 0 8px;">
            ${escapeHtml(ch.challengerName)} thách bạn vượt ${ch.targetScore} điểm ở Bếp Vô Tận!
          </div>
          <button class="btn btn-gold" id="btn-accept-challenge" style="width:100%;font-size:14px;padding:11px;">
            ⚔️ NHẬN THÁCH ĐẤU NGAY (${ch.targetScore}đ)
          </button>
        </div>
      `
      : '';

    this.root.innerHTML = `
      <div class="screen-full">
        <div class="prologue-body">
          <div class="mascot-emblem">${beGaoSvg(true, true)}</div>
          <p class="side-kicker" style="margin-bottom:3px;">SỔ BẾP GIA TRUYỀN</p>
          <h1 class="folk-title" style="font-size:30px;">Hành Trình Vị Việt</h1>
          <p style="margin:6px 0 0;font-size:12.5px;color:var(--ink-soft);line-height:1.48;max-width:340px;">
            Cùng <strong>Bé Gạo</strong> bay qua 3 miền gom lại 10 trang Sổ Bếp của Bà và khám phá tinh hoa ẩm thực Việt!
          </p>

          ${challengeCardHtml}

          <div class="prologue-mini-steps">
            <div class="mini-step-pill">
              <span>👆</span>
              <span>Chạm để bay</span>
            </div>
            <div class="mini-step-pill">
              <span>🧺</span>
              <span>Nhặt nguyên liệu</span>
            </div>
            <div class="mini-step-pill">
              <span>📜</span>
              <span>Mở công thức</span>
            </div>
          </div>

          <div class="prologue-actions">
            <button class="btn btn-play-hero" id="btn-play-now">
              ▶ CHƠI NGAY · Màn ${nextLvl.id}: ${nextLvl.dishName}
            </button>
            <div class="prologue-secondary-row">
              <button class="btn btn-secondary" id="btn-open-map">🗺️ Chọn Màn (10 Món)</button>
              <button class="btn btn-secondary" id="btn-open-book-intro">📖 Sổ Bếp</button>
            </div>
          </div>
        </div>
      </div>
    `;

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
    this.bridge.stopToIdle();

    const save = this.saveMgr.getData();
    const completed = this.saveMgr.getCompletedLevelIds();
    const totalStars = this.saveMgr.getTotalStars();
    const allDone = this.saveMgr.isAllCompleted() || save.testUnlockAll;
    // Unlock Endless Mode early right after completing Level 1, in Test Mode, OR via Friend Challenge link!
    const endlessUnlocked = completed.length >= 1 || save.testUnlockAll || this.incomingChallenge !== null;
    const bestRank = getChefRank(save.endlessBestScore);
    const nextPlayableId = Math.min(save.unlockedLevel, LEVELS.length);
    const nextPlayable = getLevelById(nextPlayableId);

    const renderGroup = (groupKey: 'bac' | 'trung' | 'nam', title: string, desc: string): string => {
      const items = LEVELS.filter((l) => l.regionGroup === groupKey);
      const rows = items
        .map((lvl) => {
          const unlocked = this.saveMgr.isLevelUnlocked(lvl.id);
          const prog = this.saveMgr.getLevelProgress(lvl.id);
          const stars = prog?.stars ?? 0;
          const isCurrent = lvl.id === nextPlayableId && !prog?.completed;
          const rating = unlocked
            ? '⭐'.repeat(stars) + '<span style="opacity:0.25;">⭐</span>'.repeat(3 - stars)
            : '🔒';

          const tags: string[] = [`${lvl.ingredients.length} NL`];
          if (lvl.decoys.length > 0) tags.push('Đồ sai');
          if (lvl.weatherEffect === 'rain') tags.push('Mưa');
          if (lvl.weatherEffect === 'wind') tags.push('Gió');
          if (lvl.movingObstacles) tags.push('Cột động');
          if (lvl.requireOrder) tags.push('Đúng thứ tự');

          return `
            <button class="level-row ${unlocked ? '' : 'locked'} ${isCurrent ? 'is-current' : ''}" data-level-id="${lvl.id}">
              <div class="level-badge level-badge-img">
                <img src="${lvl.dishImage}" alt="${lvl.dishName}" class="dish-img-cover" loading="lazy" />
              </div>
              <div class="level-meta">
                <div class="level-name">Màn ${lvl.id}: ${lvl.dishName}</div>
                <div class="level-sub">${lvl.region} · ${lvl.subtitle}</div>
                <div class="level-tags">
                  ${tags.map((t) => `<span class="mini-tag">${t}</span>`).join('')}
                </div>
              </div>
              <div class="level-right">
                <div class="flames">${rating}</div>
                ${unlocked ? `<div class="play-pill">▶ ${prog?.completed ? 'Chơi lại' : 'Chơi'}</div>` : ''}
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
        <header class="map-header">
          <div class="map-header-top">
            <div class="map-brand">🌾 Hành Trình Vị Việt</div>
            <div class="map-stats">
              <span class="stat-pill">📜 ${completed.length}/10</span>
              <span class="stat-pill">⭐ ${totalStars}/30</span>
            </div>
          </div>
          <div class="map-toolbar">
            <button class="btn btn-sm" id="btn-cookbook">📖 Sổ Bếp</button>
            <button class="btn btn-sm" id="btn-tutorial">❓ Hướng dẫn</button>
            <button class="btn btn-sm" id="btn-mute">${save.muted ? '🔇 Tắt' : '🔊 Tiếng'}</button>
            ${
              this.devModeEnabled
                ? `<button class="btn btn-sm ${save.testUnlockAll ? 'active-toggle' : ''}" id="btn-test-mode">
                    🧪 ${save.testUnlockAll ? 'Dev: BẬT' : 'Dev Unlock'}
                  </button>`
                : ''
            }
          </div>
        </header>

        <div class="map-scroll">
          <button class="quick-play-card" id="btn-quick-play">
            <div style="display:flex;align-items:center;gap:10px;min-width:0;">
              <div class="quick-play-thumb">
                <img src="${nextPlayable.dishImage}" alt="${nextPlayable.dishName}" class="dish-img-cover" />
              </div>
              <div style="min-width:0;">
                <div style="font-size:10.5px;font-weight:800;letter-spacing:0.8px;color:#ffe285;">BẤM ĐỂ CHƠI NGAY</div>
                <div style="font-size:14.5px;font-weight:800;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">
                  Màn ${nextPlayable.id}: ${nextPlayable.dishName}
                </div>
                <div style="font-size:11px;opacity:0.9;">${nextPlayable.region} · ${nextPlayable.ingredients.length} nguyên liệu</div>
              </div>
            </div>
            <span class="quick-play-cta">▶ CHƠI</span>
          </button>

          <button class="endless-strip-card ${endlessUnlocked ? '' : 'locked'}" id="btn-endless-top">
            <div style="display:flex;align-items:center;gap:10px;min-width:0;">
              <div style="font-size:26px;flex-shrink:0;">${endlessUnlocked ? bestRank.icon : '🔒'}</div>
              <div style="min-width:0;text-align:left;">
                <div style="font-size:13px;font-weight:800;color:var(--ink);">♾️ Bếp Vô Tận · Đua Điểm Kiểu Flappy</div>
                <div style="font-size:11px;color:var(--ink-soft);">
                  ${
                    endlessUnlocked
                      ? `Kỷ lục: ${save.endlessBestScore} điểm (${bestRank.title})`
                      : 'Hoàn thành Màn 1 (Phở Bò) để mở khóa chế độ đua điểm!'
                  }
                </div>
              </div>
            </div>
            <span class="play-pill" style="margin-top:0;background:${endlessUnlocked ? '#c48418' : '#8a7a6a'};color:#fff;">
              ${endlessUnlocked ? '⚡ Đua ngay' : 'Khóa'}
            </span>
          </button>

          ${renderGroup('bac', 'Hồi I · Miền Bắc', 'Làm quen · 4 nguyên liệu')}
          ${renderGroup('trung', 'Hồi II · Miền Trung', 'Đồ sai · Mưa & Gió')}
          ${renderGroup('nam', 'Hồi III · Miền Nam', 'Cột động · Đúng thứ tự')}

          <section class="finale-banner">
            <h3>🍲 Màn Kết: Mâm Cơm Sum Họp</h3>
            <p>
              ${
                allDone
                  ? 'Cuốn Sổ Bếp đã trọn vẹn! Hãy mở Mâm Cơm Sum Họp cùng Bà hoặc thử sức ở Bếp Vô Tận.'
                  : `Gom đủ 10 trang Sổ Bếp (${completed.length}/10) để mở khóa Mâm Cơm Sum Họp.`
              }
            </p>
            <div class="finale-btn-row">
              <button class="btn btn-gold" id="btn-finale" ${allDone ? '' : 'disabled style="opacity:0.5;cursor:not-allowed;"'}>
                ✨ Mở Mâm Cơm
              </button>
              <button class="btn btn-secondary" id="btn-endless" style="background:rgba(255,255,255,0.2);color:#fff;border-color:rgba(255,255,255,0.4);${
                endlessUnlocked ? '' : 'opacity:0.5;cursor:not-allowed;'
              }" ${endlessUnlocked ? '' : 'disabled'}>
                ♾️ Bếp Vô Tận
              </button>
            </div>
          </section>

          <footer style="text-align:center;padding:4px 0 8px;font-size:11px;color:var(--ink-soft);">
            <span>Hành Trình Vị Việt v1.0</span>
            <span> · </span>
            <button id="btn-reset-save" style="background:none;border:none;color:var(--lacquer);font-weight:700;font-size:11px;cursor:pointer;text-decoration:underline;padding:0;">
              Đặt lại tiến trình
            </button>
          </footer>
        </div>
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
          this.showToast('Hoàn thành màn trước (hoặc bật Chế độ Thử nghiệm) để mở!', 'warn');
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

    this.root.querySelector('#btn-tutorial')?.addEventListener('click', () => {
      this.soundMgr.playClick();
      this.renderQuickTutorial(null);
    });

    this.root.querySelector('#btn-mute')?.addEventListener('click', () => {
      const next = !this.saveMgr.getData().muted;
      this.saveMgr.setMuted(next);
      this.soundMgr.setMuted(next);
      if (!next) this.soundMgr.playClick();
      this.renderWorldMap();
    });

    this.root.querySelector('#btn-test-mode')?.addEventListener('click', () => {
      this.soundMgr.playClick();
      const enabled = this.saveMgr.toggleTestUnlockAll();
      this.showToast(
        enabled ? 'Đã mở khóa tất cả 10 màn, Sổ Bếp & Mâm Cơm Sum Họp để thử nghiệm!' : 'Đã quay về tiến độ thường.',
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
        this.showToast('Hoàn thành Màn 1 (hoặc bật Thử nghiệm) để mở Bếp Vô Tận!', 'info');
        return;
      }
      this.soundMgr.playClick();
      this.launchEndless();
    });

    this.root.querySelector('#btn-endless')?.addEventListener('click', () => {
      if (!endlessUnlocked) return;
      this.soundMgr.playClick();
      this.launchEndless();
    });

    this.root.querySelector('#btn-reset-save')?.addEventListener('click', () => {
      if (window.confirm('Bạn có chắc muốn xóa toàn bộ tiến trình Sổ Bếp và kỷ lục để chơi lại từ đầu?')) {
        this.soundMgr.playClick();
        this.saveMgr.resetProgress();
        this.showToast('Đã đặt lại tiến trình!', 'info');
        this.renderPrologue();
      }
    });
  }

  /** Fast, visual 3-step onboarding tutorial shown automatically on first run (and via ? button) */
  private renderQuickTutorial(pendingLevelId: number | null): void {
    this.root.innerHTML = `
      <div class="screen-backdrop">
        <div class="modal-card" style="text-align:center;">
          <div class="mascot-emblem" style="width:84px;height:84px;margin:0 auto 8px;">${beGaoSvg(true, true)}</div>
          <p class="side-kicker" style="margin-bottom:2px;">HƯỚNG DẪN NHANH</p>
          <h2 class="folk-title" style="font-size:21px;margin-bottom:10px;">Cách Bay Cùng Bé Gạo</h2>

          <div class="tutorial-step">
            <div class="tutorial-step-icon">👆</div>
            <div>
              <div class="tutorial-step-title">1. Chạm nhẹ nhịp nhàng để vỗ cánh</div>
              <div class="tutorial-step-desc">
                Chạm màn hình (hoặc nhấn <strong>Space / Click</strong>) để Bé Gạo vỗ cánh lá lúa bay lên. Thả tay để lượn xuống nhẹ nhàng qua khe chướng ngại.
              </div>
            </div>
          </div>

          <div class="tutorial-step">
            <div class="tutorial-step-icon">🧺</div>
            <div>
              <div class="tutorial-step-title">2. Nhặt nguyên liệu · Tránh đồ sai</div>
              <div class="tutorial-step-desc">
                Bay vào <strong>vòng sáng</strong> để gom nguyên liệu của món ăn. Nếu va chạm, Bé Gạo quay lại mốc gần nhất và <strong>giữ 50% nguyên liệu</strong> đã nhặt.
              </div>
            </div>
          </div>

          <div class="tutorial-step">
            <div class="tutorial-step-icon">📜</div>
            <div>
              <div class="tutorial-step-title">3. Gom đủ → Nhặt Trang Sổ Vàng</div>
              <div class="tutorial-step-desc">
                Khi đủ nguyên liệu, <strong>Trang Công Thức</strong> sẽ bay tới — chạm vào để mở Thẻ Món Ăn, công thức & lịch sử vùng miền!
              </div>
            </div>
          </div>

          <div class="modal-actions">
            ${
              pendingLevelId !== null
                ? `<button class="btn btn-primary" id="tut-go">🌾 Đã Hiểu — Bay Ngay!</button>`
                : `<button class="btn btn-primary" id="tut-close">🌾 Đã Hiểu!</button>`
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

  private renderLevelIntro(level: LevelConfig): void {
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
            <h4>⚠️ Đồ Sai Cần Tránh (-1 nguyên liệu)</h4>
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
              <span class="side-kicker" style="margin:0;">MÀN ${level.id} · ${level.region.toUpperCase()}</span>
              <button class="btn btn-secondary btn-sm" id="intro-skip">Bỏ qua →</button>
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
              <h4>📖 Lời kể của Bà</h4>
              <p style="font-style:italic;">"${level.introStory}"</p>
            </div>

            <div class="recipe-section">
              <h4>🧺 Nguyên Liệu Cần Nhặt ${level.requireOrder ? '(ĐÚNG THỨ TỰ 1 → 5)' : ''}</h4>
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
              <button class="btn btn-secondary" id="intro-back" style="flex:0.45;">← Quay Lại</button>
              <button class="btn btn-play-hero" id="intro-play" style="flex:1;padding:11px 14px;font-size:14.5px;">
                ▶ Bay Đi Tìm!
              </button>
            </div>
          </div>
        </div>
      </div>
    `;

    const startNow = () => {
      this.soundMgr.playClick();
      // First time playing ever? Show quick 3-step onboarding tutorial before first flight!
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
    this.bridge.startLevel(levelId, isFirstRun);
  }

  private launchEndless(): void {
    this.isInGame = true;
    this.root.innerHTML = '';
    this.bridge.startEndless(this.incomingChallenge);
  }

  private renderHud(): void {
    const hud = this.activeHud;
    if (!hud) return;

    const muted = this.saveMgr.getData().muted;
    const endlessRank = hud.isEndless ? getChefRank(hud.endlessScore) : null;
    const endlessNext = hud.isEndless ? getNextChefRank(hud.endlessScore) : null;
    const mult = hud.endlessMultiplier ?? 1;

    const ingHtml = hud.isEndless
      ? `
          <span class="ing-chip next-required">${endlessRank?.icon ?? '🌾'} ${hud.endlessScore}đ</span>
          ${mult > 1 ? `<span class="ing-chip combo-chip">🔥 Combo ×${mult}</span>` : ''}
          ${
            hud.challengeTarget
              ? hud.challengeBeaten
                ? `<span class="ing-chip done">🏆 Thắng ${escapeHtml(hud.challengeName ?? 'Bạn bè')}!</span>`
                : `<span class="ing-chip" style="border-color:#ff9478;">🎯 Vượt ${hud.challengeTarget}đ (${escapeHtml(hud.challengeName ?? 'Bạn bè')})</span>`
              : endlessNext
                ? `<span class="ing-chip">Còn ${endlessNext.minScore - hud.endlessScore}đ → ${endlessNext.icon} Tầng ${endlessNext.tier}</span>`
                : `<span class="ing-chip done">👑 Vua Bếp Đất Việt</span>`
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
      ? `<div class="hud-banner-wrap"><span class="hud-banner">📜 Trang công thức đã xuất hiện! Hãy bay tới nhặt!</span></div>`
      : hud.weatherNotice
        ? `<div class="hud-banner-wrap"><span class="hud-banner" style="background:rgba(48,96,138,0.92);color:#fff;">${hud.weatherNotice}</span></div>`
        : '';

    this.root.innerHTML = `
      <div class="hud-bar">
        <div class="hud-top">
          <div>
            <div class="hud-dish-title">${hud.isEndless ? `♾️ Bếp Vô Tận · Tầng ${endlessRank?.tier ?? 1}` : `Màn ${hud.levelId}: ${hud.dishName}`}</div>
            <div class="hud-sub-badge">${
              hud.isEndless ? `${hud.endlessBiomeLabel ?? 'Miền Bắc'} · Đặc Sản Vàng +5đ` : `Lỗi: ${hud.mistakes} · Giữ 50% khi va chạm`
            }</div>
          </div>
          <div style="display:flex;gap:6px;">
            <button class="icon-btn" id="hud-mute" title="Âm thanh">${muted ? '🔇' : '🔊'}</button>
            <button class="icon-btn" id="hud-pause" title="Tạm dừng">⏸</button>
          </div>
        </div>
        <div class="hud-ingredients">${ingHtml}</div>
        ${statusBanner}
      </div>
    `;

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
    const pauseEl = document.createElement('div');
    pauseEl.className = 'screen-backdrop';
    pauseEl.id = 'pause-modal';
    pauseEl.innerHTML = `
      <div class="modal-card" style="text-align:center;">
        <div class="mascot-emblem" style="width:74px;height:74px;margin:0 auto 8px;">${beGaoSvg(false)}</div>
        <h2 class="folk-title" style="font-size:22px;">Tạm Dừng</h2>
        <p style="font-size:13px;color:var(--ink-soft);margin:8px 0 16px;">
          Bé Gạo đang nghỉ cánh một chút...
        </p>
        <div style="display:flex;flex-direction:column;gap:9px;">
          <button class="btn btn-primary" id="pause-resume">▶ Tiếp Tục Bay</button>
          <button class="btn btn-gold" id="pause-restart">↻ Chơi Lại Màn Này</button>
          <button class="btn btn-secondary" id="pause-exit">🗺️ Về Bản Đồ</button>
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
        this.launchEndless();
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
    level: LevelConfig,
    opts: {
      mode: 'victory' | 'cookbook' | 'finale';
      starsEarned?: number;
      mistakes?: number;
    }
  ): void {
    const progress = this.saveMgr.getLevelProgress(level.id);
    const stars = opts.starsEarned ?? progress?.stars ?? 0;
    const hasSecret = stars >= 3 || this.saveMgr.getData().testUnlockAll;
    const f = level.recipe.flavors;

    const flavorBars = [
      { label: 'Ngọt', val: f.sweet },
      { label: 'Mặn', val: f.salty },
      { label: 'Chua', val: f.sour },
      { label: 'Cay', val: f.spicy },
      { label: 'Thơm', val: f.aromatic }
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

    const headerBanner =
      opts.mode === 'victory'
        ? `
          <div style="text-align:center;margin-bottom:10px;">
            <div class="side-kicker" style="margin-bottom:2px;">📜 ĐÃ LƯU VÀO SỔ BẾP GIA TRUYỀN</div>
            <div style="font-size:22px;letter-spacing:3px;">${'⭐'.repeat(stars)}<span style="opacity:0.25;">${'⭐'.repeat(3 - stars)}</span></div>
            <div style="font-size:11.5px;color:var(--ink-soft);">
              ${opts.mistakes === 0 ? 'Hoàn hảo — Không mắc lỗi nào!' : `Hoàn thành với ${opts.mistakes} lần va chạm/đồ sai`}
            </div>
          </div>
        `
        : '';

    let stickyFooterHtml = '';
    if (opts.mode === 'victory') {
      const hasNext = level.id < LEVELS.length;
      const nextDish = hasNext ? getLevelById(level.id + 1) : null;
      stickyFooterHtml = `
        <button class="btn btn-play-hero" id="rc-next" style="width:100%;padding:12px 14px;font-size:15px;">
          ${nextDish ? `▶ CHƠI TIẾP · Màn ${nextDish.id}: ${nextDish.dishName} →` : '🍲 MỞ MÂM CƠM SUM HỌP!'}
        </button>
        <div class="sticky-sub-row">
          <button class="btn btn-gold" id="rc-share-postcard">📸 Khoe</button>
          <button class="btn btn-secondary" id="rc-replay">↻ Chơi lại</button>
          <button class="btn btn-secondary" id="rc-map">🗺️ Bản đồ</button>
        </div>
      `;
    } else if (opts.mode === 'cookbook') {
      stickyFooterHtml = `
        <div class="sticky-sub-row">
          <button class="btn btn-gold" id="rc-share-postcard">📸 Khoe Bưu Thiếp</button>
          <button class="btn btn-primary" id="rc-close-book">Đóng Trang Sổ</button>
        </div>
      `;
    } else {
      stickyFooterHtml = `
        <div class="sticky-sub-row">
          <button class="btn btn-gold" id="rc-share-postcard">📸 Khoe Bưu Thiếp</button>
          <button class="btn btn-primary" id="rc-close-finale">Quay Lại Mâm Cơm</button>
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
              <h4>🏛️ Lịch Sử Món Ăn</h4>
              <p>${level.recipe.history}</p>
            </div>

            <div class="recipe-section">
              <h4>✨ Đặc Điểm & Ngũ Vị</h4>
              <p style="margin-bottom:8px;">${level.recipe.characteristics}</p>
              <div class="flavor-grid">${flavorBars}</div>
            </div>

            <div class="recipe-section">
              <h4>💡 Điều Thú Vị</h4>
              <p>${level.recipe.funFact}</p>
            </div>

            <div class="recipe-section secret-box">
              <h4>🌾 Bí Kíp Của Bà ${hasSecret ? '' : '(Khóa)'}</h4>
              <p>${
                hasSecret
                  ? level.recipe.grandmaSecret
                  : 'Hoàn thành màn này với 3 Sao (0 lỗi) để mở khóa bí kíp nấu ăn gia truyền của Bà!'
              }</p>
            </div>

            <details class="recipe-details">
              <summary>🍳 Xem nguyên liệu & 4 bước cách nấu chi tiết</summary>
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
        const postcard = await generateDishPostcard(level, Math.max(stars, 1));
        this.openPostcardPreviewModal(postcard);
      } catch {
        this.showToast('Không thể tạo ảnh Bưu Thiếp trên trình duyệt này.', 'warn');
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
    const save = this.saveMgr.getData();
    const completed = this.saveMgr.getCompletedLevelIds();

    const tiles = LEVELS.map((lvl) => {
      const unlocked = completed.includes(lvl.id) || save.testUnlockAll;
      const stars = this.saveMgr.getLevelProgress(lvl.id)?.stars ?? 0;
      return `
        <button class="cookbook-tile ${unlocked ? '' : 'locked'}" data-book-id="${lvl.id}">
          ${
            unlocked
              ? `<div class="cookbook-art-thumb"><img src="${lvl.dishImage}" alt="${lvl.dishName}" class="dish-img-cover" loading="lazy" /></div>`
              : `<div class="cookbook-art-thumb cookbook-locked-thumb">📜</div>`
          }
          <div style="font-size:13px;font-weight:800;color:var(--ink);">${unlocked ? lvl.dishName : `Trang #${lvl.id}`}</div>
          <div style="font-size:11px;color:var(--ink-soft);">${unlocked ? lvl.region : 'Chưa tìm thấy'}</div>
          <div style="font-size:11px;margin-top:2px;">${unlocked ? '⭐'.repeat(Math.max(stars, save.testUnlockAll ? 1 : 0)) : '🔒'}</div>
        </button>
      `;
    }).join('');

    this.root.innerHTML = `
      <div class="screen-full">
        <header class="map-header">
          <div class="map-header-top">
            <div class="map-brand">📖 Sổ Bếp Gia Truyền</div>
            <button class="btn btn-sm" id="book-back" style="background:rgba(255,255,255,0.2);color:#fff;">← Bản Đồ</button>
          </div>
          <div style="font-size:11.5px;color:#ffecc2;">
            Đã sưu tầm ${completed.length}/10 món ăn đặc sản · Chạm vào từng thẻ để đọc lịch sử & công thức.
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
          this.showToast('Hãy hoàn thành màn chơi để thu thập trang sổ này!', 'info');
          return;
        }
        this.soundMgr.playClick();
        this.renderRecipeModal(getLevelById(id), { mode: 'cookbook' });
      });
    });
  }

  private renderFinale(): void {
    this.isInGame = false;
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
            <div class="map-brand">🍲 Mâm Cơm Sum Họp</div>
            <button class="btn btn-sm" id="finale-back" style="background:rgba(255,255,255,0.2);color:#fff;">← Bản Đồ</button>
          </div>
        </header>
        <div class="map-scroll">
          <div class="recipe-section" style="text-align:center;">
            <h2 class="folk-title" style="font-size:22px;margin-bottom:6px;">Hương Vị Ba Miền Đoàn Tụ</h2>
            <p>
              Nhờ <strong>Bé Gạo</strong>, cả 10 trang Sổ Bếp gia truyền đã trở về vẹn nguyên. Gian bếp của Bà lại
              rộn tiếng cười bên mâm cơm đủ đầy hương sắc Bắc – Trung – Nam.
            </p>
          </div>

          <div class="feast-tray">
            <div class="feast-center">
              <div style="font-size:30px;">🟩 🥮 🟩</div>
              <div style="font-size:13px;font-weight:800;letter-spacing:0.4px;">Bánh Chưng · Bánh Tét Cội Nguồn</div>
              <div style="font-size:11px;opacity:0.9;">Chạm vào bất kỳ món nào bên dưới để xem lại công thức & lịch sử</div>
            </div>
            <div class="feast-grid">${feastButtons}</div>
          </div>

          <div class="recipe-section secret-box">
            <h4>💌 Lời Nhắn Của Bà</h4>
            <p>
              "Từ hạt gạo nhỏ bé quê hương, cha ông ta đã tạo nên biết bao món ngon đậm đà bản sắc. Giữ được hương vị
              là giữ được nếp nhà — dù đi đâu cũng luôn nhớ đường về mâm cơm sum họp."
            </p>
          </div>

          <div class="modal-actions" style="margin-top:4px;">
            <button class="btn btn-gold" id="finale-endless">♾️ Chơi Bếp Vô Tận</button>
            <button class="btn btn-primary" id="finale-map">🗺️ Về Bản Đồ</button>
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
