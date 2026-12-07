// Tiny WebAudio synth for THE LANTERN KEEPER point-and-click adventure game.
export class Sound {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.enabled = true;
  }

  ensure() {
    if (!this.enabled) return;
    if (!this.ctx) {
      try {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (AudioCtx) {
          this.ctx = new AudioCtx();
          this.master = this.ctx.createGain();
          this.master.gain.value = 0.14;
          this.master.connect(this.ctx.destination);
        }
      } catch (e) {
        this.ctx = null;
        this.master = null;
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      try {
        this.ctx.resume();
      } catch (e) {
        // Ignore resume failure on restricted gestures
      }
    }
  }

  tone(freq, dur, type = 'sine', vol = 1, slideTo = null) {
    this.ensure();
    if (!this.ctx || !this.master) return;
    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      if (slideTo !== null) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(1, slideTo), now + dur);
      }

      const peakVol = Math.max(0, Math.min(1, vol));
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(peakVol, now + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);

      osc.connect(gain);
      gain.connect(this.master);

      osc.start(now);
      osc.stop(now + dur + 0.05);
    } catch (e) {
      // Safely ignore audio generation failures in headless / uninitialized contexts
    }
  }

  click() {
    this.tone(660, 0.05, 'sine', 0.8);
  }

  pickup() {
    this.ensure();
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    this.tone(520, 0.08, 'sine', 0.9);
    setTimeout(() => {
      this.tone(780, 0.12, 'sine', 1.0);
    }, 70);
  }

  talk() {
    this.ensure();
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    this.tone(440, 0.06, 'triangle', 0.6);
    setTimeout(() => {
      this.tone(520, 0.08, 'triangle', 0.7);
    }, 55);
  }

  unlock() {
    this.ensure();
    if (!this.ctx) return;
    this.tone(300, 0.12, 'square', 0.7, 520);
    setTimeout(() => {
      this.tone(780, 0.08, 'square', 0.8);
    }, 110);
  }

  pour() {
    this.tone(180, 0.35, 'sine', 0.8, 120);
  }

  strike() {
    this.ensure();
    if (!this.ctx) return;
    this.tone(1400, 0.06, 'square', 0.4, 900);
    setTimeout(() => {
      this.tone(1800, 0.05, 'square', 0.5);
    }, 50);
  }

  win() {
    this.ensure();
    if (!this.ctx) return;
    const notes = [523, 659, 784, 1046];
    notes.forEach((freq, idx) => {
      setTimeout(() => {
        this.tone(freq, idx === notes.length - 1 ? 0.4 : 0.18, 'sine', 0.9);
      }, idx * 160);
    });
  }

  step() {
    this.tone(200, 0.03, 'sine', 0.25);
  }
}
