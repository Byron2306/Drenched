(() => {
  const canvas = document.getElementById('game');
  const ctx = canvas.getContext('2d');

  function resize() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }
  window.addEventListener('resize', resize);
  resize();

  // textures / sprites
    // Map: 0 = empty, >0 = wall texture index
    const map = [
      [1,2,2,2,2,2,2,2,2,3],
      [4,0,0,0,0,0,0,0,0,3],
      [4,0,5,0,6,0,5,0,0,3],
      [4,0,5,0,6,0,5,0,0,3],
      [4,0,0,0,0,0,0,0,0,3],
      [4,0,5,0,6,0,5,0,0,3],
      [4,0,5,0,6,0,5,0,0,3],
      [4,0,0,0,0,0,0,0,0,3],
      [4,0,0,0,0,0,0,0,0,3],
      [7,7,7,7,7,7,7,7,7,7]
    ];

    const mapW = map[0].length, mapH = map.length;

    // textures / sprites
    const wallTextures = {
      1: new Image(), // brick
      2: new Image(), // wood long
      3: new Image(), // tin/side
      4: new Image(), // plaster
      5: new Image(), // tile
      6: new Image(), // cement
      7: new Image()  // roof/bulk
    };
    wallTextures[1].src = 'wallbrick.png';
    wallTextures[2].src = 'wallwood.png';
    wallTextures[3].src = 'walltin.png';
    wallTextures[4].src = 'wallplaster.png';
    wallTextures[5].src = 'walltile.png';
    wallTextures[6].src = 'wallcement.png';
    wallTextures[7].src = 'wall1.png';

    // floor / roof textures
    const floorTextures = [new Image(), new Image(), new Image(), new Image(), new Image()];
    floorTextures[0].src = 'floortile.png';
    floorTextures[1].src = 'floorwood.png';
    floorTextures[2].src = 'floorwood1.png';
    floorTextures[3].src = 'floorchecker.png';
    floorTextures[4].src = 'florconcrete.png';

    const roofTextures = [new Image(), new Image(), new Image()];
    roofTextures[0].src = 'roofindus.png';
    roofTextures[1].src = 'roofstain.png';
    roofTextures[2].src = 'rooftile.png';

  const gunImgs = {
    idle: new Image(),
    fire: new Image(),
    recoil: new Image(),
    empty: new Image(),
    reload: new Image()
  };
  gunImgs.idle.src = 'gun1.png';
  gunImgs.fire.src = 'gun2.png';
  gunImgs.recoil.src = 'gun3.png';
  gunImgs.empty.src = 'gun4.PNG';
  gunImgs.reload.src = 'gun5.png';
  const shotImg = new Image(); shotImg.src = 'shot.png';
    const uiBottom = new Image(); uiBottom.src = 'UI1.png';
    const uiTop = new Image(); uiTop.src = 'UI2.png';
  const propImgs = {
    bar: loadImage('assets/furniture/bar_counter.png'),
    pool: loadImage('assets/furniture/pool_table.png'),
    chair: loadImage('assets/furniture/chair.png'),
    stool: loadImage('assets/furniture/bar_stool.png'),
    table: loadImage('assets/furniture/round_table.png')
  };

  const decorativeSheets = [
    loadImage('ChatGPT Image Mar 11, 2026, 11_19_03 PM.png'),
    loadImage('ChatGPT Image Mar 11, 2026, 11_19_08 PM.png'),
    loadImage('ChatGPT Image Mar 11, 2026, 11_19_11 PM.png'),
    loadImage('ChatGPT Image Mar 11, 2026, 11_19_14 PM.png')
  ];
  const decorativeCuts = [
    {sheet: 0, sx: 320, sy:  95, sw: 900, sh:  55}, // neon strip
    {sheet: 0, sx: 380, sy: 715, sw: 300, sh: 145}, // open sign
    {sheet: 0, sx: 880, sy: 295, sw: 300, sh: 565}, // jukebox
    {sheet: 1, sx: 305, sy:  70, sw: 405, sh: 145}, // bar sign
    {sheet: 1, sx: 805, sy:  90, sw: 430, sh: 125}, // restroom sign
    {sheet: 1, sx: 310, sy: 330, sw: 390, sh: 280}, // gig poster
    {sheet: 1, sx: 825, sy: 320, sw: 410, sh: 285}, // warning poster
    {sheet: 1, sx: 305, sy: 700, sw: 325, sh: 225}, // menu board
    {sheet: 1, sx: 920, sy: 700, sw: 335, sh: 225}, // corkboard
    {sheet: 2, sx: 245, sy:  45, sw: 285, sh: 430}, // wooden door
    {sheet: 2, sx: 615, sy:  45, sw: 290, sh: 430}, // back door
    {sheet: 2, sx: 990, sy:  45, sw: 280, sh: 430}, // toilet door
    {sheet: 2, sx: 660, sy: 595, sw: 240, sh: 250}, // switch panel
    {sheet: 2, sx: 980, sy: 605, sw: 310, sh: 245}, // fuse box
    {sheet: 3, sx: 260, sy: 110, sw: 1020, sh: 105}, // wood trim
    {sheet: 3, sx: 255, sy: 685, sw: 1025, sh: 100}  // metal trim
  ];
  const decoImgs = decorativeCuts.map(cut => ({...cut, canvas: null}));
  const wallDecals = [
    {x: 2, y: 2, face: 'west',  cut: 9,  u: 0.12, width: 0.72, top: 0.04, height: 0.9},
    {x: 4, y: 2, face: 'west',  cut: 1,  u: 0.18, width: 0.60, top: 0.22, height: 0.28},
    {x: 6, y: 2, face: 'west',  cut: 5,  u: 0.12, width: 0.70, top: 0.22, height: 0.46},
    {x: 9, y: 3, face: 'west',  cut: 4,  u: 0.12, width: 0.74, top: 0.12, height: 0.28},
    {x: 0, y: 4, face: 'east',  cut: 3,  u: 0.16, width: 0.72, top: 0.12, height: 0.32},
    {x: 4, y: 5, face: 'west',  cut: 12, u: 0.30, width: 0.38, top: 0.26, height: 0.48},
    {x: 6, y: 5, face: 'west',  cut: 13, u: 0.18, width: 0.58, top: 0.25, height: 0.48},
    {x: 9, y: 6, face: 'west',  cut: 8,  u: 0.10, width: 0.78, top: 0.24, height: 0.40},
    {x: 2, y: 6, face: 'west',  cut: 6,  u: 0.14, width: 0.70, top: 0.22, height: 0.46},
    {x: 0, y: 7, face: 'east',  cut: 0,  u: 0.05, width: 0.90, top: 0.08, height: 0.16},
    {x: 5, y: 9, face: 'north', cut: 14, u: 0.00, width: 1.00, top: 0.05, height: 0.14},
    {x: 8, y: 9, face: 'north', cut: 15, u: 0.00, width: 1.00, top: 0.62, height: 0.15}
  ];
  const wallDecalsByKey = new Map();
  for(const decal of wallDecals){
    const key = `${decal.x},${decal.y},${decal.face}`;
    if(!wallDecalsByKey.has(key)) wallDecalsByKey.set(key, []);
    wallDecalsByKey.get(key).push(decal);
  }

  function loadImage(src){
    const img = new Image();
    img.src = src;
    return img;
  }

  function canvasWithAlpha(source, alphaMode){
    const c = document.createElement('canvas');
    c.width = source.naturalWidth || source.width;
    c.height = source.naturalHeight || source.height;
    const cc = c.getContext('2d');
    cc.drawImage(source,0,0);
    try{
      const data = cc.getImageData(0,0,c.width,c.height);
      const d = data.data;
      for(let i=0;i<d.length;i+=4){
        if(alphaMode === 'black'){
          if(d[i] < 12 && d[i+1] < 12 && d[i+2] < 12){ d[i+3] = 0; }
        }else if(d[i] > 230 && d[i+1] > 230 && d[i+2] > 230){
          d[i+3] = 0;
        }
      }
      cc.putImageData(data,0,0);
    }catch(e){ /* cross-origin may block; fallback to raw image */ }
    return c;
  }

  function alphaBounds(canvas){
    const cc = canvas.getContext('2d');
    const data = cc.getImageData(0, 0, canvas.width, canvas.height).data;
    let minX = canvas.width, minY = canvas.height, maxX = -1, maxY = -1;
    for(let y=0;y<canvas.height;y++){
      for(let x=0;x<canvas.width;x++){
        const a = data[(y * canvas.width + x) * 4 + 3];
        if(a > 8){
          if(x < minX) minX = x;
          if(y < minY) minY = y;
          if(x > maxX) maxX = x;
          if(y > maxY) maxY = y;
        }
      }
    }
    if(maxX < minX || maxY < minY) return {x:0, y:0, w:canvas.width, h:canvas.height};
    return {x:minX, y:minY, w:maxX - minX + 1, h:maxY - minY + 1};
  }

  function buildEnemyFrames(type, state, img, frameCount){
    const frameW = Math.floor(img.naturalWidth / frameCount);
    const frameH = img.naturalHeight;
    const trimmed = [];
    for(let i=0;i<frameCount;i++){
      const raw = document.createElement('canvas');
      raw.width = frameW;
      raw.height = frameH;
      raw.getContext('2d').drawImage(img, i * frameW, 0, frameW, frameH, 0, 0, frameW, frameH);
      const alpha = canvasWithAlpha(raw, 'white');
      const b = alphaBounds(alpha);
      const crop = document.createElement('canvas');
      crop.width = b.w;
      crop.height = b.h;
      crop.getContext('2d').drawImage(alpha, b.x, b.y, b.w, b.h, 0, 0, b.w, b.h);
      trimmed.push(crop);
    }

    const maxW = Math.max(...trimmed.map(f => f.width));
    const maxH = Math.max(...trimmed.map(f => f.height));
    enemyImgs[type][state].frames = trimmed.map(frame => {
      const c = document.createElement('canvas');
      c.width = maxW;
      c.height = maxH;
      const cc = c.getContext('2d');
      const x = Math.floor((maxW - frame.width) / 2);
      const y = maxH - frame.height;
      cc.drawImage(frame, x, y);
      return c;
    });
  }

  function getDecorCut(index){
    const deco = decoImgs[index];
    if(!deco) return null;
    if(deco.canvas) return deco.canvas;
    const sheet = decorativeSheets[deco.sheet];
    if(!sheet || !sheet.complete || !sheet.naturalWidth) return null;
    const c = document.createElement('canvas');
    c.width = deco.sw;
    c.height = deco.sh;
    const cc = c.getContext('2d');
    cc.drawImage(sheet, deco.sx, deco.sy, deco.sw, deco.sh, 0, 0, deco.sw, deco.sh);
    deco.canvas = canvasWithAlpha(c, 'black');
    return deco.canvas;
  }

  function drawWallDecalColumn(decal, wallX, col, startY, sliceH){
    const u0 = decal.u;
    const u1 = decal.u + decal.width;
    if(wallX < u0 || wallX > u1) return;
    const img = getDecorCut(decal.cut);
    if(!img) return;
    const localU = (wallX - u0) / decal.width;
    const srcX = Math.max(0, Math.min(img.width - 1, Math.floor(localU * img.width)));
    const aspectHeight = decal.width * (img.height / img.width);
    const wallHeight = Math.min(decal.height || aspectHeight, aspectHeight, 0.95);
    const y = startY + Math.floor(sliceH * decal.top);
    const hgt = Math.max(1, Math.floor(sliceH * wallHeight));
    try{
      ctx.globalAlpha = decal.alpha || 0.88;
      ctx.drawImage(img, srcX, 0, 1, img.height, col, y, 1, hgt);
      ctx.globalAlpha = 1;
    }catch(e){
      ctx.globalAlpha = 1;
    }
  }

  function getWallDecals(x, y, face){
    return wallDecalsByKey.get(`${x},${y},${face}`) || [];
  }

  const enemySheets = {
    e1: {
      idle: {src: 'enemy1.png', frames: 1, fps: 1},
      walk: {src: 'enemy1walk1.PNG', frames: 4, fps: 7},
      attack: {src: 'enemy1fight11.PNG', frames: 4, fps: 8},
      die: {src: 'enemy1die1.PNG', frames: 4, fps: 6}
    },
    e2: {
      idle: {src: 'enemy2.png', frames: 1, fps: 1},
      walk: {src: 'enemy2walk1.png', frames: 4, fps: 7},
      attack: {src: 'enemy2fight1.png', frames: 4, fps: 8},
      die: {src: 'enemy2die1.png', frames: 4, fps: 6}
    }
  };

  const enemyImgs = {};
  for(const type of Object.keys(enemySheets)){
    enemyImgs[type] = {};
    for(const state of Object.keys(enemySheets[type])){
      const spec = enemySheets[type][state];
      enemyImgs[type][state] = {frames: [], fps: spec.fps};
      const im = new Image();
      im.onload = () => {
        try{
          buildEnemyFrames(type, state, im, spec.frames);
        }catch(e){
          enemyImgs[type][state].frames = [im];
        }
      };
      im.src = spec.src;
      if(im.complete && im.naturalWidth) buildEnemyFrames(type, state, im, spec.frames);
    }
  }

  const player = { x: 5.5, y: 5.5, dir: 0 };
  const fov = Math.PI / 3; // 60deg
  const maxDepth = 20;

  const keys = {};
  document.addEventListener('keydown', e => { keys[e.key.toLowerCase()] = true; if(e.key.toLowerCase()==='r'){ startReload(); }});
  document.addEventListener('keyup', e => { keys[e.key.toLowerCase()] = false; });
  canvas.addEventListener('mousedown', e => { e.preventDefault(); fire(); });

  function collides(x,y){
    const mx = Math.floor(x), my = Math.floor(y);
    if(mx<0||mx>=mapW||my<0||my>=mapH) return true;
    return map[my][mx] !== 0;
  }

  // gameplay state: ammo and gun animation state
  const gunState = {
    state: 'idle', // idle, firing, recoil, empty, reloading
    timer: 0,
    ammo: 6,
    maxAmmo: 6
  };

  // simple enemies
  const enemies = [
    {type:'e1', x:3.5, y:3.5, hp:6, animTime:0, alive:true},
    {type:'e2', x:7.2, y:6.5, hp:8, animTime:0, alive:true}
  ];
  const props = [
    {img:'bar', x:8.35, y:2.25, scale:0.72, floor:0.24},
    {img:'pool', x:3.1, y:7.35, scale:0.62, floor:0.18},
    {img:'table', x:7.35, y:4.3, scale:0.38, floor:0.18},
    {img:'chair', x:6.85, y:4.65, scale:0.34, floor:0.22},
    {img:'chair', x:7.85, y:4.65, scale:0.34, floor:0.22},
    {img:'stool', x:8.05, y:3.12, scale:0.26, floor:0.22},
    {img:'stool', x:8.65, y:3.15, scale:0.26, floor:0.22},
    {img:'stool', x:7.45, y:3.08, scale:0.26, floor:0.22}
  ];

  function startReload(){ if(gunState.state==='reloading' || gunState.ammo===gunState.maxAmmo) return; gunState.state='reloading'; gunState.timer=0; }
  // play reload SFX
  function playReloadSfx(){ try{ if(window.sfx) window.sfx.play('reload'); }catch(e){} }

  const bullets = [];
  const muzzleFlashes = [];
  function fire(){
    if(gunState.state==='reloading') return;
    if(gunState.ammo<=0){ gunState.state='empty'; gunState.timer=0; return; }
    // begin firing sequence
    gunState.state='firing'; gunState.timer=0; gunState.ammo--;
    // spawn visual muzzle flash (short-lived) and pellets
    muzzleFlashes.push({life:0.12});
    try{ if(window.sfx) window.sfx.play('shot'); }catch(e){}
    const pellets = 6;
    const spread = 0.25; // radians
    for(let p=0;p<pellets;p++){
      const r = player.dir + (Math.random()-0.5)*spread;
      // start bullets a little ahead of player so they appear outside the gun sprite
      bullets.push({x: player.x + Math.cos(r)*0.45, y: player.y + Math.sin(r)*0.45, dir: r, life: 0.6});
      // immediate hit raycast (keeps responsiveness)
      for(let t=0; t<maxDepth; t+=0.05){
        const rx = player.x + Math.cos(r)*t;
        const ry = player.y + Math.sin(r)*t;
        const mx = Math.floor(rx), my = Math.floor(ry);
        if(mx<0||mx>=mapW||my<0||my>=mapH) break;
        if(map[my][mx] !== 0) break; // hit wall
        for(const en of enemies){ if(!en.alive) continue; const dx = en.x - rx, dy = en.y - ry; if(Math.hypot(dx,dy) < 0.5){ en.hp -= 2; try{ if(window.sfx) window.sfx.play('hurt'); }catch(e){} if(en.hp<=0){ en.alive=false; } t = maxDepth; break; } }
      }
    }
  }

  let last = performance.now();
  let running = false; // start screen will show until start pressed
  function loop(now){
    const dt = Math.min(0.05, (now - last)/1000);
    last = now;
    if(running){ update(dt); }
    render();
    requestAnimationFrame(loop);
  }

  function update(dt){
    const moveSpeed = 3.0; // tiles per second
    const rotSpeed = 2.5; // radians per second
    if(keys['q']) player.dir -= rotSpeed * dt;
    if(keys['e']) player.dir += rotSpeed * dt;
    let dx = 0, dy = 0;
    if(keys['w']) { dx += Math.cos(player.dir); dy += Math.sin(player.dir); }
    if(keys['s']) { dx -= Math.cos(player.dir); dy -= Math.sin(player.dir); }
    if(keys['a']) { dx += Math.cos(player.dir - Math.PI/2); dy += Math.sin(player.dir - Math.PI/2); }
    if(keys['d']) { dx += Math.cos(player.dir + Math.PI/2); dy += Math.sin(player.dir + Math.PI/2); }
    if(dx!==0 || dy!==0){
      const len = Math.hypot(dx,dy) || 1;
      const nx = player.x + (dx/len) * moveSpeed * dt;
      const ny = player.y + (dy/len) * moveSpeed * dt;
      if(!collides(nx, player.y)) player.x = nx;
      if(!collides(player.x, ny)) player.y = ny;
    }

    // gun state timers
    gunState.timer += dt;
    if(gunState.state==='firing' && gunState.timer>0.10){ gunState.state='recoil'; gunState.timer=0; }
    if(gunState.state==='recoil' && gunState.timer>0.20){ gunState.state='idle'; gunState.timer=0; }
    if(gunState.state==='empty' && gunState.timer>0.6){ gunState.state='idle'; gunState.timer=0; }
    if(gunState.state==='reloading' && gunState.timer>0.9){ gunState.state='idle'; gunState.timer=0; gunState.ammo = gunState.maxAmmo; }

    // enemies: simple AI move toward player
    for(const en of enemies){
      en.animTime += dt;
      if(!en.alive) continue;
      const dxp = player.x - en.x, dyp = player.y - en.y;
      const dist = Math.hypot(dxp,dyp);
      if(dist<6){
        const ang = Math.atan2(dyp,dxp);
        const nx = en.x + Math.cos(ang) * dt * 1.0;
        const ny = en.y + Math.sin(ang) * dt * 1.0;
        if(!collides(nx, en.y)) en.x = nx;
        if(!collides(en.x, ny)) en.y = ny;
      }
    }

    // update bullets (visual)
    for(let i=bullets.length-1;i>=0;i--){ const b = bullets[i]; b.life -= dt; if(b.life<=0){ bullets.splice(i,1); continue; } b.x += Math.cos(b.dir) * dt * 12; b.y += Math.sin(b.dir) * dt * 12; // speed
      // bullet-wall collision: stop if hits wall
      const mx = Math.floor(b.x), my = Math.floor(b.y);
      if(mx<0||mx>=mapW||my<0||my>=mapH || map[my][mx] !== 0){ bullets.splice(i,1); continue; }
    }
    // update muzzle flashes
    for(let i=muzzleFlashes.length-1;i>=0;i--){ muzzleFlashes[i].life -= dt; if(muzzleFlashes[i].life<=0) muzzleFlashes.splice(i,1); }
  }

  function renderBillboardSprite(img, x, y, scale, floorOffset, depthBuffer, w, h){
    if(!img || !img.complete || !img.naturalWidth) return;
    const dx = x - player.x, dy = y - player.y;
    const dist = Math.hypot(dx,dy);
    if(dist < 0.15) return;
    const ang = Math.atan2(dy,dx);
    let relAng = ang - player.dir;
    while(relAng<-Math.PI) relAng += Math.PI*2;
    while(relAng>Math.PI) relAng -= Math.PI*2;
    if(Math.abs(relAng) > fov/2 + 0.22) return;
    const screenX = Math.floor((0.5 + relAng / fov) * w);
    const drawH = Math.max(18, Math.min(h, Math.floor((h / Math.max(dist,0.45)) * scale)));
    const drawW = Math.floor(drawH * (img.naturalWidth / img.naturalHeight));
    const drawX = screenX - Math.floor(drawW/2);
    const drawY = Math.floor((h - drawH)/2 + drawH * floorOffset);
    const start = Math.max(0, drawX);
    const end = Math.min(w - 1, drawX + drawW);
    let visible = false;
    for(let col=start; col<=end; col+=Math.max(1, Math.floor(drawW/8))){
      if(dist < depthBuffer[col]){ visible = true; break; }
    }
    if(!visible) return;
    try{ ctx.drawImage(img, drawX, drawY, drawW, drawH); }catch(e){}
  }

  function render(){
    const w = canvas.width, h = canvas.height;
    const aimOffsetY = 0; // gun bottom touches screen when 0
    // Prefer crisp pixel art
    ctx.imageSmoothingEnabled = false;
      const centerY = Math.floor(h/2);
      const sky = ctx.createLinearGradient(0,0,0,centerY);
      sky.addColorStop(0,'#15110d');
      sky.addColorStop(1,'#2c251c');
      ctx.fillStyle = sky;
      ctx.fillRect(0,0,w,centerY);
      ctx.fillStyle='#3b332a';
      ctx.fillRect(0,centerY,w,h-centerY);

      // floorcasting: perspective-correct floor and ceiling using first available textures.
      // Draw in small blocks; full per-pixel floorcasting was the main frame-time sink.
      const floorTex = floorTextures.find(i=>i.complete && i.naturalWidth>0) || null;
      const roofTex = roofTextures.find(i=>i.complete && i.naturalWidth>0) || null;
      const planeStep = Math.max(3, Math.floor(w / 360));
      // prepare left/right ray directions
      const rayDirLeftX = Math.cos(player.dir - fov/2);
      const rayDirLeftY = Math.sin(player.dir - fov/2);
      const rayDirRightX = Math.cos(player.dir + fov/2);
      const rayDirRightY = Math.sin(player.dir + fov/2);
      if(floorTex){
        const texW = floorTex.naturalWidth, texH = floorTex.naturalHeight;
        for(let y = centerY+1; y < h; y += 2){
          const p = y - centerY;
          const rowDistance = (0.5 * h) / p; // approximation
          const stepX = (rowDistance * (rayDirRightX - rayDirLeftX)) / w;
          const stepY = (rowDistance * (rayDirRightY - rayDirLeftY)) / w;
          let floorX = player.x + rowDistance * rayDirLeftX;
          let floorY = player.y + rowDistance * rayDirLeftY;
          for(let x = 0; x < w; x += planeStep){
            const tx = Math.floor(((floorX * texW) % texW + texW) % texW);
            const ty = Math.floor(((floorY * texH) % texH + texH) % texH);
            try{
              ctx.drawImage(floorTex, tx, ty, 1, 1, x, y, planeStep, 2);
            }catch(e){}
            floorX += stepX * planeStep; floorY += stepY * planeStep;
          }
        }
      }
      if(roofTex){
        const texW = roofTex.naturalWidth, texH = roofTex.naturalHeight;
        for(let y = 0; y < centerY; y += 2){
          const p = centerY - y;
          const rowDistance = (0.5 * h) / p;
          const stepX = (rowDistance * (rayDirRightX - rayDirLeftX)) / w;
          const stepY = (rowDistance * (rayDirRightY - rayDirLeftY)) / w;
          let floorX = player.x + rowDistance * rayDirLeftX;
          let floorY = player.y + rowDistance * rayDirLeftY;
          for(let x = 0; x < w; x += planeStep){
            const tx = Math.floor(((floorX * texW) % texW + texW) % texW);
            const ty = Math.floor(((floorY * texH) % texH + texH) % texH);
            try{ ctx.drawImage(roofTex, tx, ty, 1, 1, x, y, planeStep, 2); }catch(e){}
            floorX += stepX * planeStep; floorY += stepY * planeStep;
          }
        }
      }

    const depthBuffer = new Array(w).fill(Infinity);
    // DDA raycasting for accurate wall texture sampling
    for(let col=0; col<w; col++){
      const cameraX = 2 * col / w - 1; // -1..1
      const rayAngle = player.dir + cameraX * (fov/2);
      const rayDirX = Math.cos(rayAngle);
      const rayDirY = Math.sin(rayAngle);

      let mapX = Math.floor(player.x);
      let mapY = Math.floor(player.y);

      const deltaDistX = Math.abs(1 / (rayDirX || 1e-9));
      const deltaDistY = Math.abs(1 / (rayDirY || 1e-9));
      let stepX, stepY;
      let sideDistX, sideDistY;

      if(rayDirX < 0){ stepX = -1; sideDistX = (player.x - mapX) * deltaDistX; }
      else { stepX = 1; sideDistX = (mapX + 1.0 - player.x) * deltaDistX; }
      if(rayDirY < 0){ stepY = -1; sideDistY = (player.y - mapY) * deltaDistY; }
      else { stepY = 1; sideDistY = (mapY + 1.0 - player.y) * deltaDistY; }

        let hit = false; let side = 0; let cell = 0;
      while(!hit){
        if(sideDistX < sideDistY){ sideDistX += deltaDistX; mapX += stepX; side = 0; }
        else { sideDistY += deltaDistY; mapY += stepY; side = 1; }
        if(mapX<0||mapX>=mapW||mapY<0||mapY>=mapH) break;
        cell = map[mapY][mapX];
        if(cell !== 0) hit = true;
      }

      if(hit){
        let perpWallDist;
        if(side===0) perpWallDist = (mapX - player.x + (1 - stepX) / 2) / (rayDirX || 1e-9);
        else perpWallDist = (mapY - player.y + (1 - stepY) / 2) / (rayDirY || 1e-9);
        if(perpWallDist <= 0) perpWallDist = 0.0001;
        depthBuffer[col] = perpWallDist;
        let sliceH = Math.floor((h / perpWallDist) * 0.5);
        if(sliceH > h) sliceH = h;
        const startY = Math.floor((h - sliceH)/2);

        let wallX = (side===0) ? (player.y + perpWallDist * rayDirY) : (player.x + perpWallDist * rayDirX);
        wallX -= Math.floor(wallX);

        const hitTex = wallTextures[cell];
        if(hitTex && hitTex.complete && hitTex.naturalWidth>0){
          let texX = Math.floor(wallX * hitTex.width);
          if(side===0 && rayDirX>0) texX = hitTex.width - texX - 1;
          if(side===1 && rayDirY<0) texX = hitTex.width - texX - 1;
          try{
            if(side===1) ctx.globalAlpha = 0.85;
            ctx.drawImage(hitTex, texX, 0, 1, hitTex.height, col, startY, 1, sliceH);
            if(side===1) ctx.globalAlpha = 1.0;
          }catch(e){}
        }
        const face = side===0 ? (stepX > 0 ? 'west' : 'east') : (stepY > 0 ? 'north' : 'south');
        for(const decal of getWallDecals(mapX, mapY, face)){
          drawWallDecalColumn(decal, wallX, col, startY, sliceH);
        }
      }
    }

    const sortedProps = props
      .map(p => ({...p, dist: Math.hypot(p.x - player.x, p.y - player.y)}))
      .sort((a,b) => b.dist - a.dist);
    for(const prop of sortedProps){
      renderBillboardSprite(propImgs[prop.img], prop.x, prop.y, prop.scale, prop.floor || 0.2, depthBuffer, w, h);
    }

    // render enemies as sprites (depth-tested with depthBuffer)
    for(const en of enemies){
      if(!en.alive && en.hp<=0) continue;
      const dx = en.x - player.x, dy = en.y - player.y; const dist = Math.hypot(dx,dy);
      const ang = Math.atan2(dy,dx);
      let relAng = ang - player.dir; while(relAng<-Math.PI) relAng += Math.PI*2; while(relAng>Math.PI) relAng -= Math.PI*2;
      if(Math.abs(relAng) > fov/2) continue;
      const screenX = Math.floor((0.5 + relAng / fov) * w);
      // sprite size scales with distance but we ensure minimum/maximum to keep visibility consistent
      const size = Math.max(48, Math.min(256, Math.floor((h / Math.max(dist,0.5)) * 0.7)));
      // pick state based on distance (idle far, walk near)
      const state = (en.alive ? (dist > 4 ? 'idle' : 'walk') : 'die');
      const anim = (enemyImgs[en.type] && enemyImgs[en.type][state]) ? enemyImgs[en.type][state] : (enemyImgs[en.type] && enemyImgs[en.type]['idle']);
      const frames = anim && anim.frames && anim.frames.length ? anim.frames : [];
      if(frames.length === 0) continue;
      const frameIndex = Math.floor(en.animTime * (anim.fps || 1)) % frames.length;
      const img = frames[frameIndex];
      const drawX = screenX - Math.floor(size/2);
      const drawY = Math.floor((h - size)/2);
      const col = Math.max(0, Math.min(w-1, screenX));
      if(dist < depthBuffer[col]){
        try{
          ctx.drawImage(img, drawX, drawY, size, size);
        }catch(e){}
      }
    }

    // draw visual bullets (shot.png) — project to screen and depth-test
    for(const b of bullets){
      const dx = b.x - player.x, dy = b.y - player.y; const dist = Math.hypot(dx,dy);
      const ang = Math.atan2(dy,dx);
      let relAng = ang - player.dir; while(relAng<-Math.PI) relAng += Math.PI*2; while(relAng>Math.PI) relAng -= Math.PI*2;
      if(Math.abs(relAng) > fov/2) continue;
      const screenX = Math.floor((0.5 + relAng / fov) * w);
      const size = Math.max(6, Math.floor((h / Math.max(dist,0.5)) * 0.02 * 40));
      const drawX = screenX - Math.floor(size/2);
      // keep bullets near center/crosshair, using angular offset to nudge horizontally and vertically
      const cy = Math.floor(h/2);
      const drawY = cy + Math.floor(relAng * w * 0.08);
      const col = Math.max(0, Math.min(w-1, screenX));
      if(dist < depthBuffer[col]){
        try{ if(shotImg.complete) ctx.drawImage(shotImg, drawX, drawY, size, size); }catch(e){}
      }
    }

    // render muzzle flashes at the gun muzzle when present
    if(muzzleFlashes.length>0 && shotImg.complete){
      // compute gun draw rect to derive muzzle position
      const gunImgToDraw = (gunState.state==='firing' ? gunImgs.fire : (gunState.state==='recoil' ? gunImgs.recoil : (gunState.state==='empty' ? gunImgs.empty : (gunState.state==='reloading' ? gunImgs.reload : gunImgs.idle))));
      if(gunImgToDraw.complete && gunImgToDraw.naturalWidth>0){
        const gunGw = Math.floor(w * 0.38);
        const gunGh = Math.floor(gunGw * (gunImgToDraw.naturalHeight / gunImgToDraw.naturalWidth));
        const gunX = Math.floor((w-gunGw)/2);
        const gunY = h - gunGh - aimOffsetY; // use aimOffsetY so gun and muzzle align
        // approximate muzzle position relative to gun sprite (tweak offsets if needed)
        const muzzleX = gunX + Math.floor(gunGw * 0.52);
        const muzzleY = gunY + Math.floor(gunGh * 0.32);
        for(const mf of muzzleFlashes){
          const alpha = Math.max(0, Math.min(1, mf.life / 0.12));
          ctx.globalAlpha = alpha;
          const ms = Math.floor(gunGw * 0.12 + (1-alpha) * 10);
          try{ ctx.drawImage(shotImg, muzzleX - Math.floor(ms/2), muzzleY - Math.floor(ms/2), ms, ms); }catch(e){}
          ctx.globalAlpha = 1.0;
        }
      }
    }

    // draw top-left health UI and bottom weapon/ammo HUD BEFORE drawing the gun
    if(uiTop.complete && uiTop.naturalWidth>0){
      const tx = 12, ty = 12;
      const tw = Math.min(220, uiTop.naturalWidth);
      const th = Math.floor(tw * (uiTop.naturalHeight / uiTop.naturalWidth));
      try{ ctx.drawImage(uiTop, tx, ty, tw, th); }catch(e){}
    }
    if(uiBottom.complete && uiBottom.naturalWidth>0){
      const bw = Math.min(Math.floor(w * 0.45), 340, uiBottom.naturalWidth);
      const bh = Math.floor(bw * (uiBottom.naturalHeight / uiBottom.naturalWidth));
      const bx = Math.floor((w - bw) / 2);
      const by = h - bh - 8;
      try{ ctx.drawImage(uiBottom, bx, by, bw, bh); }catch(e){}
      // ammo text overlay (on top of UI)
      ctx.fillStyle = '#fff'; ctx.font = Math.max(12, Math.floor(bh*0.28)) + 'px Segoe UI, Arial'; ctx.textAlign='center'; ctx.fillText(gunState.ammo + ' / ' + gunState.maxAmmo, bx + Math.floor(bw*0.74), by + Math.floor(bh*0.58));
      ctx.textAlign='start';
    }

    // draw HUD gun (on top) - snap to bottom so gun touches screen bottom
    let gunImgToDraw = gunImgs.idle;
    if(gunState.state==='firing') gunImgToDraw = gunImgs.fire;
    if(gunState.state==='recoil') gunImgToDraw = gunImgs.recoil;
    if(gunState.state==='empty') gunImgToDraw = gunImgs.empty;
    if(gunState.state==='reloading') gunImgToDraw = gunImgs.reload;
    if(gunImgToDraw.complete && gunImgToDraw.naturalWidth>0){
      const gw = Math.floor(w * 0.38); // width of gun on screen
      const gh = Math.floor(gw * (gunImgToDraw.naturalHeight / gunImgToDraw.naturalWidth));
      ctx.drawImage(gunImgToDraw, Math.floor((w-gw)/2), h - gh - aimOffsetY, gw, gh);
    }

    
  }

  requestAnimationFrame(loop);
  // menu start handling
  window.addEventListener('load', ()=>{
    const startBtn = document.getElementById('startBtn');
    const menu = document.querySelector('.menu');
    // init audio and play menu music (if available)
    try{ if(window.sfx && window.sfx.init) window.sfx.init(); if(window.sfx && window.sfx.playMusic) window.sfx.playMusic('menu'); }catch(e){}
    if(startBtn){
      startBtn.addEventListener('click', ()=>{
        if(menu) menu.style.display='none';
        // switch music
        try{ if(window.sfx && window.sfx.stopMusic) window.sfx.stopMusic('menu'); if(window.sfx && window.sfx.playMusic) window.sfx.playMusic('level'); }catch(e){}
        // attempt to play voice snippet if present
        try{
          const v = new Audio('assets/sfx/voice_start.wav'); v.play().catch(()=>{});
        }catch(e){}
        running = true;
        last = performance.now();
      });
    }
  });
})();

// --- Menu image loader (replaces cropper) ---
(function(){
  window.addEventListener('load', ()=>{
    const menuImg = document.getElementById('menuImage');
    if(menuImg) menuImg.src = 'title.png';
    // remove any leftover crop UI elements if present
    const ids = ['uiFile','cropCanvas','saveTop','saveBottom','cropDownloads'];
    for(const id of ids){ const el = document.getElementById(id); if(el) el.remove(); }
  });
})();
