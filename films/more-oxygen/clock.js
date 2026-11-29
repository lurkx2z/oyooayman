/* =====================================================================
   CLOCK — the rule and the master clock of "What If You Breathed 1% More Oxygen Every Hour?" (classic script: globals).
     the rule     every hour, oxygen's share of the air goes up by one percentage point: 21 % at hour 0 … 100 % at hour
                  79. Nitrogen goes down to make room; the pressure stays the same (one made-up rule, nothing else).
     the clock    hour k starts at film time OXN.tick[k] (build-timing.cjs: narrated hours get room, the others pass in
                  a few seconds); between two ticks the story clock runs evenly. Story hours h (a real number):
                  oxH(t). The cold open pins its own story time (shot.h: just after the end).
     your days    hour 0 = Saturday 9:00 AM in Sydney (summer, AEDT): sunrise ~5:40, sunset ~8:05 PM.
   Everything is a pure function of film time t (or story hours h).
   ===================================================================== */

const OX = { end: OXN.duration, tick: OXN.tick, clock0: 9.0, last: OXN.tick.length - 1 };
// story hours at film time t (before hour 0: a little below 0; after hour 79: an hour a minute)
function oxH(t) {
  const T = OX.tick;
  if (t < T[0]) return (t - T[0]) / 30;
  for (let k = 0; k < T.length - 1; k++) if (t < T[k + 1]) return k + (t - T[k]) / (T[k + 1] - T[k]);
  return OX.last + (t - T[OX.last]) / 60;
}
const oxHourOf = (h) => Math.max(0, Math.floor(h + 1e-9));
const oxO2 = (h) => MathX.clamp(21 + h, 21, 100);                     // the oxygen percentage (smooth)
const oxO2i = (h) => Math.min(100, 21 + oxHourOf(h));                 // the counter (whole hours)
const oxTick = (k) => OX.tick[Math.min(k, OX.last)];

// ---- the clips: their first word, a word, their last word (narration-timing.js)
const OXN_ID = Object.fromEntries(OXN.clips.map((c) => [c.id, c]));
function oxClip(id) { const c = OXN_ID[id]; if (!c) throw new Error('no narration clip ' + id); return c; }
const oxW = (id, k = 0) => { const c = oxClip(id); return c.words[Math.min(k, c.words.length - 1)].start; };
const oxWE = (id, k) => { const c = oxClip(id); return c.words[Math.min(k, c.words.length - 1)].end; };
const oxE_ = (id) => oxClip(id).speechEnd;
function oxWord(id, text, i = 0) { const c = oxClip(id), m = c.words.filter((w) => w.text.toLowerCase().replace(/[^a-z0-9']/g, '') === text.toLowerCase()); if (!m[i]) throw new Error(`no word "${text}" in ${id}`); return m[i]; }

// ---- your clock: Saturday 9:00 AM at hour 0 (so hour eleven is sunset, 8:00 PM)
const OX_DAYS = ['SAT', 'SUN', 'MON', 'TUE', 'WED'];
function oxClockParts(h) {
  const x = OX.clock0 + Math.max(0, h), d = Math.floor(x / 24), hr = x - d * 24, H = Math.floor(hr), M = Math.floor((hr - H) * 60);
  return { day: OX_DAYS[d], d, hour: hr, h12: ((H + 11) % 12) + 1, m: M, ap: H >= 12 ? 'PM' : 'AM' };
}
function oxClock(h) { const c = oxClockParts(h); return `${c.day} ${c.h12}:${String(c.m).padStart(2, '0')} ${c.ap}`; }
// the hour of the day (0…24) at story hours h
const oxDayHour = (h) => oxClockParts(h).hour;

// ---- the sun over Sydney in mid-December (33.9° S): elevation and azimuth (radians; azimuth from north, clockwise)
// from the solar hour angle (solar noon ~12:55 PM daylight time; declination −23.3°)
function oxSun(h) {
  const lat = -33.87 * Math.PI / 180, dec = -23.3 * Math.PI / 180, hrs = oxDayHour(h) - 12.92, H = hrs * 15 * Math.PI / 180;
  const el = Math.asin(Math.sin(lat) * Math.sin(dec) + Math.cos(lat) * Math.cos(dec) * Math.cos(H));
  let az = Math.atan2(Math.sin(H), Math.cos(H) * Math.sin(lat) - Math.tan(dec) * Math.cos(lat));   // from south, clockwise west
  az += Math.PI;                                                                                    // from north
  return { el, az };
}
// the sun's direction in the film's frame (x east, y up, z south)
function oxSunDir(h) { const { el, az } = oxSun(h); return [Math.sin(az) * Math.cos(el), Math.sin(el), -Math.cos(az) * Math.cos(el)]; }
// daylight 0 (night) … 1 (day), with twilight
const oxDay = (h) => MathX.smooth(oxSun(h).el * 180 / Math.PI, -8, 6);

// ---- the status word (by the counter) and its colour class
function oxStatus(o2) {
  if (o2 <= 22) return ['NORMAL', ''];
  if (o2 <= 24) return ['ENRICHED', 'warm'];
  if (o2 <= 29) return ['DANGEROUS', 'hot'];
  if (o2 <= 34) return ['EXTREME', 'hot'];
  if (o2 <= 49) return ['MOST THINGS BURN', 'max'];
  if (o2 <= 68) return ['TOXIC', 'max'];
  if (o2 <= 89) return ['HURTS TO BREATHE', 'max'];
  if (o2 <= 99) return ['NEARLY PURE', 'max'];
  return ['PURE OXYGEN', 'max'];
}

// ---- the oxygen index (the lowest oxygen in which a material keeps burning by itself; ASTM D2863 / ISO 4589)
const OX_LOI = { cotton: 18, polyester: 21, wool: 25, nomex: 28, kevlar: 29, pvc: 45, ptfe: 95 };
// Everest: summit air pressure ~33.7 kPa, sea level 101.3 kPa (today's sea-level oxygen: 20.95 % of it)
const OX_EVEREST = 20.95 * 101.325 / 33.7;                             // 63.0 %

// ---- the numbers the narrator says, checked against the code (the page refuses to run if one is wrong)
const OX_CHECKS = (() => {
  const bad = [], out = [];
  const near = (what, v, want, tol) => { out.push([what, v, want]); if (!(Math.abs(v - want) <= tol)) bad.push(`${what}: ${v} (want ${want} ± ${tol})`); };
  const yes = (what, ok) => near(what, ok ? 1 : 0, 1, 0);
  const hOf = (id) => oxH(oxW(id)), o2At = (id) => oxO2i(hOf(id));
  // every "Hour N" clip starts in hour N, and the percentages it says
  for (const c of OXN.clips) { const m = /^h(\d+)$/.exec(c.id); if (m) near(`clip ${c.id} is in hour ${m[1]}`, oxHourOf(hOf(c.id)), +m[1], 0); }
  const says = { h0: 21, h1: 22, h2: 23, h4: 25, h6: 27, h7: 28, h9: 30, h14: 35, h20: 41, h24: 45, h29: 50, h39: 60, h42: 63, h66: 87, h74: 95, h79: 100 };
  for (const [id, v] of Object.entries(says)) near(`${id} says ${v} %`, o2At(id), v, 0);
  near('the cold open is 100 % (after the last hour)', oxO2i(oxH(OX.end - 0.1)), 100, 0);
  yes('wool (oxygen index ~25) keeps burning by the wool line', o2At('wool') >= OX_LOI.wool);
  yes('firefighters\' aramid suits (oxygen index ~28–30): "above about twenty-eight"', o2At('suits') >= OX_LOI.nomex);
  yes('rigid PVC (oxygen index ~45) by the PVC line', o2At('pvc') >= OX_LOI.pvc);
  near('hour eleven is about sunset (8:05 PM)', oxDayHour(hOf('h11')), 20.1, 0.5);
  yes('the bridge and the Opera House are after dark (twilight over)', oxDay(hOf('bridge')) < 0.6);
  near('"the sun comes up red": sunrise ~5:40 AM', oxDayHour(hOf('red')), 5.67, 0.45);
  yes('hour 14 = 35 %: Carboniferous peak (~35 %, ~300 million years ago)', o2At('carbon') === 35);
  yes('"Everest now has as much oxygen as a beach used to" (needs 63 %)', o2At('everest') >= Math.round(OX_EVEREST) && Math.abs(OX_EVEREST - 63) < 0.5);
  yes('"breathing more than half oxygen for almost a day" (50 % since hour 29)', hOf('cough') - 29 > 17 && hOf('cough') - 29 < 24);
  yes('hour 39: NASA\'s launch-pad mix was 60 % oxygen', o2At('nasa') === 60);
  yes('the lungs line: more than a day at > 50 % hurts (pulmonary oxygen toxicity)', o2At('lungs') === 50);
  yes('the narrated hours are in daylight where the picture needs it (barbecue to the street)', oxDay(hOf('leave')) > 0.9);
  yes('Saturday at the barbecue, Tuesday at 100 %', oxClockParts(hOf('sydney')).day === 'SAT' && oxClockParts(hOf('h79')).day === 'TUE');
  yes('hour 79: daylight (the end is shown in daylight)', oxDay(hOf('h79')) > 0.9);
  if (bad.length) throw new Error('clock.js: ' + bad.join(' · '));
  return out;
})();
