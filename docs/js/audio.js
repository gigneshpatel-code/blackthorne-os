/**
 * BLACKTHORNE OS — Synthesized Tactical Audio Engine (Web Audio API)
 * Off by default for film-set sound-mixer safety; toggleable via Alt+S or topbar button.
 */

class TacticalAudio {
  constructor() {
    this.enabled = false;
    this.ctx = null;
  }

  ensureContext() {
    if (!this.ctx && typeof window !== 'undefined') {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  setEnabled(flag) {
    this.enabled = Boolean(flag);
    if (this.enabled) {
      this.ensureContext();
      this.beep(660, 0.05, 'triangle', 0.05);
    }
    return this.enabled;
  }

  toggle() {
    return this.setEnabled(!this.enabled);
  }

  beep(freq = 540, duration = 0.045, type = 'sine', gainLevel = 0.04, delay = 0) {
    if (!this.enabled) return;
    this.ensureContext();
    if (!this.ctx) return;

    const now = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(gainLevel, now + 0.006);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.01);
  }

  keyClick() {
    this.beep(980 + Math.random() * 180, 0.018, 'square', 0.015);
  }

  hopLock() {
    this.beep(480, 0.055, 'triangle', 0.045, 0);
    this.beep(720, 0.075, 'triangle', 0.045, 0.055);
  }

  cipherTick() {
    this.beep(1150 + Math.random() * 240, 0.016, 'sine', 0.014);
  }

  accessGranted() {
    this.beep(440, 0.09, 'triangle', 0.05, 0);
    this.beep(554.37, 0.09, 'triangle', 0.05, 0.09);
    this.beep(659.25, 0.16, 'triangle', 0.055, 0.18);
  }

  accessDenied() {
    this.beep(185, 0.16, 'sawtooth', 0.06, 0);
    this.beep(140, 0.24, 'sawtooth', 0.06, 0.18);
  }

  flashAlert() {
    this.beep(780, 0.12, 'sawtooth', 0.05, 0);
    this.beep(520, 0.12, 'sawtooth', 0.05, 0.14);
    this.beep(780, 0.14, 'sawtooth', 0.05, 0.28);
  }
}

export const audio = new TacticalAudio();
