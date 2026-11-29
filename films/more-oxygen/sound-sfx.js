/* =====================================================================
   SOUND · EFFECTS — each at its story moment, all synthesised from seeded noise and maths:
     the open     the lighter's wheel, a flame that roars instead of flickering, the fireball, the deck going up,
                  screams; cut dead with the picture at the cut to normal air
     the yard     the match (it flares), the barbecue (the knob, the igniter, the whoomp, the guests' gasp), the fat
                  popping like fireworks, the ember on the rug and the stamping, the spark, the gum going up like a
                  torch, the guests running, the sirens, the truck, the hose, the police, the car, the lawns, the
                  houses
     the harbour  your run along the wharf, the ferry's horn, the lighters dropped in a steel bucket, the plastic
                  windows popping, the city's far explosions
     at sea       a few coughs (short accents, never a loop), the burning ship, the torch's hiss, a sonar ping,
                  the lighter's wheel again; then nothing under the question
   No breathing loop (a gasp only as a short accent).
   ===================================================================== */

oxSound('sfx', 'events', function (ctx, bus, K) {
  const fx = K.fx, sr = fx.sr, r = new RNG(CONFIG.seed + 919), putLR = ([L, R], t, o = {}) => K.putLR(L, R, t, o), put = (x, t, o = {}) => K.put(x, t, o);
  const yardRoom = K.verb('yard', 1.2, { bright: 0.55, damp: 4, wet: 0.22, seed: 31 }), deckRoom = K.verb('deck', 1.6, { bright: 0.5, damp: 3.5, wet: 0.25, seed: 33 }), far = K.verb('far', 3.2, { bright: 0.3, damp: 2, wet: 0.5, seed: 35 });
  const Y = OX_YT, S = (m) => oxShotOf(m), W = (id) => oxW(id), wd = (id, x) => oxWord(id, x).start;
  // ---- little generators
  const ratchet = (d, n = 10) => { const y = fx.arr(d + 0.03); for (let k = 0; k < n; k++) { const i0 = Math.round((k / n) * d * sr * r.range(0.9, 1.1)), c = Math.round(0.0012 * sr); for (let i = 0; i < c && i0 + i < y.length; i++) y[i0 + i] += (r.next() * 2 - 1) * Math.exp(-i / (c * 0.3)) * r.range(0.5, 1); }
    const g = fx.rustle(d, { density: 600, rub: 0.4, lo: 2500, hi: 9000, grain: 0.002 }); for (let i = 0; i < g.length && i < y.length; i++) y[i] += g[i] * 0.5; OXX.bq(y, 'hp', 1500, 0.7, sr); return y; };
  const click = (f = 3000, len = 0.004) => { const n = Math.round(len * sr), y = fx.white(n); for (let i = 0; i < n; i++) y[i] *= Math.exp(-i / (n * 0.2)); OXX.bq(y, 'bp', f, 1.5, sr); return y; };
  const roar = (a, b, lvl, o = {}) => { putLR(oxBed(fx, a, b, 'brown', o.lo || 28, o.hi || 360, (t) => (o.low ?? 1.6) * lvl(t), { wobble: o.wob || 0.8, depth: 0.45 }), a, { vol: o.vol ?? 0.5 });
    putLR(oxBed(fx, a, b, 'pink', 300, o.top || 3200, (t) => (o.mid ?? 0.35) * lvl(t), { wobble: (o.wob || 0.8) * 2, depth: 0.5 }), a, { vol: o.vol ?? 0.5 }); };
  const boom = (t, size = 1, o = {}) => { put(oxThump(fx, 58 * (o.pitch || 1), 22, 0.35 + 0.25 * size, { click: 0.5, clickHz: 1600 }), t, { vol: 0.9 * size * (o.vol ?? 1), room: o.room, wet: 0.5 });
    putLR(oxBed(fx, 0, 2.5 + 2 * size, 'brown', 25, 500, (u) => Math.min(1, u / 0.015) * Math.exp(-u / (0.5 + 0.6 * size)) * 2.2), t + 0.005, { vol: 0.5 * size * (o.vol ?? 1) }); };
  const whoomp = (t, size = 1, o = {}) => { putLR(oxWhoosh(fx, 0.9 + 0.5 * size, 120, 900, 180, { peak: 0.18, q: 0.7, p0: o.p0 || 0, p1: o.p1 || 0 }), t - 0.08, { vol: 0.8 * size * (o.vol ?? 1) }); boom(t, 0.6 * size, o); };
  // a person screaming (a vowel through two formants, the pitch rising then breaking), or shouting
  const scream = (d, f0, o = {}) => { const n = Math.round(d * sr), v = new Float32Array(n); let ph = 0; const vib = r.range(5, 7), jit = fx.wander(6);
    for (let i = 0; i < n; i++) { const u = i / n, f = f0 * (1 + 0.35 * Math.sin(Math.PI * Math.min(1, u * 1.4)) - 0.2 * u) * (1 + 0.025 * Math.sin(2 * Math.PI * vib * i / sr) + 0.02 * jit(i / sr)); ph += f / sr; if (ph >= 1) ph -= 1; v[i] = 2 * ph - 1; }
    const y = new Float32Array(n), F = o.vowel || [[850, 5, 1], [1250, 6, 0.7], [2800, 8, 0.25]]; for (const [f, q, a] of F) { const z = Float32Array.from(v); OXX.bq(z, 'bp', f, q, sr); for (let i = 0; i < n; i++) y[i] += z[i] * a; }
    const h = fx.white(n); OXX.bq(h, 'bp', 1800, 1, sr); for (let i = 0; i < n; i++) { const u = i / n; y[i] = (y[i] * 1.5 + h[i] * 0.25) * Math.min(1, u / 0.06) * Math.pow(1 - u, 0.6); } return y; };
  const screams = (t, n, o = {}) => { for (let k = 0; k < n; k++) put(scream(r.range(0.6, 1.3) * (o.len || 1), r.range(260, 520) * (k % 3 === 0 ? 1.6 : 1)), t + r.range(0, o.spread || 0.5), { vol: (o.vol || 0.12) * r.range(0.6, 1), pan: r.range(-0.8, 0.8), room: o.room, wet: 0.6 }); };
  // a cough (short: two or three barks of noise through a throat, with voice)
  const cough = (o = {}) => { const n = o.n || r.int(2, 3), L = fx.arr(0.25 * n + 0.4); let i0 = 0;
    for (let k = 0; k < n; k++) { const b = fx.breath(r.range(0.16, 0.24), { voice: r.range(0.3, 0.6), f0: o.f0 || r.range(110, 180), env: (u) => Math.min(1, u / 0.02) * Math.exp(-u * 5) });
      for (let i = 0; i < b.length && i0 + i < L.length; i++) L[i0 + i] += b[i] * (k ? 0.75 : 1); i0 += Math.round(r.range(0.22, 0.32) * sr); }
    return L; };
  // a siren: a wail (a slow sweep) or a yelp (a fast one); o.d s long
  const siren = (d, o = {}) => { const n = Math.round(d * sr), y = new Float32Array(n), lo = o.lo || 650, hi = o.hi || 1450, per = o.per || 4.2; let ph = 0;
    for (let i = 0; i < n; i++) { const t = i / sr, u = (t % per) / per, f = lo + (hi - lo) * (u < 0.5 ? u * 2 : 2 - u * 2) ** 0.8; ph += f / sr; y[i] = Math.sin(2 * Math.PI * ph) * 0.7 + Math.sign(Math.sin(2 * Math.PI * ph)) * 0.15; }
    OXX.bq(y, 'lp', 3000, 0.7, sr); OXX.bq(y, 'hp', 350, 0.7, sr); for (let i = 0; i < n; i++) y[i] *= Math.min(1, i / (0.05 * sr), (n - i) / (0.3 * sr)) * (o.env ? o.env(i / n) : 1); return y; };
  const horn = (d, f = 98) => { const n = Math.round(d * sr), y = new Float32Array(n); let ph = 0; for (let i = 0; i < n; i++) { const t = i / sr; ph += 2 * Math.PI * f / sr; y[i] = (Math.sin(ph) + 0.6 * Math.sin(2 * ph) + 0.45 * Math.sin(3 * ph) + 0.3 * Math.sin(4 * ph) + 0.2 * Math.sin(5 * ph)) * Math.min(1, t / 0.12, (d - t) / 0.5); } OXX.bq(y, 'lp', 1100, 0.7, sr); return y; };
  const metal = (f, damp = 0.4) => fx.hit(fx.metalModes(f, damp), { width: 0.0006, noise: 0.3, nlen: 0.006, nhp: 2500 });
  const stomp = () => { const y = fx.arr(0.5); for (let i = 0; i < 0.4 * sr; i++) y[i] += Math.sin(2 * Math.PI * 60 * i / sr) * Math.exp(-i / (0.05 * sr)) * Math.min(1, i / (0.003 * sr)); const g = fx.rustle(0.15, { density: 800, rub: 0.3, lo: 400, hi: 3000, grain: 0.004, env: (u) => Math.exp(-u * 5) }); for (let i = 0; i < g.length; i++) y[i] += g[i] * 0.4; return y; };
  const grassStep = () => fx.rustle(0.12, { density: 900, rub: 0.25, lo: 500, hi: 5000, grain: 0.004, env: (u) => Math.exp(-u * 6) });
  const woodStep = () => fx.step({ weight: 0.5, body: 110, decay: 0.03, s: 1.4 });
  const sizzle = (a, b, lvl) => { putLR(oxBed(fx, a, b, 'white', 3000, 11000, (t) => 0.06 * lvl(t), { wobble: 4, depth: 0.6 }), a, { vol: 0.5 }); };

  // ============================================================ the open: one hundred percent (cut dead at 2.73)
  { const cut = OX_SHOTS[1].t1 - 0.02, lt = 0.3, fb = 0.8, deck = OX_SHOTS[1].t0;
    const env = (t) => (t < cut ? 1 : 0);
    put(ratchet(0.07, 12), lt - 0.08, { vol: 0.5, pan: 0.15 }); put(click(5200, 0.003), lt - 0.01, { vol: 0.35, pan: 0.15 });
    // the flame: no flicker, a roar (a jet of gas in pure oxygen), rising until the fireball
    roar(lt, cut, (t) => oxEv(t, lt, fb) * 0.6 * env(t), { lo: 60, hi: 600, mid: 0.6, top: 5000, wob: 2, vol: 0.5 });
    whoomp(fb, 1.0, { room: deckRoom });
    // the deck goes up: a wall of roar, crackle, the people
    whoomp(deck + 0.02, 1.5, { room: deckRoom, p0: 0.5, p1: -0.5 });
    roar(deck, cut, (t) => oxEv(t, deck, deck + 0.35) * env(t), { low: 2.4, mid: 0.6, top: 4500, wob: 1.6, vol: 0.55 });
    putLR(oxGasp(fx, { n: 8, spread: 0.25 }), fb + 0.05, { vol: 0.35 });
    screams(deck + 0.15, 7, { vol: 0.13, spread: 0.6, room: deckRoom });
  }

  // ============================================================ the yard
  // the match (hour two): the scrape, then a flare bigger than a match should make
  { const st = OX_YC.strike; put(fx.rustle(0.14, { density: 1500, rub: 0.5, lo: 1800, hi: 8000, grain: 0.003 }), st - 0.12, { vol: 0.45, pan: 0.1 });
    putLR(oxWhoosh(fx, 0.7, 400, 2600, 700, { peak: 0.12, q: 0.8 }), st - 0.02, { vol: 0.32 });
    put(click(3500, 0.004), st, { vol: 0.3 });
    putLR(oxBed(fx, 0, 3.2, 'pink', 500, 4000, (u) => 0.12 * Math.min(1, u / 0.1) * Math.exp(-u / 1.6)), st + 0.05, { vol: 0.5 }); }
  // the barbecue: the hood, the gas knob, the igniter, then whoomp; the guests gasp
  { put(fx.creak(0.6, fx.metalModes(420, 0.3), { rate: [30, 60] }), 64.3, { vol: 0.12, room: yardRoom });
    put(fx.hit(fx.metalModes(380, 0.6), { width: 0.002, noise: 0.4, nlen: 0.01, nhp: 1500 }), 67.55, { vol: 0.2, room: yardRoom });
    put(fx.creak(0.5, fx.metalModes(420, 0.3), { rate: [30, 60] }), 68.05, { vol: 0.12, room: yardRoom });
    put(click(2500, 0.006), 68.95, { vol: 0.25 }); putLR(oxBed(fx, 0, 0.6, 'white', 1500, 7000, (u) => 0.12 * Math.min(1, u / 0.05)), 69.0, { vol: 0.5 });   // (the gas hissing)
    for (const t of [69.3, 69.47]) put(click(4200, 0.003), t, { vol: 0.35 });
    whoomp(Y.whoomp, 1.15, { room: yardRoom });
    putLR(oxGasp(fx, { n: 6, spread: 0.3 }), Y.whoomp + 0.2, { vol: 0.4 });
    put(scream(0.45, 380, { vowel: [[700, 5, 1], [1100, 6, 0.7], [2600, 8, 0.2]] }), Y.whoomp + 0.25, { vol: 0.08, pan: -0.4, room: yardRoom, wet: 0.5 });
    // the grill keeps sizzling; the fat pops like fireworks (each flare a crack and a fizz)
    sizzle(Y.whoomp + 0.6, 92.5, (t) => (0.4 + 0.6 * oxEv(t, 75.5, 77)) * (oxPlaceAt('yard')(t)));
    for (const f of OX_YF.flares) { if (f.t0 > 92) break; put(click(r.range(1800, 4200), 0.006), f.t0, { vol: 0.22 + 0.4 * f.r, pan: r.range(-0.3, 0.3) }); putLR(oxWhoosh(fx, 0.35, 500, 3200, 900, { peak: 0.15, q: 0.9 }), f.t0, { vol: 0.12 + 0.5 * f.r }); } }
  // hour five: the ember on the rug catches (wool should put itself out), the stamping
  { put(click(2800, 0.005), Y.ember, { vol: 0.15, pan: -0.3 });
    putLR(oxBed(fx, 0, 4.5, 'pink', 900, 6000, (u) => 0.07 * oxEv(u, 0.3, 1.8)), Y.ember + 0.2, { vol: 0.5 });
    const ws = S('woolStamp'); [0.35, 0.85, 1.3, 1.75, 2.15].forEach((d, i) => put(stomp(), ws.t0 + d, { vol: 0.5 - 0.04 * i, pan: -0.2, room: yardRoom })); }
  // hour six: the grease fire spits a spark (a crack and a fizz flying off), the leaves, the gum tree like a torch
  { put(click(3000, 0.008), 92.4, { vol: 0.4, pan: 0.2 }); putLR(oxWhoosh(fx, 1.8, 2500, 4200, 1400, { peak: 0.3, q: 3, p0: 0.2, p1: -0.4 }), 92.45, { vol: 0.1 });
    putLR(oxWhoosh(fx, 1.2, 300, 1600, 400, { peak: 0.3, q: 0.8 }), Y.leaves, { vol: 0.25 });
    // the climb (crackling up the bark), the torch
    putLR(oxBed(fx, Y.climb, Y.torch + 0.2, 'pink', 600, 6000, (t) => 0.18 * oxEv(t, Y.climb, Y.torch)), Y.climb, { vol: 0.5 });
    whoomp(Y.torch, 1.6, { room: yardRoom, p0: 0.3, p1: -0.3 }); roar(Y.torch - 0.1, Y.torch + 6, (t) => oxEv(t, Y.torch - 0.1, Y.torch + 0.2) * (1 - oxEv(t, Y.torch + 3, Y.torch + 6)), { low: 2.0, mid: 0.5 });
    screams(Y.torch + 0.3, 3, { vol: 0.09, room: yardRoom });
    putLR(oxGasp(fx, { n: 5, spread: 0.2 }), Y.torch + 0.12, { vol: 0.35 }); }
  // the guests run: footsteps on grass, a gate, shouts
  { const g = S('guestsRun'); for (let t = g.t0 - 1.2; t < g.t1 + 0.4; t += r.range(0.13, 0.22)) put(grassStep(), t, { vol: r.range(0.18, 0.32), pan: r.range(-0.6, 0.6) });
    put(fx.hit(fx.woodModes(160, 0.9), { width: 0.003, noise: 0.3, nlen: 0.01, nhp: 900 }), g.t0 + 0.9, { vol: 0.35, room: yardRoom, pan: -0.3 });
    for (let k = 0; k < 4; k++) put(scream(r.range(0.3, 0.5), r.range(200, 320), { vowel: [[600, 4, 1], [1000, 5, 0.6], [2400, 7, 0.2]] }), g.t0 - 0.6 + k * 0.7 + r.range(0, 0.2), { vol: 0.08, pan: r.range(-0.7, 0.7), room: yardRoom, wet: 0.5 }); }
  // hour seven: the sirens coming up the street, the truck pulling up (air brakes), the pump, the hose
  { const h1 = S('smokeSky'), tr = S('truck'), arrive = tr.t0 + 1.0;
    put(siren(arrive - h1.t0 + 0.2, { env: (u) => 0.15 + 0.85 * u * u }), h1.t0 - 0.2, { vol: 0.32, pan: -0.5 });
    put(siren(3.0, { per: 0.35, lo: 700, hi: 1600, env: (u) => 1 - u }), arrive - 0.1, { vol: 0.22, pan: -0.4 });
    putLR(oxBed(fx, 0, 1.0, 'white', 900, 7000, (u) => 0.4 * Math.min(1, u / 0.02) * Math.exp(-u / 0.25)), arrive + 0.35, { vol: 0.5 });   // (air brakes)
    putLR(oxBed(fx, arrive, H_end(), 'brown', 40, 300, (t) => 0.45 * oxEv(t, arrive + 0.5, arrive + 1.5) * oxPlaceAt('yard')(t), { wobble: 0.3, depth: 0.2 }), arrive, { vol: 0.5 });   // (the pump)
    const hs = S('suitSmoke'); putLR(oxBed(fx, hs.t0 - 0.3, S('hoseBack').t1, 'white', 1200, 9000, (t) => 0.1 * oxEv(t, hs.t0 - 0.3, hs.t0), { wobble: 2, depth: 0.3 }), hs.t0 - 0.3, { vol: 0.5 }); }
  function H_end() { return S('hoseBack').t1 + 2; }
  // hour eight: the police yelp, the car (door, engine, away)
  { const p = S('police'); put(siren(1.4, { per: 0.3, lo: 800, hi: 1700 }), p.t0 + 0.15, { vol: 0.2, pan: -0.3 });
    const d1 = S('drive1'); put(fx.hit(fx.panelModes(0.8), { width: 0.004, noise: 0.5, nlen: 0.02, nhp: 500 }), d1.t0 + 0.2, { vol: 0.4, room: yardRoom });
    put(fx.hit(fx.panelModes(0.8), { width: 0.004, noise: 0.5, nlen: 0.02, nhp: 500 }), d1.t0 + 0.7, { vol: 0.35, room: yardRoom, pan: 0.3 });
    // the engine: a four-cylinder idling, then pulling away (its firing rate rising, then fading down the street)
    { const a = d1.t0 + 1.0, b = S('drive2').t1 + 1, n = Math.ceil((b - a) * sr), y = new Float32Array(n); let ph = 0;
      for (let i = 0; i < n; i++) { const t = a + i / sr, go = oxEv(t, 139.2, 141.5), rpm = 14 + 40 * go * (1 - 0.3 * oxEv(t, 146, 152)), lv = (0.25 + 0.5 * go) * (1 - oxEv(t, 147, b - 0.5)) * Math.min(1, (t - a) / 0.3); ph += rpm / sr; const fr = ph % 1; y[i] = (Math.exp(-fr * 6) - 0.2) * lv; }
      OXX.bq(y, 'lp', 600, 0.7, sr); put(y, a, { vol: 0.4 }); } }
  // hour nine: the lawns go up, then the houses (windows bursting, each house a whoomp)
  { putLR(oxWhoosh(fx, 2.0, 200, 1200, 300, { peak: 0.25, q: 0.7, p0: -0.5, p1: 0.4 }), Y.lawn, { vol: 0.3 });
    for (let k = 0; k < 4; k++) { const t = Y.house + k * 1.2 + r.range(0, 0.4); const sm = fx.smash({ v: 2.5, pan: r.range(-0.7, 0.7), len: 1.5 }); putLR([sm.L, sm.R], t, { vol: 0.2, room: yardRoom }); whoomp(t + 0.1, 0.6, { vol: 0.5, room: yardRoom }); } }

  // ============================================================ the harbour
  // you run along the wharf (boards under your feet), the ferry's horn: twice
  { const b = S('boardRun'); for (let t = b.t0 + 0.05, k = 0; t < b.t0 + 2.0; t += 0.26, k++) put(woodStep(), t, { vol: 0.35, pan: k % 2 ? 0.1 : -0.1, room: deckRoom });
    put(fx.hit(fx.woodModes(120, 1.2), { width: 0.004, noise: 0.4, nlen: 0.015, nhp: 600 }), b.t0 + 2.05, { vol: 0.4, room: deckRoom });
    put(horn(1.6, 98), b.t0 + 2.2, { vol: 0.35, room: far, wet: 0.6 }); put(horn(2.2, 98), S('ferryLeave').t0 + 1.0, { vol: 0.3, room: far, wet: 0.7 });
    screams(S('ferryLeave').t0 + 0.3, 3, { vol: 0.06, room: far, spread: 1.2 }); }
  // the crew takes everyone's lighters: dropped into a steel bucket, one by one
  { const l = S('lighters'); [0.7, 1.3, 1.75, 2.4, 2.9, 3.35, 4.1].forEach((d) => { put(metal(r.range(1800, 2600), 0.25), l.t0 + d, { vol: 0.25, pan: r.range(-0.3, 0.3), room: deckRoom }); put(click(3800, 0.003), l.t0 + d + 0.01, { vol: 0.2 }); }); }
  // plastic window frames catch: the windows pop and burst, one floor after another
  { const p = S('pvc'), ts = []; for (let f = 0; f < 4; f++) for (let k = 0; k < 5; k++) ts.push(0.3 + 0.35 * ((f * 5 + k * 3) % 7));
    [...new Set(ts)].forEach((d) => { const sm = fx.smash({ v: 2.0, pan: r.range(-0.5, 0.5), len: 1.2 }); putLR([sm.L, sm.R], p.t0 + d, { vol: 0.12, room: far, wet: 0.5 }); put(oxThump(fx, 80, 40, 0.15, { click: 0.4 }), p.t0 + d, { vol: 0.25 }); });
    roar(p.t0, p.t1 + 0.2, (t) => 0.5 * oxEv(t, p.t0 + 0.3, p.t0 + 1.5), { low: 1.2, mid: 0.3 }); }
  // the city burning: far explosions (gas mains, tankers), each a thud and a long roll across the water
  { const a = S('cityLong').t0, b = S('cityFerry').t1; for (let t = a + 0.8; t < b - 0.5; t += r.range(1.6, 3.2)) boom(t, r.range(0.6, 1.1), { vol: 0.5, room: far, pitch: 0.7 }); }

  // ============================================================ at sea
  // coughs: you (close), then the others along the deck, then far off (short accents only)
  { const cf = S('coughFace'); put(cough({ n: 3, f0: 120 }), cf.t0 + 0.6, { vol: 0.35 }); put(cough({ n: 2, f0: 130 }), cf.t0 + 2.6, { vol: 0.28 });
    const cd = S('coughDeck'); [0.3, 1.4, 2.6, 3.7].forEach((d, i) => put(cough({ f0: r.range(110, 220) }), cd.t0 + d, { vol: 0.18, pan: [-0.5, 0.4, -0.2, 0.6][i], room: deckRoom }));
    const cw = S('coughWide'); [0.8, 2.4, 4.1].forEach((d) => put(cough({ f0: r.range(120, 200) }), cw.t0 + d, { vol: 0.07, pan: r.range(-0.5, 0.5), room: far, wet: 0.7 }));
    put(cough({ n: 2, f0: 125 }), S('night66').t0 + 1.2, { vol: 0.15, room: deckRoom }); put(cough({ n: 2, f0: 160 }), S('ashYou').t0 + 0.8, { vol: 0.2 }); }
  // the burning ship: its roar close up, steel groaning, a container bursting
  { const s = S('shipClose'); roar(s.t0, s.t1 + 0.1, (t) => oxWn(t, s.t0, s.t1, 0.05, 0.05), { low: 2.0, mid: 0.45 });
    put(fx.creak(2.2, fx.metalModes(70, 1.2), { rate: [8, 20] }), s.t0 + 0.8, { vol: 0.3, room: far });
    boom(s.t0 + 3.1, 1.1, { vol: 0.8, room: far }); putLR(oxWhoosh(fx, 1.4, 150, 800, 200, { peak: 0.15 }), s.t0 + 3.05, { vol: 0.5 }); }
  // the torch in pure oxygen: the ignition pop, then a scream of a hiss (two thousand eight hundred degrees)
  { const tc = S('torch'), on = tc.t0 + 0.7; put(click(1800, 0.01), on - 0.02, { vol: 0.4 }); put(oxThump(fx, 120, 50, 0.08, { click: 0.6 }), on, { vol: 0.4 });
    putLR(oxBed(fx, on, tc.t1 - 0.05, 'white', 1800, 9000, (t) => 0.22 * oxEv(t, on, on + 0.15) * (1 - oxEv(t, tc.t1 - 0.25, tc.t1 - 0.05)), { wobble: 3, depth: 0.15 }), on, { vol: 0.5 });
    putLR(oxBed(fx, on, tc.t1 - 0.05, 'pink', 150, 1500, (t) => 0.3 * oxEv(t, on, on + 0.2) * (1 - oxEv(t, tc.t1 - 0.25, tc.t1 - 0.05)), { wobble: 4, depth: 0.25 }), on, { vol: 0.5 }); }
  // the submarine: a sonar ping, twice
  { const sb = S('sub'); for (const d of [0.6, 3.1]) { const y = fx.arr(2.5); for (let i = 0; i < y.length; i++) { const t = i / sr; y[i] = Math.sin(2 * Math.PI * 1480 * t) * Math.min(1, t / 0.005) * Math.exp(-t / 0.5); } put(y, sb.t0 + d, { vol: 0.16, room: far, wet: 0.9 }); } }
  // the lighter, found: the wheel (sparks, no flame yet), twice; then nothing
  { const lh = S('lighterHand'); put(ratchet(0.06, 10), lh.t0 + 1.3, { vol: 0.42, pan: 0.15 }); put(ratchet(0.06, 10), lh.t0 + 1.92, { vol: 0.38, pan: 0.15 }); }
});
