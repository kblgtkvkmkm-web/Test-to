// Synthesized macOS-inspired Web Audio API sound engine (original tones, zero copyrighted assets)
// Safely respects browser autoplay policies by unlocking AudioContext on first user gesture.

class MacSoundEngine {
  constructor() {
    this.ctx = null;
    this.unlocked = false;
    this.prefs = {
      enabled: true,
      muted: false,
      masterVolume: 0.65,
      categories: {
        system: true,
        windows: true,
        alerts: true,
        ui: true,
      },
    };
    this._bindUnlock();
  }

  _bindUnlock() {
    if (typeof window === "undefined") return;
    const unlock = () => {
      this._ensureContext();
      if (this.ctx && this.ctx.state === "suspended") {
        this.ctx.resume().catch(() => {});
      }
      this.unlocked = true;
    };
    window.addEventListener("pointerdown", unlock, { passive: true, once: false });
    window.addEventListener("keydown", unlock, { passive: true, once: false });
  }

  _ensureContext() {
    if (typeof window === "undefined") return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  updatePrefs(nextPrefs) {
    if (!nextPrefs) return;
    this.prefs = {
      ...this.prefs,
      ...nextPrefs,
      categories: {
        ...this.prefs.categories,
        ...(nextPrefs.categories || {}),
      },
    };
  }

  _canPlay(category = "ui") {
    if (!this.prefs.enabled || this.prefs.muted || this.prefs.masterVolume <= 0.01) {
      return false;
    }
    if (category && this.prefs.categories && this.prefs.categories[category] === false) {
      return false;
    }
    const ctx = this._ensureContext();
    return Boolean(ctx && ctx.state === "running");
  }

  _gain(level = 0.2) {
    return Math.max(0.0005, Math.min(1, level * this.prefs.masterVolume));
  }

  _tone({
    freq = 440,
    endFreq = null,
    duration = 0.12,
    type = "sine",
    gain = 0.14,
    delay = 0,
    attack = 0.012,
  }) {
    const ctx = this.ctx;
    if (!ctx) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const amp = ctx.createGain();

    filter.type = "lowpass";
    filter.frequency.setValueAtTime(Math.min(9000, Math.max(1200, freq * 5)), now);

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
    }

    const safeAttack = Math.min(attack, duration * 0.35);
    amp.gain.setValueAtTime(0.0001, now);
    amp.gain.linearRampToValueAtTime(this._gain(gain), now + safeAttack);
    amp.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(filter);
    filter.connect(amp);
    amp.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + duration + 0.025);
  }

  playStartup() {
    if (!this._canPlay("system")) return;
    // Warm layered F-major ninth resonance
    [174.61, 261.63, 349.23, 440.0, 523.25, 659.25].forEach((freq, idx) => {
      this._tone({
        freq,
        duration: 1.15 - idx * 0.07,
        type: idx < 2 ? "triangle" : "sine",
        gain: idx === 0 ? 0.095 : 0.068,
        delay: idx * 0.018,
        attack: 0.028,
      });
    });
  }

  playLock() {
    if (!this._canPlay("system")) return;
    this._tone({ freq: 587.33, endFreq: 392.0, duration: 0.09, type: "sine", gain: 0.11, attack: 0.006 });
    this._tone({ freq: 392.0, endFreq: 246.94, duration: 0.11, type: "triangle", gain: 0.08, delay: 0.045 });
  }

  playUnlock() {
    if (!this._canPlay("system")) return;
    this._tone({ freq: 440, endFreq: 554.37, duration: 0.13, type: "sine", gain: 0.11, attack: 0.01 });
    this._tone({ freq: 587.33, endFreq: 880, duration: 0.2, type: "sine", gain: 0.095, delay: 0.055, attack: 0.012 });
    this._tone({ freq: 1174.66, duration: 0.22, type: "sine", gain: 0.045, delay: 0.09, attack: 0.015 });
  }

  playAppOpen() {
    if (!this._canPlay("windows")) return;
    this._tone({ freq: 380, endFreq: 570, duration: 0.095, type: "sine", gain: 0.075, attack: 0.008 });
    this._tone({ freq: 760, duration: 0.11, type: "sine", gain: 0.035, delay: 0.025 });
  }

  playAppClose() {
    if (!this._canPlay("windows")) return;
    this._tone({ freq: 430, endFreq: 260, duration: 0.085, type: "sine", gain: 0.07, attack: 0.006 });
  }

  playMinimize() {
    if (!this._canPlay("windows")) return;
    this._tone({ freq: 540, endFreq: 230, duration: 0.15, type: "sine", gain: 0.075, attack: 0.008 });
  }

  playNotification() {
    if (!this._canPlay("alerts")) return;
    this._tone({ freq: 659.25, duration: 0.16, type: "sine", gain: 0.11, delay: 0, attack: 0.008 });
    this._tone({ freq: 987.77, duration: 0.24, type: "sine", gain: 0.095, delay: 0.075, attack: 0.01 });
    this._tone({ freq: 1318.5, duration: 0.22, type: "sine", gain: 0.04, delay: 0.11, attack: 0.01 });
  }

  playClick() {
    if (!this._canPlay("ui")) return;
    this._tone({ freq: 680, endFreq: 460, duration: 0.028, type: "sine", gain: 0.05, attack: 0.003 });
  }

  playTrash() {
    if (!this._canPlay("ui")) return;
    const ctx = this.ctx;
    if (!ctx) return;
    const bufferSize = Math.floor(ctx.sampleRate * 0.15);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      const env = Math.pow(1 - i / bufferSize, 1.85);
      data[i] = (Math.random() * 2 - 1) * env * 0.32;
    }
    const source = ctx.createBufferSource();
    source.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.value = 1750;
    filter.Q.value = 1.3;

    const amp = ctx.createGain();
    amp.gain.value = this._gain(0.24);

    source.connect(filter);
    filter.connect(amp);
    amp.connect(ctx.destination);
    source.start();
  }

  playError() {
    if (!this._canPlay("alerts")) return;
    this._tone({ freq: 210, endFreq: 155, duration: 0.14, type: "triangle", gain: 0.13, attack: 0.006 });
    this._tone({ freq: 165, endFreq: 125, duration: 0.15, type: "sine", gain: 0.1, delay: 0.055 });
  }

  playVolumePop() {
    if (!this._canPlay("ui")) return;
    this._tone({ freq: 520, endFreq: 560, duration: 0.05, type: "sine", gain: 0.09, attack: 0.005 });
  }

  playAlarm() {
    if (!this._canPlay("alerts")) return;
    [0, 0.22, 0.44].forEach((delay) => {
      this._tone({ freq: 880, duration: 0.14, type: "sine", gain: 0.14, delay });
      this._tone({ freq: 1174.66, duration: 0.14, type: "sine", gain: 0.11, delay: delay + 0.08 });
    });
  }
}

export const soundEngine = new MacSoundEngine();
