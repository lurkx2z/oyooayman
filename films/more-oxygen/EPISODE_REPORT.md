# Episode report — *What If You Breathed 1% More Oxygen Every Hour?*

**Format.** 16:9 long-form, 1920×1080, 30 fps, **8:05** (484.5 s). Narrated (ElevenLabs, voice Michael, 80 clips made
in GitHub Actions with the repository secret; never cut, sped up or regenerated in the cloud), in the new recipe from
the niche study of 27 November 2026: open on the craziest frame (one hundred percent: a stranger's lighter turns into a
fireball and the ferry's deck goes up), then "And this is normal air. Twenty-one percent.", no title card; "you" with a
face; a ladder of famous things; 125 shots (a new picture every 2–5 s); minimal bold text (OXYGEN, a giant number, the
red line NORMAL AIR: 21 %, one status word).

**The rule.** From Saturday 9 AM in a Sydney suburb that backs onto the bush, the air's oxygen goes up one percentage
point every hour (21 % at hour 0, 100 % at hour 79, Tuesday about 4 PM). Nitrogen makes room; the pressure stays the
same. Everything else follows real chemistry, every number is tagged on screen, and where science is unsettled the tag
says so. `clock.js` checks every number the narrator says against the code (the page refuses to run if one is wrong).

**What happens.** Hours 0–3 at your friend's barbecue: nothing you can feel (your blood is already full), a candle
burns brighter, a match flares, the spark experiment (Watson, Lovelock & Margulis 1978, tagged as debated). Hour 4: the
barbecue goes whoomp and takes your friend's eyebrows; the fat pops like fireworks; a wool rug catches (wool's oxygen
index ~25 %); a spark in dry leaves, the gum tree goes up like a torch, then the national park. Hour 7: the firefighters'
aramid suits burn above ~28–30 %, so they can't get close; the street is told to leave; "the safest place is the water".
Hours 10–13: everyone heads for the harbour (Black Summer burned an area the size of the UK *in normal air*); the last
ferry at sunset, under the Harbour Bridge, past the Opera House (1,056,006 tiles; tiles don't burn), out to sea. Hours
14–19: the last time the air came close to this, 300 million years ago (Meganeura, Arthropleura); a moth at the deck
lamp; from space the night side glows, lightning, the Amazon, Africa, India. Hours 20–28: a red sunrise, the crew takes
everyone's lighters, Bondi (sand doesn't burn), PVC burns, the city behind you burning. Hours 29–47: half the air is
oxygen (hospitals give this much, for a while; more than a day hurts your lungs), Apollo 1 and NASA's 60 % on the launch
pad ("that's what you're breathing now"), the good news: Everest's summit now has as much oxygen as a beach used to.
Hours 48–73: your chest feels tight; fires on every continent but Antarctica; the only normal air left is sealed in
submarines and the space station; ships burning at sea. Hours 74–79: ash like snow, pure oxygen (almost the same air
as inside Apollo 1), a gas flame at ~2,800 °C, and someone on deck just found a lighter. "Would you jump?"

## The look
"You": the channel's reusable character (orange top, blue trousers), your friend (blue shirt, no eyebrows after hour
four), forty people on the ferry and the stranger with the lighter. Sets: the backyard (barbecue, table, candle, rug,
Hills Hoist, the hero gum, a paling fence, the national park falling into a gully), the street (power poles, a fire
engine, the police, your friend's car); Sydney Harbour by story hour (the wharf, the bridge, the Opera House, the city,
the suburbs burning, Bondi, the sea), the ferry; the Earth from space (night glow, lightning, the continents, the space
station); the postcards (the Carboniferous swamp, Apollo 1, the launch pad, Everest, a cutting torch, a submarine). The
HUD: OXYGEN and the giant number top left (it pops on every tick), the red line NORMAL AIR: 21 % (on screen the whole
film), one status word (NORMAL → ENRICHED → DANGEROUS → EXTREME → MOST THINGS BURN → TOXIC → HURTS TO BREATHE → NEARLY
PURE → PURE OXYGEN), the hour bar with your clock, labels pinned to things, full-frame diagrams kept clear of the counter,
and an honest tag at the bottom.

## Sound
- **Score** (synthesised): it climbs a semitone every eight hours as the air fills with oxygen (D major on Saturday
  morning, C at one hundred percent); every hour's tick lands on a hit (the narrated hours) or a single bell (the hours
  that pass in seconds); three rising notes for you (a breath in). A Saturday-morning groove at the barbecue, the
  whoomp, the drive at "Leave. Now.", one open chord at "the water", solemn at Black Summer, high and slow in space,
  the piano alone at half the air, strings only for Apollo 1, major and high for the good news, the big drive for every
  continent, thin and high for the sealed places, bells falling with the ash; at the lighter everything stops and one
  bell lands on the question.
- **Beds**: the suburb on a December Saturday (cicadas, magpies, lorikeets, one kookaburra) until the fire's roar takes
  over and the birds stop; the wharf at sunset; the ferry's diesel, wash and wind; the far roar of the coast at night;
  the postcards' rooms; almost nothing in space. **Effects**: the match, the barbecue's whoomp, the fat, the rug, the
  gum, the sirens, the hose, the lighters into a steel bucket, the plastic windows popping, the city's far explosions,
  the burning ship, the torch, a sonar ping, the lighter's wheel. No breathing loop: coughs and a gasp only as short
  accents (the owner's rule of 20 November).
- **Mix.** The rendered WAV: −14.9 LUFS integrated, −1.5 dBTP, LRA 5.7 LU. `final-soundtrack.m4a` (AAC 256k, limiter at
  −3 dB): −15.0 LUFS, −2.5 dBTP. `small-soundtrack.m4a` (AAC 128k): −15.0 LUFS, −2.4 dBTP. Stems: voice −2 dB, music +9,
  beds −12.5, effects −6, master −1.5. The baked soundtrack uses the rounded fingerprint, so the ZIP plays its sound
  outside Chrome too (fingerprint 2455678d).
- **The music leads** (the owner's rule), measured stem by stem (solo renders, K-weighted, 10-second windows, stem gains
  added): the score is 10.1 dB or more over the beds in every window (median 16.5 dB), and
  the effects never come up over the score in any window.

## Reviews
Three independent reviewers (pacing, picture, science), each looking at contact sheets of a full preview render and
the script. Scores as given, out of 10:

| Round | Pacing | Picture | Science |
|---|---|---|---|
| 1 (first preview, 9:25) | 6 | 6 | 7.5 |

**Fixed after round 1:**
- *Pacing:* about 80 s of silent sea cut from the second half (the film went from 9:25 to 8:05; the reviewer measured
  that about half of 4:07–9:25 was stretches of 7 s or more with nothing said); the submarine and the space station moved
  next to the burning continents, so the ending runs straight from the torch to the lighter; the status word keeps
  changing to the end (HURTS TO BREATHE at 69 %, NEARLY PURE at 90 %); "YOUR FRIEND" labelled on the ferry.
- *Picture:* the submarine was invisible (its hull faced inward and matched the water; now dark against lit water); a
  camera inside a wall removed; faces no longer cut at the frame's edge; the end question's text no longer covers your
  face; the fire engine has a grille, lamps, cab windows, FIRE & RESCUE lettering and a flashing light bar; the sun
  comes up red; cameras moved out from behind a beam, a cabin wall and a passenger's cap; the burning ship is in the
  shot where you watch it; the green-grass shot is wider, so you see the lawn catching; the story clock starts at 9 AM, so "Hour eleven. Sunset."
  is at 8 PM, at sunset; a big fireball's cards are each fainter, so it keeps more orange (the cold open's is still very bright); the globe's fires are brighter.
- *Science:* ten narration lines re-recorded: the water line ("the safest place"), green grass ("some scientists
  think"), the Carboniferous ("came close to this"), the names (the Amazon, Africa, India), PVC (rigid PVC's oxygen index
  is ~45 %), the lungs ("for a day or two"), the cough ("your chest is starting to feel tight"), pure oxygen ("almost
  the same air as Apollo 1", which was pure oxygen at 16.7 psi), the torch ("hot steel itself can burn"), the sealed
  places ("almost the only normal air left"). On screen: the spark tag (later tests with real plants: dampness matters
  more, still debated), the Carboniferous peak "somewhere around 25–35 %" and "one estimate" on the chart, insects' size
  linked to oxygen "still debated", the lungs ("damage can start"), NASA's crew still breathed pure oxygen in their
  suits, Everest ("in your lungs it would still feel like a hill about 1,000 m up"), Mallacoota on New Year's Eve 2019,
  the bridge (a steel arch on granite pylons), "fires in air this rich have only been tested in labs: our best guess",
  the rule's tag says the rise ends when the air is all oxygen, the status word "MOST THINGS BURN" instead of
  "EVERYTHING BURNS".

**Still weak, said plainly** (no second round of reviews was run after these fixes): the fire is made of glowing cards,
so big fires in daylight still read as bright haze more than flame; the aerial over the wharf at hour ten is hazy; the
Everest postcard is small and hard to read; the spark landing in the leaves at hour three is hard to see; the story
reaches the open sea at about 3:15 and the deck scenes from there on look alike, carried by the narration and the globe.

## Click-through (CTR): what went wrong and what this film changes
**The numbers.** *Every step twice as long* got 3.3 % CTR; *Earthquakes stronger every minute* got 2.2 %, although
it has our best watch time of the new recipe. People who click stay, so the problem is the click, not the film.

**Why, in four points** (from our own thumbnails next to the hits in `thumbs_hits_grid.jpg`, checked at the size a
phone shows them, 246×138):
1. **A bare number with no scale.** "MAGNITUDE 12" and "STEP 90" don't say whether that is a lot. The hits always
   give the number a reference ("TIMES STRONGER", "ON FOOT", "TO HIT NEW YORK").
2. **The cause isn't in the picture.** Tilted buildings and an orange stripe don't read as an earthquake at phone
   size. The hits show the one thing that is happening (the train, the asteroid, the mushroom cloud).
3. **The face doesn't match the moment.** Hands over the ears, a small mouth, the face partly cut off: at 246 px it
   reads as "listening", not "terrified".
4. **Technical titles.** "Magnitude" and "step length" are school words. A title should be a thing you can feel.

**What this film's thumbnails do instead.**
- One giant number in yellow with a black outline, the word **OXYGEN** under it, and a red line
  **NORMAL AIR: 21%** that gives the number its scale (it is also on screen for the whole film).
- The cause is the picture: a fireball you can read at phone size (painted for the thumbnail from the film's own
  frame, because the film's fire cards blur to white in a still), or the Earth with its continents burning.
- Your face, big, mouth open, looking at the fire.
- At most five words. Checked at 246×138 next to the hits (`thumb-check-phone-size.jpg`).

**Three thumbnails for YouTube's Test & compare** (upload all three; YouTube picks the winner by watch time):
| File | Picture | Text | What it tests |
|---|---|---|---|
| `thumbnail-1-fireball.jpg` | you on the ferry, a fireball beside you | 100% OXYGEN · NORMAL AIR: 21% | a face and the fire, close |
| `thumbnail-2-barbecue.jpg` | your friend at the barbecue as it goes up | 25% OXYGEN · NORMAL AIR: 21% | "only 4 % more and this happens" |
| `thumbnail-3-earth.jpg` | the Earth from space, every continent burning | 100% OXYGEN · NORMAL AIR: 21% | the planet-sized picture |

**Title** (under 55 characters, everyday words, "you" in it). Recommended first:
1. **What If You Breathed 1% More Oxygen Every Hour?** (47)
2. What If the Air Got 1% More Oxygen Every Hour? (46)
3. What If You Breathed More Oxygen Every Hour? (44)
4. What If Oxygen Went Up 1% Every Hour? (37)
5. What If Everything Could Catch Fire? (36)

Keep the title and the thumbnail saying different things: the title gives the rule, the thumbnail shows the result.

## Delivery
- `/mnt/project-files/more-oxygen/`: `more-oxygen-film.zip` (the runnable page: unzip, open `more-oxygen.html` in
  Chrome or Edge, wait for SOUND READY; tested from a fresh unzip), this report, `thumbnail-1-fireball.jpg`,
  `thumbnail-2-barbecue.jpg`, `thumbnail-3-earth.jpg` (1280×720, for YouTube Test & compare) and
  `thumb-check-phone-size.jpg`.
- The 1080p film is rendered on the owner's PC with `node films/more-oxygen/render-gpu.cjs --channel chrome --out
  D:\renders\more-oxygen --small` (D: only): `more-oxygen_final_1080p.mp4` (1920×1080, 30 fps, H.264, the mastered AAC
  256k soundtrack copied) and a 720p copy under 30 MiB.
- Branch `claude/project-thread-nwmm1q` (no pull request).
