"""Camera separation, wall sweeps and actor visibility in all venues."""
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
window.sight=n=>{
 $('venue').value=n;reset();
 const check=(value,msg)=>{if(!value)throw Error(levelNames[n]+' '+msg)};
 const count=enemies.length;
 for(const e of enemies){
  check(tile(e.x,e.y)==='.','enemy in wall');
  check(!props.some(p=>!p.used&&p.r>.1&&(p.id<66||p.id>67)&&Math.hypot(p.x-e.x,p.y-e.y)<p.r+.17),'prop overlap');
 }
 if(n===24)for(const p of props)check(tile(p.x,p.y)==='.','buried prop '+[p.id,p.x,p.y]);
 const cast=new Map();
 for(const e of enemies)if(!e.node&&!e.drone)cast.set([e.origin??n,e.type,!!e.extra].join('/'),e);
 const x=player.x,y=player.y;
 const hit={x:x+.6,y,hp:9};
 props.length=enemies.length=0;enemies.push(hit);
 room((x|0)-1,(y|0)-1,(x|0)+2,(y|0)+1);
 baseZ.fill(0);slopeZ.fill(0);
 move(hit,-1.2,0,.17);check(hit.x-x>=.349,'camera crossed');
 hit.x=x;move(hit,.6,0,.17);check(hit.x>x+.4,'overlap stuck');
 map[y|0][(x|0)+1]='3';hit.x=x;
 move(hit,2,0,.17);check(hit.x<x+.4,'crossed wall');
 cos=1;sin=0;player.pitch=0;world();
 screenZ.fill(8);depth.fill(1);
 // Non-sky opening, opaque midsection, then another visible band.
 for(let j=3;j<6;j++)screenZ[j*w]=1;
 ctx.fillStyle='#000';ctx.fillRect(0,0,1,9);ctx.save();clipSector(0,1,2,8);
 ctx.fillStyle='#fff';ctx.fillRect(0,0,1,9);ctx.restore();
 const mask=ctx.getImageData(0,0,1,9).data;
 check(mask[0]&&!mask[16]&&mask[28],'bad aperture');
 for(const actor of cast.values()){
 Object.assign(actor,{x:x+3,y,z:3,rush:n===6&&actor===guru?1:0,wind:0,hp:10,dead:0});
 const m={pace:1,step:0,turn:0,hold:1,release:0,wet:0,facing:1,recoil:0,windMax:1};
 motion.set(actor,m);
 for(let j=0;j<12;j++){
  const angle=j*Math.PI/6;m.step=j%2;m.dx=Math.cos(angle);m.dy=Math.sin(angle);
  clock=Math.PI/36+j*Math.PI/18;
  ctx.fillStyle='#000';ctx.fillRect(0,0,w,h);sprite(actor);
  const pixels=ctx.getImageData(w/2-65,h/2-65,130,110).data;
  check(pixels.some((v,i)=>i%4!==3&&v>85),'lost frame '+j);
 }
 }
 return [count,cast.size*12];
};
prepare().then('''))
    p.route('http://local/**',serve)
    p.goto('http://local/index.html')
    p.wait_for_function("!document.querySelector('#startBtn').disabled")
    total,frames=map(sum,zip(*(p.evaluate("sight",i) for i in range(25))))
    assert not errors,errors
    print(total,'enemy starts,',frames,'rotating samples and 25 collision probes passed')
    b.close()
