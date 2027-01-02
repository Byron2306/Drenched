"""Local Chromium benchmark. Same 25 scripted camera sweeps on each build."""
from playwright.sync_api import sync_playwright
from pathlib import Path
import os,json,time,sys
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM'),args=['--disable-gpu','--disable-dev-shm-usage'])
 p=b.new_page(viewport={'width':1024,'height':640})
 errors=[]
 p.on('pageerror',lambda e:errors.append(str(e)))
 def serve(r):
  f=Path(r.request.url.split('local/')[1].split('?')[0])
  if f.name=='main.js':
   if len(sys.argv)>1: f=Path(sys.argv[1])
   return r.fulfill(content_type='text/javascript',body=f.read_text().replace('prepare().then(', 'window.cmd=code=>eval(code);prepare().then('))
  r.fulfill(path=str(f))
 p.route('http://local/**',serve)
 t=time.monotonic()
 p.goto('http://local/index.html')
 p.wait_for_selector('#startBtn:enabled',timeout=120000)
 c=p.context.new_cdp_session(p)
 print(json.dumps(dict(ready=round(time.monotonic()-t,2),heap=c.send('Runtime.getHeapUsage'))),flush=True)
 p.evaluate('cmd',"""window.sfx=new Proxy(window.sfx,{get:(a,k)=>k==='beat'?()=>null:()=>false});
 window.resident=()=>{
  const seen=new Set();let bytes=0,canvas=0;
  function visit(v){
   if(!v||typeof v!=="object"||seen.has(v))return;
   seen.add(v);
   if(ArrayBuffer.isView(v))bytes+=v.byteLength;
   else if(v instanceof HTMLCanvasElement)canvas+=v.width*v.height*4;
   else if(!(v instanceof HTMLImageElement))for(const d of Object.values(Object.getOwnPropertyDescriptors(v)))visit(d.value);
  }
  visit(art);visit(floors);visit(walls);visit(ceilings);return {bytes,canvas};
 };
 window.probe=n=>{
  const t=performance.now();$('venue').value=n;reset();playing=true;
  const start=performance.now(),dir=player.dir,ms=[],hash=[];
  for(let i=0;i<42;i++){
   player.dir=dir+i*.14;cos=Math.cos(player.dir);sin=Math.sin(player.dir);
   player.pitch=.12*Math.sin(i*.52);
   const a=performance.now();render();ms.push(performance.now()-a);
   if(i%5===0){
    const buf=new Uint32Array(ctx.getImageData(0,0,w,h).data.buffer);
    let v=0;for(const b of buf)v=Math.imul(31,v)+b|0;hash.push(v);
   }
  }
  playing=false;
  return {n,reset:start-t,ms,hash,art:resident()};
 };""")
 for n in range(25):
  r=p.evaluate('cmd',f'probe({n})')
  if n%4==0:
   c.send('HeapProfiler.collectGarbage')
   r['heap']=c.send('Runtime.getHeapUsage')
  print(json.dumps(r),flush=True)
 b.close()
 assert not errors,errors
