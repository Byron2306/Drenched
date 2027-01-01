"""Exercise R37 squad timing and boss damage in the browser game runtime."""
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
window.runCombat=()=>{
 const check=(value,msg)=>{if(!value)throw Error(msg)};
 const load=(v,m)=>{$('venue').value=v;$('difficulty').value=m;reset();clock=5;arena=true};
 const lane=()=>{
  room(4,4,15,13);props.length=cover.length=0;
  Object.assign(player,{x:6.5,y:8.5,dir:0,pitch:0,hp:100});
  cos=1;sin=lateralX=lateralY=0;
 };
 const losses=[];
 for(let m=0;m<3;m++){
  load(13,m);lane();
  Object.assign(guru,{x:11.5,y:8.5,hp:300});
  for(let i=0;i<30;i++){soak(guru,3,6);clock+=.09}
  losses.push(300-guru.hp);
  if(!m){check(!guru.returnAt&&guru.hp===210,'easy');continue}
  check(braced(guru)&&guru.returnAt,'return warning');
  player.y+=1;returnFire(guru);
  check(cups.length===(m===2?3:1)&&Math.abs(cups[0].vy)<.01,'locked return');
  check(cups.every(b=>b.rebound),'return jet');
  player.y=8.5;enemies.splice(0,enemies.length,guru);
  slot=6;player.ammo=20;cooldown=refill=0;
  fire();check(cups.some(b=>Math.abs(b.vy)<.01),'hydrant erased counter');
  const before=guru.hp;soak(guru,3,4,'hose');
  check(before-guru.hp<=1,'shared brace');
  soak(guru,5,1,'pump');check(!braced(guru)&&guru.cracked>clock,'pump');
  const opened=guru.hp;clock+=.75;soak(guru,3,6);check(opened-guru.hp===3,'swap time');
  clock+=2;for(let j=0;j<6;j++)soak(guru,6,6);
  clock+=2;const cooled=guru.hp;soak(guru,6,6);check(cooled-guru.hp===6,'cooldown');
 }
 check(losses[0]>losses[1]&&losses[1]>losses[2],'difficulty');
 for(const [id,[v,name]] of cases.entries()){
  load(v,2);
  const k=v===21?id-15:id-19,e=v===21||v===22?enemies[k]:guru;
  const [x,y]=v===21?[[9,46],[10,24],[43,24],[29,9]][k]:v===22?[12,[46,33,20,9][k]]:[9,9];
  Object.assign(player,{x:x+.5,y:y+.5});
  Object.assign(e,{x:x+2.5,y:y+.5,started:true,hidden:false,locked:false,casting:false,open:999,vent:0});
  activeTower=null;
  if(v===22)Object.assign(stats,{live:'duel',round:k});
  if(v===21)stats.broken=2;
  check(bossWindow(e),name+' active');
  const hp=e.hp;
  for(let i=0;i<12;i++){soak(e,6,6);clock+=.09}
  check(braced(e)&&e.hp<hp&&e.hp>0&&hp-e.hp<=10,name+' headshot cap '+hp+' -> '+e.hp);
 }
 const pack=(m,n=3)=>{
  load(0,m);lane();arena=false;enemies.length=0;
  for(let i=0;i<n;i++)enemies.push({x:9.5+i,y:8.5,hp:8,age:0,wait:1,alert:true,wind:0,stun:0,foam:0,type:i});
  return enemies;
 };
 const scans=n=>{for(let i=0;i<n;i++){tacticalStep();clock+=.25}};
 pack(0);refill=1;scans(6);check(!enemies.some(e=>e.order),'no easy orders');
 pack(1);scans(5);check(tactics.call==='PIN','camp response');
 const rear=enemies[2];check(rear.order.role==='COVER','cover');
 map[8][8]='1';clock+=1.2;followOrder(rear,.04);check(!cups.length,'cover through wall');
 pack(2);refill=1;scans(1);check(tactics.call==='RELOAD'&&enemies[0].order.role==='PRESS','reload');
 const x=enemies[0].x;followOrder(enemies[0],.04);check(enemies[0].x<x,'press');
 enemies[2].stun=1;followOrder(enemies[2],.04);check(!enemies[2].order,'interrupt');
 pack(1);lateralY=3;scans(3);check(tactics.call==='CUT OFF','strafe read');
 lateralY=-3;scans(1);check(tactics.read!=='CUT OFF','unlearn');
 pack(1);lateralX=-3;scans(3);check(tactics.call==='CHASE','retreat');
 pack(1);held=true;slot=6;scans(3);held=false;check(tactics.call==='SPLIT','stream');
 pack(2);map[8][8]='1';scans(6);check(!tactics.call,'wall');
 pack(2);scans(1);clock+=1;followOrder(enemies[2],.04);
 check(cups.length===1,'cover release');tacticalHUD();
 return {bosses:cases.length,losses};
};
prepare().then('''))
    p.route('http://local/**',serve)
    p.goto('http://local/index.html')
    p.wait_for_function("!document.querySelector('#startBtn').disabled")
    print(p.evaluate('runCombat()'))
    assert not errors,errors
    b.close()
