/* =====================================================================
   SHOTS — every shot of "What If You Breathed 1% More Oxygen Every Hour?", in order: { id, set, mode, t0, t1, dia?, h? }.
   Each row gives the shot's END (film seconds); it starts where the one before ends. The ends were placed on the real
   narration (narration-timing.js): a cut sits 0.15–0.3 s before the word it shows, or just before an hour's tick.
   The new recipe: the ending in the first two seconds, then a new picture every 2–5 s (6–10 shots a minute).
   The cold open pins story time (h) to just after the film's last second (100 %: the lighter, the deck catching fire),
   so no second is shown twice.
   Sets: yard (yard.js, yard-cams.js), sydney (sydney.js, ferry.js), globe (globe.js), world (world.js).
   dia: a full-frame diagram (hud.js), kept clear of the counter.
   ===================================================================== */

const OX_SHOTS = [];
{
  const END = OX.last + (OX.end - oxTick(OX.last)) / 60;              // the story hour of the film's last frame
  const L = [
    // ---- the cold open: 100 % (just after the end)
    ['O1', 'sydney', 'openLighter', 1.2, { h: END + 0.004 }],
    ['O2', 'sydney', 'openFlash', 2.75, { h: END + 0.03 }],
    // ---- hour 0: 21 % (Saturday morning, the barbecue)
    ['A1', 'yard', 'aerialSyd', 6.8],
    ['A2', 'yard', 'yardWide', 8.75],
    ['A3', 'yard', 'youArrive', 11.4],
    ['A4', 'yard', 'airFace', 15.4, { dia: 'air' }],
    ['A5', 'yard', 'airTable', 19.4, { dia: 'air' }],
    ['A6', 'yard', 'candleCalm', 21.8],
    ['A7', 'yard', 'rule', 26.6, { dia: 'rule' }],
    ['A8', 'yard', 'faceNever', 29.4],
    // ---- hour 1: 22 %
    ['B1', 'yard', 'tick1', 33.1],
    ['B2', 'yard', 'feel', 34.7],
    ['B3', 'yard', 'feelFace', 38.8, { dia: 'blood' }],
    ['B4', 'yard', 'candle', 42.4],
    // ---- hour 2: 23 %
    ['C1', 'yard', 'tick2', 45.6],
    ['C2', 'yard', 'match', 47.7],
    ['C3', 'yard', 'matchFlare', 50.2],
    ['C4', 'yard', 'matchReact', 51.9],
    // ---- hour 3: 24 %
    ['D1', 'yard', 'tick3', 54.2],
    ['D2', 'yard', 'sparkBush', 57.4, { dia: 'spark' }],
    ['D3', 'yard', 'sparkLeaves', 62.9, { dia: 'spark' }],
    // ---- hour 4: 25 % (lunch: the barbecue goes whoomp)
    ['E1', 'yard', 'tick4', 66.8],
    ['E2', 'yard', 'lunch', 69.5],
    ['E3', 'yard', 'whoomp', 71.0],
    ['E4', 'yard', 'recoil', 72.4],
    ['E5', 'yard', 'brows', 75.4],
    ['E6', 'yard', 'fat', 79.9],
    // ---- hour 5: 26 % (the wool rug)
    ['F1', 'yard', 'tick5', 82.4],
    ['F2', 'yard', 'wool', 85.4],
    ['F3', 'yard', 'woolStamp', 87.9],
    // ---- hour 6: 27 % (the leaves, the gum tree, the bush)
    ['G1', 'yard', 'tick6', 92.3],
    ['G2', 'yard', 'sparkArc', 94.1],
    ['G3', 'yard', 'leafFire', 97.3],
    ['G4', 'yard', 'gumClimb', 99.5],
    ['G5', 'yard', 'gumTorch', 102.8],
    ['G6', 'yard', 'bushWide', 106.0],
    ['G7', 'yard', 'guestsRun', 108.4],
    // ---- hour 7: 28 % (the fire brigade)
    ['H1', 'yard', 'smokeSky', 112.4],
    ['H2', 'yard', 'truck', 115.4],
    ['H3', 'yard', 'suits', 118.5, { dia: 'suit' }],
    ['H4', 'yard', 'suitSmoke', 122.4, { dia: 'suit' }],
    ['H5', 'yard', 'hoseBack', 126.4],
    // ---- hour 8: 29 % (the street leaves)
    ['I1', 'yard', 'street', 128.6],
    ['I2', 'yard', 'police', 133.8],
    ['I3', 'yard', 'youPhone', 136.2],
    ['I4', 'yard', 'harbourHint', 138.6],
    ['I5', 'yard', 'drive1', 140.9],
    // ---- hour 9: 30 % (green grass)
    ['J1', 'yard', 'lawnFire', 144.8],
    ['J2', 'yard', 'green', 148.8],
    ['J3', 'yard', 'drive2', 151.9],
    // ---- hour 10: 31 % (the wharf; Black Summer)
    ['K1', 'sydney', 'wharfAerial', 157.8],
    ['K2', 'globe', 'australia', 165.6, { dia: 'black' }],
    ['K3', 'sydney', 'wharfCrowd', 168.0],
    // ---- hours 11–13: sunset, the last ferry, the bridge, the Opera House, the Heads
    ['L1', 'sydney', 'sunsetWide', 171.8],
    ['L2', 'sydney', 'boardRun', 174.6],
    ['L3', 'sydney', 'ferryLeave', 177.3],
    ['L4', 'sydney', 'bridgeUnder', 179.6, { h: 12.0 }],   // (the ferry 300 m before the bridge: it fills the sky ahead)
    ['L5', 'sydney', 'bridgeWide', 181.8],
    ['L6', 'sydney', 'operaWide', 185.4],
    ['L7', 'sydney', 'operaTiles', 188.6, { dia: 'tiles' }],
    ['L8', 'sydney', 'operaDeck', 192.8],
    ['L9', 'sydney', 'heads', 196.0],
    ['L10', 'sydney', 'seaBehind', 199.0],
    // ---- hour 14: 35 % (300 million years ago)
    ['M1', 'sydney', 'tick14', 203.8],
    ['M2', 'world', 'carbon', 210.8, { dia: 'o2history' }],
    ['M3', 'world', 'insects', 218.8, { dia: 'insects' }],
    ['M4', 'sydney', 'moth', 222.9],
    ['M5', 'sydney', 'nightCoast', 229.0],
    // ---- hour 16: 37 % (the planet from space)
    ['N1', 'globe', 'approach', 231.8],
    ['N2', 'globe', 'glow', 236.8],
    ['N3', 'globe', 'lightning', 244.8],
    ['N4', 'globe', 'amazon', 246.0],
    ['N4b', 'globe', 'siberia', 247.1],
    ['N4c', 'globe', 'canada', 251.0],
    ['N5', 'globe', 'nightTurn', 255.0],
    ['N6', 'sydney', 'deckNight', 259.0],
    // ---- hour 20: 41 % (a red sunrise, the lighters, Bondi)
    ['P1', 'sydney', 'dawnDeck', 263.3],
    ['P2', 'sydney', 'redSun', 268.8],
    ['P3', 'sydney', 'lighters', 273.8],
    ['P4', 'sydney', 'bondiAerial', 278.2],
    ['P5', 'sydney', 'bondiSand', 282.6],
    ['P6', 'sydney', 'bondiFerry', 287.0],
    ['P7', 'sydney', 'bondiSmoke', 291.0],
    // ---- hour 24: 45 % (plastic burns; the city)
    ['Q1', 'sydney', 'dayDeck', 295.8],
    ['Q2', 'sydney', 'pvc', 300.8],
    ['Q3', 'sydney', 'turnCity', 303.6],
    ['Q4', 'sydney', 'cityLong', 309.0],
    ['Q5', 'sydney', 'cityTowers', 313.5],
    ['Q6', 'sydney', 'cityFerry', 318.0],
    // ---- hour 29: 50 % (half the air; your lungs), then the night passes
    ['R1', 'sydney', 'afternoon', 322.3],
    ['R2', 'sydney', 'deckHalf', 326.3, { dia: 'half' }],
    ['R3', 'sydney', 'youSit', 331.8, { dia: 'hospital' }],
    ['R4', 'sydney', 'youFace', 337.0, { dia: 'lungs' }],
    ['R5', 'sydney', 'sunsetRed', 342.0],
    ['R6', 'sydney', 'droneNight', 348.0],
    ['R7', 'sydney', 'coastNight2', 354.0],
    ['R8', 'sydney', 'deckSleep', 358.5],
    ['R9', 'sydney', 'stars', 362.4],
    // ---- hour 39: 60 % (Apollo 1, the launch-pad mix)
    ['S1', 'sydney', 'night39', 367.3],
    ['S2', 'world', 'apollo', 377.3, { dia: 'apollo' }],
    ['S3', 'world', 'pad60', 382.6, { dia: 'nasa' }],
    ['S4', 'sydney', 'nightDeck2', 386.4],
    ['S5', 'sydney', 'coastNight3', 390.0],
    // ---- hour 42: 63 % (Everest)
    ['T1', 'sydney', 'night42', 394.8],
    ['T2', 'sydney', 'youGood', 397.3],
    ['T3', 'world', 'everest', 405.0, { dia: 'everest' }],
    ['T4', 'world', 'everest2', 407.5, { dia: 'everest' }],
    ['T5', 'sydney', 'dawnHaze', 412.5],
    ['T6', 'sydney', 'deckMorning', 418.0],
    // ---- hour 48: 69 % (two days: it hurts to breathe)
    ['U1', 'sydney', 'morning48', 422.3],
    ['U2', 'sydney', 'coughFace', 426.2],
    ['U3', 'sydney', 'coughDeck', 431.0],
    ['U4', 'sydney', 'coughWide', 437.0],
    ['U5', 'sydney', 'ashBegin', 442.0],
    ['U6', 'sydney', 'afternoon55pre', 446.0],
    // ---- hour 55: 76 % (every continent but one)
    ['V1', 'globe', 'day55', 448.8],
    ['V2', 'globe', 'continents', 455.0],
    ['V3', 'globe', 'continents2', 461.0],
    ['V4', 'sydney', 'dusk56', 467.0],
    ['V5', 'sydney', 'night60', 473.0],
    ['V6', 'sydney', 'nightSea2', 478.4],
    // ---- hour 66: 87 % (ships)
    ['W1', 'sydney', 'night66', 483.3],
    ['W2', 'sydney', 'shipFire', 488.0],
    ['W3', 'sydney', 'shipClose', 494.0],
    ['W4', 'sydney', 'watchShip', 500.0],
    ['W5', 'sydney', 'dawn70', 505.0],
    // ---- hour 74: 95 % (ash like snow)
    ['X1', 'sydney', 'day74', 509.8],
    ['X2', 'sydney', 'ashFall', 513.5],
    ['X3', 'sydney', 'ashYou', 518.5],
    ['X4', 'sydney', 'ashWide', 524.0],
    // ---- hour 79: 100 % (pure oxygen; the lighter; the question)
    ['Y1', 'sydney', 'h79', 529.3],
    ['Y2', 'sydney', 'pureDeck', 536.3, { dia: 'pure' }],
    ['Y3', 'world', 'torch', 544.8, { dia: 'torch' }],
    ['Y4', 'world', 'sub', 549.2],
    ['Y5', 'globe', 'iss', 553.3],
    ['Y6', 'sydney', 'lighterHand', 555.8],
    ['Y7', 'sydney', 'lighterFaces', 557.3],
    ['Y8', 'sydney', 'question', OX.end + 1, { dia: 'question' }],
  ];
  let t0 = -1;
  for (const [id, set, mode, t1, o] of L) { OX_SHOTS.push(Object.assign({ id, set, mode, t0, t1 }, o || {})); t0 = t1; }
  // (a diagram that runs on across a cut keeps its own clock: diaT0, the film time it started)
  OX_SHOTS.forEach((s, i) => { if (s.dia) { const p = OX_SHOTS[i - 1]; s.diaT0 = p && p.dia === s.dia ? p.diaT0 : s.t0; } });
  for (let i = 0; i < OX_SHOTS.length; i++) {
    const b = OX_SHOTS[i];
    if (!(b.t1 > b.t0 + 0.6)) throw new Error(`shots.js: ${b.id} is too short (${b.t0.toFixed(2)} → ${b.t1.toFixed(2)})`);
    if (!OX_SETS[b.set]) throw new Error(`shots.js: ${b.id}: no set ${b.set}`);
  }
}
function oxShotAt(t) { for (const s of OX_SHOTS) if (t >= s.t0 && t < s.t1) return s; return t < 0 ? OX_SHOTS[0] : OX_SHOTS[OX_SHOTS.length - 1]; }
function oxCutTimes() { return OX_SHOTS.map((s) => s.t0).filter((t) => t > 0); }
SCRIPT.events = OX_SHOTS.map((s) => ({ id: s.id, time: Math.max(0, s.t0), label: s.id + ' ' + s.mode }));
