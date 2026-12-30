import Phaser from 'phaser';
import './styles/main.css';
import { GAME_HEIGHT, GAME_WIDTH } from './game/config';
import { GameBridge } from './game/GameBridge';
import { PlayScene } from './game/scenes/PlayScene';
import { SoundManager } from './game/systems/SoundManager';
import { setLang } from './i18n';
import { PlatformSDK } from './platform/PlatformSDK';
import { SaveManager } from './state/SaveManager';
import { AppUI } from './ui/AppUI';

const phaserRoot = document.getElementById('phaser-root');
const uiRoot = document.getElementById('ui-overlay');
const toastRoot = document.getElementById('toast-layer');

if (!phaserRoot || !uiRoot || !toastRoot) {
  throw new Error('Missing game mount elements');
}

const saveMgr = new SaveManager();
setLang(saveMgr.getLang());

const soundMgr = new SoundManager(saveMgr.getData().muted, saveMgr.getData().bgmMuted);

// Initialize CrazyGames / Poki SDK if hosted inside a game portal
PlatformSDK.init((portalMuted) => {
  soundMgr.setTabHidden(portalMuted);
});

let appUI: AppUI;

const bridge = new GameBridge({
  onHudUpdate: (snapshot) => appUI.updateHud(snapshot),
  onLevelComplete: (levelId, mistakes) => appUI.onLevelComplete(levelId, mistakes),
  onEndlessGameOver: (result) => appUI.onEndlessGameOver(result),
  onIngredientCollected: () => saveMgr.recordQuestProgress('collect_ingredients', 1, 'add'),
  onToast: (message, kind) => appUI.showToast(message, kind)
});

appUI = new AppUI(uiRoot, toastRoot, bridge, saveMgr, soundMgr);

// Portal & mobile compliance: auto-mute and auto-pause when browser tab goes hidden
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    soundMgr.setTabHidden(true);
    appUI.autoPauseOnHide();
  } else {
    soundMgr.setTabHidden(false);
  }
});

window.addEventListener('pagehide', () => {
  soundMgr.setTabHidden(true);
});

const game = new Phaser.Game({
  type: Phaser.AUTO,
  parent: phaserRoot,
  width: GAME_WIDTH,
  height: GAME_HEIGHT,
  backgroundColor: '#2b1e16',
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH
  },
  scene: []
});

game.scene.add('PlayScene', PlayScene, true, { bridge, soundMgr });
appUI.init();
