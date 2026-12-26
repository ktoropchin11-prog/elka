/* Вся музыка синтезируется прямо в браузере: туба, казу, донк и хор свиней. */
(function (root) {
  const hz = m => 440 * Math.pow(2, (m - 69) / 12);
  let noiseBuf = null, noiseCtx = null;
  function noise(c) {
    if (noiseBuf && noiseCtx === c) return noiseBuf;
    const b = c.createBuffer(1, c.sampleRate, c.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    noiseCtx = c; return (noiseBuf = b);
  }
  const G = (c, v, to) => { const g = c.createGain(); g.gain.value = v; g.connect(to); return g; };
  const F = (c, type, f, q, to) => { const n = c.createBiquadFilter(); n.type = type; n.frequency.value = f; n.Q.value = q; n.connect(to); return n; };
  function O(c, type, f, t, end, to) { const o = c.createOscillator(); o.type = type; o.frequency.setValueAtTime(f, t); o.connect(to); o.start(t); o.stop(end); return o; }
  function N(c, t, end, to) { const s = c.createBufferSource(); s.buffer = noise(c); s.loop = true; s.connect(to); s.start(t, Math.random() * .8); s.stop(end); return s; }
  function env(g, t, a, peak, hold, rel) {
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(peak, t + a);
    g.gain.setValueAtTime(peak, t + a + hold); g.gain.exponentialRampToValueAtTime(0.0001, t + a + hold + rel);
  }
  const V = {
    kick(c, o, t, v = 1) { const g = G(c, 0, o); env(g, t, .002, v, .03, .2); const x = O(c, 'sine', 170, t, t + .3, g); x.frequency.exponentialRampToValueAtTime(45, t + .09); },
    clap(c, o, t, v = .5) { const g = G(c, 0, o); env(g, t, .001, v, .015, .13); N(c, t, t + .2, F(c, 'bandpass', 1700, .9, g)); },
    hat(c, o, t, v = .16) { const g = G(c, 0, o); env(g, t, .001, v, .005, .045); N(c, t, t + .08, F(c, 'highpass', 7500, .7, g)); },
    bell(c, o, t, v = .13) { const g = G(c, 0, o); env(g, t, .001, v, .01, .16); const f = F(c, 'bandpass', 900, 1.5, g); O(c, 'square', 562, t, t + .25, f); O(c, 'square', 845, t, t + .25, f); },
    tuba(c, o, t, m, d, v = .5) {
      const g = G(c, 0, o); env(g, t, .012, v, d * .55, d * .4); const f = F(c, 'lowpass', 520, 3, g);
      f.frequency.setValueAtTime(900, t); f.frequency.exponentialRampToValueAtTime(260, t + d);
      const a = O(c, 'sawtooth', hz(m) * .93, t, t + d + .1, f); a.frequency.linearRampToValueAtTime(hz(m), t + .035); O(c, 'triangle', hz(m), t, t + d + .1, f);
    },
    stab(c, o, t, ms, v = .075) { const g = G(c, 0, o); env(g, t, .006, v, .05, .07); const f = F(c, 'highpass', 350, .5, g); ms.forEach(m => { O(c, 'sawtooth', hz(m) * 1.006, t, t + .16, f); O(c, 'square', hz(m) * .994, t, t + .16, f); }); },
    kazoo(c, o, t, m, d, v = .2) {
      const g = G(c, 0, o); env(g, t, .015, v, Math.max(.01, d - .07), .06);
      const p = F(c, 'peaking', 1900, 2, g); p.gain.value = 10; const f = F(c, 'bandpass', 1300, .6, p), e = t + d + .06;
      const a = O(c, 'sawtooth', hz(m) * .88, t, e, f), b = O(c, 'square', hz(m) * .89, t, e, f);
      a.frequency.exponentialRampToValueAtTime(hz(m), t + .045); b.frequency.exponentialRampToValueAtTime(hz(m) * 1.008, t + .045);
      const l = O(c, 'sine', 7, t, e, G(c, hz(m) * .022, a.frequency)); l.connect(G(c, hz(m) * .022, b.frequency));
    },
    /* «Хрю»: голос с частой дрожью плюс шум через два «рта» */
    oink(c, o, t, m, d = .2, v = .5) {
      const e = t + d + .08, g = G(c, 0, o); env(g, t, .012, v, d * .55, d * .45 + .02);
      const am = G(c, .55, g), f0 = hz(m);
      O(c, 'sawtooth', 31, t, e, G(c, .45, am.gain));
      const f1 = F(c, 'bandpass', 520, 4, G(c, 1.6, am)), f2 = F(c, 'bandpass', 1300, 5, G(c, 1.2, am));
      [[f1, 480, 1050], [f2, 1200, 2300]].forEach(([f, a, b]) => { f.frequency.setValueAtTime(a, t); f.frequency.exponentialRampToValueAtTime(b, t + d * .55); f.frequency.exponentialRampToValueAtTime(a * 1.1, e); });
      const s = c.createGain(); s.gain.value = .9; s.connect(f1); s.connect(f2);
      const x = O(c, 'sawtooth', f0 * .8, t, e, s); x.frequency.exponentialRampToValueAtTime(f0 * 1.03, t + d * .4); x.frequency.exponentialRampToValueAtTime(f0 * .94, e);
      N(c, t, e, G(c, .35, s));
    },
    donk(c, o, t, m, v = .42) {
      const g = G(c, 0, o); env(g, t, .002, v, .05, .14); const x = O(c, 'sine', hz(m), t, t + .25, g);
      const i = G(c, 0, x.frequency); i.gain.setValueAtTime(hz(m) * 7, t); i.gain.exponentialRampToValueAtTime(hz(m) * .15, t + .11); O(c, 'sine', hz(m) * 2, t, t + .25, i);
    },
    whistle(c, o, t, a, b, d, v = .16) { const g = G(c, 0, o); env(g, t, .03, v, d - .08, .06); const x = O(c, 'sine', hz(a), t, t + d + .1, g); x.frequency.exponentialRampToValueAtTime(hz(b), t + d); O(c, 'sine', 9, t, t + d + .1, G(c, 28, x.frequency)); },
    fart(c, o, t, d = .7, v = .6) {
      const g = G(c, 0, o); env(g, t, .01, v, d * .7, d * .3); const f = F(c, 'lowpass', 800, 4, g), x = O(c, 'sawtooth', 110, t, t + d + .1, f);
      for (let i = 0; i < d * 22; i++) x.frequency.linearRampToValueAtTime(125 - i * 4 / d + Math.random() * 38, t + i / 22);
      x.frequency.linearRampToValueAtTime(38, t + d);
    }
  };

  /* ---- Сама песня. 0 — пауза, такт = 8 восьмых ---- */
  const CH = { Am: [45, 57, 60, 64], Dm: [38, 57, 62, 65], E: [40, 56, 59, 64], F: [41, 57, 60, 65], G: [43, 55, 59, 62] };
  const A_CH = ['Am', 'Dm', 'E', 'Am', 'F', 'Dm', 'E', 'Am'], B_CH = ['Am', 'Am', 'F', 'F', 'G', 'G', 'E', 'E'];
  const A_MEL = [
    69, 72, 76, 72, 71, 69, 68, 69,  74, 77, 81, 77, 76, 74, 73, 74,  76, 0, 76, 0, 80, 77, 76, 74,  72, 71, 69, 0, 76, 0, 69, 0,
    72, 72, 69, 72, 77, 0, 76, 74,  74, 74, 69, 74, 77, 0, 74, 0,  76, 74, 72, 71, 68, 71, 74, 77,  76, 72, 69, 0, 0, 0, 0, 0];
  const B_HIT = [0, 3, 6, 8, 11, 14], B_NOTE = [[0, 0, 12, 7, 3, 0], [0, 0, 12, 10, 7, 12]];
  /* step — номер шестнадцатой; menu — ленивый вариант для заставки */
  function play(c, o, step, t, s16, menu) {
    const s = step % 16, bar = Math.floor(step / 16) % 32, sec = menu ? 0 : Math.floor(bar / 8), b = bar % 8;
    if (sec % 2 === 0) {
      const ch = CH[A_CH[b]], stop = b === 7 && s >= 6, pigs = sec === 2;
      if (!stop) {
        if (s % 8 === 0) V.tuba(c, o, t, ch[0] - (s === 8 ? 5 : 0), s16 * 3.2);
        if (s % 8 === 4) { V.stab(c, o, t, ch.slice(1)); if (!menu) V.clap(c, o, t, .3); }
        if (!menu) { if (s % 8 === 0) V.kick(c, o, t, .8); if (s % 4 === 2) V.hat(c, o, t); if (pigs && s % 4 === 0) V.stab(c, o, t + s16 * 2, ch.slice(1), .05); }
        if (menu && s === 12 && b % 2) V.oink(c, o, t, 50, .16, .3);
      }
      if (s % 2 === 0) {
        const m = A_MEL[b * 8 + s / 2];
        if (m) { if (pigs) V.oink(c, o, t, m - 12, s16 * 1.7, .62); V.kazoo(c, o, t, m, s16 * 1.75, pigs ? .1 : menu ? .15 : .2); }
      }
      if (b === 7) { if (s === 6) V.whistle(c, o, t, 64, 93, s16 * 5); if (s === 12) V.oink(c, o, t, 52, s16 * 3.4, 1); }
    } else {
      const ch = CH[B_CH[b]], last = b === 7 && s >= 8;
      if (s % 4 === 0) V.kick(c, o, t, 1);
      if (s % 8 === 4) V.clap(c, o, t, .45);
      if (s % 4 === 2) { V.donk(c, o, t, ch[0] + 12); V.hat(c, o, t, .22); }
      if (s % 4 === 3 && !last) V.donk(c, o, t, ch[0] + (s === 15 ? 19 : 24), .25);
      if ([0, 3, 6, 10, 12].includes(s) && b % 2) V.bell(c, o, t);
      const i = B_HIT.indexOf(s);
      if (i >= 0 && !last) { V.oink(c, o, t, ch[0] + 12 + B_NOTE[b % 2][i], s16 * 1.6, .7); if (sec === 3) V.kazoo(c, o, t, ch[0] + 36 + B_NOTE[b % 2][i], s16 * 1.4, .12); }
      if (last) V.oink(c, o, t, 45 + (s - 8) * 2, s16 * .9, .6);
    }
  }
  function master(c) {
    const out = c.createGain(); out.gain.value = .62; const k = c.createDynamicsCompressor();
    k.threshold.value = -14; k.ratio.value = 6; k.attack.value = .004; k.release.value = .12; out.connect(k);
    const v = c.createGain(); const post = c.createGain(); post.gain.value = .78; k.connect(post); post.connect(v); v.connect(c.destination); out.vol = v; return out;
  }

  const M = {
    ctx: null, out: null, bpm: 112, menu: true, step: 0, next: 0, on: false, muted: false, vol: .7, beats: [],
    init() {
      if (!this.ctx) { const C = root.AudioContext || root.webkitAudioContext; if (!C) return; /* iPhone: играть, даже если сбоку включён беззвучный */ try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) { } this.ctx = new C(); this.out = master(this.ctx); this.out.vol.gain.value = this.vol; setInterval(() => this.tick(), 25); }
      this.ctx.resume();
    },
    start(menu, bpm) { this.init(); if (!this.ctx) return; this.menu = menu; this.bpm = bpm; this.step = 0; this.next = this.ctx.currentTime + .08; this.beats = []; this.on = true; },
    stop() { this.on = false; },
    tick() {
      if (!this.on || this.ctx.state !== 'running') return; const now = this.ctx.currentTime;
      if (this.next < now - .2) this.next = now + .05;
      while (this.next < now + .14) {
        const s16 = 15 / this.bpm; play(this.ctx, this.out, this.step, this.next, s16, this.menu);
        if (this.step % 4 === 0) { this.beats.push([this.next, s16 * 4, this.step / 4]); if (this.beats.length > 8) this.beats.shift(); }
        this.step++; this.next += s16;
      }
    },
    /* 1 в момент удара, дальше затухает — под это качается свин */
    pulse() { const b = this.cur(); return b ? Math.pow(1 - Math.min(1, b.p), 2) : 0; },
    cur() { if (!this.on || !this.ctx) return null; const n = this.ctx.currentTime; for (let i = this.beats.length - 1; i >= 0; i--) if (this.beats[i][0] <= n) return { p: (n - this.beats[i][0]) / this.beats[i][1], n: this.beats[i][2] }; return null; },
    drop() { const b = this.cur(); return !!b && !this.menu && Math.floor((b.n % 128) / 32) % 2 === 1; },
    fx(name, ...a) { if (this.ctx) V[name](this.ctx, this.out, this.ctx.currentTime + .01, ...a); },
    setVolume(x) { this.muted = !x; this.vol = Math.pow(x, 1.6); if (this.out) this.out.vol.gain.setTargetAtTime(this.vol, this.ctx.currentTime, .015); },
    _play: play, _master: master
  };
  root.Music = M;
})(window);
