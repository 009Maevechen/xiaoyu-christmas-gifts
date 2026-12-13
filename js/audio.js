// Web Audio 圣诞八音盒背景音乐与 Q 弹互动音效合成器

const NOTE_FREQ = {
  C4: 261.63, D4: 293.66, E4: 329.63, F4: 349.23, G4: 392.00, A4: 440.00, B4: 493.88,
  C5: 523.25, D5: 587.33, E5: 659.25, F5: 698.46, G5: 783.99, A5: 880.00, B5: 987.77,
  C6: 1046.50, D6: 1174.66, E6: 1318.51
};

// 《铃儿响叮当》八音盒旋律循环 (音符, 拍数)
const JINGLE_MELODY = [
  ['E5', 1], ['E5', 1], ['E5', 2],
  ['E5', 1], ['E5', 1], ['E5', 2],
  ['E5', 1], ['G5', 1], ['C5', 1.5], ['D5', 0.5], ['E5', 4],
  ['F5', 1], ['F5', 1], ['F5', 1.5], ['F5', 0.5],
  ['F5', 1], ['E5', 1], ['E5', 1], ['E5', 0.5], ['E5', 0.5],
  ['E5', 1], ['D5', 1], ['D5', 1], ['E5', 1], ['D5', 2], ['G5', 2],

  ['E5', 1], ['E5', 1], ['E5', 2],
  ['E5', 1], ['E5', 1], ['E5', 2],
  ['E5', 1], ['G5', 1], ['C5', 1.5], ['D5', 0.5], ['E5', 4],
  ['F5', 1], ['F5', 1], ['F5', 1.5], ['F5', 0.5],
  ['F5', 1], ['E5', 1], ['E5', 1], ['E5', 0.5], ['E5', 0.5],
  ['G5', 1], ['G5', 1], ['F5', 1], ['D5', 1], ['C5', 4]
];

export class SoundManager {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.bgmPlaying = false;
    this.feverMode = false;
    this._noteIdx = 0;
    this._timer = null;
  }

  unlock() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      this.ctx = new AudioCtx();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  toggleMute() {
    this.muted = !this.muted;
    if (this.muted) {
      this.stopBgm();
    } else {
      this.unlock();
      if (this._shouldPlayBgm) this.startBgm();
    }
    return this.muted;
  }

  startBgm() {
    this._shouldPlayBgm = true;
    if (this.muted) return;
    this.unlock();
    if (this.bgmPlaying) return;
    this.bgmPlaying = true;
    this._scheduleNextNote();
  }

  stopBgm() {
    this.bgmPlaying = false;
    if (this._timer) {
      clearTimeout(this._timer);
      this._timer = null;
    }
  }

  _scheduleNextNote() {
    if (!this.bgmPlaying || this.muted) return;
    const [note, beats] = JINGLE_MELODY[this._noteIdx % JINGLE_MELODY.length];
    this._noteIdx++;

    const freq = NOTE_FREQ[note];
    if (freq && this.ctx) {
      this._playBellTone(freq, 0.055, 0.42);
      // 柔和低八度伴奏音
      if (this._noteIdx % 3 === 1) {
        this._playBellTone(freq * 0.5, 0.025, 0.55);
      }
    }

    const beatMs = this.feverMode ? 175 : 225;
    this._timer = setTimeout(() => this._scheduleNextNote(), beats * beatMs);
  }

  _playBellTone(freq, gainVal = 0.08, duration = 0.35, delay = 0) {
    if (this.muted || !this.ctx) return;
    const now = this.ctx.currentTime + delay;

    const osc = this.ctx.createOscillator();
    const overtone = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);

    overtone.type = 'triangle';
    overtone.frequency.setValueAtTime(freq * 2, now);

    const overGain = this.ctx.createGain();
    overGain.gain.setValueAtTime(gainVal * 0.25, now);
    overGain.gain.exponentialRampToValueAtTime(0.0001, now + duration * 0.6);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(gainVal, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    overtone.connect(overGain);
    overGain.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start(now);
    overtone.start(now);
    osc.stop(now + duration + 0.02);
    overtone.stop(now + duration + 0.02);
  }

  playSwitch() {
    if (this.muted || !this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(360, now);
    osc.frequency.exponentialRampToValueAtTime(580, now + 0.08);
    gain.gain.setValueAtTime(0.05, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.1);
  }

  playThrow() {
    if (this.muted || !this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(520, now);
    osc.frequency.exponentialRampToValueAtTime(240, now + 0.14);
    gain.gain.setValueAtTime(0.09, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.16);
  }

  playHit(combo = 1, isGolden = false, isPerfect = false) {
    if (this.muted || !this.ctx) return;
    const semitoneBoost = Math.min(combo - 1, 8);
    const scaleMult = Math.pow(1.05946, semitoneBoost);
    const base = 523.25 * scaleMult;

    this._playBellTone(base, 0.12, 0.28, 0);
    this._playBellTone(base * 1.25, 0.11, 0.32, 0.055);
    if (isPerfect || isGolden) {
      this._playBellTone(base * 1.5, 0.12, 0.42, 0.11);
    }
    if (isGolden) {
      this._playBellTone(base * 2.0, 0.11, 0.5, 0.17);
    }
  }

  playFever() {
    if (this.muted || !this.ctx) return;
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.51];
    notes.forEach((f, idx) => {
      this._playBellTone(f, 0.13, 0.45, idx * 0.055);
    });
  }

  playPickup(type = 'clock') {
    if (this.muted || !this.ctx) return;
    if (type === 'clock') {
      this._playBellTone(783.99, 0.12, 0.25, 0);
      this._playBellTone(1046.5, 0.13, 0.38, 0.07);
    } else {
      this.playFever();
    }
  }

  playCloudHit() {
    if (this.muted || !this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(220, now);
    osc.frequency.linearRampToValueAtTime(125, now + 0.22);
    gain.gain.setValueAtTime(0.07, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.25);
  }

  playFinish() {
    if (this.muted || !this.ctx) return;
    const chord = [523.25, 659.25, 783.99, 1046.5];
    chord.forEach((f, i) => {
      this._playBellTone(f, 0.12, 0.75, i * 0.08);
    });
  }
}
