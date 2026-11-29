/* =====================================================================
   SOUND · AMBIENCE — the places (each bed follows the shots that are there, crossfading at the cuts):
     yard     a Sydney suburb on a December Saturday: a far road, a breeze in the gums, cicadas, magpies and
              lorikeets, one kookaburra (hour three); from the spark in the leaves the fire's roar grows under
              everything and the birds stop
     wharf    the jetty at sunset: a crowd murmuring, the harbour lapping at the piles, the burning shore's roar
     ferry    on the deck: the diesel's thrum (lower once she only holds her place at sea), her wash, the wind; the
              far roar of the coast at night; after hour seventy the ash makes everything quieter
     aerial   from above: wind, and the coast's roar as much as it burns
     world    the postcards: the swamp 300 million years ago, the Apollo cabin, the launch pad, Everest, a workshop,
              a submarine
     space    almost nothing: a very low hum (a film needs a floor)
   The beds sit about 10 dB under the music (the owner's rule), measured stem by stem. No breathing anywhere.
   ===================================================================== */

oxSound('amb', 'places', function (ctx, bus, K) {
  const fx = K.fx, sr = fx.sr, END = OX.end + 1;
  const putLR = ([L, R], t, o = {}) => K.putLR(L, R, t, o), put = (x, t, o = {}) => K.put(x, t, o), r = new RNG(CONFIG.seed + 515);
  const P = {}; for (const w of ['yard', 'wharf', 'ferry', 'aerial', 'world', 'space']) P[w] = oxCurve(oxPlaceAt(w));
  const span = (f) => { let a = null, b = null; for (const p of oxPlaces()) if (p.where === f) { a = a == null ? p.t0 : Math.min(a, p.t0); b = b == null ? p.t1 : Math.max(b, p.t1); } return a == null ? null : [Math.max(0, a - 0.5), Math.min(END, b + 0.5)]; };
  const modeAt = (...ms) => oxCurve((t) => { let v = 0; for (const s of OX_SHOTS) if (ms.includes(s.mode)) v += oxWn(t, s.t0, s.t1, 0.05, 0.05); return Math.min(1, v); });
  const Y = OX_YT, hourAt = (t) => oxStoryOf(t, oxShotAt(t));
  // fire crackle: short bright ticks, rate(t) a second, level lvl(t)
  const crackle = (a, b, rate, lvl, o = {}) => {
    const n = Math.ceil((b - a) * sr), L = new Float32Array(n), R = new Float32Array(n);
    for (let t = a; t < b;) { const rt = Math.max(0.5, rate(t)); t += -Math.log(1 - r.next() * 0.999) / rt; if (t >= b) break;
      const g = lvl(t) * r.range(0.2, 1) ** 2; if (g < 0.003) continue;
      const len = Math.round(r.range(0.002, 0.009) * sr), i0 = Math.round((t - a) * sr), p = r.range(-0.8, 0.8), ga = (p + 1) * Math.PI / 4, tau = len * 0.3;
      let y1 = 0; for (let i = 0; i < len && i0 + i < n; i++) { const w = r.next() * 2 - 1, v = w - y1 * 0.6; y1 = w; const e = Math.exp(-i / tau) * g; L[i0 + i] += v * e * Math.cos(ga); R[i0 + i] += v * e * Math.sin(ga); } }
    if (o.hp) for (const x of [L, R]) OXX.bq(x, 'hp', o.hp, 0.7, sr);
    return [L, R];
  };
  // a bird's chirp: a sine gliding f0 → f1 with a little FM warble
  const chirp = (d, f0, f1, o = {}) => { const y = fx.arr(d); let ph = 0; const n = Math.round(d * sr);
    for (let i = 0; i < n; i++) { const u = i / n, f = f0 + (f1 - f0) * (o.curve ? Math.sin(Math.PI * u) : u) + (o.fm || 0) * Math.sin(2 * Math.PI * (o.fmHz || 40) * i / sr); ph += 2 * Math.PI * f / sr; y[i] = (Math.sin(ph) + (o.h2 || 0.15) * Math.sin(2 * ph)) * Math.sin(Math.PI * Math.min(1, u * 1.1)) ** 0.7; }
    return y; };

  // ================================================================ the yard (hours 0–9)
  { const sp = span('yard'); if (sp) { const [a, b] = sp;
    const birds = (t) => 1 - oxEv(t, Y.leaves + 4, Y.bush + 2);                      // the birds go when the bush catches
    const fire = oxCurve((t) => 0.25 * oxEv(t, Y.leaves, Y.leaves + 4) + 0.5 * oxEv(t, Y.torch, Y.torch + 2) + 0.6 * oxEv(t, Y.bush, Y.bush + 6) - 0.25 * oxEv(t, 128, 136) + 0.3 * oxEv(t, Y.lawn, Y.lawn + 4));
    // a far road and the suburb (brown), a breeze in the gums (pink, wandering)
    putLR(oxBed(fx, a, b, 'brown', 35, 380, (t) => 0.5 * P.yard(t) * (1 - 0.5 * fire(t)), { wobble: 0.15, depth: 0.25 }), a, { vol: 0.5 });
    putLR(oxBed(fx, a, b, 'pink', 400, 3600, (t) => 0.1 * P.yard(t), { wobble: 0.5, depth: 0.55 }), a, { vol: 0.5 });
    // cicadas: a shimmering buzz in the heat (a band of noise near 4.6 kHz, pulsing fast, swelling slowly)
    { const n = Math.ceil((b - a) * sr), L = oxNoise(fx, n), R = oxNoise(fx, n); OXX.bq(L, 'bp', 4600, 5, sr); OXX.bq(L, 'bp', 4600, 5, sr); OXX.bq(R, 'bp', 4900, 5, sr); OXX.bq(R, 'bp', 4900, 5, sr);
      const sw = fx.wander(0.12); let g = 0;
      for (let i = 0; i < n; i++) { const t = a + i / sr; if (i % 441 === 0) g = 0.9 * P.yard(t) * birds(t) * (0.55 + 0.45 * sw(t)) * oxEv(t, 3, 6); const am = 0.55 + 0.45 * Math.sin(2 * Math.PI * 190 * t); L[i] *= g * am; R[i] *= g * (0.55 + 0.45 * Math.sin(2 * Math.PI * 197 * t + 1)); }
      putLR([L, R], a, { vol: 0.5 }); }
    // magpies (a warble of gliding notes) and lorikeets (a few sharp screeches), until the birds go
    for (let t = a + 1.5; t < Math.min(b, Y.bush + 2); t += r.range(3.5, 8)) {
      if (r.chance(0.6)) { let tt = t; const n = r.int(4, 7), pan = r.range(-0.8, 0.8); for (let k = 0; k < n; k++) { const d = r.range(0.09, 0.22), f0 = r.range(700, 1500), f1 = f0 * r.range(0.7, 1.6); put(chirp(d, f0, f1, { fm: r.range(10, 60), fmHz: r.range(25, 60), h2: 0.25, curve: r.chance(0.4) }), tt, { vol: 0.05 * P.yard(tt) * birds(tt), pan }); tt += d + r.range(0.02, 0.1); } }
      else { const n = r.int(2, 4), pan = r.range(-0.9, 0.9); for (let k = 0; k < n; k++) { const tt = t + k * r.range(0.12, 0.2); put(chirp(r.range(0.05, 0.09), r.range(2600, 3400), r.range(2000, 3800), { fm: 300, fmHz: 90, h2: 0.4 }), tt, { vol: 0.035 * P.yard(tt) * birds(tt), pan }); } }
    }
    // the kookaburra on the fence (hour three): its laugh, rising and falling
    { const t0 = oxShotOf('tick3').t0 + 0.4, notes = 16; let tt = t0;
      for (let k = 0; k < notes; k++) { const u = k / notes, f = 520 + 520 * Math.sin(Math.PI * Math.min(1, u * 1.3)) + r.range(-40, 40), d = r.range(0.07, 0.11);
        const y = chirp(d, f * 1.15, f * 0.85, { h2: 0.6, fm: 80, fmHz: 70 }); const z = fx.white(y.length); OXX.bq(z, 'bp', f * 2, 2, sr); for (let i = 0; i < y.length; i++) y[i] = y[i] * 0.7 + z[i] * 0.6 * Math.sin(Math.PI * i / y.length);
        put(y, tt, { vol: 0.09 * (0.7 + 0.3 * Math.sin(Math.PI * u)), pan: -0.35 }); tt += d + r.range(0.025, 0.06); } }
    // the fire: a low roar under everything (brown), its rushing air (pink, wandering), the crackle
    putLR(oxBed(fx, a, b, 'brown', 28, 320, (t) => 1.6 * P.yard(t) * fire(t), { wobble: 0.7, depth: 0.45 }), a, { vol: 0.5 });
    putLR(oxBed(fx, a, b, 'pink', 300, 2600, (t) => 0.32 * P.yard(t) * fire(t), { wobble: 1.4, depth: 0.5 }), a, { vol: 0.5 });
    putLR(crackle(Math.max(a, Y.leaves - 1), b, (t) => 6 + 40 * fire(t), (t) => 0.35 * P.yard(t) * Math.min(1, fire(t) * 2), { hp: 1500 }), Math.max(a, Y.leaves - 1), { vol: 0.5 });
  } }

  // ================================================================ the wharf at sunset (hour 10–11)
  { const sp = span('wharf'); if (sp) { const [a, b] = sp;
    // the crowd: a dozen voices murmuring (formant bands of noise opening and closing at the rate of syllables)
    { const n = Math.ceil((b - a) * sr), L = new Float32Array(n), R = new Float32Array(n);
      for (let v = 0; v < 12; v++) { const z = oxNoise(fx, n, 'pink'), fc = r.range(350, 1300); OXX.bq(z, 'bp', fc, 1.6, sr); OXX.bq(z, 'bp', fc * r.range(1.8, 2.6), 1.2, sr);
        const syl = r.range(3.5, 5.5), ph = r.range(0, 6), wv = fx.wander(0.25), pan = r.range(-0.9, 0.9), ca = Math.cos((pan + 1) * Math.PI / 4), sa = Math.sin((pan + 1) * Math.PI / 4); let g = 0;
        for (let i = 0; i < n; i++) { const t = a + i / sr; if (i % 441 === 0) g = 0.5 * P.wharf(t) * Math.max(0, wv(t)) ; const e = Math.max(0, Math.sin(2 * Math.PI * syl * t + ph + 2 * Math.sin(t * 0.7 + v))) ** 1.5; const x = z[i] * g * e; L[i] += x * ca; R[i] += x * sa; } }
      putLR([L, R], a, { vol: 0.5 }); }
    putLR(oxBed(fx, a, b, 'pink', 180, 1400, (t) => 0.14 * P.wharf(t) * (0.6 + 0.4 * Math.sin(t * 1.3) * Math.sin(t * 0.47)), { wobble: 0.9, depth: 0.6 }), a, { vol: 0.5 });
    putLR(oxBed(fx, a, b, 'brown', 25, 260, (t) => 1.1 * P.wharf(t), { wobble: 0.5, depth: 0.4 }), a, { vol: 0.5 });
    putLR(crackle(a, b, () => 14, (t) => 0.08 * P.wharf(t), { hp: 1200 }), a, { vol: 0.5 });
  } }

  // ================================================================ the ferry
  { const sp = span('ferry'); if (sp) { const [a, b] = sp;
    const harbour = oxCurve((t) => { const h = hourAt(t); return h > 11.3 && h < 13.7 ? 1 : 0.45; });
    const burning = oxCurve((t) => { const h = hourAt(t); return MathX.clamp(MathX.smooth(h, 9, 16) * 0.6 + 0.4 * MathX.smooth(h, 20, 30) - 0.3 * MathX.smooth(h, 50, 79), 0, 1); });
    const ash = oxCurve((t) => 1 - 0.45 * MathX.smooth(hourAt(t), 70, 76));
    // the diesel: a slow thrum (firing pulses near 9 Hz on a 38 Hz hull note) and its noise
    { const n = Math.ceil((b - a) * sr), L = new Float32Array(n), R = new Float32Array(n); let p1 = 0, p2 = 0, g = 0;
      for (let i = 0; i < n; i++) { const t = a + i / sr; if (i % 441 === 0) g = 0.32 * P.ferry(t) * (0.55 + 0.45 * harbour(t)) * ash(t);
        p1 += 2 * Math.PI * 38 / sr; p2 += 2 * Math.PI * 9.2 / sr; const pu = 0.6 + 0.4 * Math.max(0, Math.sin(p2)) ** 3, y = (Math.sin(p1) + 0.45 * Math.sin(2 * p1 + 0.3) + 0.2 * Math.sin(3 * p1)) * pu * g; L[i] = y; R[i] = y * 0.96; }
      putLR([L, R], a, { vol: 0.5 }); }
    putLR(oxBed(fx, a, b, 'brown', 30, 220, (t) => 0.7 * P.ferry(t) * (0.5 + 0.5 * harbour(t)) * ash(t), { wobble: 0.3, depth: 0.2 }), a, { vol: 0.5 });
    // her wash along the hull and the swell slapping the bow
    putLR(oxBed(fx, a, b, 'pink', 220, 2400, (t) => 0.16 * P.ferry(t) * (0.5 + 0.5 * harbour(t)) * (0.65 + 0.35 * Math.sin(t * 0.62 + 1)) * ash(t), { wobble: 0.8, depth: 0.5 }), a, { vol: 0.5 });
    // the wind on deck
    putLR(oxBed(fx, a, b, 'pink', 140, 2800, (t) => 0.1 * P.ferry(t) * ash(t), { wobble: 1.0, depth: 0.55 }), a, { vol: 0.5 });
    // the burning coast, far off (a low roar, more at night), and its crackle carried over the water
    putLR(oxBed(fx, a, b, 'brown', 25, 200, (t) => 1.0 * P.ferry(t) * burning(t), { wobble: 0.5, depth: 0.35 }), a, { vol: 0.5 });
  } }

  // ================================================================ from above
  { const sp = span('aerial'); if (sp) { const [a, b] = sp;
    const burning = oxCurve((t) => { const h = hourAt(t); return MathX.clamp(MathX.smooth(h, 9, 16) * 0.6 + 0.4 * MathX.smooth(h, 20, 30) - 0.3 * MathX.smooth(h, 50, 79), 0, 1); });
    putLR(oxBed(fx, a, b, 'pink', 120, 2200, (t) => 0.75 * P.aerial(t), { wobble: 1.1, depth: 0.45 }), a, { vol: 0.5 });
    putLR(oxBed(fx, a, b, 'brown', 25, 240, (t) => 1.4 * P.aerial(t) * (0.2 + burning(t)), { wobble: 0.6, depth: 0.4 }), a, { vol: 0.5 });
  } }

  // ================================================================ the postcards
  { const sp = span('world'); if (sp) { const [a, b] = sp;
    const swamp = modeAt('carbon', 'insects'), cabin = modeAt('apollo'), pad = modeAt('pad60'), peak = modeAt('everest', 'everest2'), shop = modeAt('torch'), sub = modeAt('sub');
    // the swamp: a warm hum of insects, drips, a dragonfly as long as your arm passing (its wings a slow 25 Hz flutter)
    putLR(oxBed(fx, a, b, 'pink', 600, 5000, (t) => 0.1 * swamp(t), { wobble: 0.8, depth: 0.5 }), a, { vol: 0.5 });
    putLR(oxBed(fx, a, b, 'brown', 40, 300, (t) => 0.5 * swamp(t), { wobble: 0.3, depth: 0.3 }), a, { vol: 0.5 });
    for (const s of OX_SHOTS.filter((x) => x.mode === 'carbon' || x.mode === 'insects')) {
      for (let t = s.t0 + 0.4; t < s.t1 - 0.2; t += r.range(0.5, 1.2)) put(chirp(0.03, r.range(1800, 2600), r.range(900, 1400), { h2: 0.1 }), t, { vol: 0.03, pan: r.range(-0.7, 0.7) });   // drips
      const t0 = s.t0 + 0.6, d = Math.min(3.0, s.t1 - t0 - 0.1); if (d > 0.5) { const n = Math.round(d * sr), z = oxNoise(fx, n, 'pink'), L = new Float32Array(n), R = new Float32Array(n);
        OXX.bq(z, 'bp', 320, 1.2, sr); for (let i = 0; i < n; i++) { const u = i / n, fl = 0.5 + 0.5 * Math.sin(2 * Math.PI * 25 * i / sr), e = Math.sin(Math.PI * u) ** 2 * fl, pan = -0.9 + 1.8 * u; L[i] = z[i] * e * Math.cos((pan + 1) * Math.PI / 4); R[i] = z[i] * e * Math.sin((pan + 1) * Math.PI / 4); }
        putLR([L, R], t0, { vol: 0.5 }); } }
    // the Apollo cabin: a closed room's hum, the air system, radio hiss
    { const n = Math.ceil((b - a) * sr), L = new Float32Array(n), R = new Float32Array(n); let p = 0;
      for (let i = 0; i < n; i++) { const t = a + i / sr; p += 2 * Math.PI * 120 / sr; const g = cabin(t) * 0.05 + shop(t) * 0.04 + sub(t) * 0.07; if (g < 1e-4) continue; const y = (Math.sin(p) + 0.5 * Math.sin(2 * p) + 0.25 * Math.sin(p / 2)) * g; L[i] = y; R[i] = y; }
      putLR([L, R], a, { vol: 0.5 }); }
    putLR(oxBed(fx, a, b, 'white', 1800, 7000, (t) => 0.05 * cabin(t), { wobble: 2, depth: 0.6 }), a, { vol: 0.5 });
    // the launch pad (hot Florida wind, a far generator) and Everest (a howling wind with a whistle in it)
    putLR(oxBed(fx, a, b, 'pink', 120, 1800, (t) => 0.4 * pad(t), { wobble: 0.8, depth: 0.4 }), a, { vol: 0.5 });
    putLR(oxBed(fx, a, b, 'pink', 250, 3200, (t) => 1.0 * peak(t), { wobble: 1.6, depth: 0.7 }), a, { vol: 0.5 });
    { const n = Math.ceil((b - a) * sr), z = oxNoise(fx, n), L = new Float32Array(n), R = new Float32Array(n); const curve = []; for (let k = 0; k <= 64; k++) curve.push(900 + 500 * Math.sin(k * 0.7) + 300 * Math.sin(k * 1.9));
      const y = oxSweep(z, sr, 'bandpass', 14, curve); for (let i = 0; i < n; i++) { const g = 0.5 * peak(a + i / sr); L[i] = y[i] * g; R[i] = y[i] * g * 0.8; } putLR([L, R], a, { vol: 0.5 }); }
    // the submarine: a deep hull hum
    putLR(oxBed(fx, a, b, 'brown', 25, 140, (t) => 1.2 * sub(t), { wobble: 0.2, depth: 0.2 }), a, { vol: 0.5 });
  } }

  // ================================================================ space
  { const sp = span('space'); if (sp) { const [a, b] = sp;
    const n = Math.ceil((b - a) * sr), L = new Float32Array(n), R = new Float32Array(n); let p1 = 0, p2 = 0;
    for (let i = 0; i < n; i++) { const t = a + i / sr, lv = P.space(t) * 0.15; p1 += 2 * Math.PI * 55 / sr; p2 += 2 * Math.PI * 82.6 / sr; L[i] = (Math.sin(p1) + 0.4 * Math.sin(p2)) * lv; R[i] = (Math.sin(p1 + 0.4) + 0.4 * Math.sin(p2 + 0.9)) * lv; }
    putLR([L, R], a, { vol: 0.5 });
    putLR(oxBed(fx, a, b, 'pink', 1500, 7000, (t) => 0.06 * P.space(t), { wobble: 0.3, depth: 0.5 }), a, { vol: 0.5 });
  } }
});
