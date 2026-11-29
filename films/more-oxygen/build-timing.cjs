/* =====================================================================
   BUILD-TIMING — the master timeline of "What If You Breathed 1% More Oxygen Every Hour?" (16:9):
     node films/more-oxygen/build-timing.cjs
   Reads narration/manifest.json + every clip's MP3 and forced-alignment word times (ElevenLabs, made by the
   "Narrate more-oxygen" GitHub workflow, never regenerated here), measures each clip's real length, pauses and
   loudness, and places the clips on the film's clock. The story runs in HOURS: hour k (oxygen 21 + k %) starts at film
   time TICK[k]; between two ticks the story clock runs evenly. Narrated hours get room, the hours between them pass in
   a couple of seconds each (the counter ticks on). AT[id] is the film second where a clip's first word lands; the clip
   that names hour k ("Hour k.") lands 0.3 s after its tick. The voice is never cut or sped up. Throws if two clips
   would overlap or a clip runs over the next tick. Writes:
     narration-timing.js   window.OXN: clips (absolute word times, gain), the ticks, the film's length
     narration-audio.js    window.OXN_VO: the clips as base64 MP3
   Pure data: no clock, no randomness. (From the earthquakes-stronger film's build-timing.cjs.)
   ===================================================================== */
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');

const DIR = __dirname, NAR = path.join(DIR, 'narration');
const OPEN = 0.25;         // the cold open's "This is one hundred percent oxygen." first word
// the film time each narrated hour starts (the hours between are spread evenly between their neighbours)
const ANCHOR = { 0: 2.75, 1: 29.5, 2: 42.5, 3: 52.0, 4: 63.0, 5: 80.0, 6: 88.0, 7: 108.5, 8: 126.5, 9: 141.0, 10: 152.0, 11: 168.0, 12: 176.0,
  13: 191.0, 14: 199.0, 16: 229.0, 20: 253.8, 24: 279.9, 29: 297.0, 30: 316.0, 39: 324.6, 40: 346.6, 42: 352.1, 43: 365.1, 48: 373.1, 49: 385.6, 55: 390.1, 56: 400.1, 66: 418.7,
  67: 429.7, 74: 436.2, 75: 446.7, 79: 452.7 };
const TICK = [];
{ const ks = Object.keys(ANCHOR).map(Number).sort((a, b) => a - b);
  for (let i = 0; i < ks.length - 1; i++) { const a = ks[i], b = ks[i + 1]; for (let k = a; k < b; k++) TICK[k] = ANCHOR[a] + (ANCHOR[b] - ANCHOR[a]) * (k - a) / (b - a); }
  TICK[79] = ANCHOR[79]; }
const H = (k, d = 0.3) => TICK[k] + d;
// film seconds of each clip's first word ([alarm] is recorded but left out of the edit: hour three ran slow)
const AT = {
  h0: H(0), sydney: 7.0, fifth: 11.6, nitrogen: 15.6, rule: 22.0, never: 26.8,
  h1: H(1), feel: 33.3, candle: 39.0,
  h2: H(2), match: 45.8,
  h3: H(3), spark: 54.4,
  h4: H(4), lunch: 67.0, brows: 72.6, fat: 75.6,
  h5: H(5), wool: 82.6,
  h6: H(6), leaves: 92.5, gum: 97.5, bush: 103.0,
  h7: H(7), trucks: 112.6, suits: 115.6, back: 122.6,
  h8: H(8), leave: 128.8, water: 134.0,
  h9: H(9), green: 145.0,
  h10: H(10), wharf: 154.0, black: 158.0,
  h11: H(11), ferry: 172.0,
  bridge: 177.5, opera: 182.0,
  sea: 193.0,
  h14: H(14), carbon: 204.0, insects: 211.0, slow: 219.0,
  h16: H(16), glow: 232.0, lightning: 237.0, names: 243.8,
  h20: H(20), red: 258.3, lighters: 263.8, bondi: 268.8,
  h24: H(24), pvc: 284.9, city: 290.4,
  h29: H(29), half: 301.5, hospital: 305.5, lungs: 311.0,
  h39: H(39), apollo: 329.6, nasa: 339.6,
  h42: H(42), good: 357.1, everest: 359.6,
  h48: H(48), cough: 377.6,
  h55: H(55), continents: 393.1, normal: 405.4,
  h66: H(66), ships: 423.7,
  h74: H(74), ash: 441.2,
  h79: H(79), pure: 458.2, torch: 465.2, lighter: 473.4, question: 477.4,
};
const SKIP = { alarm: 1 };
const TAIL = 6.4;          // after "Would you jump?": your face, the click, black, the honest note
const VO_LUFS = -21;

const r3 = (x) => Math.round(x * 1000) / 1000;
const run = (cmd, args) => spawnSync(cmd, args, { maxBuffer: 1 << 26 });
function silences(file) {
  const s = String(run('ffmpeg', ['-hide_banner', '-nostats', '-i', file, '-af', 'silencedetect=n=-45dB:d=0.1', '-f', 'null', '-']).stderr), out = [];
  const re = /silence_start: ([\d.]+)[\s\S]*?silence_end: ([\d.]+)/g; let m;
  while ((m = re.exec(s))) out.push([+m[1], +m[2]]);
  return out;
}
function loudness(file) {
  const m = String(run('ffmpeg', ['-hide_banner', '-nostats', '-i', file, '-af', 'ebur128', '-f', 'null', '-']).stderr).match(/I:\s+(-?[\d.]+) LUFS\s*\n\s*Threshold/);
  if (!m) throw new Error('no loudness for ' + file);
  return +m[1];
}
function duration(file) { return +String(run('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', file]).stdout).trim(); }

const man = JSON.parse(fs.readFileSync(path.join(NAR, 'manifest.json'), 'utf8'));
const clips = [];
man.clips.forEach((c, k) => {
  const id = c.id.replace(/^\d+-/, '');
  if (SKIP[id]) return;
  const al = JSON.parse(fs.readFileSync(path.join(NAR, c.align), 'utf8'));
  const file = path.join(NAR, c.file), dur = duration(file), sil = silences(file);
  const words = al.words.map((w) => {
    let end = w.end;
    for (const [a] of sil) if (a > w.start + 0.05 && a < end) end = a;   // the aligner stretches a word over the pause after it
    return { text: w.text, start: w.start, end };
  });
  const lastSil = sil.find(([, b]) => b >= dur - 0.12);
  const speechEnd = Math.min(words[words.length - 1].end, lastSil ? lastSil[0] : dur);
  words[words.length - 1].end = speechEnd;
  const first = words[0].start;
  const at = id === 'open' ? OPEN : AT[id] !== undefined ? AT[id] : null;
  if (at === null) throw new Error('no AT for clip ' + id);
  const t0 = r3(at - first);
  const abs = words.map((w) => ({ text: w.text, start: r3(t0 + w.start), end: r3(t0 + w.end) }));
  const lufs = loudness(file);
  clips.push({ id, n: k + 1, file: c.file, hash: c.hash, start: t0, seconds: r3(dur), end: r3(t0 + dur),
    first: abs[0].start, speechEnd: r3(t0 + speechEnd), lufs, gainDb: Math.round((VO_LUFS - lufs) * 10) / 10, text: c.text, words: abs });
});
for (const id of Object.keys(AT)) if (!clips.some((c) => c.id === id)) throw new Error('AT names a clip that does not exist: ' + id);
clips.sort((a, b) => a.first - b.first);
for (let i = 1; i < clips.length; i++) {
  const a = clips[i - 1], b = clips[i];
  if (b.first < a.speechEnd + 0.45) throw new Error(`clips overlap: ${a.id} ends ${a.speechEnd} → ${b.id} starts ${b.first}`);
}
// the hour a film time is in
const hourOf = (t) => { let k = -1; for (let i = 0; i < TICK.length; i++) if (t >= TICK[i]) k = i; return k; };
for (const c of clips) {
  if (c.id === 'open') { if (c.speechEnd > TICK[0] - 0.1) throw new Error('the open runs into hour zero'); continue; }
  const m = /^h(\d+)$/.exec(c.id);
  if (m && hourOf(c.first) !== +m[1]) throw new Error(`${c.id} is not in hour ${m[1]} (it is in ${hourOf(c.first)})`);
  // (a line may run over the tick of an hour nobody names, the counter ticking on under it; never over a named hour's)
  for (let k = hourOf(c.first) + 1; k <= hourOf(c.speechEnd + 0.3); k++) if (clips.some((d) => d.id === 'h' + k)) throw new Error(`${c.id} runs over hour ${k}'s tick (${c.first} → ${c.speechEnd})`);
}
const last = clips[clips.length - 1];
const OXN = { voice: man.voice, model: man.model, tick: TICK.map(r3), duration: r3(last.speechEnd + TAIL), clips };
fs.writeFileSync(path.join(DIR, 'narration-timing.js'), `/* Narration timing for "What If You Breathed 1% More Oxygen Every Hour?", generated by build-timing.cjs from the real
   ElevenLabs clips. Do not edit by hand: change ANCHOR/AT/TAIL in build-timing.cjs and re-run it. */
window.OXN = ${JSON.stringify(OXN)};
`);
const vo = Object.fromEntries(clips.map((c) => [c.id, fs.readFileSync(path.join(NAR, c.file)).toString('base64')]));
fs.writeFileSync(path.join(DIR, 'narration-audio.js'), `/* The ${clips.length} narration clips (ElevenLabs, voice ${man.voice}) as base64 MP3, written by build-timing.cjs. Do not edit by hand. */
window.OXN_VO = ${JSON.stringify(vo)};
`);
for (const c of clips) console.log(`${String(c.n).padStart(2)} ${c.first.toFixed(2).padStart(7)} → ${c.speechEnd.toFixed(2).padStart(7)}  h ${String(hourOf(c.first)).padStart(2)}  ${c.lufs} LUFS  [${c.id}] ${c.text}`);
console.log(`film ${OXN.duration} s (${Math.floor(OXN.duration / 60)}:${String(Math.round(OXN.duration % 60)).padStart(2, '0')})`);
