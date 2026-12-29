import type { RegionGroup } from '../../types';

// Procedural Vietnamese pentatonic SFX + gentle 3-region plucked-zither (đàn tranh) BGM
const PENTATONIC_HZ = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5];

// Gentle regional melodies (Hz, 0 = rest)
const BGM_MELODIES: Record<RegionGroup, { tempoMs: number; notes: number[] }> = {
  // Miền Bắc: Serene, bright C-major pentatonic (Đàn Tranh morning feel)
  bac: {
    tempoMs: 430,
    notes: [523.25, 659.25, 783.99, 659.25, 587.33, 0, 440.0, 523.25, 659.25, 587.33, 523.25, 0, 392.0, 440.0, 523.25, 0]
  },
  // Miền Trung: Soulful, warm D-pentatonic (Huế / Hội An river evening)
  trung: {
    tempoMs: 470,
    notes: [440.0, 523.25, 587.33, 0, 659.25, 587.33, 523.25, 440.0, 392.0, 440.0, 523.25, 0, 587.33, 440.0, 392.0, 0]
  },
  // Miền Nam: Lively, cheerful G-pentatonic (Đờn ca tài tử spirit)
  nam: {
    tempoMs: 360,
    notes: [587.33, 659.25, 783.99, 880.0, 783.99, 659.25, 587.33, 0, 523.25, 587.33, 783.99, 659.25, 587.33, 440.0, 587.33, 0]
  }
};

export class SoundManager {
  private ctx: AudioContext | null = null;
  private sfxMuted: boolean;
  private bgmMuted: boolean;
  private tabHidden = false;

  private bgmTimer: number | null = null;
  private bgmRegion: RegionGroup = 'bac';
  private bgmStep = 0;
  private bgmWanted = false;

  constructor(sfxMuted = false, bgmMuted = false) {
    this.sfxMuted = sfxMuted;
    this.bgmMuted = bgmMuted;
  }

  setMuted(muted: boolean): void {
    this.sfxMuted = muted;
  }

  isMuted(): boolean {
    return this.sfxMuted;
  }

  setBgmMuted(muted: boolean): void {
    this.bgmMuted = muted;
    if (muted) {
      this.stopBgmTimer();
    } else if (this.bgmWanted && !this.tabHidden) {
      this.startBgmTimer();
    }
  }

  isBgmMuted(): boolean {
    return this.bgmMuted;
  }

  /** Portal requirement: automatically silence audio when tab is hidden / loses focus */
  setTabHidden(hidden: boolean): void {
    this.tabHidden = hidden;
    if (hidden) {
      this.stopBgmTimer();
      if (this.ctx && this.ctx.state === 'running') {
        void this.ctx.suspend();
      }
    } else {
      if (this.ctx && this.ctx.state === 'suspended' && (!this.sfxMuted || !this.bgmMuted)) {
        void this.ctx.resume();
      }
      if (this.bgmWanted && !this.bgmMuted) {
        this.startBgmTimer();
      }
    }
  }

  startBgm(region: RegionGroup): void {
    this.bgmRegion = region;
    this.bgmWanted = true;
    if (this.bgmMuted || this.tabHidden) return;
    this.startBgmTimer();
  }

  setBgmRegion(region: RegionGroup): void {
    if (this.bgmRegion === region) return;
    this.bgmRegion = region;
    this.bgmStep = 0;
    if (this.bgmWanted && !this.bgmMuted && !this.tabHidden) {
      this.startBgmTimer();
    }
  }

  stopBgm(): void {
    this.bgmWanted = false;
    this.stopBgmTimer();
  }

  private stopBgmTimer(): void {
    if (this.bgmTimer !== null) {
      window.clearInterval(this.bgmTimer);
      this.bgmTimer = null;
    }
  }

  private startBgmTimer(): void {
    this.stopBgmTimer();
    const track = BGM_MELODIES[this.bgmRegion];
    this.bgmTimer = window.setInterval(() => {
      if (this.bgmMuted || this.tabHidden) return;
      const freq = track.notes[this.bgmStep % track.notes.length];
      this.bgmStep += 1;
      if (freq > 0) {
        this.playBgmPluck(freq);
      }
    }, track.tempoMs);
  }

  private ensureContext(forBgm = false): AudioContext | null {
    if (this.tabHidden) return null;
    if (forBgm ? this.bgmMuted : this.sfxMuted) return null;

    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  private playBgmPluck(freq: number): void {
    const ctx = this.ensureContext(true);
    if (!ctx || ctx.state !== 'running') return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.0008, now);
    gain.gain.linearRampToValueAtTime(0.032, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0006, now + 0.34);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.36);
  }

  private playTone(
    freq: number,
    duration: number,
    type: OscillatorType,
    volume: number,
    delay = 0,
    slideTo?: number
  ): void {
    const ctx = this.ensureContext(false);
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) {
      osc.frequency.exponentialRampToValueAtTime(slideTo, now + duration);
    }

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  playFlap(): void {
    this.playTone(260, 0.09, 'sine', 0.09, 0, 420);
  }

  playCollect(stepIndex: number): void {
    const baseFreq = PENTATONIC_HZ[stepIndex % PENTATONIC_HZ.length];
    this.playTone(baseFreq, 0.22, 'triangle', 0.14, 0);
    this.playTone(baseFreq * 1.5, 0.18, 'sine', 0.07, 0.04);
  }

  playPowerup(): void {
    [587.33, 783.99, 1046.5].forEach((f, idx) => {
      this.playTone(f, 0.22, 'sine', 0.11, idx * 0.055);
    });
  }

  playShieldBreak(): void {
    this.playTone(540, 0.16, 'triangle', 0.14, 0, 210);
    this.playTone(720, 0.12, 'sine', 0.09, 0.03, 380);
  }

  playRecipeReady(): void {
    [523.25, 659.25, 783.99, 1046.5].forEach((f, idx) => {
      this.playTone(f, 0.28, 'triangle', 0.12, idx * 0.07);
    });
  }

  playDecoyHit(): void {
    this.playTone(220, 0.16, 'sawtooth', 0.1, 0, 120);
    this.playTone(170, 0.22, 'triangle', 0.1, 0.07, 95);
  }

  playCrash(): void {
    this.playTone(165, 0.22, 'sawtooth', 0.13, 0, 62);
    this.playTone(110, 0.25, 'square', 0.07, 0.03, 50);
  }

  playVictory(): void {
    const notes = [523.25, 587.33, 659.25, 783.99, 1046.5, 1318.5];
    notes.forEach((f, idx) => {
      this.playTone(f, 0.34, 'triangle', 0.13, idx * 0.085);
    });
  }

  playCookingSizzle(): void {
    const ctx = this.ensureContext(false);
    if (!ctx) return;

    const duration = 0.72;
    const bufferSize = Math.floor(ctx.sampleRate * duration);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * 0.6;
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(3200, ctx.currentTime);
    filter.Q.setValueAtTime(1.1, ctx.currentTime);

    const gain = ctx.createGain();
    const now = ctx.currentTime;
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.11, now + 0.08);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    noise.start(now);
    noise.stop(now + duration + 0.05);

    [523.25, 659.25, 783.99, 1046.5].forEach((f, idx) => {
      this.playTone(f, 0.32, 'triangle', 0.12, 0.55 + idx * 0.09);
    });
  }

  playRankUp(): void {
    [659.25, 783.99, 1046.5, 1318.5].forEach((f, idx) => {
      this.playTone(f, 0.28, 'sine', 0.12, idx * 0.065);
    });
  }

  playClick(): void {
    this.playTone(620, 0.06, 'sine', 0.07, 0, 760);
  }
}
