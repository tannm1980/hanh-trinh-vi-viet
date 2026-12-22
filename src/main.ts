import Phaser from 'phaser';
import './styles/main.css';
import { GAME_HEIGHT, GAME_WIDTH } from './game/config';
import { GameBridge } from './game/GameBridge';
import { PlayScene } from './game/scenes/PlayScene';
import { SoundManager } from './game/systems/SoundManager';
import { SaveManager } from './state/SaveManager';
import { AppUI } from './ui/AppUI';

const phaserRoot = document.getElementById('phaser-root');
const uiRoot = document.getElementById('ui-overlay');
const toastRoot = document.getElementById('toast-layer');

if (!phaserRoot || !uiRoot || !toastRoot) {
  throw new Error('Missing game mount elements');
}

const saveMgr = new SaveManager();
const soundMgr = new SoundManager(saveMgr.getData().muted);

let appUI: AppUI;

const bridge = new GameBridge({
  onHudUpdate: (snapshot) => appUI.updateHud(snapshot),
  onLevelComplete: (levelId, mistakes) => appUI.onLevelComplete(levelId, mistakes),
  onEndlessGameOver: (score) => appUI.onEndlessGameOver(score),
  onToast: (message, kind) => appUI.showToast(message, kind)
});

appUI = new AppUI(uiRoot, toastRoot, bridge, saveMgr, soundMgr);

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
