/* =====================================================================
   HUD — this film's overlay (DOM in #hud, a pure function of time). The new recipe's minimal text, bold sans:
     top left      OXYGEN and one giant percentage (it pops yellow on every tick), the red context line under it
                   (NORMAL AIR: 21 %: never a bare number), one status word, the hour bar (HOUR N · your clock; it fills
                   towards the next percent)
     in the scene  labels pinned to things (set.labels(t, shot) → [{ p, text, sub, a, side, you, quake }]): measured
                   first, then placed clear of the counter and of each other
     diagrams      full-frame SVG drawings where the narration compares (shot.dia; on the right, clear of the counter)
     bottom left   the honest tag (what is real, what is made up)
     the end       the question, big; then the honest note
   ===================================================================== */

// the honest tags: [from, to, text] (film seconds)
const OX_TAGS = (() => {
  const W = (id, k = 0) => oxW(id, k) - 0.3, E = (id, d = 0.5) => oxE_(id) + d;
  return [
    [W('sydney'), E('sydney'), 'SYDNEY IS REAL · YOUR FRIEND’S HOUSE IS MADE UP'],
    [W('fifth'), E('nitrogen', 0.3), 'REAL: DRY AIR IS ABOUT 78 % NITROGEN, 21 % OXYGEN, 1 % ARGON'],
    [W('rule'), E('never', 0.8), 'THE ONE MADE-UP RULE: +1 % OXYGEN AN HOUR, UNTIL THE AIR IS ALL OXYGEN\nNITROGEN MAKES ROOM · THE AIR PRESSURE STAYS THE SAME'],
    [W('feel'), E('feel'), 'REAL: HEALTHY BLOOD IS ABOUT 97–99 % LOADED WITH OXYGEN IN NORMAL AIR'],
    [W('candle'), E('candle', 1.0), 'REAL: IN RICHER AIR A FLAME BURNS HOTTER, BRIGHTER AND FASTER'],
    [W('spark'), E('spark', 1.2), 'WATSON, LOVELOCK & MARGULIS, 1978: ABOUT +70 % PER EXTRA PERCENT\nLATER TESTS WITH REAL PLANTS: DAMPNESS MATTERS MORE · STILL DEBATED'],
    [W('lunch'), E('brows', 0.6), 'A GAS BARBECUE CAN GO “WHOOMP” IN NORMAL AIR TOO, IF THE GAS BUILDS UP\nIN 25 % OXYGEN IT IS BIGGER AND FASTER'],
    [W('wool'), E('wool', 1.6), 'REAL: WOOL’S OXYGEN INDEX IS ABOUT 25 %\nBELOW THAT IT PUTS ITSELF OUT (ASTM D2863)'],
    [W('gum'), E('gum'), 'REAL: EUCALYPTUS LEAVES ARE FULL OF FLAMMABLE OIL'],
    [W('bush'), E('bush'), 'REAL: SYDNEY’S NORTHERN SUBURBS BACK ONTO BUSHLAND NATIONAL PARKS'],
    [W('suits'), E('back', 1.0), 'REAL: FIREFIGHTERS’ SUITS ARE ARAMID (NOMEX, KEVLAR): OXYGEN INDEX ABOUT 28–30 %'],
    [W('water'), E('water', 1.2), 'REAL: WATER IS ALREADY BURNT · IT IS WHAT HYDROGEN TURNS INTO WHEN IT BURNS'],
    [W('green'), E('green', 1.2), 'STILL DEBATED: LAB TESTS SHOW DAMP PLANT MATTER BURNS MORE EASILY IN RICHER AIR\nNO ONE HAS TESTED A WHOLE GREEN LAWN'],
    [W('black'), E('black', 0.2), 'REAL: BLACK SUMMER, 2019–20: ABOUT 24 MILLION HECTARES BURNED\nTHE UNITED KINGDOM: ABOUT 24 MILLION HECTARES'],
    [W('h11'), E('h11', 1.0), 'SYDNEY IN DECEMBER: SUNSET IS ABOUT 8:05 PM'],
    [W('bridge'), E('bridge', 2.0), 'SYDNEY HARBOUR BRIDGE, 1932: 134 M HIGH, A STEEL ARCH ON GRANITE PYLONS'],
    [W('opera'), E('opera', 0.8), 'REAL: THE OPERA HOUSE ROOF HAS 1,056,006 CERAMIC TILES'],
    [W('sea'), E('sea', 2.5), 'HARBOUR FERRIES DON’T USUALLY GO TO SEA · THIS ONE HAS NOWHERE ELSE TO GO'],
    [W('carbon'), E('carbon'), 'REAL: ABOUT 300 MILLION YEARS AGO (THE CARBONIFEROUS), OXYGEN PEAKED SOMEWHERE AROUND 25–35 %\nESTIMATES VARY BETWEEN STUDIES'],
    [W('insects'), E('insects'), 'REAL FOSSILS: MEGANEURA (WINGS ABOUT 70 CM) · ARTHROPLEURA (UP TO ABOUT 2.6 M)\nMANY SCIENTISTS LINK THEIR SIZE TO THE EXTRA OXYGEN · STILL DEBATED'],
    [W('slow'), E('slow'), 'GIANT INSECTS TOOK MILLIONS OF YEARS OF EVOLUTION'],
    [W('lightning'), E('lightning'), 'REAL: ABOUT 45 FLASHES A SECOND WORLDWIDE · ROUGHLY ONE IN FOUR HITS THE GROUND\nNO ONE HAS SEEN WILD FIRES IN AIR ABOVE ABOUT 35 % · FROM HERE ON, OUR BEST GUESS'],
    [W('red'), E('red', 1.0), 'REAL: THICK SMOKE SCATTERS BLUE LIGHT AWAY · SYDNEY SAW RED SUNS IN 2019'],
    [W('bondi'), E('bondi', 1.0), 'REAL: ON NEW YEAR’S EVE 2019, ABOUT 4,000 PEOPLE SHELTERED FROM A BUSHFIRE ON THE BEACH AT MALLACOOTA'],
    [W('pvc'), E('pvc', 1.0), 'REAL: RIGID PVC’S OXYGEN INDEX IS ABOUT 45 %\nBELOW THAT IT PUTS ITSELF OUT'],
    [W('hospital'), E('hospital'), 'REAL: HOSPITALS GIVE UP TO 100 % OXYGEN, WATCHED, FOR AS SHORT A TIME AS THEY CAN'],
    [W('lungs'), E('lungs', 1.2), 'REAL: BREATHING MORE THAN ABOUT 50 % OXYGEN FOR A DAY OR MORE CAN START TO DAMAGE THE LUNGS\n(PULMONARY OXYGEN TOXICITY)'],
    [W('apollo'), E('apollo'), 'APOLLO 1, 27 JANUARY 1967: GUS GRISSOM, ED WHITE, ROGER CHAFFEE\nTHE CABIN WAS PURE OXYGEN, A LITTLE ABOVE SEA-LEVEL PRESSURE'],
    [W('nasa'), E('nasa'), 'REAL: AFTER APOLLO 1, THE CABIN AIR ON THE LAUNCH PAD WAS 60 % OXYGEN, 40 % NITROGEN\n(THE CREW STILL BREATHED PURE OXYGEN IN THEIR SUITS)'],
    [W('everest'), E('everest', 1.6), 'REAL: THE AIR ON TOP OF EVEREST IS ABOUT ⅓ OF SEA-LEVEL PRESSURE · AT 63 % IT HOLDS AS MUCH OXYGEN AS A BEACH\nIN YOUR LUNGS IT WOULD STILL FEEL LIKE A HILL ABOUT 1,000 M UP'],
    [W('cough'), E('cough', 1.0), 'REAL: THE FIRST SIGN OF OXYGEN TOXICITY IS A BURNING PAIN WHEN YOU BREATHE IN'],
    [W('continents'), E('continents', 1.5), 'ANTARCTICA IS ICE AND ROCK: ALMOST NOTHING THERE CAN BURN\nFIRES IN AIR THIS RICH HAVE ONLY BEEN TESTED IN LABS · THIS IS OUR BEST GUESS'],
    [W('ships'), E('ships', 1.5), 'PAINT, ROPE, FUEL AND PLASTIC ALL CATCH FIRE MORE EASILY IN AIR THIS RICH'],
    [W('ash'), E('ash', 1.5), 'THE ASH IS FROM THE FIRES ON LAND, BLOWN OUT TO SEA'],
    [W('pure'), E('pure'), 'REAL: APOLLO 1: PURE OXYGEN AT 16.7 PSI · THIS AIR: PURE OXYGEN AT SEA-LEVEL PRESSURE (14.7 PSI)'],
    [W('torch'), E('torch'), 'REAL: PROPANE BURNS AT ABOUT 2,000 °C IN AIR AND ABOUT 2,800 °C IN PURE OXYGEN\nOXY-FUEL TORCHES CUT STEEL BY BURNING IT IN A JET OF PURE OXYGEN'],
    [W('normal'), E('normal', 0.3), 'REAL: SUBMARINES AND THE SPACE STATION MAKE THEIR OWN AIR AND KEEP IT NORMAL'],
  ];
})();

// the diagrams: shot.dia → (u: seconds since the diagram started, t, shot) → SVG body (1920 × 1080)
const OX_DIA = (() => {
  const K = (u, a, b) => MathX.smooth(u, a, b);
  const f2 = (x) => x.toFixed(2), f1 = (x) => x.toFixed(1);
  const plate = (x, y, w, h, a = 0.74) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="26" fill="rgba(8,10,14,${a})"/>`;
  const tx = (x, y, s, cls, text, anchor = 'start', extra = '') => `<text x="${x}" y="${y}" class="${cls}" font-size="${s}" text-anchor="${anchor}" ${extra}>${text}</text>`;
  const bar = (x, y, w, h, col, k = 1, r = 10) => `<rect x="${x}" y="${y}" width="${f1(Math.max(0, w * k))}" height="${h}" rx="${Math.min(r, h / 2)}" fill="${col}"/>`;
  const fit = (text, w, size) => Math.min(size, Math.floor(w / (0.7 * text.replace(/<[^>]+>/g, '').length)));
  const op = (k, body) => `<g opacity="${f2(k)}">${body}</g>`;
  const RED = '#ff4a3a', AMB = '#ffd36a', O2C = '#4fc3ff', N2C = 'rgba(232,227,216,0.32)', PALE = '#e8e3d8', FIRE = '#ff7a1f';
  const hl = (s, col = AMB) => `<tspan fill="${col}">${s}</tspan>`;
  // a jar of air: n dots in a grid (cols wide), the first `o` of them oxygen (blue), then `g` grey nitrogen, the rest
  // empty rings; dots fade in over [a, b]
  const air = (u, x0, y0, cols, n, o, g, size, gap, a = 0.2, b = 1.2, oxK = 1) => {
    let s = '';
    const k = K(u, a, b) * n, ko = o * oxK;
    for (let i = 0; i < n; i++) {
      if (i >= k) break;
      const c = i % cols, r = Math.floor(i / cols), cx = x0 + c * (size + gap) + size / 2, cy = y0 + r * (size + gap) + size / 2;
      if (i < ko) s += `<circle cx="${f1(cx)}" cy="${f1(cy)}" r="${f1(size / 2)}" fill="${O2C}"/>`;
      else if (i < o + g) s += `<circle cx="${f1(cx)}" cy="${f1(cy)}" r="${f1(size / 2)}" fill="${N2C}"/>`;
      else s += `<circle cx="${f1(cx)}" cy="${f1(cy)}" r="${f1(size / 2 - 2)}" fill="none" stroke="rgba(255,255,255,0.28)" stroke-width="3"/>`;
    }
    return s;
  };
  const flame = (x, y, sc, col = FIRE) => `<path transform="translate(${f1(x)} ${f1(y)}) scale(${f2(sc)})" d="M0 0 C -26 -20 -30 -52 -8 -86 C -6 -60 8 -58 10 -72 C 30 -48 30 -18 0 0 Z" fill="${col}"/>`;
  // the oxygen-index scale: where each thing starts burning by itself, and NOW
  const loi = (u, t, title, marks, lo = 15, hi = 35) => {
    let s = plate(1120, 200, 750, 560);
    s += tx(1160, 270, fit(title, 680, 38), 'b', title);
    const x0 = 1180, x1 = 1810, X = (v) => x0 + (x1 - x0) * (v - lo) / (hi - lo), y = 520;
    s += `<rect x="${x0}" y="${y - 8}" width="${x1 - x0}" height="16" rx="8" fill="rgba(255,255,255,0.18)"/>`;
    for (let v = lo; v <= hi; v += 5) s += tx(X(v), y + 52, 24, 'w', v + ' %', 'middle');
    marks.forEach(([v, name, col, up], i) => { const k = K(u, 0.3 + i * 0.5, 0.7 + i * 0.5), yy = up ? y - 70 : y + 110;
      s += op(k, `<rect x="${f1(X(v) - 4)}" y="${y - 30}" width="8" height="60" rx="4" fill="${col}"/>${tx(X(v), yy, 26, 'b', name, 'middle', `style="fill:${col}"`)}`); });
    const now = oxO2(oxH(t)), kn = K(u, 0.3 + marks.length * 0.5, 0.7 + marks.length * 0.5);
    s += op(kn, `<path d="M ${f1(X(now))} ${y - 34} l -16 -28 l 32 0 z" fill="${RED}"/>${tx(X(now), y - 130, 34, 'b', 'NOW ' + Math.floor(now) + ' %', 'middle', `style="fill:${RED}"`)}`);
    return s;
  };
  const D = {
    // hour 0: what you breathe (a hundred dots: 21 oxygen, 78 nitrogen, 1 argon)
    air: (u) => {
      let s = plate(1240, 170, 620, 720);
      s += tx(1280, 240, 40, 'b', 'WHAT YOU BREATHE');
      s += air(u, 1300, 280, 10, 100, 21, 78, 40, 10, 0.2, 1.6);
      const kn = K(u, 4.0, 4.6);
      s += op(K(u, 1.4, 1.9), tx(1280, 816, 34, 'b', hl('21 %', O2C) + ' OXYGEN'));
      s += op(K(u, 2.2, 2.7), tx(1280, 862, 30, 'w', '78 % NITROGEN · 1 % ARGON'));
      s += op(kn, `<rect x="1296" y="${280 + 2 * 50 + 1}" width="508" height="388" rx="18" fill="none" stroke="${PALE}" stroke-width="4" stroke-dasharray="10 8"/>`);
      return s;
    },
    // the rule: +1 % an hour (the dots turn blue one by one)
    rule: (u) => {
      let s = plate(1240, 170, 620, 720);
      s += tx(1280, 240, 40, 'b', hl('+1 %', AMB) + ' EVERY HOUR');
      const n = Math.min(100, 21 + Math.floor(K(u, 0.8, 4.4) * 79));
      s += air(1, 1300, 280, 10, 100, n, 100 - n, 40, 10, 0, 0.01);
      s += tx(1280, 836, 40, 'b', `HOUR ${n - 21}: ${hl(n + ' %', O2C)}`);
      return s;
    },
    // your blood is already full
    blood: (u) => {
      let s = plate(1240, 240, 620, 520);
      s += tx(1280, 310, 36, 'b', 'YOUR BLOOD');
      const k = K(u, 0.3, 1.4);
      s += `<rect x="1290" y="360" width="520" height="90" rx="24" fill="rgba(255,255,255,0.14)"/>` + bar(1290, 360, 520, 90, '#d8231c', 0.98 * k, 24);
      s += op(k, tx(1550, 422, 48, 'b', Math.round(98 * k) + ' % FULL', 'middle'));
      s += op(K(u, 1.6, 2.2), tx(1280, 530, 30, 'w', 'OF THE OXYGEN IT CAN CARRY'));
      s += op(K(u, 2.6, 3.2), tx(1280, 640, 34, 'b', 'MORE IN THE AIR:') + tx(1280, 690, 34, 'b', hl('ALMOST NO CHANGE')));
      return s;
    },
    // the spark experiment: +70 % for every percent
    spark: (u, t) => {
      let s = plate(1180, 200, 690, 640);
      s += tx(1220, 266, fit('CHANCE A SPARK STARTS A FIRE', 610, 36), 'b', 'CHANCE A SPARK STARTS A FIRE');
      const y0 = 740, H = 360, L = [['21 %', 1, PALE], ['22 %', 1.7, AMB]], m = 1.7;
      L.forEach(([n, v, col], i) => { const k = K(u, 0.6 + i * 1.2, 1.3 + i * 1.2), h = H * v / m * k, x = 1300 + i * 260;
        s += bar(x, y0 - h, 180, h, col, 1, 16) + op(k, tx(x + 90, y0 - h - 22, 44, 'b', (i ? '1.7' : '1') + '×', 'middle') + tx(x + 90, y0 + 40, 30, 's', n, 'middle')); });
      s += op(K(u, 3.4, 4.0), tx(1525, 816, 34, 'b', hl('+70 %', RED) + ' FOR EVERY 1 %', 'middle'));
      s += op(K(u, 5.0, 5.6), tx(1220, 318, 30, 'w', hl(`NOW: ${Math.floor(oxO2(oxH(t)))} %`)));
      return s;
    },
    // the firefighters' suits: the oxygen index
    suit: (u, t) => loi(u, t, 'BURNS ON ITS OWN ABOVE…', [[18, 'COTTON', PALE, false], [21, 'NORMAL AIR', O2C, true], [25, 'WOOL', AMB, false], [28.5, 'FIRE SUIT', '#ff9a3a', false]]),
    // Black Summer: the size of the United Kingdom
    black: (u) => {
      let s = plate(1160, 200, 710, 620);
      s += tx(1200, 268, 36, 'b', 'BLACK SUMMER, 2019–20');
      const k1 = K(u, 0.4, 1.2), k2 = K(u, 1.6, 2.4), S = 250;
      s += op(k1, `<rect x="1230" y="${f1(330 + S * (1 - k1))}" width="${S}" height="${f1(S * k1)}" rx="10" fill="#2a1a14" stroke="${FIRE}" stroke-width="6"/>${tx(1355, 640, 28, 's', 'BURNED', 'middle')}${tx(1355, 680, 30, 'b', '24 MILLION HA', 'middle')}`);
      s += op(k2, `<rect x="1560" y="330" width="${S}" height="${S}" rx="10" fill="rgba(232,227,216,0.2)" stroke="${PALE}" stroke-width="6"/>${tx(1685, 640, 28, 's', 'THE UK', 'middle')}${tx(1685, 680, 30, 'b', '24 MILLION HA', 'middle')}`);
      s += op(K(u, 6.2, 6.8), tx(1515, 774, 40, 'b', hl('IN NORMAL AIR', RED), 'middle'));
      return s;
    },
    // the Opera House's tiles
    tiles: (u) => {
      let s = plate(1240, 200, 620, 500);
      const n = Math.round(1056006 * K(u, 0.2, 1.8));
      s += tx(1550, 330, 90, 'b', n.toLocaleString('en-US'), 'middle');
      s += tx(1550, 390, 34, 's', 'CERAMIC TILES', 'middle');
      for (let i = 0; i < 8; i++) for (let j = 0; j < 3; j++) s += op(K(u, 0.3 + (i + j) * 0.08, 0.5 + (i + j) * 0.08), `<rect x="${1330 + i * 56}" y="${440 + j * 56}" width="48" height="48" rx="6" fill="${(i + j) % 2 ? '#f2ede0' : '#e0d9c4'}"/>`);
      s += op(K(u, 2.2, 2.8), tx(1550, 666, 38, 'b', hl("DON'T BURN", O2C), 'middle'));
      return s;
    },
    // oxygen in the air over the last 400 million years (model estimates; they differ), and tonight
    o2history: (u, t) => {
      let s = plate(1120, 190, 750, 660);
      s += tx(1160, 256, 34, 'b', 'OXYGEN IN THE AIR (ESTIMATES)');
      const P = [[420, 17], [380, 20], [350, 26], [320, 32], [300, 35], [280, 31], [260, 24], [240, 17], [210, 17], [180, 19], [150, 22], [110, 25], [70, 24], [40, 22], [0, 21]];
      const x0 = 1190, x1 = 1830, y0 = 740, yT = 330, X = (my) => x1 - (x1 - x0) * my / 420, Y = (v) => y0 - (y0 - yT) * (v - 10) / 30;
      for (const v of [15, 21, 35]) s += `<line x1="${x0}" y1="${f1(Y(v))}" x2="${x1}" y2="${f1(Y(v))}" stroke="rgba(255,255,255,${v === 21 ? 0.35 : 0.15})" stroke-width="2" ${v === 21 ? '' : 'stroke-dasharray="8 8"'}/>` + tx(x0 - 10, Y(v) + 8, 22, 'w', v + '%', 'end');
      const k = K(u, 0.3, 3.0);
      let d = ''; const N = 120;
      for (let i = 0; i <= N * k; i++) { const my = 420 * (1 - i / N); let v = P[P.length - 1][1]; for (let j = 0; j < P.length - 1; j++) if (my <= P[j][0] && my >= P[j + 1][0]) { const q = (P[j][0] - my) / (P[j][0] - P[j + 1][0]); v = P[j][1] + (P[j + 1][1] - P[j][1]) * MathX.smooth(q, 0, 1); } d += (i ? 'L' : 'M') + f1(X(my)) + ' ' + f1(Y(v)); }
      s += `<path d="${d}" stroke="${O2C}" stroke-width="6" fill="none" stroke-linejoin="round"/>`;
      s += tx(x0, y0 + 46, 22, 'w', '400 MILLION YEARS AGO') + tx(x1, y0 + 46, 22, 'w', 'TODAY', 'end');
      s += op(K(u, 2.0, 2.6), `<circle cx="${f1(X(300))}" cy="${f1(Y(35))}" r="12" fill="${AMB}"/>${tx(X(300), Y(35) - 26, 28, 'b', '300 MILLION YEARS AGO: ~35 % (ONE ESTIMATE)', 'middle', `style="fill:${AMB}"`)}`);
      const now = Math.floor(oxO2(oxH(t)));
      s += op(K(u, 3.4, 4.0), `<circle cx="${x1}" cy="${f1(Y(now))}" r="14" fill="${RED}"/>${tx(x1 - 22, Y(now) + 50, 30, 'b', `TONIGHT: ${now} %`, 'end', `style="fill:${RED}"`)}`);
      return s;
    },
    // the giant insects (sizes to scale, next to a person)
    insects: (u) => {
      let s = plate(1120, 190, 750, 680);
      s += tx(1160, 256, 34, 'b', '300 MILLION YEARS AGO');
      const k1 = K(u, 0.3, 1.0), k2 = K(u, 2.6, 3.4);
      // a dragonfly with 70 cm wings over a modern one (10 cm): 1 px = 0.25 cm
      const df = (x, y, span, col) => { const w = span / 2; return `<g transform="translate(${x} ${y})"><rect x="-6" y="-${f1(w * 0.55)}" width="12" height="${f1(w * 1.25)}" rx="6" fill="${col}"/>` + [-1, 1].map((sd) => `<ellipse cx="${f1(sd * w * 0.5)}" cy="-${f1(w * 0.28)}" rx="${f1(w * 0.5)}" ry="${f1(w * 0.09)}" fill="${col}" opacity="0.75"/><ellipse cx="${f1(sd * w * 0.47)}" cy="-${f1(w * 0.1)}" rx="${f1(w * 0.47)}" ry="${f1(w * 0.08)}" fill="${col}" opacity="0.6"/>`).join('') + '</g>'; };
      s += op(k1, df(1380, 440, 280, AMB) + tx(1380, 560, 26, 'b', 'MEGANEURA', 'middle') + tx(1380, 594, 24, 's', 'WINGS 70 CM', 'middle'));
      s += op(k1, df(1640, 440, 40, PALE) + tx(1640, 560, 24, 'w', 'TODAY', 'middle') + tx(1640, 594, 24, 's', '10 CM', 'middle'));
      // a millipede 2.6 m long next to a person (1.75 m): 1 px = 0.5 cm
      const y = 790, L = 520, segs = 22;
      let m = ''; for (let i = 0; i < segs; i++) m += `<ellipse cx="${f1(1200 + (i + 0.5) * L / segs)}" cy="${y - 14}" rx="${f1(L / segs * 0.58)}" ry="16" fill="#8a5a3a" stroke="#2a1a10" stroke-width="2"/>`;
      s += op(k2, m + tx(1200, y + 46, 26, 'b', 'ARTHROPLEURA · 2.6 M'));
      const px = 1790, ph = 350 * 0.5 * 2 * 0.5;
      s += op(k2, `<circle cx="${px}" cy="${f1(y - ph + 18)}" r="18" fill="${PALE}"/><rect x="${px - 20}" y="${f1(y - ph + 40)}" width="40" height="${f1(ph * 0.45)}" rx="14" fill="${PALE}"/><rect x="${px - 18}" y="${f1(y - ph * 0.5 + 36)}" width="14" height="${f1(ph * 0.5 - 36)}" rx="7" fill="${PALE}"/><rect x="${px + 4}" y="${f1(y - ph * 0.5 + 36)}" width="14" height="${f1(ph * 0.5 - 36)}" rx="7" fill="${PALE}"/>${tx(px, y + 46, 24, 'w', 'YOU', 'middle')}`);
      return s;
    },
    // half the air
    half: (u) => {
      let s = plate(1240, 170, 620, 720);
      s += tx(1280, 240, 40, 'b', 'HALF THE AIR');
      s += air(u, 1300, 280, 10, 100, 50, 50, 40, 10, 0.1, 0.9);
      s += op(K(u, 1.0, 1.5), tx(1280, 836, 40, 'b', hl('50 %', O2C) + ' OXYGEN'));
      return s;
    },
    // hospitals: this much, but only for a while
    hospital: (u) => {
      let s = plate(1240, 240, 620, 500);
      s += tx(1280, 310, 36, 'b', 'IN HOSPITAL');
      s += op(K(u, 0.3, 0.9), `<path d="M1400 360 h 40 v 40 h 40 v 40 h -40 v 40 h -40 v -40 h -40 v -40 h 40 z" fill="#e8322a"/>` + tx(1520, 430, 34, 'b', '50 % AND MORE'));
      s += op(K(u, 1.8, 2.4), tx(1280, 560, 34, 'w', 'WATCHED, AND ONLY'));
      s += op(K(u, 2.2, 2.8), tx(1280, 612, 40, 'b', hl('FOR A WHILE')));
      return s;
    },
    // your lungs: more than a day
    lungs: (u, t) => {
      let s = plate(1180, 240, 690, 520);
      s += tx(1220, 310, 34, 'b', 'BREATHING OVER 50 % OXYGEN');
      const x0 = 1230, x1 = 1820, hrs = Math.max(0, oxH(t) - 29), X = (hh) => x0 + (x1 - x0) * MathX.clamp(hh / 36, 0, 1);
      s += `<rect x="${x0}" y="420" width="${x1 - x0}" height="40" rx="20" fill="rgba(255,255,255,0.14)"/>` + bar(x0, 420, (x1 - x0) * MathX.clamp(hrs / 36, 0, 1), 40, AMB, 1, 20);
      s += tx(x0, 510, 24, 'w', '0 H') + tx(X(24), 510, 24, 'w', '24 H', 'middle') + tx(x1, 510, 24, 'w', '36 H', 'end');
      s += op(K(u, 1.6, 2.2), `<rect x="${X(24) - 4}" y="404" width="8" height="72" rx="4" fill="${RED}"/>${tx(X(24), 590, 34, 'b', hl('DAMAGE CAN START', RED), 'middle')}`);
      s += op(K(u, 0.4, 0.9), tx(x0, 390, 26, 's', 'YOU: ' + hrs.toFixed(0) + ' H'));
      return s;
    },
    // Apollo 1
    apollo: (u) => {
      let s = plate(1180, 220, 690, 600);
      s += tx(1220, 290, 32, 's', '27 JANUARY 1967');
      s += tx(1220, 380, 80, 'b', 'APOLLO 1');
      s += op(K(u, 1.0, 1.6), tx(1220, 470, 34, 'w', 'GUS GRISSOM · ED WHITE') + tx(1220, 516, 34, 'w', 'ROGER CHAFFEE'));
      s += op(K(u, 4.6, 5.2), `<line x1="1220" y1="580" x2="1830" y2="580" stroke="rgba(255,255,255,0.3)" stroke-width="3"/>${tx(1220, 650, 34, 's', 'THE CABIN')}${tx(1220, 740, 70, 'b', hl('100 % OXYGEN', O2C))}`);
      return s;
    },
    // after Apollo 1: 60 % on the pad (and you now)
    nasa: (u, t) => {
      let s = plate(1240, 170, 620, 720);
      s += tx(1280, 240, fit('ON THE PAD AFTER APOLLO 1', 540, 36), 'b', 'ON THE PAD AFTER APOLLO 1');
      s += air(u, 1300, 280, 10, 100, 60, 40, 40, 10, 0.1, 0.9);
      s += op(K(u, 1.0, 1.5), tx(1280, 828, 40, 'b', hl('60 %', O2C) + ' OXYGEN'));
      s += op(K(u, 2.8, 3.3), tx(1820, 870, 30, 'b', hl(`YOU, NOW: ${Math.floor(oxO2(oxH(t)))} %`, RED), 'end'));
      return s;
    },
    // Everest: a third of the air, 63 % oxygen = a beach in normal air
    everest: (u) => {
      let s = plate(1120, 170, 750, 720);
      s += tx(1160, 236, 32, 'b', 'OXYGEN IN EVERY BREATH');
      const col = (x, title, sub, n, o, k) => op(k, air(1, x, 290, 6, n, o, n - o, 40, 10, 0, 0.01) + tx(x + 150, 830, 30, 'b', title, 'middle') + tx(x + 150, 868, 24, 's', sub, 'middle'));
      s += col(1160, 'A BEACH, BEFORE', '21 % OF FULL AIR', 60, 13, K(u, 0.3, 0.9));      // (60 dots = a breath of sea-level air; 21 % of it ≈ 13)
      s += col(1530, 'EVEREST, NOW', '63 % OF ⅓ THE AIR', 20, 13, K(u, 1.6, 2.2));        // (a third of the air: 20 dots; 63 % of them ≈ 13)
      s += op(K(u, 2.8, 3.3), tx(1495, 290 + 4 * 50 + 30, 64, 'b', '=', 'middle', `style="fill:${AMB}"`));
      return s;
    },
    // pure oxygen
    pure: (u) => {
      let s = plate(1240, 170, 620, 720);
      s += tx(1280, 240, 40, 'b', 'THE AIR NOW');
      s += air(u, 1300, 280, 10, 100, 100, 0, 40, 10, 0.1, 1.0);
      s += op(K(u, 1.0, 1.5), tx(1280, 836, 40, 'b', hl('100 %', O2C) + ' OXYGEN'));
      s += op(K(u, 2.6, 3.2), tx(1820, 876, 26, 's', 'ALMOST THE SAME AS INSIDE APOLLO 1', 'end'));
      return s;
    },
    // a gas flame: in air, in pure oxygen
    torch: (u) => {
      let s = plate(1180, 200, 690, 640);
      s += tx(1220, 266, 34, 'b', 'A GAS FLAME');
      const y0 = 730, H = 380, m = 2800, L = [['IN AIR', 2000, AMB, 0.4], ['PURE OXYGEN', 2800, RED, 1.3]];
      L.forEach(([n, v, col, a], i) => { const k = K(u, a, a + 0.8), h = H * v / m * k, x = 1300 + i * 280;
        s += bar(x, y0 - h, 180, h, col, 1, 16) + op(k, tx(x + 90, y0 - h - 22, 40, 'b', (Math.round(v * k / 10) * 10).toLocaleString('en-US') + ' °C', 'middle') + tx(x + 90, y0 + 40, 28, 's', n, 'middle')); });
      s += op(K(u, 3.6, 4.2), tx(1525, 816, 32, 'b', hl('HOT ENOUGH TO CUT STEEL', RED), 'middle'));
      return s;
    },
    // the end: the question, then the honest note
    question: (u) => {
      const k = K(u, 0.15, 0.6), a = K(u, 2.6, 3.2);
      return op(k, `<rect x="0" y="0" width="1920" height="1080" fill="rgba(0,0,0,${f2(0.32 * k + 0.4 * a)})"/>${tx(80, 478, 110, 'b', 'WOULD YOU')}${tx(80, 600, 110, 'b', hl('JUMP?', RED))}`)
        + op(a, tx(960, 930, 30, 'w', 'THE ONE MADE-UP RULE: OXYGEN RISES 1 % AN HOUR UNTIL THE AIR IS PURE OXYGEN', 'middle')
          + tx(960, 974, 26, 's', 'EVERYTHING ELSE FOLLOWS REAL CHEMISTRY · REAL AIR HAS STAYED NEAR 21 % FOR MILLIONS OF YEARS', 'middle'));
    },
  };
  return D;
})();

class OxHud {
  constructor(root) {
    const mk = (cls, html) => { const d = document.createElement('div'); d.className = cls; d.innerHTML = html || ''; d.style.opacity = '0'; root.appendChild(d); return d; };
    this.scrim = mk('ox-scrim');
    this.dia = mk('ox-dia');
    this.count = mk('ox-count', '<div class="l">OXYGEN</div><div class="v"></div>'); this.countV = this.count.querySelector('.v');
    this.norm = mk('ox-norm', 'NORMAL AIR: 21%');
    this.stat = mk('ox-stat');
    this.bar = mk('ox-bar', '<div class="t"></div><div class="tr"><div class="f"></div></div>'); this.barT = this.bar.querySelector('.t'); this.barF = this.bar.querySelector('.f');
    this.tag = mk('ox-tag');
    this.labels = []; this.root = root; this._last = {}; this._diaKey = null;
  }
  _set(k, el, prop, v) { if (this._last[k] === v) return; this._last[k] = v; el.style[prop] = v; }
  _txt(k, el, v) { if (this._last[k] === v) return; this._last[k] = v; el.textContent = v; }
  _html(k, el, v) { if (this._last[k] === v) return; this._last[k] = v; el.innerHTML = v; }
  _cls(k, el, v) { if (this._last[k] === v) return; this._last[k] = v; el.className = v; }

  update(t, shot, set, app) {
    void app;
    const W = StoryHUD.win, q = shot.mode === 'question', open = shot.h !== undefined, h = oxStoryOf(t, shot);
    const k = oxHourOf(h), o2 = oxO2i(h), tk = open ? -1e9 : oxTick(k);
    // ---- the counter: OXYGEN N % (the cold open says 100; it drops to 21 on the first cut)
    const ca = q ? 1 - MathX.smooth(t, shot.t0 + 0.1, shot.t0 + 0.5) : open ? MathX.smooth(t, 0.1, 0.35) : 1;
    this._set('ca', this.count, 'opacity', ca.toFixed(3));
    this._set('sca', this.scrim, 'opacity', ca.toFixed(3));
    this._html('cv', this.countV, `${o2}<small>%</small>`);
    const pop = !open && k > 0 ? Math.exp(-Math.max(0, t - tk) / 0.25) * MathX.smooth(t, tk, tk + 0.03) : 0;
    this._cls('cc', this.count, pop > 0.2 || o2 >= 100 ? 'ox-count tick' : 'ox-count');
    this._set('cs', this.count, 'transform', `scale(${(1 + 0.16 * pop).toFixed(3)})`);
    // ---- the context line (never a bare number)
    this._set('na', this.norm, 'opacity', ca.toFixed(3));
    // ---- the status word
    const [sw, tone] = oxStatus(o2);
    this._txt('sx', this.stat, sw);
    this._cls('sc', this.stat, 'ox-stat' + (tone ? ' ' + tone : ''));
    const spop = !open ? Math.exp(-Math.max(0, t - tk - 0.1) / 0.25) * MathX.smooth(t, tk + 0.1, tk + 0.13) : 0;
    this._set('sa', this.stat, 'opacity', ca.toFixed(3));
    this._set('ss', this.stat, 'transform', `scale(${(1 + 0.1 * spop).toFixed(3)})`);
    // ---- the hour bar: HOUR N · your clock; it fills towards the next percent
    this._txt('bt', this.barT, `HOUR ${k} · ${oxClock(h)}`);
    this._set('bf', this.barF, 'width', (100 * MathX.clamp(o2 >= 100 ? 1 : h - k, 0, 1)).toFixed(2) + '%');
    this._set('ba', this.bar, 'opacity', (ca * 0.95).toFixed(3));
    // ---- the honest tag
    const tg = OX_TAGS.filter((x) => t >= x[0] && t < x[1]).pop();
    if (tg) this._txt('tgt', this.tag, tg[2]);
    this._set('tga', this.tag, 'opacity', tg ? W(t, tg[0], tg[1], 0.4, 0.4).toFixed(3) : '0');
    // ---- the diagram for this shot (a diagram that runs on across a cut keeps its clock)
    const f = shot.dia ? OX_DIA[shot.dia] : null, d0 = shot.diaT0 ?? shot.t0, u = t - d0;
    let da = 0;
    if (f) { const nx = OX_SHOTS[OX_SHOTS.indexOf(shot) + 1], cont = nx && nx.dia === shot.dia; da = q ? 1 : W(t, d0, cont ? shot.t1 + 10 : shot.t1, 0.35, cont ? 0.01 : 0.3); }
    this._set('da', this.dia, 'opacity', da.toFixed(3));
    if (f) { const key = shot.dia + '|' + Math.round(t * 30); if (key !== this._diaKey) { this._diaKey = key; this.dia.innerHTML = `<svg viewBox="0 0 1920 1080" xmlns="http://www.w3.org/2000/svg">${f(u, t, shot)}</svg>`; } }
    // ---- labels pinned in the scene (measure first, then place)
    const Ls = set && set.labels && !q ? set.labels(t, shot) || [] : [];
    while (this.labels.length < Ls.length) { const d = document.createElement('div'); d.className = 'ox-lab'; this.root.appendChild(d); this.labels.push(d); }
    const cam = set ? (set.view ? set.view()[1] : set.camera) : null, _p = OxHud._p || (OxHud._p = new THREE.Vector3());
    // (the boxes already placed this frame, in % of the frame: the counter first; a later label that would overlap
    // one moves down)
    const placed = [[0, 33, 0, 42]];
    if (f) placed.push([57, 100, 14, 86]);
    this.labels.forEach((d, i) => {
      const l = Ls[i];
      if (!l || !cam || !(l.a > 0.01)) { d.style.opacity = '0'; return; }
      const tx = `<span class="t">${l.text}${l.sub ? `<small>${l.sub}</small>` : ''}</span>`;
      if (l.p.isVector3) _p.copy(l.p); else _p.set(l.p[0], l.p[1], l.p[2]);
      _p.project(cam);
      const vis = _p.z < 1 && _p.z > -1 && Math.abs(_p.x) < 1.05 && Math.abs(_p.y) < 1.05;
      const lx = MathX.clamp((_p.x * 0.5 + 0.5) * 100, 2, 98), ly = (-_p.y * 0.5 + 0.5) * 100;
      const base = 'ox-lab' + (l.you ? ' you' : '') + (l.quake ? ' quake' : '');
      if (d._tx !== tx) { d._tx = tx; d.className = base; d.innerHTML = '<span class="d"></span>' + tx; d._w = d.offsetWidth; d._hh = d.offsetHeight; }
      let right = l.side ? l.side === 'r' : lx > 60;
      const wPct = this.root.clientWidth ? 100 * (d._w || 0) / this.root.clientWidth : 0;
      if (right && lx - wPct < 1.5) right = false; else if (!right && lx + wPct > 98.5) right = true;
      let ty = MathX.clamp(ly, 8, 88);
      if (vis) {
        const hPct = this.root.clientHeight ? 100 * (d._hh || 0) / this.root.clientHeight : 0, x0 = right ? lx - wPct : lx, x1 = right ? lx : lx + wPct;
        for (let k2 = 0; k2 < 6; k2++) { const hit = placed.find((r) => x0 < r[1] && x1 > r[0] && ty - hPct / 2 < r[3] && ty + hPct / 2 > r[2]); if (!hit) break; ty = hit[3] + hPct / 2 + 0.8; }
        placed.push([x0, x1, ty - hPct / 2, ty + hPct / 2]);
      }
      d.style.left = lx.toFixed(2) + '%'; d.style.top = ty.toFixed(2) + '%';
      d.style.opacity = String(vis && ty < 90 ? MathX.clamp(l.a, 0, 1) : 0);
      const hh = right ? tx + '<span class="d"></span>' : '<span class="d"></span>' + tx, cl = base + (right ? ' r' : '');
      if (d._h !== hh) { d._h = hh; d.innerHTML = hh; }
      if (d.className !== cl) d.className = cl;
    });
  }
}
