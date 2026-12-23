// Procedural Vietnamese pentatonic WebAudio sound effects (zero external file dependencies)
const PENTATONIC_HZ = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5]; // C5 D5 E5 G5 A5 C6

export class SoundManager {
  private ctx: AudioContext | null = null;
  private muted: boolean;

  constructor(muted = false) {
    this.muted = muted;
  }

  setMuted(muted: boolean): void {
    this.muted = muted;
  }

  isMuted(): boolean {
    return this.muted;
  }

  private ensureContext(): AudioContext | null {
    if (this.muted) return null;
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

  private playTone(
    freq: number,
    duration: number,
    type: OscillatorType,
    volume: number,
    delay = 0,
    slideTo?: number
  ): void {
    const ctx = this.ensureContext();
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

  /** Warm pan-sizzle sound (filtered white noise) + celebratory chime for the dish-cooking animation */
  playCookingSizzle(): void {
    const ctx = this.ensureContext();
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

    // Rising pentatonic "dish served!" fanfare right after sizzle peaks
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
