"""Script pressure drums, material breakup, wet floors and all 13 weapon slots."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM'),args=['--no-zygote','--disable-gpu','--disable-dev-shm-usage'])
    p=b.new_page(viewport={'width':1280,'height':720})
    p.set_default_timeout(120000)
    errors=[]
    p.on('pageerror',lambda e:errors.append(str(e)))
    def serve(r):
        path=root/r.request.url.split('local/')[1].split('?')[0]
        if path.name!='main.js':
            return r.fulfill(path=str(path))
        r.fulfill(content_type='text/javascript',body=path.read_text().replace('prepare().then(','''
window.moistProbe=v=>{
 window.sfx.play=window.sfx.call=window.sfx.quip=window.sfx.reaction=()=>{};
 $('venue').value=v;reset();cos=Math.cos(player.dir);sin=Math.sin(player.dir);
 const check=(ok,msg)=>{if(!ok)throw Error(v+' '+msg)};
 const drums=cover.filter(p=>p.drum);
 check(drums.length>0&&drums.length<=5,'drum count');
 for(const p of drums){
  for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++)
   check(tile(p.x+i,p.y+j)==='.','blocked ring');
  check(!props.some(a=>p!==a&&Math.hypot(p.x-a.x,p.y-a.y)<1),'overlap');
 }
 const p=drums[0];
 Object.assign(player,{x:p.x,y:p.y+1.29,dir:-Math.PI/2,pitch:-.13});cos=0;sin=-1;
 const sheet=surface(960,540);world();
 for(let j=0;j<3;j++){
  if(j){
   if(v===0){cooldown=0;fire()}
   else crumble(p,1);
  }
  check(p.durability===2-j,'damage');
  if(j===1)check(dampCells.length,'wet mark');
  if(j===2)check(!p.r&&!solid[cellOf(p)]&&stats.tanksBurst&&(![19,20,21,22].includes(v)||stats.broken===0),'collision');
  render();sheet.drawImage(canvas,j*320,0,320,180);
 }
 for(let j=0;j<13;j++){
  slot=j;player.ammo=spec().size;flash=.09;held=true;linePressure=1;
  ctx.drawImage(sheet.canvas,640,0,320,180,0,0,w,h);weapon(w/2,h/2);sheet.drawImage(canvas,(j%6)*160,180+Math.floor(j/6)*90,160,90);
  refill=fillTime=.6;refill=.3;flash=0;weapon(w/2,h/2);refill=0;
 }
 for(let j=0;j<40;j++)evaporate(.21);
 check(!dampCells.length,'dry floor');
 check(drops.length<=144,'particle budget');
 saveRun();const saved=JSON.parse(localStorage.getItem(saveKey+level));
 restoreRun(saved);check(cover.some(a=>a.drum&&a.x===p.x&&a.y===p.y&&a.durability===0&&!a.r),"wreck restore");
 render();
 if(v===0){
  // Guaranteed sight line, two open adjacent cells and an intervening wall control.
  const drums=[0,1,2].map(i=>({x:p.x+i,y:p.y,id:64,drum:true,durability:2,r:.32,h:.88}));
  cover.push(...drums);
  map[p.y|0][(p.x|0)+2]='1';drums[2].x+=.45;
  const before=stats.tanksBurst;
  crumble(drums[0],2);
  check(stats.tanksBurst===before+2&&drums[2].durability===2,'chain through cover');
 }
 held=false;
 return [drums.length,sheet.canvas.toDataURL()];
};
prepare().then('''))
    p.route('http://local/**',serve)
    p.goto('http://local/index.html')
    p.wait_for_function("!document.querySelector('#startBtn').disabled")
    import base64
    out=Path(os.getenv('VIEWS','/tmp/moist'))
    out.mkdir(exist_ok=True)
    total=0
    for v in range(24):
        count,shot=p.evaluate('v=>moistProbe(v)',v)
        (out/f'{v:02}.png').write_bytes(base64.b64decode(shot.split(',')[1]))
        print(v,count,flush=True)
        total+=count
    assert not errors,errors
    print(total,'drums checked')
    b.close()
