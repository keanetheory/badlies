// ---------- 08a-sfx: tiny synthesised sound effects for the gags. WebAudio only, no files. ----------
const SFX = {
  on: true, ctx: null, out: null,
  ac() {
    if (!this.on) return null;
    try {
      if (!this.ctx) { const C = window.AudioContext || window.webkitAudioContext; if (!C) return null; this.ctx = new C(); this.out = this.ctx.createGain(); this.out.gain.value = .5; this.out.connect(this.ctx.destination); }
      if (this.ctx.state === 'suspended') this.ctx.resume();
      return this.ctx;
    } catch (e) { return null; }
  },
  // A pitched blip that glides from f0 to f1.
  tone(f0, f1, dur, type = 'sine', vol = .2, at = 0) {
    const a = this.ac(); if (!a) return; const t0 = a.currentTime + at, o = a.createOscillator(), g = a.createGain();
    o.type = type; o.frequency.setValueAtTime(f0, t0); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t0 + dur);
    g.gain.setValueAtTime(.0001, t0); g.gain.linearRampToValueAtTime(vol, t0 + .012); g.gain.exponentialRampToValueAtTime(.0001, t0 + dur);
    o.connect(g); g.connect(this.out); o.start(t0); o.stop(t0 + dur + .02);
  },
  // A burst of filtered noise whose centre frequency glides from f0 to f1.
  noise(dur, f0, f1, vol = .2, at = 0, kind = 'bandpass', q = 1) {
    const a = this.ac(); if (!a) return; const t0 = a.currentTime + at, n = Math.floor(a.sampleRate * dur), buf = a.createBuffer(1, n, a.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    const s = a.createBufferSource(), fl = a.createBiquadFilter(), g = a.createGain(); s.buffer = buf; fl.type = kind; fl.Q.value = q;
    fl.frequency.setValueAtTime(f0, t0); fl.frequency.exponentialRampToValueAtTime(Math.max(30, f1), t0 + dur);
    g.gain.setValueAtTime(.0001, t0); g.gain.linearRampToValueAtTime(vol, t0 + .01); g.gain.exponentialRampToValueAtTime(.0001, t0 + dur);
    s.connect(fl); fl.connect(g); g.connect(this.out); s.start(t0);
  },
  play(name) { const fn = SFX.bank[name]; if (fn && SFX.on) { try { fn(SFX); } catch (e) {} } },
  bank: {
    splash: s => { s.noise(.55, 1800, 260, .32, 0, 'bandpass', .8); s.tone(220, 70, .25, 'sine', .22); },
    plop: s => s.tone(620, 170, .14, 'sine', .25),
    boing: s => { s.tone(200, 620, .12, 'triangle', .25); s.tone(620, 150, .32, 'triangle', .22, .12); },
    quack: s => { s.tone(420, 300, .1, 'square', .09); s.tone(400, 280, .12, 'square', .09, .15); },
    whoosh: s => s.noise(.6, 300, 2400, .18, 0, 'bandpass', .6),
    sand: s => { s.noise(.35, 900, 400, .22, 0, 'lowpass', .5); },
    shutter: s => { s.noise(.04, 3000, 3000, .3, 0, 'highpass'); s.noise(.05, 2500, 2500, .3, .07, 'highpass'); },
    ding: s => { s.tone(1318, 1318, .45, 'sine', .2); s.tone(1760, 1760, .5, 'sine', .15, .08); },
    screech: s => { s.tone(1100, 2400, .5, 'sawtooth', .06); s.noise(.5, 2800, 1800, .1, 0, 'bandpass', 2); },
    slide: s => s.tone(1100, 140, .8, 'sine', .22),
    trombone: s => { s.tone(311, 294, .3, 'sawtooth', .1); s.tone(294, 277, .3, 'sawtooth', .1, .32); s.tone(277, 262, .3, 'sawtooth', .1, .64); s.tone(262, 190, .8, 'sawtooth', .12, .96); },
    airhorn: s => { for (const f of [440, 554, 659]) s.tone(f, f * .98, .75, 'sawtooth', .07); },
    cheer: s => { s.noise(.9, 1400, 2200, .22, 0, 'bandpass', .4); s.noise(.7, 900, 1500, .16, .15, 'bandpass', .4); },
    bang: s => { s.noise(.45, 3200, 160, .55, 0, 'bandpass', .5); s.tone(130, 32, .5, 'sine', .55); s.noise(.12, 5000, 2000, .25, 0, 'highpass'); },
    whistle: s => { s.tone(2300, 2500, .3, 'sine', .16); s.tone(2350, 2400, .2, 'sine', .1, .02); },
    firework: s => { s.tone(500, 1900, .45, 'sine', .08); s.noise(.4, 3500, 600, .3, .45, 'bandpass', .5); s.noise(.5, 2000, 400, .14, .6, 'highpass'); },
    honk: s => { s.tone(330, 250, .16, 'sawtooth', .22); s.tone(320, 240, .2, 'square', .08, .13); },
    bark: s => { s.tone(420, 180, .12, 'sawtooth', .22); s.tone(380, 160, .12, 'sawtooth', .2, .18); },
    bonk: s => { s.tone(520, 180, .22, 'triangle', .45); s.tone(160, 60, .25, 'sine', .4); s.noise(.05, 3000, 800, .15, 0, 'bandpass'); },
    thud: s => { s.tone(130, 40, .3, 'sine', .4); s.noise(.12, 400, 100, .15, 0, 'lowpass'); },
    crack: s => { s.noise(.08, 4000, 1500, .4, 0, 'highpass'); s.tone(240, 80, .12, 'square', .12); },
    moo: s => { s.tone(150, 105, .9, 'sawtooth', .12); },
    cricket: s => { for (let i = 0; i < 6; i++) s.tone(4300, 4300, .05, 'square', .035, i * .09 + (i > 2 ? .18 : 0)); },
    sparkle: s => { [1046, 1318, 1568, 2093].forEach((f, i) => s.tone(f, f, .22, 'sine', .12, i * .07)); },
    sadwhoosh: s => s.tone(600, 200, .5, 'triangle', .15),
    rake: s => { s.noise(.5, 2200, 900, .14, 0, 'highpass'); },
    pop: s => s.tone(300, 700, .08, 'sine', .22),
    kerching: s => { s.tone(1568, 1568, .1, 'square', .08); s.tone(2093, 2093, .35, 'square', .08, .09); },
    rocket: s => { s.noise(1.1, 500, 2600, .2, 0, 'bandpass', .5); },
    raspberry: s => { s.noise(.5, 500, 250, .2, 0, 'lowpass', 2); s.tone(95, 70, .5, 'sawtooth', .1); },
  },
};
