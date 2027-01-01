"""Agency routes, evacuation and checkpoints, including a live campaign handoff."""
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
window.agencyTest=()=>{
 const check=(x,msg)=>{if(!x)throw Error(msg)};
 const at=(x,y)=>Object.assign(player,{x:x+.5,y:y+.5,dir:-Math.PI/2,pitch:0});
 check(level===24&&campaign[21]===24&&campaign[22]===23,'order');
 check(secrets.length===3&&enemies.length===31,'roster');
 const reachableCell=(x,y)=>route({x:player.x,y:player.y,goal:y*64+x})!==-1;
 check(reachableCell(23,8),'approach');
 for(let j=0;j<45;j++)update(1/60);
 keys.add('tab');render();keys.clear();
 at(19,40);for(let i=0;i<100;i++)agencyStep(.02);
 check(stats.alarms===1,'camera');
 for(const p of props)if(p.camera)crumble(p,1);
 at(23,8);agencyUse();check(stats.cut,'cut');
 for(const p of props.filter(p=>p.crew!=null)){
  check(reachableCell(p.x|0,p.y|0)&&exitPath[cellOf(p)]>=0,'no route '+p.mark);
 }
 for(const p of props.filter(p=>p.crew!=null)){
  at(p.x|0,(p.y|0)+1);agencyUse();check(p.sent,'dispatch '+p.mark);
  render();
 }
 at(23,45);agencyUse();check(!stats.safe&&playing,'early exit');
 for(let i=0;i<60;i++)agencyStep(.05);
 saveRun();const snap=readSlot(24);check(snap?.player,'save');
 reset();restoreRun(snap);
 for(let i=0;i<600;i++){
  agencyStep(.05);
  for(const p of props)if(p.sent&&!p.used)check(tile(p.x,p.y)==='.','wall');
 }
 check(stats.safe===4,'evac '+stats.safe);
 const old=structuredClone(snap);
 delete old.stats.studio;
 localStorage.setItem(saveKey+24,JSON.stringify(old));reset();restoreRun(readSlot(24));
 check(stats.studio===2&&stats.cut&&stats.safe===4&&!guru,'refit');
 at(23,45);agencyUse();check(!playing&&advance===23&&readSlot(23),'handoff');
};
prepare().then('''))
    p.route('http://local/**',serve)
    p.goto('http://local/index.html')
    p.select_option('#venue','24')
    p.click('#startBtn')
    p.click('#enter')
    p.evaluate('agencyTest()')
    assert not errors,errors
    print('Agency, alarm, routes, save restore, evacuation and handoff passed')
    b.close()
