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
