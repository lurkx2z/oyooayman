/* =====================================================================
   WORLD — postcards: each its own small scene (set.view picks the shot's), built in code.
     carbon    300 million years ago: a Carboniferous swamp forest (scale trees, tree ferns, horsetails), the air
               about 35 % oxygen; a dragonfly with wings 70 cm wide
     insects   on the forest floor: a millipede longer than a person (Arthropleura, about 2.6 m); the dragonfly lands
     apollo    Launch Complex 34, Cape Kennedy, the evening of 27 January 1967: Apollo 1 on its Saturn IB (no fire shown)
     pad60     the same kind of pad by day: later Apollo capsules sat on the pad in 60 % oxygen, 40 % nitrogen
     everest   the summit of Mount Everest at night (8,849 m), the snow plume, the stars
     torch     a cutting torch: a gas flame in pure oxygen slicing a steel plate, sparks
     sub       a submarine under the sea: sealed, its own normal air
   Frames: metres, x east, y up, z south. Everything is a pure function of film time.
   ===================================================================== */

OX_SETS.world = (app) => {
  const cards = {};
  const mk = (name, o) => { const S = oxSet(app, o); cards[name] = S; return S; };
  // ---- the Carboniferous swamp (shared by carbon and insects)
  {
    const S = mk('carbon', { sky: '#a8b89a', fog: 0.018, fogColor: '#9fae8e', fov: 45, near: 0.05, far: 2000, hemi: ['#d8e8c8', '#3a4a2a', 1.0], sun: [40, 80, 20], sunColor: '#fff4d8', sunI: 2.0, shadow: 2048, shadowR: 30, env: ['#b8c8a8', '#a0b090', '#405030'] });
    const sc = S.scene;
    oxGradSky(sc, '#8aa890', '#c8d4b0', '#506040', { r: 1500, sunDir: [0.4, 0.8, 0.2], sunGlow: '#fff8d8' });
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(600, 600, 120, 120), new THREE.MeshStandardMaterial({ color: '#4a4a2a', roughness: 0.95 })); ground.rotation.x = -Math.PI / 2;
    { const p = ground.geometry.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, 0.6 * noise1(p.getX(i) * 0.08, 1) + 0.4 * noise1(p.getY(i) * 0.1, 2) - 0.2); ground.geometry.computeVertexNormals(); }
    ground.receiveShadow = true; sc.add(ground);
    const water = new THREE.Mesh(new THREE.PlaneGeometry(600, 600), new THREE.MeshStandardMaterial({ color: '#2a3a24', roughness: 0.08, metalness: 0.2, transparent: true, opacity: 0.85 })); water.rotation.x = -Math.PI / 2; water.position.y = 0.02; sc.add(water);
    // scale trees (lycopsids): tall straight trunks with diamond bark, a forked crown of grassy tufts
    const bark = oxCanvas(64, 256, (g) => { g.fillStyle = '#4e5a32'; g.fillRect(0, 0, 64, 256); g.strokeStyle = '#2e3a1e'; g.lineWidth = 2; for (let y = -64; y < 320; y += 12) { g.beginPath(); g.moveTo(0, y); g.lineTo(64, y + 32); g.moveTo(64, y); g.lineTo(0, y + 32); g.stroke(); } });
    const barkM = new THREE.MeshStandardMaterial({ map: oxTex(bark), roughness: 0.9 }); barkM.map.repeat.set(2, 8);
    const tuftM = new THREE.MeshStandardMaterial({ color: '#5e7a32', roughness: 0.85, flatShading: true });
    const r = new RNG(300);
    for (let i = 0; i < 120; i++) { const x = r.range(-120, 120), z = r.range(-160, 40); if (Math.hypot(x, z + 6) < 8) continue; const h = r.range(18, 36), rr = r.range(0.35, 0.8);
      const tr = new THREE.Mesh(new THREE.CylinderGeometry(rr * 0.7, rr, h, 9), barkM); tr.position.set(x, h / 2, z); tr.castShadow = true; sc.add(tr);
      for (let k = 0; k < 4; k++) { const a = k * 1.57 + r.range(-0.4, 0.4), L = r.range(2.5, 4.5); const b = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.2, L, 5), barkM); b.position.set(x + Math.cos(a) * L * 0.4, h + L * 0.3, z + Math.sin(a) * L * 0.4); b.rotation.set(Math.sin(a) * 0.8, 0, -Math.cos(a) * 0.8); sc.add(b);
        const tf = new THREE.Mesh(new THREE.ConeGeometry(0.9, 2.2, 7), tuftM); tf.position.set(x + Math.cos(a) * L * 0.8, h + L * 0.62, z + Math.sin(a) * L * 0.8); tf.rotation.x = Math.PI; sc.add(tf); } }
    // tree ferns and horsetails (the understorey)
    const frondM = new THREE.MeshStandardMaterial({ color: '#4f7a2e', roughness: 0.8, side: THREE.DoubleSide });
    for (let i = 0; i < 160; i++) { const x = r.range(-60, 60), z = r.range(-80, 20); if (Math.hypot(x, z + 6) < 4) continue; const h = r.range(2, 6);
      const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.22, h, 6), barkM); tr.position.set(x, h / 2, z); sc.add(tr);
      for (let k = 0; k < 7; k++) { const a = k / 7 * 6.283, fr = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 2.8), frondM); fr.position.set(x + Math.cos(a) * 1.1, h + 0.1, z + Math.sin(a) * 1.1); fr.rotation.set(-1.0, -a + Math.PI / 2, 0, 'YXZ'); sc.add(fr); } }
    for (let i = 0; i < 260; i++) { const x = r.range(-30, 30), z = r.range(-40, 12); const h = r.range(1, 4); const c = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.07, h, 5), new THREE.MeshStandardMaterial({ color: '#6a8a3a', roughness: 0.8 })); c.position.set(x, h / 2, z); sc.add(c); }
    // the giant dragonfly (Meganeura: wings about 70 cm across)
    const df = new THREE.Group(); sc.add(df);
    { const bodyM = oxStd('#2a4a3a', 0.4, 0.3), wingM = new THREE.MeshStandardMaterial({ color: '#d8e8e0', roughness: 0.2, metalness: 0.1, transparent: true, opacity: 0.45, side: THREE.DoubleSide });
      const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.025, 0.42, 4, 8), bodyM); body.rotation.x = Math.PI / 2; df.add(body);
      const head = new THREE.Mesh(new THREE.SphereGeometry(0.04, 10, 8), oxStd('#3a5a2a', 0.3)); head.position.z = 0.25; df.add(head);
      df.userData.wings = [];
      for (const [z, s] of [[0.08, 1], [0.08, -1], [-0.02, 1], [-0.02, -1]]) { const piv = new THREE.Group(); piv.position.set(0, 0.02, z); df.add(piv); const w = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.07), wingM); w.position.x = s * 0.17; w.rotation.x = -Math.PI / 2; piv.add(w); piv.userData.s = s; df.userData.wings.push(piv); } }
    // the millipede (Arthropleura: about 2.6 m long, half a metre wide)
    const mp = new THREE.Group(); sc.add(mp);
    { const segM = oxStd('#5a4030', 0.6, 0.1), legM = oxStd('#3a2a1e', 0.7); mp.userData.segs = [];
      for (let k = 0; k < 30; k++) { const s = new THREE.Group(); const b = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.12, 0.08), segM); b.position.y = 0.12; b.castShadow = true; s.add(b);
        for (const side of [-1, 1]) { const l = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.02, 0.02), legM); l.position.set(side * 0.28, 0.05, 0); l.rotation.z = side * 0.5; s.add(l); s.userData['l' + side] = l; }
        mp.add(s); mp.userData.segs.push(s); } }
    S.df = df; S.mp = mp;
  }
  // ---- Apollo 1 on Launch Complex 34 (dusk, January 1967), and a pad by day
  for (const name of ['apollo', 'pad60']) {
    const dusk = name === 'apollo';
    const S = mk(name, { sky: dusk ? '#1a2a48' : '#7ab0e0', fog: 0.0016, fogColor: dusk ? '#2a3a58' : '#b8d0e4', fov: 40, near: 0.1, far: 8000, hemi: dusk ? ['#4a5a80', '#1a1a20', 0.5] : ['#d8e8f8', '#7a7060', 1.0], sun: dusk ? [-200, 20, 120] : [200, 300, 100], sunColor: dusk ? '#ff9a60' : '#fff4e0', sunI: dusk ? 0.5 : 2.6, shadow: 2048, shadowR: 80, shadowFar: 900, env: dusk ? ['#1a2a48', '#3a4060', '#101014'] : ['#7ab0e0', '#c8d8e8', '#6a6050'] });
    const sc = S.scene;
    oxGradSky(sc, dusk ? '#0c1630' : '#3a80d0', dusk ? '#c86a4a' : '#cfe3f2', '#202020', { r: 6000, sunDir: dusk ? [-0.85, 0.05, 0.5] : [0.5, 0.7, 0.3], sunGlow: dusk ? '#ff7a40' : '#fff0d0' });
    const g = new THREE.Mesh(new THREE.PlaneGeometry(4000, 4000), oxStd(dusk ? '#4a4a40' : '#8a8a78', 0.95)); g.rotation.x = -Math.PI / 2; g.receiveShadow = true; sc.add(g);
    const pad = new THREE.Mesh(new THREE.CylinderGeometry(40, 46, 8, 32), oxStd('#9a968c', 0.9)); pad.position.y = 4; pad.receiveShadow = true; sc.add(pad);
    // the rocket: a Saturn IB (first stage clustered tanks, the white S-IVB, the adapter, the command module, the escape tower)
    const R = new THREE.Group(); R.position.set(0, 8, 0); sc.add(R);
    const white = oxStd('#f0efe8', 0.5), black = oxStd('#1a1a1a', 0.6), silver = oxStd('#c8ccd0', 0.3, 0.8);
    const cyl = (r0, r1, h, m, y) => { const c = new THREE.Mesh(new THREE.CylinderGeometry(r1, r0, h, 28), m); c.position.y = y + h / 2; c.castShadow = c.receiveShadow = true; R.add(c); return c; };
    cyl(3.3, 3.3, 25.5, white, 2); for (let k = 0; k < 8; k++) { const a = k / 8 * 6.283, t2 = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.9, 22, 12), k % 2 ? black : white); t2.position.set(Math.cos(a) * 3.2, 14, Math.sin(a) * 3.2); R.add(t2); }
    for (let k = 0; k < 8; k++) { const a = k / 8 * 6.283 + 0.4, n = new THREE.Mesh(new THREE.ConeGeometry(0.8, 2, 12, 1, true), black); n.position.set(Math.cos(a) * 2.2, 1, Math.sin(a) * 2.2); R.add(n); }
    cyl(3.3, 3.3, 18, white, 27.5); cyl(3.3, 3.3, 1, black, 45.5); cyl(3.3, 2.0, 8.5, white, 46.5); cyl(2.0, 2.0, 2.2, silver, 55);
    const cm = new THREE.Mesh(new THREE.ConeGeometry(1.95, 3.2, 28), silver); cm.position.y = 58.8; cm.castShadow = true; R.add(cm);
    const lt = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.35, 7, 6), oxStd('#c8302a', 0.6)); lt.position.y = 63.8; R.add(lt);
    // the umbilical tower and service structure (red lattice), its arms, the lights
    const red = oxStd('#b8402a', 0.7, 0.3), barG = new THREE.BoxGeometry(1, 1, 1), bars = [];
    const tw = (cx, cz, w, h) => { for (const [dx, dz] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) bars.push([[cx + dx * w, 0, cz + dz * w], [cx + dx * w, h, cz + dz * w], 0.5]);
      for (let y = 0; y < h; y += 6) for (const [a, b] of [[[-1, -1], [1, -1]], [[1, -1], [1, 1]], [[1, 1], [-1, 1]], [[-1, 1], [-1, -1]]]) { bars.push([[cx + a[0] * w, y, cz + a[1] * w], [cx + b[0] * w, y + 6, cz + b[1] * w], 0.25], [[cx + a[0] * w, y, cz + a[1] * w], [cx + b[0] * w, y, cz + b[1] * w], 0.3]); } };
    tw(-14, 0, 4, 72);
    for (const y of [30, 46, 57]) bars.push([[-10, y + 8, 0], [-3.6, y + 8, 0], 1.6]);
    const I = new THREE.InstancedMesh(barG, red, bars.length), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), U = new THREE.Vector3(0, 1, 0);
    bars.forEach(([a, b, w], i) => { const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A), L2 = d.length(); Q.setFromUnitVectors(U, d.normalize()); M.compose(A.add(B).multiplyScalar(0.5), Q, new THREE.Vector3(w, L2, w)); I.setMatrixAt(i, M); });
    I.position.y = 8; I.castShadow = true; sc.add(I);
    if (dusk) for (let k = 0; k < 14; k++) { const L3 = new THREE.Mesh(new THREE.SphereGeometry(0.4, 6, 4), new THREE.MeshBasicMaterial({ color: '#ffe0a0' })); L3.position.set(-14 + (k % 2 ? 4 : -4), 10 + k * 5, k % 3 ? 4 : -4); sc.add(L3); }
    // floodlights from the ground (dusk)
    if (dusk) { const fl = new THREE.SpotLight('#fff0d0', 4000, 300, 0.35, 0.6, 1.5); fl.position.set(60, 4, 60); fl.target = R; sc.add(fl); }
    S.R = R;
  }
  // ---- the summit of Everest at night
  {
    const S = mk('everest', { sky: '#060a16', fog: 0.00006, fogColor: '#0c1428', fov: 40, near: 0.3, far: 80000, hemi: ['#7a8ab8', '#1a1a24', 0.35], sun: [-300, 400, -200], sunColor: '#b8c8ff', sunI: 0.8, shadow: 2048, shadowR: 200, shadowFar: 3000, env: ['#0c1430', '#2a3458', '#101018'] });
    const sc = S.scene;
    oxGradSky(sc, '#03060e', '#1a2848', '#0a0c14', { r: 60000, sunDir: [-0.5, 0.6, -0.3], sunGlow: '#3a4a78', hw: 0.2 });
    // stars
    { const r = new RNG(8), p = []; for (let i = 0; i < 4000; i++) { const th = r.range(0, 6.283), z = r.range(-0.05, 1), s = Math.sqrt(1 - z * z); p.push(Math.cos(th) * s * 50000, z * 50000, Math.sin(th) * s * 50000); }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); sc.add(new THREE.Points(g, new THREE.PointsMaterial({ color: '#ffffff', size: 1.4, sizeAttenuation: false, fog: false }))); }
    // the moon
    { const m = new THREE.Mesh(new THREE.SphereGeometry(500, 24, 16), new THREE.MeshBasicMaterial({ color: '#e8ecf4', fog: false })); m.position.set(-22000, 26000, -14000); sc.add(m); }
    // the mountain: a pyramid of three faces and ridges; snow on the gentle slopes, dark rock on the steep
    const mtnY = (x, z) => { const a = Math.atan2(z, x), r = Math.hypot(x, z), ridge = Math.pow(Math.abs(Math.cos(1.5 * (a + 0.4))), 6); return 8849 - r * (0.62 - 0.22 * ridge) - 120 * noise1(x * 0.004, 2) * Math.min(1, r / 500) - 260 * noise1(z * 0.0017 + x * 0.001, 3) * Math.min(1, r / 1500); };
    const g = new THREE.PlaneGeometry(30000, 30000, 260, 260); g.rotateX(-Math.PI / 2);
    { const P = g.attributes.position, C = new Float32Array(P.count * 3); for (let i = 0; i < P.count; i++) { const x = P.getX(i), z = P.getZ(i); P.setY(i, Math.max(3500, mtnY(x, z))); }
      g.computeVertexNormals(); const Nn = g.attributes.normal; for (let i = 0; i < P.count; i++) { const steep = 1 - Nn.getY(i), snow = MathX.smooth(steep, 0.5, 0.25); const c = oxV([0.18, 0.17, 0.17], [0.92, 0.94, 0.98], snow); C[i * 3] = c[0]; C[i * 3 + 1] = c[1]; C[i * 3 + 2] = c[2]; }
      g.setAttribute('color', new THREE.BufferAttribute(C, 3)); }
    const mtn = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.85 })); mtn.castShadow = mtn.receiveShadow = true; sc.add(mtn);
    // the neighbours (Lhotse to the south, Nuptse), distant ranges
    for (const [x, z, h, w] of [[1200, 3200, 8516, 0.8], [-1800, 2600, 7861, 0.9], [9000, -6000, 8000, 1.4], [-12000, -2000, 7600, 1.3], [6000, 10000, 7400, 1.2]]) { const c = new THREE.Mesh(new THREE.ConeGeometry(2600 * w, h - 3500, 5), new THREE.MeshStandardMaterial({ color: '#c8ccd8', roughness: 0.8, flatShading: true })); c.position.set(x, 3500 + (h - 3500) / 2, z); c.rotation.y = x * 0.001; sc.add(c); }
    S.mtnY = mtnY; S.plume = oxPuffs(sc, 600, { soft: 1.2 });
  }
  // ---- the cutting torch in a workshop
  {
    const S = mk('torch', { sky: '#08090b', fog: 0.02, fogColor: '#0a0b0d', fov: 38, near: 0.01, far: 200, hemi: ['#3a3e48', '#100e0c', 0.25], sun: null, env: ['#2a2e36', '#14161a', '#0a0a0a'] });
    const sc = S.scene;
    const bench = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.08, 1.2), oxStd('#3a3a3c', 0.6, 0.7)); bench.position.set(0, 0.9, 0); bench.receiveShadow = true; sc.add(bench);
    const plate = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.025, 0.5), oxStd('#5a5c60', 0.45, 0.85)); plate.position.set(0, 0.957, 0); sc.add(plate);
    // the cut: a glowing line across the plate behind the torch
    const cut = new THREE.Mesh(new THREE.BoxGeometry(1, 0.027, 0.012), new THREE.MeshBasicMaterial({ color: '#ff9a40' })); cut.position.set(0, 0.958, 0); sc.add(cut);
    const torch = new THREE.Group(); sc.add(torch);
    { const brass = oxStd('#c89a48', 0.35, 0.9), steel = oxStd('#b8bcc0', 0.3, 0.9); const tip = new THREE.Mesh(new THREE.CylinderGeometry(0.007, 0.011, 0.07, 12), brass); tip.position.y = 0.035; torch.add(tip);
      const head = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.06, 12), steel); head.position.y = 0.1; torch.add(head);
      const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.45, 10), steel); tube.position.set(0.16, 0.24, 0); tube.rotation.z = -0.95; torch.add(tube); }
    const glow = new THREE.PointLight('#ff9a50', 6, 6, 2); sc.add(glow);
    S.F = oxFlames(sc, 200, { near: [0.002, 0.02] }); S.A = oxPuffs(sc, 1500, { additive: true, soft: 1.6, near: [0.005, 0.03] }); S.S = oxPuffs(sc, 300, { soft: 1.4 });
    S.torch = torch; S.cut = cut; S.glow = glow;
  }
  // ---- the submarine
  {
    const S = mk('sub', { sky: '#1d6690', fog: 0.0075, fogColor: '#1d6690', fov: 44, near: 0.1, far: 900, hemi: ['#4a8ab8', '#04121c', 0.6], sun: [20, 200, 10], sunColor: '#a8d8f0', sunI: 0.9, env: ['#2a6a98', '#0c3a58', '#04121c'] });
    const sc = S.scene;
    const hullM = oxStd('#1a1d22', 0.45, 0.4); hullM.side = THREE.DoubleSide;   // (the loft's faces wind inward: draw both sides)
    const rings = []; for (let i = 0; i <= 24; i++) { const x = -55 + i * (110 / 24), u = (x + 55) / 110, r = 5 * Math.pow(Math.sin(Math.PI * Math.min(1, u * 1.08)), 0.35) * (u > 0.85 ? Math.pow(Math.max(0, (1 - u) / 0.15), 0.7) * 0.9 + 0.1 : 1); rings.push([x, 0, 0, Math.max(0.3, r), Math.max(0.3, r)]); }
    const hull = new THREE.Mesh(oxLoft(rings, 24, 0.5), hullM); sc.add(hull);
    const sail = new THREE.Mesh(oxRoundBox(10, 7, 2.2, 1.0), hullM); sail.position.set(-14, 4, 0); sc.add(sail);
    for (const s of [-1, 1]) { const pl = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.25, 4), hullM); pl.position.set(-14, 8.5, s * 2.6); sc.add(pl); const tp = new THREE.Mesh(new THREE.BoxGeometry(3, 0.25, 5), hullM); tp.position.set(50, 0, s * 4); sc.add(tp); }
    const rud = new THREE.Mesh(new THREE.BoxGeometry(3.2, 9, 0.3), hullM); rud.position.set(50, 0, 0); sc.add(rud);
    // god rays from the surface (soft additive slabs) and drifting particles
    const rayM = new THREE.MeshBasicMaterial({ color: '#4a9ac8', transparent: true, opacity: 0.06, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
    for (let k = 0; k < 10; k++) { const r = new THREE.Mesh(new THREE.PlaneGeometry(6, 140), rayM); r.position.set(-60 + k * 13, 40, -20 + (k % 3) * 12); r.rotation.set(0.2, k * 0.6, 0.15); sc.add(r); }
    S.motes = oxPuffs(sc, 800, { soft: 1.0, near: [0.2, 1] });
    S.hull = hull;
  }
  // ---- the set: the shot's postcard
  const set = { scene: cards.carbon.scene, camera: cards.carbon.camera, X: {} };
  const cardOf = (mode) => ({ carbon: 'carbon', insects: 'carbon', apollo: 'apollo', pad60: 'pad60', everest: 'everest', everest2: 'everest', torch: 'torch', sub: 'sub' }[mode] || 'carbon');
  set.view = () => [set.scene, set.camera];
  set.frame = (t, shot) => {
    const mode = shot.mode, u = t - shot.t0, C = cards[cardOf(mode)];
    set.scene = C.scene; set.camera = C.camera; set.card = cardOf(mode);
    let p, at, fov = 45;
    if (C === cards.carbon) {
      // the dragonfly flies a slow loop through the clearing, wings beating; in 'insects' it lands on a fern
      const df = C.df, k = u / 7;
      const P = mode === 'insects' ? oxV([1.4, 1.6, -4.4], [0.9, 1.05, -5.2], MathX.smooth(u, 0, 3)) : [Math.sin(k * 2.4) * 3.2, 2.2 + 0.4 * Math.sin(k * 5), -6 + Math.cos(k * 2.4) * 2.2];
      df.position.set(P[0], P[1], P[2]); df.rotation.y = mode === 'insects' ? 0.6 : -k * 2.4 + Math.PI; df.rotation.z = 0.15 * Math.sin(k * 5);
      const beat = mode === 'insects' && u > 3 ? 0.05 * Math.sin(t * 3) : 0.55 * Math.sin(t * 2 * Math.PI * 7.5);
      df.userData.wings.forEach((w, i) => { w.rotation.z = w.userData.s * (beat * (i < 2 ? 1 : -0.8) + 0.05); });
      // the millipede walks across the floor
      const mp = C.mp, head = [-3.5 + 0.35 * u, 0, -3.2 + 0.1 * u];
      mp.userData.segs.forEach((s, i) => { const x = head[0] - i * 0.085, z = head[2] + 0.12 * Math.sin(i * 0.35 - t * 2.2); s.position.set(x, 0.0, z); s.rotation.y = Math.PI / 2 + 0.25 * Math.cos(i * 0.35 - t * 2.2);
        for (const side of [-1, 1]) s.userData['l' + side].rotation.x = 0.5 * Math.sin(t * 9 + i * 0.9 + side); });
      mp.visible = mode === 'insects';
      if (mode === 'carbon') { p = oxV([8, 2.2, 6], [5.5, 2.4, 3.5], u / 7); at = [0, 4.5, -10]; fov = 50; }
      else { p = oxV([0.6, 0.9, -1.0], [0.2, 0.75, -1.4], u / 8); at = oxV([-2.4, 0.25, -3.6], [-1.2, 0.4, -4.2], MathX.smooth(u, 0, 8)); fov = 44; }
    } else if (mode === 'apollo' || mode === 'pad60') {
      p = mode === 'apollo' ? oxV([90, 14, 140], [80, 16, 128], u / 10) : oxV([60, 50, 70], [52, 54, 62], u / 7); at = mode === 'apollo' ? [0, 40, 0] : [0, 62, 0]; fov = mode === 'apollo' ? 40 : 26;
    } else if (C === cards.everest) {
      const Y = C.mtnY;
      p = mode === 'everest' ? oxV([180, Y(180, 260) + 40, 260], [160, Y(160, 230) + 36, 230], u / 8) : oxV([5200, 7600, 6400], [5000, 7700, 6000], u / 6); at = [0, 8849 - (mode === 'everest' ? 20 : 300), 0]; fov = mode === 'everest' ? 46 : 34;
      C.plume.begin(); for (let i = 0; i < 400; i++) { const a = ((t * 0.08 + oxR(i, 1)) % 1); C.plume.add(a * 900 + (oxR(i, 2) - 0.5) * 40, 8849 - 20 - a * 140 + (oxR(i, 3) - 0.5) * 30, -a * 200 + (oxR(i, 4) - 0.5) * 60, 30 + a * 160, 0.18 * (1 - a), 0.85, 0.88, 0.95); } C.plume.end();
    } else if (C === cards.torch) {
      const x = -0.25 + 0.04 * u, F = C.F, A = C.A; C.torch.position.set(x, 0.985, 0); C.torch.rotation.z = 0.25;
      C.cut.scale.x = Math.max(0.001, x + 0.4); C.cut.position.x = (-0.4 + x) / 2;
      F.begin(t); A.begin(); C.S.begin();
      F.add(x - 0.004, 0.975, 0, 0.012, -0.035, 1.4, 1, 3, 3);   // (the flame points down at the plate)
      for (let j = 0; j < 5; j++) F.add(x - 0.003, 0.962, 0, 0.018, 0.02 + 0.01 * j, 1.0, 1, j + 5, 3.5);
      for (let i = 0; i < 600; i++) { const per = 0.9, a = ((t / per + oxR(i, 1)) % 1) * per, th = oxR(i, 2) * 6.283, sp = 1.0 + 2.6 * oxR(i, 3), vx = Math.cos(th) * sp * 0.6, vz = Math.sin(th) * sp * 0.6, vy = -0.3 + 1.4 * oxR(i, 4);
        const px = x + vx * a, pz = vz * a, py = 0.958 + vy * a - 4.9 * a * a; if (py < 0.0) continue; A.add(px, py, pz, 0.004 + 0.003 * oxR(i, 5), (1 - a / per) * 0.95, 1, 0.65 + 0.3 * oxR(i, 6), 0.25); }
      for (let i = 0; i < 40; i++) { const a = ((t * 0.4 + i / 40) % 1); C.S.add(x + a * 0.2, 1.0 + a * 0.8, a * 0.1, 0.03 + a * 0.3, 0.2 * (1 - a), 0.4, 0.4, 0.42); }
      F.end(); A.end(); C.S.end();
      C.glow.position.set(x, 1.02, 0); C.glow.intensity = 5 * oxFlicker(t, 3);
      p = oxV([0.34, 1.12, 0.36], [0.3, 1.1, 0.3], u / 8); at = [x - 0.02, 0.97, 0]; fov = 34;
    } else if (C === cards.sub) {
      C.hull.parent.children.forEach(() => 0);
      C.motes.begin(); for (let i = 0; i < 700; i++) { const x = (oxR(i, 1) - 0.5) * 120 - u * 1.5, y = (oxR(i, 2) - 0.5) * 60, z = 20 + (oxR(i, 3) - 0.5) * 60; C.motes.add(x, y + Math.sin(t * 0.3 + i) * 0.3, z, 0.08, 0.35, 0.6, 0.8, 0.9); } C.motes.end();
      p = oxV([-44, -5, 66], [-30, -4, 62], u / 5); at = [-4, 2, 0]; fov = 42;
    }
    const dr = oxDrift(t, C === cards.torch ? 0.003 : 0.05, 0.35, shot.id.length);
    oxCam(set.camera, [p[0] + dr[0], p[1] + dr[1], p[2] + dr[2]], at, fov);
  };
  set.labels = (t, shot) => {
    const u = t - shot.t0, a = MathX.smooth(u, 0.4, 0.9), m = shot.mode, C = cards[cardOf(m)];
    if (m === 'carbon') return [{ p: C.df.position.clone(), text: 'GIANT DRAGONFLY', sub: 'WINGS ~70 CM ACROSS', a: a * MathX.smooth(u, 1.5, 2.0), side: 'l' }];
    if (m === 'insects') return [{ p: C.mp.userData.segs[4].getWorldPosition(new THREE.Vector3()), text: 'MILLIPEDE', sub: 'UP TO ~2.6 M LONG', a, side: 'r' }];
    if (m === 'apollo') return [{ p: new THREE.Vector3(0, 66, 0), text: 'APOLLO 1', sub: 'LAUNCH COMPLEX 34 · 27 JAN 1967', a, side: 'l' }];
    if (m === 'everest') return [{ p: new THREE.Vector3(0, 8852, 0), text: 'EVEREST SUMMIT', sub: '8,849 M', a, side: 'r' }];
    if (m === 'sub') return [{ p: new THREE.Vector3(-14, 8, 0), text: 'SUBMARINE', sub: 'SEALED · NORMAL AIR INSIDE', a, side: 'r' }];
    return [];
  };
  set.grade = (t, p, shot) => {
    const m = shot.mode;
    if (m === 'carbon' || m === 'insects') { p.warmth = 0.06; p.saturation = 1.05; p.bloom = 0.3; }
    if (m === 'apollo') { p.saturation = 0.75; p.warmth = 0.05; p.grain = 0.04; p.vignette = 0.5; }   // (1967: a faded film look)
    if (m === 'pad60') { p.saturation = 0.85; p.grain = 0.03; }
    if (m === 'everest' || m === 'everest2') { p.exposure = 1.25; p.bloom = 0.4; }
    if (m === 'torch') { p.bloom = 0.9; p.bloomThreshold = 0.6; p.exposure = 1.05; }
    if (m === 'sub') { p.saturation = 1.0; p.bloom = 0.3; }
  };
  return set;
};
