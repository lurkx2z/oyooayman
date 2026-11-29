/* =====================================================================
   FERRY — the last ferry out of the burning harbour, and your home for the next three days: a double-ended Sydney
   ferry (green hull, cream decks, a wheelhouse at each end), you and your friend at the front rail, forty people on
   its decks, the crew. Then every shot of the sydney set: oxFerryFrame(set, t, shot) places the ferry (oxFerryAt:
   along the harbour by story hour, then out at sea off Bondi), poses its people for the hour (standing, watching,
   sleeping, coughing, still), runs the fires (sydney.js) and the camera (OX_SYD_CAM).
   Ferry frame: x forward (the bow), y up from the waterline, z starboard. At sea the ferry lies bow north, its port
   side (−z) to the coast.
   ===================================================================== */

const OX_FHALF = (x) => 5.6 * Math.sqrt(Math.max(0, 1 - Math.pow(Math.abs(x) / 25.4, 2.4)));
const OX_DECK = 2.42, OX_UPPER = 5.0;

// ---- where the ferry is: [story hour, x, z] (the harbour by the hour, then waiting at sea); speed in m/s
const OX_FROUTE = [[0, -1920, -829.5], [11.3, -1920, -829.5], [11.45, -1700, -760], [12.0, -300, -45], [12.08, -26, 0], [12.23, 70, -8], [12.39, 420, -40], [12.84, 560, -60],
  [12.95, 1500, -160], [13.12, 7000, -2350], [13.3, 8000, -2900], [13.6, 9400, -2700], [14.0, 10400, -1600], [20.0, 10600, 1500], [20.6, 9200, 3100], [21.0, 7700, 3900],
  [24.5, 7800, 3900], [30, 9300, 3300], [80, 9500, 3000]];
function oxFerryAt(t, shot) {
  const h0 = oxSceneH(shot.t0, shot), u = t - shot.t0;
  const at = (h) => oxKey(OX_FROUTE, h, (v) => v);
  const p = at(h0), q = at(h0 + 0.01), harbour = h0 > 11.31 && h0 < 13.7;
  let yaw = Math.atan2(-(q[1] - p[1]), q[0] - p[0]);
  if (!(h0 > 11.31)) yaw = 0;
  if (h0 > 13.9) yaw = Math.PI / 2 + 0.18 * noise1(h0 * 0.07, 5) + 0.05 * Math.sin(u * 0.05);   // (at sea: bow north into the swell)
  else if (h0 > 13.6) yaw = MathX.lerp(yaw, Math.PI / 2, MathX.smooth(h0, 13.6, 13.9));
  const v = harbour ? 5.5 : h0 > 13.7 ? 0.5 : 0;
  const x = p[0] + Math.cos(yaw) * v * u, z = p[1] - Math.sin(yaw) * v * u;
  const sea = MathX.smooth(h0, 12.9, 13.5);
  const y = 0.18 * oxSwellY(x, z, t) * (0.3 + 0.7 * sea), roll = (0.012 + 0.03 * sea) * Math.sin(t * 0.62 + 1) + 0.01 * sea * Math.sin(t * 1.3), pitch = (0.004 + 0.012 * sea) * Math.sin(t * 0.47);
  return { x, y, z, yaw, v, roll, pitch, h0 };
}

// ---- the ferry
function oxFerry(scene) {
  const G = new THREE.Group(); scene.add(G);
  const green = oxStd('#1d5a3a', 0.45, 0.1), cream = oxStd('#efe3be', 0.6), dark = oxStd('#2a2420', 0.6), rail = oxStd('#ece8de', 0.4, 0.2);
  const deckM = new THREE.MeshStandardMaterial({ map: oxTex(oxWoodCanvas(12, 256, 1024, [136, 106, 78])), roughness: 0.8 }); deckM.map.repeat.set(6, 1);
  const winM = new THREE.MeshStandardMaterial({ color: '#1c262c', roughness: 0.08, metalness: 0.5, emissive: '#ffcf8a', emissiveIntensity: 0 });
  const add = (g, m, x = 0, y = 0, z = 0, p = G) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; p.add(o); return o; };
  // the hull: under the main deck, full sections (sides nearly upright), fine double ends
  { const NX = 40, K = 16, pos = [], idx = [];
    for (let i = 0; i <= NX; i++) { const x = -25.2 + 50.4 * i / NX, b = Math.max(0.25, OX_FHALF(x) + 0.05), D = 2.3 + 2.0 * (1 - (x / 25.4) ** 2);
      for (let k = 0; k <= K; k++) { const a = Math.PI * k / K, s = Math.sin(a); pos.push(x, OX_DECK - 0.05 - D * Math.pow(s, 0.35), b * Math.cos(a) * Math.pow(1 - 0.25 * s * s, 1)); } }
    for (let i = 0; i < NX; i++) for (let k = 0; k < K; k++) { const a = i * (K + 1) + k, b = a + 1, c = a + K + 1, d = c + 1; idx.push(a, b, c, b, d, c); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
    const m = add(g, new THREE.MeshStandardMaterial({ color: '#1d5a3a', roughness: 0.45, metalness: 0.1, side: THREE.DoubleSide })); m.castShadow = true;
    // the red boot-top at the waterline and the dark rubbing band under the deck edge
    const band = (y0, y1, out, mat) => { const p2 = [], ix = []; for (const s of [-1, 1]) { const o = p2.length / 3; for (let i = 0; i <= NX; i++) { const x = -25.2 + 50.4 * i / NX, b = Math.max(0.25, OX_FHALF(x) + 0.05) + out; p2.push(x, y1, s * b, x, y0, s * b); } for (let i = 0; i < NX; i++) { const a = o / 1 + i * 2; if (s > 0) ix.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); else ix.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } }
      const g2 = new THREE.BufferGeometry(); g2.setAttribute('position', new THREE.Float32BufferAttribute(p2, 3)); g2.setIndex(ix); g2.computeVertexNormals(); return add(g2, mat); };
    band(OX_DECK - 0.42, OX_DECK + 0.02, 0.07, oxStd('#2a2018', 0.7));
    band(-0.05, 0.3, 0.02, oxStd('#8a2a22', 0.7)); }
  // the decks: main (full length), upper (shorter); shaped to the hull
  const slab = (x0, x1, y, th, inset, m) => { const s = new THREE.Shape(), N = 30; for (let i = 0; i <= N; i++) { const x = x0 + (x1 - x0) * i / N; s[i ? 'lineTo' : 'moveTo'](x, Math.max(0.2, Math.min(OX_FHALF(x) - inset, 99))); }
    for (let i = N; i >= 0; i--) { const x = x0 + (x1 - x0) * i / N; s.lineTo(x, -Math.max(0.2, Math.min(OX_FHALF(x) - inset, 99))); }
    const g = new THREE.ExtrudeGeometry(s, { depth: th, bevelEnabled: false }); g.rotateX(Math.PI / 2); g.translate(0, y + th, 0); return add(g, m); };
  slab(-25.1, 25.1, OX_DECK - 0.22, 0.22, 0, deckM);
  slab(-19, 19, OX_UPPER - 0.2, 0.2, 0.55, deckM);
  // the main cabin (cream, a band of windows), the upper cabin, two wheelhouses, the funnel
  const cabin = (x0, x1, hw, y0, y1, wy0, wy1) => {
    const L = x1 - x0, cx = (x0 + x1) / 2;
    add(new THREE.BoxGeometry(L, y1 - y0, 0.12), cream, cx, (y0 + y1) / 2, hw); add(new THREE.BoxGeometry(L, y1 - y0, 0.12), cream, cx, (y0 + y1) / 2, -hw);
    for (const x of [x0, x1]) add(new THREE.BoxGeometry(0.12, y1 - y0, 2 * hw), cream, x, (y0 + y1) / 2, 0);
    add(new THREE.BoxGeometry(L + 0.4, 0.14, 2 * hw + 0.4), cream, cx, y1 + 0.07, 0);
    for (const s of [-1, 1]) { add(new THREE.BoxGeometry(L - 0.8, wy1 - wy0, 0.03), winM, cx, (wy0 + wy1) / 2, s * (hw + 0.075)); for (let x = x0 + 1.6; x < x1 - 0.5; x += 1.8) add(new THREE.BoxGeometry(0.12, wy1 - wy0, 0.05), cream, x, (wy0 + wy1) / 2, s * (hw + 0.09)); }
    for (const x of [x0, x1]) { const s = Math.sign(x) || 1; add(new THREE.BoxGeometry(0.03, wy1 - wy0, 2 * hw - 1.4), winM, x + s * 0.075, (wy0 + wy1) / 2, 0); }
  };
  cabin(-16, 16, 4.2, OX_DECK, OX_UPPER - 0.2, OX_DECK + 0.9, OX_DECK + 2.0);
  cabin(-9, 9, 3.6, OX_UPPER, OX_UPPER + 2.1, OX_UPPER + 0.8, OX_UPPER + 1.8);
  for (const s of [-1, 1]) cabin(s > 0 ? 12 : -15.5, s > 0 ? 15.5 : -12, 2.2, OX_UPPER, OX_UPPER + 2.5, OX_UPPER + 1.2, OX_UPPER + 2.25);
  const fun = add(new THREE.CylinderGeometry(0.95, 1.05, 2.8, 18), cream, 0, OX_UPPER + 3.6, 0); add(new THREE.CylinderGeometry(0.97, 0.97, 0.6, 18), dark, 0, OX_UPPER + 4.75, 0); void fun;
  // the railings: the open ends of the main deck, all round the upper deck
  const posts = [], rails = [];
  const railRun = (x0, x1, inset, y, sides = [-1, 1]) => { for (const s of sides) { let prev = null; for (let x = x0; x <= x1 + 1e-6; x += 1.2) { const z = s * Math.max(0.2, OX_FHALF(x) - inset), p = [x, y, z]; posts.push(p); if (prev) { rails.push([prev, p, 1.0], [prev, p, 0.5]); } prev = p; } } };
  railRun(16.2, 24.6, 0.12, OX_DECK); railRun(-24.6, -16.2, 0.12, OX_DECK); railRun(-18.8, 18.8, 0.6, OX_UPPER);
  for (const x of [-18.8, 18.8]) { const w = OX_FHALF(x) - 0.6; for (let z = -w; z < w; z += 1.2) rails.push([[x, OX_UPPER, z], [x, OX_UPPER, Math.min(w, z + 1.2)], 1.0], [[x, OX_UPPER, z], [x, OX_UPPER, Math.min(w, z + 1.2)], 0.5]); }
  { const pg = new THREE.CylinderGeometry(0.03, 0.03, 1.05, 6); pg.translate(0, 0.525, 0); const PI = new THREE.InstancedMesh(pg, rail, posts.length), M = new THREE.Matrix4();
    posts.forEach((p, i) => { M.makeTranslation(p[0], p[1], p[2]); PI.setMatrixAt(i, M); }); G.add(PI);
    const rg = new THREE.CylinderGeometry(0.025, 0.025, 1, 6), RI = new THREE.InstancedMesh(rg, rail, rails.length), Q = new THREE.Quaternion(), U = new THREE.Vector3(0, 1, 0);
    rails.forEach(([a, b, hh], i) => { const A = new THREE.Vector3(a[0], a[1] + hh, a[2]), B = new THREE.Vector3(b[0], b[1] + hh, b[2]), d = B.clone().sub(A), L = d.length(); Q.setFromUnitVectors(U, d.normalize()); M.compose(A.add(B).multiplyScalar(0.5), Q, new THREE.Vector3(1, L, 1)); RI.setMatrixAt(i, M); }); G.add(RI); }
  // benches on the front deck (facing forward), life rings on the cabin, lamps, the gangway
  const wood = new THREE.MeshStandardMaterial({ map: oxTex(oxWoodCanvas(14, 128, 512, [120, 84, 52])), roughness: 0.8 });
  for (const bx of [17.6, 19.8]) { add(new THREE.BoxGeometry(0.5, 0.06, 4.6), wood, bx, OX_DECK + 0.45, 0); add(new THREE.BoxGeometry(0.06, 0.5, 4.6), wood, bx - 0.26, OX_DECK + 0.72, 0); for (const z of [-2.1, 0, 2.1]) add(new THREE.BoxGeometry(0.4, 0.45, 0.06), dark, bx, OX_DECK + 0.22, z); }
  for (const [x, z] of [[16.08, -2.8], [16.08, 2.8], [-16.08, 2.8]]) { const r = add(new THREE.TorusGeometry(0.34, 0.08, 8, 18), oxStd('#f05a1e', 0.6), x, OX_DECK + 1.5, z); r.rotation.y = Math.PI / 2; }
  const lampM = new THREE.MeshStandardMaterial({ color: '#fff0d0', emissive: '#ffd890', emissiveIntensity: 0 });
  for (const [x, z] of [[16.1, -1.4], [16.1, 1.4], [-16.1, 0], [9.1, 0]]) add(new THREE.SphereGeometry(0.1, 8, 6), lampM, x + Math.sign(x) * 0.05, x > 9.5 || x < -9.5 ? OX_DECK + 2.25 : OX_UPPER + 1.95, z);
  const deckLight = new THREE.PointLight('#ffd8a0', 0, 22, 2); deckLight.position.set(19, OX_DECK + 2.4, 0); G.add(deckLight);
  const gang = add(new THREE.BoxGeometry(1.2, 0.08, 2.4), wood, 20, OX_DECK - 0.05, -6.1);
  return { G, winM, lampM, deckLight, gang };
}

// ---- the people on board: [look, x, y, z, yaw, base pose, where] (ferry frame); by hour they sit, sleep, cough
const OX_FERRY_PEOPLE = [
  // the front deck: at the rails
  ['oxA', 22.6, 0, -2.0, -1.2, 'stare', 'rail'], ['oxC', 23.2, 0, 1.2, 1.3, 'stare', 'rail'], ['oxE', 21.2, 0, 2.6, 1.6, 'stare', 'rail'], ['oxH', 17.0, 0, 3.6, 1.7, 'stare', 'rail'],
  ['oxG', 21.4, 0, -2.6, -1.5, 'film', 'rail'], ['oxD', 16.8, 0, -3.8, -1.6, 'stare', 'rail'],
  // the benches
  ['oxB', 17.85, 0, -1.4, 1.5708, 'sitStare', 'bench'], ['oxK', 17.85, 0, -0.4, 1.5708, 'sitStare', 'bench'], ['oxI', 17.85, 0, 0.8, 1.5708, 'sitTalk', 'bench'], ['oxF', 20.05, 0, -0.9, 1.5708, 'sitStare', 'bench'],
  ['oxJ', 20.05, 0, 0.5, 1.5708, 'sitDrink', 'bench'], ['casual4', 20.05, 0, 1.6, 1.5708, 'sitStare', 'bench'],
  // the upper deck, at its front rail
  ['oxC', 17.6, 1, -2.4, 1.4, 'stare', 'rail'], ['oxA', 17.8, 1, -0.6, 1.57, 'stare', 'rail'], ['oxE', 17.7, 1, 1.0, 1.7, 'phone', 'rail'], ['oxG', 17.4, 1, 2.6, 1.9, 'stare', 'rail'],
  ['oxD', 14.6, 1, -3.5, -1.5, 'stare', 'rail'], ['oxB', 13.0, 1, 3.6, 1.6, 'stare', 'rail'], ['oxH', -12.0, 1, -3.4, -1.6, 'stare', 'rail'], ['oxF', -14.2, 1, 3.5, 1.6, 'stare', 'rail'],
  // the back deck
  ['oxK', -21.0, 0, -2.0, -1.7, 'stare', 'rail'], ['oxI', -22.4, 0, 1.4, -2.0, 'stare', 'rail'], ['oxJ', -18.2, 0, 0.0, -1.57, 'sit', 'floor'], ['casual7', -19.6, 0, 2.6, 2.4, 'stare', 'rail'],
  // inside the main cabin (seats in rows; seen through the windows)
  ['oxA', 12, 0, -3.0, 1.57, 'sitStare', 'seat'], ['oxE', 10, 0, -3.0, 1.57, 'sitTalk', 'seat'], ['oxH', 8, 0, 3.0, 1.57, 'sitStare', 'seat'], ['oxC', 6, 0, 3.0, 1.57, 'sitDrink', 'seat'],
  ['oxF', 4, 0, -3.0, 1.57, 'sitStare', 'seat'], ['oxB', 2, 0, 3.0, 1.57, 'sitStare', 'seat'], ['oxG', -2, 0, -3.0, 1.57, 'sitTalk', 'seat'], ['oxD', -6, 0, 3.0, 1.57, 'sitStare', 'seat'],
  // the crew (one at the gangway, one with a bucket for the lighters)
  ['oxCrew', 19.6, 0, -4.4, -0.2, 'idle', 'crew'], ['oxCrew', 14.6, 0, -4.6, 1.57, 'idle', 'crew2'],
];
// the stranger with the lighter (a YouCharacter: hands that can strike it) stands at the front deck's port side
const OX_STRANGER_LOOK = { skin: 4, shirt: '#5a5f68', sleeves: 'long', jacket: false, collar: false, inner: '#3a3e44', backpack: null, pants: '#2a2c30', shoes: '#e8e6e0', sole: '#fff', hair: '#1a120c' };

// a person's pose for the story hour (the base pose early; sitting, sleeping, coughing, still later)
function oxFerryPose(spec, i, t, sh, mode) {
  const [, , , , , base, where] = spec;
  const P = OX_P, u = t + i * 1.7;
  if (mode === 'openLighter' || mode === 'openFlash') return P.recoil(t - (mode === 'openFlash' ? 1.25 : 0.95) + 0.05 * (i % 5), i);
  if (where === 'crew') return P.idle(u, i);
  if (where === 'crew2') return mode === 'lighters' ? P.walk(u, i) : P.idle(u, i);
  if (sh > 78.6 && (mode === 'lighterFaces' || mode === 'question')) return (where === 'bench' || where === 'seat' || where === 'floor') ? P.sitStare(u, i, 0.5) : P.stare(u, i, 0.3);
  if (where === 'seat' || where === 'bench' || where === 'floor') {
    if (sh > 30 && sh < 79 && i % 3 === 0 && oxDay(sh) < 0.3) return P.sit(u, i);
    if (sh > 47 && i % 4 === 1) return Object.assign(P.sit(u, i), { spine: 0.4 + 0.15 * Math.max(0, Math.sin(u * 9)) ** 4, neck: 0.3, rSh: [1.2, 0], rEl: 2.1 });
    return (P[base] || P.sit)(u, i);
  }
  if (sh > 47 && i % 3 === 0) return P.cough(u, i);
  if (sh > 20 && i % 4 === 2) return P.sitStare ? Object.assign(P.crouch(u, i), { spine: 0.3, neck: 0.2 }) : P.idle(u, i);
  return (P[base] || P.idle)(u, i, base === 'stare' ? 0.15 * Math.sin(i) : 0);
}

// ---- the ferry's shots: where you are and what you're doing, per mode ([x, y, z] ferry frame, yaw, pose, face, look)
const OX_YOU_RAIL = [19.6, 0, -3.3], OX_FRIEND_RAIL = [18.6, 0, -3.0];
function oxYouOnFerry(mode, sh, t, u) {
  const s = { p: OX_YOU_RAIL, yaw: Math.PI, pose: 'stare', arg: 0, face: 'worry', k: 0.7, hands: 'relax' };
  if (sh > 20 && sh < 47) Object.assign(s, { face: 'sad', k: 0.6 });
  if (sh > 47) Object.assign(s, { face: 'wince', k: 0.55 });
  const M = {
    boardRun: () => { const q = oxKey([[0, 20, -0.17, -14], [1.4, 20, -0.17, -6.6], [2.0, 20, 0, -4.4], [2.8, 19.6, 0, -3.4]], u, (v) => v); return { p: q, yaw: u < 2.0 ? 0 : Math.PI, pose: u < 2.0 ? 'run' : 'stare', face: 'determined', k: 1, hands: 'fist' }; },
    bridgeUnder: () => ({ pose: 'lookUp', arg: 0.2, face: 'awe', k: 0.8 }),
    operaDeck: () => ({ yaw: 0.1, pose: 'stare', arg: 0, face: 'awe', k: 0.5 }),
    seaBehind: () => ({ p: [-21.5, 0, -1.0], yaw: -1.57, pose: 'stare', face: 'sad', k: 0.8 }),
    tick14: () => ({ pose: 'lean', face: 'worry', k: 0.8 }),
    moth: () => ({ pose: 'lookUp', arg: 0.3, face: 'calm', k: 0.6 }),
    deckNight: () => ({ p: [18.0, 0.0, -2.6], yaw: 1.57, pose: 'sit', face: 'sad', k: 0.5 }),
    dawnDeck: () => ({ p: [19.4, 0, 3.0], yaw: 0.0, pose: 'stare', face: 'worry', k: 0.8 }),
    redSunDeck: () => ({ p: [19.4, 0, 3.0], yaw: 0.0, pose: 'stare', face: 'awe', k: 0.6 }),
    lighters: () => ({ pose: 'hold', face: 'worry', k: 0.6 }),
    bondiFerry: () => ({ pose: 'point', face: 'surprise', k: 0.6 }),
    dayDeck: () => ({ pose: 'stare', face: 'worry', k: 0.9 }),
    turnCity: () => ({ yaw: MathX.lerp(0, Math.PI, MathX.smooth(u, 0.2, 1.6)), pose: 'stare', face: u > 1.2 ? 'shock' : 'worry', k: 0.9 }),
    afternoon: () => ({ p: [18.0, 0.0, -2.6], yaw: 1.57, pose: 'sitStare', arg: -0.3, face: 'sad', k: 0.7 }),
    deckHalf: () => ({ p: [18.0, 0.0, -2.6], yaw: 1.57, pose: 'sitStare', arg: -0.4, face: 'sad', k: 0.7 }),
    youSit: () => ({ p: [18.0, 0.0, -2.6], yaw: 1.57, pose: 'sit', face: 'worry', k: 0.8 }),
    youFace: () => ({ p: [18.0, 0.0, -2.6], yaw: 1.57, pose: 'sit', face: 'worry', k: 1 }),
    deckSleep: () => ({ p: [18.0, 0.0, -2.6], yaw: 1.57, pose: 'sit', face: 'sad', k: 0.4, blink: 1 }),
    stars: () => ({ p: [18.0, 0.0, -2.6], yaw: 1.57, pose: 'sitStare', arg: 0, face: 'calm', k: 0.6 }),
    night39: () => ({ pose: 'lean', face: 'sad', k: 0.8 }), nightDeck2: () => ({ pose: 'lean', face: 'sad', k: 0.8 }),
    night42: () => ({ pose: 'stare', face: 'worry', k: 0.7 }),
    youGood: () => ({ pose: 'stare', face: 'smile', k: 0.35 }),
    dawnHaze: () => ({ p: [19.4, 0, 3.0], yaw: 0.0, pose: 'stare', face: 'worry', k: 0.7 }), deckMorning: () => ({ pose: 'lean', face: 'wince', k: 0.5 }),
    morning48: () => ({ pose: 'cough', face: 'wince', k: 0.9 }),
    coughFace: () => ({ pose: 'cough', face: 'wince', k: 1 }), coughDeck: () => ({ pose: 'cough', face: 'wince', k: 1 }),
    ashBegin: () => ({ pose: 'lookUp', arg: 0.1, face: 'worry', k: 0.8 }), afternoon55pre: () => ({ pose: 'lean', face: 'wince', k: 0.6 }),
    night60: () => ({ p: [18.0, 0.0, -2.6], yaw: 1.57, pose: 'sit', face: 'sad', k: 0.6 }), night66: () => ({ pose: 'stare', face: 'worry', k: 0.8 }),
    watchShip: () => ({ p: [19.4, 0, 3.0], yaw: 0.0, pose: 'stare', face: 'shock', k: 0.6 }),
    day74: () => ({ pose: 'lean', face: 'wince', k: 0.6 }), ashFall: () => ({ pose: 'lookUp', arg: 0, face: 'sad', k: 0.7 }), ashYou: () => ({ pose: 'stare', face: 'sad', k: 0.9 }),
    h79: () => ({ pose: 'stare', face: 'worry', k: 1 }), pureDeck: () => ({ pose: 'stare', face: 'worry', k: 1 }),
    lighterHand: () => ({ yaw: 0.86, pose: 'stare', face: 'shock', k: 0.8 }), lighterFaces: () => ({ yaw: 0.86, pose: 'stare', face: 'shock', k: 1 }),
    question: () => ({ yaw: Math.PI, pose: 'lean', face: 'worry', k: 1 }),
    openLighter: () => ({ yaw: 0.86, pose: 'stare', face: 'shock', k: 1 }), openFlash: () => ({ yaw: 0.86, pose: 'recoil', face: 'scream', k: 1, hands: 'flinch' }),
  };
  return Object.assign(s, M[mode] ? M[mode]() : {});
}

// ---- the jetty crowd (waiting for the last ferry; some won't make it), in the world
function oxJettyCrowd() {
  const L = [], r = new RNG(5);
  for (let i = 0; i < 26; i++) { const x = -1900 + r.range(-5.5, 5.5), z = -896 + r.range(4, 58); L.push({ look: OX_LOOKS[i % OX_LOOKS.length], x, z, y: 2.25, yaw: r.range(-0.5, 0.5) + (z > -850 ? 0 : 0), script: [[0, i % 3 ? 'stare' : 'point', 0.2], [175, 'wave'], [176.4, 'stare']], until: 182, ii: 40 + i }); }
  return L;
}

// ---- every shot of the sydney set
function oxFerryFrame(set, t, shot) {
  const mode = shot.mode, u = t - shot.t0, sh = oxSceneH(t, shot);
  if (!set.ferry) {   // (built once, on the first frame: the ferry, its people, you, your friend, the stranger)
    const f = oxFerry(set.scene); set.ferry = f;
    set.people = OX_FERRY_PEOPLE.map((s, i) => ({ P: oxPerson(s[0], f.G, 'f' + i), s, i }));
    set.you = new YouCharacter(f.G, { seed: 11, look: OX_YOU_LOOK });
    set.friend = new YouCharacter(f.G, { id: 'Friend', seed: 31, head: 1.14, look: OX_FRIEND_LOOK, iris: [70, 90, 60], jaw: 0.32 });
    for (const B of set.friend.face.brows) B.b.visible = false;   // (still no eyebrows)
    set.stranger = new YouCharacter(f.G, { id: 'Stranger', seed: 57, head: 1.12, look: OX_STRANGER_LOOK, iris: [60, 46, 34] });
    // the lighter: a red plastic body and a steel hood, held upright in his right fist (the flame comes out of the hood)
    const lt = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.085, 0.016), oxStd('#c8201a', 0.35)); f.G.add(lt); set.lighter = lt;   // (placed at his hand every frame, kept upright)
    const hood = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.02, 0.018), oxStd('#c9ccd0', 0.25, 0.9)); hood.position.set(0, 0.052, 0); lt.add(hood);
    // a moth at the deck lamp (hour fifteen: insects stay the size they are)
    { const m = new THREE.Group(); m.scale.setScalar(2.0); const wm = new THREE.MeshStandardMaterial({ color: '#8a7a64', roughness: 0.9, side: THREE.DoubleSide }), sh = new THREE.Shape();
      sh.moveTo(0, 0); sh.lineTo(0.036, 0.014); sh.lineTo(0.03, -0.012); sh.lineTo(0, -0.02); const wg = new THREE.ShapeGeometry(sh); wg.rotateX(-Math.PI / 2);
      const L = new THREE.Mesh(wg, wm), R = new THREE.Mesh(wg, wm); R.scale.x = -1; const body = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.003, 0.03, 6), oxStd('#5a4c3c', 0.9)); body.rotation.x = Math.PI / 2;
      m.add(L, R, body); f.G.add(m); set.moth = { m, L, R }; }
    // the near fire (flames, fireballs and glow that must read from centimetres away: the lighter, the deck in the cold open)
    set.FN = oxFlames(set.scene, 1500, { near: [0.02, 0.12] }); set.FBN = oxFlames(set.scene, 300, { sphere: true, near: [0.05, 0.3] }); set.AN = oxPuffs(set.scene, 2000, { additive: true, soft: 2.0, near: [0.02, 0.1] });
    set.nearL = new THREE.PointLight('#ff9a48', 0, 30, 2); set.scene.add(set.nearL);
    set.jetty = oxCrowd(set.scene, oxJettyCrowd());
    set.bucket = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.13, 0.28, 12), oxStd('#c8c4bc', 0.4, 0.7)); set.bucket.position.set(0, -0.15, 0.06); set.people[33].P.j.ra.hand.add(set.bucket);
    set.fireDir = new THREE.DirectionalLight('#ff7a30', 0); set.scene.add(set.fireDir); set.scene.add(set.fireDir.target);
    set.ash = oxPuffs(set.scene, 2500, { soft: 0.6, near: [0.05, 0.3] });
    set.pvc = oxPvcFacade(set.scene);
  }
  const F = oxFerryAt(t, shot), G = set.ferry.G;
  G.position.set(F.x, F.y, F.z); G.rotation.set(0, 0, 0); G.rotation.order = 'YXZ'; G.rotation.set(F.pitch, F.yaw, F.roll); G.updateMatrixWorld(true);
  set.ferry.gang.visible = F.h0 < 11.32;
  const L = set.light(t, mode === 'redSun' ? oxH(t) : sh);   // (the red sun: the true hour, so it has cleared the horizon by 6 AM)
  set.ferry.winM.emissiveIntensity = 0.8 * L.night + 0.1; set.ferry.lampM.emissiveIntensity = (mode === 'moth' ? 0.35 : 3) * L.night; set.ferry.deckLight.intensity = 9 * L.night;
  // ---- the people
  set.people.forEach(({ P, s, i }) => { const y = s[2] ? OX_UPPER : OX_DECK; P.root.position.set(s[1], y, s[3]); P.root.rotation.set(0, s[4], 0); P.apply(oxFerryPose(s, i, t, sh, mode)); P.root.visible = !(sh < 11.3 && (s[6] === 'rail' || s[6] === 'bench') && i % 2) && !((i === 4 || i === 0) && /lighter|open|question/i.test(mode)); });
  set.bucket.visible = mode === 'lighters';
  if (mode === 'lighters') { const c = set.people[33].P.root; c.position.set(14.6 + 1.2 * u, OX_DECK, -3.6 + 0.6 * Math.sin(u * 0.5)); c.rotation.y = 1.57; }
  const Y = oxYouOnFerry(mode, sh, t, u);
  set.you.place(Y.p[0], OX_DECK + (Y.p[1] || 0), Y.p[2], Y.yaw); set.you.pose((OX_P[Y.pose] || OX_P.stare)(t, 3, Y.arg), Y.hands || 'relax'); set.you.expr(Y.face, t, Y.k, Y.blink ? { blink: 1 } : {});
  set.you.visible(!(mode === 'boardRun' && u < 0) && shot.id !== 'K3');
  // your friend beside you (sitting with you when you sit)
  const sitting = /sit/i.test(Y.pose);
  set.friend.place(sitting ? 18.0 : OX_FRIEND_RAIL[0], OX_DECK, sitting ? -1.6 : OX_FRIEND_RAIL[2], sitting ? 1.57 : Y.yaw + 0.2);
  set.friend.pose((sitting ? OX_P.sitStare : OX_P[Y.pose === 'cough' ? 'stare' : Y.pose] || OX_P.stare)(t + 1.3, 7, 0.2), 'relax'); set.friend.expr(Y.face === 'awe' ? 'awe' : 'worry', t + 0.7, 0.7);
  set.friend.visible(F.h0 > 11.3 || mode === 'boardRun');
  // the stranger and the lighter (the last minute; the cold open)
  const lit = mode === 'lighterHand' || mode === 'lighterFaces' || mode === 'question' || mode === 'openLighter' || mode === 'openFlash';
  set.stranger.place(21.8, OX_DECK, -1.4, -2.28); set.stranger.visible(sh > 78 && lit);
  { const k = mode === 'lighterHand' ? MathX.smooth(u, 0.2, 1.0) : 1, p = basePose(); p.rSh = [0.15 + 0.65 * k, 0.12]; p.rEl = 0.3 + 0.6 * k; p.neck = 0.12 * k; p.headYaw = 0.05; set.stranger.pose(p, ['grip', 'relax']); set.stranger.expr(mode === 'openFlash' ? 'scream' : 'calm', t, 0.7); }
  set.lighter.visible = lit;
  { const hw = new THREE.Vector3(); set.stranger.j.ra.hand.updateMatrixWorld(true); set.stranger.j.ra.hand.getWorldPosition(hw); G.worldToLocal(hw); set.lighter.position.set(hw.x, hw.y + 0.045, hw.z); set.lighter.rotation.set(0, -2.28, 0); }
  // the moth
  set.moth.m.visible = mode === 'moth';
  if (mode === 'moth') { const a = t * 6.3, r = 0.15 + 0.05 * Math.sin(t * 4.1), M = set.moth; M.m.position.set(16.2 + 0.04 + Math.abs(Math.cos(a)) * r, OX_DECK + 2.25 + 0.09 * Math.sin(a * 1.7) + 0.03 * Math.sin(t * 11), -1.4 + Math.sin(a) * r);
    M.m.rotation.set(0.3 * Math.sin(t * 9), -a + 1.2, 0.2 * Math.sin(t * 7)); const fl = 0.25 + 0.95 * Math.abs(Math.sin(t * 38)); M.L.rotation.z = fl; M.R.rotation.z = -fl; }
  // the jetty's people
  set.jetty.frame(t, null); for (const q of set.jetty.people) q.P.root.visible = q.P.root.visible && F.h0 < 11.6;
  // eyes
  const head = set.you.headWorld(), fh = set.friend.headWorld();
  set.you.look(null); set.friend.look([head.x, head.y, head.z], 0.6);
  // ---- the fires (the land, the city, the ship) and the extras: the cold open's flash, the lighter, ash, embers
  const ltW = new THREE.Vector3(); set.lighter.updateMatrixWorld(true); set.lighter.localToWorld(ltW.set(0, 0.062, 0));
  // the near fire: the lighter's flame in pure oxygen (a white-hot jet, then the fireball that takes the deck); the spark
  { const FN = set.FN, FBN = set.FBN, AN = set.AN, W = G.matrixWorld, v = new THREE.Vector3(); let li = 0;
    FN.begin(t); FBN.begin(t); AN.begin();
    if (mode === 'openLighter') { const s0 = 1.3; if (u > s0) { const k = u - s0, j = MathX.smooth(k, 0, 0.7);
      AN.add(ltW.x, ltW.y + 0.02, ltW.z, 0.03 + 0.12 * j, 0.4, 1, 0.55, 0.2);
      for (let i = 0; i < 7; i++) FN.add(ltW.x + (oxR(i, 21) - 0.5) * 0.02 * (1 + 6 * j), ltW.y, ltW.z + (oxR(i, 22) - 0.5) * 0.02 * (1 + 6 * j), 0.025 + 0.16 * j * (0.6 + 0.5 * oxR(i, 23)), 0.07 + 0.7 * j * (0.6 + 0.6 * oxR(i, 24)), 0.7, 0.55, 3 + i * 2.1, 2.4);
      if (k > 0.5) oxFireball(FBN, AN, t, { p: [ltW.x, ltW.y + 0.18, ltW.z], t0: t - (k - 0.5), r: 0.26, heat: 0.45, seed: 4, life: 2.0, n: 16, sparks: 40 });
      li = 0.04 + 2.5 * j * j; } }
    if (mode === 'openFlash') { const R = 1.0 + 13 * MathX.smooth(u, 0, 1.3);
      for (let i = 0; i < 200; i++) { const a = oxR(i, 1) * 6.283, r = R * Math.sqrt(oxR(i, 2)), lx = 21.8 + Math.cos(a) * r, lz = -1.4 + Math.sin(a) * r; if (Math.abs(lz) > OX_FHALF(lx) - 0.1 || lx > 25 || (lx < 16.2 && lx > -16.2) || Math.hypot(lx - 16.8, lz - 0.7) < 2.6) continue;
        v.set(lx, OX_DECK, lz).applyMatrix4(W); FN.add(v.x, v.y, v.z, 0.7 + 0.6 * oxR(i, 4), 1.4 + 2.0 * oxR(i, 3), 0.9, 0.7, i, 2.4); }
      v.set(21.8, OX_DECK + 1.4, -1.4).applyMatrix4(W); oxFireball(FBN, AN, t, { p: [v.x, v.y, v.z], t0: shot.t0 - 0.1, r: 2.0, heat: 0.45, seed: 9, life: 2.6, n: 34, sparks: 90 });
      li = 40 * (0.4 + 0.6 * MathX.smooth(u, 0, 0.6)); set.nearL.position.copy(v); }
    if (lit && mode === 'lighterHand' && u > 1.3) { const sp = Math.sin(u * 40) > 0.6 ? 1 : 0; AN.add(ltW.x, ltW.y, ltW.z, 0.02, 0.8 * sp, 1, 0.8, 0.4); li = 0.05 * sp; }
    FN.end(); FBN.end(); AN.end();
    if (mode !== 'openFlash') set.nearL.position.set(ltW.x, ltW.y + 0.1, ltW.z);
    set.nearL.intensity = li * oxFlicker(t, 3); }
  set.fires(t, sh, { extra: (FF, S2, A2, heat) => {
    if (mode === 'pvc') for (const w of set.pvc.wins) { const k = MathX.smooth(u, w.t0, w.t0 + 0.8); if (k <= 0) continue; for (let j = 0; j < 4; j++) FF.add(w.x + 0.3, w.y - 0.9 + j * 0.55, w.z + (j % 2 ? -0.75 : 0.75), 0.7, 1.4 + 1.2 * heat, 0.9 * k, heat, w.x * 3 + j, 1.2); FF.add(w.x + 0.3, w.y + 0.95, w.z, 1.8, 2.6 + 2 * heat, 0.9 * k, heat, w.z, 1.0); }
    // embers drifting over the harbour (from the burning shore)
    if (sh > 10 && sh < 14) { const cp = set.camera.position; for (let i = 0; i < 60; i++) { const a = ((t * 0.12 + oxR(i, 4)) % 1); A2.add(cp.x + (oxR(i, 5) - 0.5) * 60 + a * 30, cp.y + (oxR(i, 6) - 0.3) * 30 - a * 6, cp.z + (oxR(i, 7) - 0.5) * 60 - a * 20, 0.08, 0.8 * (1 - a) * (0.6 + 0.4 * Math.sin(t * 9 + i)), 1, 0.5, 0.15); } }
    void heat; void S2;
  } });
  // the ash: grey flakes falling everywhere (hour 70 on), drifting, settling
  set.ash.begin();
  { const k = MathX.smooth(sh, 70, 75), cp = set.camera.position;
    const wrap = (b, c, S) => c - S / 2 + ((((b - c) % S) + S) % S);
    if (k > 0) for (let i = 0; i < 2400; i++) { const per = 7, a = ((t / per + oxR(i, 8)) % 1), x = wrap(oxR(i, 9) * 28 + Math.sin(t * 0.7 + i) * 0.5 + t * 0.4, cp.x, 28), z = wrap(oxR(i, 10) * 28, cp.z, 28), y = cp.y + 7 - a * 12;
      set.ash.add(x, y, z, 0.05 + 0.09 * oxR(i, 11), 0.9 * k, 0.44, 0.43, 0.42); } }
  set.ash.end();
  // the fire light from the coast (at night: orange from the west)
  { const cp = set.camera.position; set.fireDir.position.set(cp.x - 800, cp.y + 120, cp.z + 200); set.fireDir.target.position.copy(cp); set.fireDir.target.updateMatrixWorld(); set.fireDir.intensity = 0.9 * set.burning * (1 - set.day) + 0.12 * set.burning; }
  // the sea's wake
  set.sea.U.uFerry.value.set(F.x, F.z, F.yaw, 0); set.sea.U.uSpeed.value = F.v;
  set.X = { F, sh, sd: L.sd, head: [head.x, head.y, head.z], fh: [fh.x, fh.y, fh.z], lt: [ltW.x, ltW.y, ltW.z] };
  // ---- the camera
  const C = (OX_SYD_CAM[mode] || OX_SYD_CAM.dayDeck)(u, t, set, F, sh);
  const p = C.local ? new THREE.Vector3(...C.p).applyMatrix4(G.matrixWorld) : new THREE.Vector3(...C.p);
  const at = C.localAt ? new THREE.Vector3(...C.at).applyMatrix4(G.matrixWorld) : new THREE.Vector3(...C.at);
  const dr = oxDrift(t, C.drift ?? 0.02, 0.4, shot.id.length);
  oxCam(set.camera, [p.x + dr[0], p.y + dr[1], p.z + dr[2]], [at.x, at.y, at.z], C.fov || 45, C.roll || 0);
  set.camera.near = C.near || (C.local ? 0.05 : 1); set.camera.far = 60000; set.camera.updateProjectionMatrix();
  // the sun's shadow box around what we look at (the ferry when close)
  const cAt = C.shC || (C.local ? [G.position.x, 3, G.position.z] : [at.x, at.y, at.z]);
  oxShadowFollowY(set.sun, L.sd, cAt, C.shadowR || (C.local ? 34 : 400), 2048, 1200);
}

// ---- the cameras (u: seconds into the shot). local: p (and localAt: at) in the ferry's frame
const OX_SYD_CAM = (() => {
  const push = (a, b, u, d) => oxV(a, b, MathX.clamp(u / d, 0, 1));
  const ferryW = (F, x, y, z) => { const c = Math.cos(F.yaw), s = Math.sin(F.yaw); return [F.x + c * x + s * z, F.y + y, F.z - s * x + c * z]; };
  const youFace = (set, d, side, shift, fov = 32) => { const h = set.X.head || [0, 0, 0]; const c = oxFace(h, set.you.root.rotation.y + set.ferry.G.rotation.y, d, side, 0.02, shift, fov); return Object.assign(c, { near: 0.03, drift: 0.006, shC: h, shadowR: 6 }); };
  const local = (p, at, fov, o = {}) => Object.assign({ local: true, localAt: true, p, at, fov }, o);
  return {
    // the cold open: 100 % (after the end)
    openLighter: (u, t, set) => { const l = set.X.lt || [0, 0, 0]; return { local: true, p: oxPush([20.45, OX_DECK + 1.48, -2.3], [20.62, OX_DECK + 1.5, -2.12], u, 2.2), at: [l[0], l[1] + 0.16 + 0.1 * MathX.smooth(u, 1.3, 2.0), l[2]], fov: 42, near: 0.02, drift: 0.004, shC: l, shadowR: 5 }; },
    openFlash: (u) => local(oxPush([17.0, OX_DECK + 1.65, 0.6], [16.6, OX_DECK + 1.6, 0.8], u, 1.5), [23.0, OX_DECK + 1.4, -1.6], 58, { shadowR: 14, drift: 0.05 }),
    // hour ten: the harbour at dusk; the wharf
    wharfAerial: (u) => ({ p: push([-3400, 260, 600], [-3200, 240, 520], u, 6), at: [-1700, 0, -900], fov: 46, shadowR: 600, drift: 0.4 }),
    wharfCrowd: (u) => ({ p: push([-1888, 4.2, -822], [-1888.5, 4.2, -823], u, 2.4), at: [-1900, 3.0, -860], fov: 44, shC: [-1900, 2, -850], shadowR: 30 }),
    sunsetWide: (u) => ({ p: push([-1700, 12, -700], [-1720, 12, -710], u, 4), at: [-2600, 30, -1100], fov: 48, shC: [-1900, 2, -840], shadowR: 80 }),
    boardRun: (u, t, set) => local([22.4, OX_DECK + 1.6, -1.2], [20.0, OX_DECK + 1.0, -6.0], 46, { shadowR: 14 }),
    ferryLeave: (u, t, set, F) => ({ p: [-1890, 6.0, -880], at: [F.x, 3, F.z], fov: 42, shadowR: 80 }),
    // hours eleven to thirteen: under the bridge, past the Opera House, out through the Heads
    bridgeUnder: (u, t, set, F) => ({ local: true, p: [21.5, OX_DECK + 1.6, 1.8], at: [0, 62, 0], fov: 54, shadowR: 30 }),
    bridgeWide: (u, t, set, F) => ({ p: push([420, 22, 160], [400, 22, 150], u, 2.2), at: [0, 60, 0], fov: 50, shadowR: 400 }),
    operaWide: (u) => ({ p: push([980, 30, -120], [940, 28, -110], u, 3.6), at: [555, 34, 400], fov: 40, shadowR: 300 }),
    operaTiles: (u) => ({ p: push([590, 66, 300], [585, 64, 306], u, 3.2), at: [545, 52, 352], fov: 34, shadowR: 90 }),
    operaDeck: (u, t, set, F) => ({ local: true, p: [20.6, OX_DECK + 1.9, 2.4], at: [555, 32, 400], fov: 46, shadowR: 30 }),
    heads: (u, t, set, F) => ({ p: push([F.x + 260, 70, F.z - 340], [F.x + 240, 66, F.z - 330], u, 3), at: [F.x, 2, F.z], fov: 44, shadowR: 300 }),
    seaBehind: () => local([-23.6, OX_DECK + 2.0, 1.6], [-120, 10, -10], 50, { shadowR: 20 }),
    // at sea, night: hours fourteen to twenty
    tick14: () => local([24.3, OX_DECK + 1.9, 2.0], [17.0, OX_DECK + 0.9, -2.2], 52, { shadowR: 14 }),
    moth: (u, t, set) => { const m = set.moth.m.position; return local([17.45, OX_DECK + 1.95, -0.55], [m.x * 0.6 + 16.2 * 0.4, m.y * 0.6 + (OX_DECK + 2.25) * 0.4, m.z * 0.6 - 1.4 * 0.4], 30, { shadowR: 3, near: 0.02, drift: 0.002 }); },
    nightCoast: (u, t, set, F) => ({ p: push(ferryW(F, -60, 30, 140), ferryW(F, -40, 28, 150), u, 6), at: [F.x - 6000, 30, F.z + 800], fov: 44, shadowR: 200 }),
    deckNight: () => local([22.6, OX_DECK + 2.6, 2.6], [17.5, OX_DECK + 0.4, -1.4], 50, { shadowR: 14 }),
    // dawn, Sunday: the red sun, the lighters, Bondi
    dawnDeck: () => local([23.0, OX_DECK + 1.7, -0.6], [19.4, OX_DECK + 1.5, 3.0], 40, { shadowR: 10 }),
    redSun: (u, t, set, F) => { const sd = set.X.sd || oxSunDir(oxSceneH(t, { t0: t - u })); return { p: ferryW(F, 18.6, OX_DECK + 1.7, 2.6), at: [F.x + sd[0] * 5000, F.y + Math.max(sd[1], 0.01) * 5000 + 10, F.z + sd[2] * 5000], fov: 30, shadowR: 30 }; },
    lighters: (u) => local([17.6, OX_DECK + 2.05, -0.7], [15.6 + 1.2 * u, OX_DECK + 0.9, -3.6], 44, { shadowR: 10 }),
    bondiAerial: (u) => ({ p: push([OX_BONDI[0] + 900, 320, OX_BONDI[1] + 500], [OX_BONDI[0] + 780, 280, OX_BONDI[1] + 420], u, 4.4), at: [OX_BONDI[0] - 120, 0, OX_BONDI[1]], fov: 46, shadowR: 900 }),
    bondiSand: (u) => ({ p: push([OX_BONDI[0] + 60, 22, OX_BONDI[1] + 160], [OX_BONDI[0] + 40, 20, OX_BONDI[1] + 120], u, 4.4), at: [OX_BONDI[0] - 90, 0, OX_BONDI[1] - 40], fov: 46, shadowR: 140 }),
    bondiFerry: (u, t, set, F) => ({ local: true, p: [17.2, OX_DECK + 1.8, 1.2], at: [OX_BONDI[0] - 100, 20, OX_BONDI[1]], fov: 40, shadowR: 20 }),
    bondiSmoke: (u) => ({ p: push([OX_BONDI[0] + 300, 60, OX_BONDI[1] - 300], [OX_BONDI[0] + 280, 60, OX_BONDI[1] - 260], u, 4), at: [OX_BONDI[0] - 900, 80, OX_BONDI[1] + 100], fov: 42, shadowR: 600 }),
    // Sunday morning: hour twenty-four
    dayDeck: () => local([24.0, OX_DECK + 2.1, -2.4], [16.0, OX_DECK + 0.9, 1.2], 50, { shadowR: 14 }),
    pvc: (u) => { const a = OX_PVC; return { p: push([a[0] + 30, a[1] + 9, a[2] + 4], [a[0] + 26, a[1] + 8.6, a[2] + 3], u, 5), at: [a[0], a[1] + 7, a[2] + 2], fov: 40, shadowR: 40 }; },
    turnCity: (u, t, set) => { const h = set.X.head || [0, 0, 0]; return Object.assign(youFace(set, 1.05, 0.25, 0, 34), {}); },
    cityLong: (u, t, set, F) => ({ p: ferryW(F, 18.0, OX_DECK + 1.7, -4.2), at: push([400, 140, 1300], [380, 150, 1250], u, 5.4), fov: 9, shadowR: 30 }),
    cityTowers: (u) => ({ p: push([2600, 200, 300], [2500, 210, 360], u, 4.5), at: [300, 120, 1300], fov: 34, shadowR: 1500 }),
    cityFerry: (u, t, set, F) => ({ p: push(ferryW(F, 70, 24, 60), ferryW(F, 60, 26, 70), u, 4.5), at: [F.x - 2000, 40, F.z], fov: 46, shadowR: 200 }),
    // Sunday afternoon: half oxygen
    afternoon: () => local([22.5, OX_DECK + 1.6, 1.0], [18.0, OX_DECK + 0.9, -2.2], 44, { shadowR: 10 }),
    deckHalf: () => local([23.2, OX_DECK + 2.8, 2.4], [17.0, OX_DECK + 0.6, -1.0], 52, { shadowR: 14 }),
    youSit: (u, t, set) => youFace(set, 1.15, -0.1, 0.2, 38),
    youFace: (u, t, set) => youFace(set, 1.0, 0.1, 0.2, 35),
    sunsetRed: (u, t, set, F) => ({ p: ferryW(F, 26, 6, -16), at: [F.x - 5000, 60, F.z + 200], fov: 40, shadowR: 200 }),
    droneNight: (u, t, set, F) => { const a = 0.4 + u * 0.06; return { p: [F.x + Math.cos(a) * 120, 48, F.z + Math.sin(a) * 120], at: [F.x, 4, F.z], fov: 46, shadowR: 120 }; },
    coastNight2: (u, t, set, F) => ({ p: ferryW(F, -10, 14, -12), at: [F.x - 6000, 60, F.z - 2000], fov: 30, shadowR: 100 }),
    deckSleep: () => local([20.2, OX_DECK + 1.45, -3.9], [18.0, OX_DECK + 0.85, -2.3], 50, { shadowR: 6, near: 0.03 }),
    stars: () => local([23.6, OX_DECK + 1.1, -1.2], [34, 30, -9], 56, { shadowR: 8 }),
    // Monday: Apollo's sixty percent; Everest; morning
    night39: () => local([23.8, OX_DECK + 1.7, -1.0], [19.4, OX_DECK + 1.4, -3.2], 40, { shadowR: 10 }),
    nightDeck2: () => local([16.5, OX_DECK + 2.2, 3.3], [21.0, OX_DECK + 0.6, -2.0], 50, { shadowR: 14 }),
    coastNight3: (u, t, set, F) => ({ p: push(ferryW(F, 40, 60, -220), ferryW(F, 30, 60, -200), u, 4), at: [F.x, 3, F.z], fov: 46, shadowR: 200 }),
    night42: () => local([23.6, OX_DECK + 1.8, -0.6], [19.6, OX_DECK + 1.5, -3.3], 40, { shadowR: 10 }),
    youGood: (u, t, set) => youFace(set, 0.9, 0.05, 0, 32),
    dawnHaze: (u, t, set, F) => ({ p: ferryW(F, 26, 5, 14), at: [F.x + 4000, 40, F.z - 600], fov: 36, shadowR: 200 }),
    deckMorning: () => local([22.8, OX_DECK + 2.2, 2.8], [18.5, OX_DECK + 0.9, -2.4], 48, { shadowR: 12 }),
    morning48: () => local([23.2, OX_DECK + 1.8, -0.4], [19.6, OX_DECK + 1.4, -3.3], 40, { shadowR: 10 }),
    coughFace: (u, t, set) => youFace(set, 0.85, -0.05, 0, 32),
    coughDeck: () => local([16.7, OX_DECK + 1.7, 2.9], [21.0, OX_DECK + 1.0, -1.0], 46, { shadowR: 12 }),
    coughWide: (u, t, set, F) => ({ p: push(ferryW(F, 110, 40, 90), ferryW(F, 90, 36, 80), u, 6), at: [F.x, 4, F.z], fov: 44, shadowR: 150 }),
    ashBegin: () => local([22.6, OX_DECK + 1.5, -1.6], [19.6, OX_DECK + 1.9, -3.3], 40, { shadowR: 10 }),
    afternoon55pre: () => local([16.6, OX_DECK + 2.2, 2.8], [20.6, OX_DECK + 1.0, -2.2], 46, { shadowR: 12 }),
    dusk56: (u, t, set, F) => ({ p: push(ferryW(F, -120, 30, 60), ferryW(F, -100, 28, 70), u, 6), at: [F.x - 4000, 30, F.z + 400], fov: 40, shadowR: 200 }),
    night60: () => local([20.4, OX_DECK + 1.4, 1.6], [18.0, OX_DECK + 0.8, -2.0], 42, { shadowR: 8 }),
    nightSea2: (u, t, set, F) => ({ p: push(ferryW(F, 200, 60, 260), ferryW(F, 180, 56, 250), u, 5), at: [F.x, 3, F.z], fov: 40, shadowR: 300 }),
    // Tuesday: the ship, the ash, a hundred percent
    night66: () => local([23.8, OX_DECK + 1.7, 0.4], [19.4, OX_DECK + 1.4, 3.0], 40, { shadowR: 10 }),
    shipFire: (u, t, set, F) => ({ p: ferryW(F, 20, OX_DECK + 1.7, 3.4), at: push([12800, 30, 900], [12780, 30, 900], u, 4.6), fov: 7, shadowR: 30 }),
    shipClose: (u) => ({ p: push([12450, 40, 1260], [12470, 38, 1230], u, 6), at: [12800, 18, 900], fov: 42, shadowR: 400 }),
    watchShip: () => ({ local: true, p: [16.4, OX_DECK + 1.9, 1.4], at: [12800, 30, 900], fov: 24, shadowR: 10 }),   // (past a passenger at the rail: the burning ship 4 km off)
    dawn70: (u, t, set, F) => ({ p: push(ferryW(F, 50, 18, 120), ferryW(F, 40, 18, 110), u, 5), at: [F.x + 3000, 30, F.z + 300], fov: 40, shadowR: 200 }),
    day74: () => local([23.6, OX_DECK + 2.0, -2.0], [17.2, OX_DECK + 0.8, 1.6], 50, { shadowR: 14 }),
    ashFall: () => local([18.4, OX_DECK + 1.4, -1.4], [21.0, OX_DECK + 1.9, -4.0], 46, { shadowR: 10 }),
    ashYou: (u, t, set) => youFace(set, 0.8, -0.12, 0, 30),
    ashWide: (u, t, set, F) => ({ p: push(ferryW(F, 60, 16, -60), ferryW(F, 50, 15, -50), u, 5.5), at: [F.x, 4, F.z], fov: 44, shadowR: 150 }),
    h79: () => local([23.4, OX_DECK + 1.8, -0.2], [19.6, OX_DECK + 1.5, -3.3], 40, { shadowR: 10 }),
    pureDeck: () => local([24.2, OX_DECK + 2.6, 2.4], [17.4, OX_DECK + 0.8, -1.2], 52, { shadowR: 14 }),
    lighterHand: (u, t, set) => { const l = set.X.lt || [0, 0, 0]; return { local: true, p: oxPush([20.45, OX_DECK + 1.48, -2.3], [20.6, OX_DECK + 1.5, -2.15], u, 2.4), at: [l[0], l[1] + 0.1, l[2]], fov: 40, near: 0.02, drift: 0.004, shC: l, shadowR: 5 }; },
    lighterFaces: () => local([21.0, OX_DECK + 1.55, -1.35], [19.4, OX_DECK + 1.45, -3.2], 42, { shadowR: 10, near: 0.03 }),
    question: (u, t, set) => { const h = set.X.head || [0, 0, 0]; return Object.assign(youFace(set, 1.0 + 0.3 * MathX.smooth(u, 0, 6), 0.3, -0.3, 34), {}); },
    // (a few fallbacks)
    deckFallback: () => local([23.0, OX_DECK + 1.8, 0], [18.0, OX_DECK + 1.0, 0], 46),
  };
})();
// the facade that burns at hour twenty-four (PVC window frames): an apartment block on the parade behind Bondi
const OX_PVC = [OX_BONDI[0] - 296, 0, OX_BONDI[1] - 340];
function oxPvcFacade(scene) {
  OX_PVC[1] = oxLandY(OX_PVC[0], OX_PVC[2]);
  const G = new THREE.Group(); G.position.set(OX_PVC[0], OX_PVC[1], OX_PVC[2]); scene.add(G);
  const wall = oxStd('#e2d6bc', 0.85), frameM = oxStd('#f4f4f0', 0.4), glass = new THREE.MeshStandardMaterial({ color: '#1a2228', roughness: 0.1, metalness: 0.4, emissive: '#ff7a2a', emissiveIntensity: 1.2 });
  const b = new THREE.Mesh(new THREE.BoxGeometry(14, 16, 26), wall); b.position.set(-7, 8, 0); b.castShadow = b.receiveShadow = true; G.add(b);
  const wins = [];
  for (let f = 0; f < 4; f++) for (let k = 0; k < 5; k++) { const y = 2.2 + f * 3.4, z = -9.6 + k * 4.8;
    const gl = new THREE.Mesh(new THREE.BoxGeometry(0.05, 1.7, 2.2), glass); gl.position.set(0.03, y, z); G.add(gl);
    for (const [dy, dz, hh, ww] of [[0.92, 0, 0.14, 2.5], [-0.92, 0, 0.14, 2.5], [0, 1.18, 1.98, 0.14], [0, -1.18, 1.98, 0.14], [0, 0, 1.7, 0.08]]) { const m = new THREE.Mesh(new THREE.BoxGeometry(0.16, hh, ww), frameM); m.position.set(0.08, y + dy, z + dz); G.add(m); }
    wins.push({ x: OX_PVC[0] + 0.1, y: OX_PVC[1] + y, z: OX_PVC[2] + z, t0: 0.3 + 0.35 * ((f * 5 + k * 3) % 7) }); }
  return { G, wins };
}

// ---- labels in the sydney set
function oxSydLabels(set, t, shot) {
  const mode = shot.mode, u = t - shot.t0, a = MathX.smooth(u, 0.35, 0.8), L = [];
  const X = set.X;
  if (mode === 'boardRun' && X.head) L.push({ p: [X.head[0], X.head[1] + 0.32, X.head[2]], text: 'YOU', a, you: true });
  if ((mode === 'boardRun' || mode === 'deckSleep' || mode === 'lighterFaces') && X.fh) L.push({ p: [X.fh[0], X.fh[1] + 0.32, X.fh[2]], text: 'YOUR FRIEND', a: a * (1 - MathX.smooth(u, 3.0, 3.5)), you: true });
  if (mode === 'bridgeWide') L.push({ p: [0, 140, 0], text: 'HARBOUR BRIDGE', sub: '134 M · STEEL', a, side: 'l' });
  if (mode === 'operaWide') L.push({ p: [555, 72, 400], text: 'SYDNEY OPERA HOUSE', sub: 'TILES AND CONCRETE', a, side: 'r' });
  if (mode === 'bondiAerial') L.push({ p: [OX_BONDI[0] - 100, 8, OX_BONDI[1]], text: 'BONDI BEACH', sub: 'SAND DOESN’T BURN', a, side: 'r' });
  if (mode === 'cityTowers') L.push({ p: [380, 260, 1250], text: 'SYDNEY', sub: 'THE CITY CENTRE', a, side: 'r' });
  if (mode === 'pvc') L.push({ p: [OX_PVC[0], OX_PVC[1] + 12, OX_PVC[2] + 2], text: 'PVC WINDOW FRAMES', sub: 'BURN ON THEIR OWN ABOVE ~45 %', a, side: 'r' });
  if (mode === 'shipFire') L.push({ p: [12800, 40, 900], text: 'A CONTAINER SHIP', sub: '4 KM AWAY', a, side: 'l' });
  if ((mode === 'tick14' || mode === 'dawnDeck') && X.head) L.push({ p: [X.head[0], X.head[1] + 0.32, X.head[2]], text: 'YOU', a: a * (1 - MathX.smooth(u, 2.5, 3.0)), you: true });
  if (mode === 'lighterHand') L.push({ p: X.lt, text: 'A LIGHTER', a: a * MathX.smooth(u, 0.9, 1.3), side: 'r' });
  return L;
}
