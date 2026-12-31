from playwright.sync_api import sync_playwright
from pathlib import Path
import os
os.chdir(Path(__file__).resolve().parents[1])
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM'),args=['--no-zygote','--disable-software-rasterizer','--disable-gpu','--disable-dev-shm-usage','--js-flags=--max-old-space-size=256'])
 p=b.new_page(viewport={'width':1280,'height':720})
 p.on('pageerror',lambda e:print(e.stack[:300]))
 def serve(r):
  path=Path(r.request.url.split('local/')[1])
  if path.name=='main.js':
   r.fulfill(content_type='text/javascript',body=path.read_text().replace('prepare().then(','''
window.audit=()=>{
 const check=(pass,msg)=>{if(!pass)throw Error(level+' '+msg)};
 let wins=0;
 stop=(title,end)=>{check(end,'end');wins++};
 saveRun=()=>{};
 window.sfx.play=()=>{};
 const load=n=>{$('venue').value=n;reset();wins=0};
 for(let n=0;n<24;n++)for(const side of [1,-1]){
  load(n);
  const door=secrets.at(-1);
  check(door.passage,'missing passage');
  const {x,y,dx,dy,passage:length}=door;
  const start=side===1?-1:length;
  enemies.forEach(e=>e.hp=0);
  Object.assign(player,{x:x+.5+start*dx,y:y+.5+start*dy});
  trace(side*dx,side*dy);
  check(tile(wallX,wallY)==='S','panel');
  uncover();
  check(door.open,'uncover');
  for(let i=0;i<(length+1)*8;i++)move(player,side*dx/8,side*dy/8,.18);
  check(Math.abs(player.x-x-.5-(start+side*(length+1))*dx)<.01&&
    Math.abs(player.y-y-.5-(start+side*(length+1))*dy)<.01,'collision '+side);
 }
 const at=(id,key='mark')=>{
  const a=props.find(p=>p[key]===id);check(a,id);player.x=a.x;player.y=a.y;
 };
 const pathTo=(tx,ty)=>{
  const q=[[player.x|0,player.y|0]],seen=new Set();
  for(const [x,y] of q){
   if(x===tx&&y===ty)return true;
   for(const [i,j] of [[x-1,y],[x+1,y],[x,y-1],[x,y+1]]){
    const id=j*64+i;
    if(seen.has(id)||map[j]?.[i]!=='.'||!stepOK({x:x+.5,y:y+.5},i+.5,j+.5))continue;
    if(props.some(a=>!a.used&&a.r>.1&&i===(a.x|0)&&j===(a.y|0)))continue;
    seen.add(id);q.push([i,j]);
   }
  }
  return false;
 };
 const win=()=>check(wins===1&&guru.hp>0,'alternate win');
 const locked=()=>check(wins===0,'premature exit');
 for(const n of [4,6,11,12]){
  load(n);at(25,'id');cards=7;stats.remixed=true;earlyGoal();locked();
  if(n===4)stats.surgeUntil=18;
  if(n===6)stats.hot=21;
  if(n===11){guru.phase=3;guru.open=1}
  if(n===12)stats.spotlight=3;
  earlyGoal();win();
 }
 load(13);at('B12','terminal');Object.assign(stats,{changed:true,checked:true,bag:true,limit:60,seconds:29});
 airportUse();locked();stats.seconds=30;airportUse();win();
 load(14);at('ESCAPE','ship');Object.assign(stats,{pump:true,seals:3,launched:true,roll:.2});
 shipUse();locked();stats.roll=0;shipUse();win();
 load(15);at('MUTE');stats.wings=3;festUse();locked();stats.bestBeat=4;festUse();win();
 load(16);at('BRAKE');endUse();locked();stats.crossed=true;stats.steam=4;at('VENT');endUse();at('BRAKE');endUse();win();
 load(19);at('EXIT');stats.docked=true;storeUse();locked();at('LUNCH');storeUse();at('EXIT');storeUse();win();
 load(20);stats.matches=7;at('DELETE');dateUse();locked();at('BLOCK');dateUse();at('DELETE');dateUse();win();
 load(21);room(27,19,33,19);at('BISCUIT');exUse();locked();stats.muted=2;exUse();locked();
 check(stats.rescue&&map[41][22]==='X'&&map[41][18]==='.'&&pathTo(30,56),'fire stairs');
 player.x=30.5;player.y=56.5;exStep(.01);win();
 for(const [cast,clean] of [[true,true],[false,false],[false,true]]){
  load(22);stats.cast=cast;stats.cleanTrial=clean;tvDuel();
  check(stats.round===Number(!cast&&clean),'vote');
 }
 for(const n of [8,21,22]){
  load(n);
  const cells=new Set();
  for(const a of [...props,...enemies]){
   check(tile(a.x,a.y)==='.'&&!cells.has(cellOf(a)),'spawn '+a.x+','+a.y);
   cells.add(cellOf(a));
   if(a.id!==undefined)check(feet(a)+a.h<=roofZ[cellOf(a)]+.01,'headroom '+a.id+' '+a.x+','+a.y);
  }
 }
 load(8);
 check(!pathTo(23,1)&&pathTo(23,6),'roof access');
 const air=props.find(a=>a.aircast);
 Object.assign(player,{x:23.5,y:41.5,dir:-Math.PI/2,pitch:0});cos=0;sin=-1;fire();
 check(air.durability<36,"pistol vs drone");
 for(let i=0;i<850;i++){
  broadcastStep(.05);
  check(tile(air.x,air.y)==='.'&&!props.some(p=>p!==air&&p.r>.1&&Math.hypot(air.x-p.x,air.y-p.y)<.5),'drone collision '+air.x+','+air.y);
 }
 crumble(props.find(a=>a.relay),8);
 const x=air.x,y=air.y;broadcastStep(.05);check(x===air.x&&y===air.y,'jam');
 crumble(air,36);player.x=x;player.y=y;broadcastStep(.05);
 player.x=23.5;player.y=6.5;eraseTape();check(stats.erased&&pathTo(23,1),'erase');
 load(21);check(!pathTo(30,4)&&pathTo(14,14),'archive');
 at('RECEIPT');exUse();at('PROOF');exUse();check(!enemies[2].hp,'alibi');
 for(const vote of [0,1])for(const second of [0,1]){
  load(22);stats.results=[vote,second,second];stats.cleanTrial=true;
  const order=vote?[0,2,1,3]:[0,1,2,3];
  for(let i=0;i<3;i++){
   const k=order[i],next=order[i+1];
   player.x=28.5;player.y=[50,37,23][k]+.5;
   check(!pathTo(28,8),'early stage');
   tvDuel();
   check(stats.round===next&&pathTo(28,[50,37,23,8][next]),'voted gate '+vote+second+' '+k);
   if(i===0)check(!pathTo(28,vote?37:23),'trial skip');
  }
 }
 return '48 passage crossings, 11 alternate exits, rescue stairs and audience gate paths passed';
};
prepare().then('''))
  else:r.fulfill(path=str(path))
 p.route("http://local/**",serve)
 p.goto('http://local/index.html');p.wait_for_function("!document.getElementById('startBtn').disabled")
 print(p.evaluate("audit()"))
 b.close()
