/* =====================================================================
   FIRE — this film's hero effect: every flame, fireball, ember and smoke plume, as pure functions of time.
     oxFlames(scene, max, o)   a pool of flame cards (instanced quads), rewritten every frame. Each card is a shader
                               flame: a teardrop of scrolling noise, white-yellow at its core, orange, then red at its
                               ragged edges, flickering at its own seed. o.sphere: cards face the camera fully (a
                               fireball); otherwise they turn about the vertical (a flame stands up).
                               add(x, y, z, w, h, a, heat, seed)   (heat 0 dull red … 1 white-hot; the air's oxygen)
     oxHeat(o2)                how hot and bright a flame burns at an oxygen percentage (0.15 at 21 % … 1 at 100 %)
     oxFire(F, S, E, t, f)     one fire's flames, smoke and embers into the pools F (flames), S (smoke), E (embers):
                               f = { p, r (radius m), h (flame height m), t0, grow, life, heat, seed, smoke, embers, wind }
     oxFireball(F, E, t, b)    a burst: b = { p, t0, r (final radius), heat, seed }
     oxPlume(S, t, pl)         a smoke column for kilometres-away fires: pl = { p, t0, w, h, seed, dark, wind }
     oxFlicker(t, seed)        a fire light's flicker (0.6…1.25)
   Additive flames never take light away; the soft pools clamp alpha to 1 (picture-pitfalls).
   ===================================================================== */

// how hot and bright: the flame's heat parameter from the oxygen percentage (more oxygen: hotter, whiter, faster)
const oxHeat = (o2) => MathX.clamp(0.15 + (o2 - 21) / 79 * 0.85, 0, 1);
// a fire light's flicker
const oxFlicker = (t, seed = 1) => 0.92 + 0.18 * noise1(t * 7.3, seed) + 0.1 * noise1(t * 17.1, seed + 9) + 0.05 * noise1(t * 31, seed + 4);

const OX_GLSL_NOISE = `
  float oxH(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float oxN(vec2 p){ vec2 i = floor(p), f = fract(p); vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(mix(oxH(i), oxH(i + vec2(1.0, 0.0)), u.x), mix(oxH(i + vec2(0.0, 1.0)), oxH(i + vec2(1.0, 1.0)), u.x), u.y); }
  float oxFbm(vec2 p){ float v = 0.0, a = 0.5; for (int k = 0; k < 4; k++){ v += a * oxN(p); p = p * 2.03 + vec2(17.1, 9.3); a *= 0.5; } return v; }
`;

function oxFlames(scene, max = 3000, o = {}) {
  const g = new THREE.InstancedBufferGeometry(), q = new THREE.PlaneGeometry(1, 1);
  q.translate(0, 0.5, 0);                                   // (the card's foot at its origin: a flame stands on its base)
  g.index = q.index; g.setAttribute('position', q.attributes.position); g.setAttribute('uv', q.attributes.uv);
  const P = new Float32Array(max * 3), D = new Float32Array(max * 4);
  const iP = new THREE.InstancedBufferAttribute(P, 3), iD = new THREE.InstancedBufferAttribute(D, 4);
  const iS = new THREE.InstancedBufferAttribute(new Float32Array(max * 2), 2);
  for (const x of [iP, iD, iS]) x.setUsage(THREE.DynamicDrawUsage);
  g.setAttribute('iPos', iP); g.setAttribute('iDat', iD); g.setAttribute('iSize', iS);
  g.instanceCount = 0;
  const S = iS.array;
  const mat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    uniforms: { uT: { value: 0 }, fogCol: { value: new THREE.Color('#000') }, fogDen: { value: 0 }, gain: { value: o.gain ?? 1.0 }, nearA: { value: o.near ? o.near[0] : -1 }, nearB: { value: o.near ? o.near[1] : 0 } },
    vertexShader: `attribute vec3 iPos; attribute vec4 iDat; attribute vec2 iSize; varying vec2 vUv; varying vec4 vDat; varying float vD;
      void main(){
        vUv = uv; vDat = iDat;
        vec3 toCam = cameraPosition - iPos;
        ${o.sphere
          ? `vec4 mv = viewMatrix * vec4(iPos, 1.0); mv.xy += vec2(position.x * iSize.x, (position.y - 0.5) * iSize.y); vD = -mv.z; gl_Position = projectionMatrix * mv;`
          : `vec3 up = vec3(0.0, 1.0, 0.0); vec3 rt = normalize(cross(up, toCam + vec3(1e-4, 0.0, 0.0)));
             vec3 wp = iPos + rt * position.x * iSize.x + up * position.y * iSize.y;
             vec4 mv = viewMatrix * vec4(wp, 1.0); vD = -mv.z; gl_Position = projectionMatrix * mv;`}
      }`,
    fragmentShader: `uniform float uT, fogDen, gain, nearA, nearB; uniform vec3 fogCol; varying vec2 vUv; varying vec4 vDat; varying float vD;
      ${OX_GLSL_NOISE}
      void main(){
        float a0 = vDat.x, heat = vDat.y, seed = vDat.z, spd = vDat.w;
        vec2 p = vUv;
        float t = uT * spd + seed * 17.0;
        ${o.sphere
          ? `vec2 c = (p - 0.5) * 2.0; float r = length(c);
             float n = oxFbm(c * 2.2 + vec2(seed * 3.1, -t * 1.3)), n2 = oxFbm(c * 4.5 + vec2(-seed, -t * 2.1));
             float shape = 1.0 - r + (n - 0.5) * 0.9 + (n2 - 0.5) * 0.35;
             float al = smoothstep(0.0, 0.3, shape);
             float temp = clamp(shape * 1.25 + heat * 0.35 - 0.1, 0.0, 1.0);`
          : `float n = oxFbm(vec2(p.x * 3.0 + seed * 5.3, p.y * 2.2 - t * 1.7)), n2 = oxFbm(vec2(p.x * 7.0 - seed * 2.1, p.y * 5.5 - t * 3.1));
             float x = (p.x - 0.5) * 2.0 + (n - 0.5) * 1.1 * p.y + (n2 - 0.5) * 0.25;
             float w = pow(max(1.0 - p.y, 0.0), 0.62) * smoothstep(-0.05, 0.22, p.y);
             float shape = 1.0 - abs(x) / max(w, 1e-3) + (n2 - 0.5) * 0.55 - p.y * 0.35 + (n - 0.5) * 0.3;
             float al = smoothstep(0.0, 0.32, shape) * smoothstep(1.0, 0.72, p.y + (n - 0.5) * 0.35);
             float temp = clamp(shape * 1.15 - p.y * 0.45 + heat * 0.35, 0.0, 1.0);`}
        vec3 c0 = vec3(0.45, 0.04, 0.01), c1 = vec3(1.0, 0.32, 0.04), c2 = vec3(1.0, 0.72, 0.22), c3 = vec3(1.0, 0.96, 0.82);
        vec3 col = temp < 0.33 ? mix(c0, c1, temp / 0.33) : temp < 0.66 ? mix(c1, c2, (temp - 0.33) / 0.33) : mix(c2, c3, (temp - 0.66) / 0.34);
        col *= 1.0 + heat * 0.6;
        float A = al * a0 * gain * (nearA < 0.0 ? 1.0 : smoothstep(nearA, nearB, vD));
        float f = 1.0 - exp(-fogDen * vD);
        gl_FragColor = vec4(col * A * (1.0 - 0.85 * f), 1.0);
        if (A < 0.002) discard;
      }`,
  });
  const mesh = new THREE.Mesh(g, mat); mesh.frustumCulled = false; mesh.renderOrder = 6; scene.add(mesh);
  let n = 0;
  return {
    mesh, mat,
    begin(t) { n = 0; mat.uniforms.uT.value = t; if (scene.fog) { mat.uniforms.fogCol.value.copy(scene.fog.color); mat.uniforms.fogDen.value = scene.fog.density || 0; } },
    // (x, y, z) the flame's foot; w × h metres; a its strength; heat 0…1; seed any number; spd its flicker rate
    add(x, y, z, w, h, a, heat = 0.3, seed = 0, spd = 1) {
      if (n >= max || !(a > 0.003) || !(w > 0) || !isFinite(x + y + z + w + h)) return;
      P[n * 3] = x; P[n * 3 + 1] = y; P[n * 3 + 2] = z; S[n * 2] = w; S[n * 2 + 1] = h;
      D[n * 4] = Math.min(a, 1.6); D[n * 4 + 1] = heat; D[n * 4 + 2] = seed % 97; D[n * 4 + 3] = spd; n++;
    },
    end() { g.instanceCount = n; for (const x of [iP, iD, iS]) x.needsUpdate = true; },
    count: () => n,
  };
}

// one fire: tongues of flame over a disc of radius r, smoke above it, embers rising. Every number is a function of
// t − f.t0 (and of f.heat: more oxygen, taller and whiter tongues, faster flicker, more embers)
function oxFire(F, S, E, t, f) {
  const u = t - f.t0; if (u < 0 || (f.life && u > f.life + 3)) return;
  const grow = MathX.smooth(u, 0, f.grow ?? 1.2), die = f.life ? 1 - MathX.smooth(u, f.life, f.life + 3) : 1, k = grow * die * (f.a ?? 1);
  if (k <= 0.002) return;
  const heat = f.heat ?? 0.3, seed = f.seed || 1, r = f.r || 0.3, h = (f.h || 0.8) * (0.85 + 0.45 * heat), n = f.n || Math.max(3, Math.round(4 + r * 6));
  const wind = f.wind || [0.25, 0];
  const spd = 0.9 + heat * 0.9;
  if (F) for (let i = 0; i < n; i++) {
    const hh = (j) => hash1(seed * 7919 + i * 131 + j * 17);
    const a = hh(1) * Math.PI * 2, rr = r * Math.sqrt(hh(2)) * (f.line ? 0 : 1);
    let x = f.p[0] + Math.cos(a) * rr, z = f.p[2] + Math.sin(a) * rr;
    if (f.line) { const v = hh(2) - 0.5; x = f.p[0] + f.line[0] * v; z = f.p[2] + f.line[1] * v; }
    const tall = h * (0.55 + 0.7 * hh(3)) * (0.85 + 0.3 * noise1(u * 1.7 + i, seed));
    const wid = Math.max(r * 0.9, tall * 0.42) * (0.7 + 0.5 * hh(4)) * (f.line ? 0.6 : 1);
    F.add(x, f.p[1] - 0.02 * tall, z, wid, tall * k, (0.55 + 0.45 * hh(5)) * k, heat, seed * 3 + i * 1.37, spd * (0.8 + 0.4 * hh(6)));
  }
  // smoke: puffs leaving the top of the flames, rising, growing, leaning with the wind, fading
  if (S && f.smoke !== 0) {
    const ns = f.ns || Math.max(4, Math.round(6 + r * 5)), life = f.smokeLife || 9, dark = f.dark ?? 0.18;
    for (let i = 0; i < ns; i++) {
      const hh = (j) => hash1(seed * 3571 + i * 97 + j * 13);
      const per = life, age = (u + hh(1) * per) % per;
      if (age > u) continue;
      const rise = h * 1.2 + age * (1.2 + 1.4 * hh(2)) * (0.6 + r * 0.4) * (f.smokeRise || 1);
      const x = f.p[0] + (hh(3) - 0.5) * r + wind[0] * age * 1.4 + noise1(age * 0.4 + i, seed) * 0.5 * age * 0.3, z = f.p[2] + (hh(4) - 0.5) * r + wind[1] * age * 1.4;
      const sz = (r * 1.2 + 0.25 + age * (0.35 + r * 0.25)) * (f.smokeSize || 1);
      const al = (f.smoke ?? 0.5) * MathX.smooth(age, 0, 0.8) * (1 - age / per) * k;
      const gr = dark + 0.08 * hh(5);
      S.add(x, f.p[1] + rise, z, sz, al, gr, gr * 0.97, gr * 0.94);
    }
  }
  // embers: sparks drifting up and away (more with more oxygen)
  if (E && f.embers !== 0) {
    const ne = Math.round((f.embers ?? 6) * (0.5 + heat * 1.5)), per = 3.2;
    for (let i = 0; i < ne; i++) {
      const hh = (j) => hash1(seed * 1931 + i * 71 + j * 11);
      const age = (u + hh(1) * per) % per; if (age > u) continue;
      const x = f.p[0] + (hh(2) - 0.5) * r * 1.5 + wind[0] * age * 1.8 + Math.sin(age * 3 + i) * 0.15 * age, z = f.p[2] + (hh(3) - 0.5) * r * 1.5 + wind[1] * age * 1.8 + Math.cos(age * 2.6 + i) * 0.15 * age;
      const y = f.p[1] + h * 0.6 + age * (1.0 + 1.6 * hh(4)) * (0.5 + h * 0.3);
      const tw = 0.6 + 0.4 * Math.sin(age * 19 + i * 3);
      E.add(x, y, z, 0.025 + 0.03 * hh(5) * (f.emberSize || 1), 0.9 * tw * (1 - age / per) * k, 1.0, 0.55 + 0.3 * hh(6), 0.15);
    }
  }
}

// a fireball: flame cards (the sphere pool) bursting out from p and rising, white-hot first, then orange and red,
// with a ring of sparks; b = { p, t0, r, heat, seed, life }
function oxFireball(F, E, t, b) {
  const u = t - b.t0, life = b.life || 2.4; if (u < 0 || u > life) return;
  const seed = b.seed || 1, R = b.r || 2, n = b.n || 26;
  const ex = 1 - Math.exp(-u / 0.12), fade = 1 - MathX.smooth(u, life * 0.35, life);
  for (let i = 0; i < n; i++) {
    const hh = (j) => hash1(seed * 4111 + i * 61 + j * 7);
    const th = hh(1) * Math.PI * 2, ph = Math.acos(2 * hh(2) - 1) * 0.75, rr = R * (0.25 + 0.75 * hh(3)) * ex;
    const x = b.p[0] + Math.sin(ph) * Math.cos(th) * rr, z = b.p[2] + Math.sin(ph) * Math.sin(th) * rr, y = b.p[1] + Math.cos(ph) * rr * 0.7 + u * u * R * 0.35;
    const sz = R * (0.55 + 0.6 * hh(4)) * (0.6 + 0.6 * ex);
    const heat = MathX.lerp(0.62, b.heat ?? 0.5, MathX.smooth(u, 0.0, 0.5));
    // (many cards add up to white: a big ball's cards are each fainter, so it stays orange with a hot core)
    F.add(x, y, z, sz, sz, 1.25 * fade * (0.6 + 0.4 * hh(5)) * Math.min(1, Math.pow(10 / n, 0.75)), heat, seed + i * 2.3, 1.6);
  }
  if (E) for (let i = 0; i < (b.sparks ?? 60); i++) {
    const hh = (j) => hash1(seed * 2713 + i * 37 + j * 5);
    const th = hh(1) * Math.PI * 2, el = hh(2) * 1.2 - 0.2, sp = R * (2 + 4 * hh(3));
    const d = sp * (1 - Math.exp(-u * 2)) / 2, x = b.p[0] + Math.cos(th) * Math.cos(el) * d, z = b.p[2] + Math.sin(th) * Math.cos(el) * d, y = b.p[1] + Math.sin(el) * d - 1.5 * u * u;
    E.add(x, y, z, 0.03 + 0.04 * hh(4), (1 - u / life) * 0.95, 1, 0.7 + 0.3 * hh(5), 0.3);
  }
}

// a far smoke column (a bushfire on a hill kilometres away): dense at its foot, spreading and leaning with height
function oxPlume(S, t, pl, A) {
  const u = t - pl.t0; if (u < 0) return;
  const k = MathX.smooth(u, 0, pl.grow || 6) * (pl.a ?? 1), seed = pl.seed || 1, n = pl.n || 26, H = pl.h || 600, W = pl.w || 80, wind = pl.wind || [1, 0];
  for (let i = 0; i < n; i++) {
    const hh = (j) => hash1(seed * 977 + i * 53 + j * 3);
    const v = i / n, per = pl.per || 40, age = ((u * 0.4 + hh(1) * per) % per) / per;
    const y = pl.p[1] + H * Math.pow(v * 0.6 + age * 0.4, 1.15);
    const lean = Math.pow(y / H, 1.6) * H * 0.55;
    const x = pl.p[0] + wind[0] * lean + (hh(2) - 0.5) * W * (0.4 + v), z = pl.p[2] + wind[1] * lean + (hh(3) - 0.5) * W * (0.4 + v);
    const sz = W * (0.45 + 1.4 * v) * (0.8 + 0.4 * hh(4));
    const gr = (pl.dark ?? 0.22) + 0.15 * v + 0.05 * hh(5);
    S.add(x, y, z, sz, (pl.alpha ?? 0.5) * k * (1 - 0.5 * v), gr * (pl.tint ? pl.tint[0] : 1.02), gr * (pl.tint ? pl.tint[1] : 0.97), gr * (pl.tint ? pl.tint[2] : 0.9));
    // the fire's glow lights the foot of the column from below (the pool A: additive)
    if (A && v < 0.25 && (pl.glow ?? 0) > 0) A.add(x, pl.p[1] + H * 0.02 + v * H * 0.2, z, sz * 0.8, pl.glow * k * (1 - v * 4) * 0.5, 1.0, 0.45, 0.12);
  }
}
