/* =====================================================================
   MIX — stem levels, ducking and the dynamics map for more-oxygen.html (read by audio.js).
     gain  stem level (dB) · duck  how far the stem dips under the narrator (dB) · hp  high-pass (Hz)
     dyn   [beat, offset s, dB] keys (beats: audio.js oxBeat)
   The owner's rule (31 October 2026): the music clearly leads, the beds about 10 dB under it, measured stem by stem.
   Targets (docs + owner): −16 to −14 LUFS integrated, true peak ≤ −1 dBTP, a real loudness range (not flat).
   This film has a narrator, so the voice is loudest; under it the score leads the beds by 9 dB or more in every
   10-second window (solo renders, K-weighted, gains added) and the effects mostly sit under the score.
   No breathing loop (the owner, 20 November 2026): a cough or a breath only as a brief accent.
   ===================================================================== */
window.OX_MIX = {
  stems: {
    voice: { gain: -2.0, duck: 0, hp: 80 },
    music: { gain: 9.0, duck: -7.0, hp: 30 },
    amb: { gain: -12.5, duck: -4.0, hp: 30 },
    sfx: { gain: -6.0, duck: -3.0, hp: 24 },
  },
  attack: 0.25, lead: 0.12, hold: 0.15, release: 0.9, merge: 1.1,
  fast: [],
  voiceTrim: {},
  voiceComp: { threshold: -24, knee: 8, ratio: 3, attack: 0.005, release: 0.14 },
  dyn: { music: [[0, 0, 0]], sfx: [[0, 0, 0]],
    // the beds dip where the score goes quiet (the lighters, half the air, the good news and the coughs, the question)
    amb: [[0, 0, 0], ['<lighters', -4, 0], ['<lighters', -1, -2.5], ['<bondi', 2, -2.5], ['<bondi', 5, 0], ['H29', 0, 0], ['H29', 3, -3.5],
      ['>lungs', 1.5, -3.5], ['>lungs', 4.5, 0], ['<everest', 0.5, 0], ['<everest', 3.5, -3], ['<cough', 1.5, -4.5], ['H55', -1.5, -4.5], ['H55', 1, 0],
      ['<lighter', -1.5, 0], ['<lighter', 0.5, -5]] },
  master: -1.5,
  eq: [['lowshelf', 110, -1.0], ['highshelf', 3500, 1.0]],
  ceiling: -1.5,
};
