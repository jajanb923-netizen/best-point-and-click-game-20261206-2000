// sound.js — a tiny WebAudio music box: a slow conservatory waltz of soft plucked notes,
// plus chimes for pickups and solved puzzles. Starts on the first click (browser rules),
// M mutes it. No audio files, nothing to download.

const WALTZ = [
  [523.25, 0], [659.25, 1], [783.99, 2], [659.25, 3],
  [440.0, 4], [523.25, 5], [659.25, 6], [523.25, 7],
  [349.23, 8], [440.0, 9], [523.25, 10], [440.0, 11],
  [392.0, 12], [493.88, 13], [587.33, 14], [493.88, 15],
];

export class MusicBox {
  constructor() {
    this.context = null;
    this.muted = false;
    this.timer = null;
    this.step = 0;
  }

  /** Create the audio context on a user gesture and start the waltz loop. */
  start() {
    if (this.context) {
      if (this.context.state === 'suspended') this.context.resume();
      return;
    }
    const AudioCtor = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtor) return;
    this.context = new AudioCtor();
    this.master = this.context.createGain();
    this.master.gain.value = 0.16;
    this.master.connect(this.context.destination);
    this.timer = setInterval(() => this.playStep(), 460);
  }

  playStep() {
    if (!this.context || this.muted) return;
    const [freq] = WALTZ[this.step % WALTZ.length];
    this.pluck(freq, 0.5, 1.6);
    if (this.step % 4 === 0) this.pluck(freq / 2, 0.34, 2.6);
    this.step += 1;
  }

  pluck(freq, gain, seconds) {
    const now = this.context.currentTime;
    const osc = this.context.createOscillator();
    const amp = this.context.createGain();
    osc.type = 'sine';
    osc.frequency.value = freq;
    amp.gain.setValueAtTime(gain, now);
    amp.gain.exponentialRampToValueAtTime(0.0001, now + seconds);
    osc.connect(amp).connect(this.master);
    osc.start(now);
    osc.stop(now + seconds);
  }

  /** A bright two-note chime when something is picked up or solved. */
  chime(big = false) {
    if (!this.context || this.muted) return;
    const notes = big ? [659.25, 783.99, 1046.5, 1318.5] : [783.99, 1046.5];
    notes.forEach((freq, i) => setTimeout(() => this.pluck(freq, 0.55, 1.8), i * 110));
  }

  /** A low wooden thunk for a locked door or a wrong dial. */
  thunk() {
    if (!this.context || this.muted) return;
    this.pluck(130.81, 0.7, 0.5);
  }

  toggleMute() {
    this.muted = !this.muted;
    return this.muted;
  }
}
