"""Sweep level openings and height transitions, checking full depth coverage."""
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
window.viewProbe=(v,full)=>{
 $('venue').value=v;reset();
 const positions=[[player.x,player.y,player.dir]];
 const sheet=surface(480,270);
 let frames=0,bad=0,examples=[],renderMs=0;
 const signatures=new Set();
 for(let y=1;y<map.length-1;y++)for(let x=1;x<map[y].length-1;x++){
  if(map[y][x]!=='.')continue;
  const c=y*64+x;
  for(const [step,dir] of [[1,0],[64,Math.PI/2],[-1,Math.PI],[-64,-Math.PI/2]]){
   const n=c+step;
   if(map[n>>6][n&63]!=='.')continue;
   const sig=roofZ[c]===40&&roofZ[n]<40?'entrance':roofZ[c]<40&&roofZ[n]===40?'exit':
    slopeZ[c]?'slope':baseZ[n]>baseZ[c]?'step':null;
   if(sig&&!signatures.has(sig)){positions.push([x+.5,y+.5,dir]);signatures.add(sig)}
  }
 }
 for(const [i,[x,y,a]] of positions.entries()){
  for(let j=0;j<(full?12:i?1:4);j++){
   player.x=x;player.y=y;player.dir=a+j*Math.PI/(full?6:2);player.pitch=j%3===0?0:j%3===1?.36:-.36;
   cos=Math.cos(player.dir);sin=Math.sin(player.dir);
   screenZ.fill(NaN);const at=performance.now();
   if(!i&&!j)render();else world();
   renderMs+=performance.now()-at;
   if(!i&&!j)sheet.drawImage(canvas,0,0);
   frames++;
   for(let t=0;t<w*h;t++)if(!(screenZ[t]>0&&Number.isFinite(screenZ[t]))){
    bad++;if(examples.length<1)examples.push([x,y,j,t,screenZ[t]]);
   }
  }
 }
 const [x,y,angle]=positions[0];
 player.x=x;player.y=y;player.pitch=0;
 for(let j=0;j<8;j++){
  player.dir=angle+(j-4)*.12;cos=Math.cos(player.dir);sin=Math.sin(player.dir);
  move(player,cos*.06,sin*.06,.18);animateCast(.016);render();
 }
 ctx.save();screenZ.fill(1e5);
 for(let j=3;j<6;j++)screenZ[j*w]=1;
 ctx.fillStyle='black';ctx.fillRect(0,0,1,9);
 clipSector(0,1,2,8);ctx.fillStyle='white';ctx.fillRect(0,0,1,9);ctx.restore();
 const sample=ctx.getImageData(0,0,1,9).data;
 if(!sample[0]||sample[16]||!sample[28])throw Error('Occlusion failed in '+v);
 return {v,frames,bad,examples,badges:reliefs.reduce((a,b)=>a+b,0),lights:radiance.some(Boolean),renderMs:Math.round(renderMs),shot:sheet.canvas.toDataURL('image/jpeg',.92)};
};
prepare().then('''))
    p.route('http://local/**',serve)
    p.goto('http://local/index.html')
    p.wait_for_function("!document.querySelector('#startBtn').disabled")
    import base64
    output=Path(os.getenv('VIEWS','/tmp/views'))
    output.mkdir(exist_ok=True)
    count=bad=ms=0
    for i in range(24):
        data=p.evaluate('([i,f])=>viewProbe(i,f)',[i,bool(os.getenv('FULL'))])
        (output/f'{i:02}.jpg').write_bytes(base64.b64decode(data.pop('shot').split(',')[1]))
        print(data,flush=True)
        count+=data['frames'];bad+=data['bad'];ms+=data['renderMs']
    print(count,bad,ms/count)
    assert not errors and not bad,errors
    b.close()
