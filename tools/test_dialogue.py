from playwright.sync_api import sync_playwright
from pathlib import Path
import os
os.chdir(Path(__file__).resolve().parents[1])
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv("CHROMIUM"),args=['--no-zygote','--disable-gpu','--disable-software-rasterizer','--disable-dev-shm-usage','--autoplay-policy=no-user-gesture-required'])
 p=b.new_page()
 errors=[]
 p.on("pageerror",lambda e:errors.append(str(e)))
 def serve(r):
  path=Path(r.request.url.split('local/')[1])
  if path.name=='sfx.js':
   r.fulfill(content_type='text/javascript',body=path.read_text().replace('window.sfx={call,','''window.audit=async()=>{
     const s=window.sfx;
     s.init();await ready;
     let count=0;
     for(let n=0;n<24;n++){
       resetTalk(n);await ready;active=true;
       if(n>=10){
         if(!heckle())throw Error("No heckle "+n);
         silence();
       }
       if(n===6||n===21){
         for(const id of n===6?[146,147,148,149]:messages){
           cue(id);
           if(!talking||!caption.textContent.includes(script[id])||!mouthEnergy(talking.buffer))
             throw Error('Missing voice '+id);
           silence();
         }
       }
       if(n===23){
         cue(509);if(!talking)throw Error('No opening');
         talking.onended();if(!caption.textContent.includes(script[510]))throw Error('Lost response');
         silence();
       }
     }
     function mouthEnergy(b){return b.getChannelData(0).some(x=>Math.abs(x)>.01)}
     for(let i=0;i<script.length;i++){
       if(replies.has(i))continue;
       const clip=await decode('line'+i);
       if(!mouthEnergy(clip))throw Error('Silent '+i);
       count++;
     }
     return [count,script.length];
   };window.sfx={call,'''))
  elif path.name=='index.html':
   r.fulfill(content_type='text/html',body=path.read_text().replace('<script src="src/main.js"></script>',''))
  else:r.fulfill(path=str(path))
 p.route('http://local/**',serve)
 p.goto('http://local/index.html')
 counts=p.evaluate('audit()')
 assert counts==[523,537] and not errors,(counts,errors)
 print(counts,'recorded / scripted. All 24 banks and 14 guest exchanges passed')
 b.close()
