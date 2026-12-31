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
 const checkpoint=saveRun;saveRun=()=>{};
 const reload=()=>{checkpoint();const r=readSlot(level);check(r?.player,"save "+level);reset();restoreRun(r)};
 window.sfx.play=()=>{};
 const load=n=>{$('venue').value=n;reset();wins=0};
 const fills=[],rewards=[],losses=[],spacing=[];
 for(let mode=0;mode<3;mode++){
  $('difficulty').value=mode;load(0);player.ammo=0;
  fills.push(refillTime());supply();rewards.push(player.ammo);
  check(refillTime()<fills[mode],'partial fill');
  damage(10);damage(10);losses.push(100-player.hp);
  const a={wait:0},b={wait:0};engage(a);engage(b);spacing.push(b.wait);
  check(a.wait===0&&b.wait>0,'stagger');
  load(8);player.ammo=0;Object.assign(player,{x:21.5,y:37.5});
  check(refillTime()<fills[mode],'pool bonus');
  for(let n=0;n<24;n++){
   load(n);check(difficulty===mode,'mode');
   update(.016);render();
   check(Number.isFinite(player.hp)&&player.hp>0,'opening');
  }
 }
 check(fills[0]<fills[1]&&fills[1]<fills[2]&&spacing[0]>spacing[1]&&spacing[1]>spacing[2],'difficulty progression');
 check(rewards.join()==='5,3,2'&&losses.join()==='6,10,14','water and damage');
 $('difficulty').value=1;
 check(campaign.length===24&&new Set(campaign).size===24&&campaign.slice(-3).join()==='23,17,18','encore order');
 // Fire down a controlled stockroom aisle. Real cover, shot and collision paths.
 load(19);
 const dummy=enemies[0];
 props.length=cover.length=enemies.length=cups.length=0;
 room(39,22,50,24);
 Object.assign(player,{x:40.5,y:23.5,dir:0,pitch:0,ammo:96});
 Object.assign(dummy,{x:44.5,y:23.5,type:0,hp:12});
 enemies.push(dummy);
 slot=12;focus=true;held=true;
 const shield={x:42.5,y:23.5,h:1.4,r:.48,id:64,pane:true,durability:2};
 props.push(shield);cover.push(shield);
 cups.push({x:43,y:23.5,height:.64});
 hose();
 check(shield.durability===0&&stats.broken===1&&dummy.hp===12&&cups.length===1,'first surface');
 check(drops.some(a=>a.shard),'shards');
 const glass={...shield,x:45.45,id:64,r:.48,used:false,durability:2};
 props.push(glass);cover.push(glass);
 linePressure=1;hose();
 check(dummy.hp===9&&!cups.length&&wash.has(dummy),'focused stream');
 for(let i=0;i<12;i++)effectsStep(.016);
 check(dummy.hp===7&&!glass.durability&&stats.broken===2&&!wash.size,'body through glass');
 enemies.length=0;
 const row=[23.5,24.5,26.5].map(y=>({...shield,x:43.5,y,id:64,r:.49,durability:2,used:false}));
 props.push(...row);cover.push(...row);hose();
 check(!row[0].durability&&!row[1].durability&&row[2].durability===2,'adjacent panes only');
 focus=false;
 const pair=[23,24].map(y=>({...dummy,x:45.5,y,hp:10}));
 enemies.push(...pair);hose();
 check(pair.every(e=>e.hp===8),'fan hits each target once');
 enemies.length=0;player.pitch=-.34;
 for(let i=0;i<45;i++){hose();effectsStep(.016)}
 check(drops.length<=144&&wetMarks.length===28,'bounded runoff');
 held=false;effectsStep(2);
 check(!wetMarks.length&&!drops.length,'expiry');
 load(19);slot=12;held=true;player.ammo=96;
 for(let i=0;i<42;i++){update(.016)}
 check(linePressure===1&&player.ammo<96,'spool');
 held=false;
 for(let i=0;i<25;i++)update(.016);
 check(!linePressure,'release');
 load(19);
 check(!wash.size&&!wetMarks.length&&!kickOffset,'dry restart');
 check(art.turns.size===101,'directional cast '+art.turns.size);
 for(const [front,a] of art.turns){
  check(front&&a.sheet.width===384&&a.back*96<4*a.sheet.height,'atlas bounds');
 }
 load(0);
 const walker=enemies[0];Object.assign(walker,{x:player.x,y:player.y-3});
 const heading={dx:1,dy:0,hold:.32};
 check(bearing(walker,heading)===1,'right');
 heading.dx=-1;check(bearing(walker,heading)===-1,'left');
 heading.dx=0;heading.dy=-1;check(bearing(walker,heading)===3,'back');
 heading.dy=1;check(bearing(walker,heading)===0,'front');
 // Sample center rays across both river banks, including an exact grid line.
 const look=(x,y,dir,pitch=0)=>{
  Object.assign(player,{x,y,dir,pitch});cos=Math.cos(dir);sin=Math.sin(dir);world();
  return screenZ[(h>>1)*w+(w>>1)];
 };
 // Sample a fixed world height above the old 1.45 fence cutoff across each entrance.
 for(const [n,y,x0,x1] of [[0,35.5,7,22],[1,37.5,12,24]]){
  load(n);
  for(const angle of [-.28,0,.28])for(let x=x0;x<=x1;x++){
   const d=(y-outside)/Math.cos(angle);
   look(x+.5-d*Math.sin(angle),y,-Math.PI/2+angle,.22);
   const row=Math.floor(horizon+(eye-(n?3.36:2.56))*focal/d);
   check(row>=0&&screenZ[row*w+(w>>1)]<=d+.02,'sky gap at '+x+' facing '+angle);
  }
 }
 load(18);
 for(const dir of [0,Math.PI]){
  for(const turn of [-.18,0,.18]){
   const z=look(27.5,34.5,dir+turn);
   check(z>4&&z<12,'far bank missing '+z);
   const low=look(27.5,34.5,dir+turn,-.2);
   check(low>2&&low<4,'near wall missing '+low);
  }
 }
 look(27.5,34.5,0);
 check(trace(1,0)===2.5&&trace(1,0,0)>4&&trace(1,0,-.2)===2.5,'cover height');
 check(shotLimit(1,0,10,0)>4&&shotLimit(1,0,10,0)<5,'far bank impact');
 check(trace(-1,0,0)>4,'west bank');
 look(27.5,22.5,-Math.PI/2);
 check(trace(0,-1,0)===3.5,'skull gate');
 const actor=enemies[0];
 animateCast(.016);
 const gait=motion.get(actor),first=gait.step;
 actor.x+=.08;animateCast(.04);
 check(gait.step!==first&&gait.pace>0,'moving');
 actor.wind=.25;animateCast(.04);check(actorPose(actor,gait)===1,'brace');
 actor.wind=.1;animateCast(.04);check(actorPose(actor,gait)===2,'windup');
 actor.wind=0;animateCast(.04);check(gait.release>0,'release');
 actor.hp--;animateCast(.04);check(gait.wet>0&&gait.recoil>0,'water reaction');
 actor.hp=0;check(actorPose(actor,gait)===3,'defeat');
 for(const [v,x,y,dir] of [[4,28.5,28.5,0],[6,39.5,39.5,-Math.PI/2]]){
  load(v);if(v===4)map[28][33]='.';
  look(x,y,dir,.32);check(screenZ[w>>1]>=1e4,'skyline');
 }
 for(let n=0;n<24;n++){
  load(n);
  check(activeTiles.length<40,'tile retention '+activeTiles.length);
  for(let k=0;k<12;k++){
   screenZ.fill(NaN);
   look(player.x,player.y,k*Math.PI/6,[0,-.62,.62][k%3]);
   for(let j=0;j<screenZ.length;j++){
    if(!(screenZ[j]>0&&Number.isFinite(screenZ[j])))throw Error('depth '+n+' '+k+' '+j);
   }
  }
 }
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
 for(const n of [0,1,2,3,4,5]){
  load(n);check(secrets.length===(n<3?5:6),"opening stashes");
  for(const row of map)for(let i=0;i<row.length;i++)if("XBRG".includes(row[i]))row[i]=".";
  for(const d of secrets){
   if(d.passage)continue;
   const {x,y,dx,dy}=d;
   check(map[y][x]==="S"&&pathTo(x-dx,y-dy),"panel "+x+","+y);
   wallX=x;wallY=y;uncover();
   check(pathTo(x+dx,y+dy),"loot "+x+","+y);
   const origin=[player.x,player.y];player.x=x+dx+.5;player.y=y+dy+.5;
   check(pathTo(x-dx,y-dy),"return "+x+","+y);[player.x,player.y]=origin;
  }
 }
 const operate=name=>{
  const a=props.find(p=>p.station===name);
  check(a&&route({...player,goal:cellOf(a)})>=0,'route to '+name);
  player.x=a.x;player.y=a.y+.6;stationUse();
 };
 load(0);operate('JUKEBOX');
 for(let j=0;j<500&&stats.left;j++){player.hp=100;clock+=.05;update(.05)}
 check(cards===7,'jukebox '+JSON.stringify(enemies.filter(e=>e.crew&&e.hp>0).map(e=>[e.x,e.y])));
 load(1);operate('WASH');
 const basket=props.find(p=>p.parcel);
 for(let j=0;j<220;j++){
  jobStep(.05);check(tile(basket.x,basket.y)==='.'&&!solid[cellOf(basket)],'belt '+basket.y);
 }
 check(basket.y===24.5&&!stats.basket,'basket stop');
 operate('BASKET');operate('DRY');check(cards===7,'late collection');
 load(1);operate('WASH');at('BASKET','station');jobStep(.05);
 check(stats.basket&&stats.wash>0,'early collection');
 for(const sequence of [[1,0,2],[2,1,0],[0,2,1]]){
  load(2);stats.sequence=sequence;operate('POWER');
  for(const i of sequence)operate(['BASS','DRUM','LEAD'][i]);
  check(cards===7&&pathTo(29,25),'encore');
 }
 for(const name of ['STYLE','FOOD']){
  load(3);
  check(!pathTo(28,4)&&!pathTo(34,3),'early mall exit');
  operate(name);
  check(pathTo(28,4)&&!pathTo(34,3),'toys access');
  check(pathTo(11,4)===(name==='STYLE')&&pathTo(26,8)===(name==='FOOD'),'wrong wing');
  const cart=props.find(a=>a.rolling);
  check(cart,'cart');
  const victim=enemies[0];
  victim.x=cart.x+cart.dx*2;victim.y=cart.y+cart.dy*2;
  for(let j=0;j<60&&cart.rolling;j++)rollAisle(cart,.05);
  check(cart.used&&victim.hp<=0,'runaway cart');
  operate('EXIT');check(pathTo(34,3),'staff passage');
 }
 const task=bit=>props.find(a=>a.task&&a.bit===bit);
 for(const key of ['w','s','']){
  load(4);
  check(!pathTo(40,18)&&!pathTo(7,4)&&!pathTo(22,13),'resort gates');
  check(pathTo(5,25),'pump');
  crumble(task(1),5);
  check(pathTo(40,18)&&!pathTo(7,4),'pier');
  at('RIDE','station');rideBird();check(stats.bird,'board');
  if(key)keys.add(key);
  for(let j=0;j<120&&stats.bird;j++)birdStep(.05);
  keys.clear();
  check(!stats.bird&&player.x>=34,'stranded '+key+' '+player.x+','+player.y);
  at('DOCK','task');challengeStep(.05);
  check(cards===3&&pathTo(7,4)&&!pathTo(22,13),'villas');
  at('PASS','task');challengeStep(.05);
  check(cards===7&&pathTo(22,13)&&earnedExit(),'surf');
  clock+=19;check(!earnedExit(),'surf expired');
 }
 load(5);
 check(pathTo(5,14)&&!pathTo(35,15)&&!pathTo(4,9),'gym gates');
 const rack=task(2);crumble(rack,3);check(rack.durability===3,'early rack');
 at('RUN','task');challengeStep(.05);check(!cards,'walked');
 stats.running=true;challengeStep(.05);
 check(cards===1&&pathTo(35,15)&&!pathTo(4,9),'rack access');
 crumble(rack,3);
 check(cards===3&&pathTo(4,9)&&!pathTo(35,11),'steam access');
 const plates=props.filter(a=>a.rolling);
 check(plates.length===2,'plates');
 for(const a of plates)for(let j=0;j<70&&a.rolling;j++)rollAisle(a,.05);
 check(plates.every(a=>a.used)&&enemies.some(e=>e.hp<=0),'plate impact');
 at('HOLD','task');challengeStep(2);player.x=8;challengeStep(1);
 check(stats.vent===1.5,'hold decay');
 at('HOLD','task');challengeStep(2.6);
 check(cards===7&&pathTo(35,11),'cafe');
 for(const n of [6,7,9,10,11,12,13,14,15]){
  load(n);
  check(secrets.length===7,'secret total');
  if(n>=13)for(const row of map)for(let i=0;i<row.length;i++)if(row[i]==='X')row[i]='.';
  if(n===10){room(14,12,16,13);room(26,12,28,13)}
  if(n===12)crumble(cover.find(p=>p.radioRig),10);
  for(const bit of [1,2,4])credit(bit);
  for(const a of cover)if(a.pane)crumble(a,2);
  for(const d of secrets){
   if(d.passage||n===7&&d===secrets[0])continue;
   const {x,y,dx,dy}=d;
   if(n===9){
    const [i,j]=landing[floorAt(d)];player.x=i+.5;player.y=j+.5;
   }
   check(map[y][x]==='S'&&pathTo(x-dx,y-dy),'secret approach '+x+','+y);
   wallX=x;wallY=y;uncover();
   check(pathTo(x+dx,y+dy),'secret loot '+x+','+y);
   const start=[player.x,player.y];player.x=x+dx+.5;player.y=y+dy+.5;
   check(pathTo(x-dx,y-dy),'cache return '+x+','+y);[player.x,player.y]=start;
  }
 }
 load(6);
 check(pathTo(4,20)&&!pathTo(38,20)&&!pathTo(22,16),'counters');
 at('BREW','task');challengeStep(.01);
 check(pathTo(38,20)&&!pathTo(22,16),'order route');
 challengeStep(43);check(!cards&&pathTo(4,20),'cold order');
 challengeStep(.01);challengeStep(8);
 crumble(props.find(a=>a.boiler),2);
 check(stats.hot===39&&enemies.some(e=>e.launch),'steam');
 Object.assign(player,{x:16.5,y:23.5});
 for(const e of enemies)if((e.y|0)===23)e.hp=0;
 for(let j=0;j<145;j++)beltMove(player,.05);
 check(player.x>=29,'moving conveyor '+player.x+','+player.y);
 at('SERVE','task');challengeStep(.02);
 check(pathTo(22,16)&&!pathTo(22,10),'loft '+cards+' '+pathTo(22,16)+' '+pathTo(22,10));
 at('MIC','task');challengeStep(.02);check(earnedExit()&&pathTo(22,2),'booth');
 player.x=40.5;player.y=12.5;broadcast(.02);check(!arena,'cold store boss');
 load(7);
 check(pathTo(5,19)&&!pathTo(24,26)&&!pathTo(37,41),'lobby');
 stats.turret={x:5.5,y:20.5};challengeStep(1.6);
 check(cards===1&&pathTo(24,26)&&!pathTo(37,41),'gallery');
 at('BADGE','task');challengeStep(.03);
 check(cards===3&&pathTo(37,41)&&!pathTo(24,11),'garage');
 at('RIDE','task');startParade(task(4));
 for(let j=0;j<85&&stats.parade;j++)paradeStep(.05);
 check(cards===7&&player.y<20&&enemies.some(e=>e.launch)&&pathTo(24,11),'run '+player.x+','+player.y);
 player.x=41.5;player.y=13.5;admin(.01);check(!arena,'photo loft boss');
 load(9);
 const liftTo=f=>{
  const [x,y]=landing[f];check(pathTo(x,y),'return to lift '+f);
  player.x=x+.5;player.y=y+.5;board(1);check(ride?.to===f+1,'lift '+f);travel(3.1);
 };
 crumble(cover.find(p=>p.printer),2);check(stats.jamUntil===12,'print jam');
 for(const a of cover)if(a.security)crumble(a,4);
 check(cards===1,'camera bypass');liftTo(0);
 check(pathTo(57,5)&&pathTo(36,24),'payroll routes');
 at('COPY','memo');paperLeak();check(cards===1,'empty copier');
 at('PAYSLIP','memo');paperLeak();check(stats.pay,'payslip');
 at('COPY','memo');paperLeak();check(cards===3,'copy');liftTo(1);
 for(const a of cover)if(a.pane)crumble(a,2);
 for(const p of cover.filter(p=>p.shred)){
  check(route({...player,goal:cellOf(p)})>=0,'shredder');
  crumble(p,5);
 }
 check(cards===7&&stats.files===2,'archive');liftTo(2);
 check(pathTo(46,35),'review');
 for(const first of ['WEST','EAST']){
  load(10);
  check(!pathTo(21,21),'unbroken glass');
  for(const a of cover)if(a.pane)crumble(a,2);
  check(!pathTo(21,2)&&!pathTo(15,12)&&pathTo(9,36),'sump');
  operate(first);check(pathTo(15,12)&&pathTo(27,13)&&enemies.some(e=>e.stun===3),'flush');
  operate(first==='WEST'?'EAST':'WEST');
  clock=1;operate('VENT');check(cards===3&&!pathTo(21,2),'red vent');
  clock=1.9;operate('VENT');check(cards===7&&pathTo(21,2),'green vent');
  Object.assign(player,{x:10.5,y:7.5});tankBoss(.02);check(!arena,'filter boss');
 }
 load(11);
 const slides=props.filter(a=>a.slide);
 check(slides.length===8&&!pathTo(24,2),'park');
 for(const p of slides){
  check(tile(p.tx+.5,p.ty+.5)==='.','landing');
  if(p.y<12&&p.x>14&&p.x<34)continue;
  check(route({...player,goal:cellOf(p)})>=0,'slide '+p.x+','+p.y);
 }
 const enter=p=>{player.x=p.x;player.y=p.y+.5;startSlide(p);slideStep(1.4)};
 player.hp=50;
 enter(slides.find(p=>p.bonus));check(!cards,'bonus slide');
 enter(slides[0]);check(cards===1&&player.hp===68,'combo');
 enter(slides[1]);check(cards===3&&!pathTo(24,2),'VIP bypass');
 crumble(cover.find(a=>a.tank),2);check(pathTo(24,2),'VIP route');
 Object.assign(player,{x:4.5,y:9.5});moist(.03);check(!arena,'tower boss');
 load(12);
 check(!pathTo(24,2)&&!pathTo(24,21)&&pathTo(5,16)&&pathTo(9,42),'maze');
 crumble(cover.find(a=>a.radioRig),10);
 check(pathTo(24,15)&&pathTo(24,21)&&!pathTo(24,2),'balcony');
 Object.assign(player,{x:24.5,y:21.5});takeDeck();takeover(10);
 check(stats.remixed&&pathTo(24,2),'wedding exit');
 for(const n of [11,12]){
  load(n);
  const p=cover.find(a=>a.raft||a.trolley);
  const e=enemies[0];e.x=p.x+2*p.dx;e.y=p.y+2*p.dy;
  if(n===11){e.x=p.x;e.y=p.y+2}
  crumble(p,2);for(let j=0;j<100&&p.rolling;j++)rollAisle(p,.05);
  check(p.used&&e.hp<=0&&e.launch&&!stats.rolling,'rolling impact');
  if(n===12)check(stats.slicks.length,'cake');
 }
 for(const n of [4,6,11,12]){
  load(n);at(25,'id');cards=7;stats.remixed=true;earlyGoal();locked();
  if(n===4)stats.surgeUntil=18;
  if(n===6)stats.hot=21;
  if(n===11){guru.phase=3;guru.open=1}
  if(n===12)stats.spotlight=3;
  earlyGoal();win();
 }
 load(13);
 check(!pathTo(9,6)&&pathTo(50,48)&&pathTo(8,49),'airport ground');
 at('FAST PASS','terminal');airportUse();
 check(stats.fastPass&&!pathTo(9,6)&&map[4][16]==='X','early pass');
 at('CHECK IN','terminal');airportUse();at(1,'luggage');airportUse();
 check(stats.bag&&pathTo(9,6)&&!pathTo(27,4),'security');
 at('A7','terminal');airportUse();reload();check(stats.fastPass,"saved pass");
 check(pathTo(27,4)&&pathTo(45,6)&&map[4][38]==='.','bridge');
 Object.assign(player,{x:17.5,y:4.5});
 for(const e of enemies)if((e.y|0)===4)e.hp=0;
 for(let j=0;j<220;j++)beltMove(player,.05);
 check(player.x>=38,'eastbound express');
 load(14);
 check(pathTo(3,55)&&pathTo(34,56)&&!pathTo(7,12),'aft stairs');
 at('DUCK','ship');shipUse();reload();check(stats.duckRescue&&stats.seals===0,'rescue');
 at('PORT','ship');shipUse();at('STBD','ship');shipUse();at('PUMP','ship');shipUse();
 check(pathTo(3,9)&&pathTo(35,8),'lookouts');
 at('CREW','ship');stats.roll=.25;shipUse();at('ESCAPE','ship');shipUse();win();
 for(const n of [13,14]){
  load(n);stats.roll=1;
  const p=cover.find(a=>a.lostBag||a.barCart),e=enemies[0];
  e.x=p.x+2;e.y=p.y;
  crumble(p,2);for(let j=0;j<140&&p.rolling;j++)rollAisle(p,.05);
  check(e.hp<=0&&p.used&&!stats.rolling,'runaway cart');
  if(n===14)check(stats.slicks.length,'spill');
 }
 load(15);
 check(pathTo(6,15)&&pathTo(45,18)&&!pathTo(26,5),'riser');
 const originalBeat=window.sfx.beat;
 let beat=.5;window.sfx.beat=()=>beat;
 at('SOLO');festUse();check(!stats.drums,'offbeat');
 for(beat=1;beat<=4;beat++){festUse();festUse();check(stats.drums===beat,'one hit per beat')}
 check(stats.wings===2&&!pathTo(26,5),'solo');
 const amp=cover.find(p=>p.feedback);
 Object.assign(enemies[0],{x:amp.x-1,y:amp.y});
 crumble(amp,2);check(enemies[0].launch&&enemies[0].hp<=0,'feedback blast');
 at('THRASH');festUse();diveStep(1.1);reload();
 check(stats.wings===3&&pathTo(26,5),'solo and dive');
 window.sfx.beat=originalBeat;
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
 for(const n of [0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23]){
  load(n);
  if([19,20,23].includes(n)){
   check(secrets.length===(n===20?5:6),'secret count');
   for(const d of secrets)check(map[d.y][d.x]==='S','lost panel '+d.x+','+d.y);
  }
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
 // Both guarded transfer points and the ghost escort use the real sim clock.
 for(const n of [16,17,18]){
  load(n);check(secrets.length===6,'secret count');
  if(n===16)room(7,28,9,28);
  if(n===17)room(16,10,30,10);
  if(n===18)room(24,18,30,18);
  for(const d of secrets){
   check(map[d.y][d.x]==='S','panel '+d.x+','+d.y);
   if(d.passage)continue;
   if(n===16&&d.x>=22){player.x=26.5;player.y=43.5}
   else if(n===16){player.x=8.5;player.y=55.5}
   check(pathTo(d.x-d.dx,d.y-d.dy),'secret route '+d.x+','+d.y);
  }
 }
 load(16);
 check(pathTo(17,32)&&!pathTo(8,5),'mail train closed');
 at('TRANSFER');clock=5;endUse();check(!stats.transfer,'early transfer');
 clock=10;endUse();check(stats.transfer&&pathTo(8,5),'crossing');
 player.x=17.5;player.y=25.5;railStep(.05);
 check(stats.steam>17,'mail vent');at('VENT');endUse();at('BRAKE');endUse();win();
 load(17);at('RITUAL');endUse();at('ROSE');endUse();
 check(pathTo(4,19)&&!pathTo(23,6),'vigil route');
 at('VIGIL');endUse();player.x=3.5;player.y=20.5;cos=-1;sin=0;
 for(let i=0;i<95;i++)haunt(.05);
 check(stats.requiem&&stats.notes===2,'spirit escort');
 at('MOON');endUse();check(pathTo(23,6),'crypt stair');at('PORTAL');endUse();win();
 for(const direct of [true,false]){
  load(18);
  check(pathTo(8,14)&&pathTo(48,16)&&!pathTo(27,5),'high paths');
  player.x=27.5;cos=0;sin=-1;player.y=39.5;quench();
  check(!stats.bridge,'partial causeway');
  for(let y=38;y>=30;y--){player.y=y+.5;quench()}
  check(stats.bridge&&stats.notes===1&&!pathTo(27,5),'one seal');
  if(direct){
   player.x=9.5;player.y=26.5;
   for(let j=0;j<12;j++)forgeSpray();
  }else{
   at('BLAST');endUse();player.y+=1;
   for(let j=0;j<205;j++)hellStep(.05);
  }
  check(stats.notes===2&&pathTo(27,5)&&!props.some(a=>a.mark==='FORGE'||a.mark==='BLAST'),'Styx combination');
 }
 // Drive with the real vehicle radius, including turns at grid centres.
 const driveTo=(x,y)=>{
  const start=cellOf(player),goal=y*64+x,q=[start],prev=new Map([[start,null]]);
  for(const c of q){
   if(c===goal)break;
   const u=(c&63)+.5,v=(c>>6)+.5;
   for(const id of [c+1,c-1,c+64,c-64]){
    const a=(id&63)+.5,b=(id>>6)+.5;
    if(prev.has(id)||tile(a,b)!=='.'||!stepOK({x:u,y:v},a,b))continue;
    if(props.some(p=>!p.used&&!p.parcel&&Math.hypot(p.x-a,p.y-b)<.34+p.r))continue;
    prev.set(id,c);q.push(id);
   }
  }
  check(prev.has(goal),'truck route '+x+','+y);
  const path=[];
  for(let c=goal;c!==start;c=prev.get(c))path.unshift(c);
  for(const id of path){
   const dx=((id&63)+.5-player.x)/10,dy=((id>>6)+.5-player.y)/10;
   for(let i=0;i<10;i++)move(player,dx,dy,.34);
   check(cellOf(player)===id,'truck blocked '+(id&63)+','+(id>>6));
  }
 };
 for(const west of [true,false]){
  load(19);enemies.forEach(e=>e.hp=0);
  check(pathTo(7,38)&&pathTo(49,49)&&!pathTo(21,22),'both bays');
  at(west?'WEST':'EAST');storeUse();
  const x=west?20:43,y=west?20:26;
  check(pathTo(x,y)&&!pathTo(21,8),'stock only');
  player.x=x+.5;player.y=y+.5;storeUse();check(stats.driving,'board');
  driveTo(35,24);forks();check(stats.load,'lift');
  driveTo(west?48:15,west?25:20);forks();
  check(stats.docked&&pathTo(21,8)&&pathTo(46,8),'dispatch stairs');
 }
 load(20);
 check(!pathTo(28,8)&&pathTo(11,29)&&pathTo(45,29),'banks');
 for(let i=0;i<3;i++){
  for(const side of [0,1]){
   const a=props.find(p=>p.side===side&&p.profile===i);
   player.x=a.x;player.y=a.y+1;dateUse();
  }
  check(stats.disabled===(2<<i)-1,'matched line '+i);
  check(pathTo(50,6)&&pathTo(28,8)===(i===2),'lab access');
 }
 at('BLOCK');dateUse();check(stats.backdoor,'clean delete');
 load(20);stats.factory=true;stats.batch=0;stats.disabled=0;
 enemies.forEach(e=>e.hp=0);dateStep();
 at('MIRROR');dateUse();player.x=48.5;player.y=6.5;
 for(let j=0;j<1600&&stats.disabled!==7;j++){
  clock+=.05;dateStep();
  for(const e of enemies)if(e.hp&&e.copy!==undefined)pursue(e,.05);
 }
 check(stats.disabled===7,'scanner '+stats.disabled+' '+JSON.stringify(enemies.filter(e=>e.hp).map(e=>[e.x,e.y])));
 load(23);check(pathTo(4,18)&&pathTo(59,13),'gallery access');
 at('MIX');conUse();check(stats.scramble,'mix');
 at('UPLINK');conUse();check(!stats.upload,'early uplink');
 stats.run=3;stats.escape=65;conUse();player.x=30.5;player.y=11.5;
 conStep(.05);check(stats.upload===12,'distance');
 player.x=59.5;player.y=13.5;
 for(let i=0;i<241&&!stats.aired;i++)conStep(.05);
 check(stats.aired&&stats.wave===3,'broadcast');win();
 return '72 difficulty starts, ammo curve, hose pressure, glass slam, effect budgets, Styx sightlines, 288 camera views, enemy poses, opening routes, express bridge, duck rescue, drum solo, valve orders, slide chain, cake trolleys, balcony, coffee run, parade, payroll leak, both alarms, carts, flamingo, gym plates, steam hold, jukebox, belt, set lists, 48 passage crossings, alternate exits, mail train, vigil, both Styx routes, rescue stairs, votes, forklift routes, factory scanner and live broadcast passed';
};
prepare().then('''))
  else:r.fulfill(path=str(path))
 p.route("http://local/**",serve)
 p.goto('http://local/index.html');p.wait_for_function("!document.getElementById('startBtn').disabled")
 print(p.evaluate("audit()"))
 b.close()
