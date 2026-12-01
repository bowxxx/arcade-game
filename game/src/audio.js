// Synthesized sound effects and a tiny generative music loop for Emberwing.
// Everything is WebAudio oscillators and noise — no audio files, no network.
export class SoundBank {
  constructor() {
    this.context = null;
    this.musicTimer = null;
    this.musicOn = false;
    this.muted = false;
  }

  ensure() {
    if (!this.context) {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return;
      this.context = new AudioContext();
      this.master = this.context.createGain();
      this.master.gain.value = 0.35;
      this.master.connect(this.context.destination);
    }
    if (this.context.state === 'suspended') void this.context.resume();
  }

  tone(frequency, duration, type, volume, slideTo) {
    if (!this.context || this.muted) return;
    const now = this.context.currentTime;
    const osc = this.context.createOscillator();
    const gain = this.context.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(frequency, now);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, now + duration);
    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.connect(gain);
    gain.connect(this.master);
    osc.start(now);
    osc.stop(now + duration);
  }

  playSpark(combo) {
    const base = 620 + Math.min(combo, 5) * 60;
    this.tone(base, 0.12, 'sine', 0.25, base * 1.5);
  }

  playGraze() {
    this.tone(980, 0.08, 'triangle', 0.18, 1400);
  }

  playPulse() {
    this.tone(180, 0.3, 'sawtooth', 0.22, 60);
    this.tone(90, 0.35, 'sine', 0.3, 40);
  }

  playHit() {
    this.tone(220, 0.4, 'square', 0.25, 55);
  }

  playWaveClear() {
    [523, 659, 784, 1047].forEach((frequency, index) => {
      window.setTimeout(() => this.tone(frequency, 0.18, 'triangle', 0.22), index * 90);
    });
  }

  playGameOver() {
    [392, 330, 262, 196].forEach((frequency, index) => {
      window.setTimeout(() => this.tone(frequency, 0.35, 'triangle', 0.22), index * 160);
    });
  }

  // A slow pentatonic music-box loop: a note every beat, pitch chosen from a
  // fixed scale by a small deterministic walk, so it never repeats identically.
  startMusic() {
    if (!this.context || this.musicOn) return;
    this.musicOn = true;
    const scale = [262, 294, 330, 392, 440, 523, 587];
    let degree = 0;
    let step = 0;
    this.musicTimer = window.setInterval(() => {
      if (this.muted || !this.context) return;
      step += 1;
      degree += [0, 1, 2, -1, 1, -2, 0, 2][step % 8] ?? 0;
      degree = Math.max(0, Math.min(scale.length - 1, degree));
      this.tone(scale[degree], 0.5, 'sine', 0.07);
      if (step % 4 === 0) this.tone(scale[Math.max(0, degree - 2)] / 2, 0.9, 'sine', 0.05);
    }, 340);
  }

  stopMusic() {
    this.musicOn = false;
    if (this.musicTimer !== null) window.clearInterval(this.musicTimer);
    this.musicTimer = null;
  }
}
