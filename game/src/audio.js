// Synthesised sound for EMBERFALL — no audio files, no network.
// Every effect is a short WebAudio oscillator blip built at run time.
// The bank stays silent until the player first interacts, so browsers
// that block audio before a gesture simply hear nothing.

export class SoundBank {
  constructor() {
    this.context = null;
    this.muted = false;
  }

  unlock() {
    if (this.context) {
      if (this.context.state === 'suspended') this.context.resume();
      return;
    }
    try {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return;
      this.context = new AudioContext();
    } catch {
      this.context = null;
    }
  }

  toggleMute() {
    this.muted = !this.muted;
    return this.muted;
  }

  blip(startFreq, endFreq, durationMs, wave, volume) {
    if (!this.context || this.muted) return;
    try {
      const now = this.context.currentTime;
      const osc = this.context.createOscillator();
      const gain = this.context.createGain();
      osc.type = wave;
      osc.frequency.setValueAtTime(startFreq, now);
      osc.frequency.exponentialRampToValueAtTime(Math.max(1, endFreq), now + durationMs / 1000);
      gain.gain.setValueAtTime(volume, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + durationMs / 1000);
      osc.connect(gain);
      gain.connect(this.context.destination);
      osc.start(now);
      osc.stop(now + durationMs / 1000 + 0.02);
    } catch {
      // Audio is decoration; a failure here must never stop the game.
    }
  }

  shoot() {
    this.blip(880, 320, 90, 'square', 0.05);
  }

  hitEnemy() {
    this.blip(520, 90, 140, 'sawtooth', 0.08);
  }

  catchEmber() {
    this.blip(660, 1320, 160, 'sine', 0.09);
  }

  loseLife() {
    this.blip(220, 40, 420, 'sawtooth', 0.12);
  }

  waveClear() {
    this.blip(523, 523, 120, 'triangle', 0.09);
    setTimeout(() => this.blip(659, 659, 120, 'triangle', 0.09), 120);
    setTimeout(() => this.blip(784, 784, 220, 'triangle', 0.09), 240);
  }

  gameOver() {
    this.blip(392, 392, 200, 'triangle', 0.1);
    setTimeout(() => this.blip(311, 311, 200, 'triangle', 0.1), 200);
    setTimeout(() => this.blip(233, 110, 420, 'triangle', 0.1), 400);
  }
}
