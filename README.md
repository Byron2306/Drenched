# Drenched · R23 Feedback

R23 opens at the music festival on a fresh profile. Select The Dive to start the full campaign. WASD moves, Shift sprints and the mouse aims in both axes. Left click sprays, R refills and the wheel switches unlocked weapons. Press E near a labelled control. Hold Tab for the map and follow the yellow labels. Elevated landings are blue and ramps are teal.

## Music Festival · Feedback

Venue 16 follows the cruise. The soundtrack switches from the festival set to the headliner as you reach the main stage. Both original tracks run at 160 BPM. Timing comes from audio playback, with a simulation clock fallback if playback is unavailable.

1. The moving fans leave a shifting gap. Hold **Z** among them to surf north, or follow the gap. Use the outside ramps to reach **Thrash** in the west and **Rave** in the east, in either order.
2. Press **E** at each pink arrow to dive into the pit. Launch on green for a bigger landing splash and extra Patience. Both dives open the central catwalk. Shoot cracked panels for three hidden weapons.
3. When the two markers converge and turn green, land a direct jet hit for double damage. Each beat can score once. Chain four consecutive beats to clear incoming shots and stun nearby attackers. Off-beat attacks work normally. Rockets, placed sprinklers and other indirect attacks do not build the streak.
4. Sidestep charges, dodge beer cups and guitar volleys, and soak DJ Catfish. Move sideways when he marks your lane for a bass drop. Press **E** at the mixing desk to finish the set.

The browser tests cover the two dive routes, crowd movement, rhythm bonuses, checkpoint and DJ fight. They also check outdoor roof edges at the lagoon and café terrace.

## Cruise Ship · Ship Happens

Venue 15 follows the airport. Your weapons carry over. Hold **Z** to brace against the roll and the Admiral’s surge. Aiming also braces you with weapons that support zoom. The top left gauge turns green around level trim.

1. Leave the Lido deck via either side of the piano bar. Turn the red valves in the west and east holds with **E** in either order. Water slows movement and hurts at high levels. Each valve stops its own leak and starts a slow drain.
2. Run the pump north of the bar to drain both holds quickly and unlock the incline. Three cracked panels conceal weapons, one aft and two amidships.
3. Duck-ring tourists charge, cruise hosts knock you back with their microphones and deckhands throw octopuses that slow you down. On the upper deck, dodge the Admiral’s lobster spreads and brace for his surge.
4. Press **E** in the green window beside the west lifeboat. Launching the crew stuns nearby enemies. Soak the Admiral and launch the east boat in the green to escape. If you miss a window, wait for the roll to reverse.

## Airport · Final Call

Venue 14 follows the wedding. Use **E** at the blue check-in kiosk. Your flight clock starts there. **Tab** highlights your current objective in yellow. The clock runs while you read the map. Press **Esc** to pause and save.

1. Go west to baggage claim. Intercept the pink suitcase with E. The carousel moves the cases, Roxy and enemies. Follow the pink case on the map if you lose sight of it.
2. Security opens across three routes. Take the west stairs, ride the centre incline or cut through duty free. Blue arrows show actual travel direction. Press E at the skybridge switch to reverse the travelators.
3. Scan at A7 in the northwest. When the flight moves to B12, take the upper eastbound belt. The captain flips the belts before throwing a fan of suitcases. Dodge the spread, soak him and press E at the northeast gate.
4. A missed departure locks boarding. Rebook at the southeast machine near check-in. You keep your luggage, cleared security and combat progress. Three cracked panels hide extra weapons.

| Difficulty | Check-in to A7 | Gate change to B12 | Rebook with luggage |
| --- | ---: | ---: | ---: |
| Just Browsing | 175 s | 60 s | 100 s |
| Bad Day | 125 s | 43 s | 75 s |
| Absolutely Fucking Not | 90 s | 32 s | 60 s |

The neck-pillow sprinter charges in a straight line. Bait him into luggage carts. Turn away when a vlogger winds up his flash. Baggage handlers aim at your last position, so strafe after they wind up. F3 toggles the FPS counter.

## R20 challenges

Each of these maps has three secrets. Shoot the cracked panels to open hidden rooms. At WeebCon one secret requires winning Star Panic instead. The scorecard counts the secrets for the current venue.

- **Splash Damage** — Start at the west tiki bar. Spray the three pumps to send a wave through nearby enemies. Cross the sunken lagoon, climb the east maintenance steps and approach the VIP arena up the central ramp.
- **No Rep** — Sprint with Shift through the RUN markers in Lockers, Weights and Steam. The east ramp loops back to the stairs. Cross the steam jets to reach the café.
- **The Daily Grind** — Pick up the brew in the west roastery. Reach the east drive-through within 42 seconds. If it goes cold, take the open shortcuts back and brew again. Climb to the loft mic and head north.
- **WeebCon** — Grab the sprinkler at check-in. Press 8 and fire near each LINK. Keep the sprinkler within 3.5 tiles with a clear line for 1.5 seconds. It recharges after 11 seconds. Beating Star Panic with E links the arcade for free. Climb the east gallery and the stage steps.
- **Unsubscribed** — Both wings are open. Destroy the west, studio and suite transmitters in any order. Pick up the Ice Queen west of the raised studio. Take the roof stairs and leave through the north exit.
- **Corporate Culture** — Shoot the cameras marked CAM on each of the first three floors. Break glass and desks to open firing lanes into the upper offices. Disable both shredders in Records. Use E to ride up and X to return. Dodge the stamp and soak the team to break Karen’s shield.
- **Wet & Wild** — Press B for the duck and right-click to detonate. Ride the south and northwest slides with E and break the aquarium glass. Climb from the launch deck to VIP. Use the arena slides to expose the Moist Father in phase three.
- **Till Death Do Us Part** — Shoot the LIVE rig in the rose maze. Press E at the DJ desk. Defend Mia for nine seconds of progress. Pink tiles move every 2.25 seconds and accelerate the takeover 2.5×. Leaving the ballroom pauses progress. Take the kitchen passage north to the marquee. Break both speakers during the shield phase and sidestep the golf cart.

## R19 venues

- **The Dive** — Find the three crew members marked on the map. The sunken bar opens onto stage stairs. The pool hall offers a flank. Soaking the crew opens the north exit.
- **Spin Cycle** — Start the northwest wash and ride the ten-second current through the laundry lanes. Start the southeast dryer once the wash finishes. Take the raised rinse loop to the east exit.
- **Backstage Pass** — Switch on the northeast generator. Reach the raised mixing booth and use the three controls in the displayed order. A wrong input resets the sequence. Finish on the south stage.
- **Retail Therapy** — Choose the boutique or food court alarm. Security closes the rear route. Return via the upper landing, open the staff corridor from Toys and escape to the northeast. The atrium has stairs on the west and a ramp on the east.
- **Water Works** — Fire the BFG through the glass. Turn the valves in either order. Closing one diverts water to the other wing. Vent the system at the top of the centre ramp and fight the Pressure King.

Continue Campaign restarts an incompatible older checkpoint at the entrance of its venue with the original entry gear and difficulty. Existing R19 saves in the five R19 venues remain compatible. Standalone downloads may have separate browser storage.

## Running and testing

Run `python -m http.server 8000` from the repository and open http://localhost:8000. For a single offline file, run `python tools/standalone.py Drenched-R23.html`. Run `python tools/test_combat.py` with Playwright and Chromium installed. Set CHROMIUM to a browser executable if necessary.

All sixteen venues use floor and ceiling heights per cell, sloped floors and depth clipping. Each cell supports one walkable surface. The office lift connects four separate floor plans.

The browser suite runs combat encounters, saves, boss transitions and objective logic. The R20 route check walks the grid using height constraints with destructible obstructions treated as removable. It checks all eight new secret doors with live shots and pickups. These scripted checks do not model a complete human playthrough.
