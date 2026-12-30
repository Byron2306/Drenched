# Drenched · R20 After Hours

R20 opens at Splash Damage on a fresh profile. Select The Dive to start the full campaign. WASD moves, Shift sprints and the mouse aims in both axes. Left click sprays, R refills and the wheel switches unlocked weapons. Press E near a labelled control. Hold Tab for the map and follow the yellow labels. Elevated landings are blue and ramps are teal.

## Eight new challenges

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

Run `python -m http.server 8000` from the repository and open http://localhost:8000. For a single offline file, run `python tools/standalone.py Drenched-R20.html`. Run `python tools/test_combat.py` with Playwright and Chromium installed. Set CHROMIUM to a browser executable if necessary.

All thirteen venues use floor and ceiling heights per cell, sloped floors and depth clipping. Each cell supports one walkable surface. The office lift connects four separate floor plans.

The browser suite runs combat encounters, saves, boss transitions and objective logic. The R20 route check walks the grid using height constraints with destructible obstructions treated as removable. It checks all eight new secret doors with live shots and pickups. These scripted checks do not model a complete human playthrough.
