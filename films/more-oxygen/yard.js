/* =====================================================================
   YARD — Saturday in a backyard in Sydney's north: a brick house with a terracotta roof, a timber deck, a lawn, the
   barbecue, the table, the picnic rug, a Hills Hoist, the big gum in the corner, a paling fence, and behind it the
   bush falling away into a gully (a national park). In front: the street (power poles, gardens, parked cars, the fire
   truck, the police). Far to the south-east, the city and the Harbour Bridge on the horizon.
   Frame: x east, y up, z south (north = −z). The back fence is at z = −22; the bush drops north from it.
   Every fire here is a function of film time (fire.js): the BBQ's burners, the candle, the match, the whoomp, the
   flare-ups, the ember on the rug, the leaves, the gum tree, the bush (a front spreading from the fence: oxYardBurnT),
   the lawn, the gardens. The sky goes from blue to bushfire brown as the smoke builds.
   ===================================================================== */

// ---- the ground: flat yards and street; the bush drops into a gully north of the fence and rises to a far ridge
function oxYardY(x, z) {
  if (z > -23) return 0;
  const d = -23 - z, creek = 105 + 14 * Math.sin(x / 55);
  let y = -27 * MathX.smooth(d, 0, creek) + 24 * MathX.smooth(d, creek + 10, creek + 125);
  y += (noise1(x * 0.031, 3) * 1.6 + noise1(z * 0.027 + x * 0.01, 7) * 1.4) * MathX.smooth(d, 0, 12);
  return y;
}
// where the bush is (leaf litter + trees): north of the fence, and the strips between the yards
const oxIsBush = (x, z) => z < -23.5;

// ---- the fire, in film time: when the flames reach a point (Infinity: never in this film's yard)
const OX_YT = {
  whoomp: 69.62, ember: 82.9, sparkLand: 94.2, leaves: 94.4, climb: 97.7, torch: 101.35, bush: 103.4, fence: 118.0, lawn: 141.6, house: 145.5,
};
function oxYardBurnT(x, z) {
  // the leaf litter along the back fence, from where the spark lands (slow at first)
  if (z > -22.2 && z < -18.8 && x > -12 && x < 12) return OX_YT.leaves + Math.hypot(x - 7.6, z + 20.4) / 0.55;
  if (oxIsBush(x, z)) {
    // the bush: a front leaving the fence by the gum (its crown drops burning bark over), running fast downhill and
    // sideways; a ragged edge
    const d = Math.hypot(x - 8.5, z + 24), ang = Math.atan2(z + 24, x - 8.5);
    const ragged = 4 * noise1(ang * 3.1, 9) + 3 * noise1(d * 0.05, 4);
    return OX_YT.bush + Math.max(0, d + ragged) / (5.2 + 0.035 * d);
  }
  // the lawns and gardens (green grass, damp leaves: hour nine) and the nature strips across the street
  // (hour nine: embers have been raining on every yard; the lawns go at once, the front ones first)
  if (z < 22) return OX_YT.lawn + 2.2 * (1 + noise1(x * 0.13 + z * 0.07, 5)) + Math.abs(z - 17) * 0.12;
  if (z > 34 && z < 40) return OX_YT.lawn + 2.5 + 2.2 * (1 + noise1(x * 0.11, 6));
  return Infinity;
}

// the yard's sky, smoke and light at film time t (0 clear blue … 1 bushfire brown)
const oxYardSmoke = (t) => 0.55 * MathX.smooth(t, OX_YT.bush, 128) + 0.45 * MathX.smooth(t, 128, 150);

// ---- a terrain mesh that knows when it burns: aBurn (film s) → glowing front, then char
function oxBurnMaterial(base, o = {}) {
  const m = new THREE.MeshStandardMaterial(Object.assign({ color: '#ffffff', vertexColors: true, roughness: 0.95 }, base));
  m.userData.uT = { value: 0 };
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uT = m.userData.uT;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float aBurn; varying float vBurn; varying vec3 vWp;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvBurn = aBurn; vWp = (modelMatrix * vec4(position, 1.0)).xyz;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uT; varying float vBurn; varying vec3 vWp;\n' + OX_GLSL_NOISE)
      .replace('#include <color_fragment>', `#include <color_fragment>
        float bu = uT - vBurn;
        float nn = oxN(vWp.xz * 0.9) * 0.6 + oxN(vWp.xz * 3.7) * 0.4;
        float charK = smoothstep(0.0, ${(o.charIn || 2.5).toFixed(2)}, bu - nn * 1.2);
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.045, 0.04, 0.035) + nn * 0.03, charK);`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        float front = exp(-pow((bu - 0.6 - nn * 1.5) / ${(o.front || 1.4).toFixed(2)}, 2.0));
        float ember = smoothstep(0.62, 0.9, oxN(vWp.xz * 2.3 + vec2(uT * 0.13, 0.0))) * smoothstep(0.0, 3.0, bu) * (1.0 - smoothstep(10.0, 40.0, bu));
        totalEmissiveRadiance += vec3(1.0, 0.36, 0.06) * (front * 2.2 + ember * 0.9) * step(0.0, bu + 3.0);`);
  };
  m.customProgramCacheKey = () => 'oxburn' + (o.key || '');
  return m;
}
// a grid of the ground [x0, x1] × [z0, z1] at step s, coloured by colourAt(x, z) → [r, g, b], burning at oxYardBurnT
function oxGround(x0, x1, z0, z1, s, colourAt, mat, yAt = oxYardY, burnAt = oxYardBurnT) {
  const nx = Math.round((x1 - x0) / s), nz = Math.round((z1 - z0) / s);
  const g = new THREE.PlaneGeometry(x1 - x0, z1 - z0, nx, nz); g.rotateX(-Math.PI / 2); g.translate((x0 + x1) / 2, 0, (z0 + z1) / 2);
  const P = g.attributes.position, col = new Float32Array(P.count * 3), burn = new Float32Array(P.count);
  for (let i = 0; i < P.count; i++) {
    const x = P.getX(i), z = P.getZ(i); P.setY(i, yAt(x, z));
    const c = colourAt(x, z); col[i * 3] = c[0]; col[i * 3 + 1] = c[1]; col[i * 3 + 2] = c[2];
    const b = burnAt(x, z); burn[i] = isFinite(b) ? b : 1e6;
  }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.setAttribute('aBurn', new THREE.BufferAttribute(burn, 1));
  g.computeVertexNormals();
  const m = new THREE.Mesh(g, mat); m.receiveShadow = true; return m;
}

// ---- the house (brick, a terracotta hip roof, a timber deck at the back); returns its parts
function oxHouse(parent, o) {
  const G = new THREE.Group(); G.position.set(o.x, 0, o.z); G.rotation.y = o.ry || 0; parent.add(G);
  const W = o.w || 16, D = o.d || 13, H = 2.9, base = 0.6;
  const brick = new THREE.MeshStandardMaterial({ map: oxTex(oxBrickCanvas(o.seed || 3, o.brick || [176, 98, 70]), { aniso: 8 }), roughness: 0.9 });
  brick.map.repeat.set(W / 3.5, 1);
  const trim = oxStd('#f2efe6', 0.6), glass = new THREE.MeshStandardMaterial({ color: '#2a3540', roughness: 0.08, metalness: 0.4, envMapIntensity: 1.6 });
  // walls: four boxes with windows cut as dark insets (a window = glass panel 3 cm proud, white frame around it)
  const wall = (w, x, z, ry) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, H + base, 0.24), brick); m.position.set(x, (H + base) / 2, z); m.rotation.y = ry; m.castShadow = m.receiveShadow = true; G.add(m); return m; };
  wall(W, 0, -D / 2, 0); wall(W, 0, D / 2, 0); wall(D, -W / 2, 0, Math.PI / 2); wall(D, W / 2, 0, Math.PI / 2);
  const win = (x, z, w, h, ry, y = base + 0.95) => {
    const f = new THREE.Mesh(new THREE.BoxGeometry(w + 0.16, h + 0.16, 0.05), trim); f.position.set(x, y + h / 2, z); f.rotation.y = ry; G.add(f);
    const g2 = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.03), glass); g2.position.set(x, y + h / 2, z); g2.rotation.y = ry; g2.translateZ(0.03); G.add(g2);
    const bar = new THREE.Mesh(new THREE.BoxGeometry(0.05, h, 0.04), trim); bar.position.copy(g2.position); bar.rotation.y = ry; bar.translateZ(0.015); G.add(bar);
  };
  // the back (−z side, onto the deck): a sliding door and two windows; the front: windows and a door
  const bz = -D / 2 - 0.13, fz = D / 2 + 0.13;
  win(-3.2, bz, 2.4, 2.1, Math.PI, base); win(2.6, bz, 1.8, 1.2, Math.PI); win(6.0, bz, 1.2, 1.2, Math.PI); win(-6.4, bz, 1.4, 1.2, Math.PI);
  win(-4.5, fz, 1.8, 1.4, 0); win(4.5, fz, 1.8, 1.4, 0); win(0.2, fz, 1.0, 2.1, 0, base);
  // the roof: a hip roof (a stretched four-sided pyramid with a ridge), terracotta tiles
  const tile = new THREE.MeshStandardMaterial({ map: oxTex(oxTileCanvas(o.seed || 3, o.tile || [176, 82, 52])), roughness: 0.8 });
  tile.map.repeat.set(5, 4);
  { const ov = 0.6, w2 = W / 2 + ov, d2 = D / 2 + ov, rh = 2.6, ridge = Math.max(0.5, w2 - d2), y0 = base + H;
    const v = [[-w2, y0, -d2], [w2, y0, -d2], [w2, y0, d2], [-w2, y0, d2], [-ridge, y0 + rh, 0], [ridge, y0 + rh, 0]];
    const tri = [[0, 1, 5], [0, 5, 4], [1, 2, 5], [2, 3, 4], [2, 4, 5], [3, 0, 4]];
    const pos = [], uv = [];
    for (const [a, b, c] of tri) for (const k of [a, b, c]) { pos.push(...v[k]); uv.push((v[k][0] + v[k][2] * 0.3) / 3, (v[k][1] - y0) / 1.2 + v[k][2] * 0.2); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.computeVertexNormals();
    const r = new THREE.Mesh(g, tile); r.castShadow = r.receiveShadow = true; G.add(r);
    // gutters and fascia
    for (const [x, z, w, ry] of [[0, -d2, 2 * w2, 0], [0, d2, 2 * w2, 0], [-w2, 0, 2 * d2, Math.PI / 2], [w2, 0, 2 * d2, Math.PI / 2]]) { const f = new THREE.Mesh(new THREE.BoxGeometry(w, 0.2, 0.08), trim); f.position.set(x, y0 - 0.06, z); f.rotation.y = ry; G.add(f); }
    // ceiling under the eaves (no see-through)
    const soff = new THREE.Mesh(new THREE.PlaneGeometry(2 * w2, 2 * d2), oxStd('#e8e2d4', 0.9)); soff.rotation.x = Math.PI / 2; soff.position.y = y0 - 0.01; G.add(soff);
  }
  return { G, W, D, H, base };
}
// terracotta roof tiles (rows of curved tiles)
function oxTileCanvas(seed, base) {
  const r = new RNG(seed);
  return oxCanvas(256, 256, (g) => {
    g.fillStyle = `rgb(${base[0] * 0.7 | 0},${base[1] * 0.7 | 0},${base[2] * 0.7 | 0})`; g.fillRect(0, 0, 256, 256);
    for (let y = 0; y < 256; y += 32) for (let x = 0; x < 256; x += 32) {
      const k = r.range(-14, 12), c = base.map((v) => MathX.clamp(v + k, 0, 255));
      const gr = g.createLinearGradient(x, 0, x + 32, 0); gr.addColorStop(0, `rgb(${c[0] * 0.78 | 0},${c[1] * 0.78 | 0},${c[2] * 0.78 | 0})`); gr.addColorStop(0.5, `rgb(${c[0] | 0},${c[1] | 0},${c[2] | 0})`); gr.addColorStop(1, `rgb(${c[0] * 0.72 | 0},${c[1] * 0.72 | 0},${c[2] * 0.72 | 0})`);
      g.fillStyle = gr; g.fillRect(x + 1, y + 2, 30, 28); g.fillStyle = 'rgba(0,0,0,0.25)'; g.fillRect(x, y + 28, 32, 4);
    }
  });
}
// leaf litter: ochre and brown with sticks and strips of bark
function oxLitterCanvas(seed) {
  const r = new RNG(seed);
  return oxCanvas(512, 512, (g) => {
    g.fillStyle = '#7a6448'; g.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 2600; i++) { const c = r.next(); g.fillStyle = c < 0.4 ? `rgba(150,118,72,${r.range(0.3, 0.8)})` : c < 0.7 ? `rgba(98,76,52,${r.range(0.3, 0.8)})` : `rgba(176,150,98,${r.range(0.3, 0.7)})`;
      g.save(); g.translate(r.range(0, 512), r.range(0, 512)); g.rotate(r.range(0, 6.3)); g.beginPath(); g.ellipse(0, 0, r.range(4, 11), r.range(1.2, 2.6), 0, 0, 6.3); g.fill(); g.restore(); }
    g.strokeStyle = 'rgba(70,52,36,0.7)'; g.lineWidth = 2; for (let i = 0; i < 90; i++) { const x = r.range(0, 512), y = r.range(0, 512), a = r.range(0, 6.3), L = r.range(15, 50); g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * L, y + Math.sin(a) * L); g.stroke(); }
  });
}
// a dry summer lawn (yellow-green, mown stripes)
function oxLawnCanvas(seed) {
  const r = new RNG(seed);
  return oxCanvas(512, 512, (g) => {
    g.fillStyle = '#7f9a48'; g.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 12000; i++) { const k = r.next(); g.fillStyle = k < 0.5 ? `rgba(168,180,92,${r.range(0.1, 0.3)})` : `rgba(70,92,40,${r.range(0.1, 0.3)})`; g.fillRect(r.range(0, 512), r.range(0, 512), 1.3, r.range(2, 6)); }
    for (let x = 0; x < 512; x += 128) { g.fillStyle = 'rgba(255,250,200,0.05)'; g.fillRect(x, 0, 64, 512); }
  });
}
// a red and black tartan picnic rug (wool)
function oxTartanCanvas() {
  return oxCanvas(256, 256, (g) => {
    g.fillStyle = '#a3201e'; g.fillRect(0, 0, 256, 256);
    g.fillStyle = 'rgba(20,16,18,0.75)'; for (let k = 0; k < 256; k += 64) { g.fillRect(k + 8, 0, 22, 256); g.fillRect(0, k + 8, 256, 22); }
    g.fillStyle = 'rgba(230,200,90,0.6)'; for (let k = 0; k < 256; k += 64) { g.fillRect(k + 44, 0, 3, 256); g.fillRect(0, k + 44, 256, 3); }
    g.fillStyle = 'rgba(30,60,40,0.4)'; for (let k = 0; k < 256; k += 64) { g.fillRect(k + 52, 0, 8, 256); g.fillRect(0, k + 52, 256, 8); }
  });
}
// pale smooth gum bark with grey-brown patches peeling
function oxBarkCanvas(seed) {
  const r = new RNG(seed);
  return oxCanvas(128, 512, (g) => {
    g.fillStyle = '#d9d2c2'; g.fillRect(0, 0, 128, 512);
    for (let i = 0; i < 90; i++) { const c = r.next(); g.fillStyle = c < 0.5 ? `rgba(160,150,130,${r.range(0.3, 0.7)})` : c < 0.8 ? `rgba(120,108,92,${r.range(0.2, 0.6)})` : `rgba(230,214,170,${r.range(0.3, 0.6)})`;
      g.beginPath(); g.ellipse(r.range(0, 128), r.range(0, 512), r.range(6, 22), r.range(12, 60), 0, 0, 6.3); g.fill(); }
    g.strokeStyle = 'rgba(90,80,66,0.35)'; for (let i = 0; i < 40; i++) { const x = r.range(0, 128); g.beginPath(); g.moveTo(x, r.range(0, 512)); g.lineTo(x + r.range(-4, 4), r.range(0, 512)); g.stroke(); }
  });
}

// ---- eucalyptus: a trunk (tapered, leaning, forking) and clumps of crown; instanced for the bush
const OX_GUM_CROWN = ['#6e7d4a', '#7d8a58', '#5f6e40', '#8a9466', '#6a7652'];
function oxBush(scene, trees) {
  const trunkG = new THREE.CylinderGeometry(0.55, 1, 1, 7, 1); trunkG.translate(0, 0.5, 0);
  const barkM = new THREE.MeshStandardMaterial({ map: oxTex(oxBarkCanvas(5)), roughness: 0.75 });
  const clumpG = new THREE.IcosahedronGeometry(1, 1);
  { const p = clumpG.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), f = 1 + 0.22 * Math.sin(x * 4.1 + z * 2.3) * Math.cos(y * 3.3); p.setXYZ(i, x * f, y * f * 0.62, z * f); } clumpG.computeVertexNormals(); }
  const crownM = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.85, flatShading: true });
  const branchG = new THREE.CylinderGeometry(0.5, 1, 1, 5, 1); branchG.translate(0, 0.5, 0);
  const NT = trees.length, NC = trees.reduce((a, t) => a + t.clumps.length, 0), NB = trees.reduce((a, t) => a + t.branches.length, 0);
  const T = new THREE.InstancedMesh(trunkG, barkM, NT), C = new THREE.InstancedMesh(clumpG, crownM, NC), B = new THREE.InstancedMesh(branchG, barkM, NB);
  for (const I of [T, C, B]) { I.castShadow = true; I.receiveShadow = true; scene.add(I); }
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), S = new THREE.Vector3(), V = new THREE.Vector3(), U = new THREE.Vector3(0, 1, 0), col = new THREE.Color();
  let ci = 0, bi = 0;
  trees.forEach((t, i) => {
    Q.setFromUnitVectors(U, new THREE.Vector3(t.lean[0], 1, t.lean[1]).normalize());
    M.compose(V.set(t.x, t.y - 0.3, t.z), Q, S.set(t.r, t.h, t.r)); T.setMatrixAt(i, M); T.setColorAt(i, col.set('#ffffff'));
    for (const b of t.branches) { Q.setFromUnitVectors(U, new THREE.Vector3(b.d[0], b.d[1], b.d[2]).normalize()); M.compose(V.set(b.p[0], b.p[1], b.p[2]), Q, S.set(b.r, b.l, b.r)); B.setMatrixAt(bi, M); B.setColorAt(bi++, col.set('#ffffff')); }
    for (const c of t.clumps) { Q.setFromAxisAngle(U, c.ry); M.compose(V.set(c.p[0], c.p[1], c.p[2]), Q, S.set(c.s, c.s, c.s)); C.setMatrixAt(ci, M); C.setColorAt(ci++, col.set(c.col)); }
  });
  for (const I of [T, C, B]) { I.instanceMatrix.needsUpdate = true; if (I.instanceColor) I.instanceColor.needsUpdate = true; }
  // burning: each tree's crown goes from green to flaming to black; the trunk blackens (colours set per frame)
  const black = new THREE.Color('#17130f'), glow = new THREE.Color('#ff7a2a');
  return {
    T, C, B, trees,
    frame(t) {
      let ci2 = 0, bi2 = 0;
      trees.forEach((tr, i) => {
        const u = t - tr.burnT, k = MathX.smooth(u, 0.5, 6), hot = Math.exp(-(((u - 2.5) / 2.5) ** 2)) * (u > 0 ? 1 : 0);
        col.set('#ffffff').lerp(black, k * 0.92); T.setColorAt(i, col);
        for (let j = 0; j < tr.branches.length; j++) { B.setColorAt(bi2++, col); }
        for (const c of tr.clumps) { col.set(c.col).lerp(glow, hot * 0.6).lerp(black, MathX.smooth(u, 2, 7)); C.setColorAt(ci2, col);
          // the leaves are gone after the crown fire: the clump shrinks to the sticks
          const sh = 1 - 0.75 * MathX.smooth(u, 3, 9);
          if (tr._sh !== sh) { Q.setFromAxisAngle(U, c.ry); M.compose(V.set(c.p[0], c.p[1], c.p[2]), Q, S.set(c.s * sh, c.s * sh, c.s * sh)); C.setMatrixAt(ci2, M); }
          ci2++; }
        tr._sh = 1 - 0.75 * MathX.smooth(u, 3, 9);
      });
      T.instanceColor.needsUpdate = true; C.instanceColor.needsUpdate = true; B.instanceColor.needsUpdate = true; C.instanceMatrix.needsUpdate = true;
    },
  };
}
// one eucalyptus: a leaning trunk, two or three limbs, crown clumps at their ends
function oxGumTree(x, z, h, seed, yAt = oxYardY) {
  const r = new RNG(seed), y = yAt(x, z), lean = [r.range(-0.12, 0.12), r.range(-0.12, 0.12)];
  const top = [x + lean[0] * h * 0.6, y + h * 0.62, z + lean[1] * h * 0.6];
  const tree = { x, y, z, h: h * 0.66, r: h * 0.022 + 0.12, lean, branches: [], clumps: [], top };
  const nb = r.int(2, 4);
  for (let k = 0; k < nb; k++) {
    const a = (k / nb) * Math.PI * 2 + r.range(-0.5, 0.5), out = r.range(0.35, 0.8), up = r.range(0.6, 1.1), L = h * r.range(0.28, 0.42);
    const p0 = [top[0], top[1] - r.range(0, h * 0.12), top[2]], d = [Math.cos(a) * out, up, Math.sin(a) * out], dl = Math.hypot(...d);
    tree.branches.push({ p: p0, d, l: L, r: tree.r * 0.45 });
    const end = [p0[0] + d[0] / dl * L, p0[1] + d[1] / dl * L, p0[2] + d[2] / dl * L];
    const nc = r.int(2, 3);
    for (let j = 0; j < nc; j++) tree.clumps.push({ p: [end[0] + r.range(-1.5, 1.5), end[1] + r.range(-0.8, 1.2), end[2] + r.range(-1.5, 1.5)], s: h * r.range(0.09, 0.14), ry: r.range(0, 6.3), col: OX_GUM_CROWN[r.int(0, OX_GUM_CROWN.length - 1)] });
  }
  tree.clumps.push({ p: [top[0], top[1] + h * 0.22, top[2]], s: h * 0.13, ry: r.range(0, 6), col: OX_GUM_CROWN[r.int(0, 4)] });
  return tree;
}

// ---- the barbecue: a hooded gas grill on a trolley (front faces −x); returns its parts and the burner points
function oxBBQ(parent, x, z) {
  const G = new THREE.Group(); G.position.set(x, 0, z); parent.add(G);
  const steel = oxStd('#b8bcc0', 0.32, 0.85), dark = oxStd('#26282b', 0.5, 0.3), black = oxStd('#121314', 0.6, 0.2);
  const box = (w, h, d, m, px, py, pz, p = G) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(px, py, pz); o.castShadow = o.receiveShadow = true; p.add(o); return o; };
  box(0.62, 0.72, 1.1, dark, 0, 0.42, 0); box(0.66, 0.05, 1.14, steel, 0, 0.8, 0);   // cart, top rim
  box(0.5, 0.04, 0.42, steel, 0, 0.88, 0.8); box(0.5, 0.04, 0.42, steel, 0, 0.88, -0.8);  // side shelves
  box(0.6, 0.18, 1.0, black, 0, 0.9, 0);                                              // the firebox
  for (const zz of [-0.4, 0.4]) for (const xx of [-0.22, 0.22]) { const w = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.04, 12), black); w.rotation.z = Math.PI / 2; w.position.set(xx, 0.06, zz); G.add(w); }
  // the grill bars
  for (let k = 0; k < 11; k++) box(0.54, 0.012, 0.012, steel, 0, 0.995, -0.45 + k * 0.09);
  // the hood: hinged at the back edge (+x), opens up
  const hinge = new THREE.Group(); hinge.position.set(0.3, 0.99, 0); G.add(hinge);
  const hood = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 1.0, 16, 1, false, 0, Math.PI), steel); hood.rotation.x = Math.PI / 2; hood.rotation.z = Math.PI / 2; hood.scale.set(1, 1, 0.55); hood.position.set(-0.3, 0, 0); hood.castShadow = true; hinge.add(hood);
  for (const s of [-1, 1]) { const c = new THREE.Mesh(new THREE.CircleGeometry(0.3, 16, 0, Math.PI), steel); c.position.set(-0.3, 0, s * 0.5); c.scale.set(1, 0.55, 1); if (s < 0) c.rotation.y = Math.PI; hinge.add(c); }
  box(0.04, 0.04, 0.5, steel, -0.62, 0.08, 0, hinge);                                // the handle
  // knobs on the front panel, the gas bottle beside it
  for (let k = 0; k < 4; k++) { const kn = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.04, 10), black); kn.rotation.z = Math.PI / 2; kn.position.set(-0.33, 0.78, -0.3 + k * 0.2); G.add(kn); }
  const bottle = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.55, 14), oxStd('#d8d4cc', 0.5, 0.2)); bottle.position.set(0.1, 0.3, 0.75); G.add(bottle);
  // sausages on the grill (they cook: colour by time)
  const sausM = oxStd('#c98a6a', 0.55);
  const saus = []; for (let k = 0; k < 8; k++) { const s = new THREE.Mesh(new THREE.CapsuleGeometry(0.018, 0.13, 3, 8), sausM); s.rotation.x = Math.PI / 2; s.position.set(-0.16 + (k % 4) * 0.1, 1.02, -0.25 + Math.floor(k / 4) * 0.42); s.visible = false; G.add(s); saus.push(s); }
  const burners = []; for (let k = 0; k < 4; k++) burners.push([x - 0.02, 0.93, z - 0.36 + k * 0.24]);
  return { G, hinge, burners, saus, sausM, front: [x - 0.4, 1.0, z] };
}

// a stand-alone flame for small things (candle, match): a pool shared with the set (fire.js cards)
// ---- the set ----------------------------------------------------------------------------------------------------
OX_SETS.yard = (app) => {
  const S = oxSet(app, { sky: '#8fc0ee', fog: 0.0009, fogColor: '#c8dbea', fov: 45, near: 0.03, far: 20000,
    hemi: ['#dbe9f8', '#8a7a62', 1.0], sun: [0.7 * 300, 0.7 * 300, 0.1 * 300], sunColor: '#fff4e2', sunI: 3.0, shadow: 2048, shadowR: 30, shadowFar: 500, env: ['#8fc0ee', '#e6ecf0', '#6a6052'] });
  const scene = S.scene, cam = S.camera, sun = S.sun;
  const sky = oxGradSky(scene, '#3a7fd6', '#cfe3f2', '#b7b2a0', { r: 15000, sunDir: [0.7, 0.7, 0.1], sunGlow: '#fff0d0', hw: 0.3 });
  // ---- ground: the bush (leaf litter), the lawns, the street
  const litter = oxLitterCanvas(7), lawn = oxLawnCanvas(9);
  const groundMat = oxBurnMaterial({ map: oxTex(oxCanvas(512, 512, (g) => { g.drawImage(litter, 0, 0); })) }, { key: 'g' });
  groundMat.map.repeat.set(160, 160);
  const colourAt = (x, z) => {
    if (oxIsBush(x, z)) { const n = 0.5 + 0.5 * noise1(x * 0.05 + z * 0.03, 11); return [0.95 + 0.1 * n, 0.85 + 0.08 * n, 0.72]; }
    // lawns (green-yellow) in the yards and nature strips; the street and footpaths are separate meshes
    const g = 0.5 + 0.5 * noise1(x * 0.08, 2);
    return [0.55 + 0.1 * g, 0.78 + 0.06 * g, 0.36];
  };
  const ground = oxGround(-420, 420, -420, 160, 2.5, colourAt, groundMat); scene.add(ground);
  // the lawns get the grass texture on top (a second mesh, the yards only, 2 cm up)
  const lawnMat = oxBurnMaterial({ map: oxTex(lawn), polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }, { key: 'l', charIn: 3 });
  lawnMat.map.repeat.set(30, 30);
  for (const [x0, x1] of [[-12, 12], [-44, -14], [14, 44]]) { const m = oxGround(x0, x1, -21.8, 20, 1, () => [1, 1, 1], lawnMat, (x, z) => 0.02); scene.add(m); }
  // the street: road (asphalt), kerbs, footpaths, nature strips beyond
  const asphalt = oxStd('#4a4a4c', 0.9), concrete = oxStd('#b9b4aa', 0.85);
  for (let x = -400; x < 400; x += 50) {
    const r = new THREE.Mesh(new THREE.BoxGeometry(50, 0.1, 9), asphalt); r.position.set(x + 25, 0.0, 28.5); r.receiveShadow = true; scene.add(r);
    for (const zz of [23.2, 33.8]) { const k = new THREE.Mesh(new THREE.BoxGeometry(50, 0.16, 0.25), concrete); k.position.set(x + 25, 0.06, zz); scene.add(k); }
    for (const zz of [21.6, 35.4]) { const f = new THREE.Mesh(new THREE.BoxGeometry(50, 0.08, 1.5), concrete); f.position.set(x + 25, 0.03, zz); f.receiveShadow = true; scene.add(f); }
    // the centre line (5 cm proud: no z-fighting)
    for (let k = 0; k < 50; k += 6) { const d = new THREE.Mesh(new THREE.BoxGeometry(3, 0.02, 0.12), oxStd('#e8e6dc', 0.7)); d.position.set(x + k + 1.5, 0.06, 28.5); scene.add(d); }
  }
  // ---- the houses: yours (the friend's), the neighbours, across the street
  const house = oxHouse(scene, { x: 0, z: 8.5, w: 16, d: 13, seed: 3 });
  const houses = [house];
  for (const [x, z, ry, s, br] of [[-30, 8, 0, 4, [150, 84, 62]], [30, 8.5, 0, 5, [190, 160, 120]], [-62, 9, 0, 6, [168, 110, 80]], [62, 8, 0, 7, [140, 92, 70]],
    [-28, 50, Math.PI, 8, [176, 120, 90]], [2, 50, Math.PI, 9, [160, 96, 72]], [32, 50, Math.PI, 10, [196, 170, 132]], [-60, 50, Math.PI, 11, [150, 100, 80]], [62, 50, Math.PI, 12, [170, 110, 84]],
    [-94, 8, 0, 13, [180, 130, 96]], [94, 9, 0, 14, [150, 90, 66]], [-94, 50, Math.PI, 15, [170, 120, 90]], [94, 50, Math.PI, 16, [160, 100, 70]]])
    houses.push(oxHouse(scene, { x, z, ry, seed: s, brick: br, w: 14 + (s % 3) * 2, d: 12 }));
  // the deck: timber boards on posts, a railing, steps down to the lawn
  const timber = new THREE.MeshStandardMaterial({ map: oxTex(oxWoodCanvas(4, 256, 1024, [150, 106, 70])), roughness: 0.75 });
  { const deck = new THREE.Mesh(new THREE.BoxGeometry(11, 0.1, 4.6), timber); deck.position.set(-0.5, 0.55, -0.4); deck.castShadow = deck.receiveShadow = true; scene.add(deck);
    for (let k = 0; k < 5; k++) { const p = new THREE.Mesh(new THREE.BoxGeometry(0.1, 1.0, 0.1), timber); p.position.set(-5.8 + k * 2.65, 1.05, -2.65); scene.add(p); }
    const rail = new THREE.Mesh(new THREE.BoxGeometry(11, 0.08, 0.12), timber); rail.position.set(-0.5, 1.55, -2.65); scene.add(rail);
    for (let k = 0; k < 3; k++) { const st = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.08, 0.36), timber); st.position.set(3.6, 0.42 - k * 0.15, -2.85 - k * 0.32); st.castShadow = st.receiveShadow = true; scene.add(st); }
    const skirt = new THREE.Mesh(new THREE.BoxGeometry(11, 0.5, 0.05), timber); skirt.position.set(-0.5, 0.25, -2.7); scene.add(skirt); }
  // ---- the fences: grey timber palings
  const paleM = oxStd('#8f857a', 0.9), paleG = new THREE.BoxGeometry(0.15, 1.8, 0.025);
  const pales = [];
  const fenceRun = (x0, z0, x1, z1) => { const L = Math.hypot(x1 - x0, z1 - z0), n = Math.round(L / 0.16), ry = Math.atan2(x1 - x0, z1 - z0) + Math.PI / 2; for (let k = 0; k < n; k++) { const u = (k + 0.5) / n; pales.push([x0 + (x1 - x0) * u, z0 + (z1 - z0) * u, ry, k]); } };
  fenceRun(-12, -22, 12, -22); fenceRun(-12, -22, -12, 14); fenceRun(12, -22, 12, 14); fenceRun(-44, -22, -12, -22); fenceRun(12, -22, 44, -22);
  const fence = new THREE.InstancedMesh(paleG, paleM, pales.length); fence.castShadow = fence.receiveShadow = true;
  { const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), U = new THREE.Vector3(0, 1, 0);
    pales.forEach(([x, z, ry, k], i) => { Q.setFromAxisAngle(U, ry + (hash1(k * 7 + 3) - 0.5) * 0.06); M.compose(new THREE.Vector3(x, 0.9 + (hash1(k) - 0.5) * 0.06, z), Q, new THREE.Vector3(1, 1, 1)); fence.setMatrixAt(i, M); fence.setColorAt(i, new THREE.Color('#ffffff')); }); }
  scene.add(fence);
  for (const zz of [-22.04]) for (const yy of [0.35, 1.5]) { const r = new THREE.Mesh(new THREE.BoxGeometry(24, 0.1, 0.05), paleM); r.position.set(0, yy, zz + 0.05); scene.add(r); }
  // ---- the bush: eucalypts on the slope, scattered shrubs; the hero gum in the yard's corner; street trees
  const trees = [];
  { const r = new RNG(77);
    for (let i = 0; i < 520; i++) {
      const x = r.range(-400, 400), z = r.range(-400, -26); if (z > -30 && Math.abs(x) < 50 && r.next() < 0.5) continue;
      trees.push(oxGumTree(x, z, r.range(14, 30), 1000 + i));
    }
    // a line of gums just over the back fence (close: they make the bush read from the yard)
    for (let k = 0; k < 12; k++) trees.push(oxGumTree(-44 + k * 8 + r.range(-2, 2), -27 - r.range(0, 6), r.range(16, 26), 2000 + k));
  }
  const hero = oxGumTree(9.4, -19.6, 27, 4242); hero.hero = true; trees.push(hero);
  for (const [x, z, h] of [[-8, 36, 15], [22, 36.5, 13], [-40, 36, 14], [48, 36, 16], [-20, 21, 11], [70, 21, 14], [-75, 36, 15]]) trees.push(oxGumTree(x, z, h, 3000 + x));
  for (const tr of trees) tr.burnT = tr.hero ? OX_YT.climb : oxYardBurnT(tr.x, tr.z) + 0.4;
  const bush = oxBush(scene, trees);
  // shrubs in the bush (dark blobs)
  { const g = new THREE.IcosahedronGeometry(1, 0), m = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.9, flatShading: true }), r = new RNG(88), N = 900;
    const I = new THREE.InstancedMesh(g, m, N), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), V = new THREE.Vector3(), Sc = new THREE.Vector3(), c = new THREE.Color();
    const sh = []; for (let i = 0; i < N; i++) { const x = r.range(-300, 300), z = r.range(-300, -25); const s = r.range(0.8, 2.2); sh.push({ x, z, s, burnT: oxYardBurnT(x, z), col: ['#4f5e36', '#5e6a3e', '#6b6f45'][i % 3] });
      M.compose(V.set(x, oxYardY(x, z) + s * 0.4, z), Q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), r.range(0, 6)), Sc.set(s, s * 0.7, s)); I.setMatrixAt(i, M); I.setColorAt(i, c.set(sh[i].col)); }
    I.castShadow = true; I.receiveShadow = true; scene.add(I);
    sh.I = I; trees.shrubs = sh; }
  // ---- the far city: towers and the Harbour Bridge on the south-east horizon (about 9 km), hazy
  const far = new THREE.Group(); scene.add(far);
  { const r = new RNG(31), towerM = oxStd('#9aa8b8', 0.4, 0.3);
    for (let i = 0; i < 46; i++) { const x = 5600 + r.range(-500, 500), z = 6700 + r.range(-450, 450), h = r.range(40, 240) * (1 - Math.hypot(x - 5600, z - 6700) / 900), w = r.range(25, 55);
      const b = new THREE.Mesh(new THREE.BoxGeometry(w, Math.max(30, h), w), towerM); b.position.set(x, Math.max(30, h) / 2 + 20, z); far.add(b); }
    // the bridge: the arch (a half-ellipse of struts), the deck, the four pylons
    const brM = oxStd('#6a7480', 0.6, 0.4), ax = 5050, az = 6100, ry = -0.65;
    const arch = new THREE.Group(); arch.position.set(ax, 20, az); arch.rotation.y = ry; far.add(arch);
    for (let k = 0; k < 24; k++) { const u0 = k / 24, u1 = (k + 1) / 24, xa = -250 + 500 * u0, xb = -250 + 500 * u1, ya = 134 * Math.sin(Math.PI * u0), yb = 134 * Math.sin(Math.PI * u1);
      const s = new THREE.Mesh(new THREE.BoxGeometry(Math.hypot(xb - xa, yb - ya) + 2, 14, 12), brM); s.position.set((xa + xb) / 2, (ya + yb) / 2, 0); s.rotation.z = Math.atan2(yb - ya, xb - xa); arch.add(s); }
    const dk = new THREE.Mesh(new THREE.BoxGeometry(1150, 8, 40), brM); dk.position.set(0, 49, 0); arch.add(dk);
    for (const x of [-280, -250, 250, 280]) { const py = new THREE.Mesh(new THREE.BoxGeometry(24, 89, 46), oxStd('#b8ac94', 0.8)); py.position.set(x, 44, 0); arch.add(py); }
    const water = new THREE.Mesh(new THREE.PlaneGeometry(6000, 3000), oxStd('#4a6a86', 0.3, 0.1)); water.rotation.x = -Math.PI / 2; water.position.set(5200, 6, 6300); far.add(water); }
  // ---- the yard's things: the barbecue, the table, chairs, the candle, the rug, the Hills Hoist, the esky
  const bbq = oxBBQ(scene, 5.6, -6.0);
  const props = {};
  { const tm = timber, cloth = oxStd('#f1ece0', 0.9), m2 = (g, m, x, y, z) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; scene.add(o); return o; };
    m2(new THREE.BoxGeometry(2.4, 0.06, 1.05), tm, -1.4, 0.76, -10); for (const [x, z] of [[-2.5, -10.4], [-0.3, -10.4], [-2.5, -9.6], [-0.3, -9.6]]) m2(new THREE.BoxGeometry(0.07, 0.74, 0.07), tm, x, 0.37, z);
    m2(new THREE.BoxGeometry(2.0, 0.012, 0.6), cloth, -1.4, 0.797, -10);
    // chairs (white plastic) around the table
    const chairM = oxStd('#f4f2ee', 0.5);
    props.chairs = [[-2.3, -11.0, 0], [-1.3, -11.0, 0], [-0.4, -11.0, 0], [-2.3, -9.0, Math.PI], [-0.5, -9.0, Math.PI]].map(([x, z, ry]) => { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; scene.add(g);
      const s = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.05, 0.44), chairM); s.position.y = 0.45; g.add(s); const b = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.5, 0.05), chairM); b.position.set(0, 0.72, -0.22); b.rotation.x = -0.12; g.add(b);
      for (const [lx, lz] of [[-0.2, -0.2], [0.2, -0.2], [-0.2, 0.2], [0.2, 0.2]]) { const l = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.45, 0.04), chairM); l.position.set(lx, 0.225, lz); g.add(l); } for (const c of g.children) c.castShadow = c.receiveShadow = true; return g; });
    // the candle: a citronella bucket (a little tin of yellow wax with a fat wick)
    const tin = m2(new THREE.CylinderGeometry(0.075, 0.07, 0.09, 18), oxStd('#c8c2b4', 0.35, 0.8), -1.4, 0.85, -10);
    const wax = m2(new THREE.CylinderGeometry(0.068, 0.068, 0.01, 18), oxStd('#e8d27a', 0.6), -1.4, 0.89, -10);
    props.candle = [-1.4, 0.905, -10];
    // bowls, bottles, glasses, plates
    const bowlG = new THREE.SphereGeometry(0.14, 16, 8, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2);
    for (const [x, z, c] of [[-2.1, -10.15, '#7fb25a'], [-0.7, -9.85, '#d8b45a']]) { const b = m2(bowlG, oxStd('#eae6dc', 0.4), x, 0.94, z); b.rotation.x = Math.PI; const f = m2(new THREE.CircleGeometry(0.12, 14), oxStd(c, 0.8), x, 0.93, z); f.rotation.x = -Math.PI / 2; }
    for (const [x, z, c] of [[-1.85, -9.8, '#2e6a3a'], [-0.95, -10.25, '#7a2a1e'], [-2.4, -9.9, '#e8a030']]) { m2(new THREE.CylinderGeometry(0.035, 0.035, 0.24, 10), new THREE.MeshStandardMaterial({ color: c, roughness: 0.12, metalness: 0.1, transparent: true, opacity: 0.85 }), x, 0.92, z); }
    // the mosquito coil on a little stand at the table's end
    const coil = m2(new THREE.TorusGeometry(0.05, 0.006, 6, 24), oxStd('#2e4a2a', 0.8), -0.35, 0.81, -10.2); coil.rotation.x = Math.PI / 2; props.coil = [-0.3, 0.815, -10.2];
    // the picnic rug (wool tartan) and a cushion
    const rugM = new THREE.MeshStandardMaterial({ map: oxTex(oxTartanCanvas()), roughness: 0.95, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 }); rugM.map.repeat.set(2, 1.6);
    const rug = m2(new THREE.PlaneGeometry(2.2, 1.7), rugM, -6.6, 0.05, -15.2); rug.rotation.x = -Math.PI / 2; props.rug = rug; props.rugBurn = [-6.15, 0.06, -15.0];
    // the Hills Hoist: a post, four arms, washing on the lines
    const hh = new THREE.Group(); hh.position.set(6.8, 0, -15.5); scene.add(hh); const pm = oxStd('#9aa0a4', 0.4, 0.7);
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, 2.1, 8), pm); post.position.y = 1.05; hh.add(post);
    for (let k = 0; k < 4; k++) { const a = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 2.4, 6), pm); a.rotation.z = Math.PI / 2 - 0.12; a.position.set(Math.cos(k * Math.PI / 2) * 1.2, 2.05, Math.sin(k * Math.PI / 2) * 1.2); a.rotation.y = -k * Math.PI / 2; hh.add(a); }
    for (const [x, z, c] of [[0.6, 0.4, '#e05a4a'], [-0.5, 0.7, '#f2f0ea'], [0.2, -0.8, '#4a8ac8'], [-0.9, -0.3, '#f2d04a']]) { const s = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 0.7), new THREE.MeshStandardMaterial({ color: c, roughness: 0.9, side: THREE.DoubleSide })); s.position.set(x, 1.68, z); s.rotation.y = Math.atan2(x, z); hh.add(s); }
    // the esky (a cooler) by the deck
    m2(new THREE.BoxGeometry(0.6, 0.4, 0.4), oxStd('#2a6ab0', 0.5), -4.6, 0.2, -4.2); m2(new THREE.BoxGeometry(0.62, 0.06, 0.42), oxStd('#f2f2f2', 0.5), -4.6, 0.43, -4.2);
    // the garden hose on its reel by the side fence
    m2(new THREE.TorusGeometry(0.22, 0.05, 8, 18), oxStd('#2a8a3a', 0.6), 11.6, 0.5, -6).rotation.y = Math.PI / 2;
  }
  // ---- the kookaburra on the back fence (a chunky kingfisher: white head, brown eye stripe, a big bill)
  const kook = new THREE.Group(); kook.position.set(-3.5, 1.83, -22.0); scene.add(kook);
  { const wM = oxStd('#e8e2d2', 0.8), bM = oxStd('#6a5038', 0.8), bl = oxStd('#5aa0c8', 0.6), billM = oxStd('#2a2420', 0.5);
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 10), wM); body.scale.set(1, 1.25, 0.95); body.position.y = 0.12; kook.add(body);
    const wing = new THREE.Mesh(new THREE.SphereGeometry(0.1, 10, 8), bM); wing.scale.set(1.08, 1.2, 0.8); wing.position.set(0, 0.13, -0.03); kook.add(wing);
    const patch = new THREE.Mesh(new THREE.SphereGeometry(0.03, 8, 6), bl); patch.position.set(0.085, 0.16, 0.02); kook.add(patch);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.075, 12, 10), wM); head.position.set(0, 0.29, 0.03); kook.add(head);
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.022, 0.06), bM); stripe.position.set(0, 0.3, 0.04); kook.add(stripe);
    const bill = new THREE.Mesh(new THREE.ConeGeometry(0.03, 0.14, 8), billM); bill.rotation.x = Math.PI / 2; bill.position.set(0, 0.27, 0.15); kook.add(bill);
    const tail = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.16, 0.02), bM); tail.position.set(0, 0.0, -0.08); tail.rotation.x = -0.4; kook.add(tail);
    for (const m of kook.children) m.castShadow = true; kook.rotation.y = Math.PI * 0.85; }
  // ---- power poles and wires along the street
  { const pm = oxStd('#6a5a48', 0.9), wm = new THREE.LineBasicMaterial({ color: '#1a1a1a' });
    for (let x = -180; x <= 180; x += 40) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.17, 10, 8), pm); p.position.set(x, 5, 22.4); p.castShadow = true; scene.add(p); const c = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.12, 1.8), pm); c.position.set(x, 9.4, 22.4); scene.add(c); }
    for (const dz of [-0.75, 0, 0.75]) { const pts = []; for (let x = -180; x <= 180; x += 4) { const u = ((x + 180) % 40) / 40; pts.push(new THREE.Vector3(x, 9.5 - 0.6 * Math.sin(Math.PI * u), 22.4 + dz)); } scene.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), wm)); } }
  // ---- cars: the friend's hatch in the street (he drives you away), neighbours' cars, the fire truck, the police
  const VF = new VehicleFactory(), cars = {};
  cars.friend = VF.build('hatch', '#c8d0d8'); scene.add(cars.friend.group); cars.friend.group.position.set(4, 0.05, 26.0);
  for (const [x, z, ty, c] of [[-14, 25.8, 'sedan', '#3a4a5a'], [22, 25.8, 'suv', '#8a2a2a'], [-34, 31.2, 'hatch', '#e8e4da'], [40, 31.2, 'sedan', '#2a2a2e'], [-58, 25.8, 'suv', '#5a6a4a']]) { const v = VF.build(ty, c); v.group.position.set(x, 0.05, z); v.group.rotation.y = z > 28 ? Math.PI : 0; scene.add(v.group); cars[ty + x] = v; }
  cars.truck = oxFireTruck(scene); cars.truck.position.set(-6, 0.05, 30.6); cars.truck.rotation.y = Math.PI;
  cars.police = VF.build('sedan', '#f2f2f2'); scene.add(cars.police.group); cars.police.group.position.set(-26, 0.05, 30.4); cars.police.group.rotation.y = Math.PI;
  { const bar = new THREE.Group(); const r = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.08, 0.6), new THREE.MeshStandardMaterial({ color: '#e21b1b', emissive: '#ff2020', emissiveIntensity: 2 })); r.position.z = 0.3; bar.add(r); const b = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.08, 0.6), new THREE.MeshStandardMaterial({ color: '#1b3ae2', emissive: '#2040ff', emissiveIntensity: 2 })); b.position.z = -0.3; bar.add(b); bar.position.set(0.2, 1.5, 0); cars.police.body.add(bar); cars.policeBar = [r.material, b.material];
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.18, 1.86), oxStd('#1a3a8a', 0.5)); stripe.position.set(0.2, 0.72, 0); cars.police.body.add(stripe); }
  // ---- people
  const you = new YouCharacter(scene, { seed: 11, look: OX_YOU_LOOK });
  const friend = new YouCharacter(scene, { id: 'Friend', seed: 31, head: 1.14, look: OX_FRIEND_LOOK, iris: [70, 90, 60], jaw: 0.32 });
  const crowd = oxCrowd(scene, oxYardCrowd(), (x, z) => (z > -2.9 && z < 2 && x > -6 && x < 5 ? 0.6 : 0));
  // the tongs in your friend's hand, the lighter/match
  const tongs = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.32, 0.03), oxStd('#c0c4c8', 0.3, 0.9)); tongs.position.set(0, -0.16, 0.03); friend.j.ra.hand.add(tongs);
  const match = new THREE.Mesh(new THREE.BoxGeometry(0.005, 0.06, 0.005), oxStd('#d8c8a0', 0.8)); match.position.set(0, -0.06, 0.03); friend.j.ra.hand.add(match);
  // a glass of lemonade in your hand
  const glassM = new THREE.MeshStandardMaterial({ color: '#f4f0c8', roughness: 0.05, transparent: true, opacity: 0.7 });
  const lem = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.03, 0.12, 12), glassM); lem.position.set(0, -0.07, 0.04); you.j.ra.hand.add(lem);
  const bowl = new THREE.Mesh(new THREE.SphereGeometry(0.16, 14, 8, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), oxStd('#eae6dc', 0.4)); bowl.rotation.x = Math.PI; scene.add(bowl);
  // ---- fire: flame cards (upright, and spherical for the whoomp), smoke, embers; the fire lights
  const F = oxFlames(scene, 4000, { near: [0.05, 0.4] }), FB = oxFlames(scene, 400, { sphere: true, near: [0.05, 0.4] });
  const soft = oxPuffs(scene, 9000, { soft: 1.5, near: [0.3, 3] }), adds = oxPuffs(scene, 5000, { additive: true, soft: 2.0, near: [0.05, 0.3] });
  const lights = [0, 1, 2].map(() => { const L = new THREE.PointLight('#ff8a3a', 0, 30, 2); scene.add(L); return L; });
  const set = { scene, camera: cam, X: {} };
  // ---- per frame
  set.frame = (t, shot, app2) => {
    const h = oxStoryOf(t, shot), mode = shot.mode, u = t - shot.t0, smoke = oxYardSmoke(t), o2 = oxO2(h), heat = oxHeat(o2);
    // the sun and the sky (the smoke browns everything); the sun is pinned per shot (oxSceneH: no racing shadows)
    const sd = oxSunDir(oxSceneH(t, shot)); sun.position.set(sd[0] * 300, sd[1] * 300, sd[2] * 300); sun.target.position.set(0, 0, 0); sun.target.updateMatrixWorld();
    sun.intensity = 3.0 * (1 - 0.6 * smoke); sun.color.set('#fff4e2').lerp(new THREE.Color('#ff9a50'), smoke);
    S.hemi.intensity = 1.0 * (1 - 0.45 * smoke); S.hemi.color.set('#dbe9f8').lerp(new THREE.Color('#b88a60'), smoke);
    sky.material.uniforms.a.value.set('#3a7fd6').lerp(new THREE.Color('#6a4a32'), smoke); sky.material.uniforms.b.value.set('#cfe3f2').lerp(new THREE.Color('#d0884a'), smoke);
    sky.material.uniforms.sd.value.set(sd[0], sd[1], sd[2]); sky.material.uniforms.sc.value.set('#fff0d0').lerp(new THREE.Color('#ff7a2a'), smoke);
    scene.fog.color.set('#c8dbea').lerp(new THREE.Color('#9a6a48'), smoke); scene.fog.density = (mode === 'aerialSyd' ? 0.00035 : 0.0009) + 0.006 * smoke * smoke;
    groundMat.userData.uT.value = t; lawnMat.userData.uT.value = t;
    // the friend's car leaves (hour eight → nine): into the left lane, along the street, west (before the cast: the cameras follow it)
    { const k = MathX.smooth(t, 139.0, 152.0); const x = 4 - 210 * Math.pow(k, 1.6); cars.friend.group.position.set(x, 0.05, 26.0 + 4.4 * MathX.smooth(t, 139, 141.5)); cars.friend.group.rotation.y = Math.PI; for (const w of cars.friend.wheels) w.rotation.z = -x / 0.31; }
    // ---- the cast
    const X = set.X = oxYardCast(t, shot, { you, friend, bbq, props, cam, crowd, tongs, match, lem, bowl, cars });
    crowd.frame(t, null);
    // ---- the bush burning (trees' colours), the shrubs
    bush.frame(t);
    // ---- the hood opens for lunch; the sausages appear
    bbq.hinge.rotation.z = -1.45 * MathX.smooth(t, 64.2, 65.6) * (1 - MathX.smooth(t, 66.8, 67.6)) - 1.4 * MathX.smooth(t, 68.0, 68.8);
    for (const s of bbq.saus) s.visible = t > 73.5;
    bbq.sausM.color.set('#c98a6a').lerp(new THREE.Color('#5a2a18'), MathX.smooth(t, 74, 100));
    // the kookaburra leaves when the bush catches
    kook.visible = t < OX_YT.leaves;
    // police lights
    if (cars.policeBar) { const k = Math.floor(t * 4) % 2; cars.policeBar[0].emissiveIntensity = k ? 3 : 0.2; cars.policeBar[1].emissiveIntensity = k ? 0.2 : 3; }
    cars.police.group.visible = t > 126; cars.truck.visible = t > 111; cars.truck.userData.bar.emissiveIntensity = Math.sin(t * 13) > 0 ? 4 : 0.4;
    // ---- fire
    oxYardFire(t, h, heat, { F, FB, soft, adds, lights, bbq, props, trees, houses, cam, smoke, mode, X, hero });
    // the camera
    const C = OX_YARD_CAM[mode] ? OX_YARD_CAM[mode](u, t, X, shot) : { p: [-3, 1.7, 2], at: [0, 1, -12], fov: 45 };
    oxCam(cam, C.p, C.at, C.fov || 45, C.roll || 0);
    // the shadow box follows what the camera looks at (whole texels)
    oxShadowFollowY(sun, sd, C.at, C.shadowR || 30);
  };
  set.labels = (t, shot) => oxYardLabels(shot.mode, t - shot.t0, t, set.X, { bbq, props, hero, house });
  set.grade = (t, p, shot) => {
    const smoke = oxYardSmoke(t);
    p.warmth = 0.04 + 0.22 * smoke; p.saturation = 1.14 - 0.1 * smoke; p.exposure = 1.0 - 0.08 * smoke;
    // the whoomp: a warm flash
    const fw = Math.exp(-Math.max(0, t - OX_YT.whoomp) / 0.25) * (t > OX_YT.whoomp ? 1 : 0); p.flash = Math.max(p.flash, 0.35 * fw); p.flashColor.setRGB(1, 0.6, 0.25);
    const ft = Math.exp(-Math.max(0, t - OX_YT.torch) / 0.4) * (t > OX_YT.torch ? 1 : 0); p.flash = Math.max(p.flash, 0.22 * ft);
    p.bloom = 0.34 + 0.25 * smoke; p.bloomThreshold = 0.9 - 0.1 * smoke;
    if (shot.mode === 'aerialSyd') { p.saturation += 0.25; p.exposure += 0.04; }
  };
  return set;
};

// move the sun's shadow box to `c` in whole texels (no crawling shadow edges)
function oxShadowFollowY(sun, sd, c, R, size = 2048, far = 500) {
  const d = new THREE.Vector3(sd[0], sd[1], sd[2]).normalize(), up = Math.abs(d.y) > 0.99 ? new THREE.Vector3(0, 0, 1) : new THREE.Vector3(0, 1, 0);
  const rx = new THREE.Vector3().crossVectors(up, d).normalize(), ry = new THREE.Vector3().crossVectors(d, rx).normalize();
  const tex = (2 * R) / size, C = new THREE.Vector3(c[0], c[1], c[2]);
  const a = Math.round(C.dot(rx) / tex) * tex, b = Math.round(C.dot(ry) / tex) * tex, w = C.dot(d);
  const S2 = rx.multiplyScalar(a).add(ry.multiplyScalar(b)).add(d.clone().multiplyScalar(w));
  const cm = sun.shadow.camera;
  if (cm.right !== R || cm.far !== far) { cm.left = -R; cm.right = R; cm.top = R; cm.bottom = -R; cm.near = 1; cm.far = far; cm.updateProjectionMatrix(); }
  sun.target.position.copy(S2); sun.position.copy(S2).addScaledVector(d, far * 0.5); sun.target.updateMatrixWorld(); sun.updateMatrixWorld();
}

// ---- a fire truck: a red cab-over body, a pump locker, ladders on top, light bars
function oxFireTruck(scene) {
  const G = new THREE.Group(); scene.add(G);
  const red = oxStd('#c8201a', 0.45, 0.2), white = oxStd('#f0f0ea', 0.5), dark = oxStd('#1a1a1c', 0.7), glass = new THREE.MeshStandardMaterial({ color: '#2a3540', roughness: 0.1, metalness: 0.4 });
  const b = (w, h, d, m, x, y, z) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; G.add(o); return o; };
  b(7.2, 1.0, 2.4, red, 0, 1.2, 0); b(2.0, 1.9, 2.4, red, 2.7, 2.6, 0); b(0.05, 0.9, 2.1, glass, 3.72, 2.9, 0); b(5.0, 1.8, 2.4, red, -1.0, 2.5, 0);
  b(5.0, 0.12, 2.42, white, -1.0, 1.9, 0); b(2.02, 0.12, 2.42, white, 2.7, 1.9, 0);
  for (const s of [-1, 1]) b(4.6, 0.08, 0.1, oxStd('#c0c4c8', 0.3, 0.9), -1.0, 3.55, s * 0.9);
  for (let k = 0; k < 10; k++) b(0.06, 0.08, 1.9, oxStd('#c0c4c8', 0.3, 0.9), -3.2 + k * 0.48, 3.55, 0);
  const lb = b(0.3, 0.14, 2.0, new THREE.MeshStandardMaterial({ color: '#e21b1b', emissive: '#ff3020', emissiveIntensity: 2.5 }), 2.9, 3.62, 0);
  const wg = new THREE.CylinderGeometry(0.5, 0.5, 0.35, 16); for (const x of [-2.3, 2.4]) for (const z of [-1.1, 1.1]) { const w = new THREE.Mesh(wg, dark); w.rotation.x = Math.PI / 2; w.position.set(x, 0.5, z); G.add(w); }
  // (the details that make it read as a fire engine, not a red box: grille, lamps, bumper, cab windows, the lettering, the lockers)
  b(0.06, 0.7, 1.2, dark, 3.74, 1.45, 0); b(0.3, 0.35, 2.5, dark, 3.75, 0.62, 0);
  const lamp = new THREE.MeshStandardMaterial({ color: '#fffbe8', emissive: '#fff4d0', emissiveIntensity: 1.6 });
  for (const z of [-0.85, 0.85]) { b(0.05, 0.22, 0.34, lamp, 3.75, 1.35, z); b(0.62, 0.75, 0.04, glass, 2.75, 2.95, z * 1.425); b(0.08, 0.3, 0.06, dark, 3.6, 2.9, z * 1.5); }
  for (const s of [-1, 1]) for (let k = 0; k < 4; k++) b(0.05, 1.5, 0.03, oxStd('#c0c4c8', 0.3, 0.9), -3.2 + k * 1.1, 2.5, s * 1.215);
  const sign = oxTex(oxCanvas(512, 96, (g, w, h) => { g.fillStyle = '#c8201a'; g.fillRect(0, 0, w, h); g.fillStyle = '#ffffff'; g.font = 'bold 64px Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('FIRE & RESCUE', w / 2, h / 2 + 4); }));
  for (const s of [-1, 1]) { const pl = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 0.68), new THREE.MeshStandardMaterial({ map: sign, roughness: 0.5 })); pl.position.set(-1.0, 2.75, s * 1.222); pl.rotation.y = s > 0 ? 0 : Math.PI; G.add(pl); }
  G.userData.bar = lb.material;
  return G;
}

// ---- the people at the barbecue: [look, x, z, yaw, script]
function oxYardCrowd() {
  const Y = OX_YT, run = Y.torch + 0.6;
  const g = (look, x, z, yaw, script, o = {}) => Object.assign({ look, x, z, yaw, script }, o);
  return [
    // at the table, sitting
    g('oxA', -2.3, -11.0, 0, [[0, 'sitTalk'], [Y.whoomp + 0.1, 'recoil'], [Y.whoomp + 1.8, 'sitStare', 0.9], [run, 'run']], { path: [[run, -2.3, -11.0], [run + 0.7, -2.3, -12.0], [run + 4, -11, -4], [run + 7, -11, 12]], until: 118, ii: 0 }),
    g('oxC', -1.3, -11.0, 0, [[0, 'sitDrink'], [Y.whoomp + 0.15, 'recoil'], [Y.whoomp + 1.8, 'sitTalk'], [run - 0.3, 'run']], { path: [[run - 0.3, -1.3, -11.0], [run + 0.5, -1.0, -12.1], [run + 4, -10.5, -3], [run + 7, -11, 13]], until: 118, ii: 2 }),
    g('oxE', -2.3, -9.0, Math.PI, [[0, 'sitTalk'], [Y.whoomp + 0.12, 'recoil'], [Y.whoomp + 1.9, 'sitDrink'], [run + 0.2, 'run']], { path: [[run + 0.2, -2.3, -9.0], [run + 4.2, -10.6, -2], [run + 7, -11, 13]], until: 118, ii: 4 }),
    g('oxB', -0.5, -9.0, Math.PI, [[0, 'sitDrink'], [Y.whoomp + 0.1, 'recoil'], [Y.whoomp + 1.8, 'sitTalk'], [run, 'run']], { path: [[run, -0.5, -9.0], [run + 4, -10.2, -2.6], [run + 7, -11, 13]], until: 118, ii: 6 }),
    // standing by the deck, talking
    g('oxD', -3.6, -4.4, 2.6, [[0, 'talk'], [Y.whoomp + 0.08, 'recoil'], [Y.whoomp + 2, 'point'], [Y.whoomp + 4, 'talk'], [run - 0.2, 'run']], { path: [[run - 0.2, -3.6, -4.4], [run + 3, -10.8, -1], [run + 6, -11, 13]], until: 118, ii: 1 }),
    g('oxG', -4.8, -5.4, 0.9, [[0, 'drink'], [Y.whoomp + 0.1, 'gasp'], [Y.whoomp + 2.5, 'laugh'], [Y.whoomp + 5, 'drink'], [run + 0.1, 'run']], { path: [[run + 0.1, -4.8, -5.4], [run + 3, -11, -1.5], [run + 6, -11, 13]], until: 118, ii: 3 }),
    g('oxH', 1.2, -4.6, -2.2, [[0, 'talk'], [Y.whoomp + 0.05, 'recoil'], [Y.whoomp + 2.2, 'laugh'], [Y.whoomp + 5, 'drink'], [run, 'run']], { path: [[run, 1.2, -4.6], [run + 3.5, -10.6, -2], [run + 6.5, -11, 13]], until: 118, ii: 5 }),
    // on the deck
    g('oxJ', -4.0, -1.2, 2.4, [[0, 'drink'], [Y.whoomp + 0.2, 'gasp'], [Y.whoomp + 2, 'drink'], [run, 'film']], { y: 0.6, until: run + 6, ii: 7 }),
    // the kids on the rug (smaller), they pull back from the ember
    g('oxK', -7.1, -15.5, 0.6, [[0, 'rug'], [Y.ember + 0.35, 'rugBack'], [Y.ember + 3.2, 'rug'], [run - 0.4, 'run']], { scale: 0.66, y: 0.05, path: [[run - 0.4, -7.1, -15.5], [run + 3.5, -10.5, -3], [run + 6, -11, 13]], until: 118, ii: 8 }),
    g('oxI', -6.0, -14.8, -2.4, [[0, 'rug'], [Y.ember + 0.3, 'rugBack'], [Y.ember + 3, 'rug'], [run - 0.4, 'run']], { scale: 0.62, y: 0.05, path: [[run - 0.4, -6.0, -14.8], [run + 3.4, -10.3, -3], [run + 6, -11, 13]], until: 118, ii: 9 }),
    // the firefighters (hour seven): out of the truck, through the side gate, a hose at the fence; they back away
    g('oxFire1', -6, 26, Math.PI, [[0, 'idle'], [112.4, 'run'], [115.0, 'hose'], [122.8, 'hose']], { from: 112.4, path: [[112.4, -4, 27], [113.6, -11, 18], [114.6, -10.8, -4], [115.2, 2.6, -14.5], [122.8, 2.6, -14.5], [126, 1.0, -6.5]], yawEnd: Math.PI, ii: 10 }),
    g('oxFire2', -5, 27, Math.PI, [[0, 'idle'], [112.6, 'run'], [115.3, 'hose'], [119.3, 'shield'], [121.0, 'hose'], [122.6, 'hose']], { from: 112.6, path: [[112.6, -3, 28], [113.8, -11.2, 17], [114.9, -11.0, -5], [115.6, 4.4, -15.4], [122.6, 4.4, -15.4], [126, 3.2, -7.2]], yawEnd: Math.PI, ii: 11 }),
    // the street (hour eight): a police officer with a megaphone, neighbours leaving
    g('oxCop', -22, 32.4, -1.2, [[0, 'megaphone']], { from: 126, ii: 12 }),
    g('oxF', -40, 20, 0.6, [[0, 'run']], { from: 126.4, path: [[126.4, -40, 20], [131, -34, 30.2]], until: 134, ii: 13 }),
    g('oxA', 26, 19, -0.3, [[0, 'carry']], { from: 126.4, path: [[126.4, 26, 19], [130, 22, 25.4]], until: 133, ii: 14 }),
    g('oxD', 38, 36.4, 2.5, [[0, 'run']], { from: 126.4, path: [[126.4, 38, 37], [129.5, 40, 32.6]], until: 132, ii: 15 }),
    g('oxE', -46, 37.4, 1.9, [[0, 'lookUp', 0.5]], { from: 126.4, until: 141, ii: 16 }),
    g('oxB', 54, 21, -0.2, [[0, 'hold']], { from: 126.4, path: [[126.4, 54, 21], [131, 47, 27]], until: 134, ii: 17 }),
  ];
}
