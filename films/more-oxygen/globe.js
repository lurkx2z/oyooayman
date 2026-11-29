/* =====================================================================
   GLOBE — the planet from space (the engine's EarthScene: painted continents, clouds, night lights, atmosphere),
   with this film's fires on it: thousands of fire points over the land, each lit at its own story hour (Australia's
   east first, then the savannas, the boreal forests, the Amazon; deserts late and thin; ice never), glowing on the
   night side and smoking on the day side; lightning flickering over the night side, some strikes starting new fires;
   the space station. The sun is where it really is at each story hour (Sydney is UTC+11 in summer).
   ===================================================================== */

const oxGeo = (lat, lon, r = 1) => EarthScene.dirFromLonLat(lon, lat).multiplyScalar(r);
// the subsolar point at story hours h (mid-December: declination −23.3°)
const oxSubsolar = (h) => { let lon = (13.5 - h) * 15; lon = ((lon + 180) % 360 + 360) % 360 - 180; return [lon, -23.3]; };
function oxInLand(lon, lat) {
  for (const P of EARTH_LAND) { let inside = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [xi, yi] = P[i], [xj, yj] = P[j]; if ((yi > lat) !== (yj > lat) && lon < ((xj - xi) * (lat - yi)) / (yj - yi) + xi) inside = !inside; } if (inside) return true; }
  return false;
}
// when a place on Earth starts burning (story hours): by what grows there
function oxWorldBurnH(lat, lon, r) {
  const box = (a0, a1, o0, o1) => lat > a0 && lat < a1 && lon > o0 && lon < o1;
  if (lat < -60 || (lat > 59 && lon > -75 && lon < -10)) return Infinity;                          // Antarctica, Greenland: ice
  if (box(-39, -26, 140, 154)) return 7 + 6 * r;                                                   // south-east Australia (you)
  if (box(-22, -11, 120, 146)) return 10 + 6 * r;                                                  // northern Australia's savanna
  if (box(-32, -20, 118, 141)) return 30 + 20 * r;                                                 // the deserts: little to burn
  if (box(15, 32, -15, 35) || box(16, 31, 36, 58) || box(38, 46, 92, 115)) return 34 + 30 * r;      // the Sahara, Arabia, the Gobi
  if (box(-20, 14, -15, 42)) return 11 + 7 * r;                                                    // Africa's savannas
  if (box(-16, 6, -76, -44)) return 14 + 8 * r;                                                    // the Amazon
  if (box(8, 30, 68, 90)) return 13 + 6 * r;                                                      // India's forests and farmland
  if (box(48, 72, 60, 150)) return 13 + 9 * r;                                                     // Siberia
  if (box(45, 68, -135, -60)) return 12 + 10 * r;                                                  // Canada
  if (box(35, 60, -12, 45)) return 19 + 10 * r;                                                    // Europe
  return 16 + 14 * r;
}

OX_SETS.globe = (app) => {
  void app;
  const E = new EarthScene(), scene = E.scene;
  const cam = new THREE.PerspectiveCamera(36, 16 / 9, 0.002, 300); scene.add(cam);
  E.earth.rotation.y = 0; E.clouds.rotation.y = 0;
  // ---- the fire points (over land only)
  const pts = [], r = new RNG(123);
  for (let k = 0; k < 90000 && pts.length < 7000; k++) {
    const lat = Math.asin(r.range(-0.87, 0.97)) * 180 / Math.PI, lon = r.range(-180, 180);
    if (!oxInLand(lon, lat)) continue;
    const bh = oxWorldBurnH(lat, lon, r.next()); if (!isFinite(bh)) continue;
    pts.push({ lat, lon, bh, p: oxGeo(lat, lon, 1.0035), s: r.range(0.6, 1.4) });
  }
  const N = pts.length, pos = new Float32Array(N * 3), aB = new Float32Array(N), aS = new Float32Array(N);
  pts.forEach((q, i) => { pos[i * 3] = q.p.x; pos[i * 3 + 1] = q.p.y; pos[i * 3 + 2] = q.p.z; aB[i] = q.bh; aS[i] = q.s; });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('aB', new THREE.BufferAttribute(aB, 1)); g.setAttribute('aS', new THREE.BufferAttribute(aS, 1));
  const U = { uH: { value: 0 }, uSun: E.uniforms.uSun, uPx: { value: 1 }, uK: { value: 1 }, uT: { value: 0 } };
  const vs = (smoke) => `attribute float aB; attribute float aS; uniform float uH, uPx, uK, uT; uniform vec3 uSun; varying float vA; varying float vN;
    void main(){ vec3 n = normalize(position); vec4 mv = modelViewMatrix * vec4(position, 1.0); float u = uH - aB;
      float on = smoothstep(0.0, 0.6, u) * (1.0 - 0.75 * smoothstep(8.0, 30.0, u));
      vec3 v = normalize(cameraPosition - (modelMatrix * vec4(position, 1.0)).xyz); float face = smoothstep(0.0, 0.2, dot(n, v));
      vN = smoothstep(0.1, -0.15, dot(n, uSun));
      vA = on * face * uK * (${smoke ? '1.0 - vN' : '0.6 + 0.4 * vN'}) * (0.75 + 0.25 * sin(uT * 7.0 + aB * 31.0));
      gl_PointSize = uPx * aS * ${smoke ? '9.0' : '(4.0 + 3.6 * vN)'} * (3.0 / max(0.3, -mv.z)); gl_Position = projectionMatrix * mv; }`;
  const fire = new THREE.Points(g, new THREE.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, vertexShader: vs(false),
    fragmentShader: `varying float vA; varying float vN; void main(){ vec2 c = gl_PointCoord - 0.5; float r = dot(c, c) * 4.0; if (r > 1.0) discard; float a = vA * pow(1.0 - r, 1.6); gl_FragColor = vec4(vec3(1.0, 0.45 + 0.25 * (1.0 - r), 0.1) * a * 1.4, 1.0); }` }));
  const smoke = new THREE.Points(g, new THREE.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, vertexShader: vs(true),
    fragmentShader: `varying float vA; void main(){ vec2 c = gl_PointCoord - 0.5; float r = dot(c, c) * 4.0; if (r > 1.0) discard; gl_FragColor = vec4(0.36, 0.3, 0.26, vA * 0.28 * (1.0 - r)); }` }));
  smoke.renderOrder = 3; fire.renderOrder = 4; scene.add(smoke); scene.add(fire);
  // ---- lightning: flashes over the land on the night side (a pool rebuilt per frame)
  const LN = 200, lpos = new Float32Array(LN * 3), la = new Float32Array(LN);
  const lg = new THREE.BufferGeometry(); lg.setAttribute('position', new THREE.BufferAttribute(lpos, 3)); lg.setAttribute('aA', new THREE.BufferAttribute(la, 1));
  const LU = { uPx: { value: 1 } };
  const bolts = new THREE.Points(lg, new THREE.ShaderMaterial({ uniforms: LU, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: `attribute float aA; uniform float uPx; varying float vA; void main(){ vA = aA; vec4 mv = modelViewMatrix * vec4(position, 1.0); gl_PointSize = uPx * 26.0 * (3.0 / max(0.3, -mv.z)); gl_Position = projectionMatrix * mv; }`,
    fragmentShader: `varying float vA; void main(){ vec2 c = gl_PointCoord - 0.5; float r = dot(c, c) * 4.0; if (r > 1.0) discard; gl_FragColor = vec4(vec3(0.75, 0.85, 1.0) * vA * pow(1.0 - r, 3.0) * 2.0, 1.0); }` }));
  bolts.renderOrder = 5; scene.add(bolts);
  const land = pts.map((q) => q.p);
  // ---- the space station (a truss, four solar wings, modules), in a low orbit
  const iss = new THREE.Group(); scene.add(iss);
  { const s = 0.0016, panel = new THREE.MeshStandardMaterial({ color: '#2a3a6a', roughness: 0.3, metalness: 0.6, emissive: '#101830' }), white = oxStd('#e8e8e4', 0.5, 0.3);
    const truss = new THREE.Mesh(new THREE.BoxGeometry(10 * s, 0.4 * s, 0.4 * s), white); iss.add(truss);
    for (const x of [-4.2, -3.2, 3.2, 4.2]) for (const z of [-1, 1]) { const p = new THREE.Mesh(new THREE.BoxGeometry(0.8 * s, 0.02 * s, 3.4 * s), panel); p.position.set(x * s, 0, z * 1.9 * s); iss.add(p); }
    for (const [x, l] of [[0, 3.0], [0.9, 1.6], [-0.9, 1.4]]) { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.22 * s, 0.22 * s, l * s, 10), white); m.rotation.x = Math.PI / 2; m.position.set(x * s, 0, 0); iss.add(m); } }
  // ---- the cameras
  const L = (lat, lon, D) => ({ lat, lon, D });
  const lerpV = (a, b, k) => { const kk = MathX.clamp(k, 0, 1); let dl = b.lon - a.lon; if (dl > 180) dl -= 360; if (dl < -180) dl += 360; return { lat: MathX.lerp(a.lat, b.lat, kk), lon: a.lon + dl * kk, D: MathX.lerp(a.D, b.D, kk) }; };
  const view = (v, at = null, fov = 36) => ({ p: oxGeo(v.lat, v.lon, v.D), at: at || new THREE.Vector3(0, 0, 0), fov });
  const C = {
    australia: (u) => view(lerpV(L(-30, 136, 2.6), L(-31, 140, 2.4), u / 8), oxGeo(-28, 140, 0.3)),
    approach: (u) => view(lerpV(L(-10, 150, 5.2), L(-12, 140, 3.4), u / 3)),
    glow: (u) => view(lerpV(L(-12, 140, 3.4), L(-8, 128, 3.1), u / 5)),
    lightning: (u) => view(lerpV(L(-8, 126, 2.4), L(-4, 115, 2.2), u / 8), oxGeo(-6, 118, 0.4)),
    amazon: (u) => view(lerpV(L(-6, -62, 2.2), L(-5, -64, 2.1), u / 1.2), oxGeo(-6, -62, 0.4)),
    africa: (u) => view(lerpV(L(6, 24, 2.2), L(5, 21, 2.1), u / 1.2), oxGeo(6, 22, 0.4)),
    india: (u) => view(lerpV(L(22, 81, 2.3), L(21, 77, 2.2), u / 4), oxGeo(22, 79, 0.4)),
    nightTurn: (u) => view(lerpV(L(30, 60, 3.4), L(25, 40, 3.4), u / 4)),
    day55: (u) => view(lerpV(L(-20, 120, 3.4), L(-20, 110, 3.3), u / 3)),
    continents: (u) => view(lerpV(L(-5, 60, 3.6), L(10, 10, 3.6), u / 6.2)),
    continents2: (u) => view(lerpV(L(-40, -40, 3.6), L(-62, -70, 3.5), u / 6)),
    iss: (u) => { const ip = iss.position, r = ip.clone().normalize(), s = new THREE.Vector3().crossVectors(r, new THREE.Vector3(0, 1, 0)).normalize(), f = new THREE.Vector3().crossVectors(s, r);
      return { p: ip.clone().addScaledVector(r, 0.005).addScaledVector(s, 0.017 - 0.0015 * u).addScaledVector(f, 0.006), at: ip.clone().addScaledVector(r, -0.004), fov: 40, near: 0.0005 }; },
  };
  const set = { scene, camera: cam, X: {} };
  set.frame = (t, shot) => {
    const h = oxSceneH(t, shot), u = t - shot.t0, mode = shot.mode;
    const [slon, slat] = oxSubsolar(h); E.uniforms.uSun.value.copy(oxGeo(slat, slon)); E.uniforms.uLights.value = 1 - MathX.smooth(h, 20, 60) * 0.85;
    E.clouds.material.uniforms.uOff.value = h * 0.002;
    U.uH.value = h; U.uT.value = t; U.uPx.value = (app.renderH || 1080) / 1080; LU.uPx.value = U.uPx.value;
    U.uK.value = mode === 'australia' ? 1.4 : 1;
    // lightning: about ten ground strikes a second, more drawn where it's night (a pool of flashes, each 0.12 s)
    for (let i = 0; i < LN; i++) { const slot = Math.floor(t * 9 + i * 0.37), ph = t * 9 + i * 0.37 - slot, q = land[Math.floor(hash1(slot * 131 + i * 7) * land.length)];
      lpos[i * 3] = q.x * 1.006; lpos[i * 3 + 1] = q.y * 1.006; lpos[i * 3 + 2] = q.z * 1.006;
      const night = q.dot(E.uniforms.uSun.value) < -0.05 ? 1 : 0.15; la[i] = (mode === 'lightning' || mode === 'glow' || mode === 'nightTurn' ? 1 : 0.3) * night * Math.max(0, 1 - ph * 8) * (hash1(slot * 17 + i) < 0.5 ? 1 : 0); }
    lg.attributes.position.needsUpdate = true; lg.attributes.aA.needsUpdate = true;
    // the space station: 400 km up, going round every 92 minutes
    { const a = h * 2 * Math.PI * 60 / 92, R = 1 + 400 / 6371, inc = 51.6 * Math.PI / 180; iss.position.set(Math.cos(a) * R, Math.sin(a) * Math.sin(inc) * R, Math.sin(a) * Math.cos(inc) * R); iss.lookAt(0, 0, 0); iss.visible = mode === 'iss'; }
    const cp = (C[mode] || C.glow)(u, h);
    const dr = oxDrift(t, mode === 'iss' ? 0.0003 : 0.004, 0.3, shot.id.length);
    cam.position.copy(cp.p).add(new THREE.Vector3(dr[0], dr[1], dr[2])); cam.up.set(0, 1, 0); cam.lookAt(cp.at);
    cam.fov = cp.fov; cam.near = cp.near || 0.002; cam.updateProjectionMatrix(); cam.updateMatrixWorld(true);
  };
  const NAMES = {
    australia: [['AUSTRALIA', null, -25, 134], ['YOU', 'SYDNEY', -33.9, 151.2, 1]],
    glow: [['AUSTRALIA', null, -25, 134], ['INDONESIA', null, -2, 114]],
    amazon: [['THE AMAZON', 'RAINFOREST', -5, -62]], africa: [['AFRICA', 'SAVANNA AND FOREST', 6, 22]], india: [['INDIA', 'FORESTS AND FARMS', 22, 79]],
    day55: [['AUSTRALIA', null, -25, 134], ['YOU', 'OFF SYDNEY', -33.9, 151.6, 1]],
    continents: [['AFRICA', null, 5, 22], ['EUROPE', null, 50, 15], ['ASIA', null, 40, 70]], continents2: [['SOUTH AMERICA', null, -15, -58], ['ANTARCTICA', 'ICE DOESN’T BURN', -78, -60]],
    iss: [],
  };
  set.labels = (t, shot) => {
    const u = t - shot.t0, a = MathX.smooth(u, 0.35, 0.8), out = [], mode = shot.mode;
    const face = (p) => p.clone().normalize().dot(cam.position.clone().sub(p).normalize()) > 0.3;
    for (const [text, sub, lat, lon, you] of NAMES[mode] || []) { const p = oxGeo(lat, lon, 1.02); if (face(p)) out.push({ p, text, sub, a, you: !!you, quake: !you }); }
    if (mode === 'iss') out.push({ p: iss.position.clone(), text: 'THE SPACE STATION', sub: 'SEALED: NORMAL AIR INSIDE', a, side: 'l' });
    return out;
  };
  set.grade = (t, p, shot) => { p.exposure = 1.04; p.saturation = 1.08; p.contrast = 1.06; p.warmth = 0; p.vignette = 0.42; p.bloom = 0.6; p.bloomThreshold = 0.62; p.grain = 0.014; void shot; };
  return set;
};
