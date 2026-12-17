export type CelebrationVoiceKind =
  | 'good'
  | 'great'
  | 'unbelievable'
  | 'unbelievable_hype';

export type SpanishPhraseKey =
  | 'wow_hombre'
  | 'wow_mujer'
  | 'perfecto_hombre'
  | 'perfecto_mujer'
  | 'increible_hombre'
  | 'increible_mujer'
  | 'que_bien_hombre'
  | 'que_bien_mujer'
  | 'excelente_hombre'
  | 'excelente_mujer'
  | 'grandioso_hombre'
  | 'grandioso_mujer'
  | 'eres_dios_hombre'
  | 'eres_dios_mujer'
  | 'maravillosa_jugada_hombre'
  | 'maravillosa_jugada_mujer'
  | 'mente_maestra_hombre'
  | 'mente_maestra_mujer';

// Cycle order for "Probar voz" alternates Hombre & Mujer across the celebratory phrases
const TEST_VOICE_ROTATION: SpanishPhraseKey[] = [
  'wow_hombre',
  'mente_maestra_mujer',
  'perfecto_hombre',
  'eres_dios_mujer',
  'wow_mujer',
  'mente_maestra_hombre',
  'perfecto_mujer',
  'eres_dios_hombre',
];

const ALL_PHRASE_KEYS: SpanishPhraseKey[] = [
  'wow_hombre',
  'wow_mujer',
  'perfecto_hombre',
  'perfecto_mujer',
  'increible_hombre',
  'increible_mujer',
  'que_bien_hombre',
  'que_bien_mujer',
  'excelente_hombre',
  'excelente_mujer',
  'grandioso_hombre',
  'grandioso_mujer',
  'eres_dios_hombre',
  'eres_dios_mujer',
  'maravillosa_jugada_hombre',
  'maravillosa_jugada_mujer',
  'mente_maestra_hombre',
  'mente_maestra_mujer',
];

export const SPANISH_PHRASE_LABELS: Record<SpanishPhraseKey, string> = {
  wow_hombre: 'Hombre · ¡Wow!',
  wow_mujer: 'Mujer · ¡Wow!',
  perfecto_hombre: 'Hombre · ¡Perfecto!',
  perfecto_mujer: 'Mujer · ¡Perfecto!',
  increible_hombre: 'Hombre · ¡Increíble!',
  increible_mujer: 'Mujer · ¡Increíble!',
  que_bien_hombre: 'Hombre · ¡Qué bien!',
  que_bien_mujer: 'Mujer · ¡Qué bien!',
  excelente_hombre: 'Hombre · ¡Excelente!',
  excelente_mujer: 'Mujer · ¡Excelente!',
  grandioso_hombre: 'Hombre · ¡Grandioso!',
  grandioso_mujer: 'Mujer · ¡Grandioso!',
  eres_dios_hombre: 'Hombre · ¡Ya eres un dios!',
  eres_dios_mujer: 'Mujer · ¡Ya eres un dios!',
  maravillosa_jugada_hombre: 'Hombre · ¡Maravillosa jugada!',
  maravillosa_jugada_mujer: 'Mujer · ¡Maravillosa jugada!',
  mente_maestra_hombre: 'Hombre · ¡Eres una mente maestra!',
  mente_maestra_mujer: 'Mujer · ¡Eres una mente maestra!',
};

class SoundEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private reverbNode: ConvolverNode | null = null;
  private reverbGain: GainNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private spanishBuffers: Partial<Record<SpanishPhraseKey, AudioBuffer>> = {};
  private spanishInFlight: Partial<Record<SpanishPhraseKey, Promise<AudioBuffer | null>>> = {};
  private spanishLoadingStarted = false;
  private enabled = true;
  private unlocked = false;
  private lastVoiceAt = 0;
  private testPhraseIndex = 0;

  constructor() {
    if (typeof window !== 'undefined') {
      if ('speechSynthesis' in window) {
        try {
          window.speechSynthesis.cancel();
        } catch {
          // Ignore
        }
      }

      const unlockHandler = () => {
        this.unlock();
      };
      window.addEventListener('pointerdown', unlockHandler, { passive: true, once: true });
      window.addEventListener('touchstart', unlockHandler, { passive: true, once: true });
      window.addEventListener('keydown', unlockHandler, { passive: true, once: true });
    }
  }

  private preloadVoices(ctx: AudioContext) {
    if (!this.spanishLoadingStarted) {
      this.spanishLoadingStarted = true;
      ALL_PHRASE_KEYS.forEach((key) => {
        void this.fetchSpanishBuffer(key, ctx);
      });
    }
  }

  private async fetchSpanishBuffer(
    key: SpanishPhraseKey,
    ctx: AudioContext
  ): Promise<AudioBuffer | null> {
    const cached = this.spanishBuffers[key];
    if (cached) return cached;

    const existing = this.spanishInFlight[key];
    if (existing) return existing;

    const promise = (async () => {
      try {
        // Load pre-generated static Spanish studio MP3 directly (no API quota failures)
        const staticRes = await fetch(`/assets/sfx/phrases/${key}.mp3`);
        if (staticRes.ok) {
          const arr = await staticRes.arrayBuffer();
          const decoded = await ctx.decodeAudioData(arr);
          this.spanishBuffers[key] = decoded;
          return decoded;
        }
      } catch {
        // Fall through to live server TTS if static asset failed
      }

      if (typeof navigator !== 'undefined' && !navigator.onLine) {
        delete this.spanishInFlight[key];
        return null;
      }

      try {
        const res = await fetch('/api/tts-phrase', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ key }),
        });
        if (!res.ok) return null;
        const arr = await res.arrayBuffer();
        const decoded = await ctx.decodeAudioData(arr);
        this.spanishBuffers[key] = decoded;
        return decoded;
      } catch {
        return null;
      } finally {
        delete this.spanishInFlight[key];
      }
    })();

    this.spanishInFlight[key] = promise;
    return promise;
  }

  unlock() {
    if (typeof window === 'undefined') return;
    const ctx = this.ensureContext();
    if (ctx) {
      if (ctx.state === 'suspended') {
        ctx.resume().catch(() => {});
      }
      this.preloadVoices(ctx);
      if (!this.unlocked) {
        try {
          const buf = ctx.createBuffer(1, 1, ctx.sampleRate);
          const src = ctx.createBufferSource();
          src.buffer = buf;
          src.connect(ctx.destination);
          src.start(0);
          this.unlocked = true;
        } catch {
          // Ignore if still blocked
        }
      }
    }
  }

  setEnabled(value: boolean) {
    this.enabled = value;
  }

  isVoiceSupported(): boolean {
    return typeof window !== 'undefined';
  }

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();

      const compressor = this.ctx.createDynamicsCompressor();
      compressor.threshold.value = -12;
      compressor.knee.value = 16;
      compressor.ratio.value = 5;
      compressor.attack.value = 0.002;
      compressor.release.value = 0.14;

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0.95;
      this.masterGain.connect(compressor);
      compressor.connect(this.ctx.destination);

      const rate = this.ctx.sampleRate;
      const length = Math.floor(rate * 0.48);
      const impulse = this.ctx.createBuffer(2, length, rate);
      for (let ch = 0; ch < 2; ch++) {
        const data = impulse.getChannelData(ch);
        for (let i = 0; i < length; i++) {
          const decay = Math.pow(1 - i / length, 3.0);
          data[i] = (Math.random() * 2 - 1) * decay;
        }
      }
      this.reverbNode = this.ctx.createConvolver();
      this.reverbNode.buffer = impulse;
      this.reverbGain = this.ctx.createGain();
      this.reverbGain.gain.value = 0.18;
      this.reverbNode.connect(this.reverbGain);
      this.reverbGain.connect(this.masterGain);
    }
    return this.ctx;
  }

  private getCtx(): AudioContext | null {
    if (!this.enabled) return null;
    const ctx = this.ensureContext();
    if (!ctx) return null;
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    this.preloadVoices(ctx);
    return ctx;
  }

  private connectOutput(node: AudioNode, useReverb = true) {
    if (!this.masterGain) return;
    node.connect(this.masterGain);
    if (useReverb && this.reverbNode) {
      node.connect(this.reverbNode);
    }
  }

  private getNoiseBuffer(ctx: AudioContext): AudioBuffer {
    if (this.noiseBuffer) return this.noiseBuffer;
    const bufferSize = Math.floor(ctx.sampleRate * 0.45);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    this.noiseBuffer = buffer;
    return buffer;
  }

  private playMarimbaNote(
    ctx: AudioContext,
    freq: number,
    startTime: number,
    duration = 0.34,
    volume = 0.18,
    useReverb = true
  ) {
    const body = ctx.createOscillator();
    const bodyGain = ctx.createGain();
    body.type = 'sine';
    body.frequency.setValueAtTime(freq, startTime);

    bodyGain.gain.setValueAtTime(0.0001, startTime);
    bodyGain.gain.linearRampToValueAtTime(volume, startTime + 0.004);
    bodyGain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    body.connect(bodyGain);
    this.connectOutput(bodyGain, useReverb);
    body.start(startTime);
    body.stop(startTime + duration + 0.02);

    const overtone = ctx.createOscillator();
    const overtoneGain = ctx.createGain();
    overtone.type = 'triangle';
    overtone.frequency.setValueAtTime(freq * 3.0, startTime);

    overtoneGain.gain.setValueAtTime(volume * 0.32, startTime);
    overtoneGain.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.055);

    overtone.connect(overtoneGain);
    this.connectOutput(overtoneGain, false);
    overtone.start(startTime);
    overtone.stop(startTime + 0.065);
  }

  playClick() {
    const ctx = this.getCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(620, now);
    osc.frequency.exponentialRampToValueAtTime(980, now + 0.036);
    gain.gain.setValueAtTime(0.11, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.048);
    osc.connect(gain);
    this.connectOutput(gain, false);
    osc.start(now);
    osc.stop(now + 0.055);
  }

  playHoverSnap(willClear = false) {
    const ctx = this.getCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    if (willClear) {
      this.playMarimbaNote(ctx, 1318.51, now, 0.11, 0.05, true);
      return;
    }
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(340, now);
    osc.frequency.exponentialRampToValueAtTime(280, now + 0.015);
    gain.gain.setValueAtTime(0.02, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.018);
    osc.connect(gain);
    this.connectOutput(gain, false);
    osc.start(now);
    osc.stop(now + 0.022);
  }

  playPickup() {
    const ctx = this.getCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(290, now);
    osc.frequency.exponentialRampToValueAtTime(620, now + 0.048);
    gain.gain.setValueAtTime(0.13, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.058);
    osc.connect(gain);
    this.connectOutput(gain, false);
    osc.start(now);
    osc.stop(now + 0.065);
  }

  playPlace() {
    const ctx = this.getCtx();
    if (!ctx) return;
    const now = ctx.currentTime;

    const body = ctx.createOscillator();
    const bodyGain = ctx.createGain();
    body.type = 'sine';
    body.frequency.setValueAtTime(260, now);
    body.frequency.exponentialRampToValueAtTime(118, now + 0.07);
    bodyGain.gain.setValueAtTime(0.34, now);
    bodyGain.gain.exponentialRampToValueAtTime(0.001, now + 0.088);
    body.connect(bodyGain);
    this.connectOutput(bodyGain, false);
    body.start(now);
    body.stop(now + 0.095);

    const click = ctx.createOscillator();
    const clickGain = ctx.createGain();
    click.type = 'triangle';
    click.frequency.setValueAtTime(680, now);
    click.frequency.exponentialRampToValueAtTime(290, now + 0.026);
    clickGain.gain.setValueAtTime(0.14, now);
    clickGain.gain.exponentialRampToValueAtTime(0.001, now + 0.032);
    click.connect(clickGain);
    this.connectOutput(clickGain, true);
    click.start(now);
    click.stop(now + 0.038);
  }

  playInvalid() {
    const ctx = this.getCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(160, now);
    osc.frequency.exponentialRampToValueAtTime(82, now + 0.11);
    gain.gain.setValueAtTime(0.14, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
    osc.connect(gain);
    this.connectOutput(gain, false);
    osc.start(now);
    osc.stop(now + 0.13);
  }

  playClear(linesCleared: number, combo: number) {
    const ctx = this.getCtx();
    if (!ctx) return;
    const now = ctx.currentTime;

    const boom = ctx.createOscillator();
    const boomGain = ctx.createGain();
    boom.type = 'sine';
    boom.frequency.setValueAtTime(linesCleared >= 2 ? 170 : 140, now);
    boom.frequency.exponentialRampToValueAtTime(44, now + 0.2);
    boomGain.gain.setValueAtTime(linesCleared >= 2 ? 0.36 : 0.24, now);
    boomGain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
    boom.connect(boomGain);
    this.connectOutput(boomGain, false);
    boom.start(now);
    boom.stop(now + 0.23);

    const noise = ctx.createBufferSource();
    noise.buffer = this.getNoiseBuffer(ctx);
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1400, now);
    filter.frequency.exponentialRampToValueAtTime(5200, now + 0.2);
    filter.Q.value = 1.4;
    const noiseGain = ctx.createGain();
    noiseGain.gain.setValueAtTime(linesCleared >= 2 ? 0.24 : 0.14, now);
    noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
    noise.connect(filter);
    filter.connect(noiseGain);
    this.connectOutput(noiseGain, true);
    noise.start(now);
    noise.stop(now + 0.26);

    const MAJOR_SCALE_SEMITONES = [0, 2, 4, 5, 7, 9, 11, 12, 14, 16];
    const stepIdx = Math.min(MAJOR_SCALE_SEMITONES.length - 1, Math.max(0, combo - 1));
    const rootFreq = 523.25 * Math.pow(2, MAJOR_SCALE_SEMITONES[stepIdx] / 12);

    const ratios =
      linesCleared >= 3
        ? [1, 1.25, 1.5, 2, 2.5, 3]
        : linesCleared === 2
        ? [1, 1.25, 1.5, 2, 2.5]
        : [1, 1.25, 1.5, 2];

    ratios.forEach((r, idx) => {
      this.playMarimbaNote(ctx, rootFreq * r, now + idx * 0.038, 0.36, 0.19, true);
    });

    if (combo >= 2 || linesCleared >= 2) {
      const chordTime = now + 0.12;
      const chordFreqs = [rootFreq * 1.5, rootFreq * 2, rootFreq * 2.5];
      chordFreqs.forEach((f, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(f, chordTime + i * 0.025);
        gain.gain.setValueAtTime(0.085, chordTime + i * 0.025);
        gain.gain.exponentialRampToValueAtTime(0.0001, chordTime + i * 0.025 + 0.32);
        osc.connect(gain);
        this.connectOutput(gain, true);
        osc.start(chordTime + i * 0.025);
        osc.stop(chordTime + i * 0.025 + 0.34);
      });
    }
  }

  playAllClear() {
    const ctx = this.getCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const notes = [523.25, 659.25, 783.99, 987.77, 1046.5, 1318.51, 1567.98, 2093.0];
    notes.forEach((freq, idx) => {
      this.playMarimbaNote(ctx, freq, now + idx * 0.042, 0.6, 0.18, true);
    });
  }

  playMascotFanfare() {
    const ctx = this.getCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const notes = [659.25, 783.99, 1046.5, 1318.51];
    notes.forEach((freq, i) => {
      this.playMarimbaNote(ctx, freq, now + i * 0.055, 0.3, 0.2, true);
    });
  }

  playGemCollect() {
    const ctx = this.getCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    [1318.51, 1567.98, 2093.0].forEach((freq, i) => {
      this.playMarimbaNote(ctx, freq, now + i * 0.042, 0.28, 0.14, true);
    });
  }

  playSkinShift() {
    const ctx = this.getCtx();
    if (!ctx) return;
    const now = ctx.currentTime;

    const noise = ctx.createBufferSource();
    noise.buffer = this.getNoiseBuffer(ctx);
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(750, now);
    filter.frequency.exponentialRampToValueAtTime(4200, now + 0.22);
    filter.Q.value = 2.0;
    const nGain = ctx.createGain();
    nGain.gain.setValueAtTime(0.09, now);
    nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
    noise.connect(filter);
    filter.connect(nGain);
    this.connectOutput(nGain, true);
    noise.start(now);
    noise.stop(now + 0.26);

    [1046.5, 1318.51, 1567.98, 2093.0].forEach((freq, i) => {
      this.playMarimbaNote(ctx, freq, now + 0.025 + i * 0.036, 0.28, 0.1, true);
    });
  }

  playWin() {
    const ctx = this.getCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const fanfare = [523.25, 659.25, 783.99, 1046.5, 1318.51, 1567.98];
    fanfare.forEach((freq, i) => {
      this.playMarimbaNote(ctx, freq, now + i * 0.072, 0.45, 0.18, true);
    });
  }

  // Plays ONLY authentic pre-synthesized Spanish man & woman studio voices ("¡Wow!", "¡Perfecto!", etc.)
  playSpanishPhrase(
    key: SpanishPhraseKey,
    delayMs = 95,
    _fallbackKind: CelebrationVoiceKind = 'great',
    force = false
  ): string {
    const label = SPANISH_PHRASE_LABELS[key];
    if (!this.enabled) return label;

    const now = Date.now();
    if (!force && now - this.lastVoiceAt < 750) return label;
    this.lastVoiceAt = now;

    const ctx = this.getCtx();
    const triggerPlay = async () => {
      if (!this.enabled) return;
      if (ctx) {
        if (ctx.state === 'suspended') {
          await ctx.resume().catch(() => {});
        }
        const buf = this.spanishBuffers[key] || (await this.fetchSpanishBuffer(key, ctx));
        if (buf && this.enabled) {
          try {
            const src = ctx.createBufferSource();
            src.buffer = buf;
            const gain = ctx.createGain();
            gain.gain.value = 1.05;
            src.connect(gain);
            this.connectOutput(gain, false);
            src.start(ctx.currentTime);
            return;
          } catch {
            // Fall through to HTMLAudioElement
          }
        }
      }

      try {
        const audio = new Audio(`/assets/sfx/phrases/${key}.mp3`);
        audio.volume = 0.92;
        await audio.play();
      } catch {
        // Ignore if playback blocked
      }
    };

    if (delayMs > 0) {
      window.setTimeout(() => {
        void triggerPlay();
      }, delayMs);
    } else {
      void triggerPlay();
    }

    return label;
  }

  testVoice(): string {
    this.unlock();
    if (!this.enabled) {
      this.setEnabled(true);
    }
    this.playClear(3, 3);
    const key = TEST_VOICE_ROTATION[this.testPhraseIndex % TEST_VOICE_ROTATION.length];
    this.testPhraseIndex += 1;
    return this.playSpanishPhrase(key, 140, 'unbelievable_hype', true);
  }

  playGameOver() {
    const ctx = this.getCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const notes = [440, 392.0, 349.23, 311.13, 261.63];
    notes.forEach((freq, i) => {
      this.playMarimbaNote(ctx, freq, now + i * 0.095, 0.36, 0.16, true);
    });
  }
}

export const soundEngine = new SoundEngine();
