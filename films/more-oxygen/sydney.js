/* =====================================================================
   SYDNEY — the harbour and the coast, from the wharf you run for at sunset to the open sea where your ferry waits
   out the days: the Harbour Bridge, the Opera House, the city, the Heads, Bondi Beach, the Tasman Sea; the burning
   shores (a fire on every hill, by story hour), the smoke, the night glow, the red sun, the ships. Your ferry and its
   people are ferry.js; this file is the place.
   Frame: metres, x east, y up, z south; the Harbour Bridge's arch is at the origin (it runs north–south), water at
   y = 0. Story hours drive the light and the fires; each shot pins its own hour (oxSceneH) so nothing races inside
   a shot.
   ===================================================================== */

// a shot's scene hour: its first frame's story hour, then an hour every two minutes (shadows and the sun stay put)
function oxSceneH(t, shot) { return shot && shot.h !== undefined ? oxStoryOf(t, shot) : oxH(shot ? shot.t0 : t) + (t - (shot ? shot.t0 : t)) / 120; }

// ---- the water: the harbour (a channel along a line, its half-width) and the ocean (east of the coast)
const OX_HARBOUR = [[-4600, -900, 280], [-3000, -780, 300], [-1900, -560, 330], [-1000, -260, 300], [-300, -40, 270], [0, 0, 262], [350, -20, 300], [800, -60, 300],
  [1500, -160, 600], [2400, -400, 780], [3400, -620, 880], [4600, -920, 980], [5800, -1500, 980], [6800, -2200, 860], [7700, -2760, 740], [8600, -3000, 900], [9800, -2800, 2600]];
const OX_COAST = [[-12000, 9300], [-6000, 8900], [-4300, 8650], [-3500, 8700], [-3150, 9150], [-2000, 7600], [-1000, 7300], [0, 7200], [1500, 7000], [3000, 6900], [3700, 6780],
  [3950, 6420], [4200, 6250], [4450, 6330], [4700, 6680], [5200, 6900], [7000, 7000], [12000, 7100]];
const OX_BONDI = [6255, 4210];   // the middle of the beach (the water's edge)
const OX_OPERA = [555, 400];
function oxCoastX(z) { const C = OX_COAST; if (z <= C[0][0]) return C[0][1]; for (let i = 0; i < C.length - 1; i++) if (z < C[i + 1][0]) return MathX.lerp(C[i][1], C[i + 1][1], (z - C[i][0]) / (C[i + 1][0] - C[i][0])); return C[C.length - 1][1]; }
// how far inside the land a point is (m; negative: in the water)
function oxShore(x, z) {
  let d = oxCoastX(z) - x;
  const H = OX_HARBOUR;
  for (let i = 0; i < H.length - 1; i++) {
    const a = H[i], b = H[i + 1], vx = b[0] - a[0], vz = b[1] - a[1], L2 = vx * vx + vz * vz, u = MathX.clamp(((x - a[0]) * vx + (z - a[1]) * vz) / L2, 0, 1);
    const w = MathX.lerp(a[2], b[2], u), dd = Math.hypot(x - a[0] - vx * u, z - a[1] - vz * u) - w;
    if (dd < d) d = dd;
  }
  // Bennelong Point (the Opera House's podium) and Dawes Point stand out into the water
  d = Math.max(d, 90 - Math.hypot((x - OX_OPERA[0]) * 1.3, z - OX_OPERA[1] - 40));
  return d;
}
function oxLandY(x, z) {
  const d = oxShore(x, z);
  if (d < 0) return -6 + Math.max(-30, d * 0.05);
  const beach = MathX.smooth(Math.hypot((x - OX_BONDI[0]) * 0.7, z - OX_BONDI[1]), 900, 600);   // (1 at Bondi: low sand)
  const ocean = MathX.smooth(oxCoastX(z) - x, 400, 0);                                         // (the ocean coast: sandstone cliffs)
  let y = 4 + Math.min(d, 1600) * 0.045 + 22 * (0.5 + 0.5 * noise1(x * 0.0011 + z * 0.0004, 3)) * MathX.smooth(d, 0, 500) + 8 * noise1(x * 0.004, 5) * MathX.smooth(d, 0, 200);
  y = Math.max(y, ocean * (1 - beach) * 70 * MathX.smooth(d, 0, 40));                          // (cliffs rise straight from the sea)
  y = MathX.lerp(y, 1.5 + d * 0.06, beach * MathX.smooth(d, 260, 0));
  return y * MathX.smooth(d, -2, 14) + (d < 14 ? -1 + d * 0.1 : 0);
}

// ---- when each part of Sydney burns (story hours): the north first (the bush you left), then everything
function oxSydBurnH(x, z) {
  const n = 1.5 * noise1(x * 0.0007 + z * 0.0003, 21) + 0.8 * noise1(x * 0.003, 22);
  if (Math.hypot(x - OX_OPERA[0], z - OX_OPERA[1]) < 140) return Infinity;            // (the Opera House: tiles and concrete)
  if (z < -400) return 8.5 + Math.max(0, x / 3000) + n + Math.max(0, z + 1500) / 600;    // the north shore
  if (x < 1500 && z > 500 && z < 2300 && x > -600) return 25 + n * 0.6;                 // the city
  if (Math.hypot(x - OX_BONDI[0], z - OX_BONDI[1]) < 2600) return 20.6 + Math.max(0, Math.hypot(x - OX_BONDI[0], z - OX_BONDI[1]) - 500) / 2500 + n * 0.5;   // behind Bondi
  return 15 + Math.max(0, x) / 1200 + n;                                                // the south and the eastern suburbs
}
// the smoke in the air (0 clear … 1 thick) at story hours h
const oxSmokeH = (h) => MathX.clamp(0.25 + 0.35 * MathX.smooth(h, 9, 20) + 0.25 * MathX.smooth(h, 20, 45) + 0.1 * MathX.smooth(h, 60, 76), 0, 0.95);

// ---- the Harbour Bridge: a steel arch of two trusses (503 m span, 134 m high), its deck at 49 m, four granite pylons
function oxHarbourBridge(scene) {
  const G = new THREE.Group(); scene.add(G);
  const steel = oxStd('#5d656c', 0.62, 0.55), granite = oxStd('#b7aa90', 0.85), lampM = new THREE.MeshStandardMaterial({ color: '#ffe2a8', emissive: '#ffcf80', emissiveIntensity: 0 });
  const S = 251.5, topY = (z) => 57 + 77 * (1 - (z / S) ** 2), botY = (z) => 116 * (1 - (z / S) ** 2);
  const bars = [];   // [a, b, r]
  for (const x of [-14.5, 14.5]) {
    const N = 28;
    for (let i = 0; i < N; i++) { const z0 = -S + 2 * S * i / N, z1 = -S + 2 * S * (i + 1) / N;
      bars.push([[x, topY(z0), z0], [x, topY(z1), z1], 2.4], [[x, botY(z0), z0], [x, botY(z1), z1], 2.8]);
      bars.push([[x, botY(z0), z0], [x, topY(z0), z0], 1.1], [[x, botY(z0), z0], [x, topY(z1), z1], 0.8]); }
    bars.push([[x, botY(S), S], [x, topY(S), S], 1.2]);
  }
  // cross bracing between the trusses (top), the hangers to the deck
  for (let i = 1; i < 28; i += 2) { const z = -S + 2 * S * i / 28; bars.push([[-14.5, topY(z), z], [14.5, topY(z), z], 0.7]); if (botY(z) > 52) for (const x of [-14.5, 14.5]) bars.push([[x, botY(z), z], [x, 50, z], 0.35]); }
  const bg = new THREE.BoxGeometry(1, 1, 1), I = new THREE.InstancedMesh(bg, steel, bars.length), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), U = new THREE.Vector3(0, 1, 0);
  bars.forEach(([a, b, r], i) => { const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A), L = d.length(); Q.setFromUnitVectors(U, d.normalize()); M.compose(A.clone().add(B).multiplyScalar(0.5), Q, new THREE.Vector3(r, L, r)); I.setMatrixAt(i, M); });
  I.castShadow = true; G.add(I);
  // the deck (road and rail), its approach spans on columns
  const deck = new THREE.Mesh(new THREE.BoxGeometry(48, 5, 1150), steel); deck.position.set(0, 47.5, 0); G.add(deck);
  for (let z = -560; z <= 560; z += 40) if (Math.abs(z) > 300) for (const x of [-18, 18]) { const c = new THREE.Mesh(new THREE.BoxGeometry(4, 45, 4), granite); c.position.set(x, 22.5, z); G.add(c); }
  for (const z of [-266, 266]) for (const x of [-27, 27]) { const p = new THREE.Mesh(new THREE.BoxGeometry(22, 89, 34), granite); p.position.set(x, 44.5, z + Math.sign(z) * 6); p.castShadow = true; G.add(p);
    const cap = new THREE.Mesh(new THREE.BoxGeometry(24, 4, 36), granite); cap.position.set(x, 87, z + Math.sign(z) * 6); G.add(cap); }
  // the lamps along the deck (on at night) and the floodlit arch
  const lamps = new THREE.InstancedMesh(new THREE.SphereGeometry(0.9, 6, 4), lampM, 60);
  for (let i = 0; i < 60; i++) { M.makeTranslation(i % 2 ? 23 : -23, 51, -560 + (i >> 1) * 38.6); lamps.setMatrixAt(i, M); }
  G.add(lamps);
  return { G, steel, lampM, topY, botY };
}

// ---- the Opera House: white shells of tiles on a granite podium at Bennelong Point (the sails face the harbour)
function oxTileCanvas2() {
  return oxCanvas(256, 256, (g) => {
    g.fillStyle = '#f2efe6'; g.fillRect(0, 0, 256, 256);
    for (let y = 0; y < 256; y += 16) for (let x = 0; x < 256; x += 16) { g.fillStyle = (x + y) % 32 ? '#f7f4ec' : '#e6dfcd'; g.fillRect(x + 1, y + 1, 14, 14); }
    g.strokeStyle = 'rgba(190,180,150,0.6)'; g.lineWidth = 3; for (let k = -256; k < 256; k += 64) { g.beginPath(); g.moveTo(k, 0); g.lineTo(k + 128, 128); g.lineTo(k, 256); g.stroke(); }
  });
}
function oxOperaHouse(scene) {
  const G = new THREE.Group(); G.position.set(OX_OPERA[0], 0, OX_OPERA[1]); G.rotation.y = 0.18; scene.add(G);
  const tileM = new THREE.MeshStandardMaterial({ map: oxTex(oxTileCanvas2(), { aniso: 8 }), roughness: 0.35, metalness: 0.0, emissive: '#fff4dc', emissiveIntensity: 0, side: THREE.DoubleSide });
  tileM.map.repeat.set(6, 6);
  const podM = oxStd('#c9b89a', 0.85), glassM = new THREE.MeshStandardMaterial({ color: '#3a3020', roughness: 0.15, metalness: 0.5, emissive: '#ffb060', emissiveIntensity: 0 });
  const pod = new THREE.Mesh(new THREE.BoxGeometry(120, 14, 190), podM); pod.position.set(0, 7, 20); pod.castShadow = pod.receiveShadow = true; G.add(pod);
  const steps = new THREE.Mesh(new THREE.BoxGeometry(96, 7, 30), podM); steps.position.set(0, 3.5, 128); G.add(steps);
  // one shell: a curved triangle (two base corners on the podium, an apex up and leaning), bulging outward
  const shell = (cx, cz, w, h, lean, face) => {
    const nu = 18, nv = 14, pos = [], uv = [], idx = [];
    for (let i = 0; i <= nv; i++) { const v = i / nv;
      for (let j = 0; j <= nu; j++) { const u = j / nu, s = (u - 0.5) * 2 * (1 - v);
        const x = cx + s * w / 2, y = 14 + h * v, z = cz + face * (lean * h * v * v + 18 * Math.sin(Math.PI * (1 - v)) * (1 - s * s) * 0.6 * (1 - v) + w * 0.18 * (1 - s * s) * Math.sin(Math.PI * v * 0.9));
        pos.push(x, y, z); uv.push(u * w / 20, v * h / 20); } }
    for (let i = 0; i < nv; i++) for (let j = 0; j < nu; j++) { const a = i * (nu + 1) + j, b = a + 1, c = a + nu + 1, d = c + 1; idx.push(a, b, c, b, d, c); }   // (wound to face up: the other way round, the sea was culled from above)
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
    const m = new THREE.Mesh(g, tileM); m.castShadow = m.receiveShadow = true; G.add(m); return m;
  };
  // two halls side by side (the concert hall west, the opera theatre east), each a row of shells; the restaurant
  for (const [hx, sc] of [[-26, 1], [26, 0.9]]) {
    const L = [[60, 66, 0.55, -1, -10], [56, 58, 0.5, -1, 18], [50, 44, 0.45, -1, 42], [44, 30, 0.4, -1, 62], [46, 48, 0.35, 1, -40], [40, 34, 0.3, 1, -62]];
    for (const [w, h, lean, face, z] of L) shell(hx, z, w * sc * 0.8, h * sc, lean, face);
    // the glass walls under the shells' open ends (lit at night)
    const gw = new THREE.Mesh(new THREE.PlaneGeometry(40 * sc, 26 * sc), glassM); gw.position.set(hx, 14 + 13 * sc, 78); G.add(gw);
  }
  shell(-40, 108, 26, 22, 0.4, -1); shell(-40, 92, 22, 16, 0.3, 1);
  return { G, tileM, glassM };
}

// ---- the city: towers south of the bridge (their windows light at night; from hour 25 they burn)
function oxCity(scene) {
  const r = new RNG(55), towers = [];
  const winC = oxCanvas(64, 256, (g) => { g.fillStyle = '#1c232c'; g.fillRect(0, 0, 64, 256); for (let y = 2; y < 256; y += 8) for (let x = 2; x < 64; x += 8) { const k = hash1(x * 7 + y * 131); g.fillStyle = k > 0.45 ? '#f6d9a0' : '#2a3440'; g.fillRect(x, y, 5, 5); } });
  const dayM = new THREE.MeshStandardMaterial({ color: '#9aa8b6', roughness: 0.35, metalness: 0.45, emissive: '#ffffff', emissiveMap: oxTex(winC), emissiveIntensity: 0 });
  dayM.emissiveMap.wrapS = dayM.emissiveMap.wrapT = THREE.RepeatWrapping;
  const g = new THREE.BoxGeometry(1, 1, 1); g.translate(0, 0.5, 0);
  { const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 2, uv.getY(i) * 6); }
  const N = 90, I = new THREE.InstancedMesh(g, dayM, N), M = new THREE.Matrix4(), c = new THREE.Color();
  for (let i = 0; i < N; i++) {
    const x = r.range(-500, 1100), z = r.range(650, 2100), dc = Math.hypot(x - 300, z - 1250) / 900, h = Math.max(25, r.range(60, 300) * (1.1 - dc));
    const w = r.range(22, 48), d = r.range(22, 48), y = oxLandY(x, z);
    M.compose(new THREE.Vector3(x, y - 2, z), new THREE.Quaternion(), new THREE.Vector3(w, h, d)); I.setMatrixAt(i, M); I.setColorAt(i, c.setHSL(0.58, 0.08, r.range(0.45, 0.75)));
    towers.push({ x, z, y, w, d, h, bh: oxSydBurnH(x, z) + r.range(0, 2.5) });
  }
  I.castShadow = true; scene.add(I);
  return { I, M: dayM, towers };
}

// ---- the suburbs: houses on the hills (walls and roofs, instanced); each one's burn hour; Bondi's apartments
function oxSuburbs(scene) {
  const r = new RNG(66), list = [];
  for (let k = 0; k < 26000 && list.length < 4200; k++) {
    const x = r.range(-4500, 9000), z = r.range(-7000, 7000), d = oxShore(x, z);
    if (d < 25 || d > 2400) continue;
    if (x > -600 && x < 1100 && z > 600 && z < 2100) continue;                                   // (the city)
    if (Math.hypot(x - OX_OPERA[0], z - OX_OPERA[1]) < 220) continue;
    if (oxCoastX(z) - x < 120 && Math.hypot(x - OX_BONDI[0], z - OX_BONDI[1]) > 900) continue;    // (no houses on the cliff edge)
    const y = oxLandY(x, z); if (y > 95) continue;
    const near = Math.hypot(x - OX_BONDI[0], z - OX_BONDI[1]) < 1800 || d < 400 ? 1 : 0.35; if (r.next() > near) continue;
    list.push({ x, y, z, w: r.range(10, 16), d: r.range(9, 14), h: r.range(4, 7), ry: r.range(0, 3.14), bh: oxSydBurnH(x, z) + r.range(-0.6, 1.4), roof: r.next() });
  }
  const wg = new THREE.BoxGeometry(1, 1, 1); wg.translate(0, 0.5, 0);
  const rg = new THREE.ConeGeometry(0.75, 1, 4, 1); rg.rotateY(Math.PI / 4); rg.translate(0, 0.5, 0);
  const wm = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.9 }), rm = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.8 });
  const W = new THREE.InstancedMesh(wg, wm, list.length), R = new THREE.InstancedMesh(rg, rm, list.length), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), U = new THREE.Vector3(0, 1, 0), c = new THREE.Color();
  list.forEach((s, i) => { Q.setFromAxisAngle(U, s.ry);
    M.compose(new THREE.Vector3(s.x, s.y - 0.5, s.z), Q, new THREE.Vector3(s.w, s.h, s.d)); W.setMatrixAt(i, M); W.setColorAt(i, c.set(['#e8dcc4', '#c88a64', '#f0ece2', '#b9a58a'][i % 4]));
    M.compose(new THREE.Vector3(s.x, s.y + s.h - 0.5, s.z), Q, new THREE.Vector3(s.w * 1.45, 3.2, s.d * 1.45)); R.setMatrixAt(i, M); R.setColorAt(i, c.set(s.roof < 0.6 ? '#a8503a' : '#5a5e66')); });
  W.castShadow = R.castShadow = true; W.receiveShadow = R.receiveShadow = true; scene.add(W); scene.add(R);
  const black = new THREE.Color('#15110e'), base = list.map((s, i) => [new THREE.Color(['#e8dcc4', '#c88a64', '#f0ece2', '#b9a58a'][i % 4]), new THREE.Color(s.roof < 0.6 ? '#a8503a' : '#5a5e66')]);
  return { list, W, R,
    // burnt houses go black (by story hours)
    frame(h) { const key = Math.round(h * 4); if (key === this._k) return; this._k = key;
      list.forEach((s, i) => { const k = MathX.smooth(h, s.bh + 0.5, s.bh + 3); W.setColorAt(i, c.copy(base[i][0]).lerp(black, k * 0.9)); R.setColorAt(i, c.copy(base[i][1]).lerp(black, k * 0.9)); });
      W.instanceColor.needsUpdate = R.instanceColor.needsUpdate = true; } };
}

// ---- Bondi: the sand, the people on it (thousands), the pavilion, the apartments on the parade
function oxBondi(scene) {
  const G = new THREE.Group(); scene.add(G);
  // the people: little standing and sitting figures, instanced (a body and a head), packed on the sand
  const r = new RNG(77), P = [];
  for (let k = 0; k < 40000 && P.length < 3600; k++) {
    const a = r.range(-1, 1), x = OX_BONDI[0] - 120 * (1 - a * a) + r.range(-150, 30) + 40, z = OX_BONDI[1] + a * 520;
    const d = oxShore(x, z); if (d < 4 || d > 90) continue;
    P.push([x, oxLandY(x, z), z, r.next() < 0.55 ? 0 : 1, r.int(0, 7)]);
  }
  const bodyG = new THREE.CylinderGeometry(0.22, 0.26, 1.2, 6); bodyG.translate(0, 0.6, 0);
  const headG = new THREE.SphereGeometry(0.15, 6, 4); headG.translate(0, 1.38, 0);
  const shirt = ['#e05a4a', '#f2f0ea', '#4a8ac8', '#f2d04a', '#2a2c33', '#6a8a3c', '#d8484a', '#4ab0b8'];
  const BI = new THREE.InstancedMesh(bodyG, new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.9 }), P.length), HI = new THREE.InstancedMesh(headG, oxStd('#b07a58', 0.8), P.length);
  const M = new THREE.Matrix4(), c = new THREE.Color();
  P.forEach(([x, y, z, sit, col], i) => { M.compose(new THREE.Vector3(x, y, z), new THREE.Quaternion(), new THREE.Vector3(1, sit ? 0.6 : 1, 1)); BI.setMatrixAt(i, M); BI.setColorAt(i, c.set(shirt[col])); HI.setMatrixAt(i, M); });
  G.add(BI); G.add(HI);
  // the pavilion behind the sand (a long cream building with arches), the parade's apartments
  const cream = oxStd('#e9dcc0', 0.8), roofM = oxStd('#a8503a', 0.8);
  const pav = new THREE.Mesh(new THREE.BoxGeometry(30, 9, 150), cream); pav.position.set(OX_BONDI[0] - 230, oxLandY(OX_BONDI[0] - 230, OX_BONDI[1]) + 4.5, OX_BONDI[1]); pav.castShadow = true; G.add(pav);
  const rf = new THREE.Mesh(new THREE.BoxGeometry(32, 1.4, 152), roofM); rf.position.copy(pav.position); rf.position.y += 5; G.add(rf);
  const apts = [];
  for (let k = 0; k < 26; k++) { const z = OX_BONDI[1] - 640 + k * 50, x = OX_BONDI[0] - 290 - 30 * Math.abs(Math.sin(k * 0.3)) - 120 * ((k / 26 - 0.5) ** 2) * 4, h = 10 + 18 * oxR(k, 3), y = oxLandY(x, z);
    const b = new THREE.Mesh(new THREE.BoxGeometry(24, h, 40), oxStd(['#e8e2d4', '#d8c8a8', '#f0ece4', '#c8b898'][k % 4], 0.8)); b.position.set(x, y + h / 2 - 1, z); b.castShadow = b.receiveShadow = true; G.add(b); apts.push({ x, y, z, h }); }
  return { G, P, apts };
}

// ---- a container ship (it burns, hour sixty-six)
function oxShip(scene) {
  const G = new THREE.Group(); scene.add(G);
  const hullM = oxStd('#2a3a4a', 0.6, 0.3), redM = oxStd('#8a2a22', 0.7), whiteM = oxStd('#e8e8e2', 0.6);
  const hull = new THREE.Mesh(oxRoundBox(220, 18, 32, 4), hullM); hull.position.y = -6; G.add(hull);
  const boot = new THREE.Mesh(new THREE.BoxGeometry(221, 3, 32.5), redM); boot.position.y = -0.6; G.add(boot);
  const sup = new THREE.Mesh(new THREE.BoxGeometry(18, 22, 30), whiteM); sup.position.set(-88, 23, 0); G.add(sup);
  const cg = new THREE.BoxGeometry(12, 2.6, 2.4), cols = ['#b0302a', '#2a5a9a', '#e0a020', '#3a7a4a', '#8a8a8a', '#c85a20'];
  const N = 15 * 5 * 6, I = new THREE.InstancedMesh(cg, new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.7 }), N), M = new THREE.Matrix4(), c = new THREE.Color();
  let i = 0; for (let a = 0; a < 15; a++) for (let b = 0; b < 5; b++) for (let k = 0; k < 6; k++) { M.makeTranslation(-70 + a * 12.6, 13.3 + b * 2.62, -12 + k * 4.8); I.setMatrixAt(i, M); I.setColorAt(i++, c.set(cols[(a * 7 + b * 3 + k * 5) % 6])); }
  G.add(I);
  for (const m of [hull, boot, sup]) m.castShadow = true;
  return G;
}

// ---- the sea: a polar grid under the camera; swell, the sky in it (Fresnel), the sun's path, the fire glow, the
// ferry's wake; ash greys it late
const OX_SWELL = [[64, 0.32, 0.5, 0.86, 0.2], [38, 0.18, -0.3, 0.95, 1.7], [110, 0.24, 0.9, 0.42, 4.1], [21, 0.06, 0.2, -1.0, 2.6]];
function oxSwellY(x, z, t) { let y = 0; for (const [L, A, dx, dz, ph] of OX_SWELL) { const k = 2 * Math.PI / L, l = Math.hypot(dx, dz), w = Math.sqrt(9.81 * k); y += A * Math.sin(k * (x * dx + z * dz) / l - w * t + ph); } return y; }
function oxSea(scene) {
  const N = 192, R = [0]; for (let r = 0.5; r < 26000; r *= 1.055) R.push(r);
  const pos = [], idx = [];
  R.forEach((r) => { for (let k = 0; k < N; k++) { const a = k / N * Math.PI * 2; pos.push(Math.cos(a) * r, 0, Math.sin(a) * r); } });
  for (let i = 0; i < R.length - 1; i++) for (let k = 0; k < N; k++) { const a = i * N + k, b = i * N + (k + 1) % N, c = a + N, d = b + N; idx.push(a, b, c, b, d, c); }   // (wound to face up: the other way round, the sea was culled from above)
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e7);
  const swellGL = OX_SWELL.map(([L, A, dx, dz, ph]) => { const k = 2 * Math.PI / L, l = Math.hypot(dx, dz), w = Math.sqrt(9.81 * k); return `y += ${A.toFixed(3)} * sin(${(k * dx / l).toFixed(6)} * p.x + ${(k * dz / l).toFixed(6)} * p.y - ${w.toFixed(5)} * uT + ${ph.toFixed(3)});`; }).join('\n');
  const gradGL = OX_SWELL.map(([L, A, dx, dz, ph]) => { const k = 2 * Math.PI / L, l = Math.hypot(dx, dz), w = Math.sqrt(9.81 * k), kx = k * dx / l, kz = k * dz / l; return `{ float c = ${A.toFixed(3)} * cos(${kx.toFixed(6)} * p.x + ${kz.toFixed(6)} * p.y - ${w.toFixed(5)} * uT + ${ph.toFixed(3)}); gr += vec2(${kx.toFixed(6)}, ${kz.toFixed(6)}) * c; }`; }).join('\n');
  const U = { uT: { value: 0 }, uZen: { value: new THREE.Color() }, uHor: { value: new THREE.Color() }, uSun: { value: new THREE.Vector3(0, 1, 0) }, uSunCol: { value: new THREE.Color() }, uDeep: { value: new THREE.Color('#0a3a54') },
    uGlow: { value: new THREE.Color(0, 0, 0) }, uGlowDir: { value: new THREE.Vector2(0, -1) }, uFerry: { value: new THREE.Vector4(0, 0, 1, 0) }, uSpeed: { value: 0 }, uAsh: { value: 0 }, uFogC: { value: new THREE.Color() }, uFogD: { value: 0 }, uLight: { value: 1 } };
  const mat = new THREE.ShaderMaterial({ uniforms: U,
    vertexShader: `uniform float uT; varying vec3 vW; varying vec2 vG;
      float swellY(vec2 p){ float y = 0.0; ${swellGL} return y; }
      vec2 swellG(vec2 p){ vec2 gr = vec2(0.0); ${gradGL} return gr; }
      void main(){ vec4 w = modelMatrix * vec4(position, 1.0); float d = length(w.xz - cameraPosition.xz), k = 1.0 - smoothstep(600.0, 1800.0, d);
        w.y = swellY(w.xz) * k; vG = swellG(w.xz) * k; vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: `uniform float uT, uSpeed, uAsh, uFogD, uLight; uniform vec3 uZen, uHor, uSun, uSunCol, uDeep, uGlow, uFogC; uniform vec2 uGlowDir; uniform vec4 uFerry; varying vec3 vW; varying vec2 vG;
      ${OX_GLSL_NOISE}
      void main(){
        vec2 P = vW.xz; float dist = length(cameraPosition - vW), fade = 1.0 / (1.0 + dist / 90.0);
        vec2 rip = vec2(oxN(P * 0.6 + vec2(0.0, uT * 0.35)) - 0.5, oxN(P * 0.6 + vec2(7.3, -uT * 0.31)) - 0.5) * 0.5 + vec2(oxN(P * 2.2 + uT * 0.9) - 0.5, oxN(P * 2.2 + vec2(3.1, 1.7) - uT * 0.8) - 0.5) * 0.2;
        vec3 N = normalize(vec3(-vG.x - rip.x * fade, 1.0, -vG.y - rip.y * fade));
        // the ferry's wake (behind it, a V of foam) and the white water along its sides
        vec2 fd = vec2(cos(uFerry.z), -sin(uFerry.z)), q = P - uFerry.xy; float along = dot(q, fd), across = dot(q, vec2(-fd.y, fd.x));
        float foam = 0.0, sp = clamp(uSpeed / 5.0, 0.0, 1.0);
        if (along < -20.0) { float b = -along - 20.0, wide = 6.0 + b * 0.3; foam += sp * (smoothstep(wide, wide * 0.2, abs(across)) * 0.7 + smoothstep(3.0, 0.0, abs(abs(across) - (6.0 + b * 0.32))) * 0.5) * exp(-b / 380.0) * (0.35 + 0.65 * oxN(P * 0.5 + uT * 0.2)); }
        if (abs(along) < 26.0) foam += sp * smoothstep(8.0, 5.6, abs(across)) * smoothstep(4.6, 5.8, abs(across)) * smoothstep(0.35, 0.7, oxN(P * 0.8 + uT));
        foam = clamp(foam, 0.0, 1.0);
        vec3 V = normalize(cameraPosition - vW), R = reflect(-V, N); R.y = abs(R.y);
        vec3 sky = mix(uHor, uZen, pow(smoothstep(-0.02, 0.5, R.y), 0.7));
        // the fire glow on the horizon (a band of orange along the coast) in the reflection
        sky += uGlow * smoothstep(0.25, 0.0, R.y) * (0.45 + 0.55 * max(dot(normalize(R.xz + 1e-4), uGlowDir), 0.0));
        float fres = 0.02 + 0.98 * pow(1.0 - clamp(dot(N, V), 0.0, 1.0), 5.0);
        vec3 body = uDeep * (0.08 + 0.92 * uLight) + uSunCol * uDeep * 0.5 * max(uSun.y, 0.0);
        vec3 col = mix(body, sky, clamp(fres, 0.0, 1.0));
        col += uSunCol * (pow(max(dot(R, uSun), 0.0), 700.0) * 40.0 + pow(max(dot(R, uSun), 0.0), 60.0) * 0.5) * (0.4 + 0.6 * fade) * step(0.0, uSun.y + 0.03);
        col = mix(col, vec3(0.8, 0.84, 0.86) * (0.08 + 0.6 * uLight) + uGlow * 0.15, foam * 0.85);
        col = mix(col, vec3(0.42, 0.41, 0.4) * (0.15 + 0.6 * uLight), uAsh * 0.35 * (0.6 + 0.4 * oxN(P * 0.3)));
        float f = 1.0 - exp(-uFogD * dist); col = mix(col, uFogC, f);
        gl_FragColor = vec4(col, 1.0);
      }` });
  const mesh = new THREE.Mesh(g, mat); mesh.frustumCulled = false; scene.add(mesh);
  return { mesh, U };
}

// ---- the set ----------------------------------------------------------------------------------------------------
OX_SETS.sydney = (app) => {
  const S = oxSet(app, { sky: '#7aa8d8', fog: 0.00012, fogColor: '#b8c8d8', fov: 45, near: 0.05, far: 60000,
    hemi: ['#cfdff0', '#6a6052', 0.9], sun: [300, 300, 0], sunColor: '#fff0d8', sunI: 2.6, shadow: 2048, shadowR: 30, shadowFar: 900, env: ['#7aa8d8', '#c8d4dc', '#3a4048'] });
  const scene = S.scene, cam = S.camera, sun = S.sun;
  const sky = oxGradSky(scene, '#3a7fd6', '#cfe3f2', '#203040', { r: 50000, sunDir: [0.7, 0.2, 0.1], sunGlow: '#fff0d0', hw: 0.25 });
  // stars (only on clear-ish nights; the smoke hides most)
  const stars = (() => { const r = new RNG(9), p = []; for (let i = 0; i < 2600; i++) { const th = r.range(0, 6.283), z = r.range(0.05, 1), s = Math.sqrt(1 - z * z); p.push(Math.cos(th) * s * 40000, z * 40000, Math.sin(th) * s * 40000); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
    const m = new THREE.PointsMaterial({ color: '#ffffff', size: 1.6, sizeAttenuation: false, transparent: true, opacity: 0, depthWrite: false, fog: false }); const pts = new THREE.Points(g, m); pts.frustumCulled = false; pts.renderOrder = -9; scene.add(pts); return pts; })();
  // the sun's disc (red through the smoke) and the moon-less night
  const sunDisc = new THREE.Mesh(new THREE.CircleGeometry(1, 40), new THREE.MeshBasicMaterial({ color: '#ffffff', fog: false, transparent: true, depthWrite: false }));
  sunDisc.renderOrder = -8; scene.add(sunDisc);
  // ---- land: one height field, coloured (sand, cliffs, bush, suburb), burning (the bush goes black and glows)
  const landG = new THREE.PlaneGeometry(22000, 22000, 220, 220); landG.rotateX(-Math.PI / 2); landG.translate(3500, 0, -500);
  { const P = landG.attributes.position, C = new Float32Array(P.count * 3), B = new Float32Array(P.count);
    for (let i = 0; i < P.count; i++) { const x = P.getX(i), z = P.getZ(i), y = oxLandY(x, z), d = oxShore(x, z); P.setY(i, y);
      const beach = MathX.smooth(Math.hypot((x - OX_BONDI[0]) * 0.7, z - OX_BONDI[1]), 800, 560) * MathX.smooth(d, 200, 30);
      const cliff = MathX.smooth(oxCoastX(z) - x, 300, 60) * (1 - beach) * MathX.smooth(d, 0, 8);
      let c = [0.33 + 0.05 * noise1(x * 0.003, 1), 0.38 + 0.05 * noise1(z * 0.003, 2), 0.24];
      c = oxV(c, [0.72, 0.6, 0.42], cliff * 0.8); c = oxV(c, [0.86, 0.78, 0.58], beach); if (d < 0) c = [0.3, 0.32, 0.3];
      C[i * 3] = c[0]; C[i * 3 + 1] = c[1]; C[i * 3 + 2] = c[2]; const bh = oxSydBurnH(x, z); B[i] = isFinite(bh) && beach < 0.5 && d > 6 ? bh : 1e6; }
    landG.setAttribute('color', new THREE.BufferAttribute(C, 3)); landG.setAttribute('aBurn', new THREE.BufferAttribute(B, 1)); landG.computeVertexNormals(); }
  const landM = oxBurnMaterial({ roughness: 0.95 }, { key: 'syd', charIn: 2.0, front: 1.2 });   // (uT: story hours here)
  const land = new THREE.Mesh(landG, landM); land.receiveShadow = true; scene.add(land);
  const sea = oxSea(scene);
  const bridge = oxHarbourBridge(scene), opera = oxOperaHouse(scene), city = oxCity(scene), subs = oxSuburbs(scene), bondi = oxBondi(scene);
  const ship = oxShip(scene); ship.position.set(12800, 0, 900); ship.rotation.y = -1.0;   // (broadside to the ferry)
  // the wharf (a timber jetty and its shelter on the north shore, west of the bridge)
  const wharf = new THREE.Group(); wharf.position.set(-1900, 0, -900); scene.add(wharf);
  { const tm = oxStd('#7a6248', 0.85), dark = oxStd('#3a3026', 0.9);
    const dk = new THREE.Mesh(new THREE.BoxGeometry(14, 0.5, 64), tm); dk.position.set(0, 2.0, 30); dk.castShadow = dk.receiveShadow = true; wharf.add(dk);
    for (let z = 0; z <= 60; z += 6) for (const x of [-6.5, 6.5]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.25, 8, 8), dark); p.position.set(x, -1.8, z); wharf.add(p); }
    const sh = new THREE.Mesh(new THREE.BoxGeometry(10, 0.3, 14), oxStd('#2a6a4a', 0.6)); sh.position.set(0, 5.6, 54); wharf.add(sh);
    for (const [x, z] of [[-4.6, 48], [4.6, 48], [-4.6, 60], [4.6, 60]]) { const p = new THREE.Mesh(new THREE.BoxGeometry(0.2, 3.6, 0.2), oxStd('#e8e4da', 0.5)); p.position.set(x, 3.8, z); wharf.add(p); } }
  // ---- fire: far flames (big cards), the glow pool, smoke; the lights
  const F = oxFlames(scene, 6000, { near: [2, 20] }), soft = oxPuffs(scene, 6000, { soft: 1.4, near: [2, 20] }), adds = oxPuffs(scene, 4000, { additive: true, soft: 2.2, near: [1, 10] });
  const glowL = new THREE.PointLight('#ff7a30', 0, 4000, 1.2); scene.add(glowL);
  // the land's fire points: every house, and the bush between them
  const firePts = []; subs.list.forEach((s) => firePts.push([s.x, s.y + s.h, s.z, s.bh, 1]));
  { const r = new RNG(99); for (let k = 0; k < 30000 && firePts.length < subs.list.length + 3800; k++) { const x = r.range(-4500, 11000), z = r.range(-9000, 7000), d = oxShore(x, z); if (d < 30) continue; const bh = oxSydBurnH(x, z); if (!isFinite(bh)) continue; firePts.push([x, oxLandY(x, z), z, bh + r.range(-0.5, 0.5), 2]); } }
  const set = { scene, camera: cam, sun, X: {}, sea, bridge, opera, city, subs, bondi, ship, wharf, F, soft, adds };
  // light, sky and fire by story hours h (sh: the shot's scene hour)
  set.light = (t, sh) => {
    const sd = oxSunDir(sh), el = Math.asin(sd[1]) * 180 / Math.PI, day = MathX.smooth(el, -8, 6), smoke = oxSmokeH(sh), low = MathX.smooth(el, 20, 0) * day;
    set.day = day; set.smoke = smoke;
    // the burning (how much of the coast is alight now): the night glow
    const burning = MathX.smooth(sh, 9, 16) * 0.6 + 0.4 * MathX.smooth(sh, 20, 30) - 0.3 * MathX.smooth(sh, 50, 79);
    set.burning = burning;
    sun.position.set(sd[0] * 600, sd[1] * 600, sd[2] * 600);
    const sunCol = new THREE.Color('#fff2dc').lerp(new THREE.Color('#ff8a3a'), Math.max(low, smoke * 0.7)).lerp(new THREE.Color('#ff3a1a'), smoke * low);
    sun.color.copy(sunCol); sun.intensity = 2.8 * day * (1 - 0.65 * smoke);
    const redCol = sunCol.clone().lerp(new THREE.Color('#ff3412'), low * 0.85);   // (the sun's own colour low in the smoke: red)
    S.hemi.intensity = 0.06 + 0.9 * day * (1 - 0.4 * smoke); S.hemi.color.set('#cfdff0').lerp(new THREE.Color('#b8865a'), smoke);
    const zen = new THREE.Color('#2f6fc8').lerp(new THREE.Color('#7a5a40'), smoke * 0.85).multiplyScalar(day).add(new THREE.Color('#05070c').multiplyScalar(1 - day));
    const hor = new THREE.Color('#cfe0ee').lerp(new THREE.Color('#d6955a'), smoke).lerp(new THREE.Color('#ff7a3a'), low * 0.6).multiplyScalar(0.1 + 0.9 * day).add(new THREE.Color('#3a1808').multiplyScalar(burning * (1 - day)));
    sky.material.uniforms.a.value.copy(zen); sky.material.uniforms.b.value.copy(hor); sky.material.uniforms.c.value.copy(hor).multiplyScalar(0.5);
    sky.material.uniforms.sd.value.set(sd[0], sd[1], sd[2]); sky.material.uniforms.sc.value.copy(redCol).multiplyScalar(day * (1 - 0.5 * smoke));
    scene.fog.color.copy(hor); scene.fog.density = 0.00006 + 0.00012 * smoke * smoke + (1 - day) * 0.00004;
    stars.material.opacity = (1 - day) * (1 - smoke) * 0.9;
    // the sun's disc: big and red through the smoke near the horizon
    const sdV = new THREE.Vector3(sd[0], sd[1], sd[2]); sunDisc.position.copy(cam.position).addScaledVector(sdV, 30000); sunDisc.lookAt(cam.position);
    sunDisc.scale.setScalar(30000 * 0.0047 * (1 + 0.3 * low)); sunDisc.material.color.copy(redCol).multiplyScalar((1.1 + 2 * (1 - smoke)) * (1 - 0.6 * low));
    sunDisc.material.opacity = MathX.smooth(el, -1.2, 0.6) * (1 - 0.55 * smoke * (1 - low));   // (low through smoke: a deep red disc, not a white one)
    sunDisc.visible = el > -1.5;
    // the sea
    const U = sea.U; U.uT.value = t; U.uZen.value.copy(zen); U.uHor.value.copy(hor); U.uSun.value.copy(sdV); U.uSunCol.value.copy(redCol).multiplyScalar(day); U.uLight.value = 0.05 + 0.95 * day;
    U.uGlow.value.set(1.0, 0.36, 0.08).multiplyScalar(0.5 * burning * (1 - 0.7 * day)); U.uFogC.value.copy(scene.fog.color); U.uFogD.value = scene.fog.density; U.uAsh.value = MathX.smooth(sh, 70, 76);
    // night lights: the bridge lamps, the floodlit sails, the towers' windows (the power fails as the city burns)
    const night = 1 - day, power = 1 - MathX.smooth(sh, 24, 27);
    bridge.lampM.emissiveIntensity = 2.5 * night * power; opera.tileM.emissiveIntensity = 0.32 * night * power; opera.glassM.emissiveIntensity = 1.2 * night * power;
    city.M.emissiveIntensity = 0.9 * night * power + 0.15 * power;
    landM.userData.uT.value = sh;
    subs.frame(sh);
    return { sd, el, day, smoke, night, sunCol };
  };
  // the fires on the land, the city, the ships: flames near the camera, glow farther, smoke columns by day
  set.fires = (t, sh, o = {}) => {
    F.begin(t); soft.begin(); adds.begin();
    const cp = cam.position, heat = oxHeat(oxO2(sh)), day = set.day;
    let glow = 0;
    for (let i = 0; i < firePts.length; i++) { const f = firePts[i], u = sh - f[3]; if (u < 0 || u > 9) continue;
      const d = Math.hypot(f[0] - cp.x, f[2] - cp.z); if (d > 16000) continue;
      const k = MathX.smooth(u, 0, 0.4) * (1 - MathX.smooth(u, 3, 9)), big = f[4] === 1 ? 1 : 1.6, sz = (14 + 18 * oxR(i, 1)) * big * (1 + d / 9000);
      if (d < 700 && i % 1 === 0) { for (let j = 0; j < 3; j++) F.add(f[0] + (oxR(i, j + 3) - 0.5) * 18, f[1] - 2, f[2] + (oxR(i, j + 6) - 0.5) * 18, sz * 0.7, sz * (1.2 + heat) * (0.7 + 0.5 * oxR(i, j + 9)), 0.9 * k, heat, i + j * 3, 0.8); }
      else if (d < 16000 && (d < 4000 || i % 3 === 0)) F.add(f[0], f[1] - 3, f[2], sz * (d > 4000 ? 1.8 : 1), sz * (1.3 + heat), (d > 4000 ? 1.2 : 0.9) * k, heat, i, 0.6);
      if (d < 9000 && i % 4 === 0) adds.add(f[0], f[1] + sz * 0.4, f[2], sz * 4, 0.12 * k * (1 - 0.7 * day), 1, 0.42, 0.12);
      if (i % 9 === 0 && d < 14000) { const per = 1; const a = ((u * 0.7 + oxR(i, 12)) % per) / per; soft.add(f[0] + a * 400, f[1] + 40 + a * 900, f[2] + a * 300, 80 + a * 500, 0.35 * (1 - a) * k * (0.4 + 0.6 * day), 0.26, 0.23, 0.21); }
      glow += k / (1 + d * d / 4e6);
    }
    // the city's towers: windows breaking out in flame, floor after floor
    for (const tw of city.towers) { const u = sh - tw.bh; if (u < 0 || u > 14) continue; const d = Math.hypot(tw.x - cp.x, tw.z - cp.z); if (d > 18000) continue;
      const k = MathX.smooth(u, 0, 0.6) * (1 - MathX.smooth(u, 8, 14)), floors = Math.min(1, u / 4) * tw.h;
      for (let j = 0; j < 6; j++) { const yy = tw.y + floors * oxR(j, tw.x) , side = oxR(j + 7, tw.z) < 0.5 ? 1 : -1; F.add(tw.x + side * tw.w * 0.5 * (oxR(j, 2) < 0.5 ? 1 : 0), yy, tw.z + side * tw.d * 0.5 * (oxR(j, 2) < 0.5 ? 0 : 1), tw.w * 0.5, 14 + 10 * heat, 0.9 * k, heat, tw.x + j, 0.7); }
      for (let j = 0; j < 3; j++) { const a = ((u * 0.5 + j / 3) % 1); soft.add(tw.x + a * 300, tw.y + tw.h + a * 700, tw.z + a * 200, 40 + a * 300, 0.4 * (1 - a) * k, 0.2, 0.19, 0.18); }
      glow += 2 * k / (1 + d * d / 4e6); }
    // the burning ship (hour sixty-six on)
    if (sh > 64.5) { const u = sh - 64.5, sp = ship.position, k = MathX.smooth(u, 0, 0.6), d = Math.hypot(sp.x - cp.x, sp.z - cp.z);
      for (let j = 0; j < 40; j++) { const lx = -100 + j * 5.2, wx = sp.x + Math.cos(ship.rotation.y) * lx, wz = sp.z - Math.sin(ship.rotation.y) * lx; F.add(wx, 10 + 8 * oxR(j, 4), wz, 14, (16 + 24 * oxR(j, 5)) * (0.8 + heat), 0.95 * k, heat, j * 1.3, 0.8); }
      oxPlume(soft, t, { p: [sp.x, 20, sp.z], t0: -1e5, w: 60, h: 700, seed: 7, dark: 0.12, wind: [0.6, 0.3], alpha: 0.6, per: 40, n: 24 }, adds);
      glow += 3 * k / (1 + d * d / 4e6); }
    if (o.extra) o.extra(F, soft, adds, heat);
    F.end(); soft.end(); adds.end();
    glowL.position.set(cp.x - 600, 400, cp.z - 300); glowL.intensity = 2600 * (1 - Math.exp(-glow / 150)) * (1 - 0.8 * day);   // (~1 lux-ish of orange fill on the ferry at night)
    set.glow = glow;
  };
  set.frame = (t, shot, app2) => oxFerryFrame(set, t, shot, app2);
  set.labels = (t, shot) => oxSydLabels(set, t, shot);
  set.grade = (t, p, shot) => {
    const sh = oxSceneH(t, shot), smoke = oxSmokeH(sh), day = set.day ?? 1;
    p.warmth = 0.03 + 0.2 * smoke; p.saturation = 1.12 - 0.12 * smoke; p.exposure = 1.0 + 0.25 * (1 - day); p.bloom = 0.35 + 0.35 * (1 - day); p.bloomThreshold = 0.88 - 0.2 * (1 - day);
    p.vignette = 0.38 + 0.08 * (1 - day);
    if (sh > 72) { p.saturation -= 0.25; p.warmth -= 0.05; }   // (the ash: grey days)
    if (shot.mode === 'wharfAerial') { p.contrast = Math.max(p.contrast || 1, 1.2); p.exposure *= 0.88; p.saturation += 0.15; }   // (up in the smoke: cut through the haze)
    if (shot.mode === 'openFlash') { const u = t - shot.t0; p.flash = Math.max(p.flash, 0.3 * Math.exp(-u / 0.35)); p.flashColor.setRGB(1, 0.7, 0.35); }
  };
  return set;
};
