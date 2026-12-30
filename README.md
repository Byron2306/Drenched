# Drenched 

<p align="center">
  <img src="title.png" width="700" style="max-width: 92%; height: auto;">
</p>

Files added:

- `index.html` — entry page
- `src/main.js` — simple raycasting renderer, movement and controls
- `src/style.css` — minimal styling

Controls:

- `WASD` — move
- `Q` / `E` — rotate
- `R` — reset player position

How to run:

1. Open `index.html` directly in a browser (some browsers restrict local image loading).
2. Or run a quick HTTP server from the project folder and open `http://localhost:8000`:

```powershell
python -m http.server 8000
```

Notes and next steps:

- This is a minimal, single-file prototype. Next: add shooting, enemies, and UI.
 - This is a minimal, single-file prototype. Next: add shooting, enemies, and UI.
 - Textures used: `wallbrick.png`, `gun1.png` from the repository root.

Texture usage map (proposed):

- Walls: `wallbrick.png`, `wall1.png`, `wall2.png`, `walltile.png`, `wallplaster.png`, `wallcement.png`
- Floors: `floortile.png`, `floorwood.png`, `floorwood1.png`, `floorchecker.png`, `florconcrete.png`
- Roof/ceiling: `roofindus.png`, `roofstain.png`, `rooftile.png`
- Weapons / HUD: `gun1.png` (idle), `gun2.png` (fire), `gun3.png` (recoil), `gun4.PNG` (empty), `gun5.png` (reload)
- Projectiles: `shot.png` (visual pellet/shot sprite)
- Enemy sprites / animations: `enemy1.png`, `enemy1walk1.PNG`, `enemy1fight11.PNG`, `enemy1die1.PNG`, `enemy2.png`, `enemy2walk1.png`, `enemy2fight1.png`, `enemy2die1.png`
- Misc: `shot.png` used for visual bullets; consider `gun4.PNG`/`gun5.png` for low-ammo and reload animations

Notes:
- The web prototype loads textures from the project root; run via a local HTTP server to avoid browser image restrictions.
- Tell me if you'd prefer different texture assignments (e.g., use `wallwood.png` for wooden rooms).

## R15 · Corporate Culture

Choose venue 10 or finish Unsubscribed. Head northeast for the first badge and return to the south lift. Press E to ascend and X to descend. Hold Tab for a map of your floor.

* Reception — Find blue. Try the west side for the pump.
* Operations — Find payroll. Break glazed partitions and desks to open firing lanes. Spray alarm beacons before they alert the floor.
* Records — Destroy both shredders marked X and collect gold.
* Human Resources — Breach the boardroom. Move out of the stamp ring and soak the summoned team to drop Karen’s shield.

Build an offline copy with `python tools/standalone.py Drenched-R15.html`. The browser regression suite runs with `python tools/test_combat.py` and Playwright Chromium. Set `CHROMIUM` to use another Chromium executable.

## R16 · Water Works

Choose venue 11 or finish Corporate Culture. Walk forward to pick up the Big Fucking Geyser. Press 0 to reselect it. Click once to charge, keep aiming through the half-second windup, and press R to refill after firing. The blast breaks the test bay glass and clears nearby projectiles. Solid walls block the splash.

Collect northwest blue, northeast red and central gold in any order. Head north and dodge the Pressure King’s volleys while the tank vents.

## R17 · Wet & Wild

Finish Water Works or select venue 12. Pick up the duck at the entrance. B equips it, left click throws it, and right click detonates the flock. The large duck bounces for 2.5 seconds before splitting into six smaller charges. Use E at a slide marked S on the map.

Find blue at the pirate attraction, red behind the aquarium and gold in the wave pool. The tide meter warns of incoming surges. Shoot electrical beacons before the water rises. Cross the VIP deck on either side slide to expose the Moist Father in phase three.

The park, resort, mansion and pumping plant use timed water zones and impulses. BFG impacts in water displace nearby swimmers. Water Works and Wet & Wild include new event-triggered Roxy and Mia conversations.

## R18 · Till Death Do Us Part

Finish Wet & Wild or select venue 13. Find the bottle in the chapel aisle. C equips Champagne Supernova. Hold left click to spray, right click to bank an explosive cork off walls, or hold Q until the gauge fills and fire an eight-round toast. R refills. Watch your footing on the champagne.

Collect blue in the northwest rose maze, red in the northeast kitchen and gold on the dance floor. Shoot cracked walls to find both secrets. With full Patience, press F and finish a guest near the cake, champagne tower, piano, fountain, table or chandelier. Mia fights alongside Roxy, opens a kitchen shortcut and can rescue her once below 30 HP. When Mia snaps she throws balloons rapidly for ten seconds.

Head up the north aisle to stop Chadwick. Break both speakers marked DJ on Tab when his shield comes up. Sidestep the golf cart when its indicator flashes. The north exit opens once he goes down.
