/* =====================================================================
   SOUND · MUSIC — an original score, all synthesised (the earthquake film's music kit, renamed): string pads, a felt
   piano, glass bells, plucks, low drums, a synth pulse, the endless rise. It leads the mix.
   Its two ideas are the film's:
     the climb   every eight hours the whole score goes up a semitone, as the air fills with oxygen: D major on
                 Saturday morning, B by Tuesday, C at one hundred percent. Every hour's tick lands on a hit (the
                 narrated hours) or a single bell (the hours that pass in seconds).
     you         three notes rising (do, mi, sol: a breath in): the barbecue, the last ferry, the good news, the end.
   The plan:
     the open      one hundred percent: a vast hit and a held cluster, cut dead at the cut to normal air
     hours 0–3     D major, a Saturday morning (plucks, a light groove); "it never stops": a low pulse and a swell
     hours 4–9     the whoomp; the fat like fireworks; the bush catches: D minor, drums; the trucks; "Leave. Now.": the
                   drive; "the water": one open chord
     hours 10–13   the wharf; Black Summer (held, solemn); sunset: wide and sad; the bridge, the Opera House's tiles in
                   bells; out to sea
     hours 14–19   night: the swamp 300 million years ago (low, eerie); space: high and slow; lightning in bells; the
                   Amazon, Africa, India: three hits
     hours 20–28   a red sunrise; Bondi; plastic burns; the city burning: the heaviest drive so far
     hours 29–38   half the air: the piano alone; the night passes in a ticking pulse and the endless rise
     hours 39–47   Apollo 1 (strings only, no drums); "good news": major, high; Everest
     hours 48–73   it hurts to breathe (low, close); every continent (the big drive); the sealed places (a submarine,
                   the space station: thin and high); ships burning
     hours 74–79   ash like snow (bells falling); one hundred percent; the torch (the drive runs on to the lighter);
                   the lighter: everything stops; one bell
                   on the question; cut on the last frame
   ===================================================================== */

function oxMusicKit(ctx, K, dest) {
  if (K._music) return K._music;
  const fx = K.fx, r = new RNG(CONFIG.seed + 303), bus = ctx.createGain(), dry = ctx.createGain(); bus.connect(dest); dry.connect(dest); bus._oxFx = fx; dry._oxFx = fx;
  const hall = fx.ir(4.8, { bright: 0.5, damp: 2.5, shape: 2.0, pre: 0.025, seed: 71 }), wet = ctx.createGain(); wet.gain.value = 0.5;
  bus.connect(hall); hall.connect(wet); wet.connect(dest);
  const drumModes = (f) => [[f, 0.7, 1], [f * 1.51, 0.45, 0.5], [f * 1.99, 0.3, 0.35], [f * 2.44, 0.2, 0.2], [f * 3.1, 0.12, 0.12]];
  const drumBuf = (f, soft, dk) => {
    const key = 'drum' + f + '_' + soft + '_' + dk;
    if (!fx.cache[key]) {
      const y = fx.hit(drumModes(f).map(([a, tau, b]) => [a, tau * dk, b]), { width: 0.006 * soft, amp: 1, noise: 0.25, nlen: 0.02, nhp: 300, len: 3.2 * Math.max(dk, 0.3) });
      const pk = OXX.peak(y) || 1; for (let i = 0; i < y.length; i++) y[i] /= pk;
      fx.cache[key] = y;
    }
    return fx.cache[key];
  };
  const M = {
    bus, dry,
    piano: (t, n, vel, dur = 2.5, pan = 0, fade = 0.4) => {
      const b = fx.pianoBuf(oxMidi(n)), len = Math.min(b.length, Math.ceil((dur + fade + 0.05) * fx.sr));
      return fx.play(b.subarray(0, len), t, bus, { vol: vel * 0.34, pan, stop: t + dur + fade, fade });
    },
    bell: (t, n, vol, pan = 0) => fx.play(fx.bellBuf(oxMidi(n)), t, bus, { vol: vol * 0.25, pan }),
    // a plucked string (Karplus–Strong with a fractional delay, so it is in tune up high), cached per pitch
    pluck(t, n, vol, pan = 0, dec = 1.2) {
      const m = oxMidi(n), key = 'pl' + m + '_' + dec;
      if (!fx.cache[key]) {
        const sr = fx.sr, f = oxHz(m), P = sr / f, D = P - 0.5, len = Math.ceil(Math.min(4, dec * 1.1 + 0.2) * sr), y = new Float32Array(len), rr = new RNG(700 + m);
        const g = Math.pow(0.001, 1 / (f * dec)), nb = Math.ceil(P);
        let lp = 0;
        for (let i = 0; i < len; i++) {
          let ex = 0; if (i < nb) { lp += 0.55 * (rr.next() * 2 - 1 - lp); ex = lp; }
          const k = i - D, k0 = Math.floor(k), fr = k - k0, a = k0 >= 0 ? y[k0] : 0, b = k0 + 1 >= 0 ? y[k0 + 1] : 0, c = k0 - 1 >= 0 ? y[k0 - 1] : 0;
          y[i] = ex + g * 0.5 * ((a + (b - a) * fr) + (c + (a - c) * fr));
        }
        OXX.bq(y, 'lp', 5200, 0.7, sr); OXX.bq(y, 'hp', 60, 0.7, sr);
        const on = Math.round(0.002 * sr); for (let i = 0; i < len; i++) y[i] *= Math.min(1, i / on, (len - i) / (0.05 * sr));
        const pk = OXX.peak(y) || 1; for (let i = 0; i < len; i++) y[i] /= pk;
        fx.cache[key] = y;
      }
      return fx.play(fx.cache[key], t, bus, { vol: vol * 0.3, pan });
    },
    // a low drum (a timpani-like membrane): f the pitch, vol, soft = a wider mallet, dk = decay
    drum: (t, vol, f = 36.7, soft = 1, dk = 1) => fx.play(drumBuf(f, soft, dk), t, bus, { vol: vol * 0.5 }),
    // a short dry kick and a tick (the groove: these stay out of the hall)
    kick: (t, vol) => fx.play(drumBuf(49, 0.7, 0.32), t, dry, { vol: vol * 0.55 }),
    tick(t, vol, pan = 0) {
      if (!fx.cache.tick) { const n = Math.round(0.06 * fx.sr), y = fx.white(n); OXX.bq(y, 'hp', 6500, 0.7, fx.sr); for (let i = 0; i < n; i++) y[i] *= Math.exp(-i / (0.011 * fx.sr)); const pk = OXX.peak(y) || 1; for (let i = 0; i < n; i++) y[i] /= pk; fx.cache.tick = y; }
      return fx.play(fx.cache.tick, t, dry, { vol: vol * 0.12, pan });
    },
    // a held chord: o.att/rel (s), o.cut → o.cutTo by o.cutAt (Hz), o.keys [[t, level]], o.wave, o.vib (cents), o.pan,
    // o.bend [t, cents, s] (every note glides by `cents` from t over s)
    strings(t0, t1, notes, vol, o = {}) {
      // (synthesised here, not with oscillator nodes: see OxFx.play. Three lanes (left, centre, right), each a low-pass;
      // every note three detuned voices with a slow vibrato, one voice per lane)
      t0 = Math.max(0, t0); if (t1 - t0 < 0.1) return;
      const sr = fx.sr, att = Math.min(o.att || 1.0, (t1 - t0) * 0.45), rel = Math.min(o.rel || 1.2, (t1 - t0) * 0.45);
      const T1 = t1 + 0.05, n = Math.ceil((T1 - t0) * sr), keys = [[t0, 0], [t0 + att, vol * 0.11 * (o.keys ? o.keys[0][1] : 1)]];
      for (const [t, v] of (o.keys || [])) if (t > t0 + att && t < t1 - rel) keys.push([t, vol * 0.11 * v]);
      const vEnd = o.keys ? o.keys[o.keys.length - 1][1] : 1;
      keys.push([Math.max(t0 + att + 0.01, t1 - rel), vol * 0.11 * vEnd], [t1, 0]);
      const env = oxKeysFn(keys), cutAt = o.cutAt || (t1 - rel * 0.5), cut = (t) => (o.cutTo && t > t0 ? (o.cut || 1700) + ((o.cutTo) - (o.cut || 1700)) * Math.min(1, (t - t0) / Math.max(1e-3, cutAt - t0)) : (o.cut || 1700));
      const L = new Float32Array(n), R = new Float32Array(n), lane = new Float32Array(n), gn = 1 / Math.sqrt(notes.length), vibT = Math.min(1.5, (t1 - t0) * 0.6), vib = o.vib == null ? 7 : o.vib;
      const lanes = [-0.55, 0, 0.55];
      const voices = notes.map((nn) => [-7, 1, 6].map((d) => ({ f: oxHz(nn), det: d + r.range(-2, 2), lf: r.range(4.4, 5.4) })));
      for (let k = 0; k < 3; k++) {
        lane.fill(0);
        for (const vs of voices) { const v = vs[k], bend = o.bend;
          oxOscInto(lane, sr, o.wave || 'sawtooth', gn, (i) => { const t = t0 + i / sr; let f = v.f; if (bend && t > Math.max(t0, bend[0])) f *= Math.pow(2, (bend[1] / 1200) * Math.min(1, (t - Math.max(t0, bend[0])) / bend[2]));
            const vd = vib * Math.min(1, (t - t0) / vibT) * Math.sin(6.2832 * v.lf * (t - t0)); return f * Math.pow(2, (v.det + vd) / 1200); }); }
        OXX.lpRun(lane, sr, (i) => cut(t0 + i / sr), 0.6);
        const a = (Math.max(-1, Math.min(1, lanes[k] + (o.pan || 0))) + 1) * Math.PI / 4, gl = Math.cos(a), gr = Math.sin(a);
        for (let i = 0; i < n; i++) { const x = lane[i]; L[i] += x * gl; R[i] += x * gr; }
      }
      for (let i = 0; i < n; i++) { const e = env(t0 + i / sr); L[i] *= e; R[i] *= e; }
      fx.play(L, t0, bus, { xr: R });
    },
    // a chord progression: [[t0, notes], …] each held to the next; the last one ends at t1
    prog(steps, t1, vol, o = {}) {
      steps.forEach(([t0, notes], i) => { const last = i + 1 >= steps.length; M.strings(t0, last ? t1 : steps[i + 1][0] + 0.35, notes, vol, Object.assign({ att: 0.6, rel: 0.6 }, o, last && o.lastRel ? { rel: o.lastRel } : {})); });
    },
  };
  // the hall's return, so a dead stop can kill the tail too: kill(t, back) drops it at t and brings it back over 2 s from back
  M.kill = (t, back) => { wet.gain.setValueAtTime(0.5, t - 0.01); wet.gain.linearRampToValueAtTime(0, t + 0.12); wet.gain.setValueAtTime(0, back); wet.gain.linearRampToValueAtTime(0.5, back + 2); };
  return (K._music = M);
}

// a synth pulse: each step a short chord through a low-pass (cut → cutTo over the span); o.acc accents every n steps,
// o.ramp(u) the level over the span
function oxPulse(ctx, dest, t0, t1, notes, step, vol, o = {}) {
  // (synthesised here: see OxFx.play; dest carries its OxFx as _oxFx)
  if (t1 - t0 < step) return;
  const fx = dest._oxFx, sr = fx.sr; t0 = Math.max(0, t0);
  const n = Math.ceil((t1 + 0.1 - t0) * sr), y = new Float32Array(n);
  notes.forEach((nn, k) => { const f = oxHz(nn) * Math.pow(2, (k % 2 ? 6 : -6) / 1200); oxOscInto(y, sr, o.wave || 'sawtooth', 1, () => f); });
  const c0 = o.cut || 600, c1 = o.cutTo || o.cut || 600;
  OXX.lpRun(y, sr, (i) => c0 + (c1 - c0) * Math.min(1, i / ((t1 - t0) * sr)), o.q || 4);
  // each step: up in 6 ms, held to 12 ms, then an exponential fall (time constant step × decay) until the next step
  const tau = step * (o.decay || 0.28);
  for (let i = 0; i < n; i++) {
    const t = i / sr, k = Math.floor(t / step), u = t - k * step, ts = t0 + k * step;
    if (ts >= t1 - 0.01) { y[i] = 0; continue; }
    const acc = o.acc && k % o.acc === 0 ? 1.0 : 0.62, ramp = o.ramp ? o.ramp((ts - t0) / (t1 - t0)) : 1, v = vol * 0.05 * acc * ramp;
    y[i] *= u < 0.006 ? v * u / 0.006 : u < 0.012 ? v : v * Math.exp(-(u - 0.012) / tau);
  }
  fx.play(y, t0, dest, {});
}
// a band-limited oscillator (PolyBLEP saw / square, a triangle, a sine) added into y; f(i) its frequency at sample i
// (read every 32 samples)
function oxOscInto(y, sr, wave, amp, f) {
  let ph = 0, dt = f(0) / sr;
  const blep = (t, d) => (t < d ? (t /= d, t + t - t * t - 1) : t > 1 - d ? (t = (t - 1) / d, t * t + t + t + 1) : 0);
  for (let i = 0; i < y.length; i++) {
    if ((i & 31) === 0) dt = Math.min(0.45, f(i) / sr);
    let v;
    if (wave === 'sine') v = Math.sin(6.283185307 * ph);
    else if (wave === 'triangle') v = 1 - 4 * Math.abs(ph - 0.5);
    else if (wave === 'square') { v = ph < 0.5 ? 1 : -1; v += blep(ph, dt); let q = ph + 0.5; q -= Math.floor(q); v -= blep(q, dt); }
    else v = 2 * ph - 1 - blep(ph, dt);
    y[i] += v * amp;
    ph += dt; if (ph >= 1) ph -= 1;
  }
}
// a value through time from keys [[t, v], …] (linear between them, held outside)
function oxKeysFn(keys) {
  return (t) => { if (t <= keys[0][0]) return keys[0][1]; for (let i = 1; i < keys.length; i++) if (t <= keys[i][0]) { const [a, va] = keys[i - 1], [b, vb] = keys[i]; return b > a ? va + (vb - va) * (t - a) / (b - a) : vb; } return keys[keys.length - 1][1]; };
}
// the endless rise (a Shepard–Risset glissando): octave-spaced sines climbing for ever under a fixed loudness window
function oxShepard(fx, t0, t1, o = {}) {
  const sr = fx.sr, n = Math.ceil((t1 - t0) * sr), L = new Float32Array(n), R = new Float32Array(n), N = 9, f0 = 27.5;
  const c0 = Math.log2(o.centre || 330) - Math.log2(f0), sg = o.width || 1.25, rate = o.rate || (() => 1 / 26), env = o.env || (() => 1);
  const phL = new Float64Array(N), phR = new Float64Array(N), det = Math.pow(2, (o.det || 7) / 1200);
  let u = 0, eC = env(t0), rC = rate(t0);
  for (let i = 0; i < n; i++) {
    if ((i & 255) === 0) { const t = t0 + i / sr; eC = env(t); rC = rate(t); }
    u += rC / sr; const fr = u - Math.floor(u);
    let l = 0, rr = 0;
    for (let k = 0; k < N; k++) { const oc = k + fr, f = f0 * Math.pow(2, oc), a = Math.exp(-0.5 * Math.pow((oc - c0) / sg, 2)); phL[k] += 2 * Math.PI * f / sr; phR[k] += 2 * Math.PI * f * det / sr; l += a * Math.sin(phL[k]); rr += a * Math.sin(phR[k]); }
    L[i] = l * eC; R[i] = rr * eC;
  }
  return [L, R];
}


const OX_KEY = (h) => (h >= 79 ? 60 : 50 + Math.min(9, Math.floor(Math.max(0, h) / 8)));   // the key (MIDI) at story hour h
const OX_IV = { min: [-12, 0, 7, 12, 15], min9: [-12, 0, 7, 15, 22, 26], sus: [-12, 0, 7, 12, 14, 19], maj: [-12, 0, 7, 12, 16, 19], maj9: [-12, 0, 7, 16, 23, 26],
  six: [-16, -4, 3, 8, 12], four: [-7, 5, 12, 17, 20], five: [-5, 7, 14, 19], low: [-24, -17, -12], cl: [-12, 0, 1, 7, 8, 13], hi: [12, 19, 24, 26], six6: [-15, -3, 4, 9, 12] };
const OX_YOUM = [0, 4, 7];                                   // you: do, mi, sol (a breath in)
const OX_NARRATED = OXN.clips.map((c) => /^h(\d+)$/.exec(c.id)).filter(Boolean).map((m) => +m[1]);
window.OX_THEME = { key: [0, 8, 16, 24, 32, 40, 48, 56, 64, 72, 79].map(OX_KEY), iv: OX_IV, you: OX_YOUM, narrated: OX_NARRATED };

oxSound('music', 'score', function (ctx, bus, K) {
  const M = oxMusicKit(ctx, K, bus), fx = K.fx, END = OX.end;
  const W = (id, k = 0) => oxW(id, k), wd = (id, x, i = 0) => oxWord(id, x, i).start, B = (m) => oxShotOf(m).t0, T = (k) => oxTick(k), E = (id) => oxE_(id);
  const KY = (k) => OX_KEY(k);
  const ch = (k, iv, o = 0) => OX_IV[iv].map((x) => KY(k) + x + 12 * o);
  const hit = (t, v = 0.9, f = 36.7) => { M.drum(t, v, f, 1.1, 1.8); M.drum(t + 0.012, 0.5 * v, f * 1.5, 1.3, 1.0); };
  const stab = (t, t1, notes, v = 0.3) => { hit(t, 1.0, 29.1); M.strings(t, t1, notes, v, { att: 0.02, rel: 1.2, cut: 3200, cutTo: 800, cutAt: t1 }); };
  const rise = (t0, t1, lvl, rate, centre = 360) => { const e = (t) => lvl * oxEv(t, t0, t0 + 2) * (1 - oxEv(t, t1 - 0.25, t1)); const [Lx, Rx] = oxShepard(fx, t0, t1, { rate: () => rate, env: e, centre, width: 1.3 }); fx.play(Lx, t0, M.bus, { xr: Rx, vol: 1 }); };
  const arp = (t0, t1, notes, step, vol, o = {}) => { let i = 0; for (let t = t0; t < t1 - 0.02; t += step, i++) M.pluck(t, notes[i % notes.length], vol * (i % (o.acc || 4) === 0 ? 1 : 0.72) * (o.ramp ? o.ramp((t - t0) / (t1 - t0)) : 1), (i % 2 ? 0.3 : -0.3) * (o.spread ?? 1), o.dec || 1.2); };
  const groove = (t0, t1, beat, vol, o = {}) => { let i = 0; for (let t = t0; t < t1 - 0.05; t += beat / 2, i++) { const g = vol * (o.ramp ? o.ramp((t - t0) / (t1 - t0)) : 1); if (i % 4 === 0 || (o.four && i % 2 === 0)) M.kick(t, g); if (o.ticks !== false) M.tick(t, g * (i % 2 ? 0.55 : 0.8), i % 2 ? 0.3 : -0.3); if (o.tom && i % 8 === 6) M.drum(t, g * 0.5, 55, 1.2, 0.5); } };
  const you = (t, k, o = {}) => OX_YOUM.forEach((x, i) => M.piano(t + i * (o.gap || 0.62), KY(k) + 12 + x + (o.minor && x === 4 ? -1 : 0), (o.vel || 0.36) * (i ? 0.9 : 1), o.dur || 3, [-0.2, 0.2, 0][i]));
  const clock = (t0, t1, step, vol, o = {}) => { let i = 0; for (let t = t0; t < t1 - 0.02; t += step, i++) M.tick(t, vol * (i % 2 ? 0.7 : 1) * (o.ramp ? o.ramp((t - t0) / (t1 - t0)) : 1), i % 2 ? 0.25 : -0.25); };
  const roll = (t0, t1, vol, f = 36.7) => { for (let t = t0, i = 0; t < t1; i++) { const u = (t - t0) / Math.max(0.01, t1 - t0); M.drum(t, vol * (0.25 + 0.75 * u), f, 1.4, 0.35); t += 0.16 - 0.1 * u; } };
  const pulse = (t0, t1, notes, step, vol, o) => oxPulse(ctx, M.bus, t0, t1, notes, step, vol, o);
  // an hour lands. Narrated hours: a hit, a low stab in the key, the breath motif (a note, then a semitone up);
  // the hours that pass in seconds: one bell, a little higher each time
  const tickHit = (k, o = {}) => {
    const t = T(k), v = Math.min(1, 0.55 + 0.006 * k);
    hit(t, v, 29.1); M.drum(t + 0.02, 0.55 * v, 36.7 * Math.pow(2, (KY(k) - 50) / 12), 1.2, 1.6);
    M.strings(t, t + (o.hold || 4.0), ch(k, 'low'), 0.22 + 0.001 * k, { att: 0.02, rel: 2.2, cut: 420, cutTo: 160 });
    M.strings(t, t + (o.hold || 4.0), ch(k, o.major ? 'maj' : 'min', 1), 0.09 + 0.0008 * k, { att: 0.02, rel: 2.0, cut: 3400, cutTo: 700, cutAt: t + (o.hold || 4.0) });
    M.piano(t + 0.02, KY(k) + 24, 0.28, 2.5, -0.2); M.piano(t + 0.36, KY(k) + 25, 0.32, 3.2, 0.2);
    M.bell(t + 0.38, KY(k) + 37, 0.12, 0.3);
    if (o.rollIn !== false) roll(t - 1.4, t - 0.05, 0.2 + 0.002 * k, 36.7);
  };
  const blip = (k, v = 0.1) => { const t = T(k); M.bell(t, KY(k) + 31 + (k % 3) * 2, v, ((k * 0.37) % 1.2) - 0.6); M.kick(t, 0.22); };
  for (let k = 1; k <= OX.last; k++) if (OX_NARRATED.includes(k)) tickHit(k, { hold: k === 11 || k === 42 ? 3 : 4, major: k === 42 }); else blip(k, k > 28 ? 0.08 : 0.1);

  // ================================================================== the open: one hundred percent, cut at the cut
  { const tc = T(0) - 0.02, k = 79;
    hit(0.02, 1.0, 27.5); M.drum(0.03, 0.7, 41.2, 1.2, 1.6);
    M.strings(0.02, tc, ch(k, 'cl'), 0.24, { att: 0.03, rel: 0.06, cut: 2600, cutTo: 1200, cutAt: tc });
    M.strings(0.02, tc, ch(k, 'low'), 0.24, { att: 0.03, rel: 0.06, cut: 240 });
    M.strings(0.1, tc, ch(k, 'hi', 1), 0.06, { att: 0.5, rel: 0.06, cut: 6000, wave: 'triangle', vib: 9 });
    M.bell(0.05, KY(k) + 36, 0.18, -0.2); M.piano(0.03, KY(k) - 12, 0.32, 2.5);
    const fl = B('openFlash'); hit(fl + 0.05, 1.0, 27.5); rise(0.02, tc + 0.02, 0.06, 1 / 3, 500);
    M.kill(tc + 0.01, tc + 0.6); }

  // ================================================================== hours 0–3: D major, a Saturday morning
  { const k = 0, a = T(0) + 0.05, rl = W('rule'), nv = W('never'), t1 = T(1);
    M.piano(a, KY(0), 0.32, 3.2, -0.1); M.bell(a + 0.05, KY(0) + 31, 0.12, 0.2);
    M.prog([[W('h0'), ch(k, 'maj9')], [W('sydney'), ch(k, 'six')], [wd('sydney', "you're"), ch(k, 'four')], [W('fifth'), ch(k, 'maj')], [W('nitrogen'), ch(k, 'six6')], [wd('nitrogen', 'except'), ch(k, 'sus')]], rl - 0.05, 0.14, { cut: 1500, wave: 'triangle', vib: 4, lastRel: 0.3 });
    arp(W('sydney'), rl - 0.1, [KY(0) + 12, KY(0) + 19, KY(0) + 16, KY(0) + 19, KY(0) + 24, KY(0) + 19, KY(0) + 16, KY(0) + 19], 0.3, 0.28, { ramp: (u) => 0.6 + 0.4 * Math.min(1, u * 3) });
    groove(W('sydney') + 1.2, wd('nitrogen', 'except') - 0.1, 0.6, 0.26, { ramp: (u) => 0.5 + 0.5 * Math.min(1, u * 2) });
    you(wd('sydney', 'barbecue') + 0.5, 0, { vel: 0.3, gap: 0.55 });
    // "Except keep fires calm.": a hush
    M.strings(wd('nitrogen', 'except'), rl, ch(k, 'sus', 1), 0.08, { att: 0.3, rel: 0.4, cut: 1200, wave: 'triangle' });
    // the rule: the breath motif, one step up; "and it never stops": a low pulse and a swell to hour one
    { const r1 = wd('rule', 'one'); M.piano(r1, KY(0) + 24, 0.3, 2, -0.2); M.piano(r1 + 0.4, KY(0) + 25, 0.34, 2.5, 0.2); M.bell(r1 + 0.42, KY(0) + 37, 0.1, 0.3); }
    M.strings(rl - 0.05, t1, ch(k, 'low'), 0.18, { att: 0.2, rel: 0.4, cut: 260 });
    M.strings(nv, t1, ch(k, 'cl'), 0.16, { att: 1.0, rel: 0.05, cut: 700, cutTo: 2600 });
    pulse(rl, t1 - 0.05, [38, 45], 0.5, 0.45, { cut: 260, cutTo: 700, acc: 2, decay: 0.4, ramp: (u) => 0.5 + 0.5 * u });
    rise(nv, t1 - 0.02, 0.045, 1 / 5, 420); }
  { const k = 1, t2 = T(2);   // hour 1: nothing yet; the candle
    M.prog([[T(1) + 1.2, ch(k, 'maj')], [W('feel'), ch(k, 'six6')], [wd('feel', 'blood'), ch(k, 'four')], [W('candle'), ch(k, 'sus')]], t2 - 0.1, 0.13, { cut: 1300, wave: 'triangle', vib: 4, lastRel: 0.3 });
    arp(T(1) + 1.2, W('candle') - 0.2, [KY(k) + 12, KY(k) + 16, KY(k) + 19, KY(k) + 24], 0.4, 0.22);
    M.bell(wd('candle', 'does') + 0.05, KY(k) + 36, 0.13, 0.2); M.bell(wd('candle', 'does') + 0.45, KY(k) + 43, 0.09, -0.2); }
  { const k = 2, t3 = T(3);   // hour 2: the match flares
    M.prog([[T(2) + 1.2, ch(k, 'maj9')], [W('match'), ch(k, 'four')], [wd('match', 'flares'), ch(k, 'sus')]], t3 - 0.1, 0.14, { cut: 1500, wave: 'triangle', lastRel: 0.3 });
    groove(T(2) + 1.2, t3 - 0.2, 0.6, 0.26);
    const fl = wd('match', 'flares'); ['A5', 'D6', 'F#6', 'A6'].forEach((n, i) => M.bell(fl + 0.05 + 0.05 * i, n, 0.09, -0.4 + 0.27 * i)); }
  { const k = 3, t4 = T(4);   // hour 3: the spark experiment (+70 %): the pulse quickens
    M.prog([[T(3) + 1.0, ch(k, 'six')], [W('spark'), ch(k, 'maj')], [wd('spark', 'seventy'), ch(k, 'sus')]], t4 - 0.1, 0.15, { cut: 1100, cutTo: 2200, lastRel: 0.2 });
    pulse(W('spark'), t4 - 0.05, [KY(k) - 12, KY(k) - 5], 0.3, 0.45, { cut: 400, cutTo: 1400, acc: 4, decay: 0.3, ramp: (u) => 0.5 + 0.5 * u });
    groove(W('spark'), t4 - 0.1, 0.6, 0.32, { ramp: (u) => 0.6 + 0.4 * u });
    stab(wd('spark', 'seventy'), wd('spark', 'seventy') + 2, ch(k, 'four'), 0.12); }

  // ================================================================== hours 4–9: the barbecue goes up; the bush; the street leaves
  { const k = 4, wh = OX_YT.whoomp, t5 = T(5);
    M.prog([[T(4) + 1.0, ch(k, 'maj')], [W('lunch'), ch(k, 'four')], [wd('lunch', 'lights'), ch(k, 'sus')]], wh - 0.02, 0.15, { cut: 1500, lastRel: 0.05 });
    groove(T(4) + 1.0, wh - 0.3, 0.6, 0.3);
    // the whoomp: a hit and a dead stop, then a little comic pluck for the eyebrows
    M.kill(wh - 0.02, wh + 1.5); hit(wh, 1.0, 27.5); M.strings(wh, wh + 2.4, ch(k, 'cl'), 0.16, { att: 0.02, rel: 1.6, cut: 2600, cutTo: 500 });
    [0, 0.25, 0.5].forEach((d, i) => M.pluck(wd('brows', 'eyebrows') + 0.25 + d, KY(k) + 19 - 3 * i, 0.26, [-0.3, 0.3, 0][i], 0.5));
    // the fat like fireworks: bright bells, a tick groove
    M.prog([[W('fat'), ch(k, 'six')], [wd('fat', 'firework'), ch(k, 'sus')]], t5 - 0.1, 0.16, { cut: 1300, cutTo: 2400, lastRel: 0.2 });
    for (let i = 0; i < 12; i++) M.bell(wd('fat', 'firework') + 0.1 + i * 0.13, KY(k) + [31, 36, 34, 38][i % 4] + (i > 6 ? 5 : 0), 0.05, Math.sin(i * 2.1) * 0.7);
    groove(W('fat'), t5 - 0.1, 0.5, 0.34, { tom: true }); }
  { const k = 5, t6 = T(6);   // hour 5: wool doesn't put itself out any more
    M.prog([[T(5) + 1.0, ch(k, 'six')], [W('wool'), ch(k, 'min')], [wd('wool', 'not'), ch(k, 'cl')]], t6 - 0.1, 0.17, { cut: 1100, cutTo: 2200, lastRel: 0.2 });
    pulse(T(5) + 1.0, t6 - 0.05, [KY(k) - 12, KY(k) - 5], 0.4, 0.45, { cut: 400, cutTo: 1000, acc: 2, decay: 0.3 });
    stab(wd('wool', 'not') + 0.05, wd('wool', 'not') + 2.2, ch(k, 'low'), 0.14); }
  { const k = 6, t7 = T(7), tr = OX_YT.torch;   // hour 6: the leaves, the gum tree goes up like a torch, the bush
    M.prog([[T(6) + 1.0, ch(k, 'min')], [W('leaves'), ch(k, 'six')], [W('gum'), ch(k, 'min9')], [wd('gum', 'torches'), ch(k, 'cl')]], W('bush'), 0.2, { cut: 1100, cutTo: 2600, lastRel: 0.1 });
    pulse(T(6) + 1.0, tr - 0.05, [KY(k) - 12, KY(k) - 5], 0.3, 0.5, { cut: 400, cutTo: 1600, acc: 4, decay: 0.28, ramp: (u) => 0.5 + 0.5 * u });
    roll(tr - 1.5, tr - 0.05, 0.4); hit(tr, 1.0, 27.5);
    // "And behind the fence, there's a whole national park.": the drums come in, minor
    M.prog([[W('bush'), ch(k, 'min')], [wd('bush', 'national'), ch(k, 'cl')], [B('guestsRun'), ch(k, 'min9')]], t7 - 0.1, 0.24, { cut: 1300, cutTo: 3000, lastRel: 0.1 });
    groove(W('bush'), t7 - 0.1, 0.5, 0.6, { four: true, tom: true });
    arp(W('bush'), t7 - 0.1, [KY(k) + 12, KY(k) + 15, KY(k) + 19, KY(k) + 22, KY(k) + 19, KY(k) + 15], 0.125, 0.28, { acc: 6, dec: 0.5 });
    pulse(W('bush'), t7 - 0.05, [KY(k) - 12, KY(k) - 5, KY(k)], 0.25, 0.6, { cut: 600, cutTo: 2400, acc: 2, decay: 0.26 });
    rise(B('guestsRun'), t7 - 0.02, 0.05, 1 / 5, 440); }
  { const k = 7, t8 = T(8);   // hour 7: the fire brigade; their suits can burn; they can't get close
    M.prog([[T(7) + 1.0, ch(k, 'min')], [W('trucks'), ch(k, 'six')], [W('suits'), ch(k, 'min9')], [wd('suits', 'above'), ch(k, 'cl')], [W('back'), ch(k, 'min')]], t8 - 0.1, 0.22, { cut: 1200, cutTo: 2600, lastRel: 0.2 });
    groove(T(7) + 1.0, wd('suits', 'above') - 0.2, 0.6, 0.5, { tom: true });
    stab(wd('suits', 'above'), wd('suits', 'above') + 3, ch(k, 'low'), 0.18);
    pulse(wd('suits', 'above'), t8 - 0.05, [KY(k) - 12, KY(k) - 5], 0.3, 0.5, { cut: 400, cutTo: 1400, acc: 2, decay: 0.3 });
    rise(W('back'), t8 - 0.02, 0.045, 1 / 6, 420); }
  { const k = 8, t9 = T(9), lv = wd('leave', 'now');   // hour 8 (E♭): "Leave. Now.": the drive; "the water": one open chord
    M.prog([[T(8) + 0.8, ch(k, 'min')], [W('leave'), ch(k, 'six')]], lv, 0.22, { cut: 1300, cutTo: 2600, lastRel: 0.05 });
    hit(lv, 0.9); groove(lv, W('water') - 0.2, 0.5, 0.62, { four: true, tom: true });
    pulse(lv, W('water') - 0.1, [KY(k) - 12, KY(k) - 5, KY(k)], 0.25, 0.6, { cut: 700, cutTo: 2400, acc: 2, decay: 0.26 });
    M.prog([[lv, ch(k, 'min')], [lv + 1.6, ch(k, 'four')]], W('water'), 0.22, { cut: 1600, lastRel: 0.2 });
    M.strings(W('water'), wd('water', 'water') + 0.1, ch(k, 'sus'), 0.12, { att: 0.4, rel: 0.2, cut: 1000 });
    const ww = wd('water', 'water'); M.strings(ww, t9 + 0.5, ch(k, 'maj9'), 0.22, { att: 0.3, rel: 1.5, cut: 3000, vib: 6 });
    M.strings(ww + 0.2, t9, [KY(k) + 28, KY(k) + 31, KY(k) + 35], 0.05, { att: 1.5, rel: 1.0, cut: 7000, wave: 'triangle', vib: 8 });
    you(ww + 0.3, k, { vel: 0.34, gap: 0.6 }); groove(ww + 0.5, t9 - 0.1, 0.5, 0.45, { four: true }); }
  { const k = 9, t10 = T(10);   // hour 9: green grass burns
    M.prog([[T(9) + 1.0, ch(k, 'min')], [W('green'), ch(k, 'cl')], [wd('green', 'catch'), ch(k, 'min9')]], t10 - 0.1, 0.24, { cut: 1300, cutTo: 3000, lastRel: 0.1 });
    groove(T(9) + 1.0, t10 - 0.1, 0.5, 0.62, { four: true, tom: true });
    pulse(T(9) + 1.0, t10 - 0.05, [KY(k) - 12, KY(k) - 5, KY(k)], 0.25, 0.6, { cut: 600, cutTo: 2600, acc: 2, decay: 0.26 });
    stab(wd('green', 'catch'), wd('green', 'catch') + 2.5, ch(k, 'low'), 0.18); rise(W('green'), t10 - 0.02, 0.05, 1 / 5, 440); }

  // ================================================================== hours 10–13: the wharf, sunset, the last ferry, the harbour
  { const k = 10, t11 = T(11);
    M.prog([[T(10) + 0.8, ch(k, 'min')], [W('wharf'), ch(k, 'six')]], W('black'), 0.2, { cut: 1300, lastRel: 0.3 });
    groove(T(10) + 0.8, W('black') - 0.3, 0.6, 0.45, { tom: true });
    // Black Summer: held, solemn (no drums); "In normal air." alone
    M.prog([[W('black'), ch(k, 'min9')], [wd('black', 'black'), ch(k, 'six')], [wd('black', 'united'), ch(k, 'four')]], wd('black', 'in', 1) - 0.1, 0.18, { cut: 900, wave: 'triangle', vib: 3, lastRel: 0.3 });
    M.piano(wd('black', 'normal') - 0.05, KY(k), 0.3, 3); M.bell(wd('black', 'air') + 0.1, KY(k) + 31, 0.1, 0);
    M.strings(wd('black', 'normal'), t11, ch(k, 'low'), 0.14, { att: 0.5, rel: 0.4, cut: 240 }); }
  { const k = 11, t14 = T(14);   // sunset: wide and sad; the ferry; the bridge; the tiles; out to sea
    M.prog([[T(11) + 0.6, ch(k, 'maj9')], [W('ferry'), ch(k, 'six')], [B('ferryLeave'), ch(k, 'four')], [W('bridge'), ch(k, 'maj')], [B('bridgeWide'), ch(k, 'six6')], [W('opera'), ch(k, 'maj9')], [wd('opera', 'tiles', 1), ch(k, 'four')], [W('sea'), ch(k, 'sus')], [B('seaBehind'), ch(k, 'six')]], t14 - 0.1, 0.22, { cut: 2200, vib: 6, lastRel: 0.3 });
    M.strings(T(11) + 1, W('sea'), [KY(k) + 28, KY(k) + 31, KY(k) + 35], 0.05, { att: 3, rel: 2, cut: 7000, wave: 'triangle', vib: 8 });
    you(W('ferry') + 0.2, k, { vel: 0.38, gap: 0.7, dur: 4 });
    groove(W('ferry') + 1.4, W('opera') - 0.2, 0.8, 0.38);
    // the Opera House: a million tiles in bells
    { const t0 = wd('opera', 'million'); for (let i = 0; i < 40; i++) M.bell(t0 + i * 0.035, KY(k) + [31, 35, 38, 43][i % 4] + (i % 9 === 0 ? 12 : 0), 0.022 + 0.0015 * i, -0.8 + 0.04 * i); }
    you(wd('opera', 'burn') + 0.4, k, { vel: 0.3, gap: 0.6 });
    pulse(W('sea'), t14 - 0.05, [KY(k) - 12, KY(k) - 5], 0.5, 0.42, { cut: 300, cutTo: 900, acc: 2, decay: 0.4 });
    rise(B('seaBehind'), t14 - 0.02, 0.04, 1 / 7, 400); }

  // ================================================================== hours 14–19: night; 300 million years ago; space
  { const k = 14, t16 = T(16);
    // the swamp: low and eerie, a tremolo of insect wings
    M.strings(W('carbon') - 0.2, W('slow'), ch(k, 'low'), 0.18, { att: 1.5, rel: 1.0, cut: 220 });
    M.prog([[W('carbon'), ch(k, 'min9')], [wd('carbon', 'three'), ch(k, 'cl')], [W('insects'), ch(k, 'min')], [wd('insects', 'millipedes'), ch(k, 'six')]], W('slow'), 0.16, { cut: 800, cutTo: 1600, wave: 'triangle', vib: 10, lastRel: 0.6 });
    pulse(W('insects'), wd('insects', 'millipedes'), ch(k, 'min', 1), 0.05, 0.22, { cut: 2600, acc: 1, decay: 0.6, wave: 'sawtooth' });
    for (let i = 0; i < 8; i++) M.drum(wd('insects', 'millipedes') + 0.2 + i * 0.22, 0.18, 61, 1.1, 0.25);
    // "Nothing's getting bigger tonight.": a hush, the night pulse
    M.strings(W('slow'), t16, ch(k, 'sus', 1), 0.08, { att: 0.6, rel: 0.5, cut: 1000, wave: 'triangle' });
    M.piano(wd('slow', 'tonight'), KY(k) + 12, 0.28, 3); M.piano(wd('slow', 'tonight') + 0.5, KY(k) + 19, 0.24, 3);
    pulse(B('moth'), t16 - 0.05, [KY(k) - 12, KY(k) - 5], 0.6, 0.38, { cut: 260, cutTo: 700, acc: 2, decay: 0.45 });
    rise(B('nightCoast'), t16 - 0.02, 0.04, 1 / 8, 380); }
  { const k = 16, t20 = T(20);   // space (E): high and slow; lightning in bells; three hits for three names
    M.prog([[T(16) + 0.5, ch(k, 'sus')], [W('glow'), ch(k, 'min9')], [W('lightning'), ch(k, 'six')], [wd('lightning', 'more'), ch(k, 'cl')]], W('names'), 0.18, { cut: 2400, wave: 'triangle', vib: 7, lastRel: 0.2 });
    M.strings(W('glow'), W('names'), ch(k, 'hi', 1), 0.06, { att: 1.5, rel: 0.5, cut: 7000, wave: 'triangle', vib: 9 });
    { const r = new RNG(CONFIG.seed + 61); for (let t = W('lightning'); t < W('names') - 0.3; t += r.range(0.12, 0.4)) M.bell(t, KY(k) + 36 + r.int(0, 7), 0.03 + 0.03 * oxEv(t, W('lightning'), W('names')), r.range(-0.8, 0.8)); }
    pulse(wd('lightning', 'more'), W('names'), [KY(k) - 12, KY(k) - 5], 0.25, 0.5, { cut: 400, cutTo: 1800, acc: 4, decay: 0.28, ramp: (u) => 0.5 + 0.5 * u });
    ['amazon', 'africa', 'india'].forEach((w, i) => stab(wd('names', w), wd('names', w) + 1.2 + (i === 2 ? 2 : 0), ch(k, i === 1 ? 'cl' : 'low'), 0.16));
    M.prog([[wd('names', 'india') + 1, ch(k, 'min')], [B('deckNight'), ch(k, 'six')]], t20 - 0.1, 0.2, { cut: 900, cutTo: 2400, lastRel: 0.2 });
    groove(wd('names', 'india') + 1, t20 - 0.1, 0.6, 0.5, { tom: true });
    rise(B('deckNight'), t20 - 0.02, 0.045, 1 / 6, 420); }

  // ================================================================== hours 20–28: a red sunrise; Bondi; the city burning
  { const k = 20, t24 = T(24);
    M.prog([[T(20) + 0.8, ch(k, 'min')], [wd('red', 'red'), ch(k, 'cl')], [W('lighters'), ch(k, 'six')], [W('bondi'), ch(k, 'four')], [wd('bondi', 'sand', 1), ch(k, 'maj')], [B('bondiSmoke'), ch(k, 'min9')]], t24 - 0.1, 0.22, { cut: 1300, cutTo: 2600, lastRel: 0.2 });
    stab(wd('red', 'red'), wd('red', 'red') + 3, ch(k, 'low'), 0.18);
    // the lighters into the bucket: plucks, one per lighter
    for (let i = 0; i < 6; i++) M.pluck(wd('lighters', 'lighters') + 0.3 + i * 0.28, KY(k) + 24 - (i % 3) * 2, 0.18, (i % 2 ? 0.3 : -0.3), 0.4);
    groove(W('bondi'), t24 - 0.1, 0.6, 0.5, { tom: true });
    pulse(W('bondi'), t24 - 0.05, [KY(k) - 12, KY(k) - 5], 0.3, 0.5, { cut: 400, cutTo: 1400, acc: 2, decay: 0.3 });
    rise(B('bondiSmoke'), t24 - 0.02, 0.045, 1 / 6, 420); }
  { const k = 24, t29 = T(29), cb = wd('city', 'burning');   // F: plastic burns; "behind you, the city is burning": the heaviest drive so far
    M.prog([[T(24) + 0.8, ch(k, 'min')], [W('pvc'), ch(k, 'six')], [wd('pvc', 'burns'), ch(k, 'cl')]], W('city'), 0.22, { cut: 1200, cutTo: 2600, lastRel: 0.1 });
    groove(T(24) + 0.8, W('city') - 0.2, 0.6, 0.5, { tom: true });
    roll(W('city') - 0.2, cb, 0.4); hit(cb, 1.0, 27.5);
    M.prog([[cb, ch(k, 'min')], [B('turnCity') + 1.5, ch(k, 'six')], [B('cityTowers'), ch(k, 'cl')]], t29 - 0.1, 0.27, { cut: 1600, cutTo: 3400, lastRel: 0.2 });
    groove(cb, t29 - 0.3, 0.5, 0.68, { four: true, tom: true });
    arp(cb, t29 - 0.3, [KY(k) + 12, KY(k) + 15, KY(k) + 19, KY(k) + 24, KY(k) + 19, KY(k) + 15], 0.125, 0.3, { acc: 6, dec: 0.5 });
    pulse(cb, t29 - 0.1, [KY(k) - 12, KY(k) - 5, KY(k)], 0.25, 0.64, { cut: 700, cutTo: 3000, acc: 2, decay: 0.26 });
    rise(B('cityTowers'), t29 - 0.02, 0.055, 1 / 4, 460); }

  // ================================================================== hours 29–38: half the air; the night passes
  { const k = 29, t39 = T(39);
    M.kill(T(29) + 0.02, T(29) + 3);
    M.strings(T(29) + 0.3, W('lungs') + 4, ch(k, 'low'), 0.12, { att: 1.5, rel: 1.0, cut: 200 });
    M.strings(W('half'), W('lungs') + 4, ch(k, 'min9', 1), 0.07, { att: 2, rel: 1.5, cut: 900, wave: 'triangle', vib: 3 });
    M.piano(W('half') + 0.1, KY(k) + 12, 0.3, 3); M.piano(wd('half', 'oxygen'), KY(k) + 15, 0.26, 3);
    M.piano(wd('hospital', 'while') + 0.3, KY(k) + 19, 0.28, 3); M.piano(wd('lungs', 'lungs') + 0.4, KY(k) + 13, 0.3, 4);
    // the night passes: hours tick by every 2.7 s: a ticking pulse and the endless rise
    const n0 = B('droneNight');
    clock(n0, t39 - 0.05, 0.5, 0.6, { ramp: (u) => 0.4 + 0.6 * u });
    M.prog([[n0, ch(k, 'min')], [n0 + 2, ch(k, 'six')], [B('deckSleep'), ch(k, 'cl')], [B('deckSleep') + 2.5, ch(k + 3, 'min')]], t39 - 0.1, 0.18, { cut: 700, cutTo: 2000, lastRel: 0.2 });
    pulse(n0, t39 - 0.05, [KY(k) - 12, KY(k) - 5], 0.5, 0.5, { cut: 300, cutTo: 900, acc: 2, decay: 0.35, ramp: (u) => 0.5 + 0.5 * u });
    rise(n0, t39 - 0.02, 0.045, 1 / 9, 380); }

  // ================================================================== hours 39–47: Apollo 1 (strings only); the good news; Everest
  { const k = 39, t42 = T(42);
    M.strings(T(39) + 0.5, W('apollo'), ch(k, 'min'), 0.14, { att: 1, rel: 0.6, cut: 1000 });
    M.prog([[W('apollo'), ch(k, 'min9')], [wd('apollo', 'killed'), ch(k, 'six')], [wd('apollo', 'capsule'), ch(k, 'four')], [W('nasa'), ch(k, 'sus')], [wd('nasa', 'sixty'), ch(k, 'min')], [wd('nasa', "that's"), ch(k, 'cl')]], B('nightDeck2'), 0.16, { cut: 900, wave: 'triangle', vib: 3, lastRel: 0.8 });
    M.bell(wd('apollo', 'three') + 0.1, KY(k) + 31, 0.09, -0.3); M.bell(wd('apollo', 'three') + 0.5, KY(k) + 31, 0.08, 0); M.bell(wd('apollo', 'three') + 0.9, KY(k) + 31, 0.07, 0.3);
    stab(wd('nasa', 'breathing') + 0.2, wd('nasa', 'breathing') + 2.6, ch(k, 'low'), 0.14);
    pulse(B('nightDeck2'), t42 - 0.05, [KY(k) - 12, KY(k) - 5], 0.5, 0.42, { cut: 300, cutTo: 800, acc: 2, decay: 0.4 }); }
  { const k = 42, t48 = T(48), g = wd('good', 'good');   // G: good news (major, high); Everest
    M.prog([[T(42) + 0.8, ch(k, 'min')]], W('good') - 0.1, 0.14, { cut: 900, lastRel: 0.1 });
    M.prog([[g, ch(k, 'maj9')], [W('everest'), ch(k, 'six6')], [wd('everest', 'oxygen'), ch(k, 'four')], [wd('everest', 'beach'), ch(k, 'maj')], [B('everest2'), ch(k, 'sus')]], B('deckMorning'), 0.2, { cut: 2600, vib: 6, lastRel: 1.2 });
    M.strings(g + 0.3, B('deckMorning'), [KY(k) + 28, KY(k) + 31, KY(k) + 35], 0.05, { att: 2, rel: 1.5, cut: 7000, wave: 'triangle', vib: 8 });
    you(g + 0.2, k, { vel: 0.36, gap: 0.6 }); arp(W('everest'), B('deckMorning'), [KY(k) + 12, KY(k) + 16, KY(k) + 19, KY(k) + 24], 0.3, 0.22);
    M.prog([[B('deckMorning'), ch(k, 'min')], [B('deckMorning') + 1.8, ch(k, 'six')]], t48 - 0.1, 0.16, { cut: 900, cutTo: 1600, lastRel: 0.2 });
    pulse(B('deckMorning'), t48 - 0.05, [KY(k) - 12, KY(k) - 5], 0.5, 0.42, { cut: 300, cutTo: 900, acc: 2, decay: 0.4 }); }

  // ================================================================== hours 48–73: it hurts to breathe; every continent; ships
  { const k = 48, t55 = T(55);
    M.strings(T(48) + 0.5, B('coughWide'), ch(k, 'low'), 0.14, { att: 1.5, rel: 1.0, cut: 220 });
    M.prog([[T(48) + 0.5, ch(k, 'min9')], [W('cough'), ch(k, 'cl')], [wd('cough', 'chest'), ch(k, 'min')]], B('coughWide'), 0.13, { cut: 700, wave: 'triangle', vib: 3, lastRel: 0.6 });
    M.piano(wd('cough', 'chest'), KY(k) + 13, 0.28, 3);
    M.prog([[B('coughWide'), ch(k, 'six')], [B('coughWide') + 2, ch(k, 'cl')]], t55 - 0.1, 0.18, { cut: 800, cutTo: 2000, lastRel: 0.2 });
    pulse(B('coughWide'), t55 - 0.05, [KY(k) - 12, KY(k) - 5], 0.3, 0.5, { cut: 300, cutTo: 1200, acc: 2, decay: 0.3, ramp: (u) => 0.5 + 0.5 * u });
    rise(B('coughWide'), t55 - 0.02, 0.045, 1 / 4, 420); }
  { const k = 55, t66 = T(66);   // every continent: the big drive (A♭ → A at hour 56)
    hit(wd('continents', 'every') - 0.05, 0.9);
    M.prog([[T(55) + 0.8, ch(k, 'min')], [W('continents'), ch(k, 'six')], [wd('continents', 'antarctica'), ch(k, 'cl')], [B('continents2'), ch(k, 'min9')]], W('normal') - 0.2, 0.26, { cut: 1600, cutTo: 3200, lastRel: 0.2 });
    groove(T(55) + 0.8, W('normal') - 0.4, 0.5, 0.66, { four: true, tom: true });
    arp(T(55) + 0.8, W('normal') - 0.4, [KY(k) + 12, KY(k) + 15, KY(k) + 19, KY(k) + 24, KY(k) + 19, KY(k) + 15], 0.125, 0.28, { acc: 6, dec: 0.5 });
    pulse(T(55) + 0.8, W('normal') - 0.3, [KY(k) - 12, KY(k) - 5, KY(k)], 0.25, 0.6, { cut: 600, cutTo: 2800, acc: 2, decay: 0.26 });
    // the sealed places: thin and high (a submarine, the space station)
    M.strings(W('normal'), B('night60'), ch(56, 'hi', 1), 0.07, { att: 0.8, rel: 0.5, cut: 6000, wave: 'triangle', vib: 9 });
    M.strings(W('normal'), B('night60'), ch(56, 'sus'), 0.1, { att: 0.8, rel: 0.5, cut: 1400, wave: 'triangle' });
    M.prog([[B('night60'), ch(56, 'min')], [B('night60') + 2.5, ch(56, 'cl')]], t66 - 0.1, 0.24, { cut: 1300, cutTo: 2800, lastRel: 0.2 });
    groove(B('night60'), t66 - 0.1, 0.6, 0.55, { tom: true }); pulse(B('night60'), t66 - 0.05, [KY(56) - 12, KY(56) - 5], 0.25, 0.55, { cut: 500, cutTo: 2200, acc: 2, decay: 0.28 });
    rise(B('night60'), t66 - 0.02, 0.05, 1 / 4, 440); }
  { const k = 66, t74 = T(74), sf = B('shipFire') + 1.5;   // B♭: ships catching fire
    M.prog([[T(66) + 0.8, ch(k, 'min')], [W('ships'), ch(k, 'cl')], [B('shipClose'), ch(k, 'min9')], [B('watchShip'), ch(k, 'six')], [B('watchShip') + 2, ch(k, 'four')]], t74 - 0.1, 0.24, { cut: 1300, cutTo: 2800, lastRel: 0.2 });
    hit(sf, 1.0, 27.5); stab(sf + 0.02, sf + 3, ch(k, 'low'), 0.2);
    groove(W('ships'), t74 - 0.3, 0.5, 0.62, { four: true, tom: true });
    pulse(W('ships'), t74 - 0.05, [KY(k) - 12, KY(k) - 5, KY(k)], 0.25, 0.56, { cut: 600, cutTo: 2600, acc: 2, decay: 0.26 });
    rise(B('watchShip'), t74 - 0.02, 0.05, 1 / 4, 440); }

  // ================================================================== hours 74–79: ash like snow; one hundred percent; the lighter
  { const k = 74, t79 = T(79);
    M.kill(T(74) + 0.02, T(74) + 2);
    M.strings(T(74) + 0.3, t79, ch(k, 'sus', 1), 0.08, { att: 2, rel: 0.5, cut: 1600, wave: 'triangle', vib: 5 });
    M.strings(T(74) + 0.3, t79, ch(k, 'low'), 0.1, { att: 2, rel: 0.5, cut: 200 });
    { const r = new RNG(CONFIG.seed + 74); for (let t = W('ash'); t < t79 - 0.8; t += r.range(0.25, 0.6)) M.bell(t, KY(k) + 36 - r.int(0, 3) * 2 - (t - W('ash')) * 0.6, 0.06, r.range(-0.8, 0.8)); }
    you(wd('ash', 'snow') + 0.3, k, { vel: 0.3, gap: 0.8, minor: true, dur: 4 });
    rise(B('ashWide'), t79 - 0.02, 0.05, 1 / 5, 460); roll(t79 - 1.6, t79 - 0.05, 0.45); }
  { const k = 79, last = W('lighter'), q = W('question');   // C: everything; the torch; the lighter: stop
    M.prog([[T(79) + 0.5, ch(k, 'min')], [W('pure'), ch(k, 'cl')], [wd('pure', 'apollo'), ch(k, 'min9')], [W('torch'), ch(k, 'min')], [wd('torch', 'this'), ch(k, 'cl')]], last - 0.15, 0.28, { cut: 1600, cutTo: 3400, lastRel: 0.3 });
    groove(T(79) + 0.5, last - 0.3, 0.5, 0.66, { four: true, tom: true });
    pulse(T(79) + 0.5, last - 0.2, [KY(k) - 12, KY(k) - 5, KY(k)], 0.25, 0.6, { cut: 700, cutTo: 3000, acc: 2, decay: 0.26 });
    stab(wd('torch', 'steel'), wd('torch', 'steel') + 2.5, ch(k, 'low'), 0.22);
    // "And someone on deck just found a lighter.": everything stops; a low drone; one bell on the question
    M.kill(last - 0.1, END + 2);
    M.strings(last - 0.05, END + 0.4, ch(k, 'low'), 0.14, { att: 1.5, rel: 0.05, cut: 160 });
    M.strings(wd('lighter', 'lighter'), END + 0.4, ch(k, 'cl', 1), 0.06, { att: 2.5, rel: 0.05, cut: 1200, cutTo: 2400, wave: 'triangle' });
    M.piano(q - 0.05, KY(k), 0.3, 4); M.bell(wd('question', 'jump') + 0.25, KY(k) + 31, 0.16, 0); }
});
