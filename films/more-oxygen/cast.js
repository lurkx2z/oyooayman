/* =====================================================================
   CAST — the people of the oxygen film:
     you          the channel's reusable YouCharacter (js/world/youCharacter.js), in summer clothes
     your friend  a second YouCharacter (his own face, a cap): he runs the barbecue, loses his eyebrows, drives
     the guests   friends at the barbecue (Person rigs), the kids on the picnic rug
     the street   neighbours, two firefighters in yellow, a police officer
     the ferry    a deck full of people (sydney.js, ferry.js)
   oxCrowd(scene, spec) → { people, frame(t, cam) }   spec: [{ look, x, z, y?, yaw, script: [[t, pose, arg], …],
   path?: [[t, x, z], …] (moves between keys; faces where it goes), range? }]
   Every pose is a pure function of the film seconds since it began.
   ===================================================================== */

// you: the channel's look, in summer (the orange shirt, short sleeves, no jacket or backpack)
const OX_YOU_LOOK = { shirt: '#ff6a1f', sleeves: 'short', jacket: false, collar: false, inner: null, backpack: null, pants: '#2f4f8f' };
const OX_FRIEND_LOOK = { skin: 1, shirt: '#2a7fc9', sleeves: 'short', jacket: false, collar: false, inner: null, backpack: null, pants: '#b9a57e', shoes: '#3a3026', sole: '#2a2018', hair: '#6a4a2c', hat: { type: 'cap', color: '#24384e' } };

Object.assign(LOOKS, {
  oxA: { skin: 0, build: 'avg', shirt: '#e0565a', sleeves: 'short', pants: '#2a2c33', shoes: '#efefe9', sole: '#ddd', hair: '#5a3a22' },
  oxB: { skin: 3, build: 'broad', shirt: '#f0ece0', sleeves: 'short', pants: '#45403a', shoes: '#2a1f18', sole: '#1a1612', hair: '#141010', hat: { type: 'cap', color: '#c8352a' } },
  oxC: { skin: 5, build: 'slim', shirt: '#e8b33a', sleeves: 'short', pants: '#22262c', shoes: '#efefe9', sole: '#fff', hair: '#c49a60', hairStyle: 'long' },
  oxD: { skin: 1, build: 'avg', shirt: '#6a8a3c', sleeves: 'short', pants: '#30343c', shoes: '#4a3424', sole: '#2a1e14', hair: '#2a1a12' },
  oxE: { skin: 4, build: 'slim', shirt: '#d8484a', sleeves: 'short', pants: '#1f1f24', shoes: '#111', sole: '#eee', hair: '#0e0b09', hairStyle: 'bun' },
  oxF: { skin: 2, build: 'broad', shirt: '#4a4f58', sleeves: 'short', pants: '#3a3f46', shoes: '#222', sole: '#111', hair: '#3a2a1e' },
  oxG: { skin: 0, build: 'slim', shirt: '#4ab0b8', sleeves: 'short', pants: '#5a5248', shoes: '#ddd', sole: '#fff', hair: '#9c7a4a', hairStyle: 'pony' },
  oxH: { skin: 3, build: 'avg', shirt: '#7a3a6a', sleeves: 'short', pants: '#2a2f38', shoes: '#111', sole: '#2a2a2a', hair: '#1a1410' },
  oxI: { skin: 1, build: 'slim', shirt: '#f4f2ec', sleeves: 'short', pants: '#3a5a8a', shoes: '#c8352a', sole: '#fff', hair: '#e0c080', hairStyle: 'pony' },
  oxJ: { skin: 5, build: 'avg', shirt: '#1f6a5a', sleeves: 'short', pants: '#2b2b30', shoes: '#3a3a3a', sole: '#222', hair: '#0e0b09' },
  oxK: { skin: 2, build: 'avg', shirt: '#f2d04a', sleeves: 'short', pants: '#4a6a9a', shoes: '#eee', sole: '#fff', hair: '#2a1a12', hairStyle: 'pony' },
  // firefighters in yellow (protective clothing, a helmet), a police officer
  oxFire1: { skin: 0, build: 'broad', shirt: '#e2a81e', sleeves: 'long', pants: '#d99d1a', shoes: '#1a1a1a', sole: '#111', hair: '#3a2a1e', jacket: true, collar: true, hat: { type: 'hard', color: '#f2efe6' }, gloves: '#6a5a3a', vest: '#e2a81e' },
  oxFire2: { skin: 2, build: 'avg', shirt: '#e2a81e', sleeves: 'long', pants: '#d99d1a', shoes: '#1a1a1a', sole: '#111', hair: '#1a120c', jacket: true, collar: true, hat: { type: 'hard', color: '#e8c21e' }, gloves: '#6a5a3a' },
  oxCop: { skin: 1, build: 'avg', shirt: '#9fb6d2', sleeves: 'short', pants: '#1d2a40', shoes: '#111', sole: '#111', hair: '#2a1a12', hat: { type: 'cap', color: '#1d2a40' } },
  // the ferry's crew (white shirts, navy)
  oxCrew: { skin: 3, build: 'avg', shirt: '#f2f2ee', sleeves: 'short', pants: '#1d2638', shoes: '#111', sole: '#111', hair: '#111', hat: { type: 'cap', color: '#1d2638' } },
});
const OX_LOOKS = ['oxA', 'oxB', 'oxC', 'oxD', 'oxE', 'oxF', 'oxG', 'oxH', 'oxI', 'oxJ', 'oxK', 'casual4', 'casual7'];

let OX_PHONE_G = null, OX_PHONE_M = null;
function oxPerson(look, parent, id, o = {}) {
  const P = new Person({ id: 'ox' + look + id, look }, null);
  YouCharacter._noZ(P);
  if (o.scale) P.j.body.scale.setScalar(o.scale);
  parent.add(P.root);
  const ph = new THREE.Mesh(OX_PHONE_G || (OX_PHONE_G = new THREE.BoxGeometry(0.072, 0.15, 0.009)), OX_PHONE_M || (OX_PHONE_M = new THREE.MeshStandardMaterial({ color: '#16181b', roughness: 0.3, metalness: 0.3, emissive: '#cfe6ff', emissiveIntensity: 0.35 })));
  ph.position.set(0, -0.075, 0.04); ph.rotation.x = -0.3; ph.visible = false; P.j.ra.hand.add(ph); P._phone = ph;
  return P;
}

// poses (u: seconds since the pose began, i: who, a: its argument)
const OX_P = {
  idle: (u, i) => { const p = basePose(); p.spine += Math.sin(u * 1.5 + i) * 0.012; p.headYaw = 0.25 * noise1(u * 0.3, i + 2); return p; },
  talk: (u, i) => { const p = OX_P.idle(u, i); p.rSh = [0.5 + 0.2 * Math.sin(u * 2.3 + i), 0.2]; p.rEl = 1.2 + 0.3 * Math.sin(u * 3.1); p.headYaw = 0.3 * Math.sin(u * 0.7 + i); return p; },
  drink: (u, i) => { const p = OX_P.idle(u, i); const k = 0.5 + 0.5 * Math.sin(u * 0.9 + i); p.rSh = [0.6 + 0.5 * k, 0.15]; p.rEl = 1.5 + 0.5 * k; p.neck = -0.12 * k; return p; },
  laugh: (u, i) => { const p = OX_P.idle(u, i); p.spine = 0.08 + 0.06 * Math.abs(Math.sin(u * 7 + i)); p.neck = -0.15; p.lSh = [0.3, 0.2]; p.rSh = [0.4, 0.25]; p.lEl = 0.8; p.rEl = 1.0; return p; },
  phone: (u, i) => { const p = OX_P.idle(u, i); p.rSh = [0.95, 0.18]; p.rEl = 1.5; p.neck = 0.45; p.headYaw = 0; return p; },
  film: (u, i) => { const p = basePose(); p.rSh = [1.45, 0.05]; p.rEl = 0.55; p.lSh = [1.3, -0.05]; p.lEl = 0.7; p.neck = -0.05; p.headYaw = 0.05 * Math.sin(u + i); return p; },
  stare: (u, i, a) => { const p = OX_P.idle(u, i); p.headYaw = a || 0; p.neck = -0.1; p.spine = -0.04; p.lSh = [0.15, 0.2]; p.rSh = [0.15, 0.2]; return p; },
  point: (u, i) => { const p = OX_P.idle(u, i); p.rSh = [1.55, 0.25]; p.rEl = 0.08; p.neck = -0.15; return p; },
  lookUp: (u, i, a) => { const p = OX_P.idle(u, i); p.headYaw = a || 0; p.neck = -0.85; p.spine = -0.16; p.lSh = [0.12, 0.2]; p.rSh = [0.12, 0.2]; return p; },
  wave: (u, i) => { const p = basePose(); p.rSh = [2.6, 0.35 + 0.35 * Math.sin(u * 9)]; p.rEl = 0.5 + 0.3 * Math.sin(u * 9); p.lSh = [0.3, 0.2]; p.neck = -0.05; p.spine = 0.05; return p; },
  beckon: (u, i) => { const p = basePose(); const k = Math.sin(u * 7.5); p.rSh = [1.5 + 0.5 * k, 0.15]; p.rEl = 0.6 + 0.9 * Math.max(0, k); p.lSh = [0.8, 0.3]; p.lEl = 0.4; p.spine = 0.12; p.neck = -0.1; return p; },
  // recoiling from a flash of fire: thrown back, arms up across the face, a step back (u from the flash)
  recoil: (u, i) => { const p = basePose(); const k = MathX.smooth(u, 0, 0.18), r = 1 - 0.35 * MathX.smooth(u, 0.8, 2.2);
    p.spine = -0.28 * k * r; p.neck = 0.25 * k; p.headYaw = 0.35 * k * (i % 2 ? 1 : -1); p.lSh = [1.9 * k * r + 0.1, 0.45]; p.rSh = [1.6 * k * r + 0.1, 0.35]; p.lEl = 1.9 * k; p.rEl = 1.7 * k;
    p.lHip = [0.25 * k, 0.05]; p.rHip = [-0.35 * k, 0.05]; p.lKnee = 0.35 * k; p.rKnee = 0.2 * k; p.hipY = 0.93 - 0.06 * k; return p; },
  // shielding the face from heat (held)
  shield: (u, i) => { const p = basePose(); p.spine = -0.08; p.neck = 0.2; p.headYaw = 0.4 * (i % 2 ? 1 : -1); p.lSh = [1.7, 0.35]; p.rSh = [1.4, 0.3]; p.lEl = 1.8; p.rEl = 1.6; p.lKnee = 0.15; p.rKnee = 0.15; p.hipY = 0.91; return p; },
  // a gasp: hands to the mouth
  gasp: (u, i) => { const p = basePose(); const k = MathX.smooth(u, 0, 0.25); p.lSh = [1.25 * k, -0.05]; p.rSh = [1.25 * k, -0.05]; p.lEl = 2.2 * k; p.rEl = 2.2 * k; p.spine = -0.08 * k; p.neck = -0.12 * k; return p; },
  // coughing: doubled over a little, a hand to the mouth, the body jerking
  cough: (u, i) => { const p = basePose(); const c = Math.max(0, Math.sin(u * 9 + i)) ** 4 * (0.6 + 0.4 * noise1(u * 1.3, i)); p.spine = 0.25 + 0.2 * c; p.neck = 0.15 + 0.15 * c; p.rSh = [1.2, 0.0]; p.rEl = 2.1; p.lSh = [0.4, 0.3]; p.lEl = 0.6; return p; },
  stamp: (u, i) => { const p = basePose(); const k = Math.max(0, Math.sin(u * 8)); p.rHip = [0.7 * k, 0.05]; p.rKnee = 1.1 * k; p.spine = 0.25; p.neck = 0.5; p.lSh = [0.4, 0.4]; p.rSh = [0.3, 0.4]; p.hipY = 0.93 + 0.02 * k; return p; },
  // firefighters: a hose held at the hip, both hands, braced; hoseBack: walking backwards with it
  hose: (u, i) => { const p = basePose(); p.spine = 0.18; p.lSh = [1.1, -0.1]; p.rSh = [0.9, 0.05]; p.lEl = 0.6; p.rEl = 1.2; p.lHip = [0.35, 0.08]; p.rHip = [-0.2, 0.08]; p.lKnee = 0.4; p.rKnee = 0.25; p.hipY = 0.88; p.headYaw = 0.1 * noise1(u * 0.6, i); return p; },
  megaphone: (u, i) => { const p = basePose(); p.rSh = [1.45, -0.15]; p.rEl = 1.75; p.lSh = [0.5 + 0.3 * Math.sin(u * 2.5), 0.4]; p.lEl = 0.4; p.neck = -0.05; p.headYaw = 0.5 * Math.sin(u * 0.6 + i); return p; },
  // carrying a child / a box in front, walking fast
  carry: (u, i) => { const ph = u * 6.4 + i * 1.7, s = Math.sin(ph), co = Math.cos(ph), p = basePose();
    p.lHip = [0.5 * s, 0.03]; p.rHip = [-0.5 * s, 0.03]; p.lKnee = 0.1 + 0.8 * Math.max(0, co) ** 1.5; p.rKnee = 0.1 + 0.8 * Math.max(0, -co) ** 1.5;
    p.lSh = [0.9, 0.1]; p.rSh = [0.9, 0.1]; p.lEl = 1.4; p.rEl = 1.4; p.spine = 0.1; p.hipY = 0.92 - 0.03 * s * s; return p; },
  run: (u, i) => { const ph = u * 9 + i * 2, s = Math.sin(ph), co = Math.cos(ph), p = basePose();
    p.lHip = [0.6 * s, 0.03]; p.rHip = [-0.6 * s, 0.03]; p.lKnee = 0.25 + Math.max(0, co) ** 1.3; p.rKnee = 0.25 + Math.max(0, -co) ** 1.3;
    p.lSh = [-0.6 * s, 0.1]; p.rSh = [0.6 * s, 0.1]; p.lEl = 1.3; p.rEl = 1.3; p.spine = 0.18; p.hipY = 0.9 + 0.03 * Math.abs(co); p.spineRoll = 0.08 * noise1(u * 3, i); return p; },
  walk: (u, i) => { const ph = u * 5.6 + i * 1.7, s = Math.sin(ph), co = Math.cos(ph), p = basePose();
    p.lHip = [0.42 * s, 0.03]; p.rHip = [-0.42 * s, 0.03]; p.lKnee = 0.08 + 0.65 * Math.max(0, co) ** 1.5; p.rKnee = 0.08 + 0.65 * Math.max(0, -co) ** 1.5;
    p.lFoot = -0.2 * Math.max(0, co); p.rFoot = -0.2 * Math.max(0, -co); p.lSh = [-0.34 * s, 0.07]; p.rSh = [0.34 * s, 0.07]; p.lEl = 0.3; p.rEl = 0.3; p.hipY = 0.93 - 0.032 * s * s; p.spine = 0.05; return p; },
  sit: (u, i) => { const p = basePose(); p.hipY = 0.5; p.lHip = [1.45, 0.08]; p.rHip = [1.45, 0.08]; p.lKnee = 1.5; p.rKnee = 1.5; p.lFoot = 0.05; p.rFoot = 0.05; p.spine = 0.05; p.lSh = [0.42, 0.2]; p.rSh = [0.42, 0.2]; p.lEl = 0.5; p.rEl = 0.5; p.headYaw = 0.2 * noise1(u * 0.3, i); return p; },
  sitTalk: (u, i) => { const p = OX_P.sit(u, i); p.rSh = [0.7 + 0.15 * Math.sin(u * 2.1 + i), 0.15]; p.rEl = 1.3 + 0.3 * Math.sin(u * 2.9); p.headYaw = 0.35 * Math.sin(u * 0.6 + i); return p; },
  sitDrink: (u, i) => { const p = OX_P.sit(u, i); const k = 0.5 + 0.5 * Math.sin(u * 0.8 + i); p.rSh = [0.7 + 0.5 * k, 0.12]; p.rEl = 1.6 + 0.4 * k; p.neck = -0.1 * k; return p; },
  sitStare: (u, i, a) => { const p = OX_P.sit(u, i); p.headYaw = a || 0; p.spineYaw = (a || 0) * 0.3; p.neck = -0.12; return p; },
  // cross-legged on the rug (kids)
  rug: (u, i) => { const p = basePose(); p.hipY = 0.16; p.lHip = [1.3, 0.75]; p.rHip = [1.3, 0.75]; p.lKnee = 2.3; p.rKnee = 2.3; p.spine = 0.12; p.lSh = [0.5, 0.25]; p.rSh = [0.55 + 0.25 * Math.sin(u * 1.7 + i), 0.25]; p.lEl = 0.9; p.rEl = 1.1; p.headYaw = 0.4 * noise1(u * 0.4, i); return p; },
  rugBack: (u, i) => { const p = OX_P.rug(u, i); const k = MathX.smooth(u, 0, 0.3); p.spine = 0.12 - 0.45 * k; p.lSh = [0.5 + 0.8 * k, 0.6]; p.rSh = [0.5 + 0.9 * k, 0.5]; p.lEl = 0.6; p.rEl = 0.5; p.neck = 0.2 * k; return p; },
  crouch: (u, i) => { const p = basePose(); p.hipY = 0.55; p.lHip = [1.5, 0.15]; p.rHip = [1.3, 0.15]; p.lKnee = 2.0; p.rKnee = 1.9; p.lFoot = -0.4; p.rFoot = -0.4; p.spine = 0.5; p.neck = 0.35; p.rSh = [0.9, 0.1]; p.rEl = 0.6; p.lSh = [0.5, 0.2]; p.lEl = 0.5; return p; },
  lean: (u, i) => { const p = OX_P.idle(u, i); p.spine = 0.3; p.lSh = [0.7, 0.1]; p.rSh = [0.7, 0.1]; p.lEl = 0.25; p.rEl = 0.25; p.neck = 0.2; return p; },
  hold: (u, i) => { const p = OX_P.idle(u, i); p.lSh = [0.5, 0.35]; p.rSh = [0.5, 0.35]; p.lEl = 1.2; p.rEl = 1.2; return p; },
};
const OX_SITTING = { sit: 1, sitTalk: 1, sitDrink: 1, sitStare: 1, rug: 1, rugBack: 1 };
const OX_PHONING = { phone: 1, film: 1 };

// a crowd of scripted people in a set's own frame (x, z metres; yaw 0 = facing +z); ground(x, z) gives the floor height
function oxCrowd(scene, spec, ground = () => 0) {
  const people = spec.map((s, i) => ({ P: oxPerson(s.look, scene, i, s), s, i }));
  return {
    people,
    frame(t, cam) {
      for (const { P, s, i } of people) {
        let x = s.x, z = s.z, yaw = s.yaw || 0;
        if (cam && Math.hypot(cam.position.x - x, cam.position.z - z) > (s.range || 220)) { P.root.visible = false; continue; }
        let k = 0; for (let j = 0; j < s.script.length; j++) if (s.script[j][0] <= t) k = j;
        const [t0, name, arg] = s.script[k], u = t - t0;
        let p = (OX_P[name] || OX_P.idle)(u, i + (s.ii || 0), arg);
        if (k > 0 && u < 0.3) { const [tp, pn, pa] = s.script[k - 1]; p = lerpPose((OX_P[pn] || OX_P.idle)(t - tp, i + (s.ii || 0), pa), p, Ease.inOutSine(u / 0.3)); }
        if (s.path) {
          const q = oxKey(s.path, t, (v) => v), q2 = oxKey(s.path, t + 0.15, (v) => v);
          x = q[0]; z = q[1];
          const dx = q2[0] - q[0], dz = q2[1] - q[1];
          if (Math.hypot(dx, dz) > 0.02) yaw = Math.atan2(dx, dz);
          else if (s.yawEnd !== undefined && t > s.path[s.path.length - 1][0]) yaw = s.yawEnd;
        }
        const y = (s.y ?? ground(x, z)) + (OX_SITTING[name] && s.seatY ? s.seatY : 0);
        P._phone.visible = !!OX_PHONING[name];
        P.root.position.set(x, y, z); P.root.rotation.set(0, yaw, 0); P.apply(p);
        P.root.visible = (s.from === undefined || t >= s.from) && (s.until === undefined || t < s.until);
      }
    },
  };
}
