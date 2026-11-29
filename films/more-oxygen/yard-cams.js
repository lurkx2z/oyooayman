/* =====================================================================
   YARD CAMS — the backyard's people, fires, cameras and labels (yard.js builds the set and calls these).
     oxYardCast(t, shot, o)        you and your friend (YouCharacters: a path, a pose script, faces, eyes) → X
     oxYardFire(t, h, heat, o)     every flame in the yard: the candle, the match, the whoomp, the fat, the ember on
                                   the rug, the grease fire, the spark, the leaves, the gum tree, the bush, the lawns,
                                   the houses; the three fire lights follow the strongest fires near the camera
     OX_YARD_CAM[mode](u, t, X)    → { p, at, fov, roll, shadowR }   (u: seconds into the shot)
     oxYardLabels(mode, u, t, X)   → [{ p, text, sub, a, side, you }]
   Frame: x east, y up, z south. Yaw 0 faces +z (south); yaw = atan2(dx, dz).
   ===================================================================== */

// the cast's moments (film seconds, from the narration's words)
const OX_YC = (() => {
  const st = oxWord('match', 'strikes').start;
  return { strike: st + 0.12, shake: oxWord('match', 'usual').start + 0.4, run: OX_YT.torch + 0.6 };
})();
const oxYawTo = (a, b) => Math.atan2(b[0] - a[0], b[2] - a[2]);
const oxAhead = (p, yaw, d, side = 0, up = 0) => [p[0] + Math.sin(yaw) * d - Math.cos(yaw) * side, p[1] + up, p[2] + Math.cos(yaw) * d + Math.sin(yaw) * side];
const oxV3 = (v) => [v.x, v.y, v.z];
const OX_GRILL = [5.6, 1.0, -6.0], OX_Y0 = [3.0, 0, -6.8], OX_FB = [4.85, 0, -6.0];

// ---- poses for you and your friend (added to the shared pose table)
Object.assign(OX_P, {
  standCup: (u, i) => { const p = YOU_POSES.stand(u, { cup: true }); p.headYaw = 0.12 * noise1(u * 0.3, i + 5); return p; },
  walkCup: (u, i) => { const p = OX_P.walk(u, i); p.rSh = [0.55, 0.12]; p.rEl = 1.35; return p; },
  // a deep breath in (no sound: you can see it)
  breathe: (u, i) => { const p = OX_P.standCup(u, i), k = Math.sin(Math.PI * MathX.clamp((u - 0.4) / 2.6, 0, 1)); p.spine -= 0.07 * k; p.neck -= 0.12 * k; p.lSh = [0.05, 0.08 + 0.12 * k]; return p; },
  laughCup: (u, i) => { const p = OX_P.laugh(u, i); p.rSh = [0.6, 0.15]; p.rEl = 1.4; return p; },
  drinkCup: (u, i) => { const p = OX_P.standCup(u, i), k = MathX.smooth(u, 0.2, 0.8) * (1 - MathX.smooth(u, 1.8, 2.4)); p.rSh = [0.55 + 0.6 * k, 0.12]; p.rEl = 1.35 + 0.75 * k; p.neck = 0.04 - 0.3 * k; return p; },
  // your friend at the grill: tongs, the hood, the knobs, the match
  scrape: (u, i) => { const p = basePose(); p.spine = 0.16; p.neck = 0.38; p.rSh = [0.95, 0.12]; p.rEl = 0.95 + 0.25 * Math.sin(u * 2.6 + i); p.lSh = [0.35, 0.2]; p.lEl = 0.6; p.headYaw = 0.1 * Math.sin(u * 0.7); return p; },
  strikeReady: (u) => { const p = basePose(); p.spine = 0.2; p.neck = 0.3; p.lSh = [0.85, 0.05]; p.lEl = 1.45; p.rSh = [0.9, 0.0]; p.rEl = 1.35; return p; },
  strike: (u) => { const p = OX_P.strikeReady(u), k = MathX.smooth(u, 0, 0.14); p.rSh = [0.9 + 0.25 * k, 0.0]; p.rEl = 1.35 - 0.55 * k; return p; },
  holdMatch: (u) => { const p = basePose(), k = MathX.smooth(u, 0, 0.8); p.spine = 0.2 + 0.25 * k; p.neck = 0.3 + 0.1 * k; p.rSh = [1.15 - 0.15 * k, 0.02]; p.rEl = 0.8 - 0.2 * k; p.lSh = [0.5, 0.15]; p.lEl = 1.2; p.lKnee = 0.3 * k; p.rKnee = 0.3 * k; p.hipY = 0.93 - 0.04 * k; return p; },
  shake: (u) => { const p = basePose(); p.spine = 0.1; p.neck = 0.15; p.rSh = [0.95 + 0.12 * Math.sin(u * 28), 0.1]; p.rEl = 1.1 + 0.25 * Math.sin(u * 28 + 1); p.lSh = [0.3, 0.2]; return p; },
  hood: (u) => { const p = basePose(), k = MathX.smooth(u, 0, 0.9); p.spine = 0.18; p.neck = 0.2; p.rSh = [1.0 + 0.6 * k, 0.1]; p.rEl = 0.5; p.lSh = [0.9 + 0.5 * k, 0.15]; p.lEl = 0.5; return p; },
  knobs: (u) => { const p = basePose(); p.spine = 0.48; p.neck = 0.42; p.rSh = [0.95, 0.08]; p.rEl = 0.45 + 0.1 * Math.sin(u * 3); p.lSh = [0.5, 0.2]; p.lEl = 0.6; p.lKnee = 0.3; p.rKnee = 0.3; p.hipY = 0.88; return p; },
  lightBBQ: (u) => { const p = basePose(), k = MathX.smooth(u, 0, 0.6); p.spine = 0.2 + 0.2 * k; p.neck = 0.2 + 0.15 * k; p.rSh = [1.0 + 0.25 * k, 0.05]; p.rEl = 0.7 - 0.2 * k; p.lSh = [0.4, 0.3]; p.lEl = 0.5; return p; },
  stunned: (u, i) => { const p = basePose(); p.spine = -0.06; p.neck = 0.05; p.lSh = [0.35, 0.35]; p.rSh = [0.4, 0.35]; p.lEl = 0.7; p.rEl = 0.8; p.headYaw = 0.12 * Math.sin(u * 5) * Math.exp(-u); return p; },
  brow: (u) => { const p = basePose(), k = MathX.smooth(u, 0.2, 0.9); p.rSh = [0.4 + 1.35 * k, 0.05]; p.rEl = 0.3 + 2.0 * k; p.neck = -0.06 * k; p.headYaw = 0.1 * Math.sin(u * 1.5); return p; },
  tongs: (u, i) => { const p = OX_P.scrape(u, i); p.rEl = 1.0 + 0.4 * Math.max(0, Math.sin(u * 3.3)); return p; },
});

// ---- the cast's scripts. Path [t, x, y, z] (linear: steady walking); yaw keys [t, yaw] when standing;
// pose script [t, pose, arg, hands]; faces [t, expression, strength]
const OX_YOU_S = (() => {
  const Y = OX_YT, R = OX_YC.run, y0 = OX_Y0;
  const fr = Math.atan2(OX_FB[0] - y0[0], OX_FB[2] - y0[2]), tbl = Math.atan2(-1.4 - y0[0], -10 - y0[2]), coil = Math.atan2(-0.3 - y0[0], -10.2 - y0[2]);
  return {
    path: [[0, 2.0, 0.6, -2.0], [7.4, 2.0, 0.6, -2.0], [8.4, 3.6, 0.42, -2.95], [9.1, 3.55, 0, -4.0], [11.2, ...y0], [84.4, ...y0], [85.7, -5.3, 0, -14.2], [88.4, -5.3, 0, -14.2],
      [90.2, -3.6, 0, -12.8], [R + 0.1, -3.6, 0, -12.8], [R + 1.7, -10.8, 0, -6.0], [R + 4.0, -11.0, 0, 6.0], [R + 5.6, -10.2, 0, 15.0], [R + 7.6, 0.8, 0, 21.4],
      [136.4, 0.8, 0, 21.4], [137.6, 2.4, 0, 24.4], [138.5, 3.8, 0, 27.3]],
    yaw: [[0, Math.PI], [11.2, fr], [15.4, fr], [16.4, tbl], [26.4, tbl], [27.0, fr], [32.6, fr], [33.4, tbl], [44.6, tbl], [45.6, coil], [51, coil], [52.4, fr], [82.8, fr], [83.4, -2.3],
      [85.7, -2.33], [88.4, -2.33], [90.2, 2.1], [R, 2.1], [R + 7.6, Math.PI], [112.0, Math.PI], [112.8, -0.64], [126.4, -0.64], [127.4, -1.12], [133.4, -1.12], [134.2, 0.69]],
    script: [[0, 'standCup', 0, 'grip'], [7.4, 'walkCup', 0, 'grip'], [11.2, 'standCup', 0, 'grip'], [11.6, 'breathe', 0, 'grip'], [15.4, 'standCup', 0, 'grip'],
      [33.2, 'laughCup', 0, 'grip'], [35.6, 'drinkCup', 0, 'grip'], [38.4, 'standCup', 0, 'grip'],
      [Y.whoomp + 0.06, 'recoil', 0, 'flinch'], [71.3, 'standCup', 0, 'grip'], [72.8, 'laughCup', 0, 'grip'], [75.4, 'standCup', 0, 'grip'],
      [82.95, 'point', 0, ['point', 'relax']], [84.4, 'run', 0, 'fist'], [85.7, 'stamp', 0, 'fist'], [88.3, 'walk'], [90.2, 'stare', 0.2], [94.4, 'stare', 0.0], [99.3, 'lookUp', 0.1],
      [Y.torch + 0.05, 'recoil', 0, 'flinch'], [R, 'run', 0, 'fist'], [R + 7.6, 'lookUp', 0], [112.3, 'stare', 0], [126.4, 'stare', -0.2], [133.8, 'phone', 0, 'grip'], [136.4, 'walk']],
    face: [[0, 'smile', 0.6], [11.6, 'calm', 1], [15.4, 'smile', 0.5], [26.7, 'worry', 0.55], [29.4, 'smile', 0.6], [33.2, 'grin', 0.85], [36.6, 'smile', 0.5], [39.0, 'surprise', 0.35],
      [42.4, 'smile', 0.5], [46.6, 'surprise', 0.45], [50.4, 'smile', 0.4], [54.2, 'calm', 0.8], [63.0, 'smile', 0.5], [Y.whoomp + 0.04, 'shock', 1], [71.4, 'surprise', 0.8],
      [72.8, 'grin', 0.9], [75.5, 'awe', 0.6], [82.95, 'surprise', 0.75], [84.3, 'determined', 1], [88.3, 'worry', 0.7], [94.3, 'worry', 1], [99.0, 'awe', 0.9],
      [Y.torch + 0.03, 'shock', 1], [R + 0.3, 'scream', 0.7], [R + 7.6, 'worry', 1], [113, 'worry', 0.75], [126.4, 'worry', 1], [133.8, 'determined', 0.75]],
    look: [[0, null], [11.2, 'friend'], [16.4, 'table'], [27.0, 'friend'], [33.4, 'table'], [39.0, 'candle'], [42.4, 'friend'], [45.6, 'match'], [51, 'friend'], [75.5, 'grill'], [82.95, 'rug'], [90.2, 'fence'], [99.3, null]],
  };
})();
const OX_FRIEND_S = (() => {
  const Y = OX_YT, R = OX_YC.run, b = OX_FB, toYou = Math.atan2(OX_Y0[0] - b[0], OX_Y0[2] - b[2]), grill = Math.PI / 2;
  return {
    path: [[0, ...b], [43.0, ...b], [45.2, 0.3, 0, -10.5], [OX_YC.shake + 0.7, 0.3, 0, -10.5], [OX_YC.shake + 3.3, ...b], [87.4, ...b], [88.3, 4.1, 0, -6.7], [R, 4.1, 0, -6.7],
      [R + 1.5, -10.6, 0, -4.6], [R + 3.8, -11.0, 0, 6.0], [R + 5.4, -10.2, 0, 15.0], [R + 7.8, 2.2, 0, 21.2], [133.8, 2.2, 0, 21.2], [135.8, 4.0, 0, 24.6]],
    yaw: [[0, grill], [9.0, toYou], [11.0, grill], [20.6, grill], [21.4, toYou], [35.6, toYou], [36.4, grill], [45.2, -1.11], [OX_YC.shake + 0.7, -1.11], [OX_YC.shake + 3.3, toYou],
      [57.6, toYou], [58.3, grill], [67.2, grill], [67.6, toYou], [68.0, grill], [Y.whoomp + 0.2, grill], [Y.whoomp + 0.6, toYou - 0.4], [75.0, toYou - 0.4], [75.5, grill],
      [88.3, grill], [92.0, grill], [92.6, 2.4], [R, 2.4], [R + 7.8, Math.PI], [112.0, Math.PI], [112.8, -0.6], [126.4, -0.6], [127.4, -1.1]],
    script: [[0, 'scrape', 0, 'grip'], [9.2, 'wave', 0, ['grip', 'flat']], [10.9, 'scrape', 0, 'grip'], [21.0, 'talk', 0, 'grip'], [29.6, 'laugh', 0, 'grip'], [31.6, 'talk', 0, 'grip'], [36.0, 'scrape', 0, 'grip'],
      [43.0, 'walk'], [45.2, 'strikeReady', 0, 'grip'], [OX_YC.strike - 0.05, 'strike', 0, 'grip'], [OX_YC.strike + 0.6, 'holdMatch', 0, 'grip'], [OX_YC.shake, 'shake', 0, 'grip'], [OX_YC.shake + 0.7, 'walk'],
      [OX_YC.shake + 3.3, 'talk', 0, 'grip'], [58.0, 'scrape', 0, 'grip'], [63.0, 'idle'], [64.1, 'hood', 0, 'grip'], [65.6, 'knobs', 0, 'grip'], [66.7, 'hood', 0, 'grip'], [67.5, 'talk'],
      [68.0, 'hood', 0, 'grip'], [68.8, 'lightBBQ', 0, 'grip'], [Y.whoomp, 'recoil', 0, 'flinch'], [71.3, 'stunned', 0, 'flat'], [72.6, 'brow', 0, 'flat'], [75.3, 'tongs', 0, 'grip'],
      [86.4, 'shield', 0, 'flat'], [88.4, 'crouch', 0, 'grip'], [90.6, 'shield', 0, 'flat'], [92.0, 'stare', 0], [99.4, 'lookUp', 0], [Y.torch, 'recoil', 0, 'flinch'], [R, 'run', 0, 'fist'],
      [R + 7.8, 'lookUp', -0.1], [112.5, 'stare', 0], [133.8, 'walk']],
    face: [[0, 'smile', 0.7], [9.2, 'grin', 0.9], [11.0, 'smile', 0.6], [29.6, 'grin', 1], [31.6, 'smile', 0.6], [OX_YC.strike + 0.3, 'surprise', 0.55], [OX_YC.shake, 'smile', 0.6],
      [63.0, 'smile', 0.7], [67.5, 'grin', 0.9], [68.8, 'determined', 0.4], [Y.whoomp, 'shock', 1], [72.6, 'grin', 0.55], [75.5, 'smile', 0.4], [86.4, 'worry', 1], [92.0, 'worry', 0.8],
      [Y.torch, 'shock', 1], [R + 0.3, 'scream', 0.8], [R + 7.8, 'worry', 1]],
    look: [[0, 'grill'], [9.0, 'you'], [11.0, 'grill'], [21.4, 'you'], [36.4, 'grill'], [45.2, 'coil'], [OX_YC.shake + 0.7, null], [OX_YC.shake + 3.3, 'you'], [58.3, 'grill'], [67.6, 'you'], [68.0, 'grill'],
      [Y.whoomp + 0.6, 'you'], [75.5, 'grill'], [92.6, 'fence'], [99.4, null]],
  };
})();

// one scripted YouCharacter at film time t (positions and poses: pure functions of t); returns where it looks
function oxActor(C, S, t, ii) {
  const q = oxKey(S.path, t, (v) => v), q2 = oxKey(S.path, t + 0.12, (v) => v);
  const sp = Math.hypot(q2[0] - q[0], q2[2] - q[2]) / 0.12;
  let yaw = oxKey(S.yaw, t)[0];
  if (sp > 0.25) yaw = Math.atan2(q2[0] - q[0], q2[2] - q[2]);
  let k = 0; for (let j = 0; j < S.script.length; j++) if (S.script[j][0] <= t) k = j;
  const [t0, name, arg, hands] = S.script[k], u = t - t0;
  let p = (OX_P[name] || OX_P.idle)(u, ii, arg);
  if (k > 0 && u < 0.3) { const [tp, pn, pa] = S.script[k - 1]; p = lerpPose((OX_P[pn] || OX_P.idle)(t - tp, ii, pa), p, Ease.inOutSine(u / 0.3)); }
  C.place(q[0], q[1], q[2], yaw);
  C.pose(p, hands || 'relax');
  // the face: the new expression blends in over 0.25 s
  let f = 0; for (let j = 0; j < S.face.length; j++) if (S.face[j][0] <= t) f = j;
  const [ft, fn, fk] = S.face[f], fw = MathX.smooth(t - ft, 0, 0.25), extra = {};
  if (f > 0 && fw < 1) { const [, pn, pk] = S.face[f - 1], P = YOU_FACES[pn] || {}; for (const key in P) extra[key] = P[key] * pk * (1 - fw); }
  C.expr(fn, t, fk * fw, extra);
  let l = 0; for (let j = 0; j < S.look.length; j++) if (S.look[j][0] <= t) l = j;
  return { p: q, yaw, sp, look: S.look[l][1] };
}

function oxYardCast(t, shot, o) {
  const { you, friend, props, match, lem, bowl } = o;
  const X = { grill: OX_GRILL };
  bowl.visible = false;
  const A = oxActor(you, OX_YOU_S, t, 3);
  const B = oxActor(friend, OX_FRIEND_S, t, 7);
  you.visible(t > 7.0 && t < 138.4); friend.visible(t < 136.6);
  lem.visible = t < 84.4;
  match.visible = t > 45.0 && t < OX_YC.shake + 1.2;
  // the eyebrows: gone in the whoomp
  for (const Br of friend.face.brows) Br.b.visible = t < OX_YT.whoomp + 0.08;
  X.you = A.p; X.yaw = A.yaw; X.fr = B.p; X.frYaw = B.yaw;
  X.youHead = oxV3(you.headWorld()); X.frHead = oxV3(friend.headWorld());
  match.updateMatrixWorld(true); X.matchTip = oxV3(match.localToWorld(new THREE.Vector3(0, 0.03, 0)));
  // the eyes (after both are posed: the targets are this frame's heads)
  const tg = { friend: X.frHead, you: X.youHead, table: [-1.4, 0.9, -10], candle: props.candle, coil: props.coil, grill: OX_GRILL, rug: props.rugBurn, fence: [7.6, 0.4, -20.4], match: X.matchTip };
  you.look(tg[A.look] || null, 0.8); friend.look(tg[B.look] || null, 0.8);
  X.car = oxV3(o.cars.friend.group.position);
  return X;
}

// ---- every fire in the yard
const OX_YF = (() => {
  // the moments of the fat flares (every ~0.35 s from the first sausage) and the bush ground grid
  const flares = []; { let tt = 75.9; for (let i = 0; tt < 92; i++) { flares.push({ t0: tt, x: 5.6 + (oxR(i, 3) - 0.5) * 0.4, z: -6.0 + (oxR(i, 4) - 0.5) * 0.8, r: 0.1 + 0.16 * oxR(i, 5), seed: 40 + i }); tt += 0.22 + 0.34 * oxR(i, 6); } }
  return { flares, bush: null, leaf: null, lawn: null };
})();
function oxYardGrids() {
  if (OX_YF.bush) return;
  const g = []; for (let x = -300; x <= 300; x += 4) for (let z = -300; z <= -24; z += 4) { const jx = x + (oxR(x * 7 + z, 1) - 0.5) * 3, jz = z + (oxR(x + z * 13, 2) - 0.5) * 3; g.push(jx, oxYardY(jx, jz), jz, oxYardBurnT(jx, jz)); }
  OX_YF.bush = new Float32Array(g);
  const l = []; for (let x = -12; x <= 12; x += 0.5) for (let z = -21.9; z <= -19.0; z += 0.6) { const jx = x + (oxR(x * 31 + z * 7, 3) - 0.5) * 0.4; l.push(jx, 0.02, z, oxYardBurnT(jx, z)); }
  OX_YF.leaf = new Float32Array(l);
  const w = []; for (const [x0, x1] of [[-44, -14], [-12, 12], [14, 44]]) for (let x = x0; x <= x1; x += 1.1) for (let z = -21.4; z <= 20.6; z += 1.1) { if (z > 1.6 && z < 15.4 && Math.abs(x - (x0 + x1) / 2) < 8.5) continue; const jx = x + (oxR(x * 17 + z * 3, 4) - 0.5) * 0.6; w.push(jx, 0.03, z, oxYardBurnT(jx, z)); }
  for (let x = -120; x <= 120; x += 1.1) for (let z = 34.6; z <= 39.6; z += 1.1) w.push(x, 0.03, z, oxYardBurnT(x, z));
  OX_YF.lawn = new Float32Array(w);
}

function oxYardFire(t, h, heat, o) {
  const { F, FB, soft, adds, lights, props, trees, houses, cam, X, hero } = o;
  oxYardGrids();
  F.begin(t); FB.begin(t); soft.begin(); adds.begin();
  const cp = cam.position, LS = [];
  const dCam = (x, z) => Math.hypot(x - cp.x, z - cp.z);
  const o2 = oxO2(h), Y = OX_YT, wind = [0.35, -0.25];
  // ---- the candle on the table (taller, whiter and livelier with every percent)
  { const c = props.candle, g = Math.min(3, 1 + 0.32 * (o2 - 21)), fl = oxFlicker(t, 3);
    if (t < 150 && dCam(c[0], c[2]) < 40) { F.add(c[0], c[1], c[2], 0.013 * Math.sqrt(g), 0.034 * g * fl, 0.95, Math.min(1, heat + 0.15), 3.1, 1.1 + 0.25 * g); F.add(c[0], c[1] + 0.004, c[2], 0.006, 0.014 * g, 0.9, 1, 5.3, 1.6); }
    LS.push([c[0], c[1] + 0.06, c[2], 0.35 * g * fl]); }
  // ---- the match (a flare as it's struck, then a flame bigger than a match should have) and the coil it lights
  { const m0 = OX_YC.strike, m1 = OX_YC.shake;
    if (t > m0 && t < m1 + 0.15) { const p = X.matchTip, u = t - m0, fl = 1 + 1.4 * Math.exp(-u / 0.22), g = 1 + 0.4 * (o2 - 21), dying = 1 - MathX.smooth(t, m1, m1 + 0.15);
      F.add(p[0], p[1] - 0.004, p[2], 0.016 * fl * Math.sqrt(g), 0.045 * fl * g * dying, 1, Math.min(1, heat + 0.25), 7, 1.7); LS.push([p[0], p[1] + 0.05, p[2], 1.2 * fl * dying]); }
    oxFireball(FB, adds, t, { p: X.matchTip, t0: m0, r: 0.045, heat: 0.95, life: 0.45, n: 6, sparks: 14 });
    // the mosquito coil smoulders (a glowing tip, a thread of smoke)
    if (t > m0 + 2.2) { const c = props.coil; adds.add(c[0] + 0.05, c[1], c[2], 0.012, 0.9, 1, 0.4, 0.1);
      for (let i = 0; i < 6; i++) { const a = ((t * 0.5 + i / 6) % 1); soft.add(c[0] + 0.05 + 0.04 * Math.sin(a * 9 + i) * a, c[1] + 0.02 + a * 0.5, c[2], 0.03 + a * 0.08, 0.25 * (1 - a), 0.8, 0.8, 0.82); } }
  }
  // ---- the barbecue: the burners (after it's lit), the whoomp, the fat, the grease fire
  const lit = Y.whoomp, gx = OX_GRILL[0], gz = OX_GRILL[2];
  if (t > lit) {
    for (let r = 0; r < 4; r++) for (let k = 0; k < 5; k++) F.add(gx - 0.18 + k * 0.09, 0.93, gz - 0.36 + r * 0.24, 0.07, 0.07 + 0.05 * heat, 0.5, Math.min(1, heat + 0.4), r * 5 + k, 2);
    LS.push([gx, 1.2, gz, 6 * oxFlicker(t, 5)]);
  }
  { // the whoomp: the gas under the closed hood goes up at once, a ball of fire rolling out at your friend
    const u = t - lit;
    if (u > 0 && u < 2.2) { const ex = 1 - Math.exp(-u / 0.18), p = [gx - 0.45 - 0.75 * ex, 1.08 + 0.35 * u, gz];
      oxFireball(FB, adds, t, { p, t0: lit, r: 0.85, heat: 0.4, life: 1.7, n: 36, sparks: 50, seed: 11 });
      LS.push([p[0], p[1], p[2], 260 * Math.exp(-u / 0.35)]); }
    if (u > 0.3 && u < 9) for (let i = 0; i < 6; i++) { const a = ((u * 0.35 + i / 6) % 1); soft.add(gx - 0.8 + a * 1.2 + wind[0] * a * 3, 1.3 + a * 3.5, gz + wind[1] * a * 3, 0.35 + a * 1.4, 0.38 * (1 - a) * (1 - MathX.smooth(u, 6, 9)), 0.28, 0.26, 0.25); }
    // your friend's cap smoking for a while after
    if (u > 0.4 && u < 9) { const hd = X.frHead; for (let i = 0; i < 5; i++) { const a = ((u * 0.6 + i / 5) % 1); soft.add(hd[0] + a * 0.15, hd[1] + 0.14 + a * 0.6, hd[2] + a * 0.05, 0.05 + a * 0.25, 0.32 * (1 - a) * (1 - u / 9), 0.6, 0.6, 0.62); } }
  }
  // the fat: every drop flares (a little fireball and a fountain of sparks: "like a firework")
  for (const fl of OX_YF.flares) {
    const u = t - fl.t0; if (u < 0 || u > 1.6) continue;
    oxFireball(FB, null, t, { p: [fl.x, 1.03, fl.z], t0: fl.t0, r: fl.r * (0.8 + 0.4 * heat), heat: 0.7, life: 0.55, n: 5, seed: fl.seed });
    for (let i = 0; i < 18; i++) { const hh = (j) => hash1(fl.seed * 977 + i * 31 + j * 7), vy = 2.2 + 3.2 * hh(1), a = hh(2) * 6.283, vr = 0.4 + 0.9 * hh(3);
      const x = fl.x + Math.cos(a) * vr * u, z = fl.z + Math.sin(a) * vr * u, y = 1.05 + vy * u - 4.9 * u * u; if (y < 0.95) continue;
      adds.add(x, y, z, 0.022 + 0.02 * hh(4), (1 - u / 1.6) * (0.6 + 0.4 * Math.sin(u * 40 + i)), 1, 0.7 + 0.3 * hh(5), 0.25); }
    if (u < 0.5) LS.push([fl.x, 1.2, fl.z, 18 * (1 - u / 0.5)]);
  }
  // the grease fire (the drip tray catches): flames through the bars, black smoke
  oxFire(F, soft, adds, t, { p: [gx, 1.0, gz], r: 0.32, h: 0.9, t0: 86.2, grow: 2.2, heat, seed: 21, smoke: 0.6, dark: 0.12, embers: 10, wind, n: 10 });
  if (t > 86.2) LS.push([gx, 1.5, gz, 30 * MathX.smooth(t, 86.2, 88) * oxFlicker(t, 21)]);
  // ---- the ember: from a flare, over the lawn, onto the rug (wool: it should go out by itself; at 26 % it doesn't)
  { const e0 = 80.6, e1 = Y.ember, u = (t - e0) / (e1 - e0), a = [gx, 1.3, gz], b = props.rugBurn;
    if (u > 0 && u < 1) { const x = MathX.lerp(a[0], b[0], u), z = MathX.lerp(a[2], b[2], u) + 1.2 * Math.sin(Math.PI * u), y = MathX.lerp(a[1], b[1], u) + 2.6 * Math.sin(Math.PI * u);
      adds.add(x, y, z, 0.05, 1, 1, 0.55, 0.15); adds.add(x, y, z, 0.16, 0.3, 1, 0.4, 0.1); X.ember = [x, y, z]; }
    // the rug fire: a smoulder, then flames spreading in the wool; you stamp it out (85.7 → 88.3)
    const ur = t - e1, out = 1 - MathX.smooth(t, 86.0, 88.4);
    if (ur > 0) { const r = 0.03 + 0.42 * MathX.smooth(ur, 0.8, 2.9);
      adds.add(b[0], b[1] + 0.005, b[2], 0.06 + r * 1.2, 0.7 * (0.5 + 0.5 * out), 1, 0.35, 0.08);
      oxFire(F, soft, null, t, { p: b, r, h: 0.08 + 0.45 * MathX.smooth(ur, 1.4, 3.0), t0: e1, grow: 0.8, heat, seed: 31, smoke: 0.45 * (0.3 + out), dark: 0.3, a: out, n: 8 });
      if (out > 0) LS.push([b[0], 0.4, b[2], 14 * out * MathX.smooth(ur, 0.5, 2.5)]);
      if (out < 1 && t < 98) for (let i = 0; i < 4; i++) { const a2 = ((t * 0.4 + i / 4) % 1); soft.add(b[0] + a2 * 0.3, 0.1 + a2 * 1.4, b[2] - a2 * 0.2, 0.12 + a2 * 0.5, 0.25 * (1 - a2), 0.55, 0.55, 0.56); } }
  }
  // ---- hour three: two power lines touch in the wind; a shower of sparks falls onto the nature strip (and dies out)
  { const u = t - 55.1, P0 = [20, 9.45, 23.15];
    if (u > 0 && u < 2.4) { if (u < 0.22) adds.add(P0[0], P0[1], P0[2], 0.3 + 0.8 * (1 - u / 0.22), 1, 0.85, 0.9, 1);
      for (let i = 0; i < 34; i++) { const a = u - oxR(i, 34) * 0.15; if (a < 0) continue; const y = P0[1] + oxR(i, 33) * 2.2 * a - 4.9 * a * a; if (y < 0.03) continue;
        adds.add(P0[0] + (oxR(i, 31) - 0.5) * 3 * a, y, P0[2] + (oxR(i, 32) - 0.5) * 3 * a, 0.06, Math.max(0, 1 - a / 1.7), 1, 0.7, 0.3); } } }
  // ---- the spark: off the grease fire, over the Hills Hoist, into the leaves by the back fence
  { const s0 = 92.4, s1 = Y.sparkLand, u = (t - s0) / (s1 - s0), a = [gx, 1.8, gz], b = [7.6, 0.05, -20.4];
    if (u > 0 && u < 1) { const x = MathX.lerp(a[0], b[0], u) + 0.6 * Math.sin(u * 7), z = MathX.lerp(a[2], b[2], u), y = MathX.lerp(a[1], b[1], u) + 3.2 * Math.sin(Math.PI * u);
      adds.add(x, y, z, 0.11, 1, 1, 0.65, 0.2); adds.add(x, y, z, 0.5, 0.45, 1, 0.4, 0.1); X.spark = [x, y, z];
      for (let k = 1; k <= 10; k++) { const v = u - k * 0.012; if (v <= 0) break; adds.add(MathX.lerp(a[0], b[0], v) + 0.6 * Math.sin(v * 7), MathX.lerp(a[1], b[1], v) + 3.2 * Math.sin(Math.PI * v), MathX.lerp(a[2], b[2], v), 0.05 * (1 - k / 11), 0.7 * (1 - k / 11), 1, 0.5, 0.1); } }
    else if (u >= 1 && u < 1.3) X.spark = b; }
  // ---- the leaves along the back fence; the fence catches above them
  { const L = OX_YF.leaf;
    for (let i = 0; i < L.length; i += 4) { const x = L[i], z = L[i + 2], u = t - L[i + 3]; if (u < 0 || u > 40) continue;
      const k = MathX.smooth(u, 0, 1.2) * (1 - MathX.smooth(u, 14, 26)), hh = 0.25 + 0.75 * heat;
      F.add(x, 0.02, z, 0.35 + 0.25 * oxR(i, 7), (0.3 + 0.35 * oxR(i, 8)) * hh * 2.2 * (0.8 + 0.4 * noise1(t * 1.3 + i, 2)), 0.75 * k, heat, i * 0.37, 1.2);
      if (z < -21.2 && u > 3) F.add(x, 0.1, -21.95, 0.45, 2.6 * (0.7 + 0.5 * oxR(i, 9)) * MathX.smooth(u, 3, 6) * (1 - MathX.smooth(u, 20, 34)), 0.8, heat, i * 0.53 + 9, 1.1);
      if (oxR(i, 10) < 0.25) { const a = ((u * 0.25 + oxR(i, 11)) % 1); soft.add(x + wind[0] * a * 6, 0.8 + a * 9, z + wind[1] * a * 6, 0.6 + a * 3, 0.32 * (1 - a) * k, 0.3, 0.29, 0.28); } }
    const lf = MathX.smooth(t, Y.leaves, Y.leaves + 4);
    if (lf > 0) LS.push([6.5, 1.0, -20.6, 60 * lf * oxFlicker(t, 41)]);
  }
  // ---- the hero gum: the flames climb its stringy bark, then the oily crown goes up like a torch
  { const tr = hero, u = t - Y.climb, top = tr.top, base = [tr.x, tr.y, tr.z];
    if (u > 0) {
      const front = MathX.smooth(t, Y.climb, Y.torch - 0.2), out = 1 - MathX.smooth(t, Y.torch + 14, Y.torch + 30);
      for (let k = 0; k < 14; k++) { const v = k / 14; if (v > front) break; const p = oxV(base, top, v), w = Math.max(0.9, tr.r * 4.5);
        F.add(p[0] + (oxR(k, 12) - 0.5) * 0.3, p[1], p[2] + (oxR(k, 13) - 0.5) * 0.3, w, (2.2 + 1.5 * heat) * (1 - 0.4 * (front - v)), 1.15 * out, heat, k * 1.7, 1.3); }
      const tc = t - Y.torch;
      if (tc > 0) { const k = MathX.smooth(tc, 0, 0.6) * out;
        for (const c of tr.clumps) for (let j = 0; j < 3; j++) F.add(c.p[0] + (oxR(j, c.ry * 10) - 0.5) * c.s, c.p[1] - c.s * 0.6, c.p[2] + (oxR(j + 5, c.ry * 10) - 0.5) * c.s, c.s * 1.6, c.s * (2.6 + 1.6 * heat) * (0.8 + 0.3 * noise1(t + j, c.ry)), 1.05 * k, heat, c.ry * 9 + j, 1.0);
        oxFireball(FB, adds, t, { p: [top[0], top[1] + 4, top[2]], t0: Y.torch, r: 6.5, heat: 0.5, life: 2.2, n: 30, sparks: 70, seed: 51 });
        for (let i = 0; i < 16; i++) { const a = ((tc * 0.12 + i / 16) % 1); soft.add(top[0] + wind[0] * a * 40, top[1] + 6 + a * 60, top[2] + wind[1] * a * 40, 4 + a * 22, 0.5 * (1 - a) * MathX.smooth(tc, 0, 2), 0.24, 0.22, 0.21); }
        LS.push([top[0], top[1], top[2], 4000 * k * oxFlicker(t, 51)]); }
      else LS.push([base[0], base[1] + 6 * front, base[2], 300 * oxFlicker(t, 52)]);
    }
  }
  // ---- the bush: crown fires in every tree the front reaches, the ground burning, smoke columns
  let bushGlow = 0;
  for (const tr of trees) {
    if (tr.hero) continue;
    const u = t - tr.burnT; if (u < 0 || u > 12) continue;
    const d = dCam(tr.x, tr.z); if (d > 420) continue;
    const hot = MathX.smooth(u, 0, 1.0) * (1 - MathX.smooth(u, 5, 12));
    const n = d < 120 ? 3 : 1;
    for (let j = 0; j < tr.clumps.length; j++) { if (d > 120 && j % 2) continue; const c = tr.clumps[j];
      for (let m = 0; m < n; m++) F.add(c.p[0] + (oxR(m, j + tr.x) - 0.5) * c.s, c.p[1] - c.s * 0.7, c.p[2] + (oxR(m + 3, j + tr.z) - 0.5) * c.s, c.s * 1.7 * (d > 120 ? 1.4 : 1), c.s * (2.4 + 1.4 * heat), 0.95 * hot, heat, j * 3.1 + tr.x, 0.9); }
    F.add(tr.x, tr.y, tr.z, tr.r * 6, tr.h * 0.55 * hot, 0.7 * hot, heat, tr.z, 1.0);
    bushGlow += hot / (1 + d * d / 4000);
  }
  { const G = OX_YF.bush;
    for (let i = 0; i < G.length; i += 4) { const u = t - G[i + 3]; if (u < 0 || u > 16) continue;
      const x = G[i], z = G[i + 2], d = dCam(x, z); if (d > 380) continue;
      const k = MathX.smooth(u, 0, 1.5) * (1 - MathX.smooth(u, 6, 16));
      F.add(x, G[i + 1], z, 4.2, (1.6 + 2.4 * heat) * (0.7 + 0.6 * oxR(i, 14)), 0.8 * k, heat, i * 0.11, 0.9);
      if (oxR(i, 15) < 0.08) { const a = ((u * 0.1 + oxR(i, 16)) % 1); soft.add(x + wind[0] * a * 30, G[i + 1] + 4 + a * 50, z + wind[1] * a * 30, 6 + a * 26, 0.42 * (1 - a), 0.25, 0.23, 0.22); } }
    if (t > Y.bush) LS.push([cp.x * 0.5 + 4, 8, -40, 9000 * MathX.clamp(bushGlow, 0, 3) * oxFlicker(t, 61)]);
    // the smoke columns over the national park (rising, leaning south-east over the suburb)
    for (let i = 0; i < 7; i++) { const a = -2.6 + i * 0.75, ds = Math.max(25, (t - Y.bush) * 5.4 - 20);
      oxPlume(soft, t, { p: [8.5 + Math.cos(a) * ds, -15, -24 + Math.sin(a) * ds * 0.8], t0: Y.bush + 2 + i, w: 70, h: 900, seed: 70 + i, dark: 0.2, wind: [0.4, 0.5], alpha: 0.5, per: 30, n: 22, grow: 12 }, adds); }
  }
  // ---- the lawns (hour nine: green grass and damp leaves catch); the nature strips; the houses
  { const W = OX_YF.lawn;
    if (t > Y.lawn - 1) for (let i = 0; i < W.length; i += 4) { const u = t - W[i + 3]; if (u < 0 || u > 26) continue;
      const x = W[i], z = W[i + 2], d = dCam(x, z); if (d > 60) continue;
      const k = MathX.smooth(u, 0, 0.8) * (1 - MathX.smooth(u, 6, 14));
      F.add(x, 0.03, z, 0.9, (0.5 + 0.6 * heat) * (0.7 + 0.6 * oxR(i, 17)), 0.75 * k, heat, i * 0.21, 1.3);
      if (oxR(i, 18) < 0.12) { const a = ((u * 0.3 + oxR(i, 19)) % 1); soft.add(x + wind[0] * a * 4, 0.5 + a * 6, z + wind[1] * a * 4, 0.6 + a * 2.5, 0.3 * (1 - a) * (1 - MathX.smooth(u, 14, 26)), 0.34, 0.33, 0.32); } }
    if (t > Y.lawn) LS.push([cp.x, 1.2, cp.z - 6, 200 * MathX.smooth(t, Y.lawn, Y.lawn + 4)]);
    houses.forEach((H, j) => { const hx = H.G.position.x, hz = H.G.position.z, back = Math.abs(H.G.rotation.y) > 1, t0 = Y.house + Math.abs(hx) / 14 + (back ? 2.5 : 0) + oxR(j, 20) * 1.5;
      const u = t - t0; if (u < 0 || dCam(hx, hz) > 90) return; const s = back ? -1 : 1, fz = hz + s * (H.D / 2 + 0.3), k = MathX.smooth(u, 0, 2.5);
      for (const wx of [-4.5, 4.5]) F.add(hx + wx * s, 1.5, fz, 2.0, (1.6 + 1.5 * heat) * k, 0.9, heat, j * 7 + wx, 1.1);
      F.add(hx, 3.4, fz, H.W * 0.8, (2.4 + 2.5 * heat) * MathX.smooth(u, 3, 7), 0.8, heat, j * 13, 0.9);
      if (u < 1.5) oxFireball(FB, null, t, { p: [hx + 4.5 * s, 1.8, fz + s * 0.6], t0, r: 1.3, heat: 0.6, life: 1.2, n: 8, seed: 80 + j });
      LS.push([hx, 2.5, fz + s * 2, 400 * k]); });
  }
  F.end(); FB.end(); soft.end(); adds.end();
  // ---- the three fire lights: the strongest fires as seen from the camera
  LS.sort((a, b) => b[3] / (1 + dCam(b[0], b[2]) ** 2 / 25) - a[3] / (1 + dCam(a[0], a[2]) ** 2 / 25));
  lights.forEach((L, i) => { const s = LS[i]; if (!s) { L.intensity = 0; return; } L.position.set(s[0], s[1], s[2]); L.intensity = s[3]; L.distance = 6 + 1.2 * Math.sqrt(s[3]); });
}

// ---- the cameras: one per shot mode (u: seconds into the shot)
const oxPush = (a, b, u, d) => oxV(a, b, MathX.clamp(u / d, 0, 1));
// in front of a head, the face placed left or right of centre (shift: the look-at moves to the camera's right, m)
function oxFace(head, yaw, d, side = 0, up = 0, shift = 0, fov = 32) {
  const p = oxAhead(head, yaw, d, side, up), f = oxN3([head[0] - p[0], 0, head[2] - p[2]]), r = [-f[2], 0, f[0]];
  return { p, at: [head[0] + r[0] * shift, head[1] - 0.03, head[2] + r[2] * shift], fov, shadowR: 6 };
}
const OX_YARD_CAM = {
  // hour zero: 9:00 on a Saturday morning
  aerialSyd: (u) => ({ p: oxPush([-170, 120, -175], [-128, 92, -132], u, 4.5), at: oxPush([10, 0, 0], [6, 0, -4], u, 4.5), fov: 50, shadowR: 140 }),
  yardWide: (u, t, X) => ({ p: oxPush([-5.8, 2.7, 0.4], [-5.4, 2.6, -0.2], u, 2.2), at: [3.0, 1.0, -13.5], fov: 54, shadowR: 24 }),
  youArrive: (u, t, X) => ({ p: oxPush([7.4, 1.55, -11.2], [7.1, 1.5, -10.6], u, 2.8), at: [X.you[0] - 0.4, 1.15 + X.you[1] * 0.8, X.you[2] - 0.5], fov: 40, shadowR: 14 }),
  airFace: (u, t, X) => { const c = oxFace(X.youHead, X.yaw, 0.95 - 0.08 * MathX.smooth(u, 0, 4), -0.12, 0.03, 0.22, 33); return c; },
  airTable: (u) => ({ p: oxPush([1.8, 1.35, -6.8], [1.5, 1.3, -7.2], u, 4), at: [-0.4, 0.85, -11.6], fov: 42, shadowR: 10 }),
  candleCalm: (u, t) => { const c = [-1.4, 0.905, -10]; return { p: oxPush([c[0] + 0.42, c[1] + 0.12, c[2] + 0.3], [c[0] + 0.33, c[1] + 0.1, c[2] + 0.24], u, 2.4), at: [c[0], c[1] + 0.03, c[2]], fov: 30, shadowR: 4 }; },
  rule: (u) => ({ p: oxPush([-1.5, 1.4, -4.6], [-1.2, 5.6, -3.0], u, 4.8), at: oxPush([3, 3.0, -20], [4, 10, -30], u, 4.8), fov: 52, shadowR: 30 }),
  faceNever: (u, t, X) => oxFace(X.youHead, X.yaw, 0.9 - 0.15 * MathX.smooth(u, 0, 2.8), 0.1, 0.02, 0, 30),
  // hour one
  tick1: (u) => ({ p: oxPush([-4.8, 1.55, -7.0], [-4.5, 1.5, -7.4], u, 3.6), at: [-1.2, 0.85, -10.5], fov: 44, shadowR: 10 }),
  feel: (u, t, X) => { const h = X.youHead, p = oxAhead(h, X.yaw, 2.1, 0.6, -0.15); return { p, at: [h[0], h[1] - 0.35, h[2]], fov: 38, shadowR: 8 }; },
  feelFace: (u, t, X) => oxFace(X.youHead, X.yaw, 0.95, -0.15, 0.02, 0.22, 33),
  candle: (u) => { const c = [-1.4, 0.905, -10]; return { p: oxPush([c[0] + 0.32, c[1] + 0.09, c[2] + 0.24], [c[0] + 0.2, c[1] + 0.07, c[2] + 0.15], u, 3.5), at: [c[0], c[1] + 0.05, c[2]], fov: 28, shadowR: 3 }; },
  // hour two: the match
  tick2: (u, t, X) => ({ p: [2.9, 1.5, -13.2], at: [X.frHead[0] * 0.7 + 0.1, X.frHead[1] - 0.25, X.frHead[2] * 0.7 - 3.1], fov: 42, shadowR: 12 }),
  match: (u, t, X) => { const m = X.matchTip; return { p: [m[0] - 0.42, m[1] + 0.1, m[2] + 0.32], at: [m[0] + 0.02, m[1] - 0.02, m[2]], fov: 34, shadowR: 3 }; },
  matchFlare: (u, t, X) => { const m = X.matchTip, h = X.frHead, c = oxFace(h, X.frYaw, 1.45 - 0.1 * MathX.smooth(u, 0, 2.5), 0.18, -0.04, 0, 44); c.at = [m[0] * 0.4 + h[0] * 0.6, m[1] * 0.4 + h[1] * 0.6, m[2] * 0.4 + h[2] * 0.6]; c.shadowR = 4; return c; },
  matchReact: (u, t, X) => oxFace(X.frHead, X.frYaw, 0.85, 0.12, 0.0, 0, 32),
  // hour three: the bush over the fence; the experiment
  tick3: (u) => ({ p: oxPush([-2.6, 1.95, -19.4], [-2.8, 1.98, -19.7], u, 2.3), at: [-3.5, 2.05, -22.0], fov: 30, shadowR: 4 }),
  sparkBush: (u) => ({ p: oxPush([16.2, 1.2, 27.6], [16.6, 1.2, 27.2], u, 3.2), at: [22.0, 7.4, 23.9], fov: 44, shadowR: 14 }),   // (the power pole on the street: a spark in the wind)
  sparkLeaves: (u) => ({ p: oxPush([1.6, 2.7, -20.9], [2.4, 3.1, -21.3], u, 5.5), at: [9, -9, -62], fov: 46, shadowR: 60 }),
  // hour four: lunch, the whoomp, the eyebrows, the fat
  tick4: (u) => ({ p: oxPush([3.0, 1.45, -3.5], [3.2, 1.42, -3.8], u, 3.9), at: [5.3, 1.1, -6.1], fov: 38, shadowR: 6 }),
  lunch: (u) => ({ p: oxPush([3.4, 1.32, -9.0], [3.6, 1.3, -8.7], u, 2.7), at: [5.1, 1.18, -6.1], fov: 36, shadowR: 6 }),
  whoomp: (u) => ({ p: [4.5, 1.25, -9.6], at: [4.8, 1.3, -6.0], fov: 42, shadowR: 6 }),
  recoil: (u) => ({ p: oxPush([0.6, 1.45, -13.6], [0.7, 1.4, -13.3], u, 1.4), at: [0.8, 1.0, -8.4], fov: 48, shadowR: 10 }),
  brows: (u, t, X) => oxFace(X.frHead, X.frYaw, 0.78 - 0.08 * MathX.smooth(u, 0, 3), -0.06, 0.03, 0, 30),
  fat: (u) => ({ p: oxPush([OX_GRILL[0] - 0.62, 1.48, OX_GRILL[2] + 0.42], [OX_GRILL[0] - 0.52, 1.42, OX_GRILL[2] + 0.36], u, 4.5), at: [OX_GRILL[0], 1.12, OX_GRILL[2]], fov: 38, shadowR: 4 }),
  // hour five: the ember on the rug
  tick5: (u) => ({ p: [-2.2, 2.5, -1.4], at: [-1.6, 0.4, -12.6], fov: 54, shadowR: 16 }),
  wool: (u) => ({ p: oxPush([-4.5, 1.15, -12.9], [-4.8, 1.0, -13.3], u, 3), at: [-6.3, 0.15, -15.0], fov: 40, shadowR: 6 }),
  woolStamp: (u) => ({ p: [-3.9, 0.95, -16.7], at: [-5.6, 0.55, -14.6], fov: 42, shadowR: 6 }),
  // hour six: the grease fire, the spark, the leaves, the gum, the bush
  tick6: (u) => ({ p: oxPush([3.7, 1.2, -9.1], [3.9, 1.15, -8.9], u, 4.4), at: [5.3, 1.1, -6.2], fov: 40, shadowR: 6 }),
  sparkArc: (u, t, X) => { const s = X.spark || [7.6, 0.05, -20.4]; return { p: oxPush([4.5, 1.85, -3.9], [4.6, 1.9, -4.3], u, 1.8), at: [s[0] * 0.6 + 7.0 * 0.4, s[1] * 0.6 + 1.2 * 0.4, s[2] * 0.6 - 15 * 0.4], fov: 46, shadowR: 16 }; },
  leafFire: (u) => ({ p: oxPush([5.2, 0.36, -17.8], [5.6, 0.4, -18.2], u, 3.2), at: [7.9, 0.3, -21.2], fov: 38, shadowR: 6 }),
  gumClimb: (u, t) => ({ p: [10.8, 1.2, -14.0], at: [9.4, 2.2 + 15 * MathX.smooth(t, OX_YT.climb, OX_YT.torch - 0.2), -19.6], fov: 50, shadowR: 14 }),   // (the camera climbs with the flames)
  gumTorch: (u) => ({ p: oxPush([0.6, 1.7, -8.6], [0.2, 1.75, -8.0], u, 3.3), at: [8.6, 10.5, -19.6], fov: 50, shadowR: 24 }),
  bushWide: (u) => ({ p: oxPush([3.6, 4.0, -15.0], [4.6, 15.0, -18.5], u, 3.2), at: oxPush([8, 0, -60], [12, -12, -110], u, 3.2), fov: 52, shadowR: 90 }),
  guestsRun: (u) => ({ p: oxPush([-10.9, 1.55, 12.0], [-10.9, 1.55, 12.6], u, 2.4), at: [-11.0, 1.2, -5.0], fov: 44, shadowR: 14 }),
  // hour seven: the brigade
  smokeSky: (u) => ({ p: oxPush([7.0, 1.6, 31.6], [6.4, 1.6, 31.4], u, 4), at: oxPush([2, 16, -40], [2, 34, -60], u, 4), fov: 54, shadowR: 40 }),
  truck: (u) => ({ p: oxPush([-14.8, 2.3, 36.4], [-14.2, 2.25, 36.0], u, 3), at: [-6.4, 1.9, 30.4], fov: 46, shadowR: 14 }),
  suits: (u) => ({ p: oxPush([1.2, 1.7, -9.4], [1.5, 1.7, -9.9], u, 3.1), at: [5.0, 1.6, -19.5], fov: 44, shadowR: 14 }),
  suitSmoke: (u) => ({ p: oxPush([2.2, 1.7, -12.6], [2.4, 1.68, -13.0], u, 3.9), at: [4.4, 1.5, -15.4], fov: 34, shadowR: 6 }),
  hoseBack: (u) => ({ p: [2.3, 1.6, -4.8], at: [2.6, 1.3, -12.5], fov: 46, shadowR: 12 }),
  // hour eight: the street is told to leave
  street: (u) => ({ p: [-36, 1.5, 26.4], at: oxPush([-28, 1.2, 30.0], [-24, 1.2, 30.6], u, 2.2), fov: 40, shadowR: 16 }),
  police: (u) => ({ p: oxPush([-16.5, 1.6, 35.2], [-17.5, 1.6, 35.0], u, 5.2), at: [-26, 1.3, 29.5], fov: 46, shadowR: 20 }),
  youPhone: (u, t, X) => oxFace(X.youHead, X.yaw, 0.95, -0.2, 0.02, 0.32, 34),
  harbourHint: (u) => ({ p: [9, 14, 31.0], at: oxPush([5000, 160, 6150], [5050, 150, 6100], u, 2.4), fov: 7.5, shadowR: 30 }),
  drive1: (u, t, X) => ({ p: [11.5, 1.35, 22.6], at: [X.car[0] - 2, 1.0, X.car[2]], fov: 42, shadowR: 16 }),
  // hour nine: even green grass burns
  lawnFire: (u) => ({ p: oxPush([-21, 1.25, 24.6], [-20, 1.25, 24.4], u, 3.9), at: [-11, 0.5, 16.5], fov: 46, shadowR: 16 }),
  green: (u) => ({ p: oxPush([-1.6, 1.6, 22.5], [-1.9, 1.55, 22.1], u, 5), at: [-6.0, 0.2, 16.5], fov: 44, shadowR: 8 }),
  drive2: (u, t, X) => ({ p: [X.car[0] + 9.5, 2.3, 29.4], at: [X.car[0] - 14, 1.0, 28.4], fov: 50, shadowR: 24 }),
};

// ---- labels on things (a: fades in after the cut)
function oxYardLabels(mode, u, t, X, o) {
  const a = MathX.smooth(u, 0.35, 0.8), L = [];
  const you = (sub) => ({ p: [X.youHead[0], X.youHead[1] + 0.32, X.youHead[2]], text: 'YOU', sub, a, you: true });
  if (mode === 'youArrive') L.push(you());
  if (mode === 'candleCalm') L.push({ p: [-1.4, 0.97, -10], text: 'A CANDLE', sub: 'NORMAL AIR', a, side: 'r' });
  if (mode === 'candle') L.push({ p: [-1.4, 1.0, -10], text: 'THE SAME CANDLE', sub: 'BRIGHTER, TALLER, HOTTER', a, side: 'r' });
  if (mode === 'tick3') L.push({ p: [-3.5, 2.15, -22], text: 'KOOKABURRA', a, side: 'l' });
  if (mode === 'brows') L.push({ p: [X.frHead[0], X.frHead[1] + 0.12, X.frHead[2]], text: 'HIS EYEBROWS', sub: 'GONE', a: a * MathX.smooth(u, 1.0, 1.4), side: 'r' });
  if (mode === 'wool') L.push({ p: [-6.6, 0.1, -15.2], text: 'WOOL RUG', sub: 'WOOL USUALLY PUTS ITSELF OUT', a, side: 'l' });
  if (mode === 'gumClimb') L.push({ p: [9.4, 6.0, -19.6], text: 'GUM TREE', sub: 'FULL OF OIL', a, side: 'l' });
  if (mode === 'bushWide') L.push({ p: [20, -6, -90], text: 'THE BUSH', sub: 'A WHOLE NATIONAL PARK', a: a * MathX.smooth(u, 0.8, 1.4), side: 'r' });
  if (mode === 'suits') L.push({ p: [3.2, 1.9, -14.5], text: 'FIREFIGHTER', sub: 'SUITS MADE NOT TO BURN', a, side: 'l' });
  if (mode === 'harbourHint') L.push({ p: [5050, 190, 6100], text: 'SYDNEY HARBOUR', sub: '8 KM AWAY · WATER DOESN’T BURN', a, side: 'l' });
  if (mode === 'green') L.push({ p: [-6.0, 0.4, 17.4], text: 'GREEN GRASS', sub: '30 % OXYGEN', a, side: 'l' });
  return L;
}
