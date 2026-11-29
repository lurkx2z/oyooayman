# PLAN — *What If You Breathed 1% More Oxygen Every Hour?* (slug `more-oxygen`)

**Format.** 16:9 long-form, 1920×1080, 30 fps, **8:05** (484.5 s; first cut 9:25, about 80 s of silent sea taken out after
the pacing review). Narrated (ElevenLabs, voice Michael, 80 of the 81 clips used, made in GitHub Actions, see `NARRATION.md`), in the new recipe from the niche study (27 November 2026): open on the craziest
frame (one hundred percent: a stranger's lighter turns into a fireball and the ferry's deck goes up), then "This is one
hundred percent oxygen", then hour zero; no title card. "You" with a face; a ladder of famous things; a new picture every
2–5 s (125 shots); minimal bold text. Page `more-oxygen.html`, code `films/more-oxygen/`, prefix `ox` / `OX`.

**The rule (the one made-up thing).** From Saturday 9:00 AM the air's oxygen goes up one percentage point every hour
(21 % → 100 % at hour 79, Tuesday about 4 PM) and never stops. Nitrogen makes room. Everything else follows real
chemistry, and every number is tagged on screen; where science is unsettled the tag says so.

## Story (hour → oxygen → what you see)
| Hour | O₂ | Where | Beat |
|---|---|---|---|
| open | 100 % | the ferry, Tuesday | the lighter, the fireball, the deck catching (the end, shown first) |
| 0–3 | 21–24 % | your friend's backyard in a Sydney suburb that backs onto bush | the air (78/21/1), the rule, "it never stops"; you feel fine (blood is already full); a candle burns brighter; a match flares; the spark experiment (Watson, Lovelock & Margulis 1978: ~+70 % per point, tagged as debated) |
| 4–6 | 25–27 % | the barbecue | whoomp: your friend's eyebrows; the fat goes up like fireworks; a wool rug catches (wool's oxygen index ~25 %); a spark lands in dry leaves; the gum tree goes up like a torch; the national park behind the fence |
| 7–9 | 28–30 % | the street | the fire brigade (their aramid suits burn above ~28–30 %), so they can't get close; the street is told to leave; "the only place nothing burns: the water"; green grass and damp leaves catch |
| 10–13 | 31–34 % | the harbour | everyone heads for the water; Black Summer 2019–20 burned an area the size of the UK *in normal air*; the last ferry at sunset; under the Harbour Bridge; the Opera House (1,056,006 tiles, tiles don't burn); out to sea |
| 14–19 | 35–40 % | at sea, night | the last time air had this much oxygen: 300 million years ago (Meganeura, Arthropleura) — but that took millions of years; a moth at the deck lamp; from space the night side glows; lightning; the Amazon, Africa, India |
| 20–28 | 41–49 % | dawn, Bondi, the city | the sun comes up red; the crew takes everyone's lighters; Bondi (sand doesn't burn); plastic window frames burn (PVC ~45 %); the city behind you burning |
| 29–38 | 50–59 % | the deck | half the air is oxygen; hospitals give this much, for a while; more than a day of it hurts your lungs |
| 39–47 | 60–68 % | the deck | Apollo 1 (1967, pure oxygen a little above sea-level pressure; Grissom, White, Chaffee); NASA's 60/40 on the pad; good news: Everest's summit now has as much oxygen as a beach used to |
| 48–73 | 69–94 % | the deck, the globe | two days: it hurts to breathe in (brief coughs); fires on every continent but Antarctica; the only normal air left is sealed in submarines and the space station; ships catching fire at sea |
| 74–79 | 95–100 % | the deck | ash falling like snow; pure oxygen, the same air as inside Apollo 1; a gas flame ~2,800 °C; someone on deck just found a lighter. "Would you jump?" |

## Sets
- `yard.js`, `yard-cams.js` — the backyard (barbecue, table, candle, rug, Hills Hoist, the hero gum, a paling fence, the
  national park falling into a gully), the street (power poles, the fire truck, the police, your friend's car).
- `sydney.js`, `ferry.js` — the harbour by story hour (the bridge, the Opera House, the city, the suburbs burning, Bondi,
  the sea), the ferry and its forty people, you, your friend, the stranger with the lighter, the moth, the ash.
- `globe.js` — Earth from space (night glow, lightning, the continents, the space station).
- `world.js` — the postcards (the Carboniferous swamp, Apollo 1, the launch pad, Everest, a cutting torch, a submarine).
- `hud.js` — OXYGEN + the giant number (pops on every tick), the red line **NORMAL AIR: 21%**, one status word
  (NORMAL → ENRICHED → DANGEROUS → EXTREME → MOST THINGS BURN → TOXIC → HURTS TO BREATHE → NEARLY PURE →
  PURE OXYGEN), the hour bar with your clock,
  labels pinned to things, full-frame diagrams kept clear of the counter, honest tags.

## Sound
`sound-music.js` (the score climbs a semitone every eight hours; every tick lands on a hit or a bell), `sound-amb.js`
(the places), `sound-sfx.js` (the events), `mix.js` (music leads, beds about 10 dB under it, measured stem by stem).
No breathing loop; coughs only as short accents.

## Status
See `EPISODE_REPORT.md` (reviews, mix numbers, what is still weak) and the project's memory file `more-oxygen-status`.
