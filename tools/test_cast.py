"""Render real enemy frames through the sprite pipeline with scripted emotions."""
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
window.castProbe=v=>{
 $('venue').value=v;reset();cos=Math.cos(player.dir);sin=Math.sin(player.dir);world();
 const sheet=surface(8*128,128*4);
 const assert=(test,msg)=>{if(!test)throw Error(v+' '+msg)};
 const seen=new Set();
 let count=0;
 for(const original of enemies){
  if(original.node||original.drone||original.extra||original===stats.mia)continue;
  const key=(original.origin??v)+'/'+original.type;
  if(seen.has(key))continue;
  seen.add(key);
  const a={...original,x:player.x+cos*3.2,y:player.y+sin*3.2,z:3.2,hp:9,age:1,wait:1,wind:0,rush:0,ice:0,crash:0,stun:0,dead:0};
  if(original===guru){guru=a;a.z=5.3;a.x=player.x+cos*a.z;a.y=player.y+sin*a.z}
  const m={step:.5,hold:0,pace:0,release:0,recoil:0,wet:0,turn:0,windMax:1};
  motion.set(a,m);
  screenZ.fill(1e5);depth.fill(1000);horizon=h/2;eye=feet(a)+.64;
  for(let j=0;j<8;j++){
   a.confident=j===0?clock+1:0;a.laughUntil=j===1?clock+1:0;
   a.exposed=j===2||j===4?clock+1:0;
   m.recoil=j===3?.18:0;a.wind=j===4?.3:0;
   if(j>=5){a.hp=0;a.dead=[.08,.36,.8][j-5]}
   assert(expression(a,m)===[0,1,2,3,-1,3,-1,-1][j],key+' reaction '+j);
   ctx.fillStyle='#252238';ctx.fillRect(0,0,w,h);sprite(a);
   const rgba=ctx.getImageData(w/2-60,h/2-55,120,100).data;
   assert(rgba.some((c,i)=>i%4===0&&c>85),key+' empty frame '+j);
   if(count<4)sheet.drawImage(canvas,w/2-85,h/2-85,170,170,j*128,count*128,128,128);
  }
  a.quit=true;a.dead=.15;assert(expression(a,m)===2,'walkout');sprite(a);
  a.dead=.55;assert(bearing(a,m)===3,'turn');sprite(a);
  count++;
 }
 assert(count>0,'no actors');
 return [count,sheet.canvas.toDataURL()];
};
prepare().then('''))
    p.route('http://local/**',serve)
    p.goto('http://local/index.html')
    p.wait_for_function("!document.querySelector('#startBtn').disabled")
    import base64
    out=Path(os.getenv('VIEWS','/tmp/cast'))
    out.mkdir(exist_ok=True)
    total=0
    for v in range(25):
        count,shot=p.evaluate('v=>castProbe(v)',v)
        (out/f'{v:02}.png').write_bytes(base64.b64decode(shot.split(',')[1]))
        print(v,count,flush=True)
        total+=count
    assert not errors,errors
    print(total,'enemy samples passed')
    b.close()
