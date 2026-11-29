/* =====================================================================
   FILM — "What If You Breathed 1% More Oxygen Every Hour?"
     build(app)    every set (each its own THREE.Scene + camera), the HUD, the soundtrack
     update(app,t) the shot's set and camera (shots.js), the HUD (hud.js)
     view(app,t)   [the shot's scene, its camera]
     grade(t,p)    per set; the cuts (a 1-frame dip), the flash of a fireball
   Sets register themselves in OX_SETS: name → (app) => { scene, camera, frame(t, shot, app), grade?(t, p, shot), labels?(t, shot) }.
     yard     the backyard in Sydney's north (the barbecue, the gum trees, the bush behind the fence), the street
              (yard.js)
     sydney   the harbour and the coast: the wharf, the Harbour Bridge, the Opera House, the Heads, Bondi, the sea;
              your ferry and everyone on it (sydney.js, ferry.js)
     globe    the planet from space: the fires on its night side, the lightning, the space station (globe.js)
     world    postcards: 300 million years ago, Apollo 1's launch pad, the top of Everest, a submarine (world.js)
   A shot can pin story time (shot.h: the story hour at its first frame) so the cold open, a flash-forward, shows the
   moment just after the film's end. (The 16:9 resize is the long-form films' own.)
   ===================================================================== */

const OX_SETS = {};

// 16:9: the shared SceneManager sizes the stage 9:16, so this film installs its own resize(); --u is one design
// pixel of a 1920-wide frame
function oxResize() {
  let sw, sh;
  if (CONFIG.captureMode) { sw = CONFIG.captureWidth; sh = CONFIG.captureHeight; }
  else { const W = window.innerWidth, H = window.innerHeight - (this.recording ? 0 : 118); sw = Math.min(W, H * 16 / 9); sh = sw * 9 / 16; }
  this.stage.style.width = sw + 'px'; this.stage.style.height = sh + 'px';
  document.documentElement.style.setProperty('--u', (sw / 1920) + 'px');
  let rw, rh;
  const res = CONFIG.render.resolution;
  if (CONFIG.captureMode) { rw = sw; rh = sh; }
  else if (res === 'auto') { const dpr = Math.min(window.devicePixelRatio || 1, 2); rw = Math.min(1920, Math.round(sw * dpr)); rh = Math.round(rw * 9 / 16); }
  else { const f = parseFloat(res) || 1; rw = Math.round(1920 * f); rh = Math.round(1080 * f); }
  this.renderer.setPixelRatio(1); this.renderer.setSize(rw, rh, false);
  this.canvas.style.width = '100%'; this.canvas.style.height = '100%';
  this.post.setSize(rw, rh);
  this.camera.aspect = rw / rh; this.camera.updateProjectionMatrix();
  this.renderH = rh;
  for (const s of Object.values(this.sets || {})) { s.camera.aspect = rw / rh; s.camera.updateProjectionMatrix(); }
}

// story hours in a shot: the film's clock, or the shot's own pinned story time (the cold open)
function oxStoryOf(t, shot) { return shot && shot.h !== undefined ? shot.h + (t - shot.t0) / 60 : oxH(t); }

const FILM = {
  build(app) {
    FILM._app = app;
    app.resize = oxResize.bind(app);
    app.renderer.shadowMap.type = THREE.PCFShadowMap;
    app.sets = {};
    for (const [name, f] of Object.entries(OX_SETS)) app.sets[name] = f(app);
    app.hud = new StoryHUD(document.getElementById('hud'), app.tl);
    app.oxHud = new OxHud(document.getElementById('hud'));
    app.audio = new OxAudio(app.tl, app);
  },

  update(app, t) {
    const shot = oxShotAt(t);
    FILM._shot = shot;
    const set = app.sets[shot.set];
    set.frame(t, shot, app);
    FILM._set = set;
    app.oxHud.update(t, shot, set, app);
  },

  view(app, t) {
    const set = FILM._set || app.sets.yard;
    if (set.prerender) set.prerender(app);
    return set.view ? set.view() : [set.scene, set.camera];
  },

  grade(t, p) {
    const shot = FILM._shot || OX_SHOTS[0];
    if (!FILM._cuts) FILM._cuts = oxCutTimes();
    p.flash = 0; p.fade = 0; p.chroma = 0; p.edgeBlur = 0; p.ao = 0; p.smear.set(0, 0);
    p.exposure = 1.0; p.saturation = 1.16; p.contrast = 1.08; p.warmth = 0.0; p.blackLift = 0.004;
    p.vignette = 0.36; p.soft = 0.04; p.bloom = 0.34; p.bloomThreshold = 0.9; p.grain = 0.018;
    p.tunnel = 1.4; p.tunnelSoft = 0.5; p.tunnelDark = 0; p.keepWarm = 0; p.uneven = 0;
    p.flashColor.setRGB(1, 0.8, 0.5);
    const set = FILM._set;
    if (set && set.grade) set.grade(t, p, shot);
    // every cut: a 1-frame dip (bright cuts stay bright: the new recipe cuts hard)
    for (const c of FILM._cuts) if (Math.abs(t - c) < 0.04) p.fade = Math.max(p.fade, 0.12 * (1 - Math.abs(t - c) / 0.04));
    // the end: black after the question (the honest note)
    if (shot.mode === 'endCard') p.fade = Math.max(p.fade, 1);
  },

  debug(app, t) { const s = FILM._shot, h = oxStoryOf(t, s); return `shot ${s ? s.id : '-'} · ${s ? s.set + '/' + s.mode : '-'} · hour ${h.toFixed(3)} · O₂ ${oxO2(h).toFixed(1)} % · ${oxClock(h)}`; },
};
