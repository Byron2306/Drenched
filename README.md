# Drenched · R44E Last Call for Coffee

### R44E · Local cast

The Dive keeps its regulars and puts the backstage crew on stage. The Manosphere seats delegates by hall. Combat abilities no longer decide who wears the purple megaphone costume. Role-based dialogue, Book of Burn challenges and portraits follow the actor, including visitors. This pass reuses existing performances with selective pitch and timing edits.

Run `python tools/campaign.py --casting` for spawn clearance, character assignments and debate clip references. Run `python tools/audio.py` for decoded speaker and mixer checks.

Campaign selection uses the original comic illustrations for all 25 venues. Mission briefings retain their cinematic frames.

The title and selectors adapt to installed fonts and available space. Run `python tools/layout.py` with Playwright to check menu layouts.

The title has a new instrumental theme. If the browser blocks autoplay, select **Play Theme** or interact with the menu. **Settings → Music** controls the volume. The track pauses for the Book of Burn, the opening, mission briefings, gameplay and endings. Returning to the title resumes it unless you paused it yourself.

Negative Space now uses a continuation of Roxy’s opening voice session. The existing script and four timed cues are unchanged.

To check the loop, music slider, cutscene transitions, agency audio and return to title, run `python tools/title.py chromium` from the project root. Substitute `firefox` or `webkit` for the other engines. Append the path to the standalone HTML to exercise its embedded audio.

# Drenched · R44 Break the Bloody Thing

Intro, briefing, Book of Burn and ending clips now disconnect their audio nodes on exit, even if skipped before loading. The last clip closes the cinematic AudioContext. The gameplay mixer stays independent. The save format and embedded assets are unchanged.

### Reproduce the checks

Run the full suite in sequence with `python tools/release.py Drenched-R44.html` after building the offline file. The runner stops on the first failed check.


Run from the repository root with Python Playwright and the corresponding browsers installed. For this build, use one live game instance at a time.

- `python tools/endurance.py chromium 3` runs three assisted campaigns in the same tab. Each uses the real results screen, level start, inventory handoff, briefings and credits shortcut. The runner skips scenes, advances the simulation in steps, replenishes health and deals scripted damage. It never imports a checkpoint or reloads the page. Island voting can put either the villa or the lagoon first. The runner follows the actual vote and alternates its own ballot.
- `python tools/standalone.py Drenched-R44.html` builds the offline game. Use `python tools/live.py Drenched-R44.html 2` to exercise each opening with standard keyboard inputs on Absolutely Fucking Not. These fights end on pause or player death.
- `python tools/presentation.py` and `python tools/transfer.py Drenched-R44.html` check menus, scripts, HUD, offline export, web import, reload, re-export and undo. Set `WEBKIT=1` or `FIREFOX=1` for the other engines.
- `python tools/audio.py` checks playback, mixing, direction, beat timing and immediate release of 50 aborted clips. The tests use isolated browser profiles.

### Release evidence · 2 January 2027

The initial R43B stress run crashed three headless Chromium targets while several instances ran concurrently. Those openings were Corporate Culture, Splash Damage and Influencer Island. The shared host was under load. The cause remains unresolved. The listener fix addresses a separately reproduced leak. Parallel offline stability, hardware-accelerated rendering, physical devices and a human campaign clear remain open.

The final R44 endurance run reached DECAF three times in one Chromium page with 75 stage clears, 72 verified handoffs and both island orders. The 66,567 simulation steps are accelerated. Timers, cutscenes and audio do not run for a full campaign in real time. Results are sampled after garbage collection at each ending.

| Metric | Lap 1 | Lap 2 | Lap 3 |
| --- | ---: | ---: | ---: |
| R43B listeners | 153 | 184 | 215 |
| R44 listeners | 105 | 105 | 105 |
| R43B DOM nodes | 1,376 | 1,439 | 1,502 |
| R44 DOM nodes | 1,296 | 1,297 | 1,297 |
| R44 used JS heap in bytes | 7,010,980 | 7,367,520 | 7,295,404 |

Heap figures exclude native allocations, decoded media and GPU memory. In an isolated 128-clip skip probe, disconnecting nodes alone still left detached audio elements. Closing the idle graph eliminated those retained elements.

A single offline Chromium session ran input-only fights at all 25 openings on the hardest setting, with 23 pauses, two player deaths (Splash Damage and Spin Cycle), and no reported page errors or crashes. This run used the intermediate R44 build before the final audio-context cleanup. These are short encounters, not unassisted level clears.

The final build repeated those three affected openings in a single offline session without a crash. Chromium 133, Firefox 153 and Playwright WebKit 26.5 passed the presentation and save-transfer checks. Playwright WebKit is a stand-in for browser-engine testing. Safari and mobile hardware remain unverified.

The final regression pass covered 157 save checks, 84 attack telegraph checks, 27 targeted combat checks, 2,020 animation samples, 1,023 enemy visibility checks and 1,200 wall sweeps. No sampled visible enemy disappeared. The occlusion test had just one qualifying fully blocked sightline. Two concurrent final-build Chromium jobs (balance and hardest staged combat) crashed during the parallel run.

Both jobs passed when rerun serially. Across three difficulties the staged combat tests covered 129 encounters, including 54 boss scenarios, with no sampled actors in solid tiles. These tests exercise short fights and do not establish that players can beat every boss.

# Drenched · R43B Final Cut

Choose **Campaign** to browse 25 venues by act. Use the arrow keys to move between cards and Enter to select one. The strip tracks clears at the selected difficulty. **Credits** shows the team without spoiling the finale.

**Intro and briefings** have timecodes, previous and next shots, and a **Script** view. Select any line to cue it, then press Play. Left and right step between shots. Escape skips the opening or backs out of a briefing. The finale has a progress bar and a shortcut to the credits.

Under **Settings**, turn on directional sound captions for positional effects and attack warnings, solid caption backgrounds, a larger sight or a steadier weapon. You can hide control hints and switch Tab from hold to toggle. The pause screen shows your location and objective. All six switches travel with an exported profile.

Run `python tools/presentation.py` from the project root with Playwright Chromium installed. Set `FIREFOX=1` for Firefox, or `CHROMIUM` for a custom Chrome executable. Set `SHOTS` to an existing directory for screenshots.

## R43A Save Yourself

Open **Settings → Saves & backups** on the title or pause menu. Select a venue and replay mode first to inspect its current checkpoint and restore the previous one. Pause saves immediately. Extra checkpoints run every minute by default, outside duels, rides, slides and dives. Turn them off in Settings to keep only event and pause saves.

**Moving a run.** Export JSON before changing browser, computer or offline filename. Open the new build, import the file and check the venue and badge summary before confirming. Import replaces all Drenched modes, checkpoint slots, best times, badges, Book of Burn and preferences in that browser origin. It reloads the game. Undo import swaps back to the previous profile. Backup files include the current valid checkpoint per slot. Local recovery copies are not included. Daily saves retain their UTC date.

**Recovery.** Old R12-format saves are still read. New records carry a checksum for accidental damage. A bad current record falls back to its previous copy if available. A storage error keeps a session copy for export. Do not close the tab until you have the download. Import needs enough free local storage for the undo copy. Only import files you trust. Checksums detect corruption and do not authenticate the file.

**Regression tests.** From the project root with Playwright installed, run `python tools/campaign.py --saves` in an isolated browser, then `python tools/campaign.py --telegraphs` and `python tools/campaign.py` for assisted progression. Run `python tools/standalone.py Drenched-R43A.html` and `python tools/transfer.py Drenched-R43A.html` for a download, independent local web origin, import, reload, re-export and undo. Set FIREFOX=1 for the Firefox transfer run.

## Drenched · R42B The Sound of Violence

Enemy voices follow the speaker as you turn. Listen for the descending boss warning, projectile launches, breaking cover and impacts. Roxy, radio calls and the Book of Burn stay centred. In Settings, **Centre directional sounds** keeps positional cues in the middle while preserving range and wall filtering. Music, voices and effects retain independent controls.

## Audio engineering

- All 641 existing audio assets were analysed with FFmpeg EBU R128 and true peak measurement. Playback trims target −15.5 LUFS for 28 music files and −18 LUFS for dialogue before the bus mix. Peak and gain limits take priority. These are per-file adjustments, including multi-line banks. No stems, voice takes or timing were replaced.
- Speech lowers the music and effects temporarily. Silent caption cues and a muted voice channel release the mix. A separate media graph handles intros, briefings, ending and replays while gameplay audio is paused.
- The combat mixer uses dialogue presence EQ, independent dynamics and master compression with headroom. Spatial effects use stereo panning, distance and line-of-sight filtering. Moving speech updates at most 20 times per second. The boss cue bypasses wall filtering and repeated impact suppression.
- Run `python tools/master.py` from the repository root to regenerate the trims JSON for the constant in src/sfx.js. Short effects use manual gain choices because integrated loudness can miss very short transients.
- Run `python tools/audio.py` with Playwright Chromium to exercise a cinematic file, a streamed track, a decoded beat track, speech ducking and release, stereo direction, obstruction, centred cues and a simultaneous-effects peak test. The test uses real game audio. It does not certify every mix or substitute for listening on different speakers.

## Drenched · R42A Running Water

The loader looks ahead ten images. World sprites read directly from the atlas, expanded venue art expires at transitions and the HUD caches up to 96 short labels. The renderer writes depth in column order. An 80 ms hitch advances combat twice by 40 ms each. Longer stalls get at most two 50 ms steps and hiding the tab pauses play.

## Reproducing the benchmark

Run `python tools/perf.py > current.jsonl` from the project root with Playwright Chromium installed. Pass a previous main.js path for the reference run. The harness serves files locally, stubs sound and renders 42 frames at each of 25 starts. Compare the nine pixel checksums per venue. Art sizes count typed arrays and estimated RGBA canvas storage reachable from the art and surface tables. Browser image caches, audio and GPU allocations are excluded.

In one consecutive R41B / R42A pair, local readiness was 4.15 / 3.06 s, median first render 53.9 / 45.3 ms, median subsequent render 6.9 / 5.6 ms and p95 subsequent render 23.9 / 16.0 ms. Median sampled art buffers were 37.9 / 27.7 MiB. All 225 checksums matched. Shared host load varies substantially. A separate R41B run measured 5.3 ms median and 16.1 ms p95, so a sustained frame rate gain is unconfirmed.

Run `python tools/campaign.py --pacing` to test timing and pause, plus `--visibility` and `--animation` separately for sprite coverage. With no flag this is an assisted progression test.

## Drenched · R41B No Cheap Shots

The top warning strip shows the incoming attack, its source relative to Roxy and a shrinking timer. FRONT, BACK, LEFT and RIGHT tell you where it comes from. A short metallic cue accompanies visible wind-ups. Look for COUNTER / HIT after a recovery, or use the pump or a burn when the boss braces.

- Hold Z or focus to brace against the Admiral's surge. That also opens a gap in the lobster volley. The Captain and Admiral have to restart their wind-up after losing sight of you.
- The Conductor calls out the gap in the ticket wall. DJ Catfish's warning counts down on the music transport. Watch for the speaker cycle at the wedding and the ember ring in Hell.
- Leave Julian's marked spot and move down the centre gap in the fan. The Ex Factor spaces the supporting volleys and grants 18 / 12 / 6 HP after each of the first three exes on the three difficulties, except in Glass mode. Eligible weapons also recover some water.
- HR, The Ex Factor, Influencer Island and The Manosphere show rings at the actual radial damage boundary. Each boss projectile fan can only connect once. Separate attacks, contact and environmental damage still count.

## Verification

Run `python tools/campaign.py --telegraphs` for 84 staged checks covering all 18 leads, including warnings, a double-contact regression, the train gap, the Admiral's brace, Julian's channel and a checkpoint restore. The assisted route checks all 25 venues through DECAF. See the R40D notes for the combat method. The following numbers are aggregate HP lost in separate short aim-assisted simulations, not human clear rates.

| Difficulty | 25 openings, R41A → R41B | 18 staged leads, R41A → R41B |
| --- | ---: | ---: |
| Just Browsing | 24 → 24 | 125 → 122 |
| Bad Day | 95 → 69 | 511 → 438 |
| Absolutely Fucking Not | 343 → 360 | 717 → 540 |

Individual encounters still vary. The Bad Day Ex Factor opener went from 65 damage to 39 and its staged lead went from 58 to 45. The Admiral still did 80 damage in the Bad Day script, which does not brace. Hell rose from 33 to 68 on the hardest setting. Longer human runs and the earlier intermittent headless Chromium crashes remain open QA items.

# Drenched · R41A Git Gud, Princess

On Bad Day and Absolutely Fucking Not, reloading in sight of even one pursuer gives them a chance to close the gap. Squads can cover a flank. Their covering shot locks direction 380 ms before release, so reverse your strafe late in the INCOMING warning. On Bad Day, interrupt early with the pistol or use pump or foam in the last 260 ms. Just Browsing keeps its longer recovery and skips the coordinated orders and boss braces.

Washer, Super Soaker and regular Champagne jets now build the same boss brace as the Hydrant and Fire Hose. Break it with the pump or expose the boss with a burn. The Super Soaker refills in 0.98 s at base speed. Hold Q to charge Champagne without wasting the first round. The charged blast costs eight rounds and reaches 4.4 units, leaving the BFG its 6.6-unit reach. Sprinkler deployment counts as one shot with at most one accuracy credit.

### Combat checks

- Run `python tools/live.py Drenched-R41A.html 1 0 24` with Playwright and Chromium (or set `FIREFOX=1` for Firefox) for real-time opening fights in The Dive and Negative Space. A local server URL also works. The script walks, strafes, fires and reloads through the keyboard, then reads the pause screen. No game state access, gear grants, aim tracking or health overrides. These are fixed inputs, not human playthroughs. Use difficulty 0, 1 or 2 and optional `--photos`.
- `python tools/campaign.py --balance` isolates all 13 weapons with granted gear. Over two simulated seconds the five automatic weapons varied by at most one shot each across 20, 30, 60, 120 and 144 Hz, including rage. Twenty simultaneous one-point washer impacts on an open HR boss removed 20, 12 and 8 HP respectively. The pump broke both active braces.
- The assisted 12-second comparison below uses the scripted targeting and arena setup described under R40D. Values are total HP lost across independent samples. A higher total can come from a handful of dangerous starts. These are regression measurements, not player difficulty ratings.

| Difficulty | 25 starts, R40D → R41A | 18 staged leads, R40D → R41A |
| --- | ---: | ---: |
| Just Browsing | 24 → 24 | 203 → 125 |
| Bad Day | 56 → 95 | 401 → 511 |
| Absolutely Fucking Not | 366 → 343 | 578 → 717 |

The Ex Factor accounted for 65 of the 95 Bad Day opening damage points. Twenty of the 25 Bad Day openings dealt zero damage to the aim-assisted script. Hard-mode boss pressure increased while total opening damage fell slightly. Check these outliers in longer human sessions before treating the curve as final.

### Real-time Firefox samples

Ten short keyboard runs with game audio enabled and no page errors. Cells show remaining HP / soaks on pause. A dash indicates an untested pairing. The wedding and airport runs reached the Supernova and pump respectively. Timing and enemy behaviour vary between runs.

| Venue | Just Browsing | Bad Day | Absolutely Fucking Not |
| --- | --- | --- | --- |
| The Dive | 100 / 0 | 64 / 0 | 84 / 0 |
| Negative Space | 92 / 0 | 65 / 1 | 45 / 0 |
| The Ex Factor | — | 74 / 1 | — |
| Weebcon | — | 56 / 0 | — |
| Wedding | — | 87 / 2 | — |
| Airport | — | 88 / 1 | — |

Headless Chromium crashed intermittently in live runs on this shared host, including on R40D. The cause remains open. The shorter instrumented Chromium checks passed. This pass does not establish full campaign completion or browser stability.

## R40D Combat Check

Bad Day squads can cover reloads and split up under sustained fire. Light shots stop a wind-up early, but a rush or its last 180 ms needs a heavier interrupt. The pump still opens a braced boss. Normal weapon accuracy now excludes blocked boss hits. High hits and jet interceptions use local height on slopes.

Guard crash recovery now runs on all AI paths. Cancelled long wind-ups and thawing no longer play a phantom release. Boss launches spin into their landing frames and reduced motion skips the spin. Close-range projectile art is bounded and oversized foreground decor fades.

### Repeating the checks

Run from the repository root with Python Playwright and Chromium (or set `FIREFOX=1` for Firefox). Run one browser at a time.

- `python tools/campaign.py --combat 1 --snapshots captures` runs 25 opening encounters and 18 staged lead encounters. Repeat with 0 and 2 for the other difficulties. Each fight samples up to 12 seconds of simulation with normal damage and reloads. The scripted player knows enemy positions, uses generated keyboard and mouse events and has near-perfect aim. Lead tests place the player in an arena with pump and hydrant, setting encounter flags. These samples test contact and response, not completion or human difficulty.
- `python tools/campaign.py --regress` checks height, crash recovery, cancellation, immunity, jet limits, pump breaks and finisher frames.
- `python tools/campaign.py --animation` and `python tools/campaign.py --visibility` check isolated poses, angles and collision.
- `python tools/campaign.py` runs assisted progression, replenishing health and using direct attacks and scripted objectives. Sound is stubbed in these checks.

A manual start-to-credits combat run with natural inventory, audio and input timing remains outstanding.

# Drenched · R40C Everybody Moves

Side steps now alternate contact and passing art according to distance travelled. Dodges and flanks use front-facing stances. The 18 campaign leads have new poses for bracing, taking a hit and landing in a puddle. The final two have alternate late-phase poses. Existing transformations, freezes and launched finishers retain priority. The agency team has new get-up and side-run poses, and festival fans play four poses to the music. Reduced motion skips the extra flourishes.

Run `python tools/campaign.py --animation` in Playwright Chromium to exercise the actor renderer in isolation. This stages poses and checks for visible pixels. Inspect the resulting sheet with `--sheet poses.png`. Run the visibility and assisted campaign tests separately for geometry and routing.

# Drenched · R40B Mind the Gap

25 new venue-specific wall panels, recessed upper walls and cornices in tall interiors. The beach pass uses its gold badge. Four small transitions were adjusted at the Dive, resort, Water Works and Negative Space. Routing and movement now compare height at shared ramp edges. Loose pickups and broken scenery no longer snag movement. The Ex Factor checks shutter clearance and forklift movement keeps its wider footprint during forced movement.

Run `python tools/campaign.py --views captures` for four 480×270 views per venue including a high and low approach. The first number in each PNG name is the internal level index. Captures use the live world renderer with a scripted camera and a fresh loadout. The visibility suite also sweeps the player into solid walls and compares step decisions to route heights. Run browser checks separately to limit memory pressure.

# Drenched · R40A.2 Negative Space

Studio walls now end in a cornice and truss above the displays. Nia, Jo, Tess and Rae have individual waiting poses, a short response before moving and separate rear views on the way to the van. The assisted campaign driver uses a fixed random seed for its villa route.

# Drenched · R40A.1 Solid Ground

Full-health medkits no longer block movement. Currents respect walking clearance. Roxy can step out of overlapping scenery, and train hatches and office lifts check their destination. Camera direction is ready for animation on reset and restore. Fixed the Island vote prompt, late water park guidance and electrical cooldown on restart.

## Campaign checks

Run `python tools/campaign.py` and `python tools/campaign.py --visibility` from the repo root with Playwright and Chromium (or set `FIREFOX=1` for Firefox) installed. Optionally set CHROMIUM to the executable path.

The first test drives one assisted route in campaign order, including a save and restore in Negative Space. It uses accelerated movement, restores health, calls combat and some objective functions directly, and checks the next save and venue before resetting each level. A failed path search can mean the test driver needs a waypoint. The second test compares canvas pixels before and after drawing an isolated enemy from multiple angles, checks wall occlusion where available and probes landing and pickup collision. Both use a local page with muted audio and stubbed CSS. They do not establish difficulty, complete visual coverage, or performance on player hardware.

# Drenched · R40A Solid Ground

25 venue panels, revised floors and ceilings, ten return routes, safer shutters and reinforcements. New runs include Blockers, Skaters, Twin Sprayers and Rally Leaders. Interrupt their calls before they finish. Saved encounters retain their existing roster.

# Drenched · R39B Line of Sight

Negative Space now has a freight entrance, breakable darkroom shortcut, offset runway, elevated casting rooms, sunken rehearsal pit and lighting gantry. Look away from the photographer, sidestep the director’s spray and bait the bouncer into a wall. Technicians can raise the alarm until you cut the feed. The four studio roles have dedicated artwork. Press **Tab** to locate the crew and **E** to guide each woman to safety.

Older in-progress agency saves restart at the loading bay with inventory, health, uplink progress and anyone already dispatched counted safe. Enemy positions, damage to scenery and secrets reset for the new floor plan. Other venue save IDs are unchanged.

- `python tools/test_sight.py` checks enemy starts, rendered turns, depth masks, camera clearance and wall collisions. A missing stride flag previously produced an invalid source rectangle during side turns.
- `python tools/test_agency.py` checks the revised map, escape routes, checkpoint migration and campaign handoff.

## Drenched · R39A Running Water

**Negative Space** is chapter 22 of 25, between Influencer Island and The Manosphere. Nia uses the booking calendar to alert Roxy that a modelling agency has locked four women inside and forced them to appear on camera. Previous chapters keep their save IDs.

Spray cameras before the meter fills. Take the runway north and press **E** at the raised control booth to cut the feed and open the partitions. Use **Tab** to find Nia, Jo, Tess and Rae. Press **E** near each woman to guide her out. Stay close to speed up the evacuation or go ahead to clear the next wing. Once all four reach the van, press **E** there. There are three secrets, including a service hatch.

The renderer shares depth calculations across flat surfaces and keeps the slope calculation for ramps. Wet tiles and depth rows reuse bounded storage. Art loads in parallel batches, and concurrent audio requests share the same decode. Original texture resolution, audio assets and mixer settings are unchanged.

## Release checks

Run the Python Playwright scripts with Chromium. Set CHROMIUM to a local browser executable if needed.

- `FULL=1 python tools/test_views.py` samples depth and occlusion at starts and elevation changes. In one headless Chromium comparison against the previous sector renderer, world pixel hashes matched at six venues. The two runs per renderer totalled 9.08 s against 11.06 s over 624 samples each. Wet & Wild and Influencer Island were slower in that run. Timings vary with machine load.
- `python tools/test_lifetime.py` cycles all 25 venues three times and checks pooled water, depth storage and JavaScript heap after collection.
- `python tools/test_agency.py` checks alarm, routes, checkpoint recovery, evacuation and transition into The Manosphere. It moves the player directly to interactions.
- `python tools/standalone.py Drenched-R39A.html` builds the offline edition. Run `python tools/test_briefings.py Drenched-R39A.html` to check the 25 briefings.

## Drenched · R38E Spill the Tea

Listen for three taps when Mia walks out of the Dive. Each of the 24 chapter briefings pairs a message, document or private note with the original spoken tape. The messages are written clues. The chapter controls still let you skip straight to combat.

After Hell, press **E** or choose **Cut feed** at the desk. Space pauses the film, arrows move between shots and Credits skips ahead. Stay through the credits for Biscuit. Finish Hell to save **Side B** in **J → Roxy’s tapes**. The latest finish remembers the graveyard ward, Hell statistics and your Book totals. A Daily Grind receipt adds a scene.

The finale includes four new illustrations and twelve new Roxy recordings. Run `python tools/test_side_b.py Drenched-R38E.html` for the offline ending test. It seeds a temporary browser profile with a completed run.

## Drenched · R38D Mouth Almighty

Press **G** on a heckler, then **T** when a witness is nearby or a rival returns. Match one of three lines to his weakness within five seconds. A public walkout can draw another heckler into the argument. Press **G** to answer him. Miss and up to two mates rally.

Open **J → Hot mic** for the last twelve exchanges, including your misses. The journal counts sixteen finishers across eight personalities. Roxy has 24 new recordings including eight witness replies. All 24 boss debates pair spoken claims with Roxy's answers. Nine use dedicated debate banks and fifteen draw on existing character clips. Closed cases replay their final exchange. Fourteen ambient replies in The Manosphere remain subtitled only.

Run the Playwright scripts in `tools/test_mouth.py`, `tools/test_burn.py` and `tools/test_debates.py` with `CHROMIUM` set to the browser executable.

## Drenched · R38C Moist

Shoot a blue tank to knock nearby hecklers back or a pink one to cover them in foam. One Squirter hit starts a leak. A second hit or a Pump blast ruptures the tank. Clear lines of sight let the pressure break nearby glass and set off more tanks. Wrecks are walkable. Boss shields and campaign objective counters stay separate.

Fresh starts place five tanks per venue. Existing mid-level saves retain their original layouts. Water leaves reflective patches that dry in about seven seconds. Glass, paper, metal and wood break into different debris. Look for alternating twin jets, a five-way Pump fan, a pulsing hose, a charging BFG and a wobbling explosive duck.

Run `CHROMIUM=/path/to/chromium python tools/test_moist.py` with Playwright. The scripted sweep checks placement, damage states, wet floor expiry, collision removal, save restoration and weapon rendering. Output goes to `VIEWS` (default `/tmp/moist`).

## Drenched · R38B Losing Face

Catch a heckler mid-boast with G. Each of the eight Book of Burn personalities has a smug and a mortified portrait. Boss exchanges use the boss's own frames. The three original Dive hecklers and four Hell enemies have 28 additional full-body frames for gloating, laughing, humiliation and water impacts, including their appearances as delegates.

The campaign shares new movement, anticipation, recoil and defeat animations. A spray knockout sends a souvenir bouncing across the floor. A verbal knockout gives the victim a beat to register the insult before turning tail. Reduced motion disables the new bounce, lean and flying props.

Run `CHROMIUM=/path/to/chromium python tools/test_cast.py` with Playwright to exercise scripted reaction frames and walkouts in all 24 venues. Sprite sheets for inspection are written to `VIEWS` (default `/tmp/cast`). The tests for combat, debates and burns cover the underlying mechanics.

## Drenched · R38A Pretty When You're Angry

All 24 venues have their own wall artwork and lighting palette. Light spills from fixtures, props and wall plaques. Exterior walls use fixed rooflines, with continuous trim across the entrances at The Dive, Spin Cycle and The Daily Grind. Sprite clipping now handles short walls with sky behind them, and directional animation frames sit on the same ground line.

Run `FULL=1 CHROMIUM=/path/to/chromium python tools/test_views.py` with Python Playwright installed. This samples the spawn and representative entrances, exits, slopes and steps in each venue, checks depth coverage, exercises movement and tests split sprite visibility. Opening images go to `VIEWS` (default `/tmp/views`). Inspect the images as well as the numbers. A complete depth buffer can still contain a wrong surface.

## Drenched · R37 Get Good, Sweetheart

On Bad Day, visible groups react to repeated strafing, retreating, standing still, spraying and reloading. On Absolutely Fucking Not, up to three attackers can also coordinate without waiting for a habit. They commit to a destination or firing angle at the warning. Change direction, get behind cover or interrupt the enemy marked INCOMING. Reads decay during play and reset on a new level or checkpoint restore. Just Browsing keeps the gentler solo AI.

The hydrant and industrial fire hose share a boss brace on the two higher difficulties. After 11 points of stream damage on Bad Day or 7 on the hardest setting, sustained jets only chip away at the guard. Let the stream cool for 1.35 or 1.85 seconds, land a pump hit, or win a G exchange to reopen the target. When RETURN FIRE appears, dodge or get behind a wall. Orange-ringed shots punch through a continuous stream. Existing arena objectives and shields still apply.

Run `python tools/test_combat.py` with Playwright and CHROMIUM set to the browser executable. The test checks attack reads, cover, counter timing and the 24 debate opponents in scripted combat setups.

## R36 Emotional Damage

Open **J → Repeat offenders** to see who remembers you. The first regular of each personality you confront per venue can carry a grudge into another venue. Each file keeps the last successful line, location, witnesses, wins, walkouts and misses on this browser. Reusing the remembered line on the first exchange gives him a dodge. Boss debates stay separate.

During **G**, press **R** when prompted to interrupt a wind-up, retaliate, follow a successful opener or settle a grudge. You get up to four seconds. A nearby witness with a clear view switches the selection from private digs to public takedowns. Land one to unlock the recording. Outside an exchange R still reloads. Use **V** instead to build a two-line combo.

A bruised ego can send Brock charging, make Trent retreat, or get Declan calling reinforcements. Keep an eye on who’s watching. A walkout leaves nearby witnesses laughing and vulnerable.

## R35 On the Record

Roxy's last shift at the Dive opens a new 72-second cut. Each of the 24 illustrated chapters runs for 20 seconds. Roxy tells you why she's there before the route briefing. Skip to the objectives or enter immediately.

**J → Roxy’s tapes** replays visited chapters in campaign order. A venue receipt unlocks a handwritten note and removes a decoy in that venue's last debate round. A check or cross beside an answer records your own previous experiments. Boss files replay the winning punchline after a verbal knockout. The final credits return to the Dive.

## R34.2 The Last Word

**J → Boss files** tracks 24 opponents. Aim at a boss and press **G** once per round. Choose an opening, answer the rebuttal, then use their own receipt to deliver the last word. You get 10 seconds per exchange and 12 on the final choice. A miss brings their next attack forward. Winning two exchanges reveals their receipt, or you can investigate the venue early. Boss shields, phase changes and arena objectives still apply. At full Patience **F** spends your snap to win the current exchange.

Roxy has 72 spoken choices across the three rounds, including five returning lines. All 24 opponents speak their boasts. The nine newly voiced bosses also panic at the receipt, heckle a miss and protest their defeat in their own voices. Run `python tools/test_debates.py` with Playwright and Chromium (or set `FIREFOX=1` for Firefox) for the encounter checks.

**G** on a visible enemy opens a seven-second choice. **G** on a heckle opens a five-second reply. Combat runs at 15% speed during a choice. Challenge clocks keep ticking. Use the wheel and left click or number keys. Right click or G backs out.

**J** pauses and opens the Book of Burn. Eight profiles record successful and failed experiments in browser storage. After learning two profiles including the target, highlight an opener and press **V** to add a punchline. Find a secret or break three objects for a venue receipt. The 24 receipts unlock eight shared evidence lines. At full Patience, **F** in an exchange snaps.

A comeback, a matching receipt or two different successful burns can send a regular fleeing. Repeats within 22 seconds provoke a counter. Watch the badge types when baited. A boss burn deals damage through the existing encounter rules and temporarily defeats hydrant bracing. Break scripted shields as usual. Normal and hard bosses brace after three hydrant ticks. Release the stream for 0.85 seconds to reset it.

Hard mode adds pursuit during refills, spotters, flanking, some predictive projectile attacks and resistance to interruption during wind-ups. Regular enemies get extra health on a fresh hard start. Restored checkpoints retain their saved health.

Run `python tools/test_burn.py` with Playwright Chromium for combat and notebook checks.

## R32.2 Brief Encounters


All six opening beats are voiced. Each of the 24 chapter cards plays an eight-second Roxy briefing with comic art, the entrance and a local enemy. The objective text stays visible. Pause, skip or replay the briefing, or enter immediately with Let’s Go. Continue bypasses chapter cards. The Voices and Reduce Motion settings apply.

Build with `python tools/standalone.py Drenched-R38E.html`. Run `python tools/test_intro.py Drenched-R38E.html` and `python tools/test_briefings.py Drenched-R38E.html` with Playwright and Chromium (or set `FIREFOX=1` for Firefox).

## R32.1 First Warning

The first standard campaign start at The Dive opens with a 21.5-second motion comic. Use **Intro** on the title screen to replay it anytime. Space pauses, arrows change shots and Escape skips. The short uses existing game recordings, respects the mixer and reduced motion, and pauses in hidden tabs. Continue and challenge runs bypass it.

Drenched starts fresh profiles at The Dive. WASD moves, Shift sprints and the mouse aims in both axes. Left click sprays, R refills and the wheel switches unlocked weapons. Press E near a labelled control. Hold Tab for the map and follow the yellow labels. Elevated landings are blue and ramps are teal.

## R32 · Replay

Open **Replay ★** on the title screen for the 26 achievements and mode selection. Switch back to Campaign there. Checkpoints and best times are separate for each mode. Achievements are shared. Use the same browser and origin for saved progress. Local HTML files can have separate storage for each path.

- **New Game+** unlocks when Hell is cleared. It recognizes an existing Hell best time. Start with all 13 weapons. Standard enemy attack timers advance 25% faster and every third regular starts with two extra HP.
- **Glass Cannon** gives you the arsenal and one hit. Even the graveyard ward cannot revive you.
- **Last Orders** gives you 90 seconds per venue and five seconds for each soak. Pause freezes the clock.
- **Short Fuse** starts with full patience. Gain patience twice as fast, take double damage and get four seconds per meltdown.
- **Daily Double** picks one venue by UTC date on mode selection or reload. Bring every weapon, beat the Last Orders clock and take double damage. Results are local.

The outdoor renderer now matches wall heights to neighboring entrances. The Dive, Spin Cycle and coffee terrace share a continuous fascia across their entrances. Enemy frames use atlas coordinates, with prop canvases released between venues and a single active panoramic background.

Run `python tools/test_replay.py` and `python tools/test_exploration.py` for replay and sightline checks.

## R30 · One Last Encore and R31 · Hell Hath No Fury

The campaign runs through 24 venues. Pick **Campaign → Encore** to jump to the last two. Continue from The Manosphere to keep your arsenal. The final portal carries your gear and difficulty into Hell.

- **The graveyard** has two ways to earn a single revival at 35 HP. Escort the Rose spirit to the vigil or light the band's three memorials with E. Ash and Edgar know where to look. Watch for pink lights before Count Encore teleports.
- **The skull gate** remembers which two seals you broke. The Styx extends fire interception from four to six tiles. The forge cuts the corners off each boiling patch. The drum kit clears hostile shots every six seconds in the arena.
- **The Dark Roast** marks your position before boiling it. Step off or spray the glowing rune during the wind-up to interrupt him for eight damage. Spray into the gaps in the last phase to clear incoming embers. Collect your order at the north counter with E.
- **Curtain call** follows the spoken lines automatically. Credits skips the conversation. View Results exits at any time.

## R29.17 · Balanced Breakfast

Choose a difficulty before starting a level. Continue restores the saved difficulty. New groups stagger their opening attacks. Difficulty changes pursuit, recovery between hits, enemy attack intervals and refill speed. Easier settings allow extra time in Island trials and space out factory batches and convention security waves.

Top up early with R or stand in a pool, water channel or flooded area marked by the game for a 30% faster refill. Every third regular knockout in a chain returns 40%, 25% or 13% of tank capacity on the three difficulties, rounded up. This applies to tanks with at least four shots outside rage and refills. The bazooka, duck and BFG take longer to fill.

## R29.16 · Make a Splash

Use Campaign to browse 24 illustrated venues, ending with the two Encore venues. Best times follow the selected difficulty. Return to Title from pause to change venues after saving. Settings keeps mouse, sound, motion, caption size, reticle and automatic refill preferences in this browser. The title spray stops while playing. B equips the duck, C selects Champagne Supernova and H selects the fire hose after pickup.

## R29.15 · She Said No

Derek speaks on air. Dean and Julian send eight recorded voice notes between them. Fourteen late-game encounters pair existing heckles and retorts. Slams, glass, secrets, low health and sustained hose hits can trigger short reactions when the dialogue channel is free. Of 537 indexed lines, 523 have recordings. The fourteen Manosphere replies are timed captions. Separate HUD jokes and comic text remain text.

Run `python tools/test_dialogue.py` to decode the recorded lines, `python tools/test_frontend.py` for the campaign handoff and settings checks, and `python tools/test_exploration.py` for difficulty and route tests.

## R29.14 · Maximum Saturation

Pick up the Industrial Fire Hose at FÜKKEA and select it with H. Hold left mouse for a five-stream fan. Hold right mouse while firing to concentrate the jet. Watch the needle and the bar turn gold. At full pressure the jet punches through adjoining panes and kicks Roxy backwards. Line up a wall or a desk behind someone for a collision bonus. Every stream stops at the first target, so shoot the cover first.

Weapons now spring back with different weights. The BFG kicks on release. Droplets bounce on impact, wet streaks run down walls and breakables shed fragments. The simulation caps particles at 144 and wet marks at 28. Run `python tools/test_exploration.py` for hose and campaign regression checks.

## R29.13 · Wet Work

Ten sprite sheets add side and rear views to 101 cast entries, including the convention delegates’ home casts. Left-facing movement mirrors the right profile. The Dive trio and four Hell enemies also have a second profile stride and a three-quarter rear pose. Others use a single profile and rear pose with movement-driven timing. Attacks turn toward the player, brace and release. Look for flying hats, spinning halos, stars and a very undignified bubble bounce.

The standalone packer now converts inert asset blocks to local blob URLs. Changing venues releases expanded map textures and keeps only shared sounds and the current voice bank, with uncommon lines loaded on demand. Music streams through the mixer except for the festival beat tracks, which use the audio clock. Run `python tools/test_wet_work.py` to exercise all 24 audio banks and five repeat visits in one browser session.

## R29.12 · Under Pressure

Short outdoor barriers now have textured tops. Look across the Styx to see the opposite bank, or aim over low cover with direct jets. Movement and closed gates still use the solid grid. Enemy strides now track movement, attacks have a follow-through, and hits add recoil and dripping water. The existing defeat frames settle at ground level. These visual states do not change combat timers or the save format.

Run `python tools/test_exploration.py` for the camera sweep, Styx depth and shot checks, animation states and campaign routes.

## R29.11 · Excess Baggage

Each of venues 14–16 has seven secrets. Look for cracked panels and a hidden passage. Older checkpoints for these three venues restart at the entrance with gear and difficulty preserved. New Roxy lines appear as captions.

* **Final Call** has 40 enemies. Explore Lost Property below departures or grab the Fast Pass with **E** in the southeast lounge. Once A7 changes your gate, the pass opens an elevated express belt that ignores the captain’s reversals. Shoot loaded carts to clear a lane.
* **Ship Happens** has 40 enemies. Search the lower laundry for a stranded rubber duck. Rescue it with **E** for 25 health and a wider escape window. Once the crew launches you can leave the Admiral raging on deck. Shoot the drinks carts on a roll and watch for spilled cocktails.
* **Feedback** has 42 enemies. Search the raised galleries and merch deck. Shoot speaker cabinets on green for a bigger blast. At the drum riser northwest of Thrash, press **E** on four separate green beats to substitute for the Rave dive. Thrash still requires a dive.

## R29.10 · Crash the Party

Water Works starts with 37 enemies. Wet & Wild and Till Death Do Us Part start with 39 each. Each map has seven secrets, counting the two-way shortcut. Roxy’s new reactions are captions. Earlier checkpoints for these three venues restart at the entrance with your saved weapons and difficulty.

## R29.9 · Out of Office

Grounds for Divorce (The Daily Grind), WeebCon and Corporate Culture start with 33, 38 and 40 enemies respectively. Each has seven secrets. Explore the cold store, photo loft and office service corridors for hidden caches. Roxy’s new reactions appear as text. Older mid-level saves for these three venues restart at the entrance with weapons and difficulty intact.

## R29.8 · Public Nuisance

Retail Therapy, Splash Damage and No Rep each start with 34 enemies and have six secrets. Mid-level checkpoints from older builds in these three venues restart at the entrance with saved weapons and difficulty. New reaction lines appear as text during play.

## R29.7 · Opening Acts

The opening venues have 26, 26 and 27 starting enemies and five, five and six secrets respectively. Existing in-progress saves in these venues resume at the new entrances with inventory and difficulty intact. New checkpoints keep the jukebox, moving laundry and set list state.

## R29.6 · Hellbound

Off the Rails, One Last Encore and Hell Hath No Fury start with 25, 29 and 37 enemies respectively. Each has six secrets. Old mid-level saves for these three maps restart at the entrance with your arsenal and difficulty. The graveyard and Hell remain separately selectable finale previews.

## R29.5 · Hostile Takeover

FÜKKEA starts with 32 enemies and six secrets, Match HQ with 32 and five, and The Manosphere with 36 and six. Pre-R29.5 mid-level checkpoints for these three maps restart at the entrance with the saved arsenal and difficulty. Other maps keep their existing checkpoint rules.

## R29.4 · Off Script

Choose Unsubscribed for a moving target and 38 enemies, The Ex Factor for a rescue, or Influencer Island to change the route by voting. Tab shows objectives. Look for green SPRAY panels along the way.

## R29.3 · Exit Strategy

[Campaign design audit and spoilers](Drenched-Level-Audit.md) covers the original 22 venues and the earlier finale designs. Shoot a green SPRAY panel from either side to find a new shortcut in every map. Both ends count as one secret. Start Level gives the current layout. Continue preserves your saved map and adds the new passage only where the wall is intact.

Twelve venues now offer an alternative to the boss kill. Read the chapter briefing for the skill or exploration route. A successful boss escape earns at least A, and finding every secret on that escape earns S. On Influencer Island, the first vote sets the order of the next two trials. Skip the bot vote and clear a trial without a retake to let the audience eliminate its contestant.

Run `python tools/test_exploration.py` with Playwright Chromium installed to check the passages, alternative victories, fire stairs and vote branches.

## R29.1 · Return to venues 19–21

Older mid-level checkpoints in Unsubscribed, The Ex Factor and Influencer Island restart at their new entrances with the saved arsenal and difficulty.

- **Terms and Conditions** now uses the R29.5 clone factory rules below.
- **The Ex Factor** has four exes and 29 supporting enemies around a closed courtyard. The west archive holds evidence against Marcus.
- **Influencer Island** has four contestants and 32 crew. Crew can be soaked during trials even while a contestant has immunity.

## Venue 22 · The Manosphere

The convention has 36 opening enemies and six secrets. The catwalk joins the east rail to the transmitter above the studios.

1. Press **E** at the yellow switch to change lines. The west pit has charging guards and tight turns. The east studios have moving belts. Tab shows the selected rail in cyan.
2. Press **E** at the rig. Run ahead to ambush the delegates or stay close to move the rig faster. Spray it for a three-second boost that rams enemies in front. If someone jams the signal, return to the rig and hit **E**.
3. Apex hunts you throughout the venue. Soak him to silence feedback, or lure his blasts into the crowd and leave him alive. Find MIX in the upper west loft and press E to suppress feedback and prevent jams on either line.
4. Press **E** to steal the tape when the rig reaches the north stage. Take a backstage drop and sprint to the southeast skull lift. After 65 seconds, security starts arriving in waves. Press **E** at the lift to escape. Alternatively, take the tape to the northeast UPLINK and press E. Stay within four tiles in sight of the transmitter for twelve seconds across three waves. Leaving pauses the broadcast. The lift remains available.

The offline build includes the original convention track and 14 recorded heckles. Roxy’s new replies play as timed captions. Her existing Patience outbursts retain their audio.

## Venue 21 · Influencer Island

The audience and live chat are simulated locally. For the first twelve seconds of each heat, use E beside either coloured podium to throw sixty extra votes behind that rule. You get one intervention per poll. A timeout resets the trial with extra time. Finish the trial to break immunity, then soak the contestant to open the next set.

1. **Jax, Buzzer Run** — Hit 1 west, 2 north and 3 east with E. Gusts opens the villa first. Bombs opens the east pier to the lagoon first.
2. **Brody, Paparazzi** — Spray the three cameras around the villa recording pit. Drones fire from intact cameras or Blitz accelerates Brody’s volleys.
3. **Zen, Immunity** — Follow the trophy across the lagoon. Hold the centre for three seconds, the west for three and the east for four. Watch for tides or a coconut barrage.
4. **Max Hype, Final Cut** — After both trials, climb north from the lagoon. The beach, villa and lagoon votes return during his three phases. Dodge the red circles and press E at CUT after he goes down.

Each poll result and elimination saves a checkpoint. Three secret stashes, 28 recorded lines and an instrumental surf-metal loop are included in the offline file.

## Venue 20 · The Ex Factor

Julian has Biscuit. You can clear the first three rooms in any order. Each win saves your progress and determines the order Julian borrows their attacks in the penthouse.

- **South studio** — Spray both amps to cut Ash's feedback shield. Grab the hose to your right if you arrived without one.
- **West flat** — Laundry slows you down. Press E at the washer to start an eight-second spin cycle and soak Dean.
- **East darkroom** — Marcus hides behind doubles. Use either camera with E to expose him for seven seconds. Repeat as needed. Find the receipt above the west flat first to end the argument with one camera.
- **Penthouse** — Climb the north ramp after the three fights. Mute the two red phones with E to narrow Julian's volleys. Step clear of the red target before it goes off. Mute both and grab Biscuit to flee through the west fire stairs under pursuit, or beat Julian and collect Biscuit directly.

Three secret stashes, a new instrumental metal loop and fourteen exchanges. Ash and Marcus speak. Dean and Julian send voice notes. Roxy answers all four aloud. The previous Match HQ completion unlocks Continue Campaign in the same browser storage.

## Venue 19 · Terms and Conditions

1. Take the hose near the entrance. Use E on identical profiles at opposite banks. Tab highlights the selected name. The east bank shuffles on each run.
2. The first match opens the lab and shuts down its own line. Each active vat replaces a missing clone every nine seconds. Mix and match the remaining methods freely.
3. Pair the remaining profiles, spray their vats or climb the northeast scanner ramp and press E at MIRROR. Keep the route clear as the copies walk back to the scanner. For a quiet exit, make three flawless pairs and find BLOCK behind the central booth.
4. Otherwise take the centre ramp and dodge Cupid’s heart volleys. At half health he upgrades to Premium. Press E at DELETE after soaking him.

The warehouse carries your loadout forward. Each pair and shattered vat saves a checkpoint. The 28 voiced lines include eleven suitor exchanges, the CEO, one call from Mia and a closing exchange. Nearby men build Patience just by talking.

## Venue 18 · FÜKKEA

1. Grab the hose ahead. Choose **one** bay with E. WEST opens the kitchen and sends your pallet east. EAST opens lighting and sends it west. Look behind the bedrooms for the lunch that lets you avoid the manager.
2. H selects the hose, left click blasts a wide jet and right click narrows it for damage. R refills. Clear incoming projectiles or hold the jet on a rack to bring it down.
3. Press E by a forklift. W and S accelerate and reverse. Steer with the mouse or A/D. Shift boosts an empty truck. Drive into the marked racks to flatten enemies behind them and open the cross aisle. Watch the moving belt. To keep the racks standing, take the southern freight ramp around the west rack and the northern service lane around the east rack.
4. Press Space beside LOAD to raise the pallet. Drive to the opposite bay and press Space at DOCK to lower it. E parks an empty truck. Both dispatch approaches open.
5. Bait the Store Manager into charging, dodge the meatballs and hit him when he stalls. Get out at the north exit on foot.

The level adds 20 voiced lines and a 48-second instrumental metal loop. The game saves automatically when you board, lift, deliver or park. The train leads here with your equipment. R24B warehouse carryover is available through Continue Campaign in the same browser storage.

## Campaign finale

The Manosphere now leads into One Last Encore and Hell Hath No Fury. Both save gear and checkpoints.

- **17 · Off the Rails** — Take the baggage ladder. Use E at a switch to cut power to one roof lane. The striped floor is live. Hold Z through tunnels and take the north hatch. Vent the boiler on the west side within 12 seconds to avoid a burst and an ambush. Alternatively, take the east mail train. Use E at TRANSFER during the three-second tunnel window, then cross north. That route allows 18 seconds to vent. Dodge tickets and pull the brake.
- **R30 · One Last Encore** — Ask the goths about the ritual and read the open coffin with E. Look at the spirits to freeze them. The bells open the crypt. Wrong notes reset the ritual. Soak Count Encore before crossing the portal. For a peaceful ending, activate VIGIL west of Rose and lead the first spirit to it while looking away. She sings Bat. Ring Moon and enter the portal.
- **R31 · Hell Hath No Fury** — Two of three seals open the skull gate. Spray a continuous strip across the middle of the Styx, cool the high western forge, or press E at the eastern kit and defend it for ten seconds. Stay in sight and within six tiles of the kit. Leaving pauses the timer. Ascend the central steps and defeat the Dark Roast through three phases. Watch for boiling ground, then weave between the radial blasts. Claim the coffee with E.

The three venues include original music, illustrated introductions and 28 new lines from Mia and Roxy. Checkpoints keep the bell sequence, open gates and cooled tiles.

## Music Festival · Feedback

Venue 16 follows the cruise. The soundtrack switches from the festival set to the headliner as you reach the main stage. Both original tracks run at 160 BPM. Timing comes from audio playback, with a simulation clock fallback if playback is unavailable.

1. The moving fans leave a shifting gap. Hold **Z** among them to surf north, or follow the gap. Use the outside ramps to reach **Thrash** in the west and **Rave** in the east, in either order.
2. Press **E** at each pink arrow to dive into the pit. Launch on green for a bigger landing splash and extra Patience. The central catwalk opens after Thrash and either Rave or the drum solo.
3. When the two markers converge and turn green, land a direct jet hit for double damage. Each beat can score once. Chain four consecutive beats to clear incoming shots and stun nearby attackers. Off-beat attacks work normally. Rockets, placed sprinklers and other indirect attacks do not build the streak.
4. Sidestep charges, dodge beer cups and guitar volleys, and soak DJ Catfish. Move sideways when he marks your lane for a bass drop. Press **E** at the mixing desk to finish the set.

The browser tests cover the two dive routes, crowd movement, rhythm bonuses, checkpoint and DJ fight. They also check outdoor roof edges at the lagoon and café terrace.

## Cruise Ship · Ship Happens

Venue 15 follows the airport. Your weapons carry over. Hold **Z** to brace against the roll and the Admiral’s surge. Aiming also braces you with weapons that support zoom. The top left gauge turns green around level trim.

1. Leave the Lido deck via either side of the piano bar. Turn the red valves in the west and east holds with **E** in either order. Water slows movement and hurts at high levels. Each valve stops its own leak and starts a slow drain.
2. Run the pump north of the bar to drain both holds quickly and unlock the incline. Explore the aft sun deck and side lookouts for supplies.
3. Duck-ring tourists charge, cruise hosts knock you back with their microphones and deckhands throw octopuses that slow you down. On the upper deck, dodge the Admiral’s lobster spreads and brace for his surge.
4. Press **E** in the green window beside the west lifeboat. Launching the crew stuns nearby enemies. Soak the Admiral and launch the east boat in the green to escape. If you miss a window, wait for the roll to reverse.

## Airport · Final Call

Venue 14 follows the wedding. Use **E** at the blue check-in kiosk. Your flight clock starts there. **Tab** highlights your current objective in yellow. The clock runs while you read the map. Press **Esc** to pause and save.

1. Go west to baggage claim. Intercept the pink suitcase with E. The carousel moves the cases, Roxy and enemies. Follow the pink case on the map if you lose sight of it.
2. Security opens across three routes. Take the west stairs, ride the centre incline or cut through duty free. Blue arrows show actual travel direction. Press E at the skybridge switch to reverse the travelators.
3. Scan at A7 in the northwest. When the flight moves to B12, take the upper eastbound belt. The captain flips the belts before throwing a fan of suitcases. Dodge the spread, soak him and press E at the northeast gate.
4. A missed departure locks boarding. Rebook at the southeast machine near check-in. You keep your luggage, cleared security and combat progress. Look for cracked panels along the detours.

| Difficulty | Check-in to A7 | Gate change to B12 | Rebook with luggage |
| --- | ---: | ---: | ---: |
| Just Browsing | 175 s | 60 s | 100 s |
| Bad Day | 125 s | 43 s | 75 s |
| Absolutely Fucking Not | 90 s | 32 s | 60 s |

The neck-pillow sprinter charges in a straight line. Bait him into luggage carts. Turn away when a vlogger winds up his flash. Baggage handlers aim at your last position, so strafe after they wind up. F3 toggles the FPS counter.

## R20 challenges

Shoot the cracked panels to open hidden rooms. At WeebCon one secret requires winning Star Panic instead. The scorecard counts the secrets for the current venue.

- **Splash Damage** — Spray the west tiki pump. Board the flamingo with E and steer with W/S, or walk the boardwalk to the east dock. Collect the villa pass in the northwest. Sprint past the Alpha to the north exit within 18 seconds or face him in the arena.
- **No Rep** — Sprint through the west marker with Shift. Spray the east rack to roll plates down the aisle, reverse the treadmills and open the sky track. Stay near HOLD in the steam room for four seconds. Progress decays when you leave. The steam purge opens the café.
- **The Daily Grind** — Brew in the west and serve in the east within 42 seconds. Ride the bag conveyor or take the floor route. Shoot boilers to launch hecklers and restore up to five seconds of heat. Brew again if it goes cold. Deliver with at least 21 seconds left for a shortcut after grabbing the loft mic.
- **WeebCon** — Pick up the sprinkler at check-in. Press 8 and fire near the west LINK with a clear line for 1.5 seconds, or win Star Panic with E. Climb for the badge, then press E at the red car in the southeast garage. The parade run opens the stage.
- **Unsubscribed** — Hunt the LIVE drone around the studio and pool. Each optional dish jams it for seven seconds and permanently slows it. Grab the dropped tape, climb either wing and press E at ERASE before leaving north.
- **Corporate Culture** — Shoot lobby CCTV. Use E to ride up and X to return. In Payroll, press E to steal the northeast payslip and E again at the southwest copier. The leak stuns the floor. Blast printers to jam cameras for 12 seconds. Destroy both shredders in Records. In HR, dodge the stamp and soak the team to break Karen’s shield.
- **Wet & Wild** — Equip the duck with B and right-click to detonate. Take the south and northwest slides with E and break the aquarium glass. Eight slides connect the park. Chain different rides within 13 seconds for 18 HP and 25 Patience. Shoot inflatable chairs down their lanes. Use the VIP slides in phase three to break the shield.
- **Till Death Do Us Part** — Climb through the choir stalls or fight through reception. Shoot the LIVE rig in the rose maze. Cross the balcony and drop to the DJ booth. Press E to defend Mia for nine seconds of progress. Pink tiles give 2.5× progress and three seconds on pink earns the alternate exit. Shoot cake trolleys to mow down guests and leave a slippery mess. Look for a hidden suite south of the kitchen.

## R19 venues

- **The Dive** — Cut across the loading dock or take the bar stairs. Spray the crew directly or hit E at the northeast jukebox to draw them through the sprinkler lane. All three must be soaked to open the north exit.
- **Spin Cycle** — Leave the service yard through the boiler house or folding room. Run the northwest washer and intercept the basket on the west belt. Missed it? It waits at the south end. When the ten-second spin finishes, take it to the southeast dryer. The elevated service ramp leads back to the yard.
- **Backstage Pass** — Leave the loading bay and power up the northeast generator to open the fly rail. Follow the set list across wardrobe (bass), booth (drums) and rigging (lead). The first wrong note calls in a heckler. Completed cues stick. Take the south stage to the exit.
- **Retail Therapy** — Press E at Style to open the northwest stockroom catwalk or Food to unlock the kitchen stairs. An alarm releases a popcorn cart. Spray the others to clear the aisles. Use the override in Toys and escape through Staff.
- **Water Works** — Fire the BFG through the glass. Take either filter tower first. Turn its valve with E to flush the opposite channel and open the high crossing. Shoot boilers to launch workers. After both valves, press E at the centre vent when the needle hits green. A mistimed release kicks you back. The sump hides a spare BFG.

Standalone downloads may have separate browser storage.

## Running and testing

Run `python -m http.server 8000` from the repository and open http://localhost:8000. For a single offline file, run `python tools/standalone.py Drenched-R32.html`. Run `python tools/test_combat.py` with Playwright and Chromium (or set `FIREFOX=1` for Firefox) installed. Set CHROMIUM to a browser executable if necessary.

All venues use floor and ceiling heights per cell, sloped floors and depth clipping. Each cell supports one walkable surface. The office lift connects four separate floor plans.

The browser suite runs combat encounters, saves, boss transitions and objective logic. The R20 route check walks the grid using height constraints with destructible obstructions treated as removable. It checks all eight new secret doors with live shots and pickups. These scripted checks do not model a complete human playthrough.
