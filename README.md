# What If Oxygen Suddenly Disappeared? — 3D first-person simulation

> **Developers (human or Claude): start with [`CLAUDE.md`](CLAUDE.md) and [`docs/NEW_DEVELOPER_BOOTSTRAP.md`](docs/NEW_DEVELOPER_BOOTSTRAP.md).**
> The `docs/` folder is the project's handoff: style bible, video format, retention lessons, engine map, workflow, episode history.

A vertical (9:16, 1080×1920, 30 fps) Three.js "What If?" cinematic built for TikTok / Shorts / Reels.
Everything is procedural, so there are no models, images or sound files to download.

**Status: the full 90-second film.**

> **Second film: *How did kids have fun before screens?*** Open `before-screens.html` (the full 90 s).
> It runs on the same shared engine; its plan and shot list are in [`films/before-screens/PLAN.md`](films/before-screens/PLAN.md).
>
> **Third film: *What weed-induced depersonalization can feel like*** — open `depersonalization.html` (71 s).
> Plan, shot list and review log: [`films/depersonalization/PLAN.md`](films/depersonalization/PLAN.md).
>
> **Fourth film: *What if friction disappeared for 60 seconds?*** — open `friction.html` (70.3 s). Friction goes at 1.5 s
> and comes back 60 seconds later; everything that slides comes from a deterministic simulation computed when the page loads,
> and the film is an edited cut of that one continuous take (`CONFIG.edit`).
> Plan, physics rules, shot list and review log: [`films/friction/PLAN.md`](films/friction/PLAN.md).
>
> **Fifth film: *What if Andromeda collided with the Milky Way overnight?*** — open `andromeda.html` (80 s). From a
> hilltop lookout over a small town, one night stands in for billions of years: Andromeda grows, passes overhead, swings
> away, comes back and merges with our galaxy. The sky is drawn from a deterministic gravity simulation (82 000 stars, gas
> and dust in two galaxies) computed when the page loads. Plan, science rules and beat sheet:
> [`films/andromeda/PLAN.md`](films/andromeda/PLAN.md).
>
> **Sixth film: *What if the Moon crashed into Earth?*** — open `moon.html` (80 s). A cold open on the money shot (an
> enormous Moon over a flooded coastal street), a rewind to 24 hours earlier, then the day through to impact: the Moon
> grows, the tides go wrong in stages (the harbour drains, surges, the streets flood), the ground shakes, and the end is
> shown by implication. The Moon is a procedural hero asset (real maria and craters, terminator shadows), drawn
> camera-relative so it never parallaxes. Plan, physics notes and beat sheet: [`films/moon/PLAN.md`](films/moon/PLAN.md).
>
> **Seventh film: *What if you realized you were in a simulation?*** — open `sim.html` (80 s). It starts like any other
> video on the channel: a sunny street, the title. Then the world repeats itself (a man passes twice, a ball bounces
> backwards), breaks (wireframe, debug labels, a frozen car, a missing texture), and one man in it realizes that someone
> is watching — you. He reads the captions, taps the lens (the whole picture ripples), hits the screen (the video
> cracks over a wireframe void) and is reset. The reset fails. Plan and beat sheet: [`films/sim/PLAN.md`](films/sim/PLAN.md).
>
> **Eighth film: *What if air became 10× denser?*** — open `air.html` (48.6 s). One invisible change with many
> consequences: a throw dies in the air, a cyclist can't pass 17 km/h, a car sheds speed, a plywood sheet floats down
> while a steel clamp drops — and then a 60 km/h wind hits like 190 km/h and the street comes apart. Every hero motion is
> integrated from ½ρC_dAv². Plan, model and numbers: [`films/air/PLAN.md`](films/air/PLAN.md).
>
> **Ninth film: *POV: This video is a game. Don't die.*** — open `game.html` (51.6 s). A fake-interactive RPG short. A man
> trapped in a facility sees *you*: he asks you to put your finger on his hand (the glass lights up exactly under your
> fingertip), to tilt your phone to choose a door, to hold a pad to open a blast door, and to tap to stop an item
> roulette (a tap pauses the video, so your item is really yours). The system detects you, he looks at the edges of your
> screen, presses his palm on it (the whole frame ripples), cracks it, and your fingertip cancels the reset. You keep your
> own score of three hearts. Add `?safe` to the address to see the platform safe zones and every touch target. Plan,
> safe zones, targets and beat sheet: [`films/game/PLAN.md`](films/game/PLAN.md).
>
> **Tenth film: *What if Killua and Eren spawned in World War II?*** — open `xover.html` (68 s). A serious anime-crossover
> war short: on a muddy 1944 battlefield, two strikes hit the road in front of an advancing squad and two figures are
> standing in the smoke. Killua (silent, impossibly fast, electric) takes apart the soldiers and crews; Eren bites his
> hand, a bolt comes down and the Attack Titan rises out of the steam to take apart the tanks, the trench and the guns.
> Two disasters on one battlefield, intercut, until the last push breaks and the army runs — Killua on a wrecked tank,
> the Titan behind him. Generic army, no insignia, no gore. Shot list, map, hero shots and review log:
> [`films/xover/PLAN.md`](films/xover/PLAN.md).
>
> **Eleventh film: *What happens if you slip and fall?*** — open `slip.html` (57 s). A dead-serious first-person
> physics parody: you slip on a wet sidewalk in the rain, and the camera follows the energy — a ring in a puddle, a
> 0.07 J vibration through the ground, a pebble that moves 1.4 mm, a fault at 99.999 % stress, an M8.7 earthquake on
> your street, Earth's rotation ticking from 1,674.40 to 1,674.41 km/h, the sea draining 38 m, and a 146 m tsunami
> coming back up the same avenue. The payoff card: *CAUSE OF GLOBAL CATASTROPHE: SLIPPED ON WET SIDEWALK.* A small note
> after the joke says it is satire. Shot list, causal chain and review log: [`films/slip/PLAN.md`](films/slip/PLAN.md).
>
> ***What if gravity tilted 90° for one hour?*** — open `gravity-tilt.html` (16:9, voiceless, 5:18). At 7:42 on a
> weekday morning down turns east, along your street, for exactly one hour. You land on your bedroom window, everything
> loose falls the 285 m to the end of the street, a jogger hangs on a lamp post, a river 4 km away arrives as sideways
> rain (and a rainbow, right where it always is), the brick terrace opposite slides off its damp-proof course and hits
> the end of the street at 175 km/h, your window gives way, a bolt snaps, and at 8:42 down is down again. The story clock only ever
> runs forward. Physics, clock, shots and review log: [`films/gravity-tilt/PLAN.md`](films/gravity-tilt/PLAN.md).
>
> ***What if gravity kept tilting sideways every second and couldn't stop?*** — open `gravity-keeps-tilting.html` (16:9,
> voiceless, 6:15). At 4:00 on a Saturday afternoon down starts to turn, one degree every second, and the film is that
> turn in real time: nothing sped up, nothing replayed. A football rolls off by itself, the church spire goes at 13°,
> your furniture slides into each wall in turn, the parked cars pile into the church and then fall off the world, the
> pond rains up, a mother and her daughter climb round the inside of the playground's dome, your block hangs from its
> foundations, everything loose goes round in circles of radius speed × 57 s (the cars 10 km up), and at 4:06:00 down
> is down for one second, with the first car due to land 6 km west at 4:07:05. Physics, shots and review log:
> [`films/gravity-keeps-tilting/PLAN.md`](films/gravity-keeps-tilting/PLAN.md).
>
> ***What if the air turned into a breathable liquid for one hour?*** — open `liquid-air.html` (16:9, voiceless, 5:47).
> At 3:00 on a Saturday afternoon all the air on Earth starts turning into a clear liquid you can breathe, a little more
> every second, all of it by 3:10. It rains in your living room out of nothing, the sun goes out behind kilometres of
> falling sky, the street fills (the cars float at 70 cm, footballs go soft), you breathe it, and at 3:10 the last 7
> metres of sky land in ten seconds. Then the sun comes out into a black sky, seen from 11.8 m down through Snell's
> window; your flat, 20 cm above the surface, is a vacuum where your glass of water boils and freezes; and at 4:00 it
> all turns back. The story clock only runs forward. Physics, clock, shots and review log:
> [`films/liquid-air/PLAN.md`](films/liquid-air/PLAN.md).
>
> ***What if days kept getting shorter and couldn't stop?*** — open `days-shorter.html` (16:9, voiceless, 5:35). From
> Sunday noon every hour the day gets 10 minutes shorter, and the film watches one street for a week. Every satellite
> dish points at empty sky by evening, the sunsets come earlier and earlier, people are out in daylight at 12:25 AM,
> and the spin's growing push makes down lean south: a marble rolls away on Wednesday, the pond slides to one end and a
> car rolls off on Thursday, water sits crooked in its glass on Friday, and on Saturday your sofa slides across the
> room, the church spire falls, the parked cars slide, the sun sets in 9 seconds and sunrise number 18 comes up over a
> street that is now a cliff. The story clock only runs forward. Physics, clock, shots and review log:
> [`films/days-shorter/PLAN.md`](films/days-shorter/PLAN.md).
>
> ***What if everything you dropped fell up for 10 minutes?*** — open `falls-up.html` (16:9, voiceless, 4:58). From 3:00
> to 3:10 on a Saturday afternoon anything that loses its support falls up at 9.81 m/s² and stays on whatever stops it.
> Your glass smashes on the ceiling, a spoon and a grape land up there together (Galileo), the tea pours up, the cat
> lands on its feet on the ceiling and can't get down, your apple leaves the window and goes supersonic on its way to
> space; in the park the leaves, the fountain and a carp go up, and a runner's first stride takes her into a plane tree
> she has to hold on to for five and a half minutes. At 3:10 your whole ceiling comes down on your table. The story clock
> only runs forward. Physics, clock, shots and review log: [`films/falls-up/PLAN.md`](films/falls-up/PLAN.md).
>
> ***What if air became solid for 3 seconds?*** — open `air-solid.html` (16:9, voiceless, 5:29). At 2:00 PM on a
> Sunday all the air on Earth sets solid where it stands, as light and warm as before. You are pouring a glass of water
> and your cat is in mid-jump: the stream and the cat hang there, you can't breathe or blink, and the only sound is your
> heartbeat. Three seconds is nothing, unless you were moving: from your window the film climbs the speeds (a pigeon,
> walkers, a cyclist, a car, a runner in mid-stride, the main road, motorways) and the belly-flop height each one means,
> then every wind on Earth stops and the day gets 2 ms shorter. At 2:00:03 everything starts again from a standstill;
> after it, stalled engines, sirens, no wind, and the planes. The story clock only runs forward (the three seconds take
> 3 min 45 s). Physics, clock, shots and review log: [`films/air-solid/PLAN.md`](films/air-solid/PLAN.md).
>
> ***What if the speed of light increased and couldn't stop?*** — open `light-faster.html` (16:9, voiceless, 5:16). At
> 9:00 PM on a Saturday, on a night train along a sea wall, light starts getting 1% faster every second, for ever.
> Light is electricity and magnetism, so every magnet on Earth gets weaker: the grid's transformers choke, the MRI
> across the bay quenches in a helium plume, the grid and a 40,000-seat stadium go dark, the train brakes, cars stall,
> mercury freezes in an observatory's barometer and your gold ring turns silver. At the beach the party's music fades,
> the fire is seven times dimmer and no cooler, the colours drain and the Earth can't cool down. Only the stars stay,
> on old light that runs out (the Sun's at 9:03, Saturn's at 9:07), until light's own waves are too long for your eyes
> to focus and then too wide for your pupils. The story clock only runs forward. Physics, clock, shots and review log:
> [`films/light-faster/PLAN.md`](films/light-faster/PLAN.md).
>
> ***What if light stopped bouncing for 10 seconds?*** — open `light-no-bounce.html` (16:9, voiceless, 5:01). At 3:30 PM
> on a Saturday in November, at a hilltop funfair, nothing anywhere reflects or scatters light for ten seconds. Your
> reflection goes from the Fun House mirror, the Moon shines on for 1.24 seconds on old light and goes out, the sky
> turns black with the Sun white in it and the stars out at 3:30 in the afternoon. You can't see your hands, or the 400
> people around you: only their phones, the bulbs and what blocks them, and something with bear's ears is standing
> between you and the lights, and coming closer. In the valley 60 million drivers can't see the road, a plane lands on
> the runway's lights alone, the tower's radar gets no echoes, the internet's glass fibres go dark, and from the space
> station the Earth is gone except the lights that shine upwards. At 3:30:10 light floods back and someone was standing
> right in front of you. At 4:42 PM Saturn's light from 3:30 should arrive, and there is none. The story clock only
> runs forward. Physics, clock, shots and review log: [`films/light-no-bounce/PLAN.md`](films/light-no-bounce/PLAN.md)
> and [`EPISODE_REPORT.md`](films/light-no-bounce/EPISODE_REPORT.md).
>
> ***What if magnets got 1,000 times stronger for 10 seconds?*** — open `magnets-1000x.html` (16:9, voiceless, 5:08). At
> 10:42 AM on a Saturday, on your family's narrowboat beside a scrapyard, every magnet's field becomes 1,000 times
> stronger. Your radio goes silent though it's still on, your phone pulls at your hand, and the yard's lifting magnet
> pulls the whole pile into a ball of steel, reaching ten times as far as before. Across the river the hospital's MRI
> jumps to 3,000 tesla: an oxygen cylinder comes through the wall, the water leaps out of a cup and the waiting room's
> phones are wrenched out of people's hands. Electric cars brake themselves on the bridge, the wind turbines lock and
> drop their blades, and your boat, 20 metres from the ball, slides toward it while your mum runs the engine flat out.
> Your phone is torn away and hits the ball at 1,800 km/h, the boat hits the wall and is lifted out of the river, and at
> 10:42:10 everything lets go. The story clock only runs forward. Physics, clock, shots and review log:
> [`films/magnets-1000x/PLAN.md`](films/magnets-1000x/PLAN.md) and
> [`EPISODE_REPORT.md`](films/magnets-1000x/EPISODE_REPORT.md).
>
> ***What if your shadow lagged 1 second behind you?*** — open `shadow-lag.html` (16:9, voiceless, 4:50). At 11:58 PM
> on Friday the 13th you step out of the stair door onto level 4 of a car park, and your shadow stays in the doorway.
> A second later it follows. A normal shadow is 5 billionths of a second late; yours is more than 100 million times
> later. Raise your hand and its shadow waits; stop walking and it walks right into you; jump and it jumps after you've
> landed. The mirror shows you on time; four lamps give you four shadows, all late. At midnight half the lamps go off,
> there are footsteps, and standing still behind a pillar you learn what a late shadow is good for: any shadow still
> moving isn't yours. The night guard's torch throws your shadow onto a van, it shields its eyes a second after you
> do, and he backs away radioing it in. You run for your car with your shadow 5 metres behind you, take the ramp at
> three times the limit with your shadow sitting on nothing 7 metres behind the car, and stop at the exit barrier,
> where nothing in your car should be moving. The story clock only runs forward. Physics, clock, shots and review log:
> [`films/shadow-lag/PLAN.md`](films/shadow-lag/PLAN.md) and
> [`EPISODE_REPORT.md`](films/shadow-lag/EPISODE_REPORT.md).
>
> ***What if Earth stopped spinning for 1 second?*** — open `earth-stop.html` (16:9, voiceless, 4:09). At 5:42 PM on a
> Sunday, at a small railway station on the equator, the solid ground stops turning for exactly one second. Nothing
> else does: the station, the town, the people on the platform, your train, the air and the sea all keep the
> 1,670 km/h they always had. The whole film is that one second and the third of a second after it. No bolt can hold
> (steel would have to be 50 times stronger than steel is), so the station slides off its own floor; the people leave
> the platform's end already toppling; your train skids east carrying the energy of almost 5 tonnes of TNT. A hill
> 600 metres down the line is ground, so it stopped: a house, the palms, the depot's shed and six wagons of fuel run
> into its rock, and a wind at 1.3 times the speed of sound pins the fire to it. Behind the station the sea climbs
> the quay as a wall of water, 349 metres high by 5:42:01. Then the ground turns again, your train is at rest
> 150 metres short of the hill, and everything the hill stopped is coming west at 1,670 km/h. The story clock only
> runs forward. Physics, clock, shots and review log: [`films/earth-stop/PLAN.md`](films/earth-stop/PLAN.md) and
> [`EPISODE_REPORT.md`](films/earth-stop/EPISODE_REPORT.md).
>
> ***What if there was no light in the universe?*** — open `no-light.html` (16:9, voiceless, 4:46). At 2:40 PM on a
> Sunday in January, on a frozen lake in Norway with 240 people skating, every bit of visible light stops existing
> (only 380 to 750 nanometres: take away all of electromagnetism and your atoms come apart). Everyone is blind at once,
> you too. The film is shown the only way left, as a heat camera would see it, and in pure black. You hit someone
> sitting on the ice; your own skin glows at 9.5 micrometres; a woman grabs your arm; nobody is coming; a bonfire at
> 800 °C makes no light at all and a man stops a metre short of it; a plane flies over 630 metres up with pilots who
> can't read an instrument. On the shore road a lorry creeping by feel shoves a car out onto the lake, the bang
> arriving 1.5 seconds after you see it. The car goes through where the stream keeps the ice thin, and its driver is
> holding on to the edge in 0 °C water, his arms giving out. You crawl flat towards his voice while she holds your
> ankles, and the ice bends under your chest. The story clock only runs forward. Physics, clock, shots and review log:
> [`films/no-light/PLAN.md`](films/no-light/PLAN.md) and [`EPISODE_REPORT.md`](films/no-light/EPISODE_REPORT.md).
>
> ***What if the air got 1% thinner every minute?*** — open `air-thinner.html` (16:9, voiceless, 5:14). At 10:00 AM
> on a cruise ship 1,500 km out in the Atlantic, 1% of the air that's left stops existing, and again every minute.
> Air has weight (10 tonnes over every square metre), so each step is like climbing 85 metres, and there's nowhere lower
> to go. Ears pop, a girl's balloon swells and bursts, every sealed packet puffs up, the drinks foam over, one flight of
> stairs leaves people gasping. At 11:08 half the air is gone, the engines choke on their own fuel and the power fails.
> You, the ship's dive instructor, take a lost girl and six scuba tanks under 10 metres of sea, where the water's
> weight gives you the pressure the sky used to. Above you 4,300 people pass out; an oceanic whitetip circles; she
> lets go and kicks for the light. By the afternoon the sky is black with the Sun in it, the hot tubs boil at 39 °C,
> then water at body temperature, then the pool, then the ocean itself at 3:39 PM. Your last tank runs out at 8:57
> tonight. The story clock only runs forward. Physics, clock, shots and review log:
> [`films/air-thinner/PLAN.md`](films/air-thinner/PLAN.md) and [`EPISODE_REPORT.md`](films/air-thinner/EPISODE_REPORT.md).
>
> ***What if sound travelled faster than light?*** — open `sound-faster-light.html` (16:9, voiceless, 4:17). At 8:52 PM
> on a corn farm in Iowa, with a thunderstorm coming in and your 9-year-old daughter just gone into the 2.4-metre corn
> after the dog, sound starts travelling at a million kilometres a second (3.3 times light; only its speed changes).
> The thunder of nine strikes still on its way lands at once; every thunder now comes with its flash, a hair before it.
> You call her name and the barn gives no echo; she calls back as loud as if she were beside you, and you can't tell
> where she is: the gap between your two ears is now 44,000 times too short for a brain to use, so every sound seems to
> come from inside your head. A freight train 11 km away and the neighbours' dogs 1.4 km away arrive together; the
> sheriff's siren passes without dropping in pitch; a flash shows a tornado 3 km west. Her phone says she is 120 metres
> into the corn, towards it. You run in with a torch; the yard light is struck behind you; the wind lays the corn down;
> the Hansen farm comes apart. A flash finds her yellow raincoat 6 metres away, and you can hear the tornado everywhere
> and can't hear which way it's moving. The story clock only runs forward. Physics, clock, shots and review log:
> [`films/sound-faster-light/PLAN.md`](films/sound-faster-light/PLAN.md) and
> [`EPISODE_REPORT.md`](films/sound-faster-light/EPISODE_REPORT.md).
>
> ***What if everything kept shrinking and couldn't stop?*** — open `everything-shrinking.html` (16:9, voiceless,
> 4:47). At 6:49 AM at a lake campsite in the Canadian Rockies, everything except you starts shrinking towards your
> tent, atoms and all, halving every 30 seconds. Your six-year-old son Leo climbs out of the tent: to him you are
> growing. Gravity shrinks with the world (you weigh 9 kg, then 14 grams); every sound of the world climbs an octave
> per halving, so Leo's voice becomes a bird, a whistle, then nothing, and your own call reaches the screaming
> neighbours as an earthquake. You see the Sun rise first, the peaks come up to your waist, you put Leo down on the
> meadow and lose him, an airliner 5 mm long crawls past your face, the air ends below your eyes, and the Earth
> becomes the size of a house, a car, then 30 cm across with your own mass, in your hands, with Leo still on it.
> The story clock only runs forward. Physics, clock, shots and review log:
> [`films/everything-shrinking/PLAN.md`](films/everything-shrinking/PLAN.md) and
> [`EPISODE_REPORT.md`](films/everything-shrinking/EPISODE_REPORT.md).
>
> ***What if the ocean kept rising and couldn't stop?*** — open `ocean-rising.html` (16:9, voiceless, 4:47). You are
> the keeper of a lighthouse on a granite rock 22 km off the coast of Maine. At 6:42 PM, high tide, the tide should
> turn. It doesn't: the sea everywhere rises 1 metre every minute (361,000 km³ of water from nowhere, every minute).
> Your boat floods on its short rope; your daughter Isla texts from the harbour town; the orange lichen, the bell
> buoy's chain, the fog signal and your house go under; the tower door gives at 10 tonnes and the sea follows you up
> the stairs, a step every 11 seconds. The coast goes dark, a ship you call needs 50 minutes, and from her hill 24 km
> away Isla can still see your light. You tell her you're fine. The story clock only runs forward. Physics, clock,
> shots and review log: [`films/ocean-rising/PLAN.md`](films/ocean-rising/PLAN.md) and
> [`EPISODE_REPORT.md`](films/ocean-rising/EPISODE_REPORT.md).
>
> ***What If Every Step You Took Was Twice as Long?*** — open `twice-as-long.html` (16:9, narrated, 8:19), the first
> film in the new recipe (open on the craziest frame, then "Step 1"; a narrator talking to "you", a character with a
> face; a ladder of famous things). Every step is twice as long as the last and takes one second. Step 10 breaks the
> sound barrier over your street in Brooklyn Heights, step 14 misses your office by 4 km, step 15 leaves the Earth;
> you pass the Moon, the planets, Voyager 1 and Proxima Centauri while Earth's clock runs away (time dilation, exactly),
> climb out of the Milky Way at step 70 and at step 90 are farther out than the observable universe is wide. Turn
> round, and you land just behind where your front door used to be. The rule, the step table, shots and review log:
> [`films/twice-as-long/PLAN.md`](films/twice-as-long/PLAN.md) and
> [`EPISODE_REPORT.md`](films/twice-as-long/EPISODE_REPORT.md).
>
> ***What If Earthquakes Got 1 Magnitude Stronger Every Minute?*** — open `earthquakes-stronger.html` (16:9,
> narrated, 9:51), the second film in the new recipe. In real time: a magnitude-3 tremor under a café on San
> Francisco's Embarcadero, and every minute it (and every other earthquake on Earth) gets one magnitude stronger.
> Lightning, MOAB, Hiroshima, Haiti, 1906, Castle Bravo, Japan 2011, a ten that has never happened, four days of
> sunlight; the waterfront turns to mud, the pier breaks up as your helicopter lifts off, the bay drains and comes back
> over your café, Los Angeles, Mexico City, the Hoover Dam, Seattle, Tokyo, Dubai and Istanbul go too, and from space
> the Earth looks like it is cracking open. The energy table, the sources and the review log:
> [`films/earthquakes-stronger/PLAN.md`](films/earthquakes-stronger/PLAN.md).
>
> ***What If You Breathed 1% More Oxygen Every Hour?*** — open `more-oxygen.html` (16:9, narrated, 9:25), the third
> film in the new recipe. From Saturday morning at a barbecue in a Sydney backyard that backs onto the bush, the air's
> oxygen goes up one percentage point every hour (21 % to 100 % by Tuesday afternoon) and never stops. A candle, a match,
> the barbecue's whoomp (25 %), a wool rug, the gum trees, firefighters who can't get close (their suits burn above about
> 30 %), the last ferry under the Harbour Bridge at sunset, the Opera House's tiles, a night at sea, the Carboniferous,
> the Earth glowing from space, Apollo 1, Everest, every continent burning, ash like snow; at 100 % someone on deck
> finds a lighter. It opens on that lighter. The story by hour and the sources: [`films/more-oxygen/PLAN.md`](films/more-oxygen/PLAN.md)
> and [`EPISODE_REPORT.md`](films/more-oxygen/EPISODE_REPORT.md) (with the click-through diagnosis and title options).

| Time | Beat |
|---|---|
| 0–1.3 s | An ordinary overcast street. You walk toward a charcoal-grill cart (flames). A worker on a scissor lift throws a bright spark fan, there's traffic, birds, and a rooftop LED billboard. Title: *WHAT IF… oxygen disappeared?* The O₂ readout already creeps down from 21.0 % |
| 1.3–2.4 s | O₂ crashes to 0 % and pressure falls with it: a crackle of ear pops. Grill flames die at about 15 %. Engines misfire and stop while O₂ is still falling. At the big pressure step (about 2.05 s) everyone jerks their hands up to their ears; birds dip and scatter; the camera jolts; sound muffles; and you exhale involuntarily |
| 1.95–3.85 s | **0 % at 2.4 s** (air pressure is down 21 %). Caption: *The flames went out first.* |
| 3.4–6.6 s | **The vendor keeps flicking his lighter**: dim flint sparks, no flame. Meanwhile the grill gives off pale smoke (fat still cooks without a flame) and its coals glow dull red (hot, not burning) |
| 5.5–6.1 s | The worker's battery grinder still spins, but its sparks are short and dull: hot steel can't burn without O₂ |
| 6.3 s | **The grid collapses** (60 % of power came from burning fuel). The rooftop billboard flickers and dies, signals switch to battery flashing red, the mains hum cuts out. Caption: *Then the engines. Then the power.* |
| 6.75 s | A coasting car rear-ends the stalled car 16 m ahead. Its alarm and hazards keep going on battery |
| 7.3–8.9 s | **A blue electric car keeps driving** through the dead traffic and passes you. Caption: *Only electric things kept moving.* |
| 9.5–15 s | A quiet second counter appears: **TIME WITHOUT OXYGEN 00:07 → 00:12**. Captions: *No one felt short of breath.* / *That was the dangerous part.* Dizziness, hands to heads, tunnel vision and desaturation build. The hard-working lift worker passes out first (about 10 s without O₂) and folds over the railing. Birds start falling from the sky. Standing people stumble, kneel and sit down; seated drivers last longest |
| 15–21 s | *Every breath was pulling oxygen out of your blood.* / *So you stopped breathing.* **You hold your breath**: the breathing stops, a **BREATH HELD** counter starts, and your own hand reaches toward the people kneeling on the pavement |
| 21.5 s | A hypoxic "lost moment": the picture blacks out and returns at the intersection |
| 23–31.6 s | An **airliner on final approach glides overhead in near silence**: its engines died at 1.7 s, so you hear only windmilling fans and rushing air. Gear down, strobes blinking on battery. You follow it until it slides behind the blocks. Caption: *Its engines had died twenty seconds earlier.* |
| 34.4–37 s | It comes down at the far end of the cross street: **a dust column, no fireball**. The thud arrives 1.5 s later (510 m away). Caption: *No fireball. Nothing could burn.* |
| 37–44 s | Phones ringing on battery next to people lying on the crosswalk; signals flashing red; a car alarm. Captions: *Phones kept ringing.* / *Only the batteries were still awake.* |
| 44–56 s | CO₂ builds: your chest spasms, the heartbeat pounds, your own hand shakes in front of you (*Your chest began to burn.*). At 49.6 s **your body forces a breath** of O₂-free air: vision collapses, a hand goes to the pavement, you go down |
| 56–60 s | Ground-level view along the crosswalk, heartbeat slowing, then about a second of complete silence |
| 60–67.6 s | The camera leaves the body and rises over the dead avenue into the haze. Caption: *It was happening everywhere at once.* |
| 67.6–90 s | A stylised Earth: no fires anywhere, the sky still blue, the last night-side city lights going out in waves as backup power runs down. *No fires. No engines. No breathable air.* / *Eight billion people. The same few seconds.* Then **You would only have seconds to react.** and the final **ATMOSPHERIC OXYGEN 0.0%** |


## Look (art direction)

The full reference calibration and style rules live in **[`docs/art-direction.md`](docs/art-direction.md)**.
The target is a **polished cinematic low-poly first-person simulation**: about 70 % the "POV What If" look (polish, selective gloss, clean UI, serif narration, optical framing),
30 % Omaha-style atmosphere (fog depth, dark foregrounds, grounding, irregularity).

- **Value and colour:** overcast daylight, midtones ≈ 70–85/255, dark foreground shapes, light hazy distance. A muted world with saturated, localised accents (fire, sparks, signals, hazards). The picture turns colder when the fire dies.
- **Atmosphere:** exponential fog that is denser near the ground and varies in slow banks, capped so far blocks keep their silhouettes, plus a few faint drifting haze layers between blocks.
- **Grounding:** half-resolution ambient occlusion (faded with fog distance) plus soft blob shadows under people and vehicles.
- **Materials** (`js/fx/look.js`):
  - the environment is matte; cars, glass and metal props keep controlled highlights;
  - a world-space grime shader adds patchy ground, replaced slabs, damp patches, darker wall bases and a slow tone drift between buildings.
- **People** (`js/world/people.js`): authored low-poly parts, not capsules. Tapered faceted limbs with joint caps, shoes with soles, three body builds, clothing layers (collar, coat, hood) and accessories (backpack, shoulder bag, scarf, beanie, ponytail, bun).
- **Buildings near the camera** get real window reveals, sills and lintels aligned to the textured windows, plus AC units, fire escapes, drainpipes and blade signs.
- **Earth** (`js/world/earth.js`): drawn continents, a fractal cloud cover generated on the sphere (wind-belt streaks, storm tracks, a few spiralling lows), an ocean sun glint, a thin blue limb and night-side city lights. No image files.
- **Lens:** a moderate rounded-rectangle vignette with soft edges, little grain, a calm camera.
- **Text:**
  - top-left info block: tiny caps label, serif value, the same value as a partial pressure in kPa, and context;
  - a Lora title on the first frame;
  - one Lora-italic narration line at a time.

  All of it is in `SCRIPT.hud` (`js/scene/script.js`).
- **First-person arms** (`js/camera/viewerHands.js`): an authored, smooth-shaded model — jacket sleeve and cuff, wrist, palm with a thumb pad, three-segment fingers with nails, a two-joint thumb, a watch on the left wrist. Poses are written as wrist position + finger direction + palm normal + finger curls, and blend smoothly.
- **Trees:** clean low-poly crowns of a few large faceted puffs (round and columnar variants), darker underneath.

---

## How to run it (no install needed)

1. Download or clone this folder.
2. **Double-click `index.html`.** It opens in Chrome.
   (If it opens in another browser, right-click → *Open with* → Google Chrome.)
3. Click the screen or press **Space** to play. The click also turns on the sound.

No server is needed. Three.js is bundled in `lib/` and the fonts (Inter, Lora, Oswald,
JetBrains Mono — all SIL Open Font License) in `fonts/`, so it works fully offline.

The soundtrack is synthesised by the film's own code. A pre-rendered copy ships next to each film
(`js/scene/soundtrack.js`, `films/before-screens/soundtrack.js`, `films/depersonalization/soundtrack.js`) so the sound is ready the moment the page opens
(the start screen says **SOUND READY**). If you change a film's script or sound code, the page notices that copy is
out of date and synthesises the sound itself on load, which can take a few minutes; refresh the copy with
`node tools/bake-soundtrack.cjs --page before-screens.html --out films/before-screens/soundtrack.js`
(or `--page index.html --out js/scene/soundtrack.js`).

> If your browser ever refuses to load local files, open a terminal in this folder and run
> `python -m http.server 8000` (or `npx serve`), then visit <http://localhost:8000>.

## Controls

| Key | Action |
|---|---|
| **Space** | Play / pause |
| **R** | Restart from 0 and play |
| **D** | Debug panel (event list, click an event to jump to it, draw calls, camera position) |
| **H** | **Recording Mode**: hides all developer UI and the cursor, keeps the cinematic HUD, and rewinds to 0 |
| **Esc** | Leave Recording Mode |
| **F** | Fullscreen |
| **M** | Mute / unmute |
| **← / →** | Step one frame (hold Shift for 1 second) |
| **[ / ]** | Jump to the previous / next story event |

The bottom bar also has the scrub slider (orange ticks mark story events), current time + frame number, FPS, and **⤓ WAV**, which downloads the synced soundtrack.

URL options: `index.html?t=8.4` starts at 8.4 s. `?record` starts in Recording Mode. `?res=1` forces an exact 1080×1920 internal render.

## Recording a take

1. Open in Chrome and press **F** (fullscreen), then **H** (Recording Mode).
2. Start your screen recorder (OBS, Windows `Win+Alt+R`, macOS `Cmd+Shift+5`).
3. Press **Space**. The take plays from 0 and freezes on the last frame.
4. Crop the recording to the 9:16 picture.

Playback is deterministic, so every take is identical. Picture is locked to the audio clock, so sound stays in sync.

### Optional: frame-perfect MP4 export

For an exact 30 fps render with no dropped frames (HUD and soundtrack included), you need Node.js and ffmpeg.
The commands below are for **your own computer**. In the Claude cloud container Playwright is already installed globally;
developers there should use the parallel tools in `docs/PRODUCTION_WORKFLOW.md` instead:

```bash
npm i -D playwright
node tools/render-preview.cjs --w 1080 --h 1920 --out renders/what-if-oxygen.mp4
```

## Project layout

The repo is now **one shared engine plus one folder or set of files per film**. A new film reuses the engine and adds its own script, world, HUD text and soundtrack.

Shared engine (used by every film):

```
js/main.js                 SceneManager: renderer, clock, playback, recording, capture; calls the film's FILM hooks
js/config.js               default tunables (a film can override them in its script)
js/core/                   seeded RNG + noise, Timeline/Track, Edit (optional cut of one continuous take), canvas textures, geometry batching
js/camera/                 first-person head (path, bob, breathing, sway, startles) + authored first-person arms
js/fx/postprocessing.js    AO, bloom, tone mapping, vignette, grain, fades; the film supplies the colour grade
js/fx/fog.js               uneven atmospheric haze (installFog)
js/fx/look.js              selective-gloss material rule (+ the oxygen film's grime shader)
js/fx/particles.js         billboard particles (smoke, dust)
js/world/people.js         low-poly people rig + pose library
js/audio/audioEngine.js    offline-rendered, sample-synced soundtrack engine + SoundKit synth blocks
js/ui/storyHud.js          reusable HUD: title, stacked lines, captions, info block, end line
js/ui/devControls.js       playback / scrub / debug / recording mode
tools/render-preview.cjs   frame-exact MP4 renderer (--page picks the film)
tools/stills.cjs           single frames for look-dev / review       tools/contact-sheet.sh  tile stills into one sheet
tools/render-parallel.sh   final render with N resumable workers      tools/render-frames.cjs one worker
tools/render-wav.cjs       the soundtrack as a WAV                    tools/encode-final.sh   one MP4 under a size budget
tools/check-page.cjs       boot + sound check                         tools/bake-soundtrack.cjs  bake the sound into the film
tools/preview-sheets.sh    1 fps contact sheets from rendered frames
tools/new-episode.sh       start a new episode from templates/episode/
```

Film: *How did kids have fun before screens?* (`before-screens.html`):

```
films/before-screens/PLAN.md        shot list, assets, reuse map, historical checks
films/before-screens/script.js      ★ timings, camera, hands, HUD text, every child's performance
films/before-screens/film.js        FILM hooks: builds the sets, lighting switch, colour grade, hand poses
films/before-screens/town.js        the c. 1905 street (houses, porches, fences, trees, lamps, props)
films/before-screens/modernRoom.js  the bedroom (evening and night), its door, the phone, lock screen, curtain shadows
films/before-screens/children.js    period kids on the shared rig (clothes, child actions, throw/catch)
films/before-screens/toys.js        hoops, ball, skipping rope, dust from running feet
films/before-screens/pocket.js      marbles (a small physics sim), the spinning top, jacks
films/before-screens/kite.js        the kite workshop and the kite in flight
films/before-screens/fantasy.js     the imagined castle, knights' gear, the stick sword
films/before-screens/social.js      the long rope, hopscotch, the ball thrown to you, the lamplighter
films/before-screens/parlour.js     the evening parlour, the picture book, checkers, the shadow-picture wall
films/before-screens/audio.js       the film's soundtrack

Film: *What weed-induced depersonalization can feel like* (`depersonalization.html`):
films/depersonalization/PLAN.md       shot list, retention plan, review log
films/depersonalization/script.js     ★ timings, camera, hands, captions, HUD readouts, the friends' clocks
films/depersonalization/film.js       FILM hooks: hand poses (some aimed at the world), the mirror and your reflection, the grade
films/depersonalization/apartment.js  the flat: living room, kitchen nook and clock, hallway, bathroom; your legs
films/depersonalization/cast.js       the friends' looks and actions (on the shared cast rig)
films/depersonalization/audio.js      the soundtrack (a world bus that drifts away, a close "you" bus)
js/fx/mirror.js                       planar mirror (shared)
```

Film: *What if friction disappeared for 60 seconds?* (`friction.html`):

```
films/friction/PLAN.md        physics rules, shot list, hero events, review log
films/friction/slide.js       the slide simulation: oriented-box cars, round props, impulse contacts, kerbs, breakable holds,
                              free-spinning wheels; 240 Hz, run once at load, sampled by time (+ the hill ground and the clocks)
films/friction/scenario.js    who is where and doing what when friction goes: cars, parked cars, people, props, holds, kicks
films/friction/script.js      ★ timings, camera, where your eyes lock on (FR_LOOK), hands, captions, HUD readouts, slow motion
films/friction/film.js        FILM hooks: hand poses aimed at the pole, the drone shots, effects, the grade, your legs
films/friction/city.js        the avenue, the hill and its stepped rowhouses, the junction, street furniture
films/friction/traffic.js     cars and the box truck on the simulation (spinning wheels, jolts, roll-overs when friction returns)
films/friction/props.js       carts, bins, bikes, pipes, cargo, the phone, bollards, rails, falling lamp posts
films/friction/cast.js        people on the shared rig (slips, splits, sliding poses, tumbles)
films/friction/montage.js     the MEANWHILE shots: conveyor, bike, crane, tray, ambulance
films/friction/audio.js       the soundtrack (near-silent sliding; impacts, engines and voices from the simulation)
```

Film: *What if Andromeda collided with the Milky Way overnight?* (`andromeda.html`):

```
films/andromeda/PLAN.md       science rules, time compression, the simulation, the sky, beat sheet, sound, review log
films/andromeda/merger.js     the gravity simulation: two galaxies (halo, disc, bulge) on a decaying orbit, 82 000 test
                              particles; run once at load, deterministic checkpoints, sampled by time
films/andromeda/sky.js        the sky: near light in an all-sky map (3 distance shells + dust), far light as GPU gaussians,
                              the analytic Milky Way band that warps, density-wave arms, star field, haze and extinction
films/andromeda/script.js     ★ the night ↔ simulation time map (AM_TIME), sky tracks, eye-lines (AM_LOOK), camera, hands,
                              captions, HUD readouts
films/andromeda/film.js       FILM hooks: builds everything, aims your eyes and hands, lights the world by the sky, the grade
films/andromeda/overlook.js   the lookout, the park and lot, the valley town, the mountains
films/andromeda/cast.js       the people at the lookout and their sky-watching actions
films/andromeda/audio.js      the soundtrack (Earth sounds and the score kept apart; space is silent)
```

Film: *What if the Moon crashed into Earth?* (`moon.html`):

```
films/moon/PLAN.md       physics honesty, story clock, beat sheet, systems, review log
films/moon/script.js     ★ the story clock (cold open, rewind), the Moon's distance and place, the sea level, surges,
                         tremor, power, camera, hands, captions, HUD
films/moon/moon.js       the hero Moon (procedural map baked on the GPU, detail craters, terminator shadows) and the night sky
films/moon/city.js       the coastal city: harbour, quay, promenade, the hill street, the overlook, night facades, lamps
films/moon/water.js      the sea / flood surface: waves, surge fronts, reflections, murk, foam
films/moon/world.js      boats, cars, debris, emergency lights; what the water carries
films/moon/cast.js       the people (curiosity → panic), new sky-watching and flood actions
films/moon/fx.js         cracks, glass, collapses, dust, fires, the impact
films/moon/audio.js      the soundtrack (Earth sounds and the score kept apart; space is silent)
films/moon/film.js       FILM hooks: places the Moon, lights the world by it, shakes the ground, your hands, the grade
```

Film: *POV: This video is a game. Don't die.* (`game.html`):

```
films/game/PLAN.md       rules, safe zones and touch targets, the score, beat sheet, the fourth-wall levels
films/game/script.js     ★ every beat time, the facility's coordinates, the touch targets, the camera, stillness, speech
films/game/facility.js   the cell and its lifting glass, the two doors, the corridor, the blast door, the core hall, lights
films/game/npc.js        the hero face and five-finger hands, arm IK onto screen points, NPC_AWARE_01 and the technician
films/game/fx.js         world effects: the glass touch, the steam blast, the security drone
films/game/screen.js     screen effects: the full-frame ripple, the crack fixed to the frame, the void, the safe-zone overlay
films/game/hud.js        the game HUD (hearts, rings, choice, hold, roulette, table, score) and the system HUD
films/game/audio.js      ambience, interface and system tones, events, dialogue blips, restrained music
films/game/film.js       FILM hooks: the world clock for RESET—, the composite, the ripples, the grade
```

Film: *What if Killua and Eren spawned in World War II?* (`xover.html`):

```
films/xover/PLAN.md      rules, the map, the shot list (story clock and the cut), hero shots, review log, quality gate
films/xover/script.js    ★ every beat time, the captions, the slow-motion world clock, the cut (CONFIG.edit)
films/xover/world.js     the battlefield: terrain, road, ruined village, fields, trench and bunker, the battery, sky, light
films/xover/titan.js     the Attack Titan: muscle forms on the human rig, the head, mane, teeth and jaw, its movements
films/xover/cast.js      Killua, Eren, the soldiers (helmets, rifles held by two-hand IK) and their actions
films/xover/tank.js      a generic WWII tank: treads, turret, gun, hatch and commander, damage poses
films/xover/fx.js        billboards (smoke, steam, fire, flashes), ribbons (lightning, tracers), sparks, debris
films/xover/action.js    who is where, doing what, at every world time; Killua's strikes and afterimage; every effect
films/xover/shots.js     the camera of every shot (Killua's close, fast, whipping; the Titan's low, wide, heavy)
films/xover/audio.js     the 120 BPM score, the silences, Killua's dry cracks, Eren's thunder, steam, metal and roars, the war
films/xover/film.js      FILM hooks: camera and shakes, bullets and tracers, light flashes, the words, the grade
```

Film: *What happens if you slip and fall?* (`slip.html`):

```
films/slip/PLAN.md       rules, the places, the shot list, the causal chain, hero shots, escalation, sound, review log
films/slip/script.js     ★ every beat time, the captions and readouts, the camera, your hands, the sea level, the wave
films/slip/street.js     the rainy avenue to the sea: wet reflections (planar mirror + puddle mask), rain, cars, quake damage
films/slip/body.js       your legs and shoes (walking, the slip, sitting up)
films/slip/under.js      the underground cut-away (layers, the ring, the pebble and its scale) and the fault (km scale)
films/slip/globe.js      the planet: rings from the city, the rotation tick, the ocean swell
films/slip/sea.js        the seabed (one analytic height field in JS and GLSL), the water, the harbour, the 146 m wave
films/slip/cast.js       people with umbrellas, in the quake, at the seafront, running inland
films/slip/audio.js      rain, the squeak and the thud, the underground pulses, the rupture, the quake, sirens, the roar
films/slip/film.js       FILM hooks: which scene, hands, the quake shake, reflections, the cuts, the grade, the end card
```

Film: *What if air became 10× denser?* (`air.html`):

```
films/air/PLAN.md        the hypothetical, the aerodynamic model and its numbers, shot list, hero events, retention review
films/air/script.js      ★ the story clock (cold open, rewind), every beat time, camera, hands, captions
films/air/physics.js     drag and wind pressure; the throw, the cyclist, the car, the falls, integrated into tables
films/air/city.js        the avenue: café, scaffold, building site, the corner building's billboard; trees that bend
films/air/wind.js        the wind: debris, fabric, the hero failures (bin, umbrella, signs, branch, roof sheet, billboard)
films/air/actors.js      people, the ball, two cyclists, traffic, the coasting car, the swerving car
films/air/audio.js       wind that follows the push, every event's sound, restrained music
films/air/film.js        FILM hooks: story clock, HUD (density, wind, live speeds, the 190 km/h comparison), grade
```

Film: *What if you realized you were in a simulation?* (`sim.html`):

```
films/sim/PLAN.md        the fourth-wall levels, the three visual languages, the clocks, beat sheet, systems
films/sim/script.js      ★ every beat time, the world's clocks (repeat, pause, rewind, restart), camera, hands, captions
films/sim/city.js        the sunny avenue: shops, the café and its awning, the stone wall, trees, the bus stop
films/sim/actors.js      traffic (the red sedan that freezes), the bus, the cyclist, people, the dog, pigeons, the ball, the cloud
films/sim/aware.js       NPC_AWARE_01: the hero head (eyes that aim at the lens, lids, brows, lips), arm IK, his performance
films/sim/glitch.js      wireframe, debug labels, LOD pop, flat tree, checker, the ripple, the crack and the void
films/sim/audio.js       the world's sound on its own clock (repeated, paused, reversed, replayed) + the film's sounds
films/sim/film.js        FILM hooks: the fake pause, the exact replay of the opening, the composite, the interface, the grade
```

Film: *What if oxygen suddenly disappeared?* (`index.html`):

```
index.html                 page + HUD markup + script order
style.css                  9:16 stage, HUD, dev controls
lib/three.bundle.min.js    Three.js r186 (+ BufferGeometryUtils, RoundedBoxGeometry) as a classic script
js/config.js               global tunables (camera height, walk speed, bob, fov, render settings…)
js/scene/script.js         ★ THE DIRECTOR'S SCRIPT — every timing, camera move, HUD text, vehicle and person
js/scene/film.js           FILM hooks: which systems make up the world, update order, the scene on screen, colour grade
js/core/                   seeded RNG + noise, Timeline/Track, procedural canvas textures, geometry batching
js/world/environment.js    sky, sun, street, buildings, shops, trees, props, construction site, grill cart
js/world/kinematics.js     vehicle motion as pure functions of time ("stop here" → solves start position)
js/world/vehicles.js       car/bus/motorbike models + TrafficSystem (sputter, coast, brake lights, hazards)
js/world/people.js         low-poly people + procedural poses (walk, stumble, kneel, sit, lie…)
js/world/aircraft.js       the gliding airliner (spline path, bank, gear down, battery strobes)
js/world/earth.js          the closing Earth shot (continents, clouds, atmosphere, night lights)
js/fx/particles.js         flames, sparks, smoke, exhaust puffs, birds, dust motes, impact dust column, ringing phones
js/fx/postprocessing.js    contact-shading AO, tone mapping, grade (desaturation that spares the fire), vignette, grain, hypoxia tunnel vision
js/fx/look.js              selective-gloss material pass + world-space grime shader
docs/art-direction.md      reference calibration report + style rules for the rest of the video
js/camera/cameraController.js   first-person head: path + bob + breathing + sway + startles + shake, kneel/fall, cinematic pull-back
js/audio/audioManager.js   fully synthesised soundtrack, rendered offline and kept in sync
js/ui/hud.js               top-left O₂ block, time-without-oxygen counter, title, one caption at a time
js/ui/devControls.js       playback / scrub / debug / recording mode
tools/render-preview.cjs   optional frame-exact MP4 renderer
```

**To retime or restage anything, edit `js/scene/script.js`.** Each vehicle there says where it should end up (`stopS`) and how hard it brakes. The code works out where it has to start. A built-in check warns in the console if two cars would overlap.

## Science notes (what the simulation assumes)

These were checked by an independent science review pass; see the review summary in the session.

- Only **molecular O₂** vanishes. Water, rock, concrete and the oxygen inside your body stay where they are. Oceans stay. Buildings stand.
- **Air pressure drops 21 % instantly** (the molecules vanish where they are, p = nkT). It then settles toward −23 % (O₂'s share of the air's mass) over the next minutes as the lighter column re-settles. That's like jumping to roughly 2 km altitude in a second; water would boil at about 93 °C.
  - **Ears pop** (air trapped in the middle ear pushes outward).
  - **There is no boom**: O₂ vanishing everywhere at once creates no pressure wave. The thump is inside your head.
  - The sky gets slightly darker and deeper, since O₂ does part of the Rayleigh scattering.
- **Flames go out at about 15 % O₂**, before the counter reaches zero.
  - Hot coals keep glowing (hot is not burning). They turn from bright orange to dull red within seconds.
  - The grill throws *white* smoke: fat keeps breaking down on the hot metal without burning.
  - A lighter still sparks, but nothing catches.
- **Combustion engines die while O₂ falls through about 14–5 %**. No backfires happen after zero.
- **Battery-powered things keep working**: brake and hazard lights, the bus LED sign, the car alarm, the electric car, the scissor lift and the cordless grinder.
- **Grinder sparks**: bright, branching sparks are steel *burning* in air. Without O₂ they become short, dull bits of hot metal.
- **The power grid fails within seconds** (here about 4 s after zero). About 60 % of electricity comes from burning fuel. Gas turbines flame out and coal boilers lose their fire; frequency collapses faster than load-shedding can react, and the nuclear, hydro and wind plants trip too. Traffic signals with battery backup fall back to flashing red. *To keep mains power on anyway, set `grid: { fail: null }` in `js/scene/script.js`.*
- **Hypoxia**: breathing O₂-free air pulls oxygen *out* of your blood. There is **no feeling of suffocation**, because the urge to breathe comes from CO₂, which still leaves normally. Resting adults stay functional for roughly 10–15 s and black out at about 15–25 s. Someone working hard (the lift worker) goes first, at about 10 s.
- **Holding your breath buys time.** Each breath of O₂-free air washes oxygen out of the lungs and reverses the flow out of the blood. Stop breathing and that washout stops; the body then only burns its remaining stores (lungs, blood, tissue), so the viewer stays conscious about half a minute longer. What ends it is CO₂, not oxygen: it builds up until the chest spasms and the body forces a breath, which drains what is left within seconds.
- **The airliner**: jet engines are combustion machines, so they flamed out at ~14 % O₂. A jet that low (on final approach) glides down in under a minute. You hear fans windmilling and air, not engines. **No fireball** on impact, because the fuel cannot burn: a dust and debris column instead. Its sound arrives 1.5 s after the picture (510 m at 343 m/s). Nav lights and strobes run on battery. There is no contrail (contrails are exhaust).
- **Phones, signals, alarms** keep working on batteries. **City lights** on Earth's night side go out in waves as grids collapse; some backup lasts a little longer. **The sky stays blue**: nitrogen still scatters blue light.
- **Lighters**: a piezo lighter still makes its electric spark, but the gas can't light. Flint (ferrocerium) sparks only shine by burning, so they go dim.

## Possible follow-ups

- **Part 2 hook:** the ozone layer can't be rebuilt without O₂, so UV-C reaches the ground within hours.
- **Alternative ending** (fiction, from the original brief): back on the collapsed POV, the O₂ readout flickers 0.0 → 0.1 → 0.3 % and you hear a sudden breath — "Why is oxygen coming back?"
