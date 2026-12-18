// Fully procedural cinematic ambient soundtrack (Web Audio API) - no audio files needed.
export class SpaceAudio {
  constructor() { this.ctx = null; this.enabled = false; this.vol = 0.6; }

  async start() {
    if (!this.ctx) this._build();
    await this.ctx.resume();
    this.enabled = true;
    this.master.gain.cancelScheduledValues(this.ctx.currentTime);
    this.master.gain.linearRampToValueAtTime(this.vol, this.ctx.currentTime + 3);
  }

  stop() {
    if (!this.ctx) return;
    this.enabled = false;
    const t = this.ctx.currentTime;
    this.master.gain.cancelScheduledValues(t);
    this.master.gain.linearRampToValueAtTime(0, t + 0.8);
  }

  setVolume(v) {
    this.vol = v;
    if (this.ctx && this.enabled) this.master.gain.linearRampToValueAtTime(v, this.ctx.currentTime + 0.1);
  }

  _impulse(seconds, decay) {
    const rate = this.ctx.sampleRate, len = rate * seconds;
    const buf = this.ctx.createBuffer(2, len, rate);
    for (let c = 0; c < 2; c++) {
      const d = buf.getChannelData(c);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, decay);
    }
    return buf;
  }

  _build() {
    const ctx = this.ctx = new (window.AudioContext || window.webkitAudioContext)();
    this.master = ctx.createGain(); this.master.gain.value = 0;
    const comp = ctx.createDynamicsCompressor();
    this.master.connect(comp); comp.connect(ctx.destination);

    // long hall reverb shared by everything
    this.reverb = ctx.createConvolver(); this.reverb.buffer = this._impulse(6, 2.5);
    const wet = ctx.createGain(); wet.gain.value = 0.7;
    this.reverb.connect(wet); wet.connect(this.master);
    this.dry = ctx.createGain(); this.dry.gain.value = 0.5; this.dry.connect(this.master);
    this.bus = ctx.createGain(); this.bus.connect(this.reverb); this.bus.connect(this.dry);

    this._drone();
    this._rumble();
    this._chordLoop();
    this._sparkleLoop();
  }

  // Deep evolving drone: detuned saws through a slowly sweeping low-pass filter
  _drone() {
    const ctx = this.ctx;
    const filt = ctx.createBiquadFilter(); filt.type = 'lowpass'; filt.frequency.value = 280; filt.Q.value = 4;
    const lfo = ctx.createOscillator(); lfo.frequency.value = 0.045;
    const lg = ctx.createGain(); lg.gain.value = 170; lfo.connect(lg); lg.connect(filt.frequency); lfo.start();
    const g = ctx.createGain(); g.gain.value = 0.16; filt.connect(g); g.connect(this.bus);
    [55, 55.25, 82.41, 110.1, 27.5].forEach((f) => {
      const o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.value = f; o.connect(filt); o.start();
    });
  }

  // Distant "solar wind": filtered noise breathing in and out
  _rumble() {
    const ctx = this.ctx, len = ctx.sampleRate * 4;
    const buf = ctx.createBuffer(1, len, ctx.sampleRate), d = buf.getChannelData(0);
    let last = 0;
    for (let i = 0; i < len; i++) { last = (last + 0.02 * (Math.random() * 2 - 1)) / 1.02; d[i] = last * 3.5; }
    const src = ctx.createBufferSource(); src.buffer = buf; src.loop = true;
    const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 400; f.Q.value = 0.6;
    const lfo = ctx.createOscillator(); lfo.frequency.value = 0.07;
    const lg = ctx.createGain(); lg.gain.value = 250; lfo.connect(lg); lg.connect(f.frequency); lfo.start();
    const g = ctx.createGain(); g.gain.value = 0.5; src.connect(f); f.connect(g); g.connect(this.bus); src.start();
  }

  // Slow cinematic pad progression (Am - F - C - G), soft sine/triangle voices
  _chordLoop() {
    const ctx = this.ctx;
    const chords = [[57, 60, 64, 67], [53, 57, 60, 64], [48, 55, 60, 64], [55, 59, 62, 66]];
    const hz = (m) => 440 * Math.pow(2, (m - 69) / 12);
    let i = 0;
    const play = () => {
      if (!this.enabled) { setTimeout(play, 1000); return; }
      const t = ctx.currentTime, dur = 10;
      chords[i++ % chords.length].forEach((m, k) => {
        [0, 6].forEach((det) => {
          const o = ctx.createOscillator(); o.type = k % 2 ? 'triangle' : 'sine';
          o.frequency.value = hz(m); o.detune.value = det - 3;
          const g = ctx.createGain();
          g.gain.setValueAtTime(0, t);
          g.gain.linearRampToValueAtTime(0.05, t + 3.5);
          g.gain.linearRampToValueAtTime(0, t + dur + 2);
          o.connect(g); g.connect(this.bus); o.start(t); o.stop(t + dur + 2.2);
        });
      });
      setTimeout(play, dur * 1000 - 1500);
    };
    play();
  }

  // Occasional soft bell/glass notes from a pentatonic scale
  _sparkleLoop() {
    const ctx = this.ctx;
    const scale = [69, 72, 74, 76, 79, 81, 84];
    const hz = (m) => 440 * Math.pow(2, (m - 69) / 12);
    const tick = () => {
      if (this.enabled) this.note(hz(scale[Math.random() * scale.length | 0]), 0.045, 5);
      setTimeout(tick, 2500 + Math.random() * 5500);
    };
    setTimeout(tick, 4000);
  }

  note(freq, vol = 0.05, dur = 4) {
    const ctx = this.ctx, t = ctx.currentTime;
    [1, 2.01, 3.99].forEach((m, k) => {
      const o = ctx.createOscillator(); o.type = 'sine'; o.frequency.value = freq * m;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(vol / (k + 1), t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur / (k + 1));
      o.connect(g); g.connect(this.bus); o.start(t); o.stop(t + dur + 0.1);
    });
  }

  // UI sound when focusing a body: soft rising sweep + chime
  whoosh() {
    if (!this.enabled) return;
    const ctx = this.ctx, t = ctx.currentTime;
    const o = ctx.createOscillator(); o.type = 'sine';
    o.frequency.setValueAtTime(120, t); o.frequency.exponentialRampToValueAtTime(520, t + 0.9);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.09, t + 0.3); g.gain.linearRampToValueAtTime(0, t + 1.1);
    o.connect(g); g.connect(this.bus); o.start(t); o.stop(t + 1.2);
    this.note(659.25, 0.05, 3);
  }
}
