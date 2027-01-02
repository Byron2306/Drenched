'use strict';
(() => {
const $ = id => document.getElementById(id);
const canvas = $('game'), ctx = canvas.getContext('2d',{alpha:false});
const clamp = (v,a,b) => Math.max(a,Math.min(b,v));
let level=0,map,props,spawns,inventory=1,carry=1,entryGear=1,advance=-1;
let secrets=[],signs={},mist=0;
const tile=(x,y)=>map[Math.floor(y)]?.[Math.floor(x)]||'1';
const levelNames=['THE DIVE','SPIN CYCLE','BACKSTAGE PASS','RETAIL THERAPY','SPLASH DAMAGE','NO REP','THE DAILY GRIND','WEEBCON 2026','UNSUBSCRIBED','CORPORATE CULTURE','WATER WORKS','WET AND WILD','TILL DEATH DO US PART','AIRPORT / FINAL CALL','SHIP HAPPENS','FEEDBACK','OFF THE RAILS','ONE LAST ENCORE','HELL HATH NO FURY','SOME ASSEMBLY REQUIRED','TERMS AND CONDITIONS','THE EX FACTOR','INFLUENCER ISLAND','THE MANOSPHERE',"NEGATIVE SPACE"];
const objectives=[
 ['POOL / BLUE','ARCADE / RED','LIVE / GOLD','NORTH EXIT'],
 ['SOAP / BLUE','DRYERS / RED','RINSE / GOLD','EAST EXIT'],
 ['WARDROBE','POWER HOUSE','MIX BOOTH','MAIN STAGE'],
 ['STYLE / BLUE','FOOD / RED','TOYS / GOLD','STAFF EXIT'],
 ['TIKI / BLUE','PUMPS / RED','VILLAS / GOLD','VIP STAGE'],['WEST / BLUE','LIFT / RED','STEAM / GOLD','CAFE EXIT'],['ROAST / BLUE','DRIVE / RED','LOFT / GOLD','GO LIVE'],['ARCADE / BLUE','ART / RED','EAST / GOLD','STAGE / MIA'],['WEST / BLUE','STUDIO / RED','SUITE / GOLD','ROOF / FEED'],['BLUE / NE','PAYROLL / NE','SHRED / GOLD','HR'],['BLUE NW','RED NE','GOLD CORE','NORTH'],['PIRATES NW','AQUARIUM NE','GOLD CORE','VIP'],['ROSES NW','CAKE NE','BALLROOM','MARQUEE'],['CHECK IN'],['SEAL BOTH HOLDS'],['DIVE BOTH STAGES'],['CLIMB CAR TWO'],['READ THE COFFIN'],['SPRAY THE LAVA'],['CHOOSE A BAY'],['PAIR WEST / EAST'],['GET BISCUIT'],['BUZZER RUN'],['STEAL THE RIG'],["UPLINK NORTH"]];
// Negative Space. The control room overlooks two studios. Cutting the uplink
// releases the fire doors. A shared reverse route takes evacuees to the van.
const teamNames=['NIA','JO','TESS','RAE'];
function agency(){
 newVenue(49,50);
 room(14,36,33,47);room(20,21,27,39); // reception and runway
 room(4,28,16,37);room(3,12,11,31);room(4,11,18,19);
 room(31,30,45,40);room(39,13,45,34);room(30,12,45,20);
 room(12,23,36,26);room(14,15,16,24);room(33,18,36,25);
 room(15,5,35,10);room(20,10,27,22); // control gallery
 room(6,5,16,8);room(6,8,8,12);room(35,6,43,9);room(40,9,43,14);
 room(5,20,8,22,'3');room(41,26,45,27,'3');
 room(20,29,21,31,'3');room(26,33,27,35,'3');
 room(14,36,16,36,'X');room(31,36,33,36,'X');
 room(17,38,18,40,'3');room(28,38,29,40,'3');
 room(39,32,40,34,'3');room(10,28,12,29,'3');
 // Approach through the freight bay or break glass into the darkroom.
 // Staggered set flats stop a shot from travelling end-to-end.
 room(5,36,8,43);room(7,41,15,43);
 room(11,21,14,24);room(14,19,16,23);room(9,22,12,23);
 room(18,29,19,34);room(16,31,20,34);
 room(20,25,24,28,'3');room(23,21,27,22,'3');
 room(18,17,22,21);room(25,17,31,20);
 room(29,22,33,24,'3');room(16,24,17,26,'3');
 room(28,27,31,32);room(30,27,39,28);room(31,23,33,27);
 room(30,14,33,17,'3');room(31,19,35,20,'3');
 // A sunken rehearsal pit and the stair inside a wraparound lighting gantry.
 room(46,15,47,35);room(37,9,38,15);room(34,7,39,10);
 room(39,19,41,22,'3');room(42,31,43,34,'3');
 room(9,13,11,16,'3');room(9,14,10,15);
 room(7,23,8,25,'3');room(10,32,12,34,'3');
 room(21,12,21,14,'3');room(26,12,26,14,'3');
 room(22,41,22,42,'3');room(26,41,26,42,'3');
 // Retractable dressing room partitions.
 for(let x=3;x<=11;x++)map[27][x]='X';
 for(let x=39;x<=45;x++)map[29][x]='X';
 for(const [x,y] of [[10,42],[10,41],[10,43],[13,30],[14,30],[37,30],[37,31],[20,39],[21,39],[22,39]])
  Object.assign(prop(64,x,y,1.4,.49),{pane:true,durability:2});
 sign(24,25,'BOOTH');sign(6,40,'EXIT');sign(40,22,'SET B');sign(23,4,'CUT FEED');sign(19,35,'NORTH');sign(17,27,'CASTING');sign(35,29,'STUDIO');
 sign(24,48,'EXIT');sign(10,10,'MAKEUP');sign(34,11,'WARDROBE');
 landmark(436,23,7,'UPLINK',1.64);
 landmark(438,23,46,'VAN',2.35);
 [[6,15],[9,33],[43,37],[36,15]].forEach(([x,y],i)=>{
  const p=landmark(431+i,x,y,teamNames[i],1.3);p.r=0;p.crew=i;
 });
 for(const [x,y] of [[19,39],[28,41],[7,34],[14,14],[38,38],[42,16],[28,24]]){
  Object.assign(prop(435,x,y,1.35,.27),{camera:true,durability:1});
 }
 furnish(437,2.15,[[31,38],[11,35],[4,14],[34,14],[44,31],[17,7],[27,9],[26,25],[15,46]]);
 furnish(436,1.35,[[16,6],[32,6],[34,7],[4,19],[42,12]]);
 furnish(17,.52,[[9,12],[43,35],[26,40],[31,8]],.05);
 stash(3,32,-1,0,30);stash(44,8,1,0,167);
 stash(17,18,1,0,0);Object.assign(secrets.at(-1),{passage:3,label:'SERVICE HATCH'});
 // The hatch links the west studio to the ramp landing.
 room(17,18,19,18,'3');map[18][17]='S';
 guests([[20,38,0],[27,37,2],[24,33,1],[26,26,2],[25,19,0],[15,23,1],[35,22,2],
  [5,25,0],[9,18,1],[14,13,2],[7,7,1],[18,8,2],[26,7,1],[34,8,0],[42,9,2],
  [40,18,1],[35,16,0],[40,25,2],[41,31,0],[36,36,1],[32,34,2],[6,31,1],[15,34,0],
  [7,41,3],[10,22,0],[19,20,1],[46,23,3],[38,11,3],[30,28,2],[30,8,3],[13,17,0]]);
 Object.assign(player,{x:24.5,y:44.5,dir:-Math.PI/2});
 pickup(18,43,1);if(!(inventory&16))prop(84,30,42,.8,.06);
}
const exitPath=new Int16Array(4096);
function planExit(){
 const dest=45*64+23;
 exitPath.fill(-1);exitPath[dest]=dest;queue[0]=dest;
 let tail=1;
 for(let i=0;i<tail;i++){
  const c=queue[i];
  for(const n of [c+1,c-1,c+64,c-64]){
   if(exitPath[n]!==-1||solid[n]||map[n>>6]?.[n&63]!=='.'||edgeRise(n,c)>.255)continue;
   exitPath[n]=c;queue[tail++]=n;
  }
 }
}
function agencyAI(e,dt){
 if(frozen(e))return iceStep(e,dt);
 e.stun-=dt;e.foam-=dt;e.wait-=dt*balance[difficulty].pace;
 if(e.stun>0||e.foam>0)return;
 const dx=e.x-player.x,dy=e.y-player.y,d=Math.max(.01,Math.hypot(dx,dy));
 if(e.type===2&&(e.rush>0||e.wind>0))return guard(e,dt,dx,dy,d);
 if(d>12||!clearLine(e,player)){
  e.wind=0;return pursue(e,dt);
 }
 engage(e);e.goal=cellOf(player);e.until=clock+3;
 if(!e.spoken&&clock>6&&d<5)e.spoken=window.sfx.heckle(e);
 if(e.type===2)return d>7?pursue(e,dt):guard(e,dt,dx,dy,d);
 if(e.wind>0){
  if((e.wind-=dt)>0)return;
  if(e.type===0){
   if(dx*cos+dy*sin>.57*d&&d<7){
    if(!$('motion').checked)blind=.22;
    damage(6);annoy(8);
   }
   window.sfx.play('metal',e);e.side*=-1;
  }else if(e.type===1){
   for(const k of [-1,0,1])shootCup(e,e.aim+k*.23,'spritz');
  }else{
   shootCup(e,e.aim,'can');
   if(!stats.cut){
    stats.exposure=1.6;stats.dronePing=true;
   }
  }
  e.wait=2.4+e.type*.39;return;
 }
 if(d>[6,7,0,10][e.type])return pursue(e,dt);
 if(e.wait<=0){
  e.aim=Math.atan2(-dy,-dx);e.wind=[.84,.63,0,1.12][e.type];return;
 }
 const back=d<3?1:d>5?-.55:0,speed=dt*1.28/d;
 move(e,(back*dx-e.side*dy)*speed,(back*dy+e.side*dx)*speed,.17);
}
function agencyHint(){
 const p=nearEnd();
 if(!stats.cut)return p?.mark==='UPLINK'?'E CUT FEED':'UPLINK / N';
 if(stats.safe===4)return p?.mark==='VAN'?'E DRIVE':'VAN / SOUTH';
 if(p?.crew!=null&&!p.sent)return 'E / GUIDE '+p.mark;
 if(stats.alarm>clock)return 'ALARM / COVER';
 return props.some(a=>a.crew!=null&&!a.sent)?'FIND CREW / TAB':'COVER EXIT';
}
function agencyUse(){
 const p=nearEnd();
 if(!stats.cut&&p?.mark==='UPLINK'){
  stats.cut=true;stats.alarm=stats.exposure=0;stats.dronePing=false;p.mark='';window.sfx.play('metal');
  for(const row of map)for(let x=0;x<row.length;x++)if(row[x]==='X')row[x]='.';
  planExit();tell('NIA / DOORS OPEN. GET US TO THE VAN.');saveRun();
 }else if(!stats.cut)tell('CONTROL ROOM / UP THE RUNWAY');
 else if(p?.mark==='VAN'&&stats.safe===4)stop('ALL ABOARD',true);
 else if(p?.crew!=null&&!p.sent){
  p.readyAt=clock+(p.crew===2?.52:.32);p.sent=true;p.mark='';p.target=exitPath[cellOf(p)];
  tell(['NIA / I HAVE THE PAYROLL FILES','JO / WATCH THE WEST HALL','TESS / I CAN DRIVE','RAE / I GOT THE VAN KEYS'][p.crew]);
  window.sfx.play('fill');saveRun();
 }else tell(agencyHint());
}
function agencyStep(dt){
 const seen=!stats.cut&&props.some(p=>p.camera&&p.durability&&Math.abs(p.x-player.x)<5&&
  Math.hypot(p.x-player.x,p.y-player.y)<5&&clearLine(player,p));
 stats.exposure=stats.dronePing?1.6:clamp(stats.exposure+(seen?dt:-2*dt),0,1.6);stats.dronePing=false;
 if(stats.exposure>=1.6&&clock>=stats.alarm){
  stats.alarm=clock+6;stats.exposure=0;stats.alarms++;
  for(const e of enemies)if(e.hp>0&&Math.hypot(e.x-player.x,e.y-player.y)<13){
   e.alert=true;e.goal=cellOf(player);e.until=stats.alarm;e.confident=clock+3;
  }
  window.sfx.play('metal');tell('CAMERA / SECURITY ALERT');
 }
 if(!stats.cut)return;
 for(const p of props){
  if(!p.sent||p.used||clock<p.readyAt)continue;
  const c=p.target;
  if(c<0){if(clock>(p.retry||0)){planExit();p.target=exitPath[cellOf(p)];p.retry=clock+1}continue}
  const x=(c&63)+.5-p.x,y=(c>>6)+.5-p.y,d=Math.hypot(x,y);
  if(d>.001){
   p.runX=x/d;p.runY=y/d;
   p.stride=(p.stride||0)+dt*5;
  }
  const pace=dt*(Math.hypot(player.x-p.x,player.y-p.y)<6?4.7:3.15);
  if(d>pace){p.x+=x*pace/d;p.y+=y*pace/d;p.bob=$('motion').checked?0:.043*Math.abs(Math.sin(clock*11));continue}
  p.x+=x;p.y+=y;p.target=exitPath[c];
  if(p.target===c){
   p.used=true;stats.safe++;window.sfx.bell(1);
   tell(stats.safe===4?'TESS / EVERYONE IN. E AT VAN':teamNames[p.crew]+' SAFE / '+stats.safe+' OF 4');saveRun();
  }
 }
}

// The Manosphere. One seat per released venue, in spawn order for saves.
const delegates=[
 [5,10,19,16,4,11,1], [7,9,20,8,6,22,2], [0,3,12,13,14,21,15]
];
const badges=['DIVE','SPIN','BACKSTAGE','MALL','RESORT','GYM','COFFEE','WEEBCON','SUBS','HR','WORKS','PARK','WEDDING','AIRPORT','CRUISE','FEST','TRAIN','','','FUKKEA','DATING','EX','ISLAND'];
const panels=['PIT','STUDIOS','FOOD ROW','KEYNOTE'];
function hall(x,y){return y<18?3:y>44?2:x<29?0:1}
// Track coordinates are tile centres. Both branches feed the north ramp.
const feeds=[
 [[12,52],[12,43],[5,43],[5,27],[19,27],[19,38],[28,38],[28,21],[12,21],[12,11],[30,11]],
 [[12,52],[41,52],[41,42],[54,42],[54,32],[37,32],[37,23],[51,23],[51,11],[30,11]]
];
function feedCells(line,visit){
 for(let i=1;i<line.length;i++){
  let [x,y]=line[i-1];
  const [u,v]=line[i],dx=Math.sign(u-x),dy=Math.sign(v-y);
  for(;;x+=dx,y+=dy){
   visit(x,y,!!dx);
   if(x===u&&y===v)break;
  }
 }
}
function manosphere(){
 newVenue(63,63);
 // Start with a pair of winding service lines, then carve the public aisles,
 // crossover balconies and a backstage return stair. No mandatory doors.
 for(const line of feeds)feedCells(line,(x,y)=>room(x-2,y-2,x+2,y+2));
 room(5,48,22,59);room(26,47,46,55);room(49,40,58,55);
 room(41,49,54,52);room(3,26,14,36);room(10,34,21,42);
 room(9,19,22,28);room(23,26,34,40);room(32,30,45,36);
 room(31,21,42,26);room(43,28,59,34);room(46,18,57,26);
 room(9,4,54,13);room(22,3,37,16);
 room(16,43,19,50);room(26,39,30,48);room(45,32,48,43);
 // East has moving studio floors that cross the line. West has a
 // switchback pit with close-range rams and a short cut for the player.
 belts.fill(0);
 for(let y=31;y<=33;y++){
  belts.fill(5,64*y+39,64*y+43);belts.fill(7,64*y+48,64*y+51);
 }
 for(let y=43;y<=46;y++)belts.fill(6,64*y+40,64*y+43);
 for(const [x,y,u,v] of [[9,30,11,33],[14,37,15,40],[16,23,20,24],[25,31,26,34],
  [32,32,33,37],[38,35,41,36],[46,29,48,30],[51,36,52,39],[54,20,55,23],
  [12,7,16,8],[23,12,24,13],[36,7,37,9],[43,12,45,13],[16,50,18,50],[32,51,34,51]])room(x,y,u,v,'3');
 furnish(379,1.22,[[10,55],[14,55],[17,45],[29,45],[47,39]]);
 furnish(380,1.65,[[7,55],[17,55],[21,50],[40,48],[52,46]]);
 furnish(381,2.2,[[8,51],[15,53],[28,49],[55,45],[26,23],[50,20]]);
 furnish(382,1.04,[[5,50],[23,53],[31,54],[52,50],[7,34],[16,34],[24,36],[35,24],[43,30],[47,25],[55,31],[19,12]]);
 furnish(387,1.68,[[7,29],[13,30],[17,39],[22,26],[7,42],[25,29]]);
 furnish(388,1.67,[[38,25],[42,34],[47,31],[56,33],[55,40],[53,26]]);
 furnish(389,1.72,[[7,49],[20,54],[29,50],[38,54],[43,49],[55,51]]);
 furnish(390,2.4,[[14,26],[18,33],[6,37],[26,10],[34,10],[51,30]]);
 furnish(384,2.14,[[39,21],[49,24],[53,31],[53,39],[39,44],[46,35]]);
 furnish(403,3.1,[[11,5],[21,7],[27,6],[33,6],[40,6],[50,5]]);
 furnish(391,2.2,[[18,6],[25,7],[35,7],[43,7],[48,9]]);
 furnish(407,1.6,[[19,10],[23,9],[37,12],[41,10],[15,12],[47,12],[30,15]]);
 furnish(392,1.34,[[30,6],[15,22],[49,21]]);
 furnish(402,1.52,[[14,10],[32,13],[47,8],[27,25],[19,56]]);
 furnish(17,.52,[[9,54],[21,53],[7,39],[13,35],[18,29],[25,39],[30,22],[10,12],[27,8],[40,13],[52,10],[49,26],[40,31],[56,42],[51,54],[32,48]],.05);
 stash(2,31,-1,0,166);stash(60,34,1,0,185);stash(59,48,1,0,167);
 landmark(430,10,52,'SWITCH',1.18).switcher=true;
 Object.assign(landmark(427,12,52,'RIG',1.45),{broadcast:true,r:0});
 landmark(393,56,53,'LIFT',2.4);
 // The mixing loft overlooks the western rail. The outer catwalk leads
 // from the studio to a live transmitter above the eastern floor.
 room(1,14,8,24);room(2,23,5,28);room(6,17,10,19);
 room(1,20,3,21,'3');room(6,22,7,23,'3');
 room(55,8,60,17);room(57,16,60,32);
 room(55,10,56,14,'3');room(57,19,58,21,'3');
 room(56,25,57,27,'3');
 room(3,45,5,56);room(1,51,3,56);
 room(29,42,37,47);room(32,43,34,46,'3');
 room(30,27,32,29,'3');room(24,21,25,23);room(20,30,23,32);
 room(44,37,46,40,'3');room(46,44,49,46,'3');
 room(17,7,19,8,'3');room(39,8,41,9,'3');

 furnish(388,1.65,[[2,16],[7,15],[5,22],[59,24],[57,11],[59,16]]);
 furnish(391,2.2,[[4,14],[60,10],[31,44],[4,54]]);
 furnish(382,1.1,[[7,17],[59,28],[36,46],[4,49],[24,31]]);
 furnish(17,.52,[[5,19],[58,14],[30,46],[3,52]],.05);
 stash(2,13,0,-1,167);stash(58,7,0,-1,185);
 landmark(430,4,17,'MIX',1.35);
 landmark(427,59,12,'UPLINK',1.6);
 const roster=[[6,41],[7,32],[13,27],[21,37],[28,32],[17,20],[12,13],
 [43,42],[53,37],[47,33],[36,25],[49,23],[51,14],[55,47],
 [12,48],[19,53],[27,52],[36,53],[22,10],[39,10],[28,7],
 [4,18],[6,24],[2,55],[16,36],[23,30],[29,44],[37,48],[44,33],
 [58,23],[60,14],[57,9],[34,26],[51,49],[26,5]];
 guests([...roster.map(([x,y],i)=>[x,y,i%3]),[30,35,3]]);
 Object.assign(player,{x:12.5,y:58.5,dir:-Math.PI/2});
 if(!(inventory&4096))prop(328,13,57,.8,.05);
 pickup(11,57,1);
}
const broadcastRig=()=>props.find(a=>a.broadcast);
function conHint(){
 const a=nearEnd();
 if(a?.mark==='MIX')return 'E / SCRAMBLE';
 if(stats.run===3&&!stats.upload&&a?.mark==='UPLINK')return 'E BROADCAST';
 if(stats.run===3&&stats.upload)return stats.inRange?'GUARD UPLINK':'BACK TO UPLINK';
 if(!stats.run)return a?.switcher?'E CHANGE LINE':'E START RIG';
 if(stats.run===2)return 'E TAKE TAPE';
 if(stats.run===3)return 'LIFT SE / AIR NE';
 if(stats.jam)return 'E UNJAM RIG';
 if(stats.target)return 'DODGE PULSE';
 if(stats.noise>0)return 'CLEAR THE RIG';
 return stats.boost>0?'RIG BOOSTED':'SPRAY TO BOOST';
}
function conUse(){
 const a=nearEnd(),rig=broadcastRig();
 if(a?.mark==='MIX'){
  a.mark=null;stats.scramble=true;stats.jam=false;stats.noise=0;
  if(stats.run===1){rig.mark='RIG';rig.id=428}
  stats.target=null;window.sfx.bell(2);tell('APEX MUTED / JAM PROOF');saveRun();return;
 }
 if(stats.run===3&&a?.mark==='UPLINK'){
  if(!stats.upload){
   stats.upload=12;stats.wave=0;stats.target=null;
   tell('STAY CLOSE / GO LIVE');saveRun();
  }
  return;
 }
 if(!stats.run&&a?.switcher){
  stats.line^=1;window.sfx.bell(1);tell(stats.line?'EAST / STUDIOS':'WEST / PIT');return;
 }
 if(stats.run===3&&a?.mark==='LIFT')return stop('DEPLATFORMED',true);
 if(Math.hypot(player.x-rig.x,player.y-rig.y)>2||!clearLine(player,rig))return tell(conHint());
 if(!stats.run){
  stats.run=1;rig.id=428;props.find(p=>p.switcher).mark=null;
  tell('LIVE / SPRAY THE RIG');window.sfx.call(527);saveRun();
 }else if(stats.jam){
  stats.jam=false;stats.jams++;stats.grace=5;rig.mark='RIG';rig.id=428;
  for(const e of enemies)if(e.hp>0&&Math.hypot(e.x-rig.x,e.y-rig.y)<3){e.stun=2;e.rush=e.wind=0}
  window.sfx.play('pump');tell('SIGNAL RESTORED');
 }else if(stats.run===2){
  stats.run=3;stats.escape=[82,65,52][difficulty];rig.used=true;rig.mark=null;
  // Open a one-way drop from the stage to the central spine.
  room(26,17,30,20);room(42,14,45,21);
  player.hp=Math.min(100,player.hp+35);
  tell('LIFT SE OR UPLINK NE');window.sfx.bell(2);saveRun();
 }
}
function conShot(){
 if(stats.run!==1||stats.jam)return;
 const r=broadcastRig(),x=r.x-player.x,y=r.y-player.y,d=x*cos+y*sin;
 if(d<0||d>10||Math.abs(x*sin-y*cos)>.68||Math.abs(player.pitch*d)>.9||!clearLine(player,r))return;
 if(stats.boost<=0)scatter(r.x,r.y,.65,9,aqua);
 stats.boost=3;
}
function intercept(r){
 // Pull nearby delegates toward the signal and bring in up to two more.
 for(const e of enemies)if(e!==guru&&e.hp>0&&Math.hypot(e.x-r.x,e.y-r.y)<17){
  e.goal=cellOf(r);e.until=clock+9;
 }
 let added=0;
 for(const [x,y] of [[13,9],[50,9],[29,13],[27,6],[39,8],[20,10]]){
  const n=enemies.length;
  wake((n+stats.leg)%3,x+.5,y+.5);
  if(enemies.length===n)continue;
  const e=enemies[n];e.origin=delegates[n%3][stats.leg%7];e.hall=n%3;
  if(++added===2)break;
 }
}
function runFeed(r,dt){
 const line=feeds[stats.line],point=line[stats.leg];
 const dx=point[0]+.5-r.x,dy=point[1]+.5-r.y,d=Math.hypot(dx,dy);
 stats.grace-=dt;stats.boost-=dt;
 const nearby=Math.hypot(player.x-r.x,player.y-r.y)<7&&clearLine(r,player);
 if(stats.jam)return;
 // Aim the cart by choosing the line. Only contacts in front of a
 // boosted rig count, so flankers can still shut the signal down.
 if(stats.boost>0)for(const e of enemies){
  if(e.hp<=0||e===guru||e.rammedLeg===stats.leg)continue;
  const x=e.x-r.x,y=e.y-r.y;
  if(x*dx+y*dy<=0||Math.abs(x*dy-y*dx)>.72*d||x*x+y*y>1.44||!clearLine(r,e))continue;
  e.rammedLeg=stats.leg;stats.rams++;
  soak(e,10,1);window.sfx.play('metal',e);tell('ROAD RINSE / '+stats.rams);
 }
 const contested=!stats.scramble&&stats.grace<=0&&enemies.some(e=>e.hp>0&&!frozen(e)&&e.foam<=0&&e.stun<=0&&Math.hypot(e.x-r.x,e.y-r.y)<1.7&&clearLine(e,r));
 stats.noise=clamp(stats.noise+dt*(contested?1:-2),0,2.6);
 if(stats.noise>=2.6){
  stats.jam=true;stats.boost=stats.noise=0;r.mark='JAM';r.id=427;
  window.sfx.play('metal');tell('JAMMED / E AT RIG');return;
 }
 const step=Math.min(d,dt*(stats.boost>0?1.88:nearby?1.35:.94));
 if(d){r.x+=step*dx/d;r.y+=step*dy/d}
 stats.travel+=step;
 if(step<d)return;
 stats.leg++;
 if(stats.leg===line.length){
  stats.run=2;r.mark='TAPE';r.id=429;stats.target=null;
  window.sfx.bell(2);tell('ON AIR / TAKE TAPE');saveRun();
 }else if([3,6,8].includes(stats.leg)){
  intercept(r);tell('SECURITY / INBOUND');saveRun();
 }
}
function conStep(dt){
 const i=hall(player.x,player.y),r=broadcastRig();
 beltMove(player,dt);
 if(!stats.welcome){stats.welcome=true;window.sfx.call(509,511,513)}
 if(i<3&&!(stats.panels&1<<i)){
  stats.panels|=1<<i;window.sfx.call([515,521,517][i]);annoy(14);
 }
 if(i<3&&!window.sfx.busy()&&clock>stats.nextBark){
  window.sfx.call([519,523,525][i]);stats.nextBark=clock+5;
 }
 arena=guru.hp>0&&Math.hypot(guru.x-player.x,guru.y-player.y)<12&&clearLine(guru,player);
 if(stats.run===1)runFeed(r,dt);
 if(stats.upload){
  const near=Math.hypot(player.x-59.5,player.y-12.5)<4&&clearLine(player,{x:59.5,y:12.5});
  if(near){
   if(stats.upload<=12-4*stats.wave){
    for(const [x,y] of [[54,9],[58,17],[60,8]]){
     const n=enemies.length;
     wake((n+stats.wave)%3,x+.5,y+.5);
     if(enemies.length>n)Object.assign(enemies[n],{origin:8,hall:1});
    }
    stats.wave++;window.sfx.bell(1);
   }
   stats.upload-=dt;
   if(stats.upload<=0){stats.aired=true;stop('DEPLATFORMED',true);return}
  }
  stats.inRange=near;
 }
 if(stats.run===3&&stats.reinforcements<3&&(stats.escape-=dt)<=0){
  stats.escape=[82,65,52][difficulty];stats.reinforcements++;annoy(30);
  for(const [x,y] of [[50,49],[54,51],[46,51]]){
   const n=enemies.length;
   wake(n%3,x+.5,y+.5);
   if(n<enemies.length)Object.assign(enemies[n],{origin:16,hall:0});
  }
  tell('SECURITY / LIFT SE');window.sfx.play('metal');
 }
 if(stats.target){
  if((stats.delay-=dt)>0)return;
  const t=stats.target;stats.target=null;
  scatter(t.x,t.y,.4,32,pink);window.sfx.play('pump');
  if(Math.hypot(player.x-t.x,player.y-t.y)<1.65)damage(12);
  for(const e of enemies)if(e.hp>0&&Math.hypot(e.x-t.x,e.y-t.y)<2.7&&clearLine(t,e))soak(e,10,1);
 }else if(!stats.scramble&&stats.run&&guru.hp>0&&(stats.pulse-=dt)<=0){
  stats.target={x:player.x,y:player.y};stats.delay=1.4;stats.pulse=6;
  window.sfx.bell(1);tell('FEEDBACK / MOVE');
 }
}
function apexHit(amount){
 if(!guru.hp)return;
 guru.hp=Math.max(150-50*guru.phase,guru.hp-amount*(rage?2:1));scatter(guru.x,guru.y,.9,10,aqua);
 if(!guru.hp){
  stats.kos++;arena=false;stats.target=null;cups.length=0;finisher(guru);
  window.sfx.call(533);tell('APEX DOWN / '+conHint());saveRun();
 }else if(guru.hp<=150-50*guru.phase){
  guru.phase++;window.sfx.call(guru.phase===2?529:531);annoy(24);
 }
}
function conAI(e,dt){
 if(e!==guru&&clock>7&&!e.spoken&&Math.hypot(e.x-player.x,e.y-player.y)<4&&clearLine(e,player))e.spoken=window.sfx.heckle(e);
 if(e!==guru&&frozen(e)){iceStep(e,dt);return}
 e.foam-=dt;e.stun-=dt;e.wait-=dt*(e===guru?1:balance[difficulty].pace);
 if(e.stun>0||e.foam>0)return;
 const dx=e.x-player.x,dy=e.y-player.y,d=Math.max(.01,Math.hypot(dx,dy)),a=Math.atan2(-dy,-dx);
 if(e===guru){
  e.goal=cellOf(player);e.until=clock+2;
  if(!arena||d>7){e.wind=0;pursue(e,dt);return}
  e.age+=dt;
  move(e,dy/d*Math.cos(clock)*dt*1.45,-dx/d*Math.cos(clock)*dt*1.45,.24);
  if(e.wind>0){
   if((e.wind-=dt)<=0){
    for(let j=-e.phase;j<=e.phase;j++)shootCup(e,e.aim+j*.21,'mic');
    e.wait=1.9-e.phase*.32;
   }
  }else if(e.wait<=0){e.wind=.73;e.aim=a}
  return;
 }
 if(e.rush>0||e.wind>0)return guard(e,dt,dx,dy,d);
 const r=level===23&&broadcastRig();
 if(stats.run===1&&e.type===0&&Math.hypot(r.x-e.x,r.y-e.y)<9&&d>2){
  e.goal=cellOf(r);e.until=clock+2;pursue(e,dt);return;
 }
 if(d>13||!clearLine(e,player))return pursue(e,dt);
 engage(e);
 e.goal=cellOf(player);e.until=clock+2;
 if((e.type===2||e.hall===0&&e.type===1)&&d<7)return guard(e,dt,dx,dy,d);
 if(d>6)return pursue(e,dt);
 e.age+=dt;
 const k=d<2?1:0;
 move(e,(k*dx-e.side*dy)/d*dt,(k*dy+e.side*dx)/d*dt,.17);
 if(e.wait<=0){
  shootCup(e,a,['can','letter','lager'][e.hall]);
  if(e.type===1)shootCup(e,a+.19*e.side,'mic');
  e.wait=2.55+(e.origin%4)*.31;
 }
}

// Use solid scenery for sight lines and leave the marked trial lanes clear.
function furnish(id,h,points,r=.32){
 for(const [x,y] of points)prop(id,x,y,h,r);
}
function backlot(){
 // Shoreline, lifeguard stations, outdoor broadcast pits.
 for(const x of [13,39]){
  room(x,47,x+2,48,'3');room(x+2,48,x+2,49,'3');
  room(x+1,33,x+2,34,'3');
 }
 room(22,38,23,40,'3');room(33,31,34,33,'3');
 room(12,21,14,22,'3');room(36,23,38,24,'3');
 room(23,6,24,7,'3');room(32,6,33,7,'3');
 furnish(395,3.8,[[22,52],[34,52],[8,50],[47,52],[13,45],[43,45],[11,24],[45,24],[31,18]]);
 furnish(396,1.04,[[20,55],[35,54],[22,51],[33,51],[16,49],[38,49],[25,38],[32,38],[28,31],[24,18],[32,19],[13,25],[41,22]]);
 furnish(397,2.25,[[16,55],[40,55],[9,46],[46,46],[17,23],[34,23]],.49);
 furnish(398,2.05,[[23,45],[33,45],[18,31],[37,31],[9,33],[46,34]],.46);
 furnish(399,1.05,[[16,19],[32,26],[44,21],[22,24]]);
 furnish(400,3.25,[[18,46],[37,47],[40,18]]);
 furnish(401,1.08,[[22,54],[35,51],[18,37],[32,35],[42,36],[16,9],[35,10]]);
 furnish(402,1.67,[[24,53],[32,49],[13,38],[42,34],[22,21],[30,10],[38,9]]);
 furnish(403,3.9,[[16,4],[40,4],[22,9],[35,9],[24,44],[32,44],[19,27],[35,27]]);
 furnish(404,2.5,[[19,5],[37,5],[24,10],[32,10],[23,31],[31,31]]);
 furnish(405,1.66,[[24,56],[37,52],[14,53],[42,51],[23,25],[32,18]]);
 furnish(406,.81,[[31,54],[22,48],[30,35],[39,37],[19,9],[33,5],[26,5]]);
 for(const y of [46,52])furnish(407,1.55,[[12,y],[44,y]]);
 for(const x of [15,18,21,35,38,41])furnish(407,1.55,[[x,11]]);
 for(const x of [9,17,37,43])furnish(407,1.55,[[x,36]]);
 furnish(407,1.55,[[19,19],[23,17],[31,17],[38,19]]);
 // Recess the monitors into the villa's wings.
 for(const x of [10,38]){
  room(x,39,x+2,39,'3');
  furnish(411,2.35,[[x,40],[x+4,32]]);
  furnish(412,1.25,[[x+2,38],[x+3,40]]);
 }
}
function memoryRooms(){
 // Studio doglegs, a cramped kitchenette, divided portrait galleries.
 room(23,53,25,53,'3');room(36,46,38,46,'3');
 room(5,35,7,35,'3');room(14,24,15,26,'3');
 room(47,31,49,31,'3');room(52,25,54,25,'3');
 room(28,21,29,21,'3');room(32,23,33,23,'3');
 furnish(419,1.5,[[32,45],[27,43]]);
 furnish(420,1.2,[[24,52],[33,52],[39,50],[22,46],[32,48],[19,56],[24,26]]);
 furnish(421,1.7,[[20,52],[40,48],[17,21]]);
 furnish(422,1.16,[[27,50],[37,54],[6,28],[14,36],[8,21],[36,27]]);
 furnish(423,2.25,[[4,22],[4,26],[13,20],[9,36],[17,32],[22,27],[36,25]]);
 furnish(424,1.59,[[8,23],[13,26],[11,33],[17,35],[5,38]]);
 furnish(354,.58,[[7,30],[12,38],[16,25],[9,25]]);
 for(const x of [43,55]){
  furnish(425,2.8,[[x,24],[x,34]]);
  furnish(426,2.1,[[x,21],[x,37]]);
 }
 furnish(426,2.02,[[48,26],[52,32],[24,22],[38,36],[26,9],[35,9],[23,4],[37,4]]);
 furnish(425,2.56,[[25,43],[35,43],[27,4],[33,4]]);
 for(const x of [22,38])furnish(413,2.08,[[x,54],[x,44],[x,10],[x,15]]);
 for(const x of [27,33])furnish(411,2.35,[[x,25],[x,15]]);
}
function headquarters(){
 room(13,39,14,40,'3');room(42,34,43,35,'3');
 room(23,29,24,30,'3');room(32,29,33,30,'3');
 room(7,15,8,16,'3');room(48,15,49,16,'3');
 for(const x of [23,33]){
  furnish(411,2.76,[[x,52],[x,41],[x,32],[x,6]]);
  furnish(414,1.28,[[x,47],[x,35]]);
  furnish(413,2.2,[[x,45],[x,38],[x,27]]);
 }
 for(const x of [6,50]){
  furnish(412,1.32,[[x,30],[x,37],[x,43]]);
  furnish(411,2.4,[[x,34],[x,40]]);
 }
 for(const x of [14,42]){
  furnish(414,1.3,[[x,46],[x,37],[x,29]]);
  furnish(413,2.22,[[x,44],[x,33]]);
  furnish(412,1.19,[[x,49],[x,31]]);
 }
 for(const x of [6,15,21,35,41,50]){
  furnish(416,2.82,[[x,14],[x,19]]);
  furnish(417,2.45,[[x,11]]);
  furnish(418,1.27,[[x+1,17]]);
 }
 furnish(415,1.45,[[8,20],[12,22],[25,17],[31,17],[44,20],[48,22],[24,13],[32,13]]);
 furnish(416,2,[[19,7],[37,7],[25,3],[31,3]]);
}
// Keep the four scripted opponents first. Extras can't inherit a contestant's
// immunity, advance a vote or trigger an ex's story on death.
const production=[
 [22,50,0],[34,50,1],[9,52,2],[42,47,0],[30,47,2],
 [11,35,0],[20,38,1],[31,34,2],[44,37,1],
 [17,26,1],[26,19,0],[33,21,2],[40,23,0],
 [21,8,0],[36,8,1],[30,6,2],
 [7,49,2],[15,54,0],[29,52,1],[41,55,2],[49,51,1],
 [8,34,1],[17,31,0],[26,40,2],[36,37,1],[46,33,0],
 [11,22,2],[23,20,1],[32,25,0],[44,18,2],[18,7,0],[39,6,1]
];
const entourage=[
 [24,49,0],[36,51,1],[28,46,2],
 [10,24,1],[16,31,2],[8,37,0],
 [46,23,0],[54,32,1],[48,36,2],
 [26,12,0],[34,12,2],
 [18,51,2],[39,53,0],[31,43,1],[23,56,1],[40,46,2],
 [7,13,2],[13,15,1],[4,30,0],[14,23,2],[18,39,1],
 [48,14,0],[55,17,2],[52,24,1],[44,33,2],[52,39,0],
 [30,6,2],[24,14,0],[36,5,1]
];
function supportStep(e,dt){
 const tv=level===22,k=tv?tvZone(player.y):exZone(player.x,player.y);
 e.stun-=dt;e.foam-=dt;
 if(e.section!==k||e.stun>0||e.foam>0||tv&&stats.live==='poll')return;
 if(frozen(e)){iceStep(e,dt);return}
 const dx=player.x-e.x,dy=player.y-e.y,d=Math.max(.01,Math.hypot(dx,dy));
 if(d>12||!clearLine(e,player)){e.wind=0;pursue(e,dt);return}
 
 engage(e);
 if(d<5&&clock>6&&!e.spoken)e.spoken=window.sfx.heckle(e);
 e.goal=cellOf(player);e.until=clock+1.8;e.wait-=dt*balance[difficulty].pace*(runMode==='plus'?1.25:1);
 if(e.wind>0){
  if((e.wind-=dt)<=0){
   shootCup(e,e.aim,tv?['tvDrone','shake','coconut'][e.type]:e.type===1?'pizza':'vinylEx');
   if(e.type===2)shootCup(e,e.aim+e.side*.23,tv?'like':'vinylEx');
   e.wait=3+e.type*.52;
  }
 }else if(d>6+e.type)pursue(e,dt);
 else if(e.wait<=0){
  // Space supporting volleys around the lead's tell, even after pathfinding delays.
  if(enemies[k]?.wind>0||clock<stats.supportAfter)return;
  stats.supportAfter=clock+[.95,.66,.43][difficulty];
  e.wind=.8;e.aim=readStrafe(e);
 }
 else{
  e.age+=dt;
  const advance=d<2?-1:0,strafe=e.side*Math.cos(e.age*1.4);
  move(e,(advance*dx-strafe*dy)*dt/d,(advance*dy+strafe*dx)*dt/d,.17);
 }
}

// Influencer Island. All audience events run on the simulation clock.
const tvNames=['JAX','BRODY','ZEN','MAX HYPE'];
const tvHP=[28,36,32,126];
const trophySpots=[[27,23],[13,20],[42,25]];
function trophySpot(){return trophySpots[stats.progress<3?0:stats.progress<6?1:2]}
function placeTrophy(){
 const a=props.find(p=>p.id===370),[x,y]=trophySpot();
 // The lit target is a floor pickup, not a collision wall.
 a.x=x+.5;a.y=y+.5;a.mark='HOLD';a.r=0;a.parcel=true;
}
const tvShows=['BUZZER RUN','PAPARAZZI','IMMUNITY','FINAL CUT'];
const tvChoices=[['GUSTS','BOMBS'],['DRONES','BLITZ'],['TIDE','BARRAGE']];
const tvDoors=[[14,43,18,43],[37,29,41,29],[25,15,31,15]];
function island(){
 newVenue(58,62);
 // Beach runway, recording villa, lagoon and an elevated live set.
 room(9,44,47,57);room(22,54,34,59);
 room(5,47,12,54);room(44,47,51,54);
 room(8,30,44,42);room(5,32,9,38);room(42,32,50,40);
 room(15,16,46,28);room(8,18,17,26);
 room(25,12,31,14);room(13,3,43,11);
 for(const d of tvDoors)room(...d,'X');
 for(const x of [20,34]){
  room(x,47,x+1,49,'3');room(x,33,x+2,36,'3');
  room(x,18,x+1,20,'3');room(x,6,x+1,7,'3');
  prop(363,x,51,2.6,.32);prop(366,x,46,.9,.26);
  prop(364,x,22,1.6,.25);prop(367,x,9,1.5,.28);
 }
 for(const x of [11,45]){
  prop(363,x,45,2.85,.33);prop(365,x,55,1.32,.42);prop(363,x,25,2.45,.32);
  prop(368,x,37,1.64,.23);prop(371,x,34,1.4,.39);
 }
 for(const x of [16,40])for(const y of [5,10])prop(364,x,y,1.7,.26);
 for(const [x,y] of [[7,48],[49,53],[25,44],[31,44],[15,19],[43,17],[9,24]])prop(363,x,y,2.6,.32);
 for(const [i,[x,y]] of [[28,55],[16,40],[39,26]].entries()){
  for(const side of [0,1])Object.assign(landmark(372+side,x+(side?2:-2),y,side?'B':'A',1.15),{poll:i,side});
 }
 for(const [i,x] of [10,28,46].entries())landmark(369,x,i===1?46:50,'BUZZ '+(i+1),1.2).buzz=i;
 for(const [x,y] of [[7,35],[27,31],[47,38]])landmark(367,x,y,'CAM',1.55).cam=true;
 landmark(370,27,23,'HOLD',1.48);
 landmark(374,28,4,'CUT',1.93);
 for(const [x,y] of [[8,52],[47,48],[13,32],[39,38],[17,25],[34,17],[17,7],[39,7]])prop(17,x,y,.5,.05);
 stash(4,51,-1,0,166);stash(4,35,-1,0,185);stash(7,21,-1,0,167);
 backlot();
 // Tidal cuts force the beach run onto two piers and a raised promenade.
 room(13,50,19,52,'3');room(23,47,26,51,'3');
 room(31,46,32,48,'3');room(38,50,42,50,'3');
 room(31,55,33,57,'3');room(9,56,13,57,'3');
 room(43,56,47,57,'3');room(5,53,7,54,'3');
 for(let y=44;y<61;y++)for(let x=1;x<57;x++)if(map[y][x]==='3'&&
   (y>=55||x<5||x>=51||x>=13&&x<=19&&y>=50))map[y][x]='2';
 // Villa galleries wrap a sunken recording pit.
 room(15,35,16,38,'3');room(22,33,25,35,'3');
 room(27,38,31,40,'3');room(36,33,39,34,'3');
 room(24,30,25,31,'3');room(40,36,41,37,'3');
 // Lagoon boardwalk, spectator boxes and western bypass.
 room(15,24,19,24,'3');room(23,26,30,28,'3');
 room(31,21,32,23,'3');room(40,19,42,21,'3');
 room(15,16,18,17,'3');room(8,25,10,26,'3');
 room(14,7,15,9,'3');room(37,8,37,10,'3');
 // A vote for B takes the outside express pier straight to the lagoon.
 room(47,24,55,26);room(53,24,55,50);room(50,48,53,50);
 room(53,43,55,43,'X');
 furnish(407,1.6,[[52,24],[55,31],[53,38],[55,46]]);
 prop(17,54,35,.5,.05);
 guests([[28,50,0],[28,37,1],[27,18,2],[28,8,3],...production]);
 Object.assign(player,{x:28.5,y:58.5,dir:-Math.PI/2});
 if(!(inventory&4096))prop(328,30,57,.83,.05);
 pickup(26,57,1);
}
function tvZone(y,x=player.x){return x>=52&&y<43?2: y>=43?0:y>=29?1:y>=15?2:3}
function tvLabel(a){
 if(a.poll===0)return a.side?'PIER':'VILLA';
 if(a.poll!==undefined)return tvChoices[a.poll][a.side];
 return a.mark;
}
function tvHint(){
 const a=nearEnd(),r=stats.round;
 if(!guru.hp)return 'E / CUT FEED';
 if(r===3&&tvZone(player.y)===1)return stats.returnGate?.[0]>28?'LAGOON NE':'LAGOON NW';
 if(r===3)return arena?(stats.target?'DODGE THE MARK':'SOAK MAX HYPE'):'RAMP NORTH';
 if(tvZone(player.y)!==r){
  if(stats.reverseShow&&r===2)return 'PIER EAST / NORTH';
  if(stats.reverseShow&&r===1)return stats.gate[0]>28?'VILLA / SE':'VILLA / SW';
  return (r===1?'VILLA ':'LAGOON ')+(stats.gate?.[0]>28?'NE':'NW');
 }
 if(stats.live==='walk')return ['BEACH / VOTE','VILLA / VOTE','LAGOON / VOTE'][r];
 if(stats.live==='poll')return stats.cast?'VOTE RIGGED':a?.poll===r?'E / '+tvLabel(a):'NO VOTE / 1 TRY';
 if(stats.live==='duel')return 'SOAK '+tvNames[r];
 if(r===0)return 'E / BUZZ '+(stats.progress+1);
 return r===1?'SPRAY CAMERAS':stats.progress<3?'HOLD MID':stats.progress<6?'HOLD WEST':'HOLD EAST';
}
function tvStart(){
 const r=stats.round;
 stats.cleanTrial=true;stats.live=r===3?'duel':'poll';stats.left=12;stats.ballot=[0,0];stats.cast=false;
 stats.pulse=0;stats.event=2;stats.progress=0;stats.strikes=0;
 window.sfx.call(481+6*r);annoy(16);
 tell(tvShows[r]);window.sfx.bell(1);
}
function tvUse(){
 const a=nearEnd(),r=stats.round;if(!a)return;
 if(a.mark==='CUT'){
  if(guru.hp)return tell('SOAK MAX FIRST');
  stop('CANCELLED',true);return;
 }
 if(a.poll===r&&stats.live==='poll'){
  if(stats.cast)return tell('ONE VOTE PER CONTESTANT');
  stats.cast=true;stats.ballot[a.side]+=60;
  window.sfx.bell(2);tell('BOT FARM / 60 VOTES');return;
 }
 if(stats.live!=='trial'||tvZone(player.y)!==r)return;
 if(r===0&&a.buzz!==undefined){
  if(a.buzz!==stats.progress)return tell('FIND BUZZ '+(stats.progress+1));
  a.mark=null;stats.progress++;window.sfx.bell(stats.progress-1);
  if(stats.progress===3)tvDuel();
 }
}
function tvShot(){
 if(stats.round!==1||stats.live!=='trial'||tvZone(player.y)!==1)return;
 for(const a of props)if(a.cam&&a.mark){
  const x=a.x-player.x,y=a.y-player.y,d=x*cos+y*sin;
  if(d<=0||d>14||Math.abs(x*sin-y*cos)>.72||Math.abs(player.pitch*d)>.98||!clearLine(player,a))continue;
  a.mark=null;a.h=.45;stats.progress++;scatter(a.x,a.y,1,19,aqua);window.sfx.play('shatter',a);
  if(stats.progress===3)tvDuel();
  return;
 }
}
function tvTrial(){
 const r=stats.round;
 stats.live='trial';stats.left=[36,42,32][r]+[8,0,-4][difficulty]+Math.min(15,5*stats.strikes);
 stats.progress=0;if(r===2)placeTrophy();stats.event=1.5;stats.target=null;
 for(const a of props){
  if(a.poll===r)a.mark=null;
  if(r===0&&a.buzz!==undefined)a.mark='BUZZ '+(a.buzz+1);
  if(r===1&&a.cam){a.mark='CAM';a.h=1.55}
 }
 tell(tvChoices[r][stats.results[r]]+' / '+tvShows[r]);
}
function tvDuel(){
 stats.live='duel';stats.target=null;stats.supportAfter=clock+1.35;stats.broken+=stats.round===1?3:0;
 for(const a of props)if(a.mark==='HOLD')a.mark=null;
 if(!stats.cast&&stats.cleanTrial&&stats.round<3){
  const e=enemies[stats.round];tvHit(e,e.hp);
  if(!e.hp){tell('VOTED OFF / NEXT SET');return}
 }
 tell('ELIMINATE '+tvNames[stats.round]);annoy(16);window.sfx.play('burst');
}
function tvHit(e,amount){
 const k=e.type;
 if(!e.hp||stats.round!==k||tvZone(player.y)!==k)return;
 if(stats.live!=='duel'){
  if(clock>(stats.tip||0)){tell('IMMUNE / '+tvHint());stats.tip=clock+2;annoy(6)}
  return;
 }
 const floor=k===3?(3-e.phase)*42:0;
 e.hp=Math.max(floor,e.hp-amount*(rage?2:1));scatter(e.x,e.y,1,8,pink);
 if(e.hp){
  if(k===3&&e.hp===floor){
   e.phase++;e.wind=0;e.wait=1;
   window.sfx.call(e.phase===2?501:503);annoy(30);
   tell(e.phase===2?'AD BREAK / DOUBLE SHOTS':'FINAL CUT / MOVE');
  }
  return;
 }
 stats.kos++;stats.target=null;arena=false;cups.length=0;finisher(e);
 if(k===3){stats.live='off';window.sfx.call(505);tell('E / CUT THE FEED')}
 else{
  // East opens the offshore pier. Reverse runs return through the lagoon
  // after the villa rather than bypassing either trial.
  if(k===0)stats.reverseShow=stats.results[0]===1;
  const first=stats.reverseShow?2:1;
  const next=k===0?first:k===first?3-k:3;
  const gate=next===3?tvDoors[2]:k===0?(stats.reverseShow?[53,43,55,43]:tvDoors[0]):
   stats.results[k]===1?tvDoors[1]:[15,29,19,29];
  room(...gate);if(next===3)stats.returnGate=stats.gate;
  stats.gate=gate;stats.round=next;stats.live='walk';
  player.hp=Math.min(100,player.hp+30);window.sfx.call(485+6*k);
  tell(tvNames[k]+' OUT / '+tvHint());
 }
 saveRun();
}
function tvStep(dt){
 const r=stats.round,e=enemies[r];
 if(!e.hp)return;
 const here=tvZone(player.y)===r;
 arena=here&&r===3;
 if(stats.live==='walk'){if(here)tvStart();return}
 if(stats.live==='poll'){
  stats.left-=dt;stats.pulse-=dt;
  if(stats.pulse<=0){
   stats.pulse=.24;
   const trend=Math.sin(clock*1.7+r)*.2;
   stats.ballot[Number(Math.random()>.5+trend)]+=1+Math.floor(Math.random()*6);
  }
  if(stats.left<=0){
   const [a,b]=stats.ballot;
   stats.results[r]=a===b?Number(Math.random()<.5):Number(b>a);
   window.sfx.call(483+6*r);tvTrial();saveRun();
  }
  return;
 }
 if(stats.live==='trial'){
  stats.left-=dt;
  if(stats.left<=0){
   stats.cleanTrial=false;stats.strikes++;stats.retakes++;annoy(25);tvTrial();tell('RETAKE / EXTRA TIME');return;
  }
  if(here&&r===2){
   const spot=trophySpot(),[x,y]=spot;
   if(Math.hypot(player.x-x-.5,player.y-y-.5)<2.35&&clearLine(player,{x:x+.5,y:y+.5})){
    stats.progress+=dt;
    if(stats.progress>=10){tvDuel();return}
    if(trophySpot()!==spot){placeTrophy();tell(tvHint());window.sfx.play('fill')}
   }
  }
 }
 if(!here){stats.target=null;return}
 const mod=stats.results[r===3?e.phase-1:r];
 if(stats.target&&clock>=stats.target.until){
  const a=stats.target;stats.target=null;
  if(Math.hypot(player.x-a.x,player.y-a.y)<1.45)damage(12);
  scatter(a.x,a.y,.6,17,pink);window.sfx.play('splat',a);
 }
 stats.event-=dt;
 if(stats.event<=0){
  stats.event=r===3?3:4;
  if(r===3&&e.phase===2&&!mod){
   for(const x of [18.5,38.5]){
    const drone={x,y:8.5};
    if(clearLine(drone,player))shootCup(drone,Math.atan2(player.y-drone.y,player.x-x),'tvDrone');
   }
  }
  if(r===3&&(e.phase!==1||mod)||r===0&&mod===1)stats.target={x:player.x,y:player.y,until:clock+1.25};
  if(r===1&&!mod){
   for(const p of props)if(p.cam&&p.mark&&clearLine(p,player))shootCup(p,Math.atan2(player.y-p.y,player.x-p.x),'tvDrone');
  }
 }
 if(!mod&&(r===0||r===2||r===3&&e.phase!==2)){
  const force=r===0?1.4:2.25;
  move(player,Math.sin(clock*1.9)*force*dt,0,.18);
 }
 e.age+=dt;e.wait-=dt;
 if(e.wind>0){
  e.wind-=dt;if(e.wind>0)return;
  const n=r===3?e.phase+mod:r===2&&mod?2:r===1?1:0;
  if(clearLine(e,player))for(let i=-n;i<=n;i++)shootCup(e,e.aim+i*.25,['tvDrone','shake','coconut','like'][r]);
  e.wait=r===3?(e.phase===2&&mod?.8:1.3):r===1&&mod?.85:2.4;
  window.sfx.play('launch',e);
 }else if(e.wait<=0&&clearLine(e,player)){
  e.wind=.75;e.aim=Math.atan2(player.y-e.y,player.x-e.x);
 }else move(e,dt*3*Math.cos(e.age*1.6),0,.22);
}
function tvHUD(){
 const r=stats.round;
 type(r===3?'FINAL':'LIVE '+(r&&stats.reverseShow?3-r:r)+'/3',14,13,pink);
 if(stats.live==='poll'){
  const [a,b]=stats.ballot,total=a+b,pct=total?Math.round(100*a/total):50;
  const l=(w>>1)-87;
  panel(l,h-49,174,39,pink);
  type('VOTE '+Math.ceil(stats.left)+'S / '+total,l+7,h-44,paper);
  box(l+7,h-31,160,4,pink);box(l+7,h-31,1.6*pct,4,aqua);
  type(tvChoices[r][0]+' '+pct,l+7,h-23,aqua);type(tvChoices[r][1]+' '+(100-pct),l+96,h-23,pink);
 }else if(stats.live==='trial'||stats.live==='duel'&&r<3){
  const l=(w>>1)-77;
  panel(l,h-35,154,25,orange);
  const label=stats.live==='trial'?(r===2?Math.floor(stats.progress)+' / 10S':stats.progress+' / 3')+'   '+Math.ceil(stats.left)+'S':tvNames[r]+' / ELIMINATE';
  type(label,l+7,h-30,paper);
  box(l+7,h-18,140*(stats.live==='trial'?stats.left/([36,42,32][r]+Math.min(15,5*stats.strikes)):enemies[r].hp/tvHP[r]),4,aqua);
 }

 if(stats.live==='walk'||stats.live==='off')return;
 const active=stats.live!=='poll',variant=stats.results[r===3?guru.phase-1:r];
 const comments=[
  ['HE FILMS IN PORTRAIT','GET THE PHONE TOO','HES STILL STREAMING'],
  ['WHEY TOO MUCH BRO','LEG DAY CANCELLED','DO THE SHAKER NEXT'],
  ['BAD VIBES DETECTED','HE MANIFESTED THIS','WATER IS A CRYSTAL'],
  ['SKIP AD PLEASE','UNSUBSCRIBED','WHERE IS BISCUIT']
 ];
 const comment=comments[r][Math.floor(clock/4)%3];
 const title=active?tvChoices[r===3?guru.phase-1:r][variant]:stats.cast?'BOT FARM ONLINE':'CHAT IS VOTING';
 const x=w-126,y=h-113;
 box(x-3,y-2,123,25,'#100f22d9');type('LIVE / '+title,x,y,pink);
 type(comment,x,y+11,paper);
}

// The Ex Factor. Each address has its own trick. The final argument
// replays them in the order in which the player settled them.
const pink='#ff468c';
const exNames=['ASH','DEAN','MARCUS','JULIAN'];
const exLife=[42,48,40,120];
function exHouse(){
 newVenue(61,61);
 // The recording studio has two loading stairs. No interior crossroads.
 room(21,20,39,24);room(27,20,33,26);
 room(17,20,24,23);room(36,21,44,24);
 room(14,38,24,40);room(21,40,24,43);
 room(37,36,46,39);room(37,38,40,43);
 room(41,37,43,37,'3');
 room(4,10,11,20);room(9,12,18,16);
 room(51,11,56,20);room(43,11,53,15);
 room(6,14,7,16,'3');room(50,13,52,13,'3');
 room(22,25,24,29);room(36,25,38,30);
 room(25,38,26,39);
 room(16,42,44,58);
 for(const x of [26,34]){
  prop(357,x,47,1.95,.26);
  prop(348,x,50,1.33,.2);
 }
 prop(349,29,45,1.12,.35);
 room(3,19,19,40);room(41,19,57,40);
 room(17,27,19,31,'3');room(41,27,44,30,'3');
 room(23,54,27,55,'3');room(35,55,37,56,'3');
 room(30,46,31,48,'3');room(26,46,27,46,'3');
 room(21,20,22,21,'3');room(38,23,39,24,'3');
 room(10,20,12,22,'3');room(48,20,50,21,'3');
 room(39,37,40,37,'3');
 room(20,2,40,18);room(27,19,33,19,'X');
 for(const x of [21,37]){
  room(x,48,x+1,51,'3');room(x,6,x+1,8,'3');
  prop(349,x,44,1.3,.36);prop(359,x,16,1.7,.28);
 }
 for(const x of [25,35])prop(359,x,24,1.65,.3);
 landmark(355,15,14,'RECEIPT',1.2);
 furnish(351,1,[[5,12],[8,17],[13,12],[18,16]]);
 furnish(425,2,[[44,12],[49,15],[55,12]]);
 furnish(420,1.2,[[24,28],[38,28],[23,21],[37,21]]);
 prop(17,46,13,.5,.05);prop(17,29,24,.5,.05);
 for(const x of [18,42])landmark(347,x,46,'AMP',1.6).rig=true;
 prop(348,25,44,1.4);prop(348,36,52,1.3);
 for(const x of [18,42])prop(349,x,55,1.2);
 room(7,26,11,27,'3');room(13,33,16,34,'3');
 for(const [x,y] of [[6,22],[9,31],[6,37],[16,23]])prop(351,x,y,.95,.46);
 for(const [x,y] of [[13,29],[5,25],[10,35],[17,38]])prop(352,x,y,.62,.16).laundry=true;
 landmark(353,5,32,'WASH',1.2);
 for(const x of [45,53]){
  room(x,25,x+1,26,'3');room(x,34,x+1,35,'3');
  prop(357,x,20,1.65,.32);prop(358,x,38,.85,.32);
 }
 for(const y of [22,37])landmark(355,50,y,'PROOF',1.35);
 for(const x of [45,56])prop(356,x,29,1.9,.25);
 for(const x of [23,37])landmark(360,x,12,'MUTE',1.3);
 landmark(361,30,4,'BISCUIT',.92);
 prop(362,30,2,1.85,.45);
 for(const [x,y] of [[19,53],[40,53],[16,30],[8,39],[43,31],[55,23],[30,25],[20,10],[40,10]])prop(17,x,y,.5,.05);
 stash(15,49,-1,0,185);stash(2,29,-1,0,166);stash(58,33,1,0,167);
 memoryRooms();guests([[30,52,0],[8,29,1],[51,29,2],[30,9,3],...entourage]);
 Object.assign(player,{x:30.5,y:56.5,dir:-Math.PI/2});
 if(!(inventory&4096))prop(328,32,53,.85,.05);
 pickup(28,53,1);
}
function exZone(x,y){return y>=42?0:x<=20?1:x>=40?2:y<19?3:-1}
function exHint(){
 if(stats.rescue)return player.y<20?'DOWN SOUTH RAMP':player.y<28?'DOG / WEST FLAT':player.y<42?'FIRE EXIT / SE':'HOME / SOUTH CENTRE';
 const a=nearEnd(),k=exZone(player.x,player.y),e=enemies[k];
 if(a?.mark==='PROOF'&&e?.open>clock)return 'SOAK MARCUS';
 if(a?.mark==='WASH'&&e?.open>clock)return 'SOAK DEAN';
 if(a)return a.rig?'SPRAY AMP':a.mark==='BISCUIT'&&guru.hp&&stats.muted!==2?'MUTE OR SOAK':'E / '+a.mark;
 if(!guru.hp)return 'E / BISCUIT';
 if(k===3&&guru.wind>0)return 'MOVE / RED FLAG';
 if(e?.hp){
  if(k===0)return props.some(p=>p.rig)?'SPRAY BOTH AMPS':'SOAK ASH';
  if(k===1)return clock<e.open?'SPIN / FIRE':'E / WASH WEST';
  if(k===2)return e.hidden?'E / PROOF N OR S':'SOAK MARCUS';
  return stats.muted===2?'E / GET BISCUIT':'MUTE THE PHONES';
 }
 return !stats.order.includes(0)?'STUDIO SOUTH':!stats.order.includes(1)?'FLAT WEST':!stats.order.includes(2)?'DARKROOM EAST':'NORTH / JULIAN';
}
function exUse(){
 const a=nearEnd();if(!a)return;
 if(a.mark==='RECEIPT'){
  stats.receipt=true;a.mark=null;
  tell('RECEIPT / CONFRONT MARCUS');saveRun();return;
 }
 if(a.mark==='BISCUIT'){
  if(guru.hp){
   if(stats.muted!==2)return tell('MUTE BOTH OR SOAK JULIAN');
   stats.rescue=true;a.used=true;a.mark=null;refreshCover();
   // Julian shutters the studio. Use the flat's fire stair on the way back.
   room(17,41,19,41);
   for(const [l,r] of [[21,24],[37,40]])for(let x=l;x<=r;x++){
    closeWhenClear(x,41,'X');
   }
   for(const [x,y] of [[23,22],[15,37],[23,48],[31,54]]){
    const n=enemies.length;wake(n%3,x+.5,y+.5);
    if(enemies.length>n)Object.assign(enemies[n],{extra:true,section:exZone(x,y),origin:2});
   }
   tell('BISCUIT / FLAT FIRE EXIT');saveRun();return;
  }
  stop('GOOD BOY',true);return;
 }
 if(a.mark==='MUTE'){
  a.mark=null;stats.muted++;annoy(25);tell('BLOCKED / ONE LESS VOLLEY');window.sfx.play('fill');return;
 }
 if(a.mark==='WASH'){
  const e=enemies[1];if(clock<e.open)return;e.open=clock+8;e.wind=0;e.wait=2;
  stats.slowUntil=0;annoy(15);window.sfx.play('burst');tell('SPIN CYCLE / FIRE');
 }else if(a.mark==='PROOF'){
  const e=enemies[2];if(clock<e.open)return;
  if(stats.receipt&&e.hp){
   // A timestamp and the original receipt disprove his entire alibi.
   e.hidden=false;e.started=true;exHit(e,e.hp);tell('ALIBI SHREDDED');saveRun();return;
  }
  e.open=clock+7;e.hidden=false;e.wind=0;e.wait=2;
  window.sfx.play('fill');tell('TIMESTAMP / REAL ONE EXPOSED');
 }else return tell('AIM AT THE AMP AND SPRAY');
}
function ampShot(){
 for(const a of props)if(a.rig){
  const x=a.x-player.x,y=a.y-player.y,d=x*cos+y*sin;
  if(d<=0||d>14||Math.abs(x*sin-y*cos)>.7||Math.abs(player.pitch*d)>.9||!clearLine(player,a))continue;
  a.rig=false;a.mark=null;a.id=350;a.h=.43;
  stats.broken++;scatter(a.x,a.y,.85,21,pink);window.sfx.play('shatter',a);
  tell(stats.broken===2?'FEEDBACK CUT / SOAK ASH':'ONE AMP LEFT');return;
 }
}
function exHit(e,amount){
 const k=e.type;
 if(e.hp<=0||exZone(player.x,player.y)!==k||!e.started)return;
 if(k===0&&stats.broken<2||k===1&&!(clock<e.open)||k===2&&e.hidden){
  if(clock>(stats.help||0)){tell(exHint());stats.help=clock+1.5}
  return;
 }
 const threshold=k===3?40*(3-e.phase):0;
 e.hp=Math.max(threshold,e.hp-amount*(rage?2:1));
 scatter(e.x,e.y,1,8,aqua);
 if(!e.mid&&e.hp<=exLife[k]/2){e.mid=true;window.sfx.call(455+6*k);annoy(22)}
 if(e.hp>0){
  if(k===3&&e.hp===threshold){
   e.phase++;e.wind=0;e.wait=1.5;annoy(25);
   window.sfx.call(e.phase===2?475:477);
   tell('GUILT TRIP / '+exNames[stats.order[e.phase-1]]);
  }
  return;
 }
 e.wind=0;stats.kos++;arena=false;cups.length=0;finisher(e);
 if(k<3){
  stats.order.push(k);window.sfx.call(457+6*k);
  stats.supportAfter=clock+2;
  if(runMode!=='glass'){player.hp=Math.min(100,player.hp+[18,12,6][difficulty]);supply()}
  if(stats.order.length===3)room(27,19,33,19);
 }else patience=100;
 for(const p of props)if(p.mark&&p.mark!=='RECEIPT'&&exZone(p.x,p.y)===k&&p.mark!=='BISCUIT')p.mark=null;
 tell(exHint());saveRun();
}
function exStep(dt){
 if(stats.rescue&&Math.hypot(player.x-30.5,player.y-56.5)<2.6)return stop('GOOD BOY',true);
 const k=exZone(player.x,player.y),e=enemies[k];
 arena=k===3&&guru.hp>0;
 if(k===1&&clock>= (enemies[1].open||0)&&enemies[1].hp&&props.some(a=>a.laundry&&Math.hypot(a.x-player.x,a.y-player.y)<1.32))stats.slowUntil=clock+.32;
 if(!e||!e.hp)return;
 if(!e.started){
  e.started=true;e.wait=2.1;e.turn=0;e.open=0;e.hidden=k===2;
  window.sfx.call(453+6*k);annoy(24);
 }
 e.age+=dt;e.wait-=dt;
 if(k===2)e.hidden=clock>=e.open;
 const trick=k===3?stats.order[e.phase-1]:k;
 if(e.wind>0){
  e.wind-=dt;if(e.wind>0)return;
  if(k===3&&Math.hypot(player.x-e.tx,player.y-e.ty)<1.3&&clearLine(e,player)){damage(16);scatter(e.tx,e.ty,.6,17,pink)}
  const n=k===3?4-stats.muted:trick===0?2:1;
  if(clearLine(e,player))for(let i=-n;i<=n;i++){
   if(k===3&&i===0)continue;
   shootCup(e,e.aim+i*.24,['vinylEx','pizza','letter'][trick]);
  }
  window.sfx.play('launch',e);e.turn++;e.wait=k===3?1.32:2;
  if(trick===0&&(stats.broken<2||k===3)&&clearLine(e,player)){
   const d=Math.hypot(player.x-e.x,player.y-e.y)||1;
   for(let j=0;j<10;j++)move(player,.105*(player.x-e.x)/d,.105*(player.y-e.y)/d,.18);
   annoy(6);
  }
  if(k===3&&trick===2){
   const x=e.x>30?24.5:36.5;
   if(Math.hypot(player.x-x,player.y-9.5)>1){scatter(e.x,e.y,1,14,pink);e.x=x;e.y=9.5}
  }
  if(k===2&&e.hidden){
   const row=[22.5,30.5,37.5][e.turn%3];
   if(Math.hypot(player.x-48.5,player.y-row)>1){e.x=48.5;e.y=row}
  }
 }else if(e.wait<=0&&clearLine(e,player)){
  e.tx=player.x;e.ty=player.y;e.aim=Math.atan2(player.y-e.y,player.x-e.x);e.wind=k===3?1:.76;
  if(k===3)stats.supportAfter=clock+1.45;
 }else{
  const d=Math.sin(clock*1.5)*dt*2.7;
  if(k===1||k===2)move(e,0,d,.25);else move(e,d,0,.25);
 }
}

// Terms and Conditions. The kiosks are wired across the atrium.
// Each matched pair retires its own production line.
const profiles=['FLEX','M LORD','BLUE TICK'];
function dating(){
 newVenue(57,61);
 room(21,47,35,57);room(11,43,45,51);room(4,29,52,44);
 room(5,25,15,31);room(41,25,51,31);room(22,24,34,32);
 for(const x of [15,38])for(const y of [31,41])room(x,y,x+3,y+4,'3');
 room(24,34,32,40,'3');
 room(26,35,30,39);
 stash(28,40,0,-1,166);
 prop(336,28,36,1.3,.23).mark='BLOCK';
 for(const x of [20,36])for(const y of [33,40,48])prop(333,x,y,1.65,.3);
 for(const x of [23,33]){
  prop(331,x,49,1.8,.34);prop(332,x,54,1,.39);
  prop(334,x,44,1.2,.37);
 }
 for(const x of [7,49])for(const y of [32,41])prop(332,x,y,1,.4);
 for(const x of [10,46])for(const y of [30,38])prop(333,x,y,1.6,.27);
 // Offset privacy booths break up the long sightlines across the atrium.
 for(const x of [19,35]){
  room(x,36,x+2,37,'3');
  prop(332,x+1,38,1,.39);
 }
 room(22,25,34,25,'X');
 // Each wing unlocks its own access corridor into the lab.
 for(const x of [8,44]){
  room(x,17,x+4,24);room(x,23,x+4,23,'X');
 }
 room(4,11,52,20);room(21,12,35,24);
 room(24,9,32,11,'X');room(14,2,42,8);
 for(const x of [20,34])room(x,4,x+1,4,'3');
 for(const x of [17,37])room(x,14,x+2,17,'3');
 for(const x of [17,39])for(const y of [3,7])prop(331,x,y,1.8,.36);
 for(const x of [19,37])prop(346,x,4,1.85,.4);
 landmark(338,28,2,'DELETE',2);
 const order=[0,1,2];
 for(let i=2;i;i--){const j=Math.floor(Math.random()*(i+1));[order[i],order[j]]=[order[j],order[i]]}
 for(let i=0;i<3;i++){
  const y=44-i*8;
  for(const side of [0,1]){
   const profile=side?order[i]:i;
   Object.assign(landmark(side?336:335,side?45:11,y,side?'RIGHT':'LEFT',1.5),{profile,side});
  }
  const x=[10,28,46][i];
  Object.assign(landmark(339+i,x,13,'VAT '+(i+1),2.25),{vat:i,integrity:10});
  for(const dx of [-4,4])prop(339+i,x+dx,12,2.3,.38);
 }
 for(const [x,y] of [[7,34],[49,34],[25,21],[31,21],[14,16],[42,16],[16,5],[40,5]])prop(17,x,y,.56,.06);
 stash(20,51,0,1,185);stash(53,17,1,0,167);
 headquarters();
 // Two elevated banks overlook a recessed server court. The west bank has
 // a return loop, the east curls around a closed counselling suite.
 room(1,26,5,33);room(1,33,3,42);room(3,41,5,42);
 room(4,33,5,37,'3');room(8,31,9,33,'3');room(8,38,9,41,'3');
 room(13,34,13,38,'3');room(17,27,22,30);room(17,30,19,33);
 room(37,26,43,29);room(37,27,38,34);room(39,30,41,35,'3');
 room(50,31,52,33,'3');room(45,40,48,41,'3');
 room(49,45,54,51);room(43,49,48,51);
 room(25,44,27,47,'3');room(30,42,31,46,'3');
 room(21,38,22,41,'3');room(34,33,35,35,'3');
 // Lab partitions shape a central flume and two curved firing lanes.
 room(12,13,13,18,'3');room(39,12,40,15,'3');
 room(23,18,26,19,'3');room(32,14,33,16,'3');
 room(4,6,12,11);room(9,6,12,7,'3');room(4,5,8,5);
 room(47,4,53,12);room(44,7,48,9);room(43,7,43,9,'3');
 room(26,5,27,6,'3');room(33,4,35,5,'3');
 furnish(412,1.25,[[2,29],[3,38],[20,28],[40,28],[51,47],[47,50]]);
 furnish(416,2.45,[[5,7],[11,9],[49,7],[52,9]]);
 furnish(418,1.3,[[8,10],[44,8],[27,22],[34,20]]);
 stash(7,4,0,-1,166);
 landmark(337,50,5,'MIRROR',1.45);
 guests([[14,35,1],[43,32,0],[24,46,2],[35,44,1],[15,12,1],[40,16,0],[28,49,0],[17,48,1],[41,47,2],[10,39,0],[12,30,1],[47,39,1],[43,29,2],[29,29,0],
  [8,19,1],[45,20,0],[26,17,2],[33,17,1],[2,36,0],[8,27,1],[18,28,2],[37,28,0],[44,34,1],[51,49,2],
  [28,43,2],[30,31,1],[6,8,2],[49,10,0],[37,18,1],[20,17,2],[32,7,0],[28,6,3]]);
 Object.assign(player,{x:28.5,y:55.5,dir:-Math.PI/2});
 pickup(25,52,1);if(!(inventory&16))prop(84,31,52,.8,.06);
 if(!(inventory&4096))prop(328,30,50,.9,.06);
}
function dateHint(){
 const a=nearEnd();
 if(stats.backdoor)return 'E / DELETE NORTH';
 if(stats.mirror&&a?.mark==='MIRROR')return 'CLEAR A PATH';
 if(a?.profile!==undefined&&a.mark)return 'E / '+profiles[a.profile];
 if(a?.vat!==undefined)return 'SPRAY '+a.mark+' / '+a.integrity;
 if(a)return 'E / '+a.mark;
 if(!stats.matches||stats.pick&&stats.disabled!==7)return stats.pick?'PAIR '+profiles[stats.pick.profile]+(stats.pick.side?' WEST':' EAST'):'PAIR WEST / EAST';
 if(stats.disabled!==7)return stats.mirror?'CLEAR PATH / NE':'PAIR OR SPRAY N';
 return guru.hp?(arena?'DODGE HEARTS':'CEO NORTH'):'E / DELETE';
}
function animateMatch(a){
 a.id=337;a.mark=null;scatter(a.x,a.y,1,18,aqua);
}
function checkFilter(){
 if(stats.spam&&stats.matches===7&&!stats.badDates&&!stats.backdoor){
  stats.backdoor=true;room(24,9,32,11);tell('NO ERRORS / DELETE NORTH');
 }
}
// A pair cancels its own print queue. Destruction, matching and feeding a
// live duplicate into the scanner are interchangeable, even mid-batch.
function cancelLine(i){
 const a=props.find(p=>p.vat===i);
 if(stats.disabled&1<<i)return;
 stats.disabled|=1<<i;stats.broken++;a.integrity=0;a.id=342;a.h=1.32;a.mark=null;
 for(const e of enemies)if(e.hp>0&&e.copy===i){e.ice=0;soak(e,999,4)}
 if(stats.disabled===7){
  room(24,9,32,11);tell('CEO SUITE OPEN');
  for(const p of props)if(p.mark==='MIRROR')p.mark=null;
 }
}
function dateUse(){
 const a=nearEnd();if(!a)return;
 if(a.mark==='DELETE'){
  if(guru.hp&&!stats.backdoor)return tell('CANCEL THE CEO FIRST');
  stop('UNMATCHED',true);return;
 }
 if(a.mark==='MIRROR'){
  stats.mirror=true;window.sfx.bell(2);tell('COPIES RECALLED / CLEAR PATH');saveRun();return;
 }
 if(a.mark==='BLOCK'){
  animateMatch(a);stats.spam=true;patience=100;window.sfx.play('fill');tell('SPAM FILTER / NO SLOW');checkFilter();saveRun();return;
 }
 if(a.vat!==undefined)return tell('SPRAY THE GLASS');
 if(a.profile===undefined)return;
 const old=stats.pick;
 if(!old||old.side===a.side){
  stats.pick={side:a.side,profile:a.profile};tell('FIND '+profiles[a.profile]+(a.side?' WEST':' EAST'));
  window.sfx.play('fill');return;
 }
 if(old.profile!==a.profile){
  if(clock<(stats.failUntil||0))return;
  stats.failUntil=clock+3;stats.badDates++;annoy(14);
  tell('BAD MATCH / '+profiles[old.profile]+' NEEDED');
  if(stats.badDates<=4)wake(a.profile,a.x+(a.side?-3:3),a.y);
  window.sfx.play('grunt');return;
 }
 const other=props.find(p=>p.profile===old.profile&&p.side===old.side);
 animateMatch(a);animateMatch(other);stats.pick=null;stats.matches|=1<<a.profile;
 window.sfx.play('burst');tell('PERFECT MATCH / HIMSELF');
 if(!stats.factory){
  stats.factory=true;
  room(22,25,34,25);room(8,23,12,23);room(44,23,48,23);
  tell('FACTORY LIVE / TWO LINES');stats.batch=clock+4;
 }
 cancelLine(a.profile);checkFilter();
 saveRun();
}
function crackVat(){
 if(!stats.factory)return;
 let target,range=13;
 for(const a of props)if(a.vat!==undefined&&a.integrity){
  const dx=a.x-player.x,dy=a.y-player.y,d=dx*cos+dy*sin;
  if(d<=0||d>=range||Math.abs(dx*sin-dy*cos)>.74||Math.abs(player.pitch*d-.4)>1.1||!clearLine(player,a))continue;
  range=d;target=a;
 }
 if(!target)return;
 const a=target;
 a.integrity=Math.max(0,a.integrity-([1,5,4,10,1,1,2,1,3,10,6,2,2][slot]));
 scatter(a.x,a.y,1,9,aqua);hit=.09;
 if(a.integrity)return;
 cancelLine(a.vat);
 window.sfx.play('shatter');if(stats.disabled!==7)tell('LINE DOWN / CLONES RECALLED');
 saveRun();
}
function dateStep(){
 if(stats.mirror&&stats.disabled!==7){
  for(const e of enemies)if(e.copy!==undefined&&e.hp>0){
   e.goal=5*64+50;e.until=clock+2;
   if(Math.hypot(e.x-50.5,e.y-5.5)<3&&clearLine(e,{x:50.5,y:5.5})){
    cancelLine(e.copy);window.sfx.bell(1);if(stats.disabled!==7)tell('DUPLICATE REJECTED');saveRun();
   }
  }
 }
 if(stats.factory&&stats.disabled!==7&&clock>=stats.batch){
  stats.batch=clock+[12,9,7][difficulty];
  for(const a of props)if(a.integrity&&a.vat!==undefined){
   if(enemies.some(e=>e.copy===a.vat&&e.hp>0))continue;
   const n=enemies.length;
   wake(a.vat,a.x,a.y+2);
   if(enemies.length>n){
    if(!stats.miaCall){window.sfx.call(449);stats.miaCall=true}
    const e=enemies.pop();e.copy=a.vat;
    const dead=enemies.findIndex(o=>o.copy===a.vat&&o.hp<=0);
    if(dead<0)enemies.push(e);
    else{enemies[dead]=e;stats.recycled=(stats.recycled||0)+1}
    scatter(a.x,a.y+2,1,12,aqua);
   }
  }
 }
 if(clock>.4&&clock>=stats.nextDate&&!window.sfx.busy()){
  let nearest=12,man;
  for(const e of enemies){
   if(e.hp<=0||e===guru||stats.taunts[e.type]>=(e.type===2?3:4))continue;
   const d=Math.hypot(e.x-player.x,e.y-player.y);
   if(d<nearest&&clearLine(player,e)){man=e;nearest=d}
  }
  if(man){
   const k=man.type,n=stats.taunts[k];
   window.sfx.call(425+2*(k+n*3));stats.taunts[k]++;stats.nextDate=clock+9;
   annoy(7);man.bark=clock+3.4;
  }
 }
}
function cupid(dt){
 const e=guru;
 arena=!stats.backdoor&&stats.disabled===7&&player.y<11&&player.x>=14&&player.x<43&&e.hp>0;
 if(!arena)return;
 if(!stats.ceo){stats.ceo=true;window.sfx.call(447);annoy(15)}
 if(e.hp<=60&&e.phase===1){
  e.phase=2;window.sfx.play('burst',e);tell('PREMIUM / DOUBLE TROUBLE');
  wake(0,21.5,6.5);wake(2,35.5,6.5);
 }
 e.age+=dt;e.wait-=dt;
 if(e.wind>0){
  e.wind-=dt;if(e.wind>0)return;
  for(let i=-e.phase;i<=e.phase;i++)shootCup(e,e.aim+i*.29,'heart');
  window.sfx.play('launch',e);e.wait=1.55-.28*e.phase;
  if(++e.volley%2===0){
   const x=e.x>28?22.5:34.5;
   if(Math.hypot(x-player.x,5.5-player.y)>1&&!enemies.some(o=>o.hp>0&&Math.hypot(x-o.x,5.5-o.y)<.6)){
    scatter(e.x,e.y,1,17,pink);e.x=x;e.y=5.5;
   }
  }
 }else if(e.wait<=0&&clearLine(player,e)){
  e.aim=Math.atan2(player.y-e.y,player.x-e.x);e.wind=.75;
 }else move(e,dt*Math.sin(clock*2)*2.6,0,.23);
}

// Some Assembly Required. The selected entrance sets the delivery direction.
function warehouse(){
 newVenue(57,62);
 belts.fill(0);
 for(const y of [22,23])belts.fill(8,64*y+17,64*y+49);
 for(const x of [21,33,42])Object.assign(prop(324,x,22,.62,0),{parcel:true});
 room(22,51,34,58);
 room(5,44,51,53);room(5,35,51,43);
 for(const x of [16,26,38])room(x,35,x+1,53,'3');
 room(16,49,17,51);room(16,36,17,38);
 room(26,50,27,52);room(38,47,39,49);
 room(26,37,27,40,'X');room(38,38,39,40,'X');
 for(const [x,y,r,b] of [[6,42,13,43],[9,47,15,47],[18,44,23,45],[21,40,25,40],[30,44,37,45],[28,48,33,48],[40,43,47,44],[44,39,51,39]])room(x,y,r,b,'3');
 // The restaurant is reachable through a secret panel behind the books.
 room(4,27,14,33);stash(10,34,0,-1,17);
 for(const x of [6,12])for(const y of [29,32])prop(321,x,y,.97,.36);
 landmark(327,9,28,'LUNCH',.65);
 for(const [id,x,y,h] of [
  [315,25,54,1],[316,31,54,1.08],[319,23,54,1.6],[320,33,54,1.48],
  [317,12,49,1.13],[318,6,51,1.72],[319,10,50,1.55],[316,8,45,1.04],
  [318,12,37,1.8],[320,6,37,1.45],[315,14,39,1.03],[319,14,38,1.68],
  [322,21,48,1.24],[321,19,42,1.05],[320,24,37,1.59],[322,32,40,1.31],
  [317,35,38,1.23],[318,29,46,1.79],[319,36,41,1.62],[320,36,49,1.52],
  [315,44,51,1.12],[316,41,50,1.15],[318,49,46,1.8],[319,48,51,1.57],
  [321,47,41,1.1],[320,50,37,1.53],[322,41,38,1.12]
 ])prop(id,x,y,h,.35);
 // Pick a loading bay. The other one becomes the destination.
 landmark(329,7,39,'WEST');landmark(329,49,50,'EAST');
 room(19,31,23,34,'X');
 // A split display floor, perimeter returns desk and a high furniture gallery.
 room(1,38,5,51);room(4,41,5,48,'3');
 room(9,54,13,58);room(13,56,21,58);
 room(40,54,45,58);room(35,56,40,58);
 room(30,36,31,39,'3');room(22,47,23,50,'3');
 room(43,46,45,49,'3');room(8,40,9,41,'3');
 furnish(316,1,[[3,43],[11,55],[17,57],[36,57],[42,55]]);
 furnish(319,1.65,[[2,48],[10,57],[44,57]]);
 stash(16,55,0,-1,167);
 // Offset freight bypass. A driver can take the long route around both racks.
 room(25,30,27,33);room(25,32,36,33);room(33,30,36,32);
 room(41,28,45,34,'X');
 room(18,17,52,30);room(19,14,25,19);room(11,16,22,25);
 room(4,3,39,13);room(19,14,25,14,'X');
 room(32,15,34,17);room(32,15,45,15);room(42,16,45,17);
 room(40,5,49,10);room(43,11,46,14,'X');
 furnish(325,2.6,[[41,7],[48,6],[46,9],[26,32],[35,32]]);
 furnish(324,1,[[32,16],[44,16],[48,10]]);
 stash(50,8,1,0,185);
 for(const x of [29,38]){
  room(x,17,x,30,'3');room(x,21,x,25,'X');
  for(const y of [18,20,27,29])prop(325,x+1,y,2.62,.38);
  const rack=landmark(325,x,23,'RACK',2.65);
  Object.assign(rack,{rack:true,hpRack:8,x:x+1.06,wall:x});
 }
 for(const x of [12,35]){
  room(x,6,x+1,8,'3');
  prop(325,x,9,2.52,.37);
 }
 for(const x of [8,31])Object.assign(landmark(325,x,10,'RACK',2.5),{rack:true,hpRack:6});
 for(const x of [14,19,25,33,41,50])for(const y of [18,29])
  if(tile(x,y)==='.')prop(324,x,y,.96,.31);
 for(const x of [5,38])for(const y of [5,8,11])prop(325,x,y,2.73,.41);
 landmark(323,43,27,'DRIVE',1.63);
 landmark(323,20,21,'DRIVE',1.63);
 landmark(324,34,24,'LOAD',1.12);
 landmark(329,14,20,'DOCK',1.1).west=true;
 landmark(329,49,25,'DOCK',1.1).east=true;
 landmark(330,21,3,'EXIT',2.3);
 prop(328,28,53,.93,.06);
 for(const [x,y] of [[7,48],[32,36],[48,24],[17,22],[8,4],[33,4]])prop(17,x,y,.54,.06);
 stash(52,52,1,0,185);stash(53,20,1,0,166);
 guests([[19,50,0],[30,47,1],[8,46,2],[11,38,1],[21,37,0],[32,39,2],[46,48,0],[49,41,1],[43,36,2],[48,28,1],[40,23,0],[36,23,2],[32,21,1],[27,23,0],[23,19,1],[16,18,2],[16,9,1],[28,8,2],[3,40,2],[2,50,1],[12,56,0],[41,56,1],[34,43,0],[46,38,2],
 [25,32,1],[36,31,0],[40,15,2],[45,8,1],[24,10,2],[18,25,0],[50,19,1],[21,7,3]]);
 Object.assign(player,{x:28.5,y:57.5,dir:-Math.PI/2});
 pickup(25,52,1);pickup(42,56,3);
 if(!(inventory&16))prop(84,14,56,.8,.06);
}
function storeHint(){
 const a=nearEnd();
 if(stats.driving){
  if(stats.docked)return guru.hp&&!stats.lunch?'RAM OR E / PARK':'E PARK / EXIT';
  if(stats.load&&a?.mark==='DOCK')return 'SPACE / UNLOAD';
  if(!stats.load&&a?.mark==='LOAD')return 'SPACE / LIFT';
  return stats.load?(stats.bay==='WEST'?'DOCK EAST':'DOCK WEST'):'RAM RACKS / LOAD';
 }
 if(a?.rack)return 'HOSE OR RAM';
 if(a)return 'E / '+a.mark;
 if(!stats.bay)return 'E WEST OR EAST';
 if(!stats.docked)return player.y>34?(stats.bay==='WEST'?'KITCHEN / NW':'LIGHTS / NE'):'E / FORKLIFT';
 return guru.hp&&!stats.lunch?'MANAGER NORTH':'EXIT NORTH';
}
function storeUse(){
 if(stats.driving){
  if(stats.load)return tell('UNLOAD FIRST / SPACE');
  // Park beside the driver only where the entire vehicle fits.
  for(const angle of [0,1.57,-1.57,3.14]){
   const x=player.x+Math.cos(player.dir+angle)*1.04,y=player.y+Math.sin(player.dir+angle)*1.04;
   if([-.42,.42].some(i=>[-.42,.42].some(j=>tile(x+i,y+j)!=='.'))||
      props.some(a=>!a.used&&Math.hypot(a.x-x,a.y-y)<.56+a.r)||
      enemies.some(e=>e.hp>0&&Math.hypot(e.x-x,e.y-y)<.82))continue;
   Object.assign(props.find(a=>a.piloted),{x,y,used:false,piloted:false,mark:'DRIVE'});
   stats.driving=false;stats.motor=0;refreshCover();window.sfx.play('metal');saveRun();return;
  }
  return tell('NEED PARKING SPACE');
 }
 const a=nearEnd();if(!a)return;
 switch(a.mark){
  case 'WEST':case 'EAST':{
   stats.bay=a.mark;
   const west=stats.bay==='WEST';
   for(const p of props){
    if(p.mark==='WEST'||p.mark==='EAST'||p.mark==='DOCK'&&(west?p.west:p.east))p.mark=null;
   }
   if(west){room(19,31,23,34);room(26,37,27,40);room(28,44,31,45)}
   else{room(38,38,39,40);room(41,28,45,34);room(44,39,47,39)}
   window.sfx.call(409);tell(west?'KITCHEN / DELIVER EAST':'LIGHTS / DELIVER WEST');break;
  }
  case 'DRIVE':
   if(![-.34,.34].every(i=>[-.34,.34].every(j=>tile(player.x+i,player.y+j)==='.')))return tell('MOVE CLEAR OF WALL');
   a.used=a.piloted=stats.driving=true;a.mark=null;stats.motor=0;
   held=focus=false;refreshCover();window.sfx.call(411);tell('W S DRIVE / MOUSE TURN');break;
  case 'LOAD':case 'DOCK':return tell('BRING A FORKLIFT');
  case 'LUNCH':
   player.hp=100;patience=100;stats.lunch=true;a.mark=null;window.sfx.call(417);tell('MEATBALLS / FULL HP');break;
  case 'EXIT':
   if(!stats.docked)return tell('DELIVER FIRST');
   if(guru.hp&&!stats.lunch)return tell('MANAGER STILL ON DUTY');
   stop('FULLY ASSEMBLED',true);return;
  default:return;
 }
 window.sfx.play('metal');saveRun();
}
function forks(){
 const a=nearEnd();
 if(stats.docked)return tell('DELIVERY COMPLETE');
 if(!stats.load){
  if(a?.mark!=='LOAD')return tell('DRIVE UP TO LOAD');
  a.used=true;a.mark=null;stats.load=true;refreshCover();tell(stats.bay==='WEST'?'PALLET UP / EAST DOCK':'PALLET UP / WEST DOCK');
 }else{
  if(a?.mark!=='DOCK')return tell('LOWER AT DOCK / WEST');
  a.id=324;a.mark=null;stats.docked=true;stats.load=false;
  room(19,14,25,14);room(43,11,46,14);tell('DISPATCH OPEN / NORTH');
 }
 window.sfx.play('pump');saveRun();
}
function topple(a){
 if(!a.rack)return;
 a.rack=false;a.mark=null;a.fall=clock+.48;a.sign=player.x>=a.x?-1:1;
 a.r=.05;window.sfx.call(413);window.sfx.play('metal',a);
 if(a.wall)room(a.wall,21,a.wall,25);
 refreshCover();
}
function rackImpact(a){
 fragments(a);a.fall=0;a.id=326;a.h=.46;stats.broken++;
 scatter(a.x,a.y,.62,34,'#ffc563');window.sfx.play('burst',a);
 for(const e of enemies){
  const along=(e.x-a.x)*a.sign;
  if(e.hp>0&&along>-.8&&along<4.6&&Math.abs(e.y-a.y)<2.6&&clearLine(a,e))soak(e,e===guru?36:20,3);
 }
}
function drive(dt,f,side){
 const target=f*(stats.load?3.6:keys.has('shift')?6.9:5.1);
 stats.motor+=(target-stats.motor)*Math.min(1,dt*(f?3:7));
 player.dir+=side*dt*1.65;
 cos=Math.cos(player.dir);sin=Math.sin(player.dir);
 const v=stats.motor;
 if(Math.abs(v)>1.7){
  for(const p of props)if(p.rack&&Math.hypot(p.x-player.x,p.y-player.y)<2.25&&
    (p.x-player.x)*cos+(p.y-player.y)*sin>.35&&v>0)topple(p);
  for(const e of enemies)if(e.hp>0&&Math.hypot(e.x-player.x,e.y-player.y)<1.2&&clearLine(player,e)&&clock>(e.rammed||0)){
   e.rammed=clock+.85;soak(e,e===guru?14:10,3);stats.motor*=.48;window.sfx.play('metal',e);
  }
 }
 const n=Math.ceil(Math.abs(v)*dt/.12)||1;
 for(let i=0;i<n;i++)move(player,cos*v*dt/n,sin*v*dt/n,.34);
}
function storeStep(dt){
 if(!stats.driving)beltMove(player,dt);
 for(const a of props)if(a.parcel){
  a.x-=dt*2;
  if(a.x<17||tile(a.x,a.y)!=='.'){
   // Restart inside the same aisle while a rack blocks the next belt.
   a.x=a.x>38?48.5:a.x>29?37.5:28.5;
   if(tile(29,22)==='.'&&tile(38,22)==='.')a.x=48.5;
  }
 }

 if(clock>.2)window.sfx.call(405);
 if(player.y<46)window.sfx.call(407);
 for(const a of props)if(a.fall&&clock>=a.fall)rackImpact(a);
}
function manager(dt){
 const e=guru;
 arena=stats.docked&&player.y<15&&e.hp>0;
 if(!arena)return;
 if(!stats.review){stats.review=true;window.sfx.call(419)}
 e.age+=dt;e.wait-=dt;e.stun-=dt;
 if(e.hp<=65&&e.phase===1){e.phase=2;tell('CLEARANCE SALE / DODGE');wake(0,9.5,6.5);wake(2,30.5,5.5)}
 if(e.stun>0)return;
 const dx=e.x-player.x,dy=e.y-player.y,d=Math.hypot(dx,dy)||.01;
 if(e.wind>0||e.rush>0){
  const was=e.rush>0;guard(e,dt,dx,dy,d);
  if(was&&e.rush<=0){
   e.wait=1.3;e.wind=0;e.stun=1.25;
   for(const a of props)if(a.rack&&Math.hypot(a.x-e.x,a.y-e.y)<2)topple(a);
   for(let i=-e.phase;i<=e.phase;i++)shootCup(e,Math.atan2(-dy,-dx)+i*.28,'meatball');
  }
 }else if(e.wait<=0&&clearLine(player,e)){
  e.wind=.88;e.vx=-dx/d;e.vy=-dy/d;tell('FORK CHARGE / MOVE');
 }else move(e,-dx*dt*1.35/d,-dy*dt*1.35/d,.21);
}
// Each stream stops at its first surface. Multiple streams can wet a
// single object but never multiply its damage in one discharge.
let linePressure=0,kickOffset=0,kickSpeed=0;
const wash=new Map(),wetMarks=[];
function drainLine(){
 linePressure=kickOffset=kickSpeed=0;
}
function hose(){
 flash=.11;cooldown=rage?.04:.075;if(!rage)player.ammo--;stats.shots++;
 const full=linePressure===1,origin=feet(player)+.64,pitch=player.pitch;
 kickSpeed+=30+linePressure*42;
 const strikes=new Set(),rays=focus?0:2;
 let connected=false;
 for(let j=-rays;j<=rays;j++){
  const yaw=player.dir+j*.052,dx=Math.cos(yaw),dy=Math.sin(yaw);
  const wall=trace(dx,dy,pitch);
  let end=Math.min(14,wall),victim=null;
  end=sectors?shotLimit(dx,dy,end,pitch):pitch<0?Math.min(end,-.64/pitch):end;
  function probe(a,r,bottom,top){
   const x=a.x-player.x,y=a.y-player.y,d=x*dx+y*dy;
   if(d<=0||d>=end||Math.abs(x*dy-y*dx)>r)return;
   const z=origin+pitch*d-feet(a);
   if(z<bottom||z>top)return;
   victim=a;end=d;
  }
  for(const p of cover)if(p.durability)probe(p,Math.max(.16,p.r),p.bob||0,p.h+(p.bob||0));
  if(level===19)for(const p of props)if(p.rack&&p.hpRack>0)probe(p,.92,0,p.h);
  if(activeTower)probe(activeTower,.48,0,1.5);
  for(const e of enemies)if(e.hp>0)probe(e,e===guru?.57:.31,0,e===guru?2:1.14);
  for(let i=cups.length-1;i>=0;i--){
   const b=cups[i],x=b.x-player.x,y=b.y-player.y,d=x*dx+y*dy;
   if(!b.rebound&&d>0&&d<end&&Math.abs(x*dy-y*dx)<.29&&Math.abs(origin+pitch*d-feet(b)-b.height)<.36){
    scatter(b.x,b.y,b.height,9,aqua);cups.splice(i,1);
   }
  }
  if(victim)strikes.add(victim);
  if(!j){
   jetDistance=end;
   if(end<14)waterHit(dx,dy,end,!victim&&end===wall,!victim&&end<wall);
   if(!victim&&end===wall&&Math.abs(pitch*wall)<.45)uncover();
  }
 }
 for(const a of strikes){
  if(a===activeTower||a.hpRack>0||cover.includes(a))connected=true;
  if(a===activeTower){hitTower(1);continue}
  if(a.hpRack>0){
   scatter(a.x,a.y,1,5,'#ffbb62');
   if((a.hpRack-=full&&focus?3:2)<=0)topple(a);
  }else if(cover.includes(a)){
   crumble(a,full&&focus?3:2);
   // Pressure travels along adjoining glass, never across a gap or through masonry.
   if(full&&focus&&a.pane&&!a.durability){
    for(const other of cover)if(other.pane&&other.durability&&
      Math.hypot(other.x-a.x,other.y-a.y)<1.08&&Math.abs(feet(other)-feet(a))<.1&&clearLine(a,other))
      crumble(other,2);
   }
  }
  else{
   const before=a.hp;
   if(impact(a,focus?3:2,4,'hose'))connected=true;
   if(a===guru||a.hp>=before||((level===21||level===22)&&!a.extra))continue;
   if(a.hp<=0){if(full&&!a.throwTo)a.launch=true;continue}
   const theta=Math.atan2(a.y-player.y,a.x-player.x);
   wash.set(a,{dx:Math.cos(theta),dy:Math.sin(theta),v:1.6+linePressure*(focus?6:4)});
  }
 }
 if(full&&connected)window.sfx.reaction(142,97,124);
 if(connected){stats.hits++;hit=.09}
 const kick=.024+linePressure*(focus?.066:.043);
 move(player,-Math.cos(player.dir)*kick,-Math.sin(player.dir)*kick,.18);
}
function washStep(dt){
 for(const [e,p] of wash){
  if(e.hp<=0||p.v<.3||!enemies.includes(e)){wash.delete(e);continue}
  // Integrate the decaying impulse in steps smaller than the collision radius.
  let travel=p.v*(1-Math.exp(-7*dt))/7;
  p.v*=Math.exp(-7*dt);
  while(travel>0){
   const d=Math.min(travel,.075),x=e.x,y=e.y;
   travel-=d;move(e,p.dx*d,p.dy*d,.17);
   if((e.x-x)*p.dx+(e.y-y)*p.dy>d*.25)continue;
   wash.delete(e);
   if(p.v>3){
    const prop=cover.find(a=>a.durability&&Math.hypot(a.x-x,a.y-y)<a.r+.27&&
      (a.x-x)*p.dx+(a.y-y)*p.dy>0&&Math.abs(feet(a)+(a.bob||0)-feet(e))<.8&&clearLine(e,a));
    if(prop){crumble(prop,2);window.sfx.reaction(205,290)}
    else window.sfx.reaction(62,121);
    if(e.hp>0){soak(e,2,4);e.stun=.46;if(e.hp<=0)e.launch=true}
    window.sfx.play('slap');scatter(x,y,.45,16,paper);
   }
   break;
  }
 }
}
// Sparse wet floor tiles. A dry room pays no texture allocation, and
// wetness decays at 5 Hz rather than touching every floor every frame.
const slickTiles=new Array(4096), dampCells=[],dryTiles=[];
function recycleWet(c){
 dryTiles.push(slickTiles[c]);slickTiles[c]=null;
}
let dryTime=0;
function dryFloor(){
 for(const c of dampCells)recycleWet(c);
 dampCells.length=0;dryTime=0;
}
function puddle(x,y,r){
 if(tile(x,y)!=='.')return;
 const base=zAt(x,y);
 for(let v=Math.floor(y-r);v<=y+r;v++)for(let u=Math.floor(x-r);u<=x+r;u++){
  if(tile(u,v)!=='.'||Math.abs(zAt(u+.5,v+.5)-base)>.27)continue;
  if((u!==(x|0)||v!==(y|0))&&!clearLine({x,y},{x:u+.5,y:v+.5}))continue;
  const c=v*64+u;
  let patch=slickTiles[c];
  if(!patch){
   if(dampCells.length===96)recycleWet(dampCells.shift());
   patch=slickTiles[c]=dryTiles.length?dryTiles.pop().fill(0):new Uint8Array(256);dampCells.push(c);
  }
  for(let j=0;j<16;j++)for(let i=0;i<16;i++){
   const f=1-((u+(i+.5)/16-x)**2+(v+(j+.5)/16-y)**2)/(r*r);
   if(f<=0)continue;
   const n=j*16+i;
   patch[n]=Math.max(patch[n],Math.min(255,f*330+((n*37+c*7)&31)));
  }
 }
}
function evaporate(dt){
 dryTime+=dt;
 if(dryTime<.2)return;
 const amount=Math.floor(dryTime*5)*7;dryTime%=.2;
 for(let j=dampCells.length-1;j>=0;j--){
  const c=dampCells[j],patch=slickTiles[c];
  let any=0;
  for(let i=0;i<256;i++)any|=patch[i]=Math.max(0,patch[i]-amount);
  if(!any){recycleWet(c);dampCells.splice(j,1)}
 }
}
function gloss(rgb,wet,glint){
 const k=wet>>2,reflect=glint?0xfff8ac:0x765623;
 return 0xff000000|((((rgb&0xff00ff)*(256-k)+(reflect&0xff00ff)*k)>>>8)&0xff00ff)|
  ((((rgb&65280)*(256-k)+(reflect&65280)*k)>>>8)&65280);
}
// Leave a full walkable ring around every drum. No random placements,
// door cells, special tiles, objective props, existing spawns or slopes.
function stockDrums(){
 const conveyors=[6,13,19,23].includes(level);
 let placed=0;
 for(const [ex,ey] of spawns){
  if(placed>=5)break;
  for(let i=0;i<8;i++){
   const angle=(i+placed+level)*Math.PI/4;
   const x=Math.floor(ex+2*Math.cos(angle)),y=Math.floor(ey+2*Math.sin(angle));
   const u=x+.5,v=y+.5;
   if((u-player.x)**2+(v-player.y)**2<10||waterCell(u,v)||conveyors&&belts[y*64+x])continue;
   if(spawns.some(([a,b])=>(u-a)**2+(v-b)**2<1.5))continue;
   if(props.some(p=>(p.x-u)**2+(p.y-v)**2<(p.drum?5:1.7)))continue;
   let safe=true;
   for(let j=y-1;j<=y+1;j++)for(let k=x-1;k<=x+1;k++){
    if(tile(k,j)!=='.'||slopeZ[j*64+k]||Math.abs(zAt(k,j)-zAt(x,y))>.1||conveyors&&belts[j*64+k])safe=false;
   }
   if(!safe)continue;
   const drum=Object.assign(prop(64,x,y,.88,.32),{drum:true,gold:(level+placed)%2===1,durability:2});
   cover.push(drum);placed++;break;
  }
 }
 refreshCover();
}
function rupture(p){
 const tint=p.gold?'#ffda70':aqua;
 puddle(p.x,p.y,p.durability?.43:1.35);
 if(p.durability){
  scatter(p.x,p.y,.48,7,tint);window.sfx.play('splat',p);return;
 }
 p.id=67;p.r=0;stats.tanksBurst=(stats.tanksBurst||0)+1;refreshCover();
 splashCrown({x:p.x,y:p.y,height:.42},28,tint);window.sfx.play('burst',p);
 const near=a=>Math.abs(feet(a)-feet(p))<.5&&Math.hypot(a.x-p.x,a.y-p.y)<2.85&&clearLine(p,a);
 for(const e of enemies){
  if(e.hp<=0||principal(e)||e.node||e.drone||!near(e))continue;
  soak(e,p.gold?2:4,3);
  if(e.hp<=0){if(!e.throwTo)e.launch=true;continue}
  if(p.gold){e.foam=Math.max(e.foam||0,2.1);e.wind=e.rush=0}
  else{
   const d=Math.max(.01,Math.hypot(e.x-p.x,e.y-p.y));
   wash.set(e,{dx:(e.x-p.x)/d,dy:(e.y-p.y)/d,v:5});
  }
 }
 // Zero durability before visiting neighbours so each tank fires once.
 for(const a of cover)if(a.durability&&(a.drum||a.pane)&&near(a))crumble(a,2);
}
function waterHit(dx,dy,d,wall,floor){
 const range=Math.max(0,d-.035),x=player.x+dx*range,y=player.y+dy*range;
 const z=feet(player)+.64+player.pitch*d;
 if(tile(x,y)!=='.')return;
 const heavy=slot===12||slot===6;
 const ink=slot===11?'#ffdb77':slot===2?'#adffd0':aqua;
 const first=drops.length;
 scatter(x,y,Math.max(.025,z-zAt(x,y)),heavy?13:4,ink);
 for(let i=first;i<drops.length;i++){
  const a=drops[i],speed=.45+Math.random()*(heavy?3:1);
  a.vx-=dx*speed;a.vy-=dy*speed;a.bounce=true;
 }
 if(!wall&&!(floor&&player.pitch<0&&Math.abs(z-zAt(x,y))<.1))return;
 if(!wall||z-zAt(x,y)<1.7)puddle(x,y,heavy?.54:slot===2?.44:.24);
 if(wetMarks.length>=28)wetMarks.shift();
 wetMarks.push({x,y,z,wall,face,ink,age:0,size:heavy?.32:.17});
}
// Project individual beads through the same depth buffer as the architecture.
const beadX=Array.from({length:20},(_,i)=>Math.cos(i*2.4));
const beadY=Array.from({length:20},(_,i)=>Math.sin(i*2.4));
function runoff(){
 for(const a of wetMarks){
  const t=a.age,r=a.size*Math.min(1.25,.32+t*4);
  ctx.globalAlpha=Math.min(.85,(1.8-t)*.8);
  for(let i=0;i<20;i++){
   const u=beadX[i]*r;
   const x=a.x+(a.wall&&a.face?0:u),y=a.y+(a.wall&&!a.face?0:a.wall?u:beadY[i]*r);
   const d=(x-player.x)*cos+(y-player.y)*sin;
   if(d<.45||tile(x,y)!=='.')continue;
   const z=a.wall?a.z+beadY[i]*r*.64-t*t*(.15+.08*(i%5)):zAt(x,y)+.009;
   if(a.wall?z<zAt(x,y):Math.abs(z-a.z)>.14)continue;
   const s=focal/d,px=Math.floor(w*.5+((y-player.y)*cos-(x-player.x)*sin)*s),py=Math.floor(horizon+(eye-z)*s);
   if(px<0||px>=w||py<0||py>=h)continue;
   const depthAt=sectors?screenZ[px*h+py]:depth[px];
   if(depthAt<d-.035||a.wall&&depthAt>d+.2)continue;
   const b=clamp(s*.018,1,3);
   box(px,py,a.wall?b:b*2,a.wall?b*(1+Math.min(t*3,2)):b,i%4?a.ink:paper);
  }
 }
 ctx.globalAlpha=1;
}
function fragments(p){
 const first=drops.length;
 scatter(p.x,p.y,(p.bob||0)+Math.min(1,p.h*.6),16,
   p.pane?'#c4ffff':p.printer||p.shred?'#fff5e4':p.rack||p.cart?'#cbd5ff':'#ffb761');
 for(let i=first;i<drops.length;i++){
  const a=drops[i];a.vx*=1.8;a.vy*=1.8;a.vz*=1.3;a.life+=.47;
  a.shard=a.bounce=true;
  a.material=p.pane?1:p.printer||p.shred?2:p.drum||p.rack||p.cart||p.security?3:4;
  if(a.material===2){a.vz+=1;a.life+=.5}
 }
}
// Last train, the encore ritual and the coffee queue.
function landmark(id,x,y,mark,h=1.2){
 return Object.assign(prop(id,x,y,h,.27),{mark});
}
function arrive(x,y){
 Object.assign(player,{x:x+.5,y:y+.5,dir:-Math.PI/2});
 pickup(x,y-1,1);if(!(inventory&16))prop(84,x,y-2,.8,.06);
}
function express(){
 newVenue(35,62);
 room(7,5,9,57);
 for(const y of [3,16,31,46]){
  room(4,y,12,y+10);
  for(const j of [y+2,y+6,y+9])for(const x of [5,11])prop(y===16?241:239,x,j,1,.32);
  prop(240,4,y+4,.67);prop(242,12,y+4,1);
 }
 room(7,28,9,28,'X');room(23,14,29,44);
 for(const j of [20,36])for(const x of [24,28])prop(246,x,j,.52,.32);
 room(26,25,26,34,'3');
 for(const x of [24,28])landmark(299,x,39,x===24?'LEFT':'RIGHT',1);
 for(const y of [25,29,33])for(const x of [23,29])prop(300,x,y,1.75,.29);
 room(23,23,29,23,'X');
 for(const y of [23,32,51])for(const x of [6,10])prop(302,x,y,1.18,.23);
 for(const x of [4,12]){prop(304,x,6,1.96,.4);prop(303,x,3,2.12,.42)}
 landmark(301,6,19,'VENT');
 prop(306,11,24,1.1,.33);
 stash(3,36,-1,0,185);
 // Open coupler between the sleeper and baggage cars.
 room(4,42,12,45);
 for(const x of [4,12])prop(305,x,43,.9,.23);
 for(const y of [17,42]){
  landmark(243,8,y,'CLIMB',1.55);landmark(245,26,y,'HATCH',.86);
 }
 landmark(244,8,4,'BRAKE');prop(245,6,3);prop(245,10,3);
 prop(17,7,19,.55,.05);prop(17,25,32,.55,.05);pickup(9,38,3);
 stash(3,49,-1,0,166);
 // Parallel mail train. A timed transfer is possible when the cars align.
 room(13,48,18,51);room(15,44,19,54);room(16,39,18,45);
 room(14,30,19,39);room(16,26,18,30,'X');room(14,16,19,25);
 room(11,22,15,24);room(14,12,17,18);
 room(16,34,17,35,'3');room(15,47,16,48,'3');
 room(7,49,8,50,'3');room(8,36,9,37,'3');room(6,9,7,10,'3');
 room(22,28,23,31);room(29,31,32,35);room(30,20,32,28);
 room(31,29,32,30);room(30,22,32,23,'3');
 furnish(241,1.12,[[15,31],[17,33],[18,38],[16,45],[18,49],[15,53],[18,21],[15,18]]);
 furnish(242,1.05,[[19,37],[15,36],[14,22],[18,16],[17,51]]);
 furnish(246,.58,[[23,41],[29,38],[31,32],[30,26],[24,18]]);
 furnish(17,.52,[[18,32],[16,13],[31,28],[6,36]],.05);
 landmark(299,17,31,'TRANSFER');
 stash(20,52,1,0,167);stash(16,11,0,-1,185);stash(30,37,1,0,166);
 guests([[8,47,0],[6,38,1],[10,34,0],[25,35,2],[28,29,1],[26,22,2],[10,21,1],[7,12,2],[9,50,1],[4,47,2],[7,44,0],[18,52,1],[17,46,0],[16,38,2],
 [19,32,1],[15,24,0],[17,17,2],[5,16,1],[9,24,0],[24,32,2],[29,31,1],
 [31,27,2],[23,20,1],[11,7,0],[8,8,3]]);
 Object.assign(player,{x:8.5,y:55.5,dir:-Math.PI/2});
 pickup(6,48,1);if(!(inventory&16))prop(84,18,47,.8,.06);
}
const tolls=['ROSE','BAT','MOON'];
function graveyard(){
 newVenue(47,48);
 room(17,34,29,44);room(4,23,42,36);room(5,13,14,27);room(32,13,41,27);
 room(10,10,36,15);room(16,4,30,13);room(20,14,26,28);
 for(const x of [14,30])room(x,26,x+2,32,'3');
 for(const x of [6,11,33,38])for(const y of [18,22,26,30,34]){
  prop(255,x,y,.87,.22);prop(y===22?256:255,x+2,y,y===22?1.55:.72,.24);
 }
 for(const [x,y] of [[5,24],[41,32],[13,16],[31,13],[18,39],[28,40],[17,23],[29,23]])prop(257,x,y,2.55,.32);
 for(const x of [19,27]){
  prop(262,x,36,1.55);prop(256,x,11,1.65);prop(258,x,6,2.1,.4);
  prop(260,x,9,.64);prop(260,x,38,.55);
 }
 landmark(261,23,37,'RITUAL',1);
 landmark(267,21,38,'LILITH');landmark(268,25,38,'RAVEN');
 landmark(269,9,25,'ASH');landmark(270,37,25,'EDGAR');
 landmark(259,8,15,'ROSE');landmark(259,38,15,'BAT');landmark(259,23,21,'MOON');
 prop(265,7,15,.5);prop(264,39,15,.7);prop(266,22,37,.5);
 prop(307,23,5,2.8,.4).portal=true;
 for(const x of [6,40]){
  room(x-2,5,x+2,11);room(x-1,11,x+1,13);
  landmark(309,x,6,x===6?'BASS':'DRUMS',1.35);prop(308,x+1,7,1,.31);
  prop(17,x-1,7,.55,.05);
 }
 for(const x of [18,28])for(const y of [27,32,41])prop(310,x,y,1.72,.28);
 for(const x of [21,25])for(const y of [6,24,34])prop(313,x,y,1.77,.27);
 prop(307,17,34,2.8,.28);
 prop(309,23,36,1.18,.14);
 for(const [x,y] of [[8,17],[38,17],[23,23]]){
  const ghost=prop(312,x,y,1.2,0);ghost.spirit=true;ghost.used=true;
 }
 stash(6,4,0,-1,166);
 room(16,10,30,10,'X');
 for(const x of [8,37])prop(17,x,32,.52,.05);
 pickup(22,34,3);if(!(inventory&64))prop(109,24,34,.85,.06);
 stash(3,28,-1,0,166);stash(43,29,1,0,185);
 // The memorial walk folds around two mausoleums and a raised bell court.
 room(2,15,5,24);room(1,10,4,18);room(2,31,4,39);room(3,37,12,41);
 room(11,35,13,38);room(32,37,39,42);room(37,35,39,38);
 room(39,39,44,41);room(43,31,44,39);room(39,32,44,34);
 room(23,26,25,32,'3');room(19,29,20,34,'3');room(27,26,27,30,'3');
 room(9,19,10,23,'3');room(7,27,10,28,'3');room(4,33,5,35,'3');
 room(34,19,36,21,'3');room(38,23,39,24,'3');room(35,31,36,33,'3');
 room(14,19,20,21);room(26,16,33,18);
 room(16,12,18,14,'3');room(28,12,30,14,'3');
 room(18,7,20,8,'3');room(26,7,28,8,'3');
 furnish(255,.91,[[4,38],[7,40],[11,38],[3,16],[2,13],[36,40],[41,40],[44,37],[17,19],[29,18]]);
 furnish(257,2.45,[[3,37],[10,40],[2,17],[34,39],[43,34],[15,20],[32,16]]);
 furnish(310,1.6,[[12,40],[38,41],[43,38],[24,16]]);
 furnish(17,.5,[[8,39],[34,41],[2,11],[24,14]],.05);
 stash(40,4,0,-1,167);stash(7,42,0,1,185);
 landmark(310,6,39,'VOCALS',1.6);
 landmark(264,4,20,'VIGIL',1.35);
 guests([[16,34,0],[28,30,1],[11,28,2],[35,28,0],[7,20,1],[36,18,2],[14,12,0],[32,12,1],[22,25,2],[4,18,1],[11,15,0],[7,38,2],[3,32,1],[15,34,2],[20,37,0],
 [26,33,1],[34,37,2],[42,39,0],[39,28,2],[32,23,0],[41,16,1],[29,17,1],
 [17,21,2],[26,20,0],[21,12,2],[25,9,1],[39,10,2],[8,9,0],[23,8,3]]);
 Object.assign(player,{x:23.5,y:43.5,dir:-Math.PI/2});
 pickup(19,35,1);if(!(inventory&16))prop(84,36,38,.8,.06);
}
// The forge and the bone stage flank a broken causeway. Walkable lava can
// always be quenched, including the new patches thrown down by the boss.
function inferno(){
 newVenue(55,61);
 room(20,47,34,57);room(14,40,40,50);room(8,34,46,44);
 room(3,21,17,37);room(37,22,51,38);
 room(21,19,33,37);room(13,25,40,28);
 room(24,13,30,22);room(14,5,40,16);room(20,2,34,8);
 room(24,18,30,18,'X');
 for(const x of [18,34])room(x,37,x+2,41,'3');
 for(const x of [7,14,40,47])room(x,29,x+1,31,'3');
 for(const x of [19,34])room(x,10,x+1,12,'3');
 for(const x of [21,33]){
  prop(284,x,51,3.4,.45);prop(285,x,46,2.4,.28);
  prop(286,x,38,2.35,.34);prop(288,x,32,2.5,.38);
  prop(285,x,22,2.45,.28);prop(284,x,7,3.6,.42);
 }
 for(const x of [24,30]){
  prop(285,x,54,1.9,.28);prop(287,x,50,1.25,.32);
  prop(298,x,42,2.1,.34);prop(284,x,17,3,.32);
 }
 for(const [x,y] of [[15,42],[39,42],[10,36],[44,36],[4,26],[50,27],[23,29],[31,29],[15,9],[39,9]]){
  prop(285,x,y,2.65,.28);prop(287,x,y+1,1,.26);
 }
 prop(283,27,19,5.3,.4).gate=true;
 prop(289,27,2,3.9,.48);landmark(296,27,4,'COFFEE',1.35);
 for(const x of [16,38]){
  prop(297,x,14,2.25,.35);prop(298,x,6,2.6,.37);
  prop(17,x,8,.6,.06);
 }
 landmark(294,9,24,'FORGE',2.1);
 prop(290,6,23,2.65,.4);prop(290,13,23,2.65,.4);
 landmark(291,44,25,'BLAST',2);
 for(const x of [41,47])prop(292,x,24,2.15,.35);
 for(const x of [10,43]){prop(17,x,33,.55,.05);prop(17,x,27,.55,.05)}
 stash(2,34,-1,0,185);stash(52,26,1,0,167);stash(27,58,0,1,17);
 // A sunken river cuts the nave in two. The western foundry curls back
 // under the cliffs, the eastern amphitheatre climbs to a choir gallery.
 room(4,39,11,47);room(9,44,16,47);room(4,36,7,41);
 room(2,16,12,22);room(7,13,11,17);room(15,21,17,24,'3');
 room(11,28,13,31,'3');room(5,33,7,34,'3');room(8,40,9,44,'3');
 room(42,38,51,45);room(37,45,48,48);room(46,17,51,23);
 room(43,13,51,18);room(43,38,45,41,'3');room(48,32,49,35,'3');
 room(23,31,24,37,'2');room(30,32,31,36,'2');
 room(19,44,22,45,'2');room(32,43,34,45,'2');
 room(15,11,16,12,'3');room(24,7,25,9,'3');room(30,11,31,13,'3');
 furnish(284,3.6,[[5,20],[11,16],[4,42],[12,45],[48,14],[50,21],[51,41],[40,47],[19,6],[35,5]]);
 furnish(290,2.55,[[7,17],[5,45],[50,44],[44,15]]);
 furnish(287,1.24,[[9,14],[5,22],[7,43],[13,46],[48,42],[50,18],[46,46],[42,38]]);
 furnish(298,1.85,[[22,42],[32,42],[22,35],[32,35],[27,47]]);
 furnish(17,.52,[[8,14],[48,16],[10,46],[46,41],[26,22]],.05);
 stash(8,12,0,-1,167);stash(49,12,0,-1,166);
 guests([[26,44,0],[30,43,2],[17,43,1],[37,40,0],[12,37,2],[42,34,1],[6,32,0],[13,27,1],[49,29,0],[39,26,2],[27,31,2],[27,24,0],[22,14,1],[32,14,2],[22,48,1],[32,49,0],[14,46,2],[6,46,1],[5,38,0],[9,32,2],
 [4,21,1],[9,16,2],[16,29,0],[22,31,2],[32,34,0],[28,38,1],[29,26,2],
 [42,46,1],[48,39,2],[47,35,0],[44,31,1],[49,24,2],[48,19,0],[45,16,1],
 [18,12,2],[36,9,1],[27,10,3]]);
 Object.assign(player,{x:27.5,y:56.5,dir:-Math.PI/2});
 pickup(23,49,1);if(!(inventory&16))prop(84,38,46,.8,.06);
 if(!(inventory&512))prop(166,31,52,.85,.06);
 if(!(inventory&64))prop(109,23,52,.85,.06);
}
const lava=(x,y)=>y===47&&Math.abs(x-27)>1||
 y>=39&&y<=46&&Math.abs(y-43-2*Math.sin(x*.6))<=1.35||
 y>=30&&y<39&&Math.abs(x-27)<4||
 y>=24&&y<=29&&(x===16||x===38)||
 y>=6&&y<=14&&(x===17||x===37);

function wake(type,x,y){
 if(tile(x,y)!=='.'||Math.hypot(player.x-x,player.y-y)<1||
    props.some(a=>!a.used&&a.r>.1&&Math.hypot(a.x-x,a.y-y)<.6)||
    enemies.some(e=>e.hp>0&&Math.hypot(e.x-x,e.y-y)<.7))return;
 summon(type,x,y);scatter(x,y,.7,12,orange);
}
// Reward a continuous cooled path from bank to bank, not scattered hits.
function styxPath(){
 const seen=new Set(),stack=[];
 for(let x=25;x<=29;x++)stack.push(38*64+x);
 while(stack.length){
  const c=stack.pop(),x=c&63,y=c>>6;
  if(x<25||x>29||y<30||y>38||!stats.cold[c]||seen.has(c))continue;
  if(y===30)return true;
  seen.add(c);stack.push(c+1,c-1,c+64,c-64);
 }
 return false;
}
function breakSeal(a){
 if(a?.mark==='FORGE')stats.tempered=true;
 if(a?.mark==='BLAST')stats.backbeat=true;
 if(a){a.id=287;a.h=.75;a.mark=null}
 stats.notes++;
 if(a)scatter(a.x,a.y,1,32,orange);
 window.sfx.play('shatter');
 if(stats.notes===2){
  stats.solo=0;
  for(const p of props)if(p.mark==='BLAST'||p.mark==='FORGE')p.mark=null;
  room(24,18,30,18);
  const door=props.find(p=>p.gate);door.used=true;refreshCover();
  tell('SKULL GATE OPEN');window.sfx.call(399);
 }else tell(stats.bridge?'FORGE OR DRUMS':'ONE LEFT / COOL STYX');
 saveRun();
}
function forgeSpray(){
 const a=props.find(p=>p.mark==='FORGE');if(!a)return;
 const dx=a.x-player.x,dy=a.y-player.y,d=Math.hypot(dx,dy);
 if(d>6||dx*cos+dy*sin<=0||Math.abs(dx*sin-dy*cos)>.95||!clearLine(player,a))return;
 a.heat=(a.heat??12)-1;scatter(a.x,a.y,1,7,aqua);
 if(a.heat<=0)breakSeal(a);else tell('COOL THE FORGE / '+a.heat);
}
// The stage keeps playing after the gate opens. The forge narrows each boil.
function hellStep(dt){
 if(!guru.hp)return;
 if(arena&&stats.backbeat&&clock>=(stats.downbeat||0)){
  stats.downbeat=clock+6;window.sfx.play('metal');
  scatter(player.x,player.y,.45,18,aqua);cups.length=0;
 }
 const a=props.find(p=>p.mark==='BLAST');
 if(a&&stats.solo){
  const d=Math.hypot(a.x-player.x,a.y-player.y);
  if(d<6&&clearLine(player,a)){
   stats.solo+=dt;
   if(Math.floor(stats.solo)!==Math.floor(stats.solo-dt)){
    scatter(a.x,a.y,1,14,orange);window.sfx.play('metal',a);
    for(const e of enemies)if(e.hp>0&&Math.hypot(e.x-a.x,e.y-a.y)<5)soak(e,2,1);
   }
   if(stats.solo>=10){stats.solo=0;breakSeal(a)}
  }
 }
 if((lava(player.x|0,player.y|0)||stats.hot[cellOf(player)])&&!stats.cold[cellOf(player)]&&clock>stats.spark){
  damage(6);stats.spark=clock+.65;tell('SPRAY THE LAVA');
 }
 if(guru.phase===3&&(!arena||!clearLine(guru,player)))stats.rain=clock+1.1;
 if(arena&&guru.phase===3&&clock>stats.rain){
  if(guru.wind>0||guru.returnAt){stats.rain=clock+1.05;return}
  guru.wait=Math.max(guru.wait,.75);
  stats.rain=clock+3;
  const angle=Math.atan2(player.y-guru.y,player.x-guru.x)+guru.volley*.17;
  for(let i=0;i<16;i++)shootCup(guru,angle+(i+.5)*Math.PI/8,'ember');
  window.sfx.play('burst');
 }
}
// Shunt power away from one of two live roof lanes. The centre gangway
// separates the circuits, so the choice determines the available fight.
function railStep(dt){
 if(stats.transfer&&!stats.crossed&&player.x>=14&&player.x<20&&player.y<26){
  stats.crossed=true;stats.steam=18;tell('MAIL CAR / VENT WEST');saveRun();
 }
 if(player.y<46)window.sfx.call(379);
 if(player.x>=22){
  if(clock%12>=6)window.sfx.call(381);
  if(tunnel()&&!keys.has('z')&&stats.bonk!==Math.floor(clock/12)){
   damage(18);stats.bonk=Math.floor(clock/12);tell('TUNNEL / HOLD Z');
  }
  if(player.y>24&&player.y<35){
   const side=player.x<26.5?-1:1;
   if(stats.lane!==side&&clock>stats.spark){
    damage(9);stats.spark=clock+.6;tell('LIVE WIRE / SWITCH LANES');
   }
   if(stats.lane===side)move(player,0,-dt*1.3,.18);
  }
 }
 if(stats.steam&&guru.hp){
  stats.steam-=dt;
  if(stats.steam<=0){
   stats.steam=0;tell('PRESSURE BURST');damage(12);
   wake(2,6.5,11.5);wake(2,10.5,11.5);
  }
 }
}
function haunt(dt){
 // Guide the first spirit into the vigil. It sings the second note for you.
 if(stats.vigil&&stats.notes===1){
  const ghost=props.find(p=>p.spirit);
  if(Math.hypot(ghost.x-4.5,ghost.y-20.5)<2.1&&clearLine(ghost,{x:4.5,y:20.5})){
   ghost.used=true;stats.notes=2;stats.requiem=true;
   scatter(4.5,20.5,1,24,aqua);window.sfx.bell(1);tell('SHE SANG BAT / MOON NEXT');saveRun();
  }
 }
 if(stats.notes===3){
  if(clock>stats.spark){
   const a=props.find(p=>p.portal);stats.spark=clock+.09;scatter(a.x,a.y,.9,3,'#dc7bff');
  }
  return;
 }
 // Each toll wakes a roaming spirit. Facing it holds it in place.
 for(const a of props)if(a.spirit&&!a.used){
  const dx=a.x-player.x,dy=a.y-player.y,d=Math.hypot(dx,dy)||.01;
  a.bob=.12+.08*Math.sin(clock*4+a.x);
  if(d>18||!clearLine(player,a))continue;
  if((dx*cos+dy*sin)/d>.73){a.id=311;continue}
  a.id=312;
  if(d<.7){
   if(clock>stats.spark){stats.spark=clock+1;damage(9);tell('TURN AND FACE HER')}
  }else{
   const x=a.x-dx*dt*1.8/d,y=a.y-dy*dt*1.8/d;
   if(tile(x,y)==='.'){a.x=x;a.y=y}
  }
 }
}
const tunnel=()=>clock%12>=9;
function nearEnd(){
 return props.find(a=>a.mark&&Math.hypot(a.x-player.x,a.y-player.y)<1.95&&clearLine(player,a));
}
function endHint(){
 if(level===16&&player.x>=22&&clock%12>=6)return keys.has('z')?'STAY LOW':'Z / DUCK NOW';
 const a=nearEnd();
 if(a?.mark==='TRANSFER')return tunnel()?'E CROSS NOW':'ALIGN IN '+Math.ceil(9-clock%12);
 if(a&&a.mark==='HATCH'&&player.y>30)return stats.lane?'HATCH NORTH':'E AT LEFT OR RIGHT';
 if(a?.mark==='FORGE')return 'SPRAY FORGE';
 if(level===18&&stats.notes<2&&!stats.bridge&&player.x>23&&player.x<32&&player.y>28&&player.y<42)return 'COOL STYX N';
 if(stats.solo)return Math.hypot(player.x-44.5,player.y-25.5)<6&&clearLine(player,{x:44.5,y:25.5})?'DEFEND '+Math.ceil(10-stats.solo):'RETURN TO KIT';
 if(level===17&&a?.lit)return 'LIT / '+stats.choir+' OF 3';
 if(level===17&&a?.mark==='VIGIL'&&stats.vigil)return 'LEAD ROSE HERE';
 if(level===17&&a?.mark==='PORTAL'&&stats.requiem)return 'E / PEACEFUL EXIT';
 if(a)return 'E / '+a.mark;
 if(level===16&&player.x>=22){
  if(!stats.lane)return 'PICK LANE SOUTH';
  if(player.y>24)return stats.lane<0?'LEFT SAFE':'RIGHT SAFE';
 }
 if(level===16&&stats.steam>0&&guru.hp)return 'VENT / '+Math.ceil(stats.steam);
 if(level===16&&player.x>=14&&player.x<20)return stats.transfer?'DINING CAR WEST':'TRANSFER NORTH';
 if(level===16)return player.x>=22?'HATCH NORTH':player.y>28?'ROOF OR MAIL E':guru.hp&&!stats.vented?'SOAK CONDUCTOR':'BRAKE NORTH';
 if(level===17)return !stats.read?'FIND RITUAL':stats.notes<3?['ROSE WEST','BAT OR VIGIL','MOON CENTRE'][stats.notes]:guru.hp&&!stats.requiem?'CRYPT NORTH':'ENTER PORTAL';
 return stats.notes<2?(stats.bridge?'FORGE W / KIT E':!stats.notes?'TWO OF THREE':props.some(a=>a.mark==='FORGE')?'FORGE OR STYX':'KIT OR STYX'):guru.hp?'SKULL GATE N':'CLAIM COFFEE';
}
function endUse(){
 const a=nearEnd();if(!a)return;
 const n=a.mark;
 if(n==='TRANSFER'){
  if(!tunnel())return tell('WAIT FOR TUNNEL / '+Math.ceil(9-clock%12));
  stats.transfer=true;a.mark=null;room(16,26,18,30);tell('BRIDGE LOCKED / GO NORTH');
  window.sfx.play('metal');saveRun();return;
 }
 if(n==='LEFT'||n==='RIGHT'){
  stats.lane=n==='LEFT'?-1:1;room(23,23,29,23);window.sfx.play('metal');
  tell(n+' SAFE / OTHER LIVE');railFloor();saveRun();return;
 }
 if(n==='VENT'){
  if(!stats.crossed)return tell('CROSS THE TRAIN FIRST');
  stats.vented=stats.crossed&&stats.steam>0;stats.steam=0;a.mark=null;window.sfx.play('geyser');tell('PRESSURE RELEASED');
  for(const e of enemies)if(e.y<28&&e!==guru&&e.x<16&&e.hp>0)soak(e,8,4);
  saveRun();return;
 }
 if(n==='CLIMB'||n==='HATCH'){
  const x=n==='CLIMB'?26.5:8.5,y=a.y+1.25;
  if(!clearLanding(x,y))return tell('LANDING BLOCKED');
  if(n==='HATCH'&&y<28&&!stats.crossed){stats.crossed=true;stats.steam=12;tell('EMERGENCY VENT / WEST')}
  Object.assign(player,{x,y,dir:-Math.PI/2});window.sfx.play('metal');saveRun();return;
 }
 const clue={LILITH:'A ROSE OPENS THE SET',RAVEN:'BATS BEFORE MOONRISE',ASH:'VOCALS SW / BASS NW',EDGAR:'DRUMS NE / LIGHT ALL THREE'};
 if(clue[n])return tell(clue[n]);
 const tribute={VOCALS:'SHE DIED HOLDING A NOTE',BASS:'HE STILL WANTS A SOLO',DRUMS:'FINALLY ON TIME'};
 if(tribute[n]){
  if(a.lit)return tell('REST IN POWER');
  a.lit=true;stats.choir=(stats.choir||0)+1;
  window.sfx.bell(stats.choir-1);scatter(a.x,a.y,1,18,aqua);
  tell(stats.choir===3?'BAND REUNITED / HELL WARD':tribute[n]+' '+stats.choir+'/3');
  saveRun();return;
 }
 if(n==='VIGIL'){
  stats.vigil=true;tell('LEAD ROSE GHOST HERE');window.sfx.bell(0);saveRun();return;
 }
 if(n==='RITUAL'){
  stats.read=true;window.sfx.call(389,391);tell('ENCORE / ROSE BAT MOON');saveRun();return;
 }
 if(tolls.includes(n)){
  if(!stats.read)return tell('READ THE COFFIN FIRST');
  if(stats.notes===3)return;
  window.sfx.bell(tolls.indexOf(n));
  if(n!==tolls[stats.notes]){
   stats.notes=0;stats.requiem=false;for(const p of props)if(p.spirit)p.used=true;tell('WRONG NOTE / START AGAIN');saveRun();return;
  }
  const ghosts=props.filter(p=>p.spirit);
  Object.assign(ghosts[stats.notes],{used:false,x:a.x,y:a.y+2});
  stats.notes++;scatter(a.x,a.y,1,20,aqua);
  if(stats.notes===1&&!stats.woken){stats.woken=true;wake(2,12.5,20.5)}
  if(stats.notes===2&&!stats.second){stats.second=true;wake(0,33.5,14.5)}
  if(stats.notes===3){
   room(16,10,30,10);for(const p of ghosts)p.used=true;
   Object.assign(props.find(p=>p.portal),{mark:'PORTAL',id:314});
   tell('HELL IS OPEN / NORTH');window.sfx.play('burst');
  }else tell('FACE THE GHOST / '+tolls[stats.notes]);
  saveRun();return;
 }
 if(n==='FORGE')return tell('SPRAY THE FLAMES');
 if(n==='BLAST'){
  if(stats.solo)return;
  stats.solo=.01;window.sfx.play('burst');tell('DEFEND THE DRUM KIT');
  wake(0,40.5,28.5);wake(2,48.5,27.5);wake(1,45.5,32.5);return;
 }
 if(guru.hp&&!(level===16&&stats.vented||level===17&&stats.requiem))return tell('SOAK THE BOSS FIRST');
 stop(['LAST STOP','ENCORE FROM HELL','DECAF'][level-16],true);
}
function quench(){
 // Cut a channel through the barrage with any forward spray.
 for(let i=cups.length-1;i>=0;i--){
  const b=cups[i],dx=b.x-player.x,dy=b.y-player.y;
  if(b.kind!=='ember'||dx*cos+dy*sin<0||Math.abs(dx*sin-dy*cos)>.55||
     dx*dx+dy*dy>(stats.bridge?36:16)||!clearLine(player,b))continue;
  cups.splice(i,1);scatter(b.x,b.y,b.height,6,aqua);
 }
 if(arena&&guru.wind>0&&guru.phase>=2&&!guru.doused){
  const target={x:guru.tx+.5,y:guru.ty+.5};
  const dx=target.x-player.x,dy=target.y-player.y;
  if(dx*dx+dy*dy<16&&dx*cos+dy*sin>-.75&&Math.abs(dx*sin-dy*cos)<.85&&clearLine(player,target)){
   guru.doused=true;window.sfx.play('shatter');tell('BACKFIRE / SOAK HIM');
   scatter(target.x,target.y,.3,20,aqua);
  }
 }
 let changed=false;
 // A short fan along the shot turns exposed lava to basalt.
 for(let j=0;j<=8;j++)for(let side=-1;side<=1;side++){
  const x=Math.floor(player.x+cos*j*.5-sin*side*.6),y=Math.floor(player.y+sin*j*.5+cos*side*.6);
  const c=y*64+x;
  if(!(lava(x,y)||stats.hot[c])||stats.cold[c]||!clearLine(player,{x:x+.5,y:y+.5}))continue;
  if(y>=30&&y<=38&&x>=25&&x<=29)changed=true;
  floors[c]=art.abyss[7];stats.cold[c]=true;scatter(x+.5,y+.5,.14,4,aqua);
 }
 if(changed&&!stats.bridge&&stats.notes<2&&styxPath()){
  stats.bridge=true;breakSeal(null);window.sfx.bell(2);
 }
}
function railFloor(lane=stats.lane){
 for(let y=24;y<35;y++)for(let x=23;x<=29;x++)
  floors[y*64+x]=art.rail[lane===(x<26?-1:1)?5:7];
}
function endStep(dt){
 if(clock>.25)window.sfx.call([377,387,397][level-16]);
 if(level===16)railStep(dt);
 else if(level===17)haunt(dt);
 else hellStep(dt);
}
function finaleAI(e,dt,dx,dy,d){
 if(e.type===0)return guard(e,dt,dx,dy,d);
 e.age+=dt;
 if(e.wind>0){
  if((e.wind-=dt)>0)return;
  const spread=e===guru?e.phase:e.type===2?1:0;
  if(e===guru){
   e.volley++;
   if(level===16){
    // Punch a moving gap in a row of tickets across the aisle.
    const gap=5+(e.volley*3)%7;
    for(let x=5;x<=11;x++)if(Math.abs(x-gap)>=2)
     shootCup({x:x+.5,y:e.y},player.y>e.y?Math.PI/2:-Math.PI/2,'ticket');
    window.sfx.play('metal',e);e.wait=1.5-e.phase*.28;return;
   }
   if(level===18&&e.phase>=2&&e.tx!==undefined){
    e.casting=false;
    if(e.doused){
     stats.counters=(stats.counters||0)+1;
     e.wait=2.3;soak(e,8,1);return;
    }
    // Boil a patch under the last telegraphed position.
    for(let x=e.tx-1;x<=e.tx+1;x++)for(let y=e.ty-1;y<=e.ty+1;y++){
     if(stats.tempered&&x!==e.tx&&y!==e.ty)continue;
     if(tile(x+.5,y+.5)!=='.'||y>=18||y<5)continue;
     const c=y*64+x;
     stats.hot[c]=true;delete stats.cold[c];floors[c]=art.abyss[6];
    }
    scatter(e.tx+.5,e.ty+.5,.15,18,orange);
   }
  }
  for(let i=-spread;i<=spread;i++)shootCup(e,e.aim+i*.225,level===20?(e.type===1?'letter':'heart'):level===19?(e.type===1?'meatball':'tape'):level===17?'bat':level===16&&e.type===1?'ticket':'ember');
  if(e===guru&&level===17&&e.volley%2===0){
   const x=e.blink;
   if(x&&tile(x,7.5)==='.'&&Math.hypot(x-player.x,7.5-player.y)>1&&!enemies.some(b=>b!==e&&b.hp>0&&Math.hypot(b.x-x,b.y-7.5)<.7)){
    scatter(e.x,e.y,.9,24,aqua);e.x=x;e.y=7.5;scatter(x,7.5,.9,24,aqua);
   }
  }
  window.sfx.play('launch',e);e.wait=e===guru?1.55-e.phase*.28:2.1;return;
 }
 if(e.wait<=0&&!(e===guru&&level===18&&e.phase===3&&stats.rain-clock<1)){
  e.wind=.66;e.aim=readStrafe(e);
  if(e===guru&&level===17){
   e.blink=e.volley%2?(e.x>23?21.5:25.5):0;
   if(e.blink){e.wind=1.1;window.sfx.bell(2)}
  }
  if(e===guru&&level===18&&e.phase>=2){
   e.doused=false;e.tx=player.x|0;e.ty=player.y|0;tell('SPRAY THE RUNE OR MOVE');e.wind=1.15;
  }
  return;
 }
 const forward=d>5?1:d<2?-.6:0;
 move(e,(-dx*forward-dy*.85*e.side)*dt/d,(-dy*forward+dx*.85*e.side)*dt/d,.19);
}
function finalBoss(dt){
 const e=guru,dx=e.x-player.x,dy=e.y-player.y,d=Math.hypot(dx,dy)||.01;
 arena=e.hp>0&&d<13&&clearLine(player,e);
 if(level===17&&(stats.requiem||stats.notes<3))arena=false;
 if(!arena)return;
 e.wait-=dt;
 if(level===18&&e.hp<=40&&e.phase===2){
  e.phase=3;e.casting=true;e.wind=e.wait=0;stats.rain=clock+1.2;wake(2,21.5,8.5);wake(2,32.5,8.5);tell('HELLFIRE / FIND THE GAPS');
 }
 if(e.hp<=(level===18?80:35)&&e.phase===1){e.phase=2;e.side*=-1;
  if(level===18){e.casting=true;e.wind=e.wait=0}
  else tell('DOUBLE SHOT / DODGE')}
 finaleAI(e,dt,dx,dy,d);
}
// Project small rings against the sector depth buffer, including ramp height.
function halo(x,y,radius,color,rise){
 const z=zAt(x,y);
 for(let i=0;i<24;i++){
  const angle=clock*2+i*Math.PI/12;
  const dx=x+radius*Math.cos(angle)-player.x,dy=y+radius*Math.sin(angle)-player.y;
  const d=dx*cos+dy*sin;if(d<.25||d>17)continue;
  const u=Math.floor(w*.5+focal*(dy*cos-dx*sin)/d);
  const v=Math.floor(horizon+(eye-z-.06-rise*((i*.29+clock*.56)%1))*focal/d);
  if(u>=0&&u<w&&v>=0&&v<h&&screenZ[u*h+v]>=d-.04){
   ctx.fillStyle=color;ctx.fillRect(u,v,1,2);
  }
 }
}
function ritualLights(){
 if(level===17){
  for(const p of props)if(!p.used&&(p.lit||p.spirit||p.portal&&stats.notes===3||stats.read&&stats.notes<3&&p.mark===tolls[stats.notes]))
   halo(p.x,p.y,p.portal ? .85 : .48,p.lit||p.id===311?aqua:'#f191ff',p.portal?2.5:1.35);
  if(arena&&guru.wind>0&&guru.blink)halo(guru.blink,7.5,.46,'#ff80db',1.8);
 }else if(arena&&guru.wind>0&&guru.phase>=2){
  const x=guru.tx+.5,y=guru.ty+.5,color=guru.doused?aqua:'#ffad31';
  halo(x,y,.48,color,1.1);halo(x,y,1.42,color,.1);
 }
}
function finalHUD(){
 const roof=level===16&&player.x>=22;
 let title=level===17?'BELLS '+stats.notes+'/3':'SEALS '+stats.notes+'/2';
 if(level===16){
  title='EXPRESS';
  if(roof)title=tunnel()?'DUCK NOW':'DUCK IN '+Math.ceil(9-clock%12);
  else if(player.x>=14&&!stats.transfer)title=tunnel()?'ALIGN NOW':'ALIGN '+Math.ceil(9-clock%12)+'S';
 }
 if(level===18&&stats.ward&&!stats.spent)title+=' / WARD';
 type(title,14,13,roof&&clock%12>=6?orange:aqua);
}
// Feedback. The two raised wings have separate ramps and face the same pit.
const fans=[];
// A luggage depot below departures and a staff bridge above the moving belts.
function transfer(){
 room(3,44,14,51);room(15,48,16,50);room(6,46,10,47,'2');
 room(12,45,13,49,'2');room(39,44,51,51);room(37,48,38,49);
 room(43,46,46,48,'2');room(49,43,49,46,'2');
 room(12,20,18,25);room(14,22,15,24,'2');
 room(16,3,38,5);room(16,3,16,5,'X');room(38,3,38,5,'X');
 room(25,5,29,5,'2');room(20,3,21,3,'2');room(31,5,32,5,'2');
 for(let i=17;i<38;i++)belts[4*64+i]=6;
 Object.assign(prop(205,50,49,.7,.12),{terminal:'FAST PASS'});
 furnish(195,.8,[[5,49],[11,48],[41,47],[47,50],[14,21],[25,3],[34,5]]);
 furnish(197,1.46,[[4,46],[14,50],[40,50],[50,47],[18,3],[36,3]]);
 for(const [x,y,dx,dy] of [[4,45,1,0],[4,27,1,0],[47,41,-1,0],[13,10,1,0],[24,34,0,-1]])
  Object.assign(prop(64,x,y,1,.35),{skin:196,lostBag:true,dx,dy,durability:2});
 for(const [x,y] of [[8,51],[17,21],[40,45],[29,3]])prop(17,x,y,.55,.05);
 stash(8,52,0,1,109);stash(52,48,1,0,185);stash(16,19,0,-1,37);
 reinforcements([[4,48,1],[9,45,0],[11,51,2],[13,44,1],[17,23,2],[12,21,1],
  [4,37,0],[21,30,1],[36,36,2],[43,28,0],[51,41,1],[41,49,2],[48,48,0],
  [50,45,2],[21,4,1],[30,5,0],[36,4,2],[7,4,1],[39,14,0]]);
}
function expressGate(){
 if(!stats.fastPass||!stats.changed)return;
 room(16,3,16,5);room(38,3,38,5);
 tell('ROXY / PRIORITY BOARDING. SAME FUCKING PLANE.');
}

// The aft sun deck descends into the laundry. The tender sits high
// above the holds, with a separate ramp along each side of the deck.
function shipyards(){
 room(3,49,8,57);room(3,44,4,48);room(5,51,6,54,'2');
 room(30,52,35,57);room(34,43,35,51);room(31,53,33,54,'2');
 room(2,19,6,25);room(4,21,5,22,'2');
 room(32,20,36,24);room(34,21,34,22,'2');
 room(2,5,8,12);room(4,6,5,8,'2');room(30,4,36,9);room(32,6,34,6,'2');
 room(14,33,16,34);room(22,30,24,31);
 room(10,42,12,42,'2');room(26,43,28,43,'2');
 Object.assign(prop(222,3,56,.78,.16),{ship:'DUCK'});
 furnish(209,.83,[[4,52],[8,56],[33,56],[34,49],[2,21],[36,22],[7,6],[35,5]]);
 furnish(210,1.5,[[4,54],[31,56],[35,44],[6,20],[31,5]]);
 for(const [x,y] of [[3,49],[35,55],[3,23],[36,20],[29,11]])prop(17,x,y,.5,.05);
 for(const [x,y] of [[7,50],[26,45],[12,39],[26,32],[10,14],[24,8]])
  Object.assign(prop(64,x,y,.9,.33),{skin:218,barCart:true,durability:2});
 stash(6,58,0,1,166);stash(34,58,0,1,109);stash(15,2,0,-1,37);
 reinforcements([[3,51,2],[7,55,1],[5,48,0],[10,52,2],[30,55,1],[34,53,0],[35,47,2],
  [13,45,1],[17,36,2],[21,32,0],[6,32,1],[25,34,0],[3,20,2],[6,22,0],
  [33,23,1],[35,20,2],[3,9,1],[6,5,0],[33,8,2],[30,6,1]]);
}

// Keep both crowd lanes and the two flight paths clear.
function soundcheck(){
 room(4,40,13,48);room(14,45,17,47);room(7,42,8,45,'2');
 room(39,41,48,48);room(35,45,38,47);room(43,43,45,44,'2');
 room(4,13,8,21);room(9,15,15,20);room(4,21,7,22);
 room(8,17,11,18,'2');room(13,15,14,16,'2');
 room(38,16,48,20);room(45,21,48,22);room(40,18,42,19,'2');
 room(12,9,13,10,'2');room(39,10,40,11,'2');
 Object.assign(prop(225,6,14,1.16,.4),{mark:'SOLO'});
 furnish(226,1.13,[[5,45],[11,47],[41,45],[47,42],[9,16],[39,19],[45,17]]);
 furnish(229,2.2,[[4,41],[13,48],[40,48],[48,46],[5,16],[12,19],[43,16]]);
 for(const [x,y] of [[9,47],[42,46],[13,18],[46,20],[23,9]])prop(17,x,y,.55,.05);
 for(const [x,y] of [[12,44],[40,42],[11,19],[43,20],[20,28],[32,28],[18,7],[34,7]])
  Object.assign(prop(64,x,y,1.23,.39),{skin:223,feedback:true,durability:2});
 stash(10,49,0,1,109);stash(46,49,0,1,37);stash(49,17,1,0,84);
 reinforcements([[5,47,2],[8,46,1],[12,43,0],[14,46,2],[39,47,0],[44,46,2],[47,45,1],
  [5,19,0],[8,15,1],[12,17,2],[14,20,0],[39,17,2],[44,19,1],[47,17,0],
  [7,26,1],[45,27,2],[23,32,0],[32,24,1],[11,5,0],[40,8,2]]);
}
function drumSolo(a){
 if(stats.wings&2)return;
 const b=festBeat(),n=Math.round(b);
 if(!tight(b)){tell('E ON GREEN / FOUR HITS');return}
 if(stats.drumBeat===n)return;
 stats.drumBeat=n;stats.drums=(stats.drums||0)+1;
 window.sfx.play('metal',a);scatter(a.x,a.y,1,14,pink);
 if(stats.drums<4){tell('DOUBLE KICK / '+stats.drums+' OF 4');return}
 stats.wings|=2;
 if(stats.wings===3)room(22,16,30,16);
 tell('ROXY / I ASKED FOR A PIT. THEY SENT A PODCAST.');
 saveRun();
}
function cabinetBlast(p){
 const sync=tight(festBeat()),range=sync?7:3;
 for(const e of enemies)if(e!==guru&&e.hp>0&&Math.hypot(e.x-p.x,e.y-p.y)<range&&clearLine(p,e)){
  e.stun=1;e.wind=e.rush=0;
  if(sync)e.launch=true;
  soak(e,sync?16:4,3);
 }
 scatter(p.x,p.y,.9,40,sync?pink:aqua);window.sfx.play('burst',p);
 tell(sync?'ROXY / THATS A FUCKING BREAKDOWN.':'ROXY / WHO MICED THE WANKER?');
}

function festival(){
 newVenue(53,53);
 room(18,39,34,49);room(8,37,44,43);room(4,22,48,39);
 room(16,17,36,23);room(22,12,30,18);room(10,4,42,13);
 room(20,2,32,5);room(22,16,30,16,'X');
 for(const x of [4,37]){
  room(x,21,x+11,22,'2');
  const edge=x===4?9:37;
  room(edge,31,edge+6,32,'2');
 }
 room(14,38,16,40,'2');room(36,38,38,40,'2');
 for(const x of [17,33])room(x,25,x+2,26,'2');
 for(const [x,y,text] of [[15,38,'THRASH'],[37,38,'RAVE'],[11,22,'THRASH'],[41,22,'RAVE'],[26,1,'MUTE'],[24,50,'23']])
  signs[y*53+x]=art.boards21[text];
 for(const [x,y,id,mark] of [[14,29,234,'THRASH'],[38,29,234,'RAVE'],[26,4,227,'MUTE']])
  Object.assign(prop(id,x,y,mark==='MUTE'?.95:1,.18),{mark});
 for(const [x,y] of [[11,24],[41,24],[19,5],[33,5]])prop(225,x,y,1.36,.45);
 for(const [x,y] of [[5,24],[15,24],[37,24],[47,24],[12,6],[40,6],[17,11],[35,11],[20,42],[32,42]])prop(223,x,y,2.1,.37);
 for(const [x,y] of [[18,47],[34,47],[9,42],[43,42],[21,17],[31,17],[22,4],[30,4],[13,12],[39,12],[6,29],[46,29]])prop(229,x,y,2.54,.24);
 for(const x of [22,23,29,30])prop(224,x,40,.81,.22);
 for(const [x,y] of [[10,39],[42,39],[21,31],[31,31],[18,22],[34,22],[14,8],[38,8],[22,10],[30,10]])
  Object.assign(prop(64,x,y,.88,.33),{skin:230,durability:3});
 for(const [x,y] of [[20,44],[32,44],[5,37],[47,37],[10,28],[42,28],[26,24],[17,18],[35,18],[11,9],[41,9]])prop(17,x,y,.53,.05);
 pickup(26,45,1);pickup(10,41,2);pickup(42,41,3);
 if(!(inventory&64))prop(109,26,38,1,.06);
 if(!(inventory&16))prop(84,26,18,.9,.07);
 stash(3,27,-1,0,167);stash(49,27,1,0,166);stash(26,50,0,1,185);
 guests([[23,42,0],[31,40,1],[14,42,1],[39,42,2],[6,38,0],[45,38,1],[19,37,2],[33,37,0],
 [9,27,2],[43,26,0],[23,28,0],[29,28,2],[18,30,1],[34,30,1],[25,22,1],[31,22,0],
 [19,18,2],[34,18,1],[15,9,2],[37,9,1],[25,11,0],[26,7,3]]);
 Object.assign(player,{x:26.5,y:47.5,dir:-Math.PI/2});
 fans.length=0;
 for(let j=0;j<4;j++)for(let i=0;i<10;i++)
  fans.push({id:235+(i+j)%4,h:1.03+(i%3)*.045,y:[34.4,35.6,19.4,20.6][j],x:0,row:j,col:i});
}
function festZone(x,y){
 if(y<23&&x<16)return 'DRUM RISER';
 if(y<23&&x>=38)return 'LIGHT RIG';
 if(y>=44&&(x<18||x>=35))return 'MERCH';
 return y<14?'MAIN STAGE':y<18?'CATWALK':y<23?'FRONT ROW':y>40?'GATES':y>32?'SOUTH PIT':x<16?'THRASH':x>=37?'RAVE':'MOSH PIT';
}
function festNear(){
 return props.find(a=>a.mark&&Math.hypot(a.x-player.x,a.y-player.y)<2&&clearLine(player,a)&&feet(player)>.84);
}
function encore(){return stats.wings===3&&(stats.bestBeat>=4||stats.perfect>=2)}
function festHint(){
 if(stats.dive)return 'STAGE DIVE';
 if(encore())return 'E / MUTE NORTH';
 const a=festNear();
 if(a?.mark==='SOLO')return stats.wings&2?'SET COMPLETE':'E ON GREEN '+(stats.drums||0)+'/4';
 if(a)return a.mark==='MUTE'?(guru.hp?'SOAK DJ':'E / KILL SOUND'):'E / DIVE';
 if(stats.wings===3)return guru.hp?(arena?'HIT ON BEAT':'MAIN STAGE N'):'MUTE NORTH';
 if(player.y>33&&player.y<37||player.y>18&&player.y<22)return 'Z / RIDE CROWD';
 return !stats.wings?'THRASH + RAVE/SOLO':stats.wings===1?'RAVE E / SOLO NW':'DIVE THRASH W';
}
function festMap(x,y,size){
 for(const a of props)if(a.mark){
  const done=a.mark==='MUTE'?stats.wings!==3:stats.wings&(a.mark==='THRASH'?1:2);
  const left=x+a.x*size-a.mark.length*3,top=y+a.y*size-4;
  box(left-2,top-1,a.mark.length*6+4,11,ink);type(a.mark,left,top,done?aqua:'#ffe463');
 }
 for(const f of fans)box(x+f.x*size,y+f.y*size,2,2,'#f64f99');
}
// The decoded loop is 128 beats. Use its transport, including pause offset,
// even in snap mode. A silent clock keeps the festival playable without audio.
function festBeat(){
 return window.sfx.beat()??clock/.375;
}
function tight(b){return Math.abs(b-Math.round(b))<.22}
function crowd(b,dt){
 const surf=keys.has('z');
 stats.surf=false;stats.bumped=false;
 for(const f of fans){
  const dir=f.row<2?1:-1;
  const wave=Math.sin(b*Math.PI/8)*4*dir;
  f.x=26.5+(f.col<5?-1:1)*(2.2+(f.col%5)*.99)+wave+.25*(f.row%2);
  f.bob=.03+.12*Math.max(0,Math.cos((b-f.col*.04)*Math.PI*2));
  if(stats.dive||Math.abs(player.y-f.y)>.64||Math.abs(player.x-f.x)>.57)continue;
  if(surf){stats.surf=true;continue}
  if(!stats.bumped){
   move(player,dir*Math.cos(b*Math.PI/8)*dt*4,dt*1.8,.18);
   stats.bumped=true;
  }
 }
 if(stats.surf)move(player,0,-dt*4.5,.18);
 stats.rideHeight=(stats.rideHeight||0)+((stats.surf?.8:0)-(stats.rideHeight||0))*Math.min(1,dt*11);
}
function festivalStep(dt){
 const b=festBeat();
 crowd(b,dt);
 if(clock>.2)window.sfx.call(355);
 if(player.y<42)window.sfx.call(357);
 if(player.y<36)window.sfx.call(359);
 if(player.x<16)window.sfx.call(375);
 if(player.x>40)window.sfx.call(361);
 if(player.y<33&&feet(player)>.5&&!stats.wings)window.sfx.call(365);
 if(stats.wings===1||stats.wings===2)window.sfx.call(363);
 if(stats.lastHit!==undefined&&Math.round(b)>stats.lastHit+1)stats.streak=0;
}
function festUse(){
 if(stats.dive)return;
 const a=festNear();
 if(!a)return;
 if(a.mark==='SOLO'){drumSolo(a);return}
 if(a.mark==='MUTE'){
  if(guru.hp>0&&!encore()){tell('SOAK DJ FIRST');return}
  stop('SOUND OFF',true);return;
 }
 const west=a.mark==='THRASH';
 stats.dive={x:player.x,y:player.y,to:west?23.5:29.5,t:0,bit:west?1:2,perfect:tight(festBeat())};
 player.dir=west?0:Math.PI;player.pitch=-.16;
 held=focus=false;window.sfx.play('launch');
}
function diveStep(dt){
 const a=stats.dive;
 a.t=Math.min(1,a.t+dt/1.05);
 const t=a.t;
 player.x=a.x+(a.to-a.x)*t;player.y=a.y+(29.5-a.y)*t;
 cos=Math.cos(player.dir);sin=Math.sin(player.dir);
 pumpMotion(dt,false);crowd(festBeat(),dt);window.sfx.tick();
 if(t<1)return;
 stats.dive=null;player.pitch=0;stats.wings|=a.bit;
 // Leave enough space to move even if a frozen or armoured foe occupied the landing.
 for(const e of enemies)if(e.hp>0&&Math.hypot(e.x-player.x,e.y-player.y)<.52)shove(e);
 stats.dives++;if(a.perfect)stats.perfect++;
 scatter(player.x,player.y,.55,68,aqua);window.sfx.play('burst');
 for(const e of enemies){
  if(e.hp<=0||e===guru||!clearLine(player,e)||Math.hypot(e.x-player.x,e.y-player.y)>(a.perfect?6:4))continue;
  e.stun=1.4;soak(e,a.perfect?15:10,1);
 }
 cups.length=0;annoy(a.perfect?35:18);
 if(stats.wings===3){room(22,16,30,16);tell('MAIN STAGE / NORTH')}
 else tell(a.perfect?'PERFECT DIVE':'CANNONBALL');
 saveRun();
}
function onBeatShot(){
 const b=festBeat(),n=Math.round(b);
 if(!tight(b)||stats.lastHit===n)return 1;
 stats.streak=stats.lastHit===n-1?stats.streak+1:1;
 stats.lastHit=n;stats.beatHits++;stats.bestBeat=Math.max(stats.bestBeat,stats.streak);
 stats.praise=clock+.29;
 if(stats.streak%4===0){
  cups.length=0;annoy(14);window.sfx.play('burst');
  for(const e of enemies)if(e!==guru&&e.hp>0&&clearLine(player,e)&&Math.hypot(player.x-e.x,player.y-e.y)<5){shove(e);e.stun=1}
 }
 return 2;
}
function festivalAI(e,dt,dx,dy,d){
 e.age+=dt;
 if(!e.type){guard(e,dt,dx,dy,d);return}
 const b=festBeat();
 if(e.wind>0){
  if(b<e.strike&&e.strike-b<3)return;
  e.wind=0;e.wait=e.type===1?1.85:2.4;
  if(e.type===1){shootCup(e,e.aim,'lager');window.sfx.play('launch',e)}
  else{
   for(const j of [-1,0,1])shootCup(e,e.aim+j*.24,'chord');
   window.sfx.play('metal');
  }
 }else if(e.wait<=0){
  e.strike=Math.floor(b)+2;e.wind=.55;e.aim=readStrafe(e);
 }else{
  const step=d>4?1:d<2?-.8:0;
  move(e,(-dx*step-dy*.74*e.side)*dt/d,(-dy*step+dx*.74*e.side)*dt/d,.17);
 }
}
function djStep(dt){
 const e=guru;
 if(stats.wings!==3||player.y>=14||player.x<10||player.x>=43||e.hp<=0){arena=false;return}
 arena=true;
 if(!stats.drop){
  stats.drop=true;window.sfx.track('drop');window.sfx.call(367);
  stats.lastHit=undefined;stats.streak=0;saveRun();
 }
 const b=festBeat();
 e.age+=dt;
 if(e.hp<=45&&e.phase===1){e.phase=2;window.sfx.call(369);tell('BASS DROP / SIDESTEP')}
 if(e.wind>0){
  if(b<e.strike&&e.strike-b<6)return;
  e.wind=0;
  if(e.slam&&Math.abs(player.x-e.lane)<1.6&&clearLine(e,player)){damage(14);window.sfx.play("burst",e)}
  for(let j=-2;j<=2;j++)shootCup(e,e.aim+j*.24,'vinyl');
  window.sfx.play('launch',e);e.wait=e.phase===1?1.55:.94;
 }else if((e.wait-=dt)<=0&&clearLine(e,player)){
  e.strike=Math.floor(b)+3;e.wind=.8;e.aim=Math.atan2(player.y-e.y,player.x-e.x);
  e.lane=player.x;e.slam=e.phase===2;
 }else move(e,Math.sin(clock*2)*dt*3.2,0,.26);
}
function festivalHUD(){
 const b=festBeat(),cx=Math.round(w/2),active=tight(b),color=active?'#acff52':'#ff5d9c';
 type('SETS '+((stats.wings&1)+(stats.wings>>1))+'/2',15,12,paper);
 const y=Math.round(h*.5)+24,dx=Math.round(7+Math.abs(b-Math.round(b))*57);
 box(cx-dx-2,y,4,4,color);box(cx+dx-2,y,4,4,color);
 if(stats.praise>clock){box(cx-28,y+7,56,12,ink);type('SYNC '+stats.streak+'X',cx-22,y+9,color)}
 if(stats.surf||stats.dive){
  box(cx-39,39,78,13,ink);type(stats.surf?'CROWD SURF':stats.dive.perfect?'PERFECT DIVE':'STAGE DIVE',cx-34,41,aqua);
 }
 if(arena&&guru.wind&&guru.slam){
  const danger=Math.abs(player.x-guru.lane)<1.6;
  box(cx-44,43,88,14,ink);type(danger?'MOVE SIDEWAYS':'CLEAR',cx-39,46,danger?orange:aqua);
 }
}

// Port and starboard share a watertight bulkhead. Only the fore stairs reach the bow.
function cruise(){
 newVenue(39,61);
 room(9,44,29,57);room(5,42,33,51);room(4,23,34,43);
 room(7,18,31,24);room(15,12,23,20);room(5,8,33,15);
 room(9,5,29,10);room(13,3,25,6);
 room(14,25,24,40,'3');room(17,29,21,40);
 room(15,18,23,18,'X');
 for(const x of [8,28]){
  room(x,28,x+2,30,'3');room(x,35,x+2,37,'3');
  room(x+3,46,x+4,48,'3');
 }
 for(const [x,y,label] of [[19,18,'BOW'],[15,38,'PORT'],[23,38,'STBD'],[19,28,'BAR'],[19,2,'SOS'],[16,58,'22']])
  signs[y*39+x]=art.boards21[label];
 for(const [x,y,id,station] of [[6,26,211,'PORT'],[32,26,211,'STBD'],[19,21,212,'PUMP'],[7,11,207,'CREW'],[31,11,207,'ESCAPE']])
  Object.assign(prop(id,x,y,id===207?1.47:1.05,.34),{ship:station});
 for(const [x,y] of [[11,54],[27,54],[6,44],[32,44],[14,46],[24,46],[11,8],[27,8]])prop(210,x,y,1.62,.31);
 for(const x of [13,25])for(const y of [50,52,54])prop(209,x,y,.79,.27);
 for(const [x,y,id] of [[19,47,216],[19,31,218],[17,4,215],[21,4,215],[8,13,208],[30,13,208],[14,21,214],[24,21,214],[16,49,217],[22,49,217],[13,42,208],[25,42,208],[18,37,221],[20,37,221]])
  prop(id,x,y,id===215?2.5:id===221?.54:1.14,.28);
 for(const [x,y] of [[11,32],[6,39],[27,33],[32,39],[11,23],[26,20],[9,49],[28,49],[14,13],[23,9]])
  Object.assign(prop(64,x,y,.8,.36),{skin:213,durability:3});
 for(const [x,y] of [[8,45],[30,45],[12,26],[26,26],[19,33],[9,20],[29,20],[10,10],[29,6]])prop(17,x,y,.48,.05);
 pickup(19,53,1);pickup(9,42,2);pickup(29,42,3);
 if(!(inventory&16))prop(84,19,35,.87,.06);
 if(!(inventory&64))prop(109,19,19,.85,.06);
 stash(3,33,-1,0,167);stash(35,33,1,0,166);stash(19,58,0,1,185);
 guests([[15,49,0],[24,51,1],[29,46,2],[9,47,0],[18,39,1],[6,36,0],[12,32,2],[9,26,1],
 [27,39,1],[31,35,2],[26,29,0],[30,25,1],[12,21,2],[23,23,0],[29,22,2],
 [13,12,1],[26,13,0],[9,9,2],[28,8,2],[19,7,3]]);
 Object.assign(player,{x:19.5,y:56.5,dir:-Math.PI/2});
}
function holdAt(x,y){return y>=25&&y<41?(x<14?0:x>=25?1:-1):-1}
function seaDepth(x,y){return stats.flood[holdAt(x,y)]||0}
function shipZone(x,y){
 if(y>=51&&x<9)return 'LAUNDRY';
 if(y>=52&&x>=30)return 'SUN DECK';
 if(y<11&&(x<9||x>=30))return 'LOOKOUT';
 const k=holdAt(x,y);
 return k>=0?k?'STBD HOLD':'PORT HOLD':y<16?'BOAT DECK':y<19?'STAIRS':y<25?'BILGE':y<41?'PIANO BAR':'LIDO';
}
function nextStation(){
 return !stats.seals?'BOTH':stats.seals===1?'STBD':stats.seals===2?'PORT':!stats.pump?'PUMP':!stats.launched?'CREW':'ESCAPE';
}
function shipNear(){
 return props.find(a=>a.ship&&!a.used&&Math.hypot(a.x-player.x,a.y-player.y)<2.15&&clearLine(player,a));
}
function shipHint(){
 const a=shipNear(),n=nextStation();
 if(a?.ship==='DUCK')return 'E / RESCUE DUCK';
 if(a&&(a.ship===n||n==='BOTH'&&['PORT','STBD'].includes(a.ship))){
  if(a.id===207){
   if(a.ship==='ESCAPE'&&guru.hp>0&&!stats.duckRescue)return Math.abs(stats.roll)<=.13?'E / LAUNCH NOW':'WAIT FOR CENTRE';
   return Math.abs(stats.roll)<.38?'E / LAUNCH':'WAIT FOR GREEN';
  }
  return 'E / '+a.ship;
 }
 return n==='BOTH'?'SEAL BOTH HOLDS':n==='ESCAPE'&&guru.hp>0&&!stats.duckRescue?'NE / DEAD CENTRE':n+' / '+({STBD:'EAST',PORT:'WEST',PUMP:'NORTH',CREW:'NW',ESCAPE:'NE'})[n];
}
function shipUse(){
 const a=shipNear();
 if(!a)return;
 const n=nextStation();
 if(a.ship==='DUCK'){
  a.used=true;stats.duckRescue=true;
  player.hp=Math.min(100,player.hp+25);
  window.sfx.play('squeak');tell('ROXY / ONLY MAN ON THIS BOAT WHO LISTENS.');
 }else if(a.id===211){
  stats.seals|=a.ship==='PORT'?1:2;
  a.ship=null;a.id=212;tell(stats.seals===3?'SEALED / START PUMP':'LEAK SEALED');
  window.sfx.call(343);
 }else if(a.ship!==n){tell(shipHint());return}
 else if(n==='PUMP'){
  stats.pump=true;a.ship=null;room(15,18,23,18);tell('DRAINING / BOW OPEN');
  window.sfx.play('fill');window.sfx.call(345);
 }else{
  if(n==='ESCAPE'&&guru.hp>0&&!stats.duckRescue&&Math.abs(stats.roll)>.13){tell('CENTRE OR SOAK ADMIRAL');return}
  if(Math.abs(stats.roll)>=.38){tell('LAUNCH IN GREEN');return}
  if(n==='ESCAPE'){stop('SHIP HAPPENS',true);return}
  stats.launched=true;a.ship=null;a.depart=clock;
  scatter(a.x,a.y,.6,30,aqua);tell(stats.duckRescue?'CAPTAIN QUACK / EAST BOAT ON GREEN':'CREW AWAY / EAST BOAT');window.sfx.play('splat');
  for(const e of enemies)if(e!==guru&&e.hp>0&&e.y<16){e.stun=3;scatter(e.x,e.y,.45,10,aqua)}
 }
 window.sfx.play('metal');saveRun();
}
function shipStep(dt){
 const roll=stats.roll=Math.sin(clock*.86)*(arena&&guru.hp>0&&guru.hp<32?1.28:1);
 if(clock>.15&&!stats.greeted){stats.greeted=true;window.sfx.call(335)}
 if(clock>8)window.sfx.call(337);
 if(player.y<42&&clock>12)window.sfx.call(339);
 for(let k=0;k<2;k++){
  const old=stats.flood[k];
  stats.flood[k]=clamp(old+dt*(stats.pump?-.28:stats.seals&(1<<k)?-.035:.014),0,1);
  if(!stats.flood[k]&&floors[25*64+(k?25:4)]!==art.ship[5]){
   const x=k?25:4;
   for(let y=25;y<=40;y++)floors.fill(art.ship[5],64*y+x,64*y+x+10);
  }
 }
 if(stats.duckRescue&&!stats.launched&&player.y<17&&clock>=(stats.quackAt||0)){
  stats.quackAt=clock+5;
  // Signal the crew boat when Roxy reaches the davits.
  const bait=props.find(p=>p.ship==='CREW'&&Math.hypot(p.x-player.x,p.y-player.y)<8);
  if(bait){window.sfx.play('squeak');scatter(bait.x,bait.y,.9,12,'#ffe123')}
 }
 if(stats.launched){
  const boat=props.find(a=>a.depart!==undefined&&!a.used);
  if(boat){
   const t=clock-boat.depart;
   boat.x=7.5-t*1.7;boat.bob=-t*.5;boat.h=1.47-t*.9;
   if(t>1.25)boat.used=true;
  }
 }
 const depth=seaDepth(player.x,player.y);
 if(depth){
  window.sfx.call(341);
  if(depth>.87&&clock>=stats.nextMist){damage(3);stats.nextMist=clock+2}
  if((clock*2|0)!==((clock-dt)*2|0))window.sfx.play('wade');
 }
 if(player.y<16&&!stats.launched&&player.x<14)window.sfx.call(349);
 const braced=focus||keys.has('z');
 move(player,dt*(roll*(depth?1+depth:1.22)*(braced?.07:1)+(clock<stats.shoveUntil&&!braced?stats.push:0)),0,.18);
 for(const a of enemies)if(a.hp>0&&a!==guru&&!a.rush&&!frozen(a)&&Math.abs(a.y-player.y)<16)move(a,roll*dt*(a.type===2?.38:1.22),0,.17);
}
function shipAI(e,dt,dx,dy,d){
 e.age+=dt;
 if(!e.type){guard(e,dt,dx,dy,d);return}
 if(e.wind>0){
  if((e.wind-=dt)>0)return;
  if(e.type===1){
   // The host blasts the player away from his microphone.
   if(d<4.5){for(let j=0;j<14;j++)move(player,-.093*dx/d,-.093*dy/d,.18);damage(5)}
   window.sfx.play('whistle');
  }else{shootCup(e,e.aim,'octopus');window.sfx.play('launch',e)}
  e.wait=2.6;
 }else if(e.wait<=0&&(e.type===2||d<4.3)){
  e.wind=.82;e.aim=readStrafe(e);
 }else{
  const k=e.type===1?1.35:d>4?.87:-.38;
  move(e,(-dx*k-dy*.46*e.side)*dt/d,(-dy*k+dx*.46*e.side)*dt/d,.17);
 }
}
function admiral(dt){
 const e=guru;
 arena=stats.pump&&e.hp>0&&player.y<16;
 if(!arena)return;
 window.sfx.call(347);e.age+=dt;e.wait-=dt;
 if(!clearLine(e,player)){e.wind=0;e.wait=Math.max(e.wait,.44);return}
 if(e.wind>0){
  if((e.wind-=dt)>0)return;
  if(e.volley%2===0){
   stats.shoveUntil=clock+.63;stats.push=player.x<19.5?3:-3;window.sfx.play('burst');
  }
  // Bracing a surge leaves a channel directly in front of the Admiral.
  for(let j=-2;j<=2;j++){
   if(j===0&&e.volley%2===0&&(focus||keys.has('z')))continue;
   shootCup(e,e.aim+j*.19,'lobster');
  }
  e.wait=e.hp>32?2.3:1.45;window.sfx.play('launch',e);
 }else if(e.wait<=0){
  e.volley++;e.wind=1.1;e.aim=Math.atan2(player.y-e.y,player.x-e.x);
 }else move(e,dt*Math.sin(clock*1.4)*2.8,0,.25);
}
function shipHUD(){
 const ready=Math.abs(stats.roll)<.38;
 type(focus||keys.has('z')?'BRACED':ready?'LEVEL':stats.roll<0?'< PORT':'STBD >',15,11,ready?'#adff52':paper);
 box(14,20,77,3,'#8e3e57');box(42,20,21,3,'#adff52');box(51+stats.roll*28,19,3,5,paper);
 if(!stats.pump){
  box(12,68,91,27,ink);
  for(let k=0;k<2;k++){
   const y=70+k*12;
   type(k?'STBD':'PORT',15,y,paper);
   box(44,y+1,54,5,'#222c51');box(44,y+1,54*stats.flood[k],5,stats.seals&(1<<k)?'#adff52':stats.flood[k]>.87?orange:aqua);
  }
 }
}
function shipMap(x,y,size){
 const n=nextStation();
 for(const a of props)if(a.ship&&!a.used){
  const label=a.ship,left=x+a.x*size-label.length*3,top=y+a.y*size-4;
  box(left-2,top-1,label.length*6+4,11,ink);
  type(label,left,top,label===n||n==='BOTH'&&a.id===211?'#ffe463':aqua);
 }
}

// Terminal 14. All belts share a fixed grid with the renderer and automap.
// 1..4 = N E S W, 5..8 = clockwise baggage carousel.
const belts=new Uint8Array(4096),beltX=[0,0,1,0,-1],beltY=[0,-1,0,1,0];
function airport(){
 newVenue(55,55);belts.fill(0);
 for(const [x,y,label] of [[9,2,'A7'],[45,2,'B12'],[9,7,'A7'],[45,7,'B12'],[11,24,'BAGS'],[24,40,'BAGS'],[30,40,'SHOP'],[27,10,'GATES'],[44,25,'SHOP'],[27,52,'DR 021'],[18,12,'A7'],[36,12,'B12']])
  signs[y*55+x]=art.boards21[label];
 room(17,38,37,51);room(9,40,45,46);
 room(3,25,18,43);room(36,26,51,43);
 room(20,22,34,39);room(16,28,38,31);room(17,35,37,37);
 room(22,11,32,22);room(3,8,51,16);
 room(3,3,15,10);room(39,3,51,10);
 room(7,16,11,25);room(44,16,47,26);
 // Three branches into the secure concourse.
 for(const [x,r] of [[7,11],[22,32],[44,47]])room(x,19,r,19,'X');
 room(7,31,14,36,'2');room(39,30,42,34,'2');room(46,30,48,37,'2');
 room(23,41,25,43,'2');room(29,41,31,43,'2');
 room(16,11,20,12,'2');room(34,11,38,12,'2');
 const belt=(x,y,r,b,k)=>{for(let j=y;j<=b;j++)belts.fill(k,j*64+x,j*64+r+1)};
 belt(24,17,26,37,1);belt(28,17,30,37,3);
 belt(12,9,42,10,4);belt(12,13,42,14,2);
 belt(8,17,10,24,3);belt(44,17,46,25,1);
 belt(5,29,15,29,6);belt(16,29,16,37,7);
 belt(6,38,16,38,8);belt(5,30,5,38,5);
 for(let i=0;i<10;i++)Object.assign(prop(191+i%4,5,29,.68,0),{luggage:i+1,id:i===0?191:192+i%3});
 for(const [x,y,id,label] of [[27,45,199,'CHECK IN'],[27,15,206,'REVERSE'],[9,5,199,'A7'],[45,5,199,'B12'],[33,40,199,'REBOOK']])
  Object.assign(prop(id,x,y,1.1,.26),{terminal:label});
 for(const [x,y] of [[4,42],[18,40],[36,40],[49,42],[21,22],[33,22],[4,9],[50,9],[17,15],[37,15],[18,49],[36,49]])prop(197,x,y,1.45,.25);
 for(const [x,y] of [[19,44],[35,44],[6,7],[12,7],[42,7],[48,7],[21,33],[33,33],[21,26],[33,26]])prop(195,x,y,.74,.36);
 for(const [x,y] of [[20,47],[34,47],[15,40],[13,27],[39,38],[49,28],[10,23],[45,21],[22,11],[32,11],[5,14],[49,14]])Object.assign(prop(64,x,y,.98,.36),{skin:196,durability:3});
 for(const x of [38,44,50])for(const y of [28,39])Object.assign(prop(64,x,y,1.2,.38),{skin:204,durability:2});
 for(const x of [22,27,32])prop(203,x,21,.68,.15);
 for(const [x,y] of [[12,43],[4,32],[21,36],[40,42],[50,33],[27,22],[6,11],[48,12]])prop(17,x,y,.5,.05);
 pickup(26,47,1);pickup(14,41,2);pickup(44,35,3);
 if(!(inventory&16))prop(84,17,27,.9,.06);
 if(!(inventory&32))prop(101,27,32,.9,.06);
 stash(2,35,-1,0,167);stash(52,32,1,0,166);stash(27,7,0,-1,185);
 guests([[21,42,0],[34,43,1],[14,44,2],[10,39,0],[4,34,1],[8,27,2],[17,32,0],[20,29,2],[27,35,1],[32,25,0],[39,36,1],[44,31,2],[48,41,0],[27,17,2],[9,13,1],[6,9,0],[15,14,2],[31,12,1],[40,11,0],[47,15,2],[45,9,3]]);
 Object.assign(player,{x:27.5,y:49.5,dir:-Math.PI/2});
}
function terminalZone(x,y){
 if(y<6&&x>=16&&x<39)return 'BAG BRIDGE';
 if(y>=44&&x>=39)return 'VIP LOUNGE';
 if(y>=44&&x<15)return 'LOST PROPERTY';
 return y<8?(x<20?'GATE A7':x>35?'GATE B12':'LOUNGE'):y<17?'SKYBRIDGE':y<23?'SECURITY':
  y>=40?'DEPARTURES':x<19?'BAG CLAIM':x>35?'DUTY FREE':'EXPRESS';
}
function beltDirection(k){
 if(k>4)return k-4;
 return k&&stats.reverse?1+(k+1)%4:k;
}
function beltMove(a,dt){
 const k=belts[cellOf(a)];
 if(!k)return;
 const dir=beltDirection(k),step=dt*(k>4?2:2.35);
 move(a,beltX[dir]*step,beltY[dir]*step,a===player?.18:.17);
 if(a===player&&k<=4&&player.y<32&&!stats.walked){stats.walked=true;window.sfx.call(323)}
}
function rollLuggage(){
 for(const a of props)if(a.luggage&&!a.used){
  const t=(clock*2+(a.luggage-1)*4)%40;
  a.x=5.5+(t<11?t:t<20?11:t<31?31-t:0);
  a.y=29.5+(t<11?0:t<20?t-11:t<31?9:40-t);
 }
}
function flightTarget(){
 return stats.missed?'REBOOK':!stats.checked?'CHECK IN':!stats.bag?'PINK CASE':!stats.changed?'A7':'B12';
}
function terminalNear(){
 let best,dist=1.75;
 for(const a of props){
  if(a.used||!(a.terminal||a.luggage))continue;
  const d=Math.hypot(player.x-a.x,player.y-a.y);
  if(d<dist&&clearLine(player,a)){best=a;dist=d}
 }
 return best;
}
function priorityBoarding(){return stats.changed&&!stats.missed&&!stats.delays&&stats.seconds>=stats.limit/2}
function airportHint(){
 const a=terminalNear();
 if(a?.terminal==='FAST PASS')return 'E / FAST PASS';
 if(a?.terminal==='REVERSE')return 'E / REVERSE';
 if(priorityBoarding()&&guru.hp)return 'B12 NE / E '+Math.ceil(stats.seconds-stats.limit/2)+'S';
 if(a?.terminal===flightTarget())return 'E / '+a.terminal;
 if(a?.luggage&&stats.checked&&!stats.bag)return a.id===191?'E / PINK CASE':'WAIT FOR PINK';
 if(stats.missed)return 'REBOOK SE / E';
 if(!stats.checked)return 'CHECK IN SOUTH';
 if(!stats.bag)return 'PINK BAG WEST / E';
 if(!stats.changed)return 'GATE A7 NW / E';
 return guru.hp>0?'B12 NE / CAPTAIN':'BOARD B12 NE / E';
}
function bookFlight(){
 stats.checked=true;stats.missed=false;
 stats.seconds=stats.limit=[175,125,90][difficulty];
 if(stats.bag)stats.seconds=stats.limit=[100,75,60][difficulty];
 tell('BOARDING / '+flightTarget());window.sfx.play('fill');
}
function airportUse(){
 const a=terminalNear();if(!a)return;
 if(a.terminal==='FAST PASS'){
  a.used=true;stats.fastPass=true;
  tell('ROXY / OOH. A GOLDEN TICKET TO ECONOMY.');
  expressGate();
 }else if(a.terminal==='REVERSE'){
  stats.reverse=!stats.reverse;tell('WALKWAYS REVERSED');window.sfx.play('metal');
 }else if((a.terminal==='CHECK IN'&&!stats.checked)||(a.terminal==='REBOOK'&&stats.missed))bookFlight();
 else if(stats.missed){tell('REBOOK / SOUTH EAST');return}
 else if(!stats.checked){tell('CHECK IN FIRST');return}
 else if(a.luggage&&!stats.bag){
  if(a.id!==191){tell('WRONG CASE');window.sfx.call(321);return}
  stats.bag=true;a.used=true;room(7,19,11,19);room(22,19,32,19);room(44,19,47,19);
  window.sfx.call(319);tell('BAG CLAIMED / A7 NW');window.sfx.play('fill');
 }else if(a.terminal==='A7'&&stats.bag&&!stats.changed){
  stats.changed=true;stats.seconds=stats.limit=[60,43,32][difficulty];
  stats.reverse=true;window.sfx.cue(327);tell('GATE CHANGE / B12 EAST');expressGate();
 }else if(a.terminal==='B12'){
  if(!stats.changed){tell('SCAN AT A7 FIRST');return}
  if(guru.hp>0&&!priorityBoarding()){tell('SOAK THE CAPTAIN');return}
  stop('CLEARED FOR TAKEOFF',true);return;
 }else{tell(airportHint());return}
 saveRun();
}
function airportStep(dt){
 rollLuggage();beltMove(player,dt);
 for(const a of enemies)if(a.hp>0&&a!==guru)beltMove(a,dt);
 if(clock>.15&&!stats.greeted){stats.greeted=true;window.sfx.call(317)}
 if(!stats.checked||stats.missed)return;
 const before=stats.seconds;
 stats.seconds=Math.max(0,before-dt);
 if(before>15&&stats.seconds<=15)window.sfx.cue(329);
 if(before<=10&&Math.ceil(before)!==Math.ceil(stats.seconds))window.sfx.play('metal');
 if(!stats.seconds){
  stats.missed=true;stats.delays=(stats.delays||0)+1;tell('MISSED IT / REBOOK SE');
  saveRun();
 }
}
function terminalAI(e,dt,dx,dy,d){
 e.age+=dt;
 if(e.type===0){guard(e,dt,dx,dy,d);return}
 if(e.wind>0){
  if((e.wind-=dt)>0)return;
  if(e.type===1){
   if(dx*cos+dy*sin>.5*d){blind=.43;damage(6);annoy(8)}
   window.sfx.play('fill');e.side*=-1;
  }else{shootCup(e,e.aim,'case');window.sfx.play('launch',e)}
  e.wait=2.5;
 }else if(e.wait<=0){
  e.wind=e.type===1?.85:.65;e.aim=readStrafe(e);
  if(e.type===1)window.sfx.call(325);
 }else{
  const toward=d>5?1:d<2?-.7:0;
  move(e,dt*(-dx*toward-dy*.85*e.side)/d,dt*(-dy*toward+dx*.85*e.side)/d,.17);
 }
}
function captain(dt){
 const e=guru;
 if(!stats.changed||e.hp<=0||player.x<34||player.y>17){arena=false;return}
 arena=true;e.age+=dt;e.wait-=dt;
 if(!clearLine(e,player)){e.wind=0;e.wait=Math.max(e.wait,.44);return}
 if(e.wind>0){
  if((e.wind-=dt)>0)return;
  for(const n of [-.42,-.21,0,.21,.42])shootCup(e,e.aim+n,'case');
  e.wait=e.hp>24?2.1:1.4;window.sfx.play('launch',e);
 }else if(e.wait<=0){
  e.aim=Math.atan2(player.y-e.y,player.x-e.x);e.wind=.85;
  stats.reverse=!stats.reverse;tell('CAPTAIN / BELT FLIP');
 }else move(e,Math.cos(clock*2)*dt*1.7,0,.24);
}
function captainHit(n){
 if(!arena||guru.hp<=0)return;
 guru.hp=Math.max(0,guru.hp-n*(rage?2:1));scatter(guru.x,guru.y,.8,12,aqua);
 if(!guru.hp){stats.kos++;arena=false;cups.length=0;finisher(guru);tell('B12 / PRESS E');}
}
function airportMap(x,y,size){
 for(let j=0;j<55;j++)for(let i=0;i<55;i++){
  const k=belts[j*64+i];if(!k||map[j][i]!=='.')continue;
  const px=x+(i+.5)*size,py=y+(j+.5)*size,d=beltDirection(k);
  box(px-1,py-1,2,2,k>4?orange:aqua);
  box(px+2*beltX[d]-1,py+2*beltY[d]-1,2,2,paper);
 }
 for(const a of props){
  const label=a.luggage===1?'PINK CASE':a.terminal;
  if(!label||a.used)continue;
  const left=x+a.x*size-label.length*3,top=y+a.y*size-4;
  box(left-2,top-1,label.length*6+4,11,ink);type(label,left,top,label===flightTarget()?'#ffe463':aqua);
 }
}
function boardingHUD(){
 const n=Math.ceil(stats.seconds||0),warn=n<=15&&stats.checked;
 type(!stats.checked?'DR 021':stats.missed?'MISSED':(stats.changed?'B12 ':'A7 ')+Math.floor(n/60)+':'+String(n%60).padStart(2,'0'),15,12,warn?orange:paper);
 if(stats.checked)box(14,21,76*stats.seconds/stats.limit,2,warn?orange:aqua);
 const k=belts[cellOf(player)];
 if(k){box(12,68,78,13,ink);type(k>4?'CONVEYOR':'BELT / '+'NESW'[beltDirection(k)-1],15,70,aqua)}
}

function zone(x,y){
 if(level===24)return y<11?'CONTROL':y>40?'LOADING BAY':x<19?(y<20?'MAKEUP':y<28?'DARKROOM':'CASTING'):x>29?(y<21?'WARDROBE':y<33?'PIT':'SET B'):'RUNWAY';
 if(level===23)return x<9&&y<21?'MIX LOFT':x>=55&&y<18?'UPLINK':panels[hall(x,y)];
 if(level===22)return x>=52?'PIER':['BEACH','VILLA','LAGOON','LIVE SET'][tvZone(y,x)];
 if(level===21)return y<17&&x<19?'ARCHIVE':y<17&&x>42?'GANTRY':['STUDIO','THE FLAT','DARKROOM','PENTHOUSE'][exZone(x,y)]||'MEMORY LANE';
 if(level===20)return x>=44&&y<11?'SCANNER':x<14&&y<11?'ARCHIVE':y<11?'CEO SUITE':y<25?'CLONE LAB':x<16?'WEST BANK':x>40?'EAST BANK':'MATCH HQ';
 if(level===19)return y>=54?'RETURNS':y<15?'DISPATCH':x<15&&y>26&&y<34?'MEATBALLS':y<35?'STOCKROOM':x<17?'BEDROOMS':x<28?'KITCHENS':x<40?'LOUNGE':'LIGHTING';
 if(level===16)return x>=22?'ROOFTOP':x>=14?'MAIL TRAIN':y>44?'QUIET CAR':y>28?'BAGGAGE':y>14?'DINING CAR':'ENGINE';
 if(level===17)return y<11?'CRYPT':y>36?'LAST RITES':x<16?'ROSE GARDEN':x>30?'BAT WALK':'MOON COURT';
 if(level===18)return y<18?"THE DARK ROAST":y>46?"HELLMOUTH":x<19?"THE FORGE":x>36?"BONE STAGE":"STYX";
 if(level===15)return festZone(x,y);
 if(level===14)return shipZone(x,y);
 if(level===13)return terminalZone(x,y);
 if(level===12)return weddingZone(x,y);
 if(level===11)return y<15&&x<15?'CROW NEST':y<15&&x>=36?'HIGH DIVE':y>=40&&x<17?'CABANAS':y>=40&&x>32?'KIDS POOL':y<12?'VIP DECK':y>=40?'ENTRY':y>=33&&y<37?'LAZY RIVER':x<15?'PIRATES':x>=34?'AQUARIUM':y<18?'SERVICE':'WAVE POOL';
 if(level===10)return x<14&&y<14?'FILTERS':x>=29&&y<14?'HEADER':y>=32&&x<15?'SUMP':y<11?'TURBINE':x<13?'INTAKE':x>29?'OUTFLOW':y>34?'TEST BAY':'PUMP HALL';
 if(level===9)return ['LOBBY',y>=24&&x<42?'PRINT ROOM':'PAYROLL','RECORDS','HR'][floorAt({x,y})];
 if(level===8)return y<15?'ROOFTOP':x<15?'WEST WING':x>33?'EAST SUITE':y<30?'STUDIO':'POOL PARTY';
 if(level===7)return x>=37&&y<=16?'PHOTO LOFT':y<14?(x<12?'VIP LOUNGE':'COSPLAY'):x<13?(y<29?'ARCADE':'MERCH'):x>=35?(y>=30?'GARAGE':'PANELS'):y<32?'ART ALLEY':'CHECK IN';
 if(level===6)return y>=23&&y<24&&x>=16&&x<29?'BAG LINE':x>=33&&y<17?'COLD STORE':x<10&&y<17?'SILO':y<14?'STUDIO':y>=32?'TERRACE':x<17?'ROASTERY':x>28?'DRIVE THRU':y<21?'LOFT':'CAFE';
 if(level===5)return y===13&&x>24&&x<=30?'SKY TRACK':y<12?(x>31?'CAFE':'STEAM ROOM'):x<12?'LOCKERS':x>=29?'FREE WEIGHTS':y<23?'BOXING':'CARDIO';
 if(level===4)return x>=29&&x<=34&&y>=17&&y<23?'BOARDWALK':y<15&&x>10?'VIP STAGE':x<12?(y<22?'VILLAS':'TIKI BAR'):x>=33?'PUMP HOUSE':y<23?'PROMENADE':'SUNSET LAGOON';
 if(y>=outside)return level?'SERVICE YARD':'PARKING LOT';
 if(level===3)return x<11&&y<12?'STOCKROOM':y>=9&&y<=13&&x>=26&&x<=30?'KITCHEN':y<10?(x>=28?'STAFF ONLY':'TOY SHOP'):x<12?'BOUTIQUE':x>=27?'FOOD COURT':'ATRIUM';
 if(level===2)return wing(x,y);
 if(level===0)return y<10&&x>9&&x<22?'LIVE STAGE':x<10?'POOL HALL':x>=22?'ARCADE':y>=18?'THE DIVE':'TAP ROOM';
 return x<10?'SOAP STORE':x>=24?'DRYERS':y<9?'RINSE ROOM':y>18?'FOLDING':'SPIN CYCLE';
}
function newVenue(width,height){
 map=Array.from({length:height},()=>Array(width).fill(level?'3':'1'));
 gates=[];props=[];spawns=[];
}
function room(x,y,u,v,cell='.'){
 for(let j=y;j<=v;j++)for(let i=x;i<=u;i++)map[j][i]=cell;
}
function lock(x,y,key){map[y][x]='BRG'[key];gates.push({x,y,key})}
function prop(id,x,y,h=.85,r=.25){
 const p={id,x:x+.5,y:y+.5,h,r};props.push(p);return p;
}
function stash(x,y,dx,dy,reward){
 map[y][x]='S';secrets.push({x,y,dx,dy,reward,open:false});
}
function sign(x,y,label){signs[y*map[0].length+x]=(art.labels[label]??=art.makeLabel(label))}
function pickup(x,y,n){if(!(inventory&(1<<n)))prop(n===3?56:35+n,x,y,.61,.06)}
function guests(list){spawns=list.map(([x,y,k])=>[x+.5,y+.5,k])}
const phaseHP=60;
let guru,arena=false,activeTower=null,jetDistance=8;
// No Rep. Two return loops open from the locker rooms and free weights.
// Grounds for Divorce: street, roastery, drive-through and rooftop studio.
// Episode Two. The expo floor wraps around the stage access corridor.
// Unsubscribed. Two side wings loop back into the pool court.
// Four isolated floor plans. Lifts link the landings in both directions.
const stops=['G / RECEPTION','12 / OPERATIONS','28 / RECORDS','42 / HUMAN RESOURCES'];
const landing=[[15,26],[46,26],[15,56],[46,56]];
const floorAt=a=>Number(a.x>=31)+2*Number(a.y>=31);
let ride=null;
// Trace the pirate broadcast, retake the floor, then use the service entrance.
function wedding(){
 newVenue(49,49);
 room(17,38,31,46);room(14,30,32,37);room(3,15,15,34);
 room(18,16,30,27);room(14,17,18,19);room(22,28,26,29);
 room(33,14,45,33);room(31,17,33,19);room(31,30,33,32);
 room(13,2,35,11);room(36,6,41,9);room(39,10,41,14);
 room(39,12,41,12,'2');room(16,17,16,19,'2');room(22,29,26,29,'2');room(32,17,32,19,'2');
 room(6,18,6,28,'2');room(10,21,10,31,'2');room(14,17,14,26,'2');
 room(4,23,5,23,'2');room(11,21,12,21,'2');room(8,18,11,18,'2');
 room(35,21,42,21,'2');room(38,26,45,26,'2');room(33,26,33,28,'2');
 room(36,35,45,42);room(36,37,45,37,'2');room(40,37,40,37,'S');
 room(19,30,21,30,'2');room(27,30,29,30,'2');
 room(31,22,31,24,'2');room(17,22,17,24,'2');
 const breakable=(skin,x,y,h=1)=>Object.assign(prop(64,x,y,h,.37),{skin,durability:skin===181?7:4});
 for(const x of [20,27])for(const y of [39,42,45])breakable(182,x,y,.74);
 for(const [x,y] of [[24,35],[39,24],[16,8]])breakable(175,x,y,1.18);
 for(const [x,y] of [[20,32],[34,32],[27,9]])breakable(176,x,y,1.1);
 for(const [x,y] of [[29,37],[18,19],[32,6]])breakable(177,x,y);
 for(const [x,y] of [[12,28],[8,16],[20,6]])breakable(178,x,y,1.16);
 for(const [x,y] of [[16,32],[37,23],[43,29],[21,8],[29,4]])breakable(179,x,y,.77);
 for(const [x,y] of [[24,24],[22,18],[26,4]])breakable(180,x,y,1.32);
 for(const x of [15,33])Object.assign(breakable(181,x,4,1.1),{dj:true});
 for(const [x,y] of [[21,36],[27,36],[14,10],[34,10],[21,16],[27,16]])prop(183,x,y,1.4,.2);
 for(const x of [18,30])for(const y of [38,43])prop(184,x,y,.85);
 for(const [x,y] of [[19,40],[27,32],[8,26],[39,19],[28,16],[15,6],[33,9]])prop(17,x,y,.5,.05);
 prop(185,24,42,.8,.05);Object.assign(breakable(181,4,16,1.4),{radioRig:true});
 Object.assign(prop(181,24,19,1.12,.35),{desk:true});
 prop(25,24,2,1,.07);sign(24,1,'EXIT');sign(4,14,'LIVE');sign(40,12,'STAGE');
 pickup(23,33,1);prop(109,34,24,.8,.07);prop(167,13,31,.54,.06);
 prop(190,41,41,1,.35);prop(166,38,41,.8,.06);
 stash(2,30,-1,0,30);secrets.push({x:40,y:37,dx:0,dy:1,reward:17,open:false});
 guests([[22,37,0],[26,35,1],[16,34,2],[31,32,3],[12,31,0],[8,23,3],[4,20,2],[12,15,1],[19,16,3],[20,21,4],[27,24,1],[24,28,0],[29,18,2],[36,31,1],[42,31,0],[36,24,2],[44,22,1],[35,16,4],[24,5,5]]);
 Object.assign(player,{x:24.5,y:45.5,dir:-Math.PI/2});
}
function weddingZone(x,y){
 return x<17&&y>=36?'CHOIR':x>=17&&x<=30&&y>=13&&y<=15?'BALCONY':x<13&&y<15?'MAZE':y<12?'MARQUEE':x>35&&y>37?'SUITE':y>=38?'CHAPEL':x<16?'MAZE':x>=33&&y<30?'KITCHEN':y>=29?'RECEPTION':'BALLROOM';
}
function weddingHint(){
 if(!(inventory&2048)&&player.y>42.5&&!stats.cutFeed)return 'BOTTLE AHEAD';
 if(arena)return !guru.hp?'NORTH EXIT':guru.phase===2?'BREAK SPEAKERS':guru.phase===3?'DODGE CART':'STOP SPEECH';
 if(!stats.cutFeed)return 'SMASH LIVE / NW';
 if(!stats.onAir)return nearDeck()?'E / TAKE OVER':'DJ / CENTRE';
 if(!stats.remixed)return byDeck()?(litTile(player.x|0,player.y|0)?'BOOST ':'PINK X2.5 ')+Math.ceil(9-stats.hold):'BACK TO DJ';
 return player.y<12?'WEST / STAGE':player.x<33?'EAST / KITCHEN':'NORTH / STAGE';
}
function nearDeck(){return Math.hypot(player.x-24.5,player.y-19.5)<2.4}
function byDeck(){return player.x>=18&&player.x<31&&player.y>=16&&player.y<26}
function takeDeck(){
 if(!stats.cutFeed||stats.onAir||!nearDeck())return;
 stats.onAir=true;stats.hold=0;
 tell('MIA / COVER ME');window.sfx.call(305);
 summon(0,16.5,18.5);summon(1,24.5,28.5);saveRun();
}
function takeover(dt){
 if(!stats.onAir||stats.remixed||!byDeck())return;
 const before=stats.hold,lit=litTile(player.x|0,player.y|0);
 if(lit)stats.spotlight=(stats.spotlight||0)+dt;
 stats.hold+=dt*(lit?2.5:1);
 if(before<4&&stats.hold>=4){summon(4,22.5,27.5);summon(2,17.5,18.5)}
 if(stats.hold<9)return;
 stats.remixed=true;
 room(32,17,32,19);room(39,12,41,12);
 tell('SERVICE ENTRANCE / NE');window.sfx.call(310);saveRun();
}

function miaRage(n){
 const m=stats.mia;if(!m||clock<m.fury)return;
 m.meter=Math.min(100,m.meter+n);
 if(m.meter<100)return;
 m.fury=clock+10;m.meter=0;m.next=0;m.snaps++;
 window.sfx.meltdown();tell('MIA / ABSOLUTELY DONE');scatter(m.x,m.y,1,44,'#ff4e81');
 for(const e of enemies)if(e.hp>0&&e!==guru&&Math.hypot(m.x-e.x,m.y-e.y)<7&&clearLine(m,e)){e.stun=1;e.wind=e.rush=0}
}
function reception(dt){
 const m=stats.mia,angry=m.fury>clock;
 m.age+=dt;
 if(!stats.introCall){stats.introCall=true;window.sfx.call(294)}
 if(clock>2.5&&player.y>38)window.sfx.call(298);
 if(slot===6)window.sfx.call(296);
 if(guru.hp<=0)window.sfx.call(308);
 takeover(dt);
 if(player.hp<30&&player.hp>0&&!m.saved){m.saved=true;player.hp+=40;window.sfx.call(311);tell('MIA / +40 HP')}
 const d=Math.hypot(player.x-m.x,player.y-m.y);
 if(stats.onAir&&!stats.remixed){
  m.x=24.5;m.y=18.5;m.nextCell=null;
 }else if(d>2.35||!clearLine(player,m)){
  m.goal=cellOf(player);m.until=clock+2;
  pursue(m,dt*(angry?4:3.2));
 }else if(d<1.15)move(m,-sin*dt*1.9,cos*dt*1.9,.16);
 if(!(stats.onAir&&!stats.remixed)&&(d>8||m.x===m.px&&m.y===m.py&&d>3)){
  m.stuck+=dt;
  if(m.stuck>.8){
   for(const a of [1.25,-1.25,2.6,0]){
    const x=player.x+Math.cos(player.dir+a)*1.6,y=player.y+Math.sin(player.dir+a)*1.6;
    if(tile(x,y)==='.'&&!solid[cellOf({x,y})]&&clearLine(player,{x,y})){Object.assign(m,{x,y,nextCell:null});break}
   }
   m.stuck=0;
  }
 }else m.stuck=0;
 m.px=m.x;m.py=m.y;
 if(!arena&&clock>4&&player.y<39)miaRage(dt*1.7);
 if(clock>=m.next){
  m.next=clock+.17;
  let target,best=angry?10:6;
  for(const e of enemies){
   const range=Math.hypot(m.x-e.x,m.y-e.y);
   if(e.hp>0&&(e!==guru||arena)&&range<best&&clearLine(m,e)){target=e;best=range}
  }
  if(target){
   m.next=clock+(angry?.22:2.35);m.throwAt=clock+.29;
   const a=Math.atan2(target.y-m.y,target.x-m.x);
   balloons.push({x:m.x,y:m.y,dx:Math.cos(a),dy:Math.sin(a),slope:0,height:.66,ally:true,power:angry?4:2});
   if(target!==guru){target.distract=clock+1.1;target.alert=true}
  }
 }
 if(player.x>37&&player.y>38&&!stats.suite){stats.suite=true;summon(3,43.5,40.5);summon(1,38.5,39.5);tell('HONEYMOON CRASHERS')}
}
function weddingAI(e,dt,dx,dy,d){
 const k=e.type;e.age+=dt;
 if(!e.bark){e.bark=true;miaRage(8);if(k===0)window.sfx.call(304);if(k===2)window.sfx.call(293);if(k===3)window.sfx.call(297)}
 if(clock<e.distract||clock<e.bubbles){
  const m=stats.mia;e.wind=0;move(e,(m.x-e.x)*dt*.4,(m.y-e.y)*dt*.4,.17);return;
 }
 if(e.wind>0){
  e.wind-=dt;if(e.wind>0)return;
  const a=Math.atan2(-dy,-dx);
  if(k===0){e.rush=.67;e.vx=-dx/d;e.vy=-dy/d}
  if(k===1)for(const n of [-.14,0,.14])shootCup(e,a+n,'cork');
  if(k===2){
   if((dx*cos+dy*sin)/d>.55){blind=.54;damage(6)}
   for(let i=0;i<6;i++)move(e,-dy/d*.16*e.side,dx/d*.16*e.side,.17);
  }
  if(k===3){
   if(!e.fake&&!e.echo){
    e.fake=true;
    const x=e.x+e.side,y=e.y;
    if(tile(x,y)==='.'&&!solid[cellOf({x,y})]){const echo=summon(3,x,y);if(echo)Object.assign(echo,{echo:true,bark:true,expiry:clock+5})}
   }
   shootCup(e,a,'rose');
  }
  if(k===4)for(let j=0;j<12;j++)shootCup(e,j*Math.PI/6,'wave');
  e.wait=k===4?1.4:2.2;return;
 }
 if(e.wait<=0&&d<(k===0?4:7)&&(k!==4||clock%.46875<.08)){e.wind=k===4?.46875:.64;return}
 const side=k===3?1.7*e.side:k===0?Math.sin(clock*5)*1.35:.45*Math.cos(clock*3);
 const v=dt/d,f=d>3||!k?1.3:-.23;
 move(e,(-dx*f+dy*side)*v,(-dy*f-dx*side)*v,.17);
}
function chad(dt){
 const b=guru;
 if(!arena){
  if(!stats.remixed||player.y>=12||player.x<13||player.x>=36)return;
  arena=true;b.wait=3;stats.intro=clock+3;window.sfx.cue(312);annoy(50);
  summon(1,17.5,5.5);summon(1,31.5,5.5);saveRun();
 }
 b.age+=dt;b.wait-=dt;b.stun-=dt;
 const dx=b.x-player.x,dy=b.y-player.y,d=Math.hypot(dx,dy)||.01;
 if(b.rush>0){guard(b,dt,dx,dy,d);return}
 if(b.stun>0)return;
 if(b.phase===1){annoy(dt*5);if(b.age>3)miaRage(dt*14);if(b.age>5)window.sfx.call(306);if(b.age>9)window.sfx.call(313)}
 if(b.phase===2){
  if(!cover.some(p=>p.dj&&p.durability)){b.phase=3;b.locked=false;b.wait=1;b.wind=0;window.sfx.call(315);miaRage(100);return}
  if(b.wait<=0){
   for(const p of cover)if(p.dj&&p.durability)for(let i=0;i<12;i++){
    const a=b.age+i*Math.PI/6;
    shootCup({x:p.x+.5*Math.cos(a),y:p.y+.5*Math.sin(a)},a,'wave');
   }
   b.wait+=1.875;window.sfx.play('pump',b);
  }
  return;
 }
 if(b.wind>0){
  b.wind-=dt;if(b.wind>0)return;
  if(b.phase===3){window.sfx.call(307);b.rush=1.38;b.vx=Math.cos(b.aim);b.vy=Math.sin(b.aim);window.sfx.play('launch',b)}
  else for(let i=-2;i<=2;i++)shootCup(b,b.aim+i*.22,'wave');
  b.wait=1.45;return;
 }
 if(b.wait<=0&&clearLine(b,player)){b.wind=.9;b.aim=Math.atan2(-dy,-dx);return}
 move(b,-dx*dt/d,-dy*dt/d,.24);
}
function chadHit(n){
 const b=guru;if(!arena||b.hp<=0)return;
 if(b.locked){tell('DESTROY BOTH SPEAKERS');return}
 b.hp=Math.max(b.phase===1?phaseHP*2:0,b.hp-n);scatter(b.x,b.y,.8,16,'#ffe773');
 if(b.phase===1&&b.hp===phaseHP*2){
  b.phase=2;b.locked=true;b.wind=0;b.wait=1.875;window.sfx.call(314,305);tell('BLOW THE SPEAKERS');
 }else if(!b.hp){
  b.rush=b.wind=0;stats.kos++;cups.length=0;finisher(b);$('radio').hidden=true;
  window.sfx.cue(316);tell('JUST DRENCHED / EXIT NORTH');
 }
}
function champagneStep(dt){
 let sliding=false;
 for(const p of stats.slicks){
  if(clock>p.until)continue;
  for(const e of enemies)if(e!==guru&&e.hp>0&&!(e.slip>clock)&&Math.hypot(e.x-p.x,e.y-p.y)<.88){
   e.slip=clock+3;e.stun=e.crash=.93;e.wind=e.rush=0;shove(e);
  }
  if(Math.hypot(player.x-p.x,player.y-p.y)<.8)sliding=true;
 }
 if(sliding)move(player,stats.vx*dt*.45,stats.vy*dt*.45,.18);
 if(slot===11&&keys.has('q')&&!refill&&player.ammo>=8){
  stats.pressure=Math.min(1,stats.pressure+dt*.85);if(level===12)window.sfx.call(302);
 }
}
function fizz(x,y){
 if(tile(x,y)!=='.')return;
 if(stats.slicks.length>=18)stats.slicks.shift();
 stats.slicks.push({x,y,until:clock+4});scatter(x,y,.22,9,'#ffdf74');
}
function cork(){
 if(!playing||slot!==11||cooldown>0||refill)return;
 if(player.ammo<4&&!rage){reload();return}
 if(!rage)player.ammo-=4;
 stats.shots++;cooldown=.52;flash=.1;window.sfx.play('launch');
 balloons.push({cork:true,dx:cos,dy:sin,x:player.x,y:player.y,height:.64,age:0,bounces:3});
}
function partyStep(b,i,dt){
 const n=Math.ceil(dt*120);b.age=(b.age||0)+dt;
 for(let j=0;j<n;j++){
  const step=dt*(b.ally?8:13)/n;
  const blocked=(x,y)=>tile(x,y)!=='.'||zAt(x,y)>feet(b)+b.height||cover.some(p=>p.durability&&Math.hypot(x-p.x,y-p.y)<p.r);
  const x=b.x+b.dx*step,y=b.y+b.dy*step;
  if(blocked(x,b.y)||blocked(b.x,y)){
   if(b.cork&&b.bounces-- > 0){
    if(blocked(x,b.y))b.dx*=-1;if(blocked(b.x,y))b.dy*=-1;
    window.sfx.play('metal');continue;
   }
   break;
  }
  b.x=x;b.y=y;
  const e=enemies.find(e=>e.hp>0&&Math.hypot(x-e.x,y-e.y)<.39);
  if(e){if(b.ally)soak(e,b.power,7);break}
  if(b.age>1.9)break;
  if(j===n-1)return;
 }
 balloons.splice(i,1);
 if(b.cork){burst(b);fizz(b.x,b.y)}else scatter(b.x,b.y,.6,14,aqua);
}
function weddingFinish(e){
 let p,dist=3.6;
 for(const a of cover){
  const d=Math.hypot(a.x-e.x,a.y-e.y);
  if(!a.trolley&&a.skin>=175&&a.skin<=180&&a.durability&&!a.claimed&&d<dist&&clearLine(e,a)){p=a;dist=d}
 }
 if(!p)return false;
 p.claimed=true;
 e.throwTo={x:e.x,y:e.y,tx:p.x,ty:p.y,kind:p.skin-175};
 stats.finishes=(stats.finishes||0)+1;slow=.38;finishTime=1.3;
 finish=['CAKE FACE','TOWER FALL','PIANO SLAM','FOUNTAIN FLIP','TABLE SERVICE','LIGHTS OUT'][p.skin-175];return true;
}
function fly(e){
 const f=e.throwTo,t=clamp(e.dead/.52,0,1);
 e.x=f.x+(f.tx-f.x)*t;e.y=f.y+(f.ty-f.y)*t;
 e.bob=Math.sin(t*Math.PI)*[.52,.65,.35,1.34,.47,.24][f.kind];
 if(t<1)return;
 const p=cover.find(p=>p.x===f.tx&&p.y===f.ty);
 if(p)crumble(p,50);
 scatter(e.x,e.y,.85,54,['#ffd7ed','#ffdf72','#f5f0ff','#80edff','#ff6a98','#fff99c'][f.kind]);
 window.sfx.play(['slap','glass','metal','burst','pump','shatter'][f.kind]);e.throwTo=null;
}

// Wet & Wild. The slides connect both flanks and cross the VIP deck.
function wetWild(){
 newVenue(49,49);
 room(17,34,31,46);room(5,30,43,39);room(3,16,14,36);room(34,16,45,36);
 room(13,19,35,25);room(20,17,28,34);room(8,15,40,17);
 room(15,2,33,11);room(22,11,26,15);
 for(let i=0;i<3;i++){room(22,12+i,26,12+i,'2');lock(24,12+i,i)}
 for(const x of [6,39])for(const y of [19,29])room(x,y,x+3,y+3,'2');
 for(const x of [14,31])room(x,32,x+3,35,'2');
 for(const x of [18,29])room(x,6,x+1,7,'2');
 room(34,25,37,25,'2');room(42,25,45,25,'2');
 for(let x=38;x<=41;x++)Object.assign(prop(64,x,25,1.4,.51),{pane:true,tank:true,durability:2});
 for(const [x,y] of [[11,26],[25,22],[37,35],[23,9],[28,5],[16,36]])Object.assign(prop(64,x,y,.76,.35),{skin:173,float:true,durability:3});
 for(const [x,y] of [[20,21],[27,32],[37,22]])Object.assign(prop(64,x,y,.81,.33),{skin:174,shock:true,durability:3});
 for(const x of [19,29,8,40])for(const y of [37,16])prop(169,x,y,1.32);
 for(const x of [18,30]){prop(168,x,10,1.25);prop(168,x,44,1.2)}
 for(const [x,y,tx,ty] of [[19,40,11,28],[11,15,38,30],[43,16,24,20],[16,9,32,4],[32,9,16,4]])
  Object.assign(prop(170,x,y,1.28,.18),{slide:true,tx,ty});
 prop(167,24,42,.68,.06);prop(27,4,17,1,.07);prop(28,44,18,1,.07);prop(29,24,18,1,.07);
 prop(25,24,2,1,.07);sign(24,1,'EXIT');sign(4,15,'PARK');sign(44,15,'LIVE');
 for(const [x,y] of [[7,35],[41,35],[18,22],[28,15],[16,4],[32,6]])prop(17,x,y,.5,.06);
 pickup(27,42,1);pickup(12,18,3);prop(166,35,15,.74,.06);prop(101,10,34,.7,.06);
 stash(2,27,-1,0,30);stash(46,27,1,0,17);
 guests([[22,37,0],[26,36,2],[19,33,4],[29,31,1],[24,28,3],[12,34,2],[4,32,4],[11,23,0],[4,21,1],[13,17,3],[18,16,4],[22,23,2],[29,21,0],[35,30,3],[43,32,0],[38,28,2],[44,23,4],[38,17,1],[31,15,2],[24,5,5]]);
 Object.assign(player,{x:24.5,y:44.5,dir:-Math.PI/2});
}
function parkHint(){
 if(stats.slide)return 'HOLD ON';
 if(nearSlide())return 'E / SLIDE';
 if(arena)return !guru.hp?'NORTH EXIT':guru.phase===3&&clock>=guru.open?'SLIDE TO ATTACK':'SOAK THE BOSS';
 return !cards&&!(inventory&1024)?'DUCK AHEAD':!(cards&1)?'SLIDE / SOUTH':!(cards&2)?'SLIDE / NW':!(cards&4)?'BREAK TANK E':'NORTH VIP';
}
function nearSlide(){return props.find(a=>a.slide&&Math.hypot(a.x-player.x,a.y-player.y)<1.65&&clearLine(player,a))}
function startSlide(p){
 if(stats.slide||!p)return;
 stats.slide={bit:p.bonus?0:p.y>35?1:p.x<15&&p.y<17?2:0,time:0,x:p.tx+.5,y:p.ty+.5};keys.clear();held=focus=false;
 window.sfx.call(260);window.sfx.play('slide');window.sfx.jet(false);
}
function slideStep(dt){
 const s=stats.slide;s.time+=dt;
 if(s.time<1.35)return;
 stats.slide=null;
 if(!splashDown(s)){tell('POOL BLOCKED / RETRY');return}
 if(!arena){
  const combo=clock<(stats.nextSlide||0)&&stats.lastChute!==s.x;
  stats.lastChute=s.x;
  stats.nextSlide=clock+13;
  credit(s.bit,'SLIDE CLEARED');
  if(combo){
   player.hp=Math.min(100,player.hp+18);annoy(25);
   tell('ROXY / THAT WAS MY GOOD FUCKING BRA.  +18 HP');
  }
 }
 window.sfx.play('wade');scatter(s.x,s.y,.35,36,aqua);
 if(arena&&s.y<12&&guru.hp>0&&guru.phase===3){guru.open=clock+6;moistHit(15)}
 if(!arena)saveRun();
}
function chute(){
 const t=stats.slide.time;
 ctx.save();
 ctx.translate(w/2,h/2);ctx.rotate(.15*Math.sin(t*6));
 const scale=1.2+t*.33;
 ctx.drawImage(art.slide,-w*scale/2+Math.sin(t*6)*w*.04,-h*scale*.54,w*scale,h*scale);
 for(let i=0;i<74;i++){
  const z=((i*17.37+t*1.2)%1)**2,side=i%2?1:-1;
  const x=side*(.07+z*(.22+i%7*.07))*w,y=(z-.3)*h;
  box(x,y,1+z*4,3+z*12,i%3?aqua:paper);
 }
 if(t>1.07){ctx.globalAlpha=(t-1.07)*3.5;box(-w,-h,2*w,2*h,aqua)}
 ctx.restore();
}
function lagoon(x,y){return y>=26&&y<33&&x>=18&&x<27||y>=27&&y<30&&x>=13&&x<33}
function waterCell(x,y){
 if(level===11){
  if(y<12&&x>=15&&x<=33)return 1;
  if(y>=33&&y<37&&x>=6&&x<43)return 2;
  if(y>=17&&y<33&&x>=20&&x<29&&Math.abs(Math.floor(x)-24)<=2+(stats?.band??2))return 1;
  if(x>=34&&y>=17&&y<29&&(y<22||stats?.leak))return 3;
 }
 if(poolTile(x,y)||level===10&&(x<13&&!(cards&1)||x>=30&&!(cards&2))&&y>13&&y<36||level===4&&lagoon(x,y))return 1;
 return 0;
}
function waterStep(dt,moving){
 const period=level===11&&arena?7:12,t=clock%period;
 stats.depth=.5-.48*Math.cos(t*2*Math.PI/period);
 if(level===11){
  const band=Math.floor(stats.depth*4);
  if(stats.band!==band||stats.wasLeaking!==!!stats.leak){
   stats.band=band;stats.wasLeaking=!!stats.leak;
   for(let y=17;y<=32;y++){
    for(let x=20;x<=28;x++)floors[y*64+x]=art.park[Math.abs(x-24)<=2+band?0:2];
    if(y<29)for(let x=34;x<=45;x++)floors[y*64+x]=art.park[stats.leak||y<22?0:2];
   }
  }
  if(!stats.called){window.sfx.call(257);stats.called=true}
  if(waterCell(player.x,player.y)===2&&Math.sin(clock*.7)<0)window.sfx.call(267);
  if(player.y>39&&player.x>28)window.sfx.call(271);
 }
 const wave=t>period*.43&&t<period*.56;
 const blast=stats.swell,age=blast?clock-blast.at:2;
 if(age>1.3)stats.swell=null;
 stats.tide=wave?'WAVE':t>period*.29&&t<=period*.43?'BRACE':stats.depth>.62?'HIGH':'LOW';
 function flow(a){
  const k=waterCell(a.x,a.y);
  if(!k){if(a.float)a.bob=0;return}
  const depth=k===3?(stats.leak?1:.05):stats.depth;
  if(a===player&&moving&&clock>=(stats.stepAt||0)){
   stats.stepAt=clock+.36;window.sfx.play('wade');scatter(a.x+cos*.5,a.y+sin*.5,.08,4,aqua);
  }
  if(blast&&age<1.3&&a!==guru){
   const dx=a.x-blast.x,dy=a.y-blast.y,d=Math.hypot(dx,dy)||.1;
   if(Math.abs(d-age*9)<1.35&&clearLine(blast,a))move(a,dx/d*dt*4,dy/d*dt*4,.18);
  }
  if(k===2)move(a,Math.sin(clock*.7)*dt*1.8,0,.16);
  if(k===3&&stats.leak)move(a,0,dt*.82,.16);
  if((wave||level===10&&cards!==0)&&k===1&&a!==guru){
   move(a,0,dt*(level===10&&cards?(wave?2.25:1.05):a===player?2.3:3.3),.17);
   if(a.hp&&a!==player&&clock>=(a.slip||0)){a.slip=clock+3;a.crash=a.stun=.73}
  }
  if(a.float)a.bob=.1+.09*Math.sin(clock*3+a.x)+depth*.09;
  if(level===11&&depth>.65&&a.hp&&clock>=(a.zap||0)&&cover.some(o=>o.shock&&o.durability&&(o.x-a.x)**2+(o.y-a.y)**2<4&&clearLine(o,a))){
   a.zap=clock+1;scatter(a.x,a.y,.35,15,'#fff24b');window.sfx.play('metal',a);
   if(a===player)damage(6);else if(a!==guru)soak(a,4,3);
  }
 }
 if(!stats.bird)flow(player);
 for(const e of enemies)if(e.hp>0)flow(e);
 for(const p of cover)if(p.float&&p.durability){
  const cell=cellOf(p),x=p.x,y=p.y;p.used=true;flow(p);p.used=false;
  if(Math.hypot(p.x-player.x,p.y-player.y)<p.r+.18){p.x=x;p.y=y}
  if(cell!==cellOf(p))refreshCover();
 }
}
function parkAI(e,dt,dx,dy,d){
 const k=e.type;e.age+=dt;
 if(!e.bark){window.sfx.call([258,261,270,268,263][k]);e.bark=true}
 if(e.wind>0){
  e.wind-=dt;if(e.wind>0)return;
  if(k===1&&!e.whistled){
   window.sfx.play('whistle');e.whistled=true;
   for(const off of [-1,1]){
    const x=Math.floor(e.x)+off+.5,y=Math.floor(e.y)+.5;
    if(tile(x,y)==='.'&&!solid[cellOf({x,y})]&&Math.hypot(x-player.x,y-player.y)>1)summon(0,x,y);
   }
  }else if(k===4&&d<3){e.rush=.64;e.vx=-dx/d;e.vy=-dy/d}
  else if(k===0||k===2){if(d<1.45)damage(10)}
  else shootCup(e,Math.atan2(-dy,-dx),k===3?'drone':k===4?'chair':'water');
  e.wait=k===0?1:2.1;return;
 }
 if(e.wait<=0&&d<([1.12,6,1.2,7,6][k])){e.wind=[.28,.72,.6,.63,.55][k];return}
 const side=k===0?Math.sin(clock*6)*1.3:k===3?1:0,v=dt/d,f=[2.27,1,1.31,.91,1.86][k];
 move(e,(-dx*f+dy*side)*v,(-dy*f-dx*side)*v,.17);
}
function moist(dt){
 const b=guru;
 if(!arena){
  if(cards!==7||player.y>=12||player.x<15||player.x>=34)return;
  arena=true;b.wait=3;b.open=0;stats.intro=clock+3;window.sfx.track('review');window.sfx.cue(265);saveRun();
 }
 $('radio').hidden=clock>stats.intro;b.age+=dt;b.wait-=dt;
 if(b.wind>0){
  b.wind-=dt;if(b.wind>0)return;
  const ring=b.phase>=2&&++b.volley%2;
  if(ring)for(let i=0;i<14;i++)shootCup(b,b.age+i*Math.PI/7,'water');
  else for(let i=-b.phase;i<=b.phase;i++)shootCup(b,b.aim+i*.19,i?'water':'chair');
  b.wait=2.6-.32*b.phase;return;
 }
 const x=player.x-b.x,y=player.y-b.y,d=Math.hypot(x,y)||1;
 if(b.wait<=0&&clearLine(b,player)){b.aim=Math.atan2(y,x);b.wind=.7;return}
 const v=dt*(1+b.phase*.38)/d;
 move(b,(x*(d>4)-y*Math.sin(clock))*v,(y*(d>4)+x*Math.sin(clock))*v,.28);
}
function moistHit(n){
 const b=guru;if(!arena||b.hp<=0)return;
 if(b.phase===3&&clock>=b.open){tell('USE SIDE SLIDES / E');return}
 const cap=phaseHP*(3-b.phase);b.hp=Math.max(cap,b.hp-n);
 scatter(b.x,b.y,.64,15,aqua);
 if(b.hp>cap)return;
 if(!cap){stats.kos++;cups.length=0;finisher(b);$('radio').hidden=true;window.sfx.track('wild');window.sfx.call(270);return}
 b.phase++;b.wait=2;
 if(b.phase===2){window.sfx.call(264);summon(0,17.5,5.5);summon(4,31.5,5.5)}
 else tell('SLIDE TO BREAK SHIELD');
}
function duckBurst(b){
 burst(b);
 if(b.small)return;
 window.sfx.call(269);
 for(let i=0;i<6;i++){
  const a=i*Math.PI/3;
  balloons.push({duck:true,group:b.group,small:true,x:b.x,y:b.y,height:.45,dx:Math.cos(a),dy:Math.sin(a),lifeLeft:.55,age:0});
 }
}
function duckStep(b,i,dt){
 b.age+=dt;b.lifeLeft-=dt;
 if(b.lifeLeft<=0){balloons.splice(i,1);duckBurst(b);return}
 if(b.age>=(b.tick||0)&&!b.small){b.tick=b.age+.13+b.lifeLeft*.24;window.sfx.play('squeak')}
 const n=Math.ceil(dt*80);
 for(let j=0;j<n;j++){
  const s=dt*(b.small?5:7)/n;
  const blocked=(x,y)=>tile(x,y)!=='.'||zAt(x,y)>feet(b)+b.height||cover.some(o=>o.durability&&Math.hypot(o.x-x,o.y-y)<o.r+.09);
  if(blocked(b.x+b.dx*s,b.y))b.dx*=-1;else b.x+=b.dx*s;
  if(blocked(b.x,b.y+b.dy*s))b.dy*=-1;else b.y+=b.dy*s;
 }
 b.height=.25+.48*Math.abs(Math.cos(b.age*5));
}

// The upper filters sit above the flood channel. The first valve blows
// the crossover open and flushes the opposite works.
function filtration(){
 room(3,7,12,13);room(11,7,12,7,'2');room(6,8,7,10,'2');room(10,10,12,10,'2');
 room(30,8,39,13);room(33,9,35,11,'2');room(38,11,39,11,'2');
 room(3,32,9,38);room(5,34,7,35,'2');room(8,33,9,33,'2');
 room(10,36,13,38);
 room(31,32,39,36);room(34,33,36,34,'2');
 room(11,30,13,32,'2');room(27,28,29,30,'2');
 room(17,22,17,27,'2');room(25,22,25,27,'2');
 room(14,12,16,13,'X');room(26,12,28,13,'X');
 station(32,4,8,'WEST',0);station(32,37,9,'EAST',1);
 station(32,21,19,'VENT',2);
 furnish(152,1.12,[[9,9],[36,12],[12,37],[32,35],[5,30],[38,18]]);
 for(const [x,y] of [[4,26],[10,13],[38,29],[31,12],[21,25]])
  Object.assign(prop(64,x,y,1.12,.32),{skin:108,boiler:true,durability:2});
 for(const [x,y] of [[8,37],[37,32],[10,8],[30,10]])prop(17,x,y,.5,.06);
 stash(11,39,0,1,17);
 stash(6,39,0,1,166);stash(38,37,0,1,37);stash(40,9,1,0,109);
 reinforcements([[3,35,2],[9,37,0],[7,32,1],[12,25,0],[3,18,2],[8,13,1],
  [5,10,0],[10,7,2],[18,15,0],[26,18,2],[36,35,0],[39,33,1],[33,32,2],
  [31,21,1],[31,10,0],[36,8,2],[39,12,1],[22,9,2],[17,3,1]]);
}
function flushWorks(p){
 room(14,12,16,13);room(26,12,28,13);
 const west=p.bit===2;
 stats.swell={x:west?6.5:35.5,y:14.5,at:clock};
 for(const e of enemies){
  if(e.hp<=0||e===guru||e.y<12||e.y>32||(west?e.x>=13:e.x<30))continue;
  e.stun=3;e.wind=e.rush=0;e.crash=1;
  scatter(e.x,e.y,.2,9,aqua);
 }
 tell('ROXY / FLUSH TWICE. ONE OF THEM WAVED.');
}
function ventReady(){return Math.abs(Math.sin(clock*1.65))<.52}

// Slide towers are dry. The landing pools are kept clear of fixed props.
function splashCircuit(){
 room(3,8,13,15);room(6,10,9,12,'2');room(12,12,13,13,'2');
 room(36,7,45,15);room(38,9,40,11,'2');room(43,13,45,13,'2');
 room(4,37,13,44);room(7,39,10,40,'2');room(14,42,16,44);
 room(34,40,44,45);room(36,41,39,42,'2');room(42,39,42,42,'2');
 room(15,20,16,23,'2');room(27,24,30,24,'2');room(24,30,25,31,'2');
 Object.assign(props.find(p=>p.slide&&p.x<15),{x:4.5,y:9.5});
 for(const [x,y,tx,ty] of [[5,43,10,14],[44,8,37,43],[35,44,21,27]])
  Object.assign(prop(170,x,y,1.27,.2),{slide:true,tx,ty,bonus:true});
 furnish(168,1.24,[[5,11],[12,9],[43,9],[37,14],[13,41],[40,44]]);
 furnish(169,1.36,[[6,42],[11,39],[34,44],[43,37],[41,12]]);
 for(const [x,y] of [[8,24],[18,34],[36,39],[42,17]])
  Object.assign(prop(64,x,y,.92,.31),{skin:173,raft:true,durability:2});
 for(const [x,y] of [[12,43],[10,10],[37,8],[44,43]])prop(17,x,y,.5,.05);
 stash(8,7,0,-1,166);stash(46,10,1,0,109);stash(10,45,0,1,37);
 reinforcements([[4,39,2],[9,43,0],[12,40,3],[5,15,0],[4,12,4],[9,9,3],[12,11,2],
  [18,20,1],[27,29,0],[37,11,4],[42,8,3],[45,12,2],[35,19,0],[39,27,0],
  [35,42,2],[41,43,1],[44,40,4],[30,4,0],[21,7,3]]);
}
function splashDown(s){
 // Floats can drift over a landing after a wave. Try the adjacent pool
 // before committing the move, including on a reloaded checkpoint.
 for(const [dx,dy] of [[0,0],[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,1],[1,-1],[-1,-1]]){
  const x=s.x+dx,y=s.y+dy;
  if(tile(x,y)!=='.'||props.some(p=>!p.used&&Math.hypot(p.x-x,p.y-y)<p.r+.2)||
     enemies.some(e=>e.hp>0&&Math.hypot(e.x-x,e.y-y)<.4))continue;
  const drop={x,y};
  for(const e of enemies)if(e.hp>0&&e!==guru&&Math.hypot(e.x-x,e.y-y)<2.75&&clearLine(drop,e)){
   e.launch=true;e.ring=0;soak(e,12,3);
  }
  Object.assign(player,{x,y,dir:arena?Math.atan2(guru.y-y,guru.x-x):-Math.PI/2,pitch:0});
  return true;
 }
 return false;
}

// Climb the choir stalls to exit the chapel on the garden side. Cutting
// the feed opens the balcony, which drops into the dance floor from above.
function afterParty(){
 room(4,36,16,45);room(5,33,7,36);room(7,39,11,40,'2');room(14,36,16,41,'2');
 room(12,13,16,15);room(4,10,11,14);room(7,12,8,14,'2');
 room(17,13,30,15);room(17,13,17,15,'X');room(16,16,16,16,'2');
 room(22,14,23,14,'2');room(28,13,29,13,'2');
 room(36,33,39,35);room(41,34,45,35);
 room(43,38,45,45);room(35,43,44,45);room(37,43,40,43,'2');
 room(33,34,34,36);room(36,17,37,19,'2');room(43,15,44,16,'2');
 furnish(183,1.34,[[6,37],[13,41],[5,11],[13,13],[19,14],[29,15],[44,35],[35,45]]);
 furnish(184,.93,[[5,44],[8,43],[15,43],[9,12],[26,14],[45,40],[36,44]]);
 for(const [x,y] of [[13,37],[10,11],[21,15],[43,18],[44,44]])prop(17,x,y,.5,.06);
 for(const [x,y,dx,dy] of [[5,42,1,0],[30,20,-1,0],[44,31,-1,0],[34,15,0,1]])
  Object.assign(prop(64,x,y,1.15,.34),{skin:175,trolley:true,dx,dy,durability:2});
 stash(3,38,-1,0,166);stash(8,9,0,-1,37);stash(46,23,1,0,109);
 reinforcements([[6,44,0],[11,42,3],[12,38,2],[5,36,4],[9,29,2],[7,21,1],
  [4,12,0],[10,14,4],[15,14,3],[18,15,0],[25,13,2],[29,14,4],[30,23,0],
  [35,19,3],[41,16,1],[43,24,0],[37,35,4],[44,39,2],[39,44,3],[32,3,2]]);
}

function works(){
 newVenue(43,44);
 room(15,27,27,41);room(10,22,32,34);
 room(3,14,12,31);room(30,14,39,31);
 room(7,12,35,18);room(18,16,24,26);
 room(11,2,31,6);room(19,6,23,13);
 for(let k=0;k<3;k++){room(18,11-k*2,24,11-k*2,'2');lock(21,11-k*2,k)}
 for(const x of [6,34])for(const y of [17,24])room(x,y,x+2,y+3,'2');
 for(const x of [14,26])for(const y of [14,25])room(x,y,x+2,y+2,'2');
 for(const x of [15,26])room(x,4,x+1,5,'2');
 room(15,35,18,35,'2');room(24,35,27,35,'2');
 for(let x=19;x<=23;x++)Object.assign(prop(64,x,35,1.4,.52),{pane:true,durability:2});
 prop(166,21,39,.58,.06);prop(27,4,15,1,.07);prop(28,38,15,1,.07);prop(29,21,19,1,.07);
 prop(25,21,2,1,.06);sign(21,1,'EXIT');sign(4,13,'WEST');sign(38,13,'EAST');
 for(const [x,y] of [[11,29],[31,29],[19,12],[23,12],[13,4],[29,4]])prop(17,x,y,.55,.05);
 pickup(17,38,1);pickup(24,37,3);prop(109,9,15,.76,.06);prop(149,33,15,.76,.06);
 stash(2,22,-1,0,30);stash(40,22,1,0,17);
 guests([[18,32,0],[20,31,1],[21,30,2],[22,31,1],[24,32,0],
 [11,26,2],[4,28,1],[5,21,0],[10,17,2],[17,13,1],[20,23,0],[23,22,2],
 [31,26,0],[38,27,2],[37,20,1],[32,17,0],[25,13,2],[21,4,3]]);
 Object.assign(player,{x:21.5,y:41.3,dir:-Math.PI/2});
}
function pressureAI(e,dt,dx,dy,d){
 const k=e.type;e.age+=dt;
 if(e.wind>0){
  e.wind-=dt;if(e.wind>0)return;
  if(k===1){e.rush=.86;e.vx=-dx/d;e.vy=-dy/d}
  else for(let i=-Number(k===2);i<=Number(k===2);i++)shootCup(e,Math.atan2(-dy,-dx)+.21*i,'water');
  e.wait=k===0?1.6:2.6;return;
 }
 if(d<7&&e.wait<=0){e.wind=k===0?.4:.78;return}
 const v=dt*(k===1?2.25:1.25)/d;
 move(e,-dx*v,-dy*v,.18);
}
function tankBoss(dt){
 const b=guru;
 if(!arena){
  if(player.y>=7||cards!==7||player.x<11||player.x>=32)return;
  arena=true;b.wait=2;stats.intro=clock+2.4;window.sfx.cue(274);window.sfx.track('review');tell('THE PRESSURE KING');saveRun();
 }
 b.age+=dt;b.wait-=dt;
 if(b.wind>0){
  b.wind-=dt;if(b.wind>0)return;
  if(b.pulse){
   const count=12+4*b.phase;
   for(let j=0;j<count;j++)shootCup(b,b.age+j*2*Math.PI/count,'water');
  }else for(let j=-b.phase;j<=b.phase;j++)shootCup(b,b.aim+j*.19,'water');
  b.wait=2.2-b.phase*.32;window.sfx.play('pump',b);return;
 }
 const dx=player.x-b.x,dy=player.y-b.y,d=Math.hypot(dx,dy)||.01;
 if(b.wait<=0&&clearLine(b,player)){
  b.pulse=++b.volley%2===0;b.aim=Math.atan2(dy,dx);b.wind=.85;return;
 }
 const v=dt*(1+b.phase*.24)/d;
 move(b,(dx*(d>3)-dy*Math.sin(clock))*v,(dy*(d>3)+dx*Math.sin(clock))*v,.24);
}
function tankHit(n){
 const b=guru;
 if(!arena||b.hp<=0||clock<b.vent)return;
 const cap=phaseHP*(3-b.phase);
 b.hp=Math.max(cap,b.hp-n);scatter(b.x,b.y,.75,16,aqua);
 if(b.hp>cap)return;
 if(!cap){
  stats.kos++;cups.length=0;finisher(b);$('radio').hidden=true;
  window.sfx.track('works');tell('PRESSURE RELEASED');window.sfx.cue(275);return;
 }
 b.phase++;b.vent=clock+1.35;b.wind=0;b.wait=.5;
 for(const x of [12,30])summon(b.phase-2,x+.5,5.5);
 tell('VENTING / TAKE COVER');
}
// Commit the trigger pull, then launch along the final aim on pressure release.
function geyserStep(dt){
 if(!stats.charge)return;
 stats.charge=Math.max(0,stats.charge-dt);
 if(stats.charge)return;
 flash=.1;kickSpeed+=610;
 balloons.push({geyser:true,x:player.x,y:player.y,dx:Math.cos(player.dir),dy:Math.sin(player.dir),slope:player.pitch,height:.64});
 for(let i=0;i<4;i++)move(player,-cos*.095,-sin*.095,.18);
}
function surge(b){
 splashCrown(b,48,b.gold?"#ffd871":aqua);
 if(b.gold)for(let j=0;j<8;j++)fizz(b.x+1.7*Math.cos(j*.785),b.y+1.7*Math.sin(j*.785));
 if(waterCell(b.x,b.y))stats.swell={x:b.x,y:b.y,at:clock};
 window.sfx.play('burst');bursts.push({...b,life:.8});
 const near=o=>Math.hypot(o.x-b.x,o.y-b.y)<(b.gold?4.4:6.6)&&clearLine(b,o);
 for(const p of cover)if(p.durability&&near(p))crumble(p,6);
 let hits=0;
 for(const e of enemies)if(e.hp>0&&near(e)){
  if(impact(e,b.gold?(principal(e)?14:12):principal(e)?34:18,9))hits++;
  if(e!==guru&&e.hp<=0)e.launch=1;
 }
 for(let i=cups.length-1;i>=0;i--)if(near(cups[i]))cups.splice(i,1);
 if(hits){stats.hits++;hit=.32}
 if(hits>=3)tell('FLASH FLOOD / '+hits+' SOAKED');
 scatter(b.x,b.y,b.height,65,aqua);
}
function geyserFX(b,x,y,s,dot){
 const t=b.life?1-b.life/.8:0;
 if(!b.life){
  dot(x,y,s*.33,b.gold?'#ff7f18':'#008cff');dot(x,y,s*.29,b.gold?'#ffe855':aqua);dot(x,y,s*.21,paper);
  for(let i=0;i<24;i++){
   const a=i*2.4+clock*14;
   dot(x+s*.36*Math.cos(a),y+s*.36*Math.sin(a),s*.047,i%3?(b.gold?'#ffd339':aqua):'#ff57cb');
  }
  return;
 }
 // Project an expanding spray front, testing each droplet against wall depth.
 const rad=6.6*Math.sqrt(t);
 for(let j=0;j<156;j++){
  const a=j*2.4,dx=b.x-player.x+rad*Math.cos(a),dy=b.y-player.y+rad*Math.sin(a);
  const z=dx*cos+dy*sin,px=w/2+(dy*cos-dx*sin)*focal/z;
  if(z<.32||depth[px|0]<z||px<0||px>=w)continue;
  const size=clamp(.09*focal/z*(1-t),1,6);
  box(px,horizon+(eye-feet(b)-.02-(j%12)*.11*(1-t))*focal/z,size,size*2,(b.gold?['#ffc425',paper,'#ff7586']:[aqua,paper,'#228aff'])[j%3]);
 }
 for(let j=0;j<90;j++){
  const a=j*2.4,r=s*(.3+t*(j%8)*.35);
  dot(x+Math.cos(a)*r,y+Math.sin(a)*r*.48-s*(1-t)*.24,Math.max(1,s*.084*(1-t)),(b.gold?[paper,'#ffb324','#ffe77d']:[paper,aqua,'#427cff'])[j%3]);
 }
}

// The north and south counters meet at a raised coffee bag conveyor.
// The ground route stays open if the order goes cold.
function roastery(){
 belts.fill(0);
 room(2,13,7,19);room(4,14,5,16,'2');room(6,12,9,15);
 room(11,23,34,23);lock(14,23,0);lock(30,23,0);
 for(let x=16;x<=28;x++)belts[23*64+x]=6;
 room(12,24,14,25);room(29,24,31,25);
 room(13,25,14,25,'2');room(30,25,31,25,'2');lock(14,24,0);lock(30,24,0);
 room(34,12,42,17);room(33,13,33,17);room(39,18,42,19);
 room(36,14,38,15,'2');room(38,16,38,17,'2');
 room(7,35,10,36,'2');room(29,33,30,35,'2');
 room(13,39,15,40,'2');room(34,39,37,39,'2');
 room(15,8,15,10,'2');room(29,8,29,10,'2');
 furnish(103,.82,[[3,15],[7,15],[13,24],[31,24],[34,13],[41,15],[27,40]]);
 furnish(106,1.35,[[9,12],[2,18],[42,18],[31,38]]);
 furnish(114,1,[[18,8],[26,8],[37,12],[6,18]]);
 // Spray pressure tanks to flood a lane and launch nearby hecklers.
 for(const [x,y] of [[6,21],[28,22],[40,21],[22,8]]){
  Object.assign(prop(108,x,y,1.12,.34),{boiler:true,durability:2});
 }
 stash(3,12,0,-1,37);stash(40,11,0,-1,17);stash(2,23,-1,0,17);
 reinforcements([[6,13,2],[3,17,1],[11,18,3],[13,23,0],[21,23,1],
  [31,23,2],[35,14,0],[41,13,3],[40,17,2],[38,27,0],[8,33,1],[34,36,3],
  [17,39,0],[26,35,2],[13,10,1],[30,10,3]]);
}
function fanHall(){
 // Gallery from Merch to the west arcade, split around the signing tables.
 room(12,26,15,30);room(13,30,15,34);room(13,26,13,28,'2');
 room(2,17,3,28);room(2,27,5,29);
 room(6,35,8,37);room(5,39,5,42,'2');
 room(15,25,15,28,'2');
 room(22,26,26,26);room(23,24,25,25);
 room(20,21,20,23,'2');room(27,22,28,23,'2');
 room(36,31,36,39);
 room(38,43,45,45);room(40,41,41,43,'2');
 room(37,12,45,15);room(39,16,40,17);
 room(38,13,38,14,'2');room(42,14,43,15,'2');
 room(20,5,20,6,'2');room(28,5,28,6,'2');
 furnish(124,1,[[2,19],[2,24],[13,29],[15,32],[23,25],[39,13],[45,14]]);
 furnish(123,1.15,[[5,15],[10,13],[25,24],[40,15],[42,44]]);
 furnish(127,.6,[[39,41],[44,44],[35,29],[43,19]]);
 // Separate wall caches leave the arcade prize exclusive to Star Panic.
 stash(9,43,0,1,17);stash(44,11,0,-1,37);stash(19,45,0,1,17);
 reinforcements([[3,21,1],[3,27,3],[14,30,5],[13,32,2],[9,15,4],[5,13,0],
  [25,26,3],[21,28,4],[26,21,1],[37,36,0],[37,26,2],[37,22,5],
  [39,44,1],[45,43,2],[41,14,5],[44,13,0],[19,11,2],[32,7,1]]);
}
// A print leak, a paper avalanche and an executive escape lane.
function overtime(){
 room(4,24,10,27);room(8,22,9,25);room(6,25,7,26,'2');
 room(11,5,13,8,'2');room(17,5,19,8,'2');
 room(35,2,56,3);room(41,3,44,3,'2');room(49,2,51,2,'2');
 room(34,24,41,27);room(38,24,39,25,'2');
 room(51,24,57,26);room(52,25,53,26,'2');
 room(3,32,26,33);room(9,33,11,33,'2');room(19,32,20,32,'2');
 room(7,54,12,56);room(8,55,9,55,'2');
 room(51,49,53,52,'2');room(38,49,41,51,'2');
 room(42,39,43,40,'2');room(49,39,50,40,'2');
 furnish(152,1.18,[[4,26],[10,26],[35,26],[54,25],[4,33],[25,32],[41,52],[55,51]]);
 furnish(157,.77,[[40,3],[49,3],[40,26],[11,55],[13,33],[23,33]]);
 Object.assign(prop(157,57,5,.74,.07),{memo:'PAYSLIP'});
 Object.assign(prop(153,36,25,1.1,.32),{memo:'COPY'});
 for(const [x,y] of [[5,20],[46,13],[13,45],[53,44]]){
  Object.assign(prop(64,x,y,1.12,.32),{skin:153,printer:true,durability:2});
 }
 stash(8,3,0,-1,17);stash(55,27,0,1,37);stash(44,33,0,-1,17);
 reinforcements([[5,25,0],[8,10,1],[17,21,2],[23,6,1],[37,26,0],[56,25,2],
  [39,2,1],[53,3,0],[7,32,2],[10,55,1],[21,33,0],[24,51,2],[37,50,1],[54,50,2]]);
}
function paperLeak(){
 const memo=props.find(a=>a.memo&&!a.used&&Math.hypot(a.x-player.x,a.y-player.y)<1.6&&clearLine(player,a));
 if(!memo)return;
 if(memo.memo==='PAYSLIP'){
  memo.used=true;stats.pay=true;
  tell('ROXY / HIS BONUS HAS A FUCKING COMMA.');
 }else if(!stats.pay){tell('GET THE PAYSLIP / NE');return}
 else{
  memo.memo=null;credit(2,'ROXY / REPLY ALL, MOTHERFUCKER.');
  for(const e of enemies)if(floorAt(e)===1&&e.hp>0){e.stun=4;e.wind=0}
  scatter(memo.x,memo.y,1,48,paper);
 }
 saveRun();
}
function startParade(a){
 a.used=true;stats.parade=true;player.dir=-Math.PI/2;player.pitch=0;
 tell('ROXY / MY OTHER CAR IS A WATER PISTOL.');
 window.sfx.play('launch');
}
function paradeStep(dt){
 // Keep the player in the collision simulation throughout the garage run.
 for(const e of enemies)if(e.hp>0&&e!==guru&&Math.hypot(e.x-player.x,e.y-player.y)<1.5&&clearLine(player,e)){
  e.pillow=e.shield=0;e.launch=true;soak(e,20,3);
 }
 const y=player.y;
 for(let i=0;i<4;i++){
  move(player,clamp(37.5-player.x,-dt*1.5,dt*1.5),-dt*2,.18);
 }
 stats.jamTime=player.y===y?(stats.jamTime||0)+dt:0;
 if(stats.jamTime>.35){
  stats.parade=false;stats.jamTime=0;props.find(p=>p.task==='RIDE').used=false;
  tell('STALL / REBOARD AT GARAGE');return;
 }
 if(player.y<=19.6){
  stats.parade=false;credit(4,'ROXY / VALET CAN FUCKING KEEP IT.');
  scatter(player.x,player.y,.62,38,'#ff72cc');window.sfx.play('metal');saveRun();
 }
}
function corporate(){
 newVenue(62,62);
 const crew=[];
 for(let f=0;f<4;f++){
  const X=f%2*31,Y=(f>>1)*30;
  const hall=(x,y,u,v,c)=>room(X+x,Y+y,X+u,Y+v,c);
  const put=(id,x,y,h=.9,r=.24)=>prop(id,X+x,Y+y,h,r);
  const mob=(x,y,k)=>crew.push([X+x,Y+y,k]);
  const pane=(x,y)=>Object.assign(put(64,x,y,1.4,.52),{pane:true,durability:2});
  const desk=(x,y)=>Object.assign(put(64,x,y,.88,.4),{skin:154,durability:3});
  const cam=(x,y)=>Object.assign(put(64,x,y,1.1,.32),{skin:160,security:true,durability:4});
  const label=(x,y,t)=>sign(X+x,Y+y,t);
  hall(12,21,18,28);hall(3,4,27,23);
  put(158,15,28,1.48,.44).lift=true;label(15,29,'LIFT');
  put(152,12,26,1.15);put(152,18,26,1.15);
  put(17,17,24,.5,.05);
  if(f===0){
   hall(9,8,10,20,'2');hall(20,8,21,20,'2');
   hall(11,12,19,12,'2');hall(14,12,16,12);
   for(let x=14;x<=16;x++)pane(x,12);
   for(const x of [6,24]){put(152,x,6,1.18);desk(x,16)}
   put(150,15,18,.94,.49);put(151,11,15);put(155,16,17);
   put(27,24,8,1,.07);label(24,3,'BADGE');label(16,11,'FRONT');
   pickup(6,21,1);pickup(14,7,2);put(17,4,10,.52,.07);
   cam(23,13);stash(2,16,-1,0,30);
   for(const p of [[13,19,0],[18,14,1],[7,15,2],[4,8,0],[15,6,2],[23,19,1],[26,11,0]])mob(...p);
  }else if(f===1){
   for(const x of [6,13,20])for(const y of [7,15]){
    hall(x,y,x+4,y,'2');hall(x,y,x,y+4,'2');
    hall(x+2,y,x+3,y);pane(x+2,y);pane(x+3,y);
    desk(x+1,y+2);put(155,x+2,y+3,.72);
    mob(x+4,y+3,(x+y)%3);
   }
   for(const x of [4,26]){put(153,x,21);cam(x,12)}
   put(28,26,5,1,.07);label(26,3,'PAYROLL');
   put(17,12,9,.5,.05);put(84,10,21,.83,.06);
   put(149,4,5,.78,.06);mob(12,20,2);mob(17,12,1);mob(5,6,0);
  }else if(f===2){
   hall(11,4,11,19,'2');hall(19,8,19,23,'2');
   for(const x of [11,19]){hall(x,13,x,14);pane(x,13);pane(x,14)}
   for(const x of [6,15,23])for(const y of [8,17]){
    hall(x,y,x+1,y+3,'2');put(156,x-1,y,1.25);put(157,x+2,y+2,.84);
   }
   for(const [x,y] of [[4,6],[26,21]]){const p=put(64,x,y,1.06,.38);Object.assign(p,{skin:165,durability:5,shred:true})}
   cam(9,16);cam(21,10);label(4,3,'FILES');label(26,24,'FILES');
   put(29,24,5,1,.06);put(17,14,6,.52,.07);put(109,10,20,.92,.07);
   pickup(X+17,Y+15,3);stash(28,42,1,0,17);
   for(const p of [[12,21,0],[4,14,1],[9,7,2],[17,11,2],[22,6,0],[26,15,1],[20,18,2]])mob(...p);
  }else{
   hall(3,17,12,17,'2');hall(18,17,27,17,'2');
   for(let x=13;x<=17;x++)pane(x,17);
   for(const x of [8,22]){hall(x,8,x+1,10,'2');put(152,x,12,1.2);desk(x,15);cam(x,6)}
   for(const x of [12,15,18])desk(x,11);
   put(17,4,12,.5,.05);put(17,26,12,.5,.05);
   put(25,15,4,1,.06);label(15,3,'EXIT');label(10,17,'HR');
   put(101,13,22,.8,.07);put(130,17,22,.8,.07);
   mob(15,7,3);mob(5,9,1);mob(25,9,2);
  }
 }
 guests(crew);Object.assign(player,{x:15.5,y:24.5,dir:-Math.PI/2});
}
function liftAccess(){
 if(level!==9)return false;
 const [x,y]=landing[floorAt(player)];
 return Math.abs(player.x-x-.5)<2&&Math.abs(player.y-y-.5)<2;
}
function board(direction){
 if(!liftAccess()||ride)return;
 const f=floorAt(player),to=f+direction;
 if(to<0||to>3){tell('END OF LINE');return}
 if(arena&&guru.hp>0){tell('HR LOCKDOWN');return}
 if(direction>0&&(!(cards&(1<<f))||f===2&&stats.files!==2)){
  tell(f===1?'LEAK THE PAYSLIP':f===2?'BREAK BOTH SHREDDERS':'DISABLE CCTV');return;
 }
 held=focus=false;keys.clear();window.sfx.jet(false);
 ride={to,from:f,elapsed:0};$('lift').hidden=false;$('lift').classList.remove('open');
 $('liftStop').textContent=stops[f];window.sfx.track('elevator');window.sfx.play('fill');
 if(f===0&&to===1)window.sfx.call(220);
}
function travel(dt){
 window.sfx.tick();ride.elapsed+=dt;
 const {to,from,elapsed:t}=ride;
 if(t>=.4&&t<2.3){
  const pct=(t-.4)/1.9,n=[0,12,28,42];
  $('liftStop').textContent=(to>from?'▲  ':'▼  ')+Math.round(n[from]+(n[to]-n[from])*pct);
 }
 if(t<2.3)return;
 if(!ride.arrived){
  const [cx,cy]=landing[to];
  const spot=[[0,0],[-.6,0],[.6,0],[0,.6],[0,-.6],[-.6,.6],[.6,.6]]
    .find(([dx,dy])=>clearLanding(cx+.5+dx,cy+.5+dy)&&tile(cx+.5+dx/2,cy+.5+dy/2)==='.');
  if(!spot){
    ride=null;$('lift').hidden=true;keys.clear();window.sfx.track('office');
    return tell('LANDING BLOCKED / RETRY');
  }
  const x=cx+spot[0],y=cy+spot[1];ride.arrived=true;
  Object.assign(player,{x:x+.5,y:y+.5,dir:-Math.PI/2,pitch:0});
  cups.length=bursts.length=balloons.length=drops.length=clouds.length=0;
  wash.clear();wetMarks.length=0;dryFloor();drainLine();
  cos=0;sin=-1;stats.turret=null;tanks[7]=1;routeTime=0;bannerTime=0;
  $('liftStop').textContent=stops[to];$('lift').classList.add('open');window.sfx.play('fill');
  window.sfx.track('office');if(to===1)window.sfx.call(222);if(to===2)window.sfx.call(223);
  saveRun();
 }
 if(t>=3){cos=Math.cos(player.dir);sin=Math.sin(player.dir);ride=null;$('lift').hidden=true;keys.clear();held=false}
}
function officeHint(){
 const f=floorAt(player);
 if(arena&&guru.hp>0)return guru.locked?'TEAM BUILDING':'EXIT INTERVIEW';
 if(liftAccess()&&(f===3||cards&(1<<f))&&(f!==2||stats.files===2))return f===3?'X DOWN':f?'E UP / X DOWN':'E UP';
 if(stats.alarm>clock)return 'ALARM / RUN';
 if(stats.slowUntil>clock)return 'CABLE SNAG';
 if(f===3)return guru.hp?'BREACH GLASS':'NORTH EXIT';
 if(f===1&&!(cards&2))return stats.pay?'E COPY / SW':'E PAYSLIP / NE';
 if(f===2&&stats.files!==2)return 'SHRED NW + SE '+(stats.files||0)+'/2';
 return cards&(1<<f)?'SOUTH LIFT / E':'SPRAY CCTV / TAB';
}
function officeTick(dt){
 if(Math.hypot(player.x-11.5,player.y-15.5)<2)window.sfx.call(225);
 if(floorAt(player)===3&&!arena)window.sfx.call(224,229);
 $('radio').hidden=!(stats.hrIntro>clock&&guru.hp>0);
 const floor=floorAt(player);
 if(!stats.called&&clock>.2){stats.called=true;window.sfx.call(219,228)}
 if(stats.jamFloor===floor&&stats.jamUntil>clock)return;
 for(const p of cover)if(p.security&&p.durability&&floorAt(p)===floor){
  const d=Math.hypot(p.x-player.x,p.y-player.y);
  if(d<5&&clearLine(p,player)){
   p.scan=(p.scan||0)+dt;
   if(p.scan>=1.6){
    p.scan=0;stats.alarm=clock+3;annoy(10);window.sfx.play('metal',p);
    for(const e of enemies)if(e.hp>0&&floorAt(e)===floor&&e!==guru){
     e.alert=true;e.goal=cellOf(player);e.until=clock+6;e.hyped=clock+3;
    }
   }
  }else p.scan=0;
 }
}
function officeAI(e,dt,dx,dy,d){
 const k=e.type;
 e.age+=dt;
 if(e.wind>0){
  if((e.wind-=dt)>0)return;
  if(k===1&&d<1.6){damage(12);stats.slowUntil=clock+1.4}
  if(k!==1)shootCup(e,Math.atan2(-dy,-dx),k===0?'paper':'mug');
  if(k===2)for(const o of enemies)if(o!==e&&o.hp>0&&Math.hypot(o.x-e.x,o.y-e.y)<5)o.hyped=clock+3;
  e.wait=[2.15,1.7,2.6][k];return;
 }
 if(e.wait<=0&&d<[7,1.28,6][k]){e.wind=[.55,.54,.83][k];return}
 const f=k===1?1.64:d>3.4?1.26:-.38;
 const side=k===1?0:Math.sin(clock*2.8)*e.side;
 const v=dt*(e.hyped>clock?1.6:1)/d;
 move(e,(-dx*f+dy*side)*v,(-dy*f-dx*side)*v,.17);
}
function humanResources(dt){
 const b=guru;
 if(!arena){
  if(floorAt(player)!==3||player.y>=47)return;
  arena=true;stats.hrIntro=clock+3;window.sfx.track('review');window.sfx.cue(230);b.wait=3;
  tell('MANDATORY REVIEW');saveRun();
 }
 if(b.locked&&!enemies.some(e=>e.team&&e.hp>0)){b.locked=false;tell('KAREN EXPOSED')}
 b.age+=dt;b.wait-=dt;
 if(b.mark){
  b.mark.time-=dt;
  if(b.mark.time<=0){
   const {x,y}=b.mark;
   if(Math.hypot(player.x-x,player.y-y)<1.6&&clearLine(b,player))damage(23);
   scatter(x,y,.1,45,'#ff263d');window.sfx.play('burst');b.mark=null;
  }
 }
 if(b.wind>0){
  b.wind-=dt;if(b.wind>0)return;
  for(let i=-b.phase;i<=b.phase;i++)shootCup(b,b.aim+i*.22,b.phase===1?'paper':'stamp');
  window.sfx.play('pump',b);b.wait=2.5-.34*b.phase;return;
 }
 const dx=player.x-b.x,dy=player.y-b.y,d=Math.hypot(dx,dy)||.01;
 if(b.wait<=0&&clearLine(player,b)){
  b.attack='RED TAPE';b.aim=Math.atan2(dy,dx);b.wind=.76;
  if(b.phase>=2)b.mark={x:player.x,y:player.y,time:1.45};
  return;
 }
 const side=Math.sin(clock*1.55)*1.6;
 move(b,(dx*(d>4)-dy*side)*dt/d,(dy*(d>4)+dx*side)*dt/d,.26);
}
function reviewHit(amount){
 const b=guru;
 if(!arena||b.hp<=0)return;
 if(b.locked){tell('SOAK THE TEAM');return}
 const cap=phaseHP*(3-b.phase);
 b.hp=Math.max(cap,b.hp-amount);scatter(b.x,b.y,.8,10,'#ff4882');
 if(b.hp>cap)return;
 b.wind=0;b.wait=1.5;
 if(cap){
  b.phase++;window.sfx.cue(b.phase===2?231:232);if(b.phase===3)window.sfx.call(226);
  if(b.phase===3){
   b.locked=true;
   for(const [x,y,k] of [[36,44,0],[56,44,0],[43,36,1],[49,36,2]]){
    const member=summon(k,x+.5,y+.5);if(member)member.team=true;
   }
   tell('TEAM BUILDING / SOAK THE TEAM');
  }
 }else{
  b.mark=null;stats.kos++;cups.length=0;finisher(b);window.sfx.track('office');
  window.sfx.cue(233);award('EXIT INTERVIEW');tell('NORTH EXIT');
 }
}


function villa(){
 newVenue(47,46);
 room(14,31,32,42);room(20,42,26,44);
 room(17,34,19,37,'2');room(27,34,29,37,'2');
 room(3,29,11,41);room(11,38,14,39);room(4,17,10,29);
 room(6,32,8,35,'2');room(7,22,8,25,'2');
 room(10,19,16,21);room(16,17,30,28);
 // Suspended mixing desk above a sunken dance floor. Both wings climb to the roof.
 room(20,20,21,24,'2');room(25,20,26,24,'2');
 room(35,17,42,40);room(38,22,40,25,'2');room(37,31,39,35,'2');
 room(30,18,35,20);room(30,26,35,28);room(32,38,35,39);
 room(5,9,10,17);room(36,7,40,17);
 room(5,3,18,10);room(13,5,37,10);room(30,2,40,8);
 room(11,6,13,7,'2');room(31,5,32,7,'2');
 room(17,2,26,6);room(22,1,24,2);room(21,8,26,10,'3');
 room(18,11,28,13);room(17,10,19,11);room(27,10,29,11);
 room(22,2,24,2,'X');
 stash(2,37,-1,0,30);stash(43,28,1,0,17);
 prop(25,23,1,.94,.06);
 Object.assign(prop(134,23,39,.65,.46),{aircast:true,bob:.36,leg:1,parcel:true,durability:36});
 if(!(inventory&256))prop(149,14,21,.9,.06);
 pickup(15,38,1);pickup(10,30,2);pickup(39,37,3);
 if(!(inventory&16))prop(84,24,33,.87,.07);
 if(!(inventory&64))prop(109,35,22,.9,.08);
 if(!(inventory&128))prop(130,20,27,.78,.08);
 for(const [x,y] of [[16,40],[30,40],[15,32],[31,32],[13,10],[33,10],[35,37]])prop(138,x,y,1.25,.29);
 for(const [x,y] of [[17,33],[28,39],[4,34],[37,30],[31,10]])prop(142,x,y,.75,.29);
 for(const [x,y] of [[21,36],[25,37],[21,40]])prop(143,x,y,.58,.19);
 for(const [x,y] of [[4,27],[10,37],[16,18],[22,24],[28,19],[30,27],[37,37],[40,28],[20,7],[26,7]])prop(135,x,y,1.17,.18);
 for(const [x,y] of [[18,19],[28,21],[40,36],[7,30],[18,11],[28,11]])prop(136,x,y,1.1,.21);
 for(const [x,y] of [[17,23],[24,19],[41,26]])prop(144,x,y,.95);
 for(const [x,y] of [[4,40],[9,19],[16,27],[27,26],[41,38],[35,19],[14,6],[33,6]])prop(17,x,y,.5,.05);
 for(const [i,[x,y]] of [[5,19],[29,19],[41,19]].entries())
  Object.assign(prop(146,x,y,1.1,.33),{relay:8,bit:1<<i});
 landmark(145,23,5,'ERASE',1.25);
 sign(23,0,'EXIT');
 guests([[23,37,1],[26,33,0],[15,35,3],[9,39,2],[5,36,0],[10,32,1],[5,27,3],[9,21,0],
 [18,22,1],[23,25,2],[24,22,0],[28,23,3],[27,18,1],[36,27,0],[40,29,2],[41,35,1],[36,39,3],[36,21,3],[41,20,0],
 [19,9,0],[26,5,2],[27,8,1],[14,8,3],[31,9,0],
 [7,11,2],[9,5,0],[6,6,1],[17,6,0],[24,12,3],[34,6,2],[39,9,1],[37,14,0],
 [13,21,3],[31,19,0],[23,19,2],[5,31,2],[32,39,0],[40,33,2]]);
 Object.assign(player,{x:23.5,y:43.5,dir:-Math.PI/2});
}
// A single unbroken circuit. The drone flies above pickups and cannot pin actors.
const broadcastLoop=[[23,39],[5,39],[5,20],[17,20],[17,18],[36,18],[36,38],[23,38]];
function broadcastStep(dt){
 if(stats.tape)return;
 const a=props.find(p=>p.aircast);
 if(!a.durability){
  if(Math.hypot(a.x-player.x,a.y-player.y)<1.25&&clearLine(player,a)){
   stats.tape=true;a.used=true;tell('TAPE / ROOF VIA WINGS');window.sfx.play('fill');saveRun();
  }
  return;
 }
 const [x,y]=broadcastLoop[a.leg],dx=x+.5-a.x,dy=y+.5-a.y,d=Math.hypot(dx,dy);
 const travel=Math.min(d,dt*(clock<stats.jammed?0:4.3-.86*(stats.offline||0)));
 if(d){a.x+=dx*travel/d;a.y+=dy*travel/d}
 if(travel===d)a.leg=(a.leg+1)%broadcastLoop.length;
 a.bob=.42+.065*Math.sin(clock*6);
}
function eraseTape(){
 if(nearEnd()?.mark!=='ERASE')return;
 if(!stats.tape)return tell('BRING THE TAPE');
 if(stats.erased)return;
 stats.erased=true;room(22,2,24,2);tell('STREAM DELETED / NORTH');window.sfx.call(197);saveRun();
}
function poolTile(x,y){return level===8&&x>=20&&x<27&&y>=35&&y<42}
function spawnFan(e,type){
 const site=[[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,-1]].find(([dx,dy])=>{
  const a={x:e.x+dx,y:e.y+dy};
  return tile(a.x,a.y)==='.'&&!solid[cellOf(a)]&&Math.hypot(player.x-a.x,player.y-a.y)>1&&!enemies.some(o=>o.hp>0&&Math.hypot(o.x-a.x,o.y-a.y)<.45);
 });
 if(!site)return;
 const o=summon(type,e.x+site[0],e.y+site[1]);if(!o)return;
 o.hp=type===4?3:6;o.spoken=type===4;
 if(type===4)o.drone=true;
}
function villaAI(e,dt,dx,dy,d){
 const k=e.type,angle=Math.atan2(-dy,-dx);
 e.age+=dt;
 if(e.wind>0){
  if((e.wind-=dt)>0)return;
  if(k===0&&d<1.45)damage(15);
  if(k===1){
    if(!e.called){spawnFan(e,0);e.called=true;tell('LIVE / BACKUP CALLED')}
    else shootCup(e,angle,'heart');
  }
  if(k===2){
    for(const o of enemies)if(o!==e&&o.hp>0&&Math.hypot(o.x-e.x,o.y-e.y)<6&&clearLine(e,o))o.hyped=clock+4;
    shootCup(e,angle,'wave');window.sfx.play('pump',e);
  }
  if(k===3&&!e.sent){spawnFan(e,4);e.sent=true}
  if(k===3||k===4)shootCup(e,angle,'coin');
  e.wait=[1.8,2.4,3.3,2.6,1.55][k];return;
 }
 if(e.wait<=0&&d<[1.15,7,6,8,8][k]){
  if(k===1&&!e.called){window.sfx.call(196);e.wind=2.35}
  else e.wind=[.55,.65,.91,.7,.38][k];
  return;
 }
 const speed=(e.hyped>clock?1.65:1)*dt;
 if(k===0){
  const ally=enemies.find(o=>o.hp>0&&o.type>0&&!o.drone&&!frozen(o)&&Math.hypot(o.x-e.x,o.y-e.y)<4&&clearLine(e,o));
  if(ally&&d>1.45){
   const a=Math.atan2(player.y-ally.y,player.x-ally.x);
   const x=ally.x+Math.cos(a)*.78-e.x,y=ally.y+Math.sin(a)*.78-e.y;
   const f=Math.min(1,speed*2.8/Math.max(.01,Math.hypot(x,y)));
   move(e,x*f,y*f,.17);return;
  }
 }
 const side=k===4?2.1*Math.sin(clock*3):k===0?0:Math.sin(e.age*2)*.77;
 const f=k===0?1.7:d>4?1.5:d<2.5?-.7:0;
 move(e,(-dx*f+dy*side)*speed/d,(-dy*f-dx*side)*speed/d,.17);
}
function frozen(e){return e.ice>clock&&e.hp>0}
function frost(x,y){
 const ice=stats.ice??=[];
 if(!ice.some(p=>Math.hypot(x-p.x,y-p.y)<.78)){
  if(ice.length>=18)ice.shift();
  ice.push({x,y,end:clock+6});
 }
}
function shatter(e){
 e.ice=0;e.vx=e.vy=0;stats.shattered=(stats.shattered||0)+1;if(stats.shattered===3)award('ICE QUEEN');
 scatter(e.x,e.y,.68,45,'#b9ffff');window.sfx.play('shatter',e);soak(e,999,8);
 for(const o of enemies)if(o!==e&&o.hp>0&&Math.hypot(o.x-e.x,o.y-e.y)<1.9&&clearLine(e,o)){
  if(frozen(o))shatter(o);else soak(o,3,7);
 }
}
function iceStep(e,dt){
 if(!e.slide)return;

 e.slide-=dt;
 for(let j=0;j<4;j++){
  const x=e.x,y=e.y;
  move(e,e.vx*dt*.25,e.vy*dt*.25,.22);
  if(enemies.some(o=>o!==e&&o.hp>0&&Math.hypot(o.x-e.x,o.y-e.y)<.52)||Math.hypot(e.x-x,e.y-y)<.0001){shatter(e);e.slide=0;return}
 }
 if(e.slide<=0){e.slide=0;shatter(e)}
}

function convention(){
 newVenue(49,48);
 room(14,32,34,44);room(21,44,27,45);
 room(18,36,19,39,'2');room(29,36,30,39,'2');
 room(3,29,11,42);room(11,36,14,37);
 room(5,32,8,34,'2');room(7,38,9,39,'2');
 room(4,18,12,29);room(7,21,9,25,'2');
 room(12,23,20,24);room(17,19,31,32);room(22,24,26,28,'2');
 for(let y=23;y<=24;y++)lock(14,y,0);
 room(17,31,31,31,'2');lock(21,31,0);lock(27,31,0);

 room(34,37,38,37);room(37,30,45,42);lock(35,37,1);
 room(40,34,42,38,'2');room(35,17,45,30);
 room(38,21,42,23,'2');room(31,27,35,27);lock(33,27,1);
 room(31,18,35,19);lock(33,19,1);lock(33,18,1);
 room(23,13,25,19);for(let x=23;x<=25;x++)lock(x,16,2);
 room(13,2,35,13);room(16,4,17,5,'2');room(31,4,32,5,'2');
 room(23,1,25,2);
 // The VIP lounge opens from the arcade. A second stash hides behind the garage.
 room(5,12,11,16);stash(8,17,0,-1,30);stash(46,32,1,0,17);
 for(const [id,x,y] of [[27,5,19],[28,30,21],[29,44,19],[25,24,2]])prop(id,x,y,.93,.07);
 prop(133,25,2,1.15,.15);
 if(!(inventory&128))prop(130,24,34,.86,.07);
 pickup(12,37,1);pickup(7,27,2);pickup(31,28,3);
 if(!(inventory&32))prop(101,20,30,.8,.07);
 if(!(inventory&64))prop(109,39,31,.8,.07);
 for(const x of [16,21,27,32])prop(118,x,41,.85,.32);
 for(const x of [21,27])for(const y of [36,38,40])prop(119,x,y,.72,.24);
 for(const y of [31,35,41]){prop(125,4,y,1.1);prop(124,10,y,1.08)}
 for(const x of [5,8,11])prop(122,x,18,1.28,.31);
 for(const y of [20,23,26,29])prop(123,18,y,1.04);
 for(const y of [32,36,40])prop(126,44,y,1.05,.43);
 for(const x of [38,40,43])prop(127,x,30,.6);
 for(const x of [15,33])prop(120,x,8,1.22,.25);
 for(const [x,y] of [[14,33],[10,28],[21,21],[39,39],[44,26],[14,11],[34,11],[6,14]])prop(17,x,y,.5,.06);
 for(const [x,y,t] of [[13,35,'MERCH'],[13,38,'MERCH'],[6,17,'PLAY'],[10,17,'PLAY'],[22,17,'STAGE'],[26,17,'STAGE'],[36,36,'PARK'],[34,26,'PARK'],[24,0,'MIA']])sign(x,y,t);
 guests([[23,38,0],[30,42,2],[16,35,1],[5,37,4],[9,31,3],[6,28,1],[11,22,0],[5,22,2],
 [19,28,5],[23,22,3],[28,26,2],[29,30,0],[29,20,1],[38,33,4],[43,39,0],[39,27,5],[43,25,2],[36,20,3],[40,18,1],[24,7,6]]);
 Object.assign(player,{x:24.5,y:44.5,dir:-Math.PI/2});
}
// Try the requested point, then neighbouring clear floor on the same side
// of walls. Never reuse the previous enemy if a reinforcement cannot fit.
function spawnSite(x,y){
 const clear=(u,v)=>tile(u-.18,v-.18)==='.'&&tile(u+.18,v-.18)==='.'&&
  tile(u-.18,v+.18)==='.'&&tile(u+.18,v+.18)==='.'&&
  Math.hypot(u-player.x,v-player.y)>.55&&
  !props.some(p=>!p.used&&!p.sent&&!p.spirit&&!p.parcel&&!p.luggage&&(p.id<66||p.id>67)&&
   (u-p.x)**2+(v-p.y)**2<(p.r+.18)**2)&&
  !enemies.some(e=>e.hp>0&&(u-e.x)**2+(v-e.y)**2<.4**2);
 if(clear(x,y))return {x,y};
 const origin={x,y};
 for(const [dx,dy] of [[0,0],[1,0],[-1,0],[0,1],[0,-1],[-1,-1],[1,1],[-1,1],[1,-1]]){
  const site={x:Math.floor(x)+.5+dx,y:Math.floor(y)+.5+dy};
  if(clear(site.x,site.y)&&Math.abs(feet(site)-feet(origin))<=.255&&clearLine(origin,site))return site;
 }
 return null;
}
function summon(type,x,y){
 const site=spawnSite(x,y);if(!site)return null;
 const enemy={type,...site,side:1,hp:[6,7,5,6,4,7][type],wait:1,age:0,stun:0,foam:0,wind:0,rush:0,crash:0,dead:0,alert:true,goal:cellOf(player),until:clock+12,guest:true};
 enemies.push(enemy);return enemy;
}
function expoAI(e,dt,dx,dy,d){
 const k=e.type;
 e.age+=dt;
 if(e.wind>0){
  if((e.wind-=dt)>0)return;
  const a=Math.atan2(-dy,-dx);
  if(k===0){e.rush=.82;e.vx=Math.cos(e.aim);e.vy=Math.sin(e.aim)}
  if(k===1&&d<1.3)damage(14);
  if(k===2){
   if(dx*cos+dy*sin>.45*d){blind=.4;annoy(12);damage(5)}
   window.sfx.play('fill');e.side*=-1;e.dash=clock+1;
  }
  if(k===3){
   if((e.calls||0)<2){
    e.calls=(e.calls||0)+1;const space=[[1,0],[-1,0],[0,1],[0,-1]].find(([x,y])=>tile(e.x+x,e.y+y)==='.'&&!solid[cellOf({x:e.x+x,y:e.y+y})]);
    if(!space)return;
    summon(0,e.x+space[0],e.y+space[1]);tell('LORE / +1 FAN');
   }else shootCup(e,a,'can');
  }
  if(k===4)shootCup(e,a,'can');
  if(k===5){e.shield=clock+2;stats.mute=clock+2.2;tell('SWAP LOCK / 2S');window.sfx.play('metal')}
  e.wait=[2,1.5,3,5,2,5][k];return;
 }
 if(e.wait<=0&&d<[5,1,6,7,5,6][k]){
  e.wind=[.67,.45,.8,1.7,.38,.62][k];e.aim=readStrafe(e);return;
 }
 const f=k===4?2.65:k===0||k===1?1.38:d>3?1.12:-.34;
 const side=k===4?Math.sin(clock*7)*2:k===2?e.side*(clock<e.dash?3:1.2):0;
 move(e,(-dx*f+dy*side)*dt/d,(-dy*f-dx*side)*dt/d,.17);
}
// A closing shutter must wait for the whole footprint, even when the
// character's centre has already left its tile. Queue survives checkpoints.
function closeWhenClear(x,y,wall){
 const crosses=a=>{
  const extent=(a===player ? stats.driving : a===guru) ? .84 : .74;
  return Math.abs(a.x-x-.5)<extent&&Math.abs(a.y-y-.5)<extent;
 };
 if(!crosses(player)&&!enemies.some(e=>e.hp>0&&!e.used&&crosses(e))){
  map[y][x]=wall;return true;
 }
 return false;
}
function sealArena(x,y,wall){
 if(!closeWhenClear(x,y,wall))(stats.shutters??=[]).push([x,y,wall]);
}
function settleShutters(){
 const q=stats.shutters;
 if(!q?.length)return;
 if(!arena||!guru||guru.hp<=0){q.length=0;return}
 for(let i=q.length-1;i>=0;i--)if(closeWhenClear(...q[i]))q.splice(i,1);
}
function admin(dt){
 const e=guru;
 if(!arena){
  if(cards!==7||player.y>=13.6||player.x<13||player.x>=36)return;
  arena=true;stats.bossPortrait=clock+2.8;for(let x=23;x<=25;x++)sealArena(x,14,'3');
  window.sfx.track('studio');window.sfx.cue(171);e.wait=2.7;saveRun();
 }
 e.age+=dt;e.wait-=dt;
 if(e.locked){
  if(!enemies.some(o=>o.node&&o.hp>0)){e.locked=false;tell('FIREWALL DOWN')}
 }
 const dx=player.x-e.x,dy=player.y-e.y,d=Math.hypot(dx,dy)||.01;
 if(e.wind>0){
  if((e.wind-=dt)>0)return;
  for(let j=-e.phase-1;j<=e.phase+1;j++)shootCup(e,e.aim+j*.22,'ban');
  window.sfx.play('launch',e);e.wait=2.6-.28*e.phase;return;
 }
 if(e.wait<=0&&clearLine(e,player)){e.wind=.92;e.aim=Math.atan2(dy,dx);e.attack='BAN WAVE';return}
 const s=1.8*Math.sin(e.age*1.3);
 move(e,(dx*(d>6)-dy*s)*dt/d,(dy*(d>6)+dx*s)*dt/d,.34);
}
function adminHit(amount){
 const e=guru;
 if(!arena||e.hp<=0)return;
 if(e.locked){if(bannerTime<=0)tell('SPRAY RED NODES');return}
 const cap=phaseHP*(3-e.phase);
 e.hp=Math.max(cap,e.hp-amount);scatter(e.x,e.y,.9,9,'#ff62ee');
 if(e.hp>cap)return;
 e.wind=0;e.wait=2;
 if(!cap){
   for(const o of enemies)if(o.guest&&o.hp>0){o.shield=0;o.pillow=0;soak(o,100,1)};
   cups.length=0;stats.kos++;finisher(e);award('UNBANNED');
   window.sfx.track('expo');window.sfx.cue(174);tell('REACH MIA / NORTH');return;
 }
 e.phase++;window.sfx.cue(170+e.phase);
 if(e.phase===2){
  e.locked=true;
  for(const x of [18.5,30.5]){const node=summon(5,x,5.5);if(node)Object.assign(node,{node:true,hp:9,spoken:true})}
  tell('FIREWALL / RED NODES');
 }else{
  [[15,10],[18,3],[21,8],[27,8],[30,3],[33,10]].forEach(([x,y],k)=>summon(k,x+.5,y+.5));
  tell('ADMIN PRIVILEGES');
 }
}

function sprinkler(){
 const x=player.x+cos*.64,y=player.y+sin*.64;
 if(tile(x,y)!=='.'||!clearLine(player,{x,y})){tell('AIM AT OPEN FLOOR');cooldown=.25;return}
 stats.shots++;stats.turret={x,y,id:131,h:.56,r:0,angle:player.dir,until:clock+11,next:0};
 player.ammo=0;cooldown=.6;window.sfx.play('fill');tell('HOLY SPRINKLER / 11S');
 const n=[6,5,4,3,2,1,0].find(i=>inventory&(1<<i));select(n,true);
}
function waterGarden(dt){
 const t=stats.turret;
 if(!t)return;
 if(t.until<clock){stats.turret=null;tanks[7]=1;if(slot===7)player.ammo=1;tell('SPRINKLER READY');return}
 t.angle+=dt*4;
 if(clock<t.next)return;
 t.next=clock+.095;
 for(const e of enemies){
  const dx=e.x-t.x,dy=e.y-t.y,d=Math.hypot(dx,dy);
  if(e.hp<=0||d>6||Math.abs(dx*Math.sin(t.angle)-dy*Math.cos(t.angle))>.47+d*.18||!clearLine(t,e))continue;
  if(impact(e,2,7)&&!t.connected){t.connected=true;stats.hits++}
 }
 for(const sign of [-1,1])for(let i=1;i<=12;i++){
  const d=sign*i*.46,x=t.x+Math.cos(t.angle)*d,y=t.y+Math.sin(t.angle)*d;
  if(tile(x,y)!=='.')break;
  scatter(x,y,.36,1,'#66ffff');
 }
}
function arcade(){
 if(level!==7||secrets[0].open||!playing)return;
 if(!props.some(p=>p.id===122&&Math.hypot(p.x-player.x,p.y-player.y)<1.85))return;
 stop();$('menu').hidden=true;$('cab').hidden=false;
 let points=0,step=0;
 const board=$('board');board.replaceChildren();
 const pads=Array.from({length:12},()=>{
  const b=document.createElement('button');board.append(b);return b;
 });
 function light(){
  const index=(step*7+Math.floor(step/3)*2)%12;
  for(const [i,b] of pads.entries()){
   b.textContent=i===index?'★':'·';b.className=i===index?'lit':'';
   b.onclick=()=>{if(i===index){points++;window.sfx.play('fill')}else points=Math.max(0,points-1);step++;next()};
  }
 }
 function next(){
  $('points').textContent=points+' / 6   •   '+(10-step)+' TURNS';
  if(points>=6){
   board.replaceChildren();secrets[0].open=true;credit(1,'ARCADE LINK');
   props.find(p=>p.id===122&&p.x===8.5).used=true;window.sfx.quip(127);
   map[17][8]='.';refreshCover();award('HIGH SCORE');
   $('points').textContent='VIP OPEN / BEHIND CENTRE CABINET';saveRun();return;
  }
  if(step>=10){points=step=0;$('points').textContent='TRY AGAIN / 10 TURNS'}
  light();
 }
 next();
}
$('leaveCab').onclick=e=>{$('cab').hidden=true;player.pitch=0;begin(e)};
function grind(){
 newVenue(45,44);
 room(4,32,40,41);room(16,22,28,33);room(19,25,20,28,'2');room(24,25,25,28,'2');
 room(3,19,12,29);room(6,22,9,25,'2');room(12,27,16,28);
 room(6,29,7,32);room(6,30,7,30,'2');lock(6,30,0);
 room(9,15,18,19);room(18,16,18,22);lock(18,20,0);
 room(26,16,37,19);room(26,19,26,22);lock(26,20,0);
 room(32,19,40,28);room(35,21,37,25,'2');room(28,26,32,26);lock(30,26,0);
 room(39,28,39,32);lock(39,30,1);
 room(20,15,24,19);room(18,17,20,17);lock(19,17,1);
 room(24,17,26,17);lock(25,17,1);
 room(22,12,22,15);lock(22,14,2);
 room(12,2,32,12);room(15,4,16,5,'2');room(28,4,29,5,'2');
 room(21,1,23,2);
 for(const [id,x,y] of [[27,4,20],[28,38,20],[29,22,16],[25,22,1]])prop(id,x,y,.94,.06);
 stash(2,27,-1,0,30);stash(41,24,1,0,17);
 if(!(inventory&64))prop(109,10,17,1,.08);
 if(!(inventory&32))prop(101,23,32,.86,.07);
 pickup(17,24,1);pickup(33,27,3);
 for(const [x,y] of [[8,38],[35,38],[28,37],[15,34],[39,34],[4,32]])prop(104,x,y,1.25,.34);
 for(const [x,y] of [[9,34],[33,35],[18,40],[26,40],[12,10],[32,10]])prop(106,x,y,1.14);
 for(const [x,y] of [[4,24],[11,20],[10,16],[15,18]])prop(108,x,y,1.22,.33);
 for(const [x,y] of [[5,28],[7,20],[33,21],[37,27],[17,30]])prop(103,x,y,.62);
 for(const x of [19,25])prop(102,x,24,.78);
 for(const x of [13,31])prop(112,x,3,1.18);
 for(const [x,y] of [[17,35],[11,28],[28,19],[40,27],[13,7],[31,7]])prop(17,x,y,.5,.05);
 for(const [x,y,l] of [[15,26,'ROAST'],[15,29,'ROAST'],[29,25,'DRIVE'],[11,14,'HYDRO'],[21,14,'LIVE'],[23,14,'LIVE'],[22,0,'COFFEE']])sign(x,y,l);
 guests([[21,34,0],[30,36,1],[14,37,3],[23,27,2],[17,26,0],[10,27,3],[5,26,1],[10,21,2],[4,22,0],[14,16,3],[27,23,1],[33,26,2],[39,25,3],[33,20,0],[29,18,2],[36,17,1],[22,6,4]]);
 Object.assign(player,{x:22.5,y:40.5,dir:-Math.PI/2});
}
let difficulty=1,slow=0,finish='',finishTime=0;
function award(key){
 try{
  const id='drenched.badge.'+key;
  if(!vault.getItem(id)){vault.setItem(id,'1');tell(key)}
 }catch{}
}
function finisher(e){
 e.launch=1;
 if(slow>0||finishTime>.3)return;
 slow=.37;finishTime=1.15;
 finish=slot===6?'PRESSURE DROP':chain>=2?'RINSE CYCLE':'SPIN DRY';
 stats.finishes=(stats.finishes||0)+1;
 scatter(e.x,e.y,.85,48,'#fff48a');window.sfx.play('burst',e);award('SPIN DRY');
}
// A fan is one attack. Share a contact token only among this emitter’s
// simultaneous projectiles. It belongs to the transient projectiles, not saves.
const bossFans=new WeakMap();
function fanFor(e){
 if(e!==guru&&!((level===21||level===22)&&!e.extra&&enemies[e.type]===e))return;
 let fan=bossFans.get(e);
 if(!fan||fan.at!==clock){fan={at:clock,spent:false};bossFans.set(e,fan)}
 return fan;
}
function shootCup(e,a,kind){
 if(Math.hypot(e.x-player.x,e.y-player.y)<14)window.sfx.play('spray',e);
 cups.push({fan:fanFor(e),x:e.x,y:e.y,vx:Math.cos(a),vy:Math.sin(a),height:.7,age:0,soda:true,kind});
}
function cafeAI(e,dt,dx,dy,d){
 e.age+=dt;
 const a=Math.atan2(-dy,-dx),k=e.type;
 if(e.wind>0){
  if((e.wind-=dt)>0)return;
  if(k===0){annoy(22);if(d<2.8)damage(7)}
  if(k===1){
   for(const s of [-1,1]){
    const site=spawnSite(e.x+s,e.y);
    if(site)enemies.push({...e,...site,special:undefined,hp:1,echo:true,expiry:clock+4,spoken:true,wind:0,wait:1});
   }
   shootCup(e,a,'coin');
  }
  if(k===2)for(const s of [-.14,0,.14])shootCup(e,a+s,'coffee');
  if(k===3){e.rush=.55;e.vx=-dx/d;e.vy=-dy/d}
  e.wait=k===1?5:2.25;return;
 }
 if(e.echo){move(e,-dx/d*dt,-dy/d*dt,.13);return}
 if(e.wait<=0&&d<[4,6,8,4][k]){e.wind=.75;return}
 const strafe=k===3?Math.sin(clock*5)*1.8:0;
 const f=d>(k===2?4:1)?1.4:0;
 move(e,(-dx*f+dy*strafe)*dt/d,(-dy*f-dx*strafe)*dt/d,.17);
}
function broadcast(dt){
 const e=guru;
 if(!arena){
  if(cards!==7||player.y>12.55||player.x<12||player.x>=33)return;
  arena=true;sealArena(22,13,'3');e.wait=.85;e.locked=true;window.sfx.track('studio');window.sfx.cue(146);
  tell('ON AIR / PODCAST KING');saveRun();
 }
 e.age+=dt;e.wait-=dt;e.stun-=dt;
 const dx=player.x-e.x,dy=player.y-e.y,d=Math.hypot(dx,dy)||.001;
 if(e.rush>0){
  e.rush-=dt;
  for(let i=0;i<5;i++){
   const x=e.x,y=e.y;
   for(const p of cover)if(p.durability&&Math.hypot(e.x-p.x,e.y-p.y)<1.1)crumble(p,3);
   for(const o of enemies)if(o!==e&&o.hp>0&&Math.hypot(e.x-o.x,e.y-o.y)<.94)soak(o,12,3);
   move(e,e.vx*dt*1.85,e.vy*dt*1.85,.38);
   if(Math.hypot(player.x-e.x,player.y-e.y)<.9){damage(24);e.rush=0;break}
   if(x===e.x&&y===e.y){e.rush=0;break}
  }
  if(e.rush<=0){e.locked=false;e.stun=1.3;e.wait=1.55;window.sfx.play('metal',e);tell('DEAD AIR / SPRAY')}
  return;
 }
 if(e.stun>0)return;
 if(e.wind>0){
  if((e.wind-=dt)>0)return;
  if(e.attack==='SPIN'){e.rush=1;window.sfx.play('launch',e)}
  else{
   e.locked=false;const n=e.phase+1;
   for(let i=-n;i<=n;i++)shootCup(e,e.angle+i*.21,'wave');
   window.sfx.play('pump');
  }
  e.wait=2.15-.33*e.phase;return;
 }
 if(e.wait<=0&&(e.locked||clearLine(e,player))){
  e.angle=Math.atan2(dy,dx);e.vx=dx/d;e.vy=dy/d;
  e.attack=e.phase===3&&e.volley++%2===0?'SPIN':'WAVES';
  e.wind=e.attack==='SPIN'?1:.68;return;
 }
 const s=Math.sin(e.age*1.8)*1.4;
 move(e,(dx*(d>5)-dy*s)*dt/d,(dy*(d>5)+dx*s)*dt/d,.38);
}
function hitKing(amount){
 const e=guru;
 if(!arena||e.hp<=0)return;
 if(e.locked){
  if(bannerTime<=0)tell(e.phase===3?'DODGE THE DESK':'DODGE THE WAVES');
  scatter(e.x,e.y,.8,4,'#fd50b1');return;
 }
 const threshold=(3-e.phase)*phaseHP;
 e.hp=Math.max(threshold,e.hp-amount*(e.stun>0?2:1));
 scatter(e.x,e.y,1,12,'#ffe437');
 if(e.hp>threshold)return;
 e.rush=e.wind=0;e.wait=1.9;
 if(!threshold){
  stats.kos++;cups.length=0;finisher(e);award('OFF AIR');
  for(const o of enemies)if(o!==e&&o.hp>0&&o.follower)soak(o,99,1);
  window.sfx.cue(149);window.sfx.track('grind');tell('COFFEE / NORTH EXIT');return;
 }
 e.phase++;e.locked=true;e.wait=.65;window.sfx.cue(145+e.phase);
 if(e.phase===2){
  for(const [x,y,type] of [[13.5,9.5,3],[30.5,9.5,1],[23.5,3.5,2]]){
   enemies.push({x,y,type,follower:true,hp:5,age:0,wait:1,wind:0,stun:0,rush:0,foam:0,crash:0,dead:0,side:1,alert:true,goal:cellOf(player),until:clock+8});
  }
  tell('FOLLOWERS INCOMING');
 }else tell('SPIN / SIDESTEP');
}
function ironWorks(){
 // Raised spectator rail on the west and a switchback over the boxing ring.
 room(1,13,3,22);room(1,17,2,19,'2');room(2,22,3,24);
 room(9,19,13,21);room(12,20,14,21);room(10,19,10,19,'2');
 room(24,13,26,15);room(27,13,30,13);
 lock(24,13,1);
 room(24,12,24,12);lock(26,13,1);
 room(18,18,22,18);room(21,19,22,19);
 room(11,25,12,26);lock(29,23,0);lock(29,24,0);
 furnish(90,1.26,[[1,14],[2,16],[1,21],[10,20]]);
 furnish(89,1.2,[[18,18],[22,19],[27,24]]);
 furnish(87,.84,[[25,14],[33,20],[35,24]]);
 stash(19,2,0,-1,17);stash(33,24,0,1,17);
 reinforcements([[2,15,1],[3,18,2],[12,20,0],[10,26,1],[20,18,2],[27,13,1],
  [30,24,0],[36,16,2],[37,28,0],[24,10,1],[12,6,0],[5,5,2]]);
}
function gym(){
 newVenue(41,37);
 room(12,23,28,32);room(16,32,24,34);room(14,15,26,23);
 room(18,18,22,20,'2');room(14,26,15,28,'2');room(25,26,26,28,'2');
 room(3,22,10,32);room(10,29,12,30);room(4,13,9,22);
 room(5,24,7,26,'2');room(6,16,7,19,'2');
 room(9,17,14,17);lock(11,17,0);
 room(30,21,37,32);room(28,29,30,29);lock(29,29,0);
 room(32,24,33,27,'2');room(31,13,36,21);room(33,15,34,17,'2');
 room(26,16,31,16);lock(28,16,1);
 room(20,10,20,15);lock(20,13,1);
 room(11,3,29,11);room(13,5,14,8,'2');room(24,6,26,7,'2');
 room(4,4,11,8);room(3,7,8,10);
 room(29,5,36,5);lock(31,5,2);room(33,2,38,10);room(34,10,35,11);
 for(const [id,x,y] of [[27,5,14],[28,35,14],[29,4,9],[25,35,11]])prop(id,x,y,1,.07);
 stash(2,28,-1,0,17);stash(38,23,1,0,30);
 // The western secret needs an intact outer wall at x=0.
 pickup(9,27,1);pickup(35,29,2);pickup(16,6,3);
 if(!(inventory&16))prop(84,32,19,.88,.08);
 if(!(inventory&32))prop(101,20,24,.95,.08);
 for(const x of [17,23])for(const y of [25,28])prop(85,x,y,.92,.32);
 for(const x of [3,9])for(const y of [22,25,31])prop(90,x,y,1.2,.29);
 for(const y of [14,17,20])prop(91,4,y,.58);
 for(const y of [22,26,30])prop(86,37,y,.86,.33);
 for(const x of [31,34])prop(87,x,31,.83,.36);
 for(const x of [15,25]){prop(89,x,19,1.19,.26);prop(98,x,22,1,.2)}
 for(const x of [6,15,22,28])prop(94,x,4,.89);
 prop(97,24,32,1.26,.39);prop(95,21,17,.9);
 prop(93,12,31,1);prop(93,34,21,1);prop(93,16,10,1);
 for(const [x,y] of [[10,23],[14,31],[36,28],[25,9],[38,4]])prop(17,x,y,.53,.06);
 for(const [x,y] of [[7,29],[31,23],[19,11],[37,9]])prop(99,x,y,.52,.23);
 for(const [x,y,t] of [[11,28,'LOCKERS'],[11,31,'LOCKERS'],[29,28,'LIFT'],[19,14,'STEAM'],[21,14,'STEAM'],[30,4,'CAFE'],[20,20,'SOAK'],[35,12,'EXIT']])sign(x,y,t);
 guests([[19,29,0],[24,25,1],[13,25,2],[7,30,0],[8,23,1],[5,21,2],[8,15,0],
 [16,17,1],[24,17,0],[31,28,2],[35,26,0],[34,22,1],[32,16,2],[35,18,0],
 [20,9,2],[27,9,1],[28,5,0],[16,8,1],[10,6,2],[6,8,0],[34,4,0],[36,8,2]]);
 Object.assign(player,{x:20.5,y:33.5,dir:-Math.PI/2});
}
function gymFloor(a,dt){
 if(level!==5)return;
 const x=a.x|0,y=a.y|0;
 // Moving rubber lanes and timed steam releases affect both sides.
 if(y>=25&&y<=29&&(x===18||x===22))move(a,0,dt*(cards&2?-3.6:1.65),.18);
 if(cards!==7&&y===9&&x>=11&&x<=28&&clock%5<1.65){
   if(a===player){mist=.12;if(clock>=stats.nextMist){damage(4);stats.nextMist=clock+.8}}
   else a.stun=Math.max(a.stun,.16);
 }
}
function gymAI(e,dt,dx,dy,d){
  const lift=e.type===2,stream=e.type===1;
  e.age+=dt;
  if(e.wind>0){
    if((e.wind-=dt)>0)return;
    if(lift){
      if(d<1.55){damage(18);for(let i=0;i<6;i++)move(player,-dx*.1/d,-dy*.1/d,.18)}
      e.open=clock+1.65;
    }else if(stream){
      if((dx*cos+dy*sin)>d*.48){blind=.29;annoy(10)}
      for(const other of enemies)if(other!==e&&other.hp>0&&Math.hypot(other.x-e.x,other.y-e.y)<7&&clearLine(e,other)){
        other.goal=cellOf(player);other.until=clock+5;other.alert=true;other.hyped=clock+4;
      }
      window.sfx.play('fill');
    }else{
      cups.push({x:e.x,y:e.y,vx:-dx/d,vy:-dy/d,height:.75,age:0,soda:true,shake:true});
      e.hyped=clock+1.5;window.sfx.play('squirt',e);
    }
    e.wait=stream?4:lift?2.1:2.45;return;
  }
  if(e.wait<=0&&d<(lift?1.3:stream?5:6)){e.wind=lift?.74:.86;return}
  const speed=(e.hyped>clock?1.8:1)*(lift?.91:1.28)*dt/d;
  const side=stream?Math.sin(clock*3):0,forward=stream&&d<3?-.65:d>.8?1:0;
  move(e,(-dx*forward+dy*side)*speed,(-dy*forward-dx*side)*speed,.17);
}
let patience=0,rage=0,meltdowns=0;
function annoy(n){
  if(rage>0||patience===100)return;
  patience=Math.min(100,patience+n*(runMode==='fury'?2:1));
  if(patience===100)tell('F / LET IT RIP');
}
function snap(){
 if(!playing||rage>0||patience<100)return;
 patience=0;rage=runMode==='fury'?4:9;refill=cooldown=0;
 window.sfx.snap(meltdowns++);bannerTime=0;
 for(const e of enemies){
   if(e.hp<=0||e===guru||Math.hypot(player.x-e.x,player.y-e.y)>4||!clearLine(player,e))continue;
   shove(e);e.stun=.75;e.wind=e.rush=0;
 }
 cups.length=0;
}
function shove(e){
 const a=Math.atan2(e.y-player.y,e.x-player.x);
 for(let i=0;i<8;i++)move(e,Math.cos(a)*.095,Math.sin(a)*.095,.17);
}
function patienceMeter(){
 const x=9,y=h-62,w=86,c=rage>0?'#ff4156':patience===100?'#eaff65':'#ff679c';
 panel(x,y,w,19,c);
 type(rage>0?'RAGE '+Math.ceil(rage)+'S':patience===100?'F / SNAP':'PATIENCE',x+5,y+3,c);
 box(x+5,y+12,76,4,'#372838');
 box(x+5,y+12,Math.round(76*(rage>0?rage/9:patience/100)),4,c);
}
function boardwalk(){
 // A tidal cut through the beach, plus a high road to the villas.
 room(13,16,14,16);room(14,17,16,17);
 lock(11,16,1);lock(12,16,1);

 room(29,17,32,22);room(30,18,30,20,'2');
 for(const x of [33,34])for(const y of [19,20])lock(x,y,0);
 room(4,40,9,41);room(10,40,11,40);
 room(16,25,17,25,'2');room(25,34,26,36,'2');
 room(5,7,6,8,'2');room(8,12,8,13,'2');
 room(18,8,18,10,'2');room(26,8,26,10,'2');
 furnish(68,2.1,[[4,40],[32,21],[28,26],[10,40],[24,14]]);
 furnish(69,1.2,[[7,40],[14,32],[19,12],[25,12],[32,18]]);
 furnish(75,.82,[[14,30],[30,22],[9,14]]);
 Object.assign(prop(70,13,28,.93,.22),{station:'RIDE',bit:0});
 stash(2,17,-1,0,37);stash(40,16,0,-1,17);
 reinforcements([[8,40,0],[3,38,2],[16,33,1],[21,28,0],[26,28,2],[30,27,1],
  [31,18,0],[35,20,1],[42,28,2],[6,18,0],[3,10,1],[9,4,2],[16,10,1],[28,11,0]]);
}
function resort(){
 newVenue(46,43);
 // A public lagoon, west bar, east service block and a gated cabana loop.
 room(12,23,32,40);room(16,17,28,24);
 room(2,28,10,39);room(4,23,9,28);room(9,26,12,27);room(9,35,12,37);
 room(5,30,7,32,'2');room(15,30,16,31,'2');room(27,33,28,34,'2');
 room(34,24,43,38);room(32,28,34,28);room(32,36,34,36);
 lock(33,28,0);lock(33,36,0);
 room(37,28,39,30,'2');room(36,33,39,33,'2');
 room(35,17,41,24);room(37,19,38,21,'2');
 room(3,5,10,20);room(10,18,16,18);lock(13,18,1);
 room(5,11,7,14,'2');room(6,3,9,6);
 // No shortcut from the cabanas to the seminar.
 room(22,14,22,17);lock(22,16,2);
 room(13,2,31,14);room(12,6,12,10);room(32,6,33,10);
 room(21,1,23,2);
 stash(3,25,-1,0,17);stash(42,19,1,0,30);
 for(const [id,x,y] of [[27,5,24],[28,40,18],[29,7,4],[25,22,1]])prop(id,x,y,1,.08);
 pickup(10,34,1);pickup(42,26,2);pickup(4,9,3);
 prop(84,36,26,.87,.08);
 for(const [x,y] of [[16,37],[27,38],[13,31],[29,25],[2,37],[9,23],[3,8],[10,15],[14,13],[30,13],[13,4],[31,4]])prop(68,x,y,2.36,.24);
 for(const [x,y] of [[15,35],[29,37],[30,31],[14,24],[9,7],[4,16]])prop(69,x,y,1.18,.34);
 prop(70,22,30,.68,.33);prop(70,19,26,.63,.3);
 prop(71,3,34,1.45,.46);prop(72,31,32,1.74,.41);
 prop(73,18,39,1.27);prop(73,9,30,1);prop(74,24,33,.42,.14);prop(75,25,24,.84);
 for(const x of [35,38,41])prop(76,x,24,1.05,.38);
 prop(76,40,31,.97);prop(77,42,35,.72);prop(78,42,37,.86,.42);
 for(const [x,y] of [[9,19],[8,11],[16,19],[28,19],[6,37],[35,34]])prop(79,x,y,.82);
 prop(82,21,17,1.33,.24);prop(81,22,3,1.07,.34);
 for(const x of [15,29])prop(80,x,5,1.63,.36).tower=true;
 for(const [x,y] of [[9,38],[41,23],[3,6],[17,17],[12,8],[32,8]])prop(17,x,y,.5,.07);
 for(const [x,y,label] of [[11,34,'TIKI'],[11,28,'TIKI'],[33,35,'PUMPS'],[33,27,'PUMPS'],
   [36,23,'WASHER'],[14,17,'VILLAS'],[21,16,'VIP'],[23,16,'VIP'],[21,0,'EXIT']])sign(x,y,label);
 guests([[20,34,0],[25,31,1],[13,34,2],[5,36,0],[8,29,1],[6,25,2],[17,24,1],
   [30,29,0],[36,36,0],[41,32,1],[35,29,2],[41,25,0],[36,21,1],[39,18,2],
   [24,20,2],[10,18,0],[4,15,1],[8,10,2],[5,6,0],[22,6,4]]);
 Object.assign(player,{x:22.5,y:38.5,dir:-Math.PI/2});
}
function shield(stage){
 guru.phase=stage;guru.volley=0;guru.wind=0;guru.rush=0;guru.wait=1.25;
 activeTower=props.find(p=>p.tower&&p.x===(stage===2?15.5:29.5));
 activeTower.power=9;
 window.sfx.scene(stage-1);
 tell('BLAST THE LIT SPEAKER');
}
function hitTower(amount){
 activeTower.power-=amount;
 scatter(activeTower.x,activeTower.y,.9,10,'#ffdd40');
 hit=.15;
 if(activeTower.power>0)return;
 activeTower.used=true;activeTower=null;refreshCover();
 window.sfx.play('metal');tell('SHIELD DOWN');
 guru.stun=.6;guru.wait=.88;guru.wind=0;
}
function hurtBoss(amount,weapon){
 if(!arena||guru.hp<=0)return;
 if(activeTower){if(bannerTime<=0)tell('SHIELDED / HIT THE SPEAKER');return}
 const threshold=phaseHP*(3-guru.phase);
 guru.hp=Math.max(threshold,guru.hp-(weapon===4?1:amount));
 scatter(guru.x,guru.y,1,12,'#ffee78');
 if(guru.hp>threshold)return;
 if(threshold){shield(guru.phase+1);return}
 guru.wind=0;guru.rush=0;stats.kos++;cups.length=0;
 scatter(guru.x,guru.y,.9,75,'#53eaff');window.sfx.play('burst');
 window.sfx.scene(3);window.sfx.track('surf');
 tell('SEMINAR CANCELLED / NORTH EXIT');
}
function bossStep(dt){
 if(!arena){
   if(cards!==7||player.x<12||player.y>=14.6)return;
   arena=true;sealArena(22,15,'4');
   window.sfx.track('apex');window.sfx.scene(0);
   guru.wait=1.4;tell('THE ALPHA / APEX MINDSET');
 }
 const e=guru;
 e.age+=dt;e.wait-=dt;e.stun-=dt;
 if(e.stun>0)return;
 const dx=player.x-e.x,dy=player.y-e.y,d=Math.hypot(dx,dy)||.01;
 if(e.rush>0){
   e.rush-=dt;
   const x=e.x,y=e.y;
   move(e,e.vx*dt*8,e.vy*dt*8,.27);
   if(Math.hypot(player.x-e.x,player.y-e.y)<.7){damage(19);e.rush=0}
   else if(x===e.x&&y===e.y){e.stun=1.2;e.rush=0;window.sfx.play('metal',e)}
   return;
 }
 if(e.wind>0){
   e.wind-=dt;
   if(e.wind>0)return;
   if(e.attack==='RUSH'){e.rush=.88;window.sfx.play('pump',e)}
   else{
     const count=activeTower?3:e.phase*2+1;
     for(let i=0;i<count;i++){
       const a=e.angle+(i-(count-1)/2)*.235;
       cups.push({fan:fanFor(e),x:e.x,y:e.y,vx:Math.cos(a),vy:Math.sin(a),height:.72,age:0,soda:true,weight:true});
     }
     window.sfx.play('launch',e);
   }
   e.wait=activeTower?2.5:2.3-e.phase*.29;return;
 }
 if(e.wait<=0&&clearLine(e,player)){
   e.attack=!activeTower&&e.phase>1&&e.volley++%2===0?'RUSH':'VOLLEY';
   e.angle=Math.atan2(dy,dx);e.vx=dx/d;e.vy=dy/d;
   e.wind=e.attack==='RUSH'?.9:.7;return;
 }
 const side=Math.sin(e.age*1.5)*.92,toward=d>5?1:d<2?-.7:0;
 move(e,(dx*toward-dy*side)*dt*1.45/d,(dy*toward+dx*side)*dt*1.45/d,.27);
}
function bossMeter(){
 const left=Math.round(w/2)-85,top=h-33;
 const title=level===18&&guru.wind>0&&guru.phase>=2?(guru.doused?'BACKFIRE': 'SPRAY RUNE / MOVE'):level>=16?['THE CONDUCTOR','COUNT ENCORE','THE DARK ROAST','STORE MANAGER','CEO / CUPID','JULIAN','MAX HYPE','APEX'][level-16]+' / '+guru.phase:level===15?(guru.slam&&guru.wind?'BASS DROP / MOVE':'DJ CATFISH / '+guru.phase):level===14?(guru.wind>0?(guru.volley%2?'LOBSTER / DODGE':'SURGE / BRACE'):'ADMIRAL / SHELLFISH'):level===13?(guru.wind>0?'BELT FLIP / DODGE':'CAPTAIN / EXCESS BAGGAGE'):level===12?(guru.phase===1?'CHADWICK / THE SPEECH':guru.phase===2?'SMASH BOTH SPEAKERS':guru.wind>0?'INDICATING / DODGE':'CHADWICK / GOLF CART'):level===11?(guru.phase===3&&clock>=guru.open?'SHIELD / RIDE SLIDE':guru.wind>0?'DODGE / SURF':'THE MOIST FATHER / '+guru.phase):level===10?(clock<guru.vent?'VENTING / SHIELDED':guru.wind>0?(guru.pulse?'RING / FIND COVER':'DODGE / HIGH PRESSURE'):'PRESSURE KING / '+guru.phase):level===9?(guru.mark&&Math.hypot(guru.mark.x-player.x,guru.mark.y-player.y)<1.6?'MOVE / STAMP '+guru.mark.time.toFixed(1):guru.locked?'SOAK THE TEAM':guru.wind>0?'DODGE / RED TAPE':'KAREN / HR '+guru.phase):level===7?(guru.locked?'FIREWALL / RED NODES':guru.wind>0?'DODGE / BAN WAVE':'SUPREME MOD / '+guru.phase):guru.locked?(guru.phase===3?'SIDESTEP / SPIN':'ON AIR / DODGE WAVES'):activeTower?'SHIELD / '+(guru.phase===2?'WEST':'EAST')+' SPEAKER':guru.wind>0?'DODGE / '+guru.attack:(level===6?'PODCAST KING / ':'THE ALPHA / PHASE ')+guru.phase;
 panel(left,top,170,25,activeTower?aqua:orange);
 type(title,left+7,top+5,paper);
 box(left+6,top+16,158,4,'#503344');
 box(left+6,top+16,158*(level>=16?guru.hp/(level===23?150:level===22?126:level>=20?120:level===19?130:level===18?120:70):level===15?guru.hp/90:level===14?guru.hp/64:level===13?guru.hp/48:activeTower?activeTower.power/9:guru.hp/(3*phaseHP)),4,activeTower?aqua:'#ff4477');
 for(const n of [1,2])if(!activeTower)box(left+6+Math.round(n*158/3),top+16,2,4,ink);
}
// Each venue uses its own completion condition. Cards still drive legacy gates.
const jobs={0:"LAST CALL",1:"HOT WASH",2:"SOUND CHECK",3:"LOCKDOWN",10:"PRESSURE"};
function station(id,x,y,label,key){
 Object.assign(prop(id,x,y,.94,.24),{station:label,bit:1<<key});
}
// Progress bits drive the existing doors, arena triggers and checkpoint system.
const challenges={
 4:['SURF','PUMP','DOCK','PASS'],
 5:['NO REP','RUN','RACK','HOLD'],
 6:['JAVA','BREW','SERVE','MIC'],
 7:['EXPO','LINK','BADGE','RIDE'],
 8:['DISH'],9:['CCTV'],11:['RIDE']
};
function layoutChallenge(){
 if(jobs[level]||level>=13)return;
 const pocket={4:[15,22,0,-1],5:[15,33,0,1],6:[14,31,0,-1],7:[20,18,0,-1],
  8:[15,24,-1,0],9:[59,19,1,0],11:[19,28,-1,0],12:[32,41,1,0]}[level];
 stash(...pocket,[56,37,101,109,84,149,0,166,167][level-4]);
 if(level===12)return;
 const old=props.filter(a=>a.id>=27&&a.id<=29);
 if(level<=7){
  for(const a of old){
   const n=a.id-27;
   Object.assign(a,{bit:1<<n,task:challenges[level][n+1],id:({4:80,5:85,6:[105,107,115][n],7:129})[level]});
   if(level===4){
    if(!n)Object.assign(a,{durability:5,r:.38,h:1.23});
    if(n===1)Object.assign(a,{id:72,x:40.5,y:18.5});
    if(n===2)Object.assign(a,{id:29,h:.76});
   }
   if(level===5&&n===1)Object.assign(a,{id:86,durability:3,r:.36,h:1.1,rack:true});
   if(level===7&&n===1)Object.assign(a,{x:24.5,y:26.5,id:121,h:.86});
   if(level===7&&n===2)Object.assign(a,{x:37.5,y:41.5,id:126,h:1.15});
   if(level===5&&n===2)Object.assign(a,{id:93,h:1.12});
  }
 }else{
  props=props.filter(a=>!old.includes(a));

 }
}
function credit(bit,msg){
 if(!bit||cards&bit)return;
 cards|=bit;
 for(const g of gates)if(bit===1<<g.key)map[g.y][g.x]='.';

 const obj=props.find(a=>a.task&&a.bit===bit);
 if(obj)obj.used=true;
 window.sfx.play('fill');grin=1;
 if(msg)tell(msg);
}
function rideBird(){
 const p=nearbyStation();
 if(!p||p.station!=='RIDE'||stats.bird)return;
 if(!cards){tell('SPRAY THE TIKI PUMP FIRST');return}
 stats.bird=true;p.used=true;player.dir=0;player.pitch=0;refreshCover();
 tell('ROXY / HONK IF YOU NEED THERAPY.');window.sfx.play('wade');
}
function birdStep(dt){
 // Steer up or down in the tidal cut. The west pump opens both landings.
 const dy=(keys.has('s')-keys.has('w'))*dt*4;
 for(const e of enemies)if(e.hp>0&&e!==guru&&Math.hypot(player.x-e.x,player.y-e.y)<1.55&&clearLine(player,e))soak(e,15,3);
 const before=player.x;
 if(player.x<16||player.x>=30)move(player,0,clamp(28.5-player.y,-dt*5,dt*5),.18);
 else move(player,0,clamp(player.y+dy,27.5,29.5)-player.y,.18);
 for(let i=0;i<3;i++)move(player,dt*7/3,0,.18);
 stats.stuckBird=player.x===before?(stats.stuckBird||0)+dt:0;
 if(player.x>34||stats.stuckBird>.45){
  stats.bird=false;tell('ROXY / FIVE STARS. SHIT BRAKES.');window.sfx.play('burst');
 }
}
function challengeStep(dt){
 if(level===4&&cards!==7){
  if(!cards)return;
  const target=props.find(p=>p.task&&p.bit===cards+1);
  if(!target||Math.hypot(target.x-player.x,target.y-player.y)>1.18||!clearLine(player,target))return;
  if(cards===1){
   credit(2,'DOCK / VILLAS OPEN');stats.swell={x:player.x,y:player.y,at:clock};
  }else{
   stats.surgeUntil=clock+18;credit(4,'VIP PASS / BEAT THE ALPHA OR OUTRUN HIM');
  }
  return;
 }
 if(level<5||level>7||cards===7)return;
 if(level===6&&cards===1&&(stats.hot-=dt)<=0){
  // Leave the return shortcuts open so a failed delivery cannot trap Roxy.
  cards=0;props.find(a=>a.task==='BREW').used=false;tell('COLD / BREW AGAIN');return;
 }
 for(const a of props){
  if(!a.task||a.used||a.bit!==cards+1)continue;
  const d=Math.hypot(a.x-player.x,a.y-player.y);
  if(level===5){
   if(a.bit===1&&d<1.25&&stats.running&&clearLine(player,a))credit(1,'SPLIT / SPRAY THE EAST RACK');
   if(a.bit===4){
    const inside=d<2.3&&clearLine(player,a);
    if(inside&&!stats.steamRush){
     stats.steamRush=true;
     tell('ROXY / OH GOOD. A SAUSAGE STEAMER.');
     for(const e of enemies)if(e.hp>0&&e.y<12&&e.x<19){
      e.goal=cellOf(player);e.until=clock+9;e.alert=true;
     }
    }
    stats.vent=inside?Math.min(4,(stats.vent||0)+dt):Math.max(0,(stats.vent||0)-dt*.5);
    if(stats.vent>=4){
     credit(4,'ROXY / THAT COUNTS AS A SHOWER.');
     for(const e of enemies)if(e.hp>0&&e.y<12&&e.x<31)soak(e,14,3);
    }
   }
  }
  if(level===6&&d<1){
   if(!cards)stats.hot=42;
   credit(a.bit,['HOT / DRIVE THRU','SERVED / UPSTAIRS','','STUDIO OPEN'][cards]);
  }
  if(level===7){
   if(a.bit===2){
    if(d<1&&clearLine(player,a))credit(2,'ROXY / A LANYARD. I HAVE POWER.');
    continue;
   }
   if(a.bit===4)continue;
   const t=stats.turret;
   if(t&&Math.hypot(t.x-a.x,t.y-a.y)<3.5&&clearLine(t,a)){
    a.charge=(a.charge||0)+dt;
    if(a.charge>=1.5)credit(a.bit,'LINK ONLINE');
   }
  }
 }
}
function earnedExit(){
 if(level===12)return stats.remixed&&stats.spotlight>=3?'FIRST DANCE':'';
 if(cards!==7)return '';
 if(level===4&&clock<stats.surgeUntil)return 'SURF '+Math.ceil(stats.surgeUntil-clock);
 if(level===6&&stats.hot>=21)return 'PIPING HOT';
 if(level===11&&guru.phase===3&&clock<guru.open)return 'SLIDE '+Math.ceil(guru.open-clock);
 return '';
}
function currentHint(){
 const bonus=earnedExit();if(bonus)return bonus+" / EXIT";
 if(level===24)return agencyHint();
 if(level===23)return conHint();
 if(level===22)return tvHint();
 if(level===21)return exHint();
 if(level===20)return dateHint();
 if(level===19)return storeHint();
 if(level>=16)return endHint();
 if(level===15)return festHint();
 if(level===14)return shipHint();
 if(level===13)return airportHint();
 if(jobs[level])return jobHint();
 if(level===12)return weddingHint();
 if(level===11)return parkHint();
 if(level===9)return officeHint();
 if(level===8||cards!==7)return challengeHint();
 if(level===5)return 'EAST EXIT';
 if(!arena)return 'STAGE NORTH';
 if(!guru.hp)return 'NORTH EXIT';
 if(activeTower)return 'SPRAY SPEAKER';
 if(level===7)return guru.locked?'RED NODES':'BAN THE MOD';
 return level===6?'CUT THE FEED':'SOAK THE ALPHA';
}
function challengeHint(){
 if(level===6&&cards===1)return 'SERVE EAST '+Math.ceil(stats.hot)+'S';
 if(level===7&&stats.parade)return 'RAMMING SPEED';
 if(level===7&&!cards&&!(inventory&128))return 'SPRINKLER / LOBBY';
 if(level===8){
  if(stats.erased)return 'EXIT / ROOF NORTH';
  if(stats.tape)return 'E ERASE / ROOF N';
  const a=props.find(p=>p.aircast);
  if(!a.durability)return 'GRAB TAPE / TAB';
  return 'DRONE / '+zone(a.x,a.y);
 }
 const i=!(cards&1)?0:!(cards&2)?1:2;
 if(level===4)return stats.bird?'W / S STEER':cards===1&&nearbyStation()?'E / FLAMINGO':['SPRAY TIKI W','DOCK EAST','VIP PASS NW'][i];
 if(level===5)return ['SHIFT RUN NW','SPRAY RACK NE','HOLD NW '+Math.floor((stats.vent||0)*25)+'%'][i];
 if(level===6)return cards?'LOFT / MIC':'BREW WEST';
 if(level===7)return ['8 FIRE / ARCADE','BADGE / CATWALK','E CAR / GARAGE SE'][i];
}
const spots=[[20,21],[24,22],[28,20],[24,17]];
function litTile(x,y){
 const [u,v]=spots[Math.floor(clock/2.25)%4];
 return Math.abs(x-u)<=1&&Math.abs(y-v)<=1;
}

function reinforcements(list){
 for(const [x,y,type] of list)spawns.push([x+.5,y+.5,type]);
}
function layoutJob(){
 if(!jobs[level])return;
 props=props.filter(p=>p.id!==24&&(p.id<27||p.id>29));
 for(const g of gates)map[g.y][g.x]='.';
 gates=[];
 if(level===0){
  // Raised loading dock, fire lane and a dogleg down into the taps.
  room(4,34,7,34,'2');room(10,37,15,37,'3');room(22,35,23,37,'2');
  room(2,26,3,30);room(2,25,4,25);
  room(21,26,24,27);room(23,23,24,26);
  room(26,7,29,9);room(27,8,28,8,'3');
  room(15,10,17,10);
  station(1,28,5,'JUKEBOX',0);
  furnish(43,1,[[9,38],[24,34],[3,27]]);
  furnish(3,.72,[[22,27],[27,7],[29,4]]);
  room(11,28,13,29);stash(11,28,-1,0,17);
  stash(6,3,0,-1,37);
  reinforcements([[4,36,0],[28,32,1],[2,28,0],[23,26,2],[9,24,0],[12,15,0],[29,8,0],[4,5,1]]);
  map[3][16]='X';
  room(9,8,11,8);
  for(let x=9;x<=11;x++)sign(x,7,'LIVE');
 }else if(level===1){
  // Take the loading ramp or slip through the boiler house.
  room(2,32,10,37);room(3,32,5,33,'3');room(2,28,3,32);
  room(12,32,12,34,'4');room(22,32,22,34,'4');
  room(26,29,31,34);room(29,28,30,29);
  room(26,30,27,31,'4');
  room(4,7,4,7);room(7,15,8,18);room(9,17,10,18);
  furnish(18,1.12,[[4,35],[5,35],[7,33],[7,34],[31,31],[31,32]]);
  furnish(43,.95,[[15,37],[27,34],[29,30]]);
  room(5,32,6,33);stash(5,31,0,-1,17);
  stash(31,9,1,0,37);room(30,8,30,9);
  reinforcements([[3,36,0],[6,37,1],[2,30,0],[30,32,1],[28,30,0],[8,16,1],[13,26,2],[21,13,0],[31,20,1]]);
  station(18,4,4,'WASH',0);station(19,30,26,'DRY',1);
  map[6][30]='X';map[11][17]='X';map[10][28]='X';
 }else if(level===2){
  // The fly rail links both wings to the booth once the generator runs.
  room(3,3,6,7);room(7,4,9,5);room(24,3,24,5);
  room(8,4,8,5,'X');room(23,3,23,5,'X');
  room(7,16,9,17);room(9,18,9,20);
  room(16,16,17,16,'4');room(19,14,20,14,'4');
  furnish(15,1.2,[[3,4],[3,5],[6,3],[8,17],[34,15]]);
  furnish(16,1,[[5,3],[7,16],[33,6]]);
  stash(8,8,1,0,37);room(7,8,7,9);
  stash(32,20,1,0,37);room(31,20,31,22);
  stash(11,2,0,-1,17);
  reinforcements([[6,20,0],[8,16,1],[4,6,1],[9,5,2],[16,14,0],[33,9,2],[28,5,1],[25,16,0],[19,22,2],[29,25,1]]);
  station(32,4,8,'BASS',0);station(32,17,3,'DRUM',1);station(32,33,16,'LEAD',2);
  map[19][18]='X';map[11][18]='X';map[10][12]='X';
  station(30,27,4,'POWER',3);
 }else if(level===3){
  room(19,9,19,11,'2');map[7][28]='X';
  outlet();
 }else{
  room(19,8,23,11);room(19,7,23,7,'X');
  filtration();
 }
}
function startJob(){
 if(!jobs[level])return;
 stats.r19=true;
 if(level<=2)stats.openingActs=true;
 if(level===0){
  for(const e of enemies)if(e.y<10&&e.x>10&&e.x<22){
   e.crew=true;
   // The old crew on the raised stage is from Backstage Pass.
   e.origin=2;
  }
  stats.left=enemies.filter(e=>e.crew).length;
 }
 if(level===2)stats.sequence=[[1,0,2],[2,1,0],[0,2,1]][Math.random()*3|0];
}
function nearbyStation(){
 let nearest,range=1.6;
 for(const p of props)if(p.station&&!p.used){
  const d=Math.hypot(player.x-p.x,player.y-p.y);
  if(d<range&&clearLine(player,p)){range=d;nearest=p}
 }
 return nearest;
}
function mixerHint(){
 return stats.sequence.slice(stats.beat||0).map(i=>['BASS','DRUM','LEAD'][i]).join(' / ');
}
function jobHint(){
 const p=nearbyStation();
 if(level===0)return !stats.left?'NORTH EXIT':p?'E / JUKEBOX':stats.jukebox?'LURE / '+stats.left:'STAGE NORTH / '+stats.left;
 if(level===10&&cards===3&&p?.bit===4)return ventReady()?'E / VENT NOW':'WAIT FOR GREEN';
 if(level===10&&!(inventory&512)&&player.y>=39)return 'BFG AHEAD';
 if(cards===7)return level===10?(arena?(guru.hp?'DRAIN THE TANK':'NORTH EXIT'):'TURBINE NORTH'):level===2?'STAGE SOUTH':level===3?'STAFF EXIT NE':'EAST EXIT';
 if(level===2&&stats.power)return (p&&p.bit!==8?'E / ':'')+mixerHint();
 if(level===1&&cards===1&&!stats.basket)return p?.parcel?'E / BASKET':'BASKET WEST';
 if(level===3&&cards&&p&&p.bit!==4)return 'OTHER WING LOCKED';
 if(p&&!(cards&p.bit))return 'E / '+p.station;
 if(level===1)return !(cards&1)?'WASH NW':stats.wash>0?'SPIN / '+Math.ceil(stats.wash)+'S':'DRY SE';
 if(level===2)return 'POWER NE';
 if(level===3)return !cards?'STYLE OR FOOD':cards===1?'NW STOCK / TOYS':'NE KITCHEN / TOYS';
 return !(cards&1)?'WEST / INTAKE':!(cards&2)?'EAST / OUTFLOW':'VENT / RAMP';
}
function stationUse(){
 const p=nearbyStation();if(!p||cards===7)return;
 if(level===0){
  stats.jukebox=true;p.station=null;
  tell('ROXY / FREE SHOWERS FOR THE OPENING ACT!');window.sfx.play('metal');
 }else if(level===1){
  if(p.parcel){takeBasket(p);return}
  if(p.bit===2&&!stats.basket){tell('BRING THE WASH BASKET');return}
  if(p.bit===2&&(!(cards&1)||stats.wash>0)){tell('FINISH WASH FIRST');return}
  if(cards&p.bit)return;
  cards|=p.bit;
  if(p.bit===1){
   stats.wash=10;
   Object.assign(prop(21,4,6,.64,0),{parcel:true,station:'BASKET',bit:4});
   tell('CATCH THE BASKET / WEST BELT');summon(0,7.5,7.5);
  }
  else{cards=7;map[6][30]=map[11][17]=map[10][28]='.';tell('DRY / EAST EXIT')}
 }else if(level===2){
  if(p.bit===8){
   if(stats.power)return;
   stats.power=true;map[11][18]=map[10][12]='.';stats.beat=0;
   room(8,4,8,5);room(23,3,23,5);
   tell('FLY RAIL OPEN / '+mixerHint());
  }else{
   if(!stats.power)return;
   if(p.bit!==1<<stats.sequence[stats.beat]){
    tell('FEEDBACK / '+mixerHint());
    if(!stats.feedback){stats.feedback=true;summon(1,19.5,16.5)}
    window.sfx.play('metal');saveRun();return;
   }
   cards|=p.bit;stats.beat++;
   if(cards===7){map[19][18]='.';tell('SOUND CHECK / STAGE SOUTH');summon(1,18.5,21.5)}
   else tell(mixerHint());
  }
 }else if(level===3){
  if(p.bit===4){
   if(!(cards&3))return;
   cards=7;map[7][28]='.';tell('STAFF EXIT OPEN');
  }else{
   if(cards&3)return;
   cards=p.bit;
   const west=cards===1;
   if(west)room(10,4,11,5);else map[8][26]='.';
   // Start one runaway cart automatically. Spray the others to release them.
   const cart=props.find(a=>a.cart&&a.durability&&a.x===(west?7.5:30.5)&&a.y>12);
   if(cart)crumble(cart,1);
   // Drop the rear shutter only if the threshold is unoccupied.
   const x=west?10:27,y=west?25:24;
   for(let j=y;j<=y+Number(west);j++){
    closeWhenClear(x,j,'X');
   }
   summon(2,19.5,13.5);summon(1,west?15.5:23.5,17.5);
   tell(west?'SALE / NW STOCKROOM':'LUNCH RUSH / NE KITCHEN');
  }
 }else if(level===10){
  if(cards&p.bit)return;
  if(p.bit===4&&cards!==3){tell('CLOSE BOTH VALVES');return}
  if(p.bit===4&&!ventReady()){
   for(let j=0;j<4;j++)move(player,0,.15,.18);
   scatter(p.x,p.y,.8,22,aqua);window.sfx.play('burst',p);
   tell('ROXY / EVEN THE TAP HAS PERFORMANCE ISSUES.');return;
  }
  if(!cards)flushWorks(p);
  cards|=p.bit;
  if(cards===7){room(19,7,23,7);tell('ROXY / CONGRATS. YOU LASTED THREE SECONDS.');stats.swell={x:p.x,y:p.y,at:clock}}
  else{
   if(cards===3)tell('CENTRE VENT / E ON GREEN');
   const x=p.bit===1?35:6;
   summon(0,x+.5,22.5);
  }
 }else return;
 window.sfx.play('fill');scatter(p.x,p.y,.85,26,aqua);saveRun();
}
function takeBasket(p){
 p.used=true;p.station=null;stats.basket=true;
 tell('ROXY / WHO PUT A BLOODY BRICK IN MY BRA?');window.sfx.play('fill');saveRun();
}
function jobStep(dt){
 if(level===1&&cards===1&&!stats.basket){
  const p=props.find(a=>a.parcel);
  p.y=Math.min(24.5,p.y+dt*1.8);
  if(Math.hypot(player.x-p.x,player.y-p.y)<1.1&&clearLine(player,p))takeBasket(p);
 }
 if(level===0&&stats.left){
  stats.left=enemies.filter(e=>e.hp>0&&e.crew).length;
  if(!stats.left){cards=7;map[3][16]='.';tell('LAST CALL / EXIT OPEN');window.sfx.play('fill')}
 }
 if(level===1&&stats.wash>0){
  stats.wash=Math.max(0,stats.wash-dt);
  if(!stats.wash){tell(stats.basket?'SPIN COMPLETE / DRY SE':'BASKET / WEST BELT END');window.sfx.play('fill')}
  for(const a of [player,...enemies])if(a.hp>0&&a.y>=12&&a.y<25){
   if(a.x<10)move(a,0,2.6*dt,.17);
   if(a.x>=25)move(a,0,3*dt,.17);
  }
 }
}

function openDive(){
 newVenue(34,43);
 // Sunken bar and a horseshoe of booths around the taps.
 room(12,18,20,26);room(10,20,22,24);room(14,12,18,18);room(11,11,21,15);
 room(14,20,14,22,'2');room(18,20,18,22,'2');
 room(11,13,12,13,'2');room(20,13,21,13,'2');
 // West: service alley, two pool rooms and a return hatch.
 room(6,23,10,24);room(3,20,7,25);room(4,17,5,21);
 room(2,11,8,17);room(4,13,5,14,'2');room(7,7,8,12);
 room(2,4,8,8);room(1,5,3,7);room(2,8,3,11);
 room(8,12,11,12);lock(9,12,0);
 // East arcade. Two independently placed paths back to the tap room.
 room(22,22,26,22);lock(23,22,0);room(25,19,30,25);
 room(28,15,29,20);room(24,10,30,15);room(26,12,28,13,'3');
 room(21,14,24,14);lock(22,14,1);room(24,5,25,11);room(24,3,29,6);
 // Stage has a central sound desk, side aisles and a gated fire exit.
 room(16,8,16,11);lock(16,10,1);room(11,4,21,9);
 room(15,6,17,7,'4');room(12,2,14,4);room(18,2,20,4);
 room(21,6,24,6);lock(22,6,2);room(16,1,16,4);lock(16,3,2);
 prop(27,2,5,.83,.06);prop(28,28,4,.83,.06);prop(29,13,2,.83,.06);prop(25,16,1,1.27);
 pickup(6,11,1);
 room(5,26,5,26);stash(5,27,0,1,17);stash(31,12,1,0,37);
 prop(0,16,19,.91);prop(15,16,18,1.15);prop(1,15,20,1.04);prop(4,20,23,.6);prop(3,21,23,.45);
 for(const x of [13,19]){prop(15,x,18,1.05);prop(0,x,19,.86);prop(3,x,20,.5,.12)}
 prop(1,12,25,1.18);prop(7,20,25,1);prop(4,11,21,.61);prop(4,21,21,.61);
 prop(16,3,24,.7);prop(6,7,21,.8);prop(2,3,16,.73,.43);prop(2,6,6,.72,.43);
 prop(4,7,14,.61);prop(3,7,15,.5);prop(7,8,4,1);prop(17,2,12,.48);
 for(let i=0;i<4;i++){prop(12+i%3,30,20+i,.94);prop(5,25+i,10,1)}
 prop(14,24,15,1);prop(13,27,3,.9);prop(17,30,15,.48);
 prop(32,16,8,.82);prop(9,19,3,1);prop(10,18,3,.94);prop(11,19,5,1.06);
 for(const x of [11,21]){prop(8,x,4,1.17);prop(8,x,9,1.17)}
 prop(4,13,14,.61);prop(7,19,11,1);prop(17,11,15,.52);
 sign(15,17,'BAR');sign(14,22,'POOL');sign(5,19,'POOL');sign(4,3,'POOL');sign(27,18,'ARCADE');sign(19,1,'LIVE');
 guests([[13,23,0],[4,23,1],[6,16,0],[2,14,2],[4,7,1],[17,13,2],[26,23,1],[29,18,1],[25,12,2],[26,5,1],[14,8,2],[18,6,0],[12,5,1]]);
 // Two entrances, both on the public side of the blue lock.
 room(8,24,9,31);room(15,26,17,31);room(2,30,31,41);
 sign(14,29,'BAR');sign(10,29,'POOL');
 prop(44,13,30,2.14,.42);
 for(const x of [6,21,29])prop(42,x,33,2.35,.17);
 for(const [x,y,id] of [[11,34,38],[20,35,39],[26,34,40],[5,38,39],[23,40,38],[8,40,40]])
   prop(id,x,y,id===40?1.28:1,.69);
 prop(41,19,31,.87,.35);prop(41,10,34,.91,.32);
 prop(43,3,30,.95,.42);prop(46,29,39,1.62,.74);
 prop(45,27,38,.74,.35);prop(17,30,40,.53);prop(17,4,31,.52);
 spawns.push([13.5,34.5,0],[25.5,37.5,2],[6.5,31.5,1]);
 Object.assign(player,{x:17.5,y:38.5,dir:-Math.PI/2-.12});
}
// Outlet wings meet above the atrium. Only the chosen alarm feeds Toys.
function outlet(){
 room(2,3,9,8);room(3,8,5,12);room(8,7,9,13);
 room(5,5,6,6,'2');room(10,4,11,5,'X');
 room(26,9,30,11);room(29,11,30,13);room(26,8,26,8,'X');
 room(7,30,12,32);room(11,27,12,30);room(11,31,16,31);
 room(17,27,17,29,'2');room(26,20,30,21);
 furnish(50,1,[[3,5],[8,6],[4,11],[10,31]]);
 furnish(53,.62,[[6,4],[3,8],[9,10],[28,11]]);
 furnish(52,1,[[29,20],[30,10],[36,26]]);
 station(50,4,13,'STYLE',0);station(51,32,29,'FOOD',1);
 station(55,28,3,'EXIT',2);
 // A loose clearance cart runs down a straight aisle, then falls apart.
 for(const [x,y,dx,dy] of [[7,16,0,1],[30,22,1,0],[12,7,1,0]]){
  Object.assign(prop(52,x,y,1,.34),{cart:true,dx,dy,durability:1});
 }
 stash(6,2,0,-1,37);stash(33,31,0,1,17);
 stash(15,29,-1,0,36);
 reinforcements([[5,10,1],[3,4,0],[7,6,2],[9,9,0],[8,31,1],[12,29,2],
  [27,10,1],[29,12,2],[34,22,0],[32,27,1],[17,8,2],[21,3,0]]);
 Object.assign(player,{x:20.5,y:31.5,dir:-1.75});
}
function mall(){
 newVenue(39,34);
 // Central concourse with sightlines through the fountain and the two anchor stores.
 room(12,12,26,26);room(16,26,22,31);
 for(const x of [13,24])for(const y of [14,23])room(x,y,x+1,y+1,'2');
 // Boutique with a stockroom loop.
 room(3,16,9,29);room(9,18,12,19);room(9,25,12,26);
 room(5,19,6,22,'2');room(4,12,7,16);room(7,12,10,13);room(9,13,10,18);
 // Food court, shutters lift together for the upper and lower entrances.
 room(29,13,36,28);room(26,16,29,16);room(26,24,29,24);
 lock(27,16,0);lock(27,24,0);room(32,17,33,19,'2');
 room(30,28,34,30);room(35,22,36,24,'2');
 // Red opens the toy department. Gold opens the staff escape passage.
 room(19,8,19,12);lock(19,10,1);room(12,3,26,8);
 room(16,5,17,6,'2');room(21,5,22,6,'2');room(24,2,29,4);
 room(26,7,33,7);lock(28,7,2);room(32,4,36,10);room(33,2,34,4);
 for(const [i,x,y] of [[27,4,13],[28,32,29],[29,28,3],[25,34,2]])prop(i,x,y,.94,.08);
 pickup(7,26,1);pickup(34,15,2);pickup(13,6,3);
 stash(2,24,-1,0,17);stash(20,2,0,-1,30);
 prop(47,19,19,1.39,.86);
 for(const x of [15,23])for(const y of [16,22])prop(48,x,y,1.21,.25);
 for(const x of [16,22])prop(49,x,19,.6,.44);
 prop(55,21,25,1.05);prop(54,11,18,1);prop(54,11,25,1);
 for(const y of [17,23,27]){prop(50,4,y,.91,.39);prop(53,8,y,.57)}
 prop(51,30,14,1.15);prop(51,30,25,1.12);prop(52,35,21,1.16,.42);
 for(const y of [21,26])for(const x of [31,33])prop(4,x,y,.64);
 for(const x of [13,18,23,25])prop(53,x,4,.59);
 for(const x of [14,24])prop(12,x,8,.96);
 prop(43,36,9,.87);prop(45,33,6,.76);prop(17,35,27,.53);prop(17,3,28,.53);
 sign(11,17,'STYLE');sign(11,24,'STYLE');sign(27,15,'FOOD');sign(27,23,'FOOD');
 sign(18,11,'TOYS');sign(20,11,'TOYS');sign(27,6,'STAFF');sign(12,5,'BOOM');
 guests([[18,24,0],[15,18,1],[23,19,2],[9,22,0],[7,17,1],[5,15,2],[8,28,0],
  [30,17,1],[35,16,0],[29,23,2],[34,26,1],[31,29,0],[18,7,1],[14,5,0],[24,6,2],
  [29,7,0],[31,7,1],[34,8,2],[35,5,0]]);
 Object.assign(player,{x:19.5,y:27.5,dir:-Math.PI/2});
}
function spin(){
 newVenue(35,40);
 room(8,32,29,38);room(14,28,15,32);room(20,28,21,32);
 prop(40,11,34,1.3,.64);prop(43,9,33,1,.44);prop(42,16,33,2.25);
 prop(39,24,35,1,.66);prop(46,28,33,1.55,.73);prop(17,28,37,.54);
 for(const x of [18,19,20])prop(45,x,36,.74,.34);
 sign(19,31,'SPIN');sign(16,29,'YARD');
 // South folding room feeds a central island. First explore west.
 room(12,23,21,28);room(13,21,15,24);room(19,21,21,24);
 room(11,13,22,21);room(15,15,18,18,'4');room(12,14,12,16,'4');
 room(6,19,11,20);room(4,19,8,26);room(2,23,9,27);
 room(2,12,6,24);room(2,8,9,14);room(5,10,6,12,'4');room(7,4,9,9);room(3,3,8,6);
 room(9,13,11,13);lock(10,13,0);
 // East dryer lanes and south service return.
 room(22,16,26,16);lock(23,16,0);room(25,12,32,20);room(27,14,30,14,'4');room(27,18,30,18,'4');
 room(26,20,27,26);room(25,24,31,27);room(21,25,25,25);lock(23,25,1);
 // Rinse loop. The last token unlocks the east corridor.
 room(17,9,17,13);lock(17,11,1);room(12,3,22,9);room(15,5,19,7,'4');
 room(14,2,20,3);room(22,5,26,6);room(25,4,29,9);room(28,9,28,12);lock(28,10,2);
 room(29,6,33,6);lock(30,6,2);
 for(const [x,y,k] of [[4,4,0],[30,26,1],[13,4,2]])prop(24,x,y,.76,.06).key=k;
 prop(25,33,6,1.25);pickup(14,20,1);pickup(3,10,2);
 stash(7,28,0,1,17);stash(32,25,1,0,30);
 for(const x of [13,19])prop(22,x,27,.62);
 for(const x of [11,19])for(const y of [15,16,17,18])prop(18,x,y,1);
 for(const x of [3,5,7,9])prop(20,x,8,1);prop(23,3,3,1);
 prop(18,16,23,1);prop(19,18,23,1);prop(26,16,24,.52);prop(21,20,25,.63);
 prop(21,5,17,.7);prop(21,8,25,.7);prop(17,2,26,.56);prop(20,21,23,1);
 for(const x of [27,28,29,30])for(const y of [13,17,19])prop(19,x,y,1);
 prop(26,31,16,.61);prop(23,25,24,1);prop(17,31,27,.51);prop(21,26,21,.65);
 for(const x of [15,17,19])prop(23,x,3,1);prop(20,22,8,1);prop(21,26,7,.74);prop(17,29,9,.6);
 sign(17,22,'SPIN');sign(6,2,'SOAP');sign(29,11,'DRY');sign(18,1,'RINSE');
 guests([[14,23,0],[20,19,2],[14,14,1],[6,24,1],[3,18,0],[7,12,2],[6,5,0],[25,16,1],[31,13,0],[27,25,2],[16,8,0],[21,4,1],[14,5,2],[27,5,1]]);
 Object.assign(player,{x:17.5,y:37.5,dir:-Math.PI/2});
}
const passNames=['BLUE','RED','GOLD'],passColors=['#49cfff','#ff455b','#ffda48'];
let boosted=false,cacheOpen=false;
let cards=0,gates=[],grin=0,routeText='',routeTime=0;
function wing(x,y){
  if(y>=24 && x>=9 && x<13)return 'PUMP ROOM';
  if(y>=20 && x>=14)return 'MAIN STAGE';
  if(x>=23)return y<12?'POWER HOUSE':'RIGGING';
  if(y<11&&x>=10)return 'MIX BOOTH';
  if(x<10)return y>=18?'LOADING BAY':'WARDROBE';
  return 'CROSSROADS';
}
function backstage(){
  map=Array.from({length:29},()=>Array(37).fill('4'));
  function carve(x,y,r,b,cell='.'){
    for(let j=y;j<=b;j++)for(let i=x;i<=r;i++)map[j][i]=cell;
  }
  // Central concourse, pillars and three locked departures.
  carve(15,12,21,18);carve(14,13,22,17);
  for(const x of [15,21])for(const y of [13,17])carve(x,y,x,y,'1');
  // The open path bends southwest through a dogleg and a loading bay.
  carve(11,17,15,18);carve(10,17,12,22);carve(7,21,12,23);
  carve(2,19,8,24);carve(3,25,6,26);carve(5,21,5,22,'2');
  carve(2,14,3,20);carve(1,10,7,15);carve(3,7,6,10);
  carve(4,11,5,12,'2');carve(7,13,10,14);carve(10,14,14,14);
  // Blue side. Split around the fly tower, then a bent service gallery.
  carve(22,15,26,15);carve(24,13,30,18);carve(26,14,28,16,'3');
  carve(30,16,34,17);carve(33,10,34,16);carve(29,5,35,11);
  carve(31,7,32,9,'3');carve(26,3,33,6);carve(24,4,26,10);
  carve(24,9,29,10);carve(24,10,25,13);
  // Red side. A ring catwalk surrounds an inaccessible equipment core.
  carve(18,8,18,12);carve(15,6,21,10);carve(20,3,22,7);
  carve(13,2,21,4);carve(10,3,14,8);carve(12,7,15,8);
  carve(12,8,12,14);
  // Gold side. The final room fans out behind the stage curtain.
  carve(18,18,18,22);carve(16,21,20,24);carve(14,22,23,25);
  carve(16,26,21,27);carve(23,23,27,24);carve(26,21,30,26);
  carve(28,22,28,23,'2');
  gates=[[13,14,0],[23,15,0],[24,11,1],[25,11,1],[18,11,1],[12,10,2],[18,19,2]]
    .map(([x,y,key])=>({x,y,key}));
  for(const g of gates)map[g.y][g.x]='BRG'[g.key];
  cards=0;boosted=cacheOpen=false;map[24][9]='S';
  props=[];
  function add(id,x,y,h=.8,r=.26){props.push({id,x:x+.5,y:y+.5,h,r})}
  add(27,5,8,.78,.06);add(28,27,4,.78,.06);add(29,11,4,.78,.06);
  add(25,30,25,1.3,.25);
  for(const x of [16,20]){add(8,x,12,1);add(35,x,18,.87)}
  add(31,11,19,.53);add(31,7,20,.6);add(35,8,19,1);add(35,2,24,1);
  add(17,4,26,.56);add(16,6,25,.76);add(31,7,24,.52);
  add(33,1,11,1.15);add(33,1,13,1.15);add(34,7,10,1);add(34,3,7,1);
  add(7,6,7,1.08);add(31,9,13,.59);
  add(8,24,18,1.1);add(35,30,13,1);add(31,29,18,.63);add(31,28,18,.56);
  for(const x of [29,32,35])add(30,x,5,1.15);
  add(30,35,10,1.1);add(17,30,11,.54);add(30,24,5,1.18);add(26,26,10,.57,.12);
  add(32,17,6,.91);add(32,19,6,.91);add(8,15,6,.96);add(8,21,6,.96);
  add(35,22,3,.94);add(31,16,2,.62);add(32,13,3,.94);add(17,10,8,.53);
  add(9,18,26,1.16);add(10,16,25,1.05);add(11,20,25,1);
  for(const x of [14,23]){add(8,x,22,1.2);add(8,x,25,1.2)}
  add(35,30,21,.88);add(31,27,26,.62);
  spawns=[[15.6,16.5,0],[11.5,21.5,1],[3.5,19.5,2],[3.5,14.5,0],[6.5,10.5,1],
   [25.5,14.5,1],[30.5,17.5,2],[34.5,12.5,0],[30.5,7.5,1],[25.5,6.5,2],
   [18.5,8.5,2],[21.5,4.5,1],[12.5,6.5,0],[16.5,23.5,1],[22.5,24.5,0],[27.5,22.5,2]];
  Object.assign(player,{x:5.5,y:25.5,dir:-1.32});
}
function checkPasses(){
  if(cacheOpen && !boosted && Math.hypot(player.x-11.5,player.y-26.5)<.94){
    boosted=true;grin=1.5;player.hp=100;
    grant(1);
    tell('TURBO PUMP / FULL HP');window.sfx.play('fill');
    props.find(p=>p.secret).used=true;
  }
  for(const p of props){
    if(p.used||!(p.id===25||p.id>=27&&p.id<=29)||Math.hypot(player.x-p.x,player.y-p.y)>.89)continue;
    if(p.id===25){if(cards===7)stop('ENCORE',true);return}
    const k=p.id-27;
    cards|=1<<k;if(k===0)remark(1);p.used=true;grin=1.15;
    for(const g of gates)if(g.key===k)map[g.y][g.x]='.';
    window.sfx.play('fill');
    routeText=passNames[k]+' OPEN / '+['POWER HOUSE','MIX BOOTH','MAIN STAGE'][k];routeTime=3;
  }
  for(const g of gates)if(!(cards&(1<<g.key)) && Math.hypot(player.x-g.x-.5,player.y-g.y-.5)<1.48){
    routeText=passNames[g.key]+' PASS NEEDED';routeTime=.4;
  }
}
function doorTexture(key,word='LOCK'){
  const g=surface(256,256),c=passColors[key];
  g.fillStyle='#0b0e1b';g.fillRect(0,0,256,256);
  for(const x of [8,130]){
    g.fillStyle='#323348';g.fillRect(x,8,118,242);
    for(let i=0;i<9;i++){
      g.fillStyle='#202338';g.fillRect(x,15+i*27,118,6);
      g.fillStyle='#505368';g.fillRect(x,21+i*27,118,2);
    }
  }
  g.fillStyle=c;for(const x of [12,230])g.fillRect(x,0,14,256);
  g.fillRect(32,63,192,113);g.fillStyle='#101122';g.fillRect(36,67,184,105);
  g.fillStyle=c;g.textAlign='center';g.font='900 41px monospace';g.fillText(passNames[key],128,117);
  g.fillStyle='#fff3cf';g.font='bold 26px monospace';g.fillText(word,128,151);
  return new Uint32Array(g.getImageData(0,0,256,256).data.buffer);
}
function grant(n){
 inventory|=1<<n;tanks[n]=weapons[n].size;
 select(n,true);player.ammo=weapons[n].size;grin=1;
 if(n===3&&level<4)window.sfx.quip(13);
 if(level>=9){tell(weapons[n].name+' ACQUIRED');window.sfx.play('fill');return}
 if(n===8)window.sfx.call(183);
 if(n===7)window.sfx.quip(124);
 if(n===6)window.sfx.quip(100);
 if(n===5)window.sfx.quip(74);
 if(n===4)window.sfx.quip(54);
 tell(weapons[n].name+' ACQUIRED');window.sfx.play('fill');
}
function findLoot(){
 for(const p of props){
   if(p.used||Math.hypot(player.x-p.x,player.y-p.y)>.86||!clearLine(player,p))continue;
   if(p.id===328){p.used=true;grant(12);if(level===19)window.sfx.call(415);tell('H / INDUSTRIAL FIRE HOSE')}
   if(p.id===185){p.used=true;grant(11);tell('CHAMPAGNE SUPERNOVA / C');if(level===12)window.sfx.call(301)}
   if(p.id===167){p.used=true;grant(10);tell('DUCK / RIGHT CLICK TO POP')}
   if(p.id===166){p.used=true;grant(9);tell('BIG FUCKING GEYSER / 0')}
   if(p.id===149){p.used=true;grant(8)}
   if(p.id===130){p.used=true;grant(7)}
   if(p.id===109){p.used=true;grant(6);award("CITY WATER")}
   if(p.id===101){p.used=true;grant(5)}
   if(p.id===84){p.used=true;grant(4)}
   if(p.id===36||p.id===37||p.id===56){p.used=true;grant(p.id===56?3:p.id-35)}
   if(p.reward){p.used=true;player.hp=100;boosted=true;grant(1);tell('TURBO PUMP / FULL HP')}
 }
}
function earlyGoal(){
 if(level>=13)return;
 for(const p of props){
  if(p.used||Math.hypot(player.x-p.x,player.y-p.y)>.89)continue;
  if(p.id===25 && (level===8?stats.erased:level===12?stats.remixed:cards===7)){
    if(earnedExit()&&guru.hp>0){
      stop(({4:'HIGH TIDE',6:'CAFFEINATED',11:'ALL DRY',12:'JUST DRENCHED'})[level],true);
      return;
    }
    if(level===12){if(guru.hp>0)tell('SILENCE CHADWICK');else stop('JUST DRENCHED',true);return}
    if(level===11){if(guru.hp>0)tell('DEFLATE THE BOSS');else stop('ALL DRY',true);return}
    if(level===10){if(guru.hp>0)tell('DRAIN THE TANK');else stop('HIGH PRESSURE',true);return}
    if(level===9){if(guru.hp>0)tell('FINISH YOUR REVIEW');else stop('RESIGNED',true);return}
    if(level===8){stop('OFFLINE',true);return}
    if((level===4||level>=6)&&guru.hp>0){tell(level===7?(guru.locked?'RED NODES':'BAN THE MOD'):level===6?'CUT THE FEED':'SOAK THE ALPHA');continue}stop(level===7?'MIA RESCUED':level===6?'CAFFEINATED':level===5?'NO REP':level===4?'HIGH TIDE':level===3?'SOLD OUT':level?'CLEAN GETAWAY':'BAR CLEARED',true);return}
  if(p.task)continue; // The resort pass is awarded by challengeStep, after docking.
  const k=p.id===24?p.key:p.id-27;
  if(k<0||k>2)continue;
  cards|=1<<k;if(k===0)remark(1);if(level===8&&k===2)window.sfx.call(197);p.used=true;grin=1;
  for(const g of gates)if(g.key===k)map[g.y][g.x]='.';
  routeTime=3;routeText=passNames[k]+' OPEN / '+objectives[level][k+1];window.sfx.play('fill');
 }
 for(const g of gates)if(!(cards&1<<g.key)&&Math.hypot(player.x-g.x-.5,player.y-g.y-.5)<1.46){
   routeTime=.4;routeText=passNames[g.key]+(level===1?' TOKEN':' PASS')+' NEEDED';
 }
}
// Both ends face existing floor. The two shootable panels count as one discovery.
const passages=[
 [30, 26, 0, 1, 4, "CELLAR"],
 [9, 28, 0, 1, 4, "LINT DUCT"],
 [29, 12, 0, 1, 1, "FLY LOFT"],
 [23, 30, 1, 0, 7, "GOODS IN"],
 [11, 31, 1, 0, 1, "POOL BAR"],
 [10, 15, 1, 0, 4, "LOCKER LOOP"],
 [9, 30, 0, 1, 2, "BEAN CHUTE"],
 [12, 42, 1, 0, 2, "COSPLAY CUT"],
 [33, 40, 1, 0, 2, "CABLE RUN"],
 [19, 53, 1, 0, 1, "MAIL SLOT"],
 [35, 24, 0, 1, 4, "DRAIN"],
 [45, 25, 0, 1, 1, "LAZY RIVER"],
 [10, 28, 1, 0, 1, "CATERING"],
 [35, 22, 1, 0, 9, "BAG TUNNEL"],
 [19, 25, 0, 1, 4, "BULKHEAD"],
 [37, 38, 0, 1, 3, "CREW PASS"],
 [12, 14, 0, 1, 2, "MAIL CAR"],
 [30, 29, 1, 0, 3, "BONE VAULT"],
 [34, 39, 1, 0, 3, "ASH PIT"],
 [38, 35, 1, 0, 2, "FLAT PACK"],
 [15, 42, 1, 0, 4, "FIREWALL"],
 [10, 21, 1, 0, 3, "DUMBWAITER"],
 [14, 47, 0, 1, 2, "CAMERA RUN"],
 [33, 17, 0, 1, 4, "PRESS PASS"],
];
function addPassage(){
 if(level===24)return;
 if(secrets.some(s=>s.passage))return;
 const [x,y,dx,dy,length,label]=passages[level];
 for(let i=0;i<length;i++)if(!'1234'.includes(map[y+i*dy]?.[x+i*dx]))return;
 stash(x,y,dx,dy,0);
 Object.assign(secrets.at(-1),{passage:length,label});
 map[y+(length-1)*dy][x+(length-1)*dx]='S';
}
function uncover(){
 const door=secrets.find(s=>!s.open&&(s.x===wallX&&s.y===wallY||s.passage&&
  s.x+s.dx*(s.passage-1)===wallX&&s.y+s.dy*(s.passage-1)===wallY));
 if(!door||level===7&&door===secrets[0])return;
 door.open=true;remark(2);
 if(level>=10)window.sfx.reaction(73,118);
 const {x,y,dx,dy,reward}=door;
 map[y][x]='.';
 if(door.passage){
  for(let i=0;i<door.passage;i++)map[y+i*dy][x+i*dx]='.';
  tell('SHORTCUT / '+door.label);window.sfx.play('fill');return;
 }
 const u=x+dx,v=y+dy;
 for(let i=-1;i<=1;i++)if(u+i*dy>0&&v+i*dx>0)map[v+i*dx][u+i*dy]='.';
 const loot=prop(reward,u,v,.62,.09);
 loot.reward=reward===30;loot.hiddenPrize=true;
 window.sfx.play('fill');tell('SECRET FOUND');
}
let outside;
function setupLevel(index){
 if(level!==index){
  // Discard references beyond the bounds of smaller maps as well.
  floors.length=ceilings.length=walls.length=0;
  for(const release of activeTiles)release();
  activeTiles.length=0;art.labels={};
 }
 level=index;cards=0;boosted=cacheOpen=false;grin=routeTime=faceTick=smirkUntil=mist=0;wasTalking=false;
 secrets=[];signs={};
 inventory=entryGear=carry;carry=1;advance=-1;
 arena=false;activeTower=guru=null;
 if(index===2){
   backstage();pickup(11,18,1);pickup(6,8,2);stash(32,13,-1,0,17);
 }else{
   if(index===24)agency();else if(index===23)manosphere();else if(index===22)island();else if(index===21)exHouse();else if(index===20)dating();else if(index===19)warehouse();else if(index===16)express();else if(index===17)graveyard();else if(index===18)inferno();else if(index===15)festival();else if(index===14)cruise();else if(index===13)airport();else if(index===12)wedding();else if(index===11)wetWild();else if(index===10)works();else if(index===9)corporate();else if(index===8)villa();else if(index===7)convention();else if(index===6)grind();else if(index===5)gym();else if(index===4)resort();else if(index===3)mall();else if(index)spin();else openDive();
   routeText=objectives[index][0];routeTime=4;
 }
 outside=[30,32,Infinity,Infinity,0,Infinity,32,Infinity,Infinity,Infinity,Infinity,Infinity,Infinity,Infinity,Infinity,0,Infinity,0,Infinity,Infinity,Infinity,Infinity,Infinity,Infinity,Infinity][level];
 if(level===1)spawns.push([13.5,36.5,1],[25.5,33.5,2]);
 scenery();layoutJob();layoutChallenge();
 if(level===4)boardwalk();
 if(level===5)ironWorks();
 if(level===6)roastery();
 if(level===7)fanHall();
 if(level===9)overtime();
 if(level===11)splashCircuit();
 if(level===12)afterParty();
 if(level===13)transfer();
 if(level===14)shipyards();
 if(level===15)soundcheck();
 addPassage();
 dress();buildHeights();finishVenue();bakeParapets();bakeLighting();
 window.sfx.resetTalk(index);
}
const weapons=[
  {name:'SQUIRTER',size:12,delay:.185,fill:.76},
  {name:'PUMP',size:6,delay:.72,fill:1.15},
  {name:'FOAM',size:4,delay:.88,fill:1.45},
  {name:'BAZOOKA',size:2,delay:.95,fill:1.85},
  {name:'WASHER',size:60,delay:.075,fill:1.65},
  {name:'SUPER SOAKER',size:40,delay:.085,fill:.98},
  {name:'HYDRANT',size:72,delay:.09,fill:2.1},
  {name:'SPRINKLER',size:1,delay:.5,fill:11},
  {name:'ICE QUEEN',size:8,delay:.54,fill:1.6},
  {name:'BFG',size:1,delay:1.1,fill:3.4},
  {name:'DUCK',size:3,delay:.68,fill:2.2},
  {name:'SUPERNOVA',size:48,delay:.085,fill:1.55},
  {name:'FIRE HOSE',size:96,delay:.075,fill:2.2}
];
let slot=0,tanks=[12,6,4,2,60,40,72,1,8,1,3,48,96],swap=0,banner='',bannerTime=0;
const spec=()=>weapons[slot];
function tell(msg){banner=msg;bannerTime=1.6}
function select(index,force=false){
  if(!force&&stats.charge)return;
  if(!force&&clock<stats.mute){tell('SWAP LOCKED');return}
  if(index===7&&stats.turret){tell('SPRINKLER ACTIVE');return}
  if(!playing||slot===index||stats.driving&&!force)return;
  if(!(inventory&1<<index)){tell('FIND THE '+weapons[index].name);return}
  drainLine();tanks[slot]=player.ammo;slot=index;player.ammo=tanks[slot];
  swap=.23;cooldown=Math.max(cooldown,swap);refill=flash=0;
  tell(spec().name);window.sfx?.play('fill');
}
const player = {}, keys = new Set(), art = {}, enemies = [];
window.sfx.listen(player,(a,b)=>!clearLine(a,b));
let w,h,frame,pixels,depth,focal,horizon,cos,sin,vignette;
let captureX=0,captureY=0,lockTime=0, playing=false, restart=true, locked=false, fallback=false, last, raf;
let held=false, focus=false, zoom=0, cooldown=0, refill=0, hit=0, hurt=0, step=0, flash=0;
let count=0, fpsStart=0;
function resize(){
  const scale=Math.min(1,480/innerWidth,300/innerHeight);
  if(w===Math.round(innerWidth*scale)&&h===Math.round(innerHeight*scale))return;
  w=canvas.width=Math.max(1,Math.round(innerWidth*scale));
  h=canvas.height=Math.max(1,Math.round(innerHeight*scale));
  ctx.imageSmoothingEnabled=false;
  frame=ctx.createImageData(w,h);
  pixels=new Uint32Array(frame.data.buffer);
  depth=new Float32Array(w);
  vignette=ctx.createRadialGradient(w/2,h/2,h*.23,w/2,h/2,Math.hypot(w,h)/2);
  vignette.addColorStop(0,'#16062200');
  vignette.addColorStop(1,'#090316c9');
}
resize();
window.addEventListener('resize',resize);

// Story panels are CSS backgrounds. Decode only when their scene is shown.
// Panorama sheets and summer17 (the slide) are canvas sources.
const storyPanels=new Set(['chapters','coffee','episode','mia','karen','works','wedding18',
 'terminal21','liner22','gig23','gig24','gig25','encore31','hell24','comic26','love','ex','tv','con'].map(id=>id+'.jpg'));
let readyImages=0;
// Keep a short look-ahead so network latency doesn't serialise every
// atlas group. Never retain a second copy after the consumer takes it.
const warmImages=new Map();
const ahead=`wall1.png wallcement.png floorwood1.png roofstain.png rooftile.png florconcrete.png wallbrick.png wallwood.png floorchecker.png
roofindus.png club.png pump.png pistol.png hecklers.png gig.png floorwood.png floortile.png walltin.png
walltile.png wallplaster.png laundry.png roxy.png backstage.png foam.png cast.png lot.png marquees.jpg
staff.png mall.png bazooka.png fizz.png fronts.png resort.png beachcrew.png tropic.png sea.jpg
washer.png gym.png bros.png twins.png gymtiles.png cafe.png patrons.png derek.png beans.png
hydrant.png fans.png mods.png admin.png expo.png hall.png guests14.png villa.png queen.png
decor.png employees.png office.png tower.png geyser.png plant.png crew.png guests17.png flock.png
park17.png summer17.jpg guests18.png party18.png props18.png walls18.png bottle18.png crew21.png props21.png
walls21.png crew22.png props22.png walls22.png crew23.png props23.png walls23.png sky23.jpg storm22.jpg
crew24.png props24.png walls24.png sky24.jpg crew25.png props25.png walls25.png sky25.jpg demons.png
relics.png night.png abyss.png pit.jpg brimstone.jpg crew26.png kit26.png tiles26.png cab26.png
hose26.png loveCrew.png loveKit.png loveWalls.png exes.png exKit.png exWalls.png tvCast.png tvKit.png
tvTiles.png tvSky.jpg conBoss.png conKit.png conTiles.png backlot.png interiors.png rig.png heckle.png
infernal.png ego.png drums.png turn0.png turn1.png turn2.png turn3.png turn4.png turn5.png
turn6.png turn7.png turn8.png turn9.png rescue.webp studio39.webp casting39.webp motion40c.webp steps40c.webp
venues40b.webp venues40.webp crew40.webp crewIdle.webp smash.png`.split(/\s+/);
let nextImage=0;
function primeImages(){
 while(warmImages.size<10&&nextImage<ahead.length){
  const src=ahead[nextImage++];
  const p=decodeImage(src);
  p.catch(()=>{}); // Required loads below report the original failure.
  warmImages.set(src,p);
 }
}
function load(src){
 const cached=warmImages.get(src);
 if(!cached)return decodeImage(src);
 warmImages.delete(src);
 primeImages();
 return cached;
}
async function decodeImage(src){
  const panel=storyPanels.has(src);
  const im=panel?{}:new Image();
  im.src='assets/pixel/'+src;
  if(!panel){
   try{await im.decode()}catch{
    // Retry a transient failed request once. Never substitute a smaller texture.
    im.src=im.src;await im.decode();
   }
   if(++readyImages%8===0)$('startBtn').textContent='LOADING / '+readyImages;
  }
  return im;
}
// Measure sole offsets only for frames actually seen. Reuse a small
// readback canvas, keeping the original transparent margins for drawing.
let soleProbe;
const turnSoles=new WeakMap();
function turnGap(sheet,x,y){
 let gaps=turnSoles.get(sheet);
 if(!gaps){gaps=new Map();turnSoles.set(sheet,gaps)}
 const key=y*sheet.width+x;
 if(!gaps.has(key))gaps.set(key,soleGap({sheet,x,y,width:96,height:96}));
 return gaps.get(key);
}
function soleGap(img){
 if(img.baseGap!==undefined)return img.baseGap;
 img.baseGap=0;
 if(!img.sheet&&!img.getContext)return 0;
 const w=img.width,h=img.height;
 let g;
 if(img.sheet){
  if(!soleProbe||soleProbe.canvas.width<w||soleProbe.canvas.height<h)soleProbe=surface(Math.max(256,w),Math.max(256,h));
  g=soleProbe;g.clearRect(0,0,w,h);g.drawImage(img.sheet,img.x,img.y,w,h,0,0,w,h);
 }else g=img.getContext('2d');
 const data=g.getImageData(0,0,w,h).data;
 for(let y=h-1;y>=0;y--){
  let count=0;
  for(let x=0;x<w;x++)if(data[4*(y*w+x)+3]>96)count++;
  if(count>=Math.max(2,w*.025)){img.baseGap=h-1-y;break}
 }
 return img.baseGap;
}
function surface(width,height){
  const c=document.createElement('canvas');
  c.width=width; c.height=height;
  return c.getContext('2d',{willReadFrequently:true});
}
// Bake club lighting and signs once, outside the render loop.
// Keep the compact atlas until a venue first uses its tiles. A resolved
// entry is an ordinary pixel buffer, including for identity checks in the raycaster.
const activeTiles=[];
// Keep the source atlas or recipe. Only the active venue owns expanded pixels.
function venueAsset(owner,key,make){
 const install=()=>Object.defineProperty(owner,key,{configurable:true,enumerable:true,get(){
  const value=make();
  Object.defineProperty(owner,key,{value,configurable:true,enumerable:true});
  activeTiles.push(install);
  return value;
 }});
 install();
}
function venueArray(count,make){
 const list=[];
 for(let i=0;i<count;i++)venueAsset(list,i,()=>make(i));
 return list;
}
const tileCanvas=surface(256,256);
function tileAtlas(sheet,columns){
 return venueArray(columns*columns,i=>texture(sheet,null,null,i%columns*128,Math.floor(i/columns)*128));
}
function texture(im,label,color,sx,sy){
  const g=tileCanvas;
  g.save();g.clearRect(0,0,256,256);
  g.imageSmoothingEnabled=false;
  if(sx===undefined)g.drawImage(im,0,0,256,256);
  else g.drawImage(im,sx,sy,128,128,0,0,256,256);
  g.fillStyle='#1e102c63'; g.fillRect(0,0,256,256);
  if(label){
    g.shadowColor=color; g.shadowBlur=13;
    g.fillStyle=color; g.fillRect(0,14,256,4);
    if(label!=='-'){
      g.translate(0,-19);g.fillStyle='#150e23'; g.fillRect(12,35,232,71);
      g.strokeStyle=color; g.lineWidth=3; g.strokeRect(16,39,224,63);
      g.font='900 italic 46px sans-serif'; g.textAlign='center';
      g.fillStyle=color; g.fillText(label,128,87,210);
    }
  }
  g.restore();
  return new Uint32Array(g.getImageData(0,0,256,256).data.buffer);
}
async function prepare(){
  primeImages();
  const materialSources=Promise.all(['wall1','wallcement','floorwood1','roofstain','rooftile','florconcrete'].map(n=>load(n+'.png'))).catch(()=>null);
  const [brick,wood,floor,roof,club]=await Promise.all(['wallbrick.png','wallwood.png','floorchecker.png','roofindus.png','club.png'].map(load));
  art.glows=['#fc126034','#16daff39'].map(color=>{
    const g=surface(128,128);
    const light=g.createRadialGradient(64,64,0,64,64,64);
    light.addColorStop(0,color);light.addColorStop(1,'#00000000');
    g.fillStyle=light;g.fillRect(0,0,128,128);
    return g.canvas;
  });
  art.floor=texture(floor); art.roof=texture(roof);
  art.wall=texture(brick,'-','#ff2973'); art.wood=texture(wood,'-','#53deff');
  // Source bounds in the atlas, normalized against a 480px square.
  art.props=[[3,10,161,154],[182,2,295,155],[308,31,479,151],
    [43,161,125,316],[171,160,300,312],[341,157,447,315],
    [17,321,141,479],[161,313,311,479],[339,316,453,479]].map(([x,y,r,b])=>{
      const g=surface(Math.round((r-x)/2),Math.round((b-y)/2)), k=club.width/480;
      g.drawImage(club,x*k,y*k,(r-x)*k,(b-y)*k,0,0,g.canvas.width,g.canvas.height);
      return g.canvas;
    });
  const [pump,pistol,crew,gig,boards,tiles,tin,tiled,plaster]=await Promise.all(
    ['pump.png','pistol.png','hecklers.png','gig.png','floorwood.png','floortile.png','walltin.png','walltile.png','wallplaster.png'].map(load));
  art.pump=pump;art.pistol=pistol;
  art.boards=texture(boards);art.tiles=texture(tiles);
  art.pool=texture(plaster,'-','#52ffc4');
  art.arcade=texture(tiled,'-','#d12eff');
  art.stage=texture(tin,'-','#ff3d25');
  // Store crop coordinates, not a canvas and pixel readback for every frame.
  function cut(sheet,x,y,width,height){
    return {sheet,x,y,width,height};
  }
  function copyFrame(sheet,x,y,width,height){
    const g=surface(width,height);g.drawImage(sheet,x,y,width,height,0,0,width,height);return g.canvas;
  }
  for(let i=0;i<9;i++)art.props.push(cut(gig,i%3*100,Math.floor(i/3)*100,100,100));
  const sheet=await load('laundry.png');
  for(let i=0;i<9;i++)art.props.push(cut(sheet,i%3*100,Math.floor(i/3)*100,100,100));
  art.soap=texture(tiled,'-','#42ffff');
  const [faces,kit]=await Promise.all(['roxy.png','backstage.png'].map(load));
  $('face').style.backgroundImage='url('+faces.src+')';
  for(let i=0;i<9;i++)art.props.push(cut(kit,i%3*100,Math.floor(i/3)*100,100,100));
  art.secret=texture(tin,'SPRAY','#63ffb1');
  // Valve wheels are isolated from their backplates so each can show its state.
  art.valves=[0,1].map(done=>{
    const g=surface(96,96),paint=done?'#54ffb2':'#ff4c60';
    g.fillStyle='#0c1227';g.fillRect(10,81,76,12);g.fillRect(31,41,34,46);
    g.fillStyle='#4b5875';g.fillRect(36,43,24,43);g.fillStyle='#9bb5d2';g.fillRect(40,43,5,43);
    for(const [width,colour] of [[13,'#0c1227'],[8,paint],[2,'#fff4c9']]){
      g.lineWidth=width;g.strokeStyle=colour;g.beginPath();g.arc(48,39,31,0,Math.PI*2);g.stroke();
      for(let n=0;n<4;n++){
        const a=n*Math.PI/2+(done?0:.785);
        g.beginPath();g.moveTo(48,39);g.lineTo(48+30*Math.cos(a),39+30*Math.sin(a));g.stroke();
      }
    }
    g.fillStyle='#182034';g.fillRect(39,30,18,18);g.fillStyle='#e3f5ff';g.fillRect(43,34,10,10);
    return g.canvas;
  });
  art.shutter=texture(tin,'LOCKED','#ff744b');
  art.doors=[0,1,2].map(i=>doorTexture(i));
  art.labels={};
  art.makeLabel=label=>texture(brick,label,'#6efff0');
  art.foam=await load('foam.png');
  for(const [gun,color] of [[pump,'#ff993f'],[art.foam,'#aaff57']]){
    const g=surface(100,80);g.fillStyle='#191028';g.fillRect(3,59,94,21);
    g.fillStyle=color;g.fillRect(3,60,94,4);g.fillRect(12,70,76,3);
    g.drawImage(gun,5,0,90,60);art.props.push(g.canvas);
  }
  art.directions=venueArray(5,i=>texture(tin,['WARDROBE','POWER','MIX','STAGE','DOCK'][i],passColors[i%3]));
  const [cast,lot]=await Promise.all(['cast.png','lot.png'].map(load));
  const bounds=[[4,22,158,118],[172,21,135,119],[325,6,151,134],
    [15,170,128,149],[170,149,139,171],[317,165,159,147],
    [0,324,156,156],[157,332,137,146],[296,324,184,150]];
  for(const rect of bounds)art.props.push(cut(lot,...rect));
  art.marquees=tileAtlas(await load('marquees.jpg'),6);
  await materials(brick,wood,tiled,tin,plaster,await materialSources);
  const [staff,mallSheet,launcher]=await Promise.all(['staff.png','mall.png','bazooka.png'].map(load));
  art.launcher=launcher;
  const shopBounds=[[0,0,139,126],[141,0,103,127],[247,35,136,89],
    [10,127,119,127],[137,128,104,125],[248,126,132,128],
    [0,264,119,120],[120,254,146,130],[268,255,116,129]];
  for(const rect of shopBounds)art.props.push(cut(mallSheet,...rect));
  art.props.push(launcher);
  const [fizz,fronts]=await Promise.all(['fizz.png','fronts.png'].map(load));
  art.fronts=tileAtlas(fronts,4);
  const vendor=[[11,0,95,124],[126,0,93,124],[236,0,127,124],[363,0,113,125]].map(rect=>cut(fizz,...rect));
  art.cup=copyFrame(fizz,333,128,138,95);
  for(const rect of [[17,125,91,106],[123,125,108,106],[247,127,76,105],[3,232,114,128],
      [120,236,116,123],[240,238,121,117],[365,232,114,125]])art.props.push(cut(fizz,...rect));
  const edges=[0,84,159,254,350],rows=[0,82,168,263];
  art.people=[0,1,2,3].map(v=>[0,1,2].map(row=>[0,1,2,3].map(col=>
    v===3?cut(staff,edges[col],rows[row],edges[col+1]-edges[col],rows[row+1]-rows[row]):
    v?cut(cast,col*96,((v-1)*3+row)*96,96,96):cut(crew,col*80,row*80,80,80))));
  for(const cast of art.people)cast.push(vendor);
  const [beach,crew10,tropic,sea,washer]=await Promise.all(['resort.png','beachcrew.png','tropic.png','sea.jpg','washer.png'].map(load));
  art.washer=washer;

  function skyAtlas(key,source){
   venueAsset(art,key,()=>{
    const g=surface(1536,384);
    g.drawImage(source,0,0,1536,384);
    const sky=wrapSky(g);g.canvas.width=0;
    return sky;
   });
  }
  // Blend a mirrored strip into each end once. A full camera turn then
  // crosses matching edge pixels even when the artwork is not tileable.
  function wrapSky(g){
    const data=g.getImageData(0,0,1536,384).data;
    for(let y=0;y<384;y++)for(let x=0;x<96;x++){
      const alpha=.25*(1+Math.cos(Math.PI*x/96));
      for(let c=0;c<3;c++){
        const i=(1536*y+x)*4+c,j=(1536*y+1535-x)*4+c;
        const delta=(data[j]-data[i])*alpha;
        data[i]+=delta;data[j]-=delta;
      }
    }
    return new Uint32Array(data.buffer);
  }
  skyAtlas('sea',sea);
  art.tropic=tileAtlas(tropic,3);
  for(const [i,rect] of [[0,0,120,124],[120,0,121,124],[242,0,112,124],[354,0,126,124],
    [5,125,108,124],[115,127,127,121],[244,128,111,116],[360,128,119,116],
    [0,252,120,98],[122,250,115,100],[238,249,121,105],[361,246,119,109],
    [10,355,99,125],[128,357,104,123],[233,354,130,126],[367,358,109,122]].entries())
    art.props[68+i]=cut(beach,...rect);
  art.props[84]=washer;
  const actors=[0,1,2,3].map(row=>[0,1,3,4].map(col=>{
    const xs=[0,93,178,257,354,448],ys=[0,111,222,331,448];
    return cut(crew10,xs[col],ys[row],xs[col+1]-xs[col],ys[row+1]-ys[row]);
  }));
  art.people.push([actors[0],actors[1],actors[2],vendor,actors[3]]);
  const [equipment,bros,twins,tiles11,chapters,
    cafe,patrons,derek,beans,hydrant,coffee,
    fans,mods,adminArt,expo,tile13,episode]=await Promise.all([
    'gym.png','bros.png','twins.png','gymtiles.png','chapters.jpg',
    'cafe.png','patrons.png','derek.png','beans.png','hydrant.png','coffee.jpg',
    'fans.png','mods.png','admin.png','expo.png','hall.png','episode.jpg'].map(load));
  for(let i=0;i<16;i++)art.props[85+i]=cut(equipment,i%4*112,(i>>2)*112,112,112);
  art.twins=art.props[101]=twins;
  art.people.push([0,1,2].map(row=>[0,1,2,3].map(col=>cut(bros,col*112,row*112,112,112))));
  art.gymTiles=tileAtlas(tiles11,3);
  $('comic').style.backgroundImage=$('snap').firstElementChild.style.backgroundImage='url('+chapters.src+')';
  art.hydrant=hydrant;
  for(let i=0;i<16;i++)art.props[102+i]=cut(cafe,i%4*112,(i>>2)*112,112,112);
  const locals=[0,1,2,3].map(row=>[0,1,2,3].map(col=>cut(patrons,col*112,row*112,112,112)));
  locals.push([0,1,2,3].map(i=>cut(derek,i%2*192,(i>>1)*192,192,192)));
  art.people.push(locals);
  art.beans=tileAtlas(beans,3);
  art.chapters=chapters.src;art.coffee=coffee.src;
  $('sip').style.backgroundImage=$('air').style.backgroundImage='url('+coffee.src+')';
  for(let i=0;i<16;i++)art.props[118+i]=cut(expo,i%4*112,(i>>2)*112,112,112);
  const cast13=[fans,mods].flatMap(im=>[0,1,2].map(row=>[0,1,2,3].map(col=>cut(im,col*112,row*112,112,112))));
  cast13.push([0,1,2,3].map(i=>cut(adminArt,i%2*192,(i>>1)*192,192,192)));
  art.people.push(cast13);art.episode=episode.src;$('radio').style.backgroundImage='url('+episode.src+')';
  art.hall=tileAtlas(tile13,3);
  const [guests14,props14,queen,villa14,call14,
    staff15,office,atlas15,karen,
    gun,plant,workers16,comic]=await Promise.all([
    'guests14.png','villa.png','queen.png','decor.png','mia.jpg',
    'employees.png','office.png','tower.png','karen.jpg',
    'geyser.png','plant.png','crew.png','works.jpg'].map(load));
  for(let i=0;i<16;i++)art.props[134+i]=cut(props14,i%4*112,(i>>2)*112,112,112);
  art.people.push([0,1,2,3].map(row=>[0,1,2,3].map(col=>cut(guests14,col*112,row*112,112,112))));
  art.queen=queen;art.mia=call14.src;
  $('phone').style.backgroundImage='url('+art.mia+')';
  art.decor=tileAtlas(villa14,3);
  for(let i=0;i<16;i++)art.props[150+i]=cut(office,i%4*112,(i>>2)*112,112,112);
  art.people.push([0,1,2,3].map(row=>[0,1,2,3].map(col=>cut(staff15,col*112,row*112,112,112))));
  art.tower=tileAtlas(atlas15,3);
  art.karen=karen.src;$('liftDoors').style.backgroundImage='url('+karen.src+')';
  art.props[166]=gun;art.works=comic.src;
  art.people.push([0,1,2,3].map(row=>[0,1,2,3].map(col=>cut(workers16,col*112,row*112,112,112))));
  art.plant=tileAtlas(plant,3);
  const [swimmers,flock,park17,summer,
    guest18,party18,props18,walls18,wedding18,bottle18]=await Promise.all([
    'guests17.png','flock.png','park17.png','summer17.jpg',
    'guests18.png','party18.png','props18.png','walls18.png','wedding18.jpg','bottle18.png'].map(load));
  // The artist's frame boundaries vary across rows. Keep each sprite
  // bottom-centred on a common baseline without stretching wide poses.
  function frameAt(sheet,rect){
    const [x,y,right,bottom]=rect,w=right-x,h=bottom-y;
    const g=surface(Math.max(w,112),Math.max(h,112));
    g.drawImage(sheet,x,y,w,h,Math.floor((g.canvas.width-w)/2),g.canvas.height-h,w,h);
    return g.canvas;
  }
  const poolFrames=[
    [[0,0,108,118],[110,0,212,118],[212,0,335,118],[335,0,448,118]],
    [[0,119,110,238],[110,119,217,238],[217,119,334,238],[334,119,448,238]],
    [[0,240,112,346],[112,240,222,346],[222,240,331,348],[331,240,448,348]],
    [[0,350,117,448],[117,350,218,448],[218,350,337,448],[337,350,448,448]]
  ];
  for(let i=0;i<8;i++)art.props[167+i]=frameAt(flock,poolFrames[2+(i>>2)][i%4]);
  art.summer=summer.src;art.slide=copyFrame(summer,512,0,512,512);
  art.people.push([0,1,2,3,4,5].map(row=>[0,1,2,3].map(col=>row<4?cut(swimmers,col*112,row*112,112,112):frameAt(flock,poolFrames[row-4][col]))));
  art.park=tileAtlas(park17,3);
  const weddingFrames=[
    [[0,0,107,105],[110,0,217,105],[217,0,330,107],[331,0,448,107]],
    [[0,108,107,219],[110,108,217,219],[217,107,330,219],[331,108,448,219]],
    [[0,220,94,328],[94,220,197,328],[197,220,316,325],[316,220,448,326]],
    [[0,330,90,448],[90,330,163,448],[163,330,296,448],[296,326,448,448]]
  ];
  for(let i=0;i<16;i++){
    const row=i>>2,col=i%4,ys=[0,112,222,334,448],xs=[0,112,220,334,448];
    art.props[175+i]=frameAt(props18,[xs[col],ys[row],xs[col+1],ys[row+1]]);
  }
  art.people.push(Array.from({length:8},(_,row)=>[0,1,2,3].map(col=>row<4?frameAt(guest18,[[0,112,217,336][col],row*112,[112,217,336,448][col],(row+1)*112]):frameAt(party18,weddingFrames[row-4][col]))));
  art.bottle=bottle18;art.wedding=wedding18.src;
  art.estate=tileAtlas(walls18,3);
  const [crew21,cases,terminal,apron,
    crew22,boats,comic22,hull,
    crew23,gear23,comic23,tiles23,sky23]=await Promise.all([
    'crew21.png','props21.png','terminal21.jpg','walls21.png',
    'crew22.png','props22.png','liner22.jpg','walls22.png',
    'crew23.png','props23.png','gig23.jpg','walls23.png','sky23.jpg'].map(load));
  art.terminal=terminal.src;
  // Bake the departure signage once so the wall renderer only samples pixels.
  art.boards21={};
  for(const [headline,detail] of [['THRASH','DIVE / E'],['RAVE','DIVE / E'],['MUTE','KILL SOUND'],['23','FEEDBACK'],['PORT','< LEAK'],['STBD','LEAK >'],['BOW','PUMP FIRST'],['BAR','PIANO'],['SOS','LIFEBOATS'],['22','MV MISTAKE'],['A7','DR 021'],['B12','DR 021'],['BAGS','< WEST'],['GATES','A7   B12'],['SHOP','EAST >'],['DR 021','CHECK IN']]){
    venueAsset(art.boards21,headline,()=>{
    const g=surface(256,256);
    g.fillStyle='#18223d';g.fillRect(0,0,256,256);
    for(let y=0;y<256;y+=8){g.fillStyle='#10162b';g.fillRect(0,y,256,2)}
    g.fillStyle='#ffba39';g.fillRect(0,42,256,8);g.fillRect(0,192,256,8);
    g.font='900 76px monospace';g.textAlign='center';g.fillText(headline,128,124,228);
    g.font='bold 35px monospace';g.fillStyle='#c5faff';g.fillText(detail,128,169,220);
    return new Uint32Array(g.getImageData(0,0,256,256).data.buffer);
    });
  }
  art.people.push([0,1,2,3].map(row=>[0,1,2,3].map(col=>cut(crew21,col*112,row*112,112,112))));
  for(let i=0;i<16;i++)art.props[191+i]=cut(cases,i%4*112,(i>>2)*112,112,112);
  art.air=tileAtlas(apron,3);
  art.liner=comic22.src;
  skyAtlas('storm',await load('storm22.jpg'));
  art.people.push([0,1,2,3].map(row=>[0,1,2,3].map(col=>cut(crew22,col*112,row*112,112,112))));
  for(let i=0;i<16;i++)art.props[207+i]=cut(boats,i%4*112,(i>>2)*112,112,112);
  art.ship=tileAtlas(hull,4);
  art.gig=comic23.src;
  skyAtlas('festSky',sky23);
  art.people.push([0,1,2,3].map(row=>[0,1,2,3].map(col=>cut(crew23,col*112,row*112,112,112))));
  const bands=[0,112,223,314,448];
  for(let i=0;i<16;i++){
    const row=i>>2;
    art.props[223+i]=cut(gear23,i%4*112,bands[row],112,bands[row+1]-bands[row]);
  }
  art.fest=tileAtlas(tiles23,4);
  for(const [n,key,offset] of [[24,'rail',239],[25,'grave',255]]){
    const [crew,gear,comic,tiles,sky]=await Promise.all(['crew'+n+'.png','props'+n+'.png','gig'+n+'.jpg','walls'+n+'.png','sky'+n+'.jpg'].map(load));
    art[key+'Comic']=comic.src;
    skyAtlas(key+'Sky',sky);
    // Hand-drawn sheets have taller silhouettes on the bottom row.
    const rows=n===24?[0,102,210,311,448]:[0,108,222,325,448];
    const bands=n===24?[0,112,222,328,448]:[0,104,206,288,448];
    art.people.push([0,1,2,3].map(row=>{
      const xs=row===3?(n===24?[0,111,212,332,448]:[0,110,215,333,448]):[0,112,222,336,448];
      return [0,1,2,3].map(col=>cut(crew,xs[col],rows[row],xs[col+1]-xs[col],rows[row+1]-rows[row]));
    }));
    for(let i=0;i<16;i++){
      const j=i>>2;
      art.props[offset+i]=cut(gear,i%4*112,bands[j],112,bands[j+1]-bands[j]);
    }
    art[key]=tileAtlas(tiles,4);
  }
  art.encore=(await load('encore31.jpg')).src;
  art.hellComic=(await load('hell24.jpg')).src;
  const [fiends,relics,night,abyss,skies]=await Promise.all(['demons.png','relics.png','night.png','abyss.png','pit.jpg'].map(load));
  skyAtlas('pitSky',skies);
  const stone=await load('brimstone.jpg');
  art.brim=venueArray(4,i=>{
   const g=surface(256,256);
   g.drawImage(stone,(i&1)*256,(i>>1)*256,256,256,0,0,256,256);
   return new Uint32Array(g.getImageData(0,0,256,256).data.buffer);
  });
  art.abyss=tileAtlas(abyss,4);
  function atlas(image,rows,cols=[]){
    return [0,1,2,3].map(r=>{
      const xs=cols[r]||[0,128,256,384,512];
      return [0,1,2,3].map(c=>cut(image,xs[c],rows[r],xs[c+1]-xs[c],rows[r+1]-rows[r]));
    });
  }
  art.people.push(atlas(fiends,[0,128,256,354,512],[null,null,[0,128,250,384,512],[0,126,252,383,512]]));
  const pieces=atlas(relics,[0,127,255,378,512]).flat().concat(atlas(night,[0,128,255,383,512]).flat());
  pieces.forEach((p,i)=>art.props[283+i]=p);
  const [workers,stock,storeTiles,chapter,cab,nozzle,
    suitors,machines,datingTiles,dateIntro]=await Promise.all([
    'crew26.png','kit26.png','tiles26.png','comic26.jpg','cab26.png','hose26.png',
    'loveCrew.png','loveKit.png','loveWalls.png','love.jpg'].map(load));
  art.people.push(atlas(workers,[0,128,256,384,512],[[0,128,256,382,512],null,[0,128,245,381,512],[0,128,256,382,512]]));
  atlas(stock,[0,128,256,384,512]).flat().forEach((p,i)=>art.props[315+i]=p);
  art.shop=tileAtlas(storeTiles,4);
  art.cab=cab;art.nozzle=nozzle;art.storeComic=chapter.src;
  art.people.push(atlas(suitors,[0,128,256,384,512],[null,[0,128,254,387,512],[0,128,249,386,512],[0,128,256,386,512]]));
  atlas(machines,[0,128,245,384,512]).flat().forEach((p,i)=>art.props[331+i]=p);
  art.dateComic=dateIntro.src;
  art.dateTiles=tileAtlas(datingTiles,4);
  const [exCast,exKit,exWalls,exIntro,
    cast28,kit28,tiles28,intro28,sky28,
    boss29,kit29,tiles29,intro29]=await Promise.all([
    'exes.png','exKit.png','exWalls.png','ex.jpg',
    'tvCast.png','tvKit.png','tvTiles.png','tv.jpg','tvSky.jpg',
    'conBoss.png','conKit.png','conTiles.png','con.jpg'].map(load));
  art.people.push(atlas(exCast,[0,128,254,383,512]));
  atlas(exKit,[0,128,254,383,512]).flat().forEach((p,i)=>art.props[347+i]=p);
  art.exComic=exIntro.src;
  art.exTiles=tileAtlas(exWalls,4);
  art.people.push(atlas(cast28,[0,128,255,383,512]));
  atlas(kit28,[0,128,256,384,512]).flat().forEach((p,i)=>art.props[363+i]=p);
  art.tvComic=intro28.src;
  art.setGate=venueArray(3,i=>texture(copyFrame(tiles28,128,256,128,128),['VILLA','LAGOON','LIVE'][i],['#ff8fd6','#54ffef','#fff584'][i]));
  art.tvTiles=tileAtlas(tiles28,4);
  skyAtlas('tvSky',sky28);
  art.people.push([null,null,null,Array.from({length:4},(_,i)=>cut(boss29,i%2*192,(i>>1)*192,192,192))]);
  atlas(kit29,[0,128,256,384,512]).flat().forEach((p,i)=>art.props[379+i]=p);
  art.conComic=intro29.src;
  art.conTiles=tileAtlas(tiles29,4);
  const sets=await Promise.all(['backlot.png','interiors.png'].map(load));
  sets.forEach((image,j)=>atlas(image,[0,128,256,384,512]).flat().forEach((p,i)=>art.props[395+j*16+i]=p));
  const rigSheet=await load('rig.png');
  for(let i=0;i<4;i++)art.props[427+i]=cut(rigSheet,(i%2)*192,(i>>1)*201,192,i<2?201:183);
  art.rails=venueArray(2,turn=>{
    const pixels=art.conTiles[2].slice();
    for(let y=0;y<256;y++)for(let x=0;x<256;x++){
      const u=turn?y:x,v=turn?x:y;
      const edge=Math.abs(u-128);
      if(edge>68&&edge<82)pixels[y*256+x]=edge<74?0xff635552:0xffefbd77;
      if(edge>91&&edge<106)pixels[y*256+x]=((v+u)>>5)&1?0xff29caff:0xff242128;
    }
    return pixels;
  });
  // Index by the original front frame. Shared actors and visiting delegates
  // use the same side and rear art as in their home venue.
  // Each pair is [venue, type]. Venue 24 denotes the Island camera crew.
  const rosters=[[[0,3],[1,0],[1,1],[1,2],[2,0],[2,1],[2,2],[3,0],[3,1],[3,2],[4,0],[4,1]],[[4,2],[4,4],[5,0],[5,1],[5,2],[6,0],[6,1],[6,2],[6,3],[6,4],[7,0],[7,1]],[[7,2],[7,3],[7,4],[7,5],[7,6],[8,0],[8,1],[8,2],[8,3],[9,0],[9,1],[9,2]],[[9,3],[10,0],[10,1],[10,2],[10,3],[11,0],[11,1],[11,2],[11,3],[11,4],[11,5],[12,0]],[[12,1],[12,2],[12,3],[12,4],[12,5],[12,6],[13,0],[13,1],[13,2],[13,3],[14,0],[14,1]],[[14,2],[14,3],[15,0],[15,1],[15,2],[15,3],[16,0],[16,1],[16,2],[16,3],[17,0],[17,1]],[[17,2],[17,3],[19,0],[19,1],[19,2],[19,3],[20,0],[20,1],[20,2],[20,3],[21,0],[21,1]],[[21,2],[21,3],[22,0],[22,1],[22,2],[22,3],[23,3],[24,0],[24,1],[24,2]]];
  const [heckle,infernal,ego]=await Promise.all(['heckle.png','infernal.png','ego.png'].map(load));
  art.ego=ego;
  const drums=await load('drums.png');
  art.drums=Array.from({length:6},(_,i)=>cut(drums,(i%3)*112,i<3?0:112,112,112));
  art.reactions=new Map();
  for(const [venue,sheet,edges] of [[0,heckle,[0,96,191,288]],[18,infernal,[0,96,195,270,384]]]){
   for(let row=0;row<edges.length-1;row++){
    const frames=art.people[venue][row];
    art.reactions.set(frames,[0,1,2,3].map(col=>cut(sheet,col*96,edges[row],96,edges[row+1]-edges[row])));
   }
  }
  art.turns=new Map();
  const turns=await Promise.all(Array.from({length:10},(_,i)=>load('turn'+i+'.png')));
  for(let i=0;i<10;i++){
    const sheet=turns[i];
    if(i<8){
      rosters[i].forEach(([v,r],j)=>{
        const front=v===24?art.props[408+r]:art.people[v][r][0];
        art.turns.set(front,{sheet,side:j,back:j+12,passing:i*12+j});
      });
    }else{
      const cast=art.people[i===8?0:18];
      for(let r=0;r<(i===8?3:4);r++)
        art.turns.set(cast[r][0],{sheet,side:r*4,back:r*4+3,full:true});
    }
  }
  const [crewSheet,studio,agencyStaff]=await Promise.all(['rescue.webp','studio39.webp','casting39.webp'].map(load));
  const [castAtlas,walkAtlas]=await Promise.all(['motion40c.webp','steps40c.webp'].map(load));
  art.motionC=Array.from({length:64},(_,r)=>[0,1,2,3].map(c=>{
    const size=r<40?128:96;
    const frame=cut(r<40?castAtlas:walkAtlas,size*c,size*(r<40?r:r-40),size,size);
    frame.baseGap=0; // atlas cells are trimmed and bottom aligned
    return frame;
  }));
  art.insets=tileAtlas(await load('venues40b.webp'),5);
  art.venues=tileAtlas(await load('venues40.webp'),5);
  art.special=atlas(await load('crew40.webp'),[0,128,256,384,512]);
  art.studio=tileAtlas(studio,4);
  const rescuePoses=await load('crewIdle.webp');
  art.rescue=Array.from({length:8},(_,i)=>cut(rescuePoses,(i%4)*160,i<4?0:192,160,192));
  art.people[24]=atlas(agencyStaff,[0,128,256,384,512]);
  for(let i=0;i<8;i++)art.props[431+i]=cut(crewSheet,(i%4)*224,i<4?0:231,224,i<4?231:217);
  // World sprites can sample the atlas directly. Only extract standalone
  // canvases for the weapon and projectile paths that require them.
  art.propFrames=art.props.slice();
  for(let i=0;i<art.props.length;i++){
   const rect=art.props[i];
   if(!rect?.sheet)continue;
   const install=()=>Object.defineProperty(art.props,i,{enumerable:true,configurable:true,get(){
    const image=copyFrame(rect.sheet,rect.x,rect.y,rect.width,rect.height);
    if(art.turns.has(rect))art.turns.set(image,art.turns.get(rect));
    Object.defineProperty(art.props,i,{value:image,configurable:true,enumerable:true});
    activeTiles.push(()=>{art.turns.delete(image);image.width=0;install()});
    return image;
   }});
   install();
  }
  const smash=await load('smash.png'),rows9=[0,105,215,343,448];
  warmImages.clear();
  art.smash=rows9.slice(0,4).map((y,j)=>[0,1,2,3].map(i=>copyFrame(smash,112*i,y,112,rows9[j+1]-y)));
}
// Short searches use the last observed position. Closed gates and intact cover
// are impassable, and enemies never get the player's new position through a wall.
const parent=new Int16Array(4096),queue=new Int16Array(4096),solid=new Uint8Array(4096);
const cellOf=a=>(a.y|0)*64+(a.x|0);
function refreshCover(){
  solid.fill(0);
  for(const p of props)if(p.r>.1&&!p.aircast&&solidProp(p))solid[cellOf(p)]=1;
}
function route(e){
  const start=cellOf(e),goal=e.goal;
  if(start===goal)return goal;
  parent.fill(-1);parent[start]=start;queue[0]=start;
  let head=0,tail=1;
  while(head<tail){
    const c=queue[head++];
    for(const n of [c+1,c-1,c+64,c-64]){
      if(parent[n]!==-1||sectors&&edgeRise(c,n)>.255||map[n>>6]?.[n&63]!=='.'||(solid[n]&&n!==goal))continue;
      parent[n]=c;
      if(n===goal){
        let step=n;
        while(parent[step]!==start)step=parent[step];
        return step;
      }
      queue[tail++]=n;
    }
  }
  return -1;
}
function pursue(e,dt){
  if(e.goal==null||clock>e.until||e.foam>0)return;
  if(clock>=e.repath||e.nextCell==null){
    e.nextCell=route(e);e.repath=clock+.32;
  }
  if(e.nextCell<0)return;
  const x=(e.nextCell&63)+.5-e.x,y=(e.nextCell>>6)+.5-e.y,d=Math.hypot(x,y);
  if(d<.09){
    if(e.nextCell===e.goal)e.goal=null;
    e.nextCell=null;return;
  }
  const pace=dt*(e===stats.mia||e===guru?1:balance[difficulty].pace)*(e.type===2?.91:1.36)/d;
  e.age+=dt;
  const oldX=e.x,oldY=e.y;
  move(e,x*pace,y*pace,.17);
  if(oldX===e.x&&oldY===e.y)move(e,-y*pace*e.side,x*pace*e.side,.17);
}
function behindCover(e,dx,dy,d){
  for(const p of cover){
    if(!p.durability)continue;
    const x=p.x-player.x,y=p.y-player.y,t=(x*dx+y*dy)/d;
    if(t>0&&t<d&&Math.abs(x*dy-y*dx)<p.r*d&&(!sectors||feet(player)+.64+(feet(e)-feet(player))*t/d<feet(p)+p.h))return true;
  }
  return false;
}
const cover=[],drops=[],clouds=[];
let stats,chain,chainUntil,blind;
function dressCover(){
  if(level>=9){cover.length=0;cover.push(...props.filter(p=>p.durability));refreshCover();return}
  const locations=[
    [[14,34],[15,34],[7,24],[7,16],[19,24],[25,20],[28,11],[20,8]],
    [[15,25],[20,27],[9,25],[6,14],[20,15],[26,17],[14,8],[23,34]],
    [[17,14],[8,22],[3,12],[7,11],[29,16],[30,6],[20,9],[25,24]],
    [[17,24],[21,22],[7,23],[9,14],[31,18],[34,24],[20,5],[35,9]],
    [[19,35],[25,30],[8,35],[8,26],[41,34],[36,22],[7,16],[9,6]],
    [[18,31],[24,29],[8,28],[5,20],[31,26],[35,22],[15,9],[26,4]],
    [[19,37],[20,37],[21,37],[31,34],[23,29],[24,29],[6,27],[7,27],[34,24],[34,23],[17,9],[27,9]],
    [[17,41],[28,34],[9,36],[6,41],[11,26],[19,24],[29,25],[41,19],[43,28],[38,40],[19,10],[29,10]],
    [[16,36],[22,32],[26,39],[6,38],[9,28],[18,26],[27,19],[38,28],[41,33],[19,6],[27,6]]
  ];
  cover.length=0;
  for(const [x,y] of locations[level]){
    const p=prop(64,x,y,[.83,.96,1.12,.96,.83,.85,.97,.98,.89][level],.39);
    if(level===8)p.skin=[139,140,141,137][cover.length%4];
    if(level===7)p.skin=[124,120,121,125][cover.length%4];
    if(level===6){p.skin=[105,107,105,115][cover.length%4];p.h=p.skin===107?1.3:.85}
    p.durability=2;cover.push(p);
  }
  if(level>=3&&level<=5)cover.push(...props.filter(p=>p.cart||p.rack||p.task&&p.durability));
  if(level===6)cover.push(...props.filter(p=>p.boiler));
  if(level===8)for(const t of props){
    if(t.relay)t.durability=8;
    if(t.relay||t.aircast)cover.push(t);
  }
  refreshCover();
}
function scatter(x,y,height,count,color){
  for(let i=0;i<count && drops.length<144;i++){
    const angle=Math.random()*Math.PI*2,v=.42+Math.random()*1.58;
    drops.push({x,y,height,vx:v*Math.cos(angle),vy:v*Math.sin(angle),vz:.45+Math.random()*2.2,
      life:.25+Math.random()*.36,color:i%4?color:'#fffde5',drop:true});
  }
}
// Rolling props use bounded substeps and stop at walls or occupied scenery.
function rollAisle(a,dt){
 const distance=dt*7,steps=Math.ceil(distance/.12);
 for(let i=0;i<steps;i++){
  const x=a.x+a.dx*distance/steps,y=a.y+a.dy*distance/steps;
  if(!stepOK(a,x,y)||tile(x+a.dx*.32,y+a.dy*.32)!=='.'||
     props.some(b=>b!==a&&!b.used&&b.r>.1&&Math.hypot(x-b.x,y-b.y)<b.r+.24)){
   if(a.barCart)for(let j=-2;j<=2;j++)fizz(a.x+j,a.y);
   if(a.trolley)for(let j=-1;j<=1;j++)fizz(a.x+j*a.dy,a.y+j*a.dx);
   a.used=true;a.rolling=false;stats.rolling--;scatter(a.x,a.y,.6,18,'#ffd352');window.sfx.play('metal',a);return;
  }
  a.x=x;a.y=y;
  for(const e of enemies)if(e!==guru&&e.hp>0&&Math.abs(x-e.x)<.86&&Math.abs(y-e.y)<.86&&clearLine(a,e)){
   if(a.raft||a.trolley||a.barCart||a.lostBag){e.launch=true;e.ring=0}
   soak(e,16,3);scatter(e.x,e.y,.45,10,'#ffe965');
  }
 }
}
function crumble(p,force){
  if(p.rack&&!cards){tell('RUN THE LOCKERS FIRST');return}
  if(p.dj&&guru.phase!==2)return;
  if(!p.durability)return;
  p.durability=Math.max(0,p.durability-force);
  if(!p.durability)fragments(p);
  if(p.drum)return rupture(p);
  if(p.camera){
   if(!p.durability){p.used=true;p.r=0;stats.broken++;refreshCover();window.sfx.play('glass',p);tell('CAMERA OFFLINE')}
   return;
  }
  if(p.boiler||p.printer){
    const ink=p.printer?'#eceaff':'#ffe0a7';
    scatter(p.x,p.y,.9,p.durability?10:54,ink);
    if(p.durability){window.sfx.play('splat',p);return}
    p.used=true;p.r=0;stats.broken++;refreshCover();window.sfx.play('burst',p);
    for(const e of enemies)if(e!==guru&&e.hp>0&&Math.hypot(e.x-p.x,e.y-p.y)<5&&clearLine(p,e)){
     e.stun=3;e.wind=0;
     if(p.boiler)e.launch=true;
     soak(e,p.boiler?14:5,3);
    }
    if(p.printer){
     for(const a of cover)if(a.security&&floorAt(a)===floorAt(p))a.scan=0;
     stats.jamFloor=floorAt(p);stats.jamUntil=clock+12;stats.alarm=0;
     tell('ROXY / PC LOAD THIS, ARSEHOLE.');
    }else{
     if(level===10){stats.swell={x:p.x,y:p.y,at:clock};tell('ROXY / NOW THAT IS A POWER SHOWER.');return}
     if(cards===1)stats.hot=Math.min(42,stats.hot+5);
     tell('ROXY / EXTRA SHOT? SAY WHEN.');
    }
    return;
  }
  if(p.feedback){
    if(p.durability){window.sfx.play('metal',p);return}
    p.used=true;p.r=0;stats.broken++;refreshCover();cabinetBlast(p);return;
  }
  if(p.raft||p.trolley||p.lostBag||p.barCart){
    scatter(p.x,p.y,.7,16,p.raft?aqua:'#ffaad2');
    if(p.durability)return;
    stats.broken++;stats.rolling=(stats.rolling||0)+1;
    p.rolling=p.parcel=true;p.r=0;refreshCover();
    if(p.barCart){
     p.dx=stats.roll<0?-1:1;p.dy=0;
     window.sfx.play('glass',p);tell('ROXY / OPEN BAR. GET THE FUCK OUT THE WAY.');
    }else if(p.lostBag){
     window.sfx.play('launch',p);tell('ROXY / YOUR EMOTIONAL BAGGAGE HAS ARRIVED.');
    }else if(p.raft){
     p.dx=0;p.dy=1;window.sfx.play('squeak',p);
     tell('ROXY / YOUR UBER IS INFLATABLE.');
    }else{
     miaRage(15);window.sfx.play('launch',p);tell('ROXY / I SAID A SMALL FUCKING SLICE.');
    }
    return;
  }
  if(p.cart||p.rack){
    scatter(p.x,p.y,.73,14,'#ffd352');window.sfx.play('metal',p);
    if(p.durability)return;
    stats.broken++;p.r=0;refreshCover();
    stats.rolling=(stats.rolling||0)+(p.rack?2:1);
    if(p.rack){
     credit(2,'ROXY / RERACK THESE, DICKHEAD.');
     for(const x of [35,36])Object.assign(prop(96,x,14,.56,0),{rolling:true,dx:0,dy:1,parcel:true});
    }else{
     p.rolling=p.parcel=true;tell('ROXY / CLEANUP IN AISLE FUCK YOU.');
    }
    return;
  }
  if(p.aircast){
    scatter(p.x,p.y,.8,10,aqua);
    if(!p.durability){
      p.bob=0;p.id=429;p.h=.54;p.r=0;stats.broken++;
      tell('DRONE DOWN / GRAB TAPE');window.sfx.play('shatter',p);saveRun();
    }
    return;
  }
  if(level===4&&p.task&&p.bit===1){
    scatter(p.x,p.y,.8,24,aqua);
    if(!p.durability){
      p.r=0;stats.broken++;credit(1,'LAGOON OPEN / E ON FLAMINGO');refreshCover();
      for(const e of enemies)if(e!==guru&&e.hp>0&&Math.hypot(e.x-p.x,e.y-p.y)<7&&clearLine(p,e)){
        e.stun=3;scatter(e.x,e.y,.6,12,aqua);soak(e,4,0);
      }
    }
    return;
  }
  if(level>=9){
    scatter(p.x,p.y,.73,p.durability?9:38,p.pane?'#8ffaff':'#ffba73');
    if(p.durability){window.sfx.play('splat',p);return}
    p.id=67;p.r=0;p.used=!!p.pane;stats.broken++;refreshCover();
    window.sfx.play(p.pane?'glass':'metal',p);
    if(p.pane&&level!==9)window.sfx.reaction(205,290);
    if(p.pane){stats.panes=(stats.panes||0)+1;if(level===9)window.sfx.call(221)}
    if(p.shred){
      stats.files=(stats.files||0)+1;
      if(stats.files===2)credit(4,'FILES SAVED / TAKE THE LIFT');
      else tell('SHREDDERS 1/2');
      window.sfx.call(234);
    }
    if(p.tank&&!stats.leak){
     stats.leak=true;credit(4);window.sfx.call(262);stats.swell={x:p.x,y:p.y,at:clock};
     tell('ROXY / THE FISH HAVE FILED A COMPLAINT.');saveRun();
    }
    if(p.shock)tell('POWER CUT');
    if(p.radioRig){
      stats.cutFeed=true;room(16,17,16,19);room(22,29,26,29);room(17,13,17,15);
      tell('FEED CUT / BALCONY EAST');window.sfx.play('glass',p);saveRun();
    }
    if(level===12){
      miaRage(14);
      if(p.skin===175)window.sfx.call(295);
      if(p.skin===180)window.sfx.call(303);
      if(p.skin===176)fizz(p.x,p.y);
      if(p.skin===177)window.sfx.play('pump',p);
    }
    if(p.security){
      p.scan=0;const f=floorAt(p);
      if(f===0&&!cover.some(q=>q.security&&q.durability&&floorAt(q)===f))credit(1<<f,'CCTV DOWN / LIFT CLEARED');
      else tell('ALARM DISABLED');
    }
    return;
  }
  if(p.relay){
    scatter(p.x,p.y,.8,18,'#ff50df');
    if(!p.durability){
      p.id=147;p.r=0;stats.broken++;stats.offline=(stats.offline||0)+1;credit(p.bit);
      refreshCover();window.sfx.play('metal',p);stats.jammed=clock+7;tell('DRONE JAMMED / 7S');
    }else window.sfx.play('splat',p);
    return;
  }
  p.id=p.durability?65:66;
  scatter(p.x,p.y,.63,p.durability?9:28,['#6aff88','#bffffc','#ffae37','#ff70c7','#8affa4','#ff58d7','#ffd387','#fe65f0','#52eeff'][level]);
  if(p.durability){window.sfx.play('splat',p);return}
  p.broken=clock;stats.broken++;refreshCover();
  window.sfx.play(['glass','slap','metal','glass','glass','slap','glass','glass','glass'][level],p);
  if(level===6){
    for(const other of cover)if(other.durability&&Math.hypot(other.x-p.x,other.y-p.y)<1.42)crumble(other,2);
    for(const e of enemies)if(e!==guru&&e.hp>0&&Math.hypot(p.x-e.x,p.y-e.y)<1.75&&clearLine(p,e))soak(e,3,3);
  }
  if(level===5)for(const e of enemies){
    if(e.hp>0&&Math.hypot(e.x-p.x,e.y-p.y)<2.4&&clearLine(p,e))soak(e,5,3);
  }
  remark(0);
}
function effectsStep(dt){
  washStep(dt);evaporate(dt);
  for(const a of wetMarks)a.age+=dt;
  while(wetMarks.length&&wetMarks[0].age>=1.8)wetMarks.shift();
  // Critically damped return, with a separate impulse for each receiver.
  const rate=slot===1||slot===3?14:22,k=kickSpeed+rate*kickOffset,decay=Math.exp(-rate*dt);
  kickSpeed=(kickSpeed-rate*k*dt)*decay;
  kickOffset=(kickOffset+k*dt)*decay;
  for(const p of cover)if(p.id===66&&clock-p.broken>.15)p.id=67;
  for(let i=drops.length-1;i>=0;i--){
    const a=drops[i];a.life-=dt;
    if(a.material===2)a.vx=Math.sin(a.life*16)*1.2;
    const old=feet(a);
    a.x+=dt*a.vx;a.y+=dt*a.vy;a.height+=old-feet(a)+a.vz*dt;a.vz-=dt*(a.material===2?5:8);
    if(a.bounce&&a.height<0&&a.vz<0&&a.height>-.3){
      a.bounce=false;a.height=.01;a.vz*=-.38;a.vx*=.56;a.vy*=.56;
    }
    if(a.life<=0||a.height<0||tile(a.x,a.y)!=='.')drops.splice(i,1);
  }
  blind-=dt;
  for(let i=clouds.length-1;i>=0;i--){
    const a=clouds[i];a.life-=dt;
    if(a.life<=0){clouds.splice(i,1);continue}
    if(Math.hypot(a.x-player.x,a.y-player.y)<.93&&clock>=stats.nextMist&&clearLine(a,player)){
      stats.nextMist=clock+.82;damage(4);mist=.37;if(level!==4)window.sfx.quip(24);
    }
  }
}
function drawEffect(a){
  const s=focal/a.z,x=w/2+((a.y-player.y)*cos-(a.x-player.x)*sin)*s;
  if(x<0||x>=w||depth[x|0]<a.z)return;
  if(a.drop){
    const r=clamp(s*.017,1,5);
    const y=horizon+(eye-feet(a)-a.height)*s;
    if(!sectors||screenZ[(x|0)*h+(y|0)]>=a.z-.03){
      if(a.shard){
       ctx.save();ctx.translate(x,y);ctx.rotate(a.life*(a.material===2?5:17)+a.vx);
       if(a.material===1){
        ctx.fillStyle=a.color;ctx.beginPath();ctx.moveTo(-r,-2*r);ctx.lineTo(1.6*r,0);ctx.lineTo(0,r*3);ctx.fill();
        box(-r,-2*r,r,r,paper);
       }else if(a.material===2){
        box(-2*r,-r,4*r,3*r,paper);box(-r,0,2*r,.5*r,ink);
       }else{
        box(-2*r,-r,4*r,2*r,a.material===3?'#8093b1':a.color);
        box(-2*r,-r,3*r,.55*r,a.material===3?paper:'#ffe499');
       }
       ctx.restore();
      }
      else box(x,y,r,r*(1.25+Math.min(2,Math.abs(a.vz)*.4)),a.color);
    }
    return;
  }
  ctx.globalAlpha=Math.min(.19,a.life*.19);
  for(let i=0;i<12;i++){
    const t=clock+i*2.4;
    ctx.fillStyle=i%2?'#ee67fb':'#ffb6f3';
    ctx.beginPath();ctx.arc(x+Math.cos(t)*s*.57,horizon+s*(eye-.64-feet(a)+.36*Math.sin(t*.59)+.12),s*.29,0,7);ctx.fill();
  }
  ctx.globalAlpha=1;
}
function clearLine(a,b){
  const dx=b.x-a.x,dy=b.y-a.y,n=Math.ceil(Math.hypot(dx,dy)*16);
  const za=sectors?feet(a):0,zb=sectors?feet(b):0;
  for(let i=1;i<n;i++){
    const t=i/n,x=a.x+dx*t,y=a.y+dy*t;
    if(tile(x,y)!=='.'||sectors&&zAt(x,y)>za*(1-t)+zb*t+.64)return false;
  }
  return true;
}
// Book of Burn. Dossier indices are shared by the three banks of recorded lines.
const burns=[
 "Your hat's doing all the flirting.",
 "Did those legs come free with the torso?",
 "I've seen automatic doors with more authority.",
 "Which of your followers is your mum?",
 "How far down is your portfolio?",
 "Do you ever shut the fuck up?",
 "Your ex left a five star review. For the locksmith.",
 "Are the horns included in your height?",
 "Then where's the gentleman?",
 "You skipped leg day again, didn't you?",
 "Even your badge says temporary.",
 "Both your viewers just left.",
 "You paid real money for that?",
 "The mute button's your best feature.",
 "Oh, sweetheart. I kept the screenshots.",
 "Six foot two? Horns don't count.",
 "Your mum wrote your dating profile.",
 "That personal best was in kilograms of bullshit.",
 "Your supervisor's a traffic cone.",
 "I've seen the invoice for those followers.",
 "Your bank declined a free trial.",
 "Your podcast has a restraining order from Spotify.",
 "Even your apology was copy and paste.",
 "Hell called. You're on probation.",
 "That sounded better in my head.",
 "I'm out of patience. And you're out of luck!"
];
const dossiers=[
 ['THE GENTLEMAN',1,'My hat gets more dates than you.','The hat has its own dating account.','His mum manages the account.'],
 ['THE FLEX',130,'Do you even lift?','He takes the lift down one step.','The spotter did all the work.'],
 ['THE BADGE',171,'Do you know who I am?','His lanyard still says VISITOR.','Three cones outrank him.'],
 ['THE FEED',131,'Keep talking. This is great content.','His view count drops when he talks.','Bulk order for ten thousand fans.'],
 ['THE INVESTOR',153,'Have fun staying poor.','He turned off transaction alerts.','A rejection letter from a free app.'],
 ['THE EXPERT',146,'You’re taking me out of context.','He interviews his own reflection.','His entire audience shares a password.'],
 ['THE EX',429,'I never said that.','He deletes his messages mid-argument.','Same apology sent to eleven women.'],
 ['THE INFERNAL',425,'I’m taller in person.','He measures himself in full regalia.','Even the underworld has HR.']
];
const personaMap=['0155','0645','0325','4525','1325','131','5450','503512','0354','252','241','135','603','231','251','315','251','705','777','214','103','6666','3333','253',"3514"];
const headliners=[,,,,1,,5,2,,2,2,1,6,2,2,3,2,7,7,2,0,6,3,5];
const scraps=['Karaoke signup','Laundry label','Backstage rider','Refund slip','Villa register','Lifting log','Sponsor email','Moderator chat','Bot invoice','Staff memo','Safety audit','Height chart','Deleted vows','Overweight luggage','Crew report','Stream analytics','Ticket fine','Burial plot','Infernal contract','Shift roster','Match history','Backup phone','Viewer ledger','Speaker contract',"Casting call"];
// R43A. Legacy keys stay readable. Each new record has its own integrity check.
// The previous good record is retained independently of the current write.
const vault=(()=>{
 const shadow='drenched.previous.',undo='drenched.undo43',pending='drenched.pending43';
 const slot=/^drenched\.(?:r12|r32\.(?:glass|plus|rush|daily|fury))\.(\d|1\d|2[0-4])$/;
 const allowed=/^drenched\.(?:preferences\.17|burn\.1|soundcheck\.seen|mode|badge\.[A-Z0-9 +!'-]{1,48}|(?:r12\.|r32\.(?:glass|plus|rush|daily|fury)\.)(?:last|manosphere|island|ex|dating|warehouse)|(?:r32\.(?:glass|plus|rush|daily|fury)\.)?best\.(?:\d{4}-\d\d-\d\d\.)?(?:\d|1\d|2[0-4])\.[012])$/;
 const ours=k=>slot.test(k)||allowed.test(k);
 const object=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
 const num=(x,a,b)=>Number.isFinite(x)&&x>=a&&x<=b;
 const whole=(x,a,b)=>Number.isInteger(x)&&num(x,a,b);
 const gear=x=>whole(x,1,8191)&&(x&1);
 const point=p=>object(p)&&num(p.x,-128,128)&&num(p.y,-128,128);
 const dimensions=[[43, 34], [40, 35], [29, 37], [34, 39], [43, 46], [37, 41], [44, 45], [48, 49], [46, 47], [62, 62], [44, 43], [49, 49], [49, 49], [55, 55], [61, 39], [53, 53], [62, 35], [48, 47], [61, 55], [62, 57], [61, 57], [61, 61], [62, 58], [63, 63], [50, 49]];
 const fallback=new Map(),baseline=new Map(),recovered=new Set(),bad=new Set();
 let storage,reason='',blocked=false;
 function check(ok){if(!ok)throw Error('Invalid or incompatible Drenched data')}
 function hash(text){
  let v=2166136261;
  for(let i=0;i<text.length;i++)v=Math.imul(v^text.charCodeAt(i),16777619);
  return (v>>>0).toString(16);
 }
 function pack(text){return 'D43:'+hash(text)+':'+text}
 function unpack(raw){
  if(!raw.startsWith('D43:'))return raw;
  const i=raw.indexOf(':',4),text=raw.slice(i+1);
  check(i>4&&hash(text)===raw.slice(4,i));return text;
 }
 function inspect(o,depth=0){
  check(depth<32);
  if(typeof o==='number')check(Number.isFinite(o));
  if(typeof o==='string')check(o.length<8192);
  if(!o||typeof o!=='object')return;
  for(const k of Object.keys(o)){
   check(!['__proto__','prototype','constructor'].includes(k));
   inspect(o[k],depth+1);
  }
 }
 function validate(k,text){
  check(ours(k)&&typeof text==='string'&&text.length<1500000);
  if(k.endsWith('.mode'))return check(/^(story|plus|glass|rush|fury|daily)$/.test(text));
  if(k.includes('.best.'))return check(/^\d{1,10}$/.test(text));
  if(k.endsWith('.last'))return check(/^(\d|1\d|2[0-4])$/.test(text));
  if(k.includes('.badge.')||k.endsWith('.seen'))return check(text==='1');
  const r=JSON.parse(text);check(object(r));inspect(r);
  if(k==='drenched.preferences.17'){
   for(const [id,v] of Object.entries(r)){
    if(['sense','music','effects','voices','difficulty'].includes(id)){
     const [lo,hi]=id==='sense'?[2,25]:id==='difficulty'?[0,2]:[0,100];
     check(/^\d{1,3}$/.test(String(v))&&whole(+v,lo,hi));
    }else check(['motion','invert','centreAudio','largeText','contrast','autorefill','periodic','cleanHud','soundText','opaque','bigSight','steady','toggleMap'].includes(id)&&typeof v==='boolean');
   }
   return;
  }
  if(k.endsWith('.burn.1')){
   check(object(r.tested)&&object(r.proof)&&Object.values(r.proof).every(v=>whole(v,0,7)));
   for(const f of ['grudges','trials','mic','visited'])check(r[f]===undefined||object(r[f]));
   for(const t of Object.values(r.trials||{}))check(object(t)&&Array.isArray(t.tests));
   for(const g of Object.values(r.grudges||{}))check(object(g));
   if(r.takes!==undefined){
    check(Array.isArray(r.takes)&&r.takes.length<=12);
    for(const t of r.takes){
     check(object(t)&&whole(t.venue,0,24)&&Array.isArray(t.parts)&&t.parts.length<=32);
     for(const p of t.parts)check(object(p)&&typeof p.bank==='string'&&/^[a-zA-Z0-9]+$/.test(p.bank)&&whole(p.part,0,512));
    }
   }
   return;
  }
  check(gear(r.inventory)&&whole(r.difficulty,0,2));
  const match=slot.exec(k);if(!match)return;
  const n=+match[1];
  check(r.version===12&&r.level===n);
  if(k.includes('.daily.'))check(/^\d{4}-\d\d-\d\d$/.test(r.day));
  if(!Object.hasOwn(r,'player')){
   check(Object.keys(r).every(k=>['inventory','difficulty','savedAt','version','level','ward','day'].includes(k)));
   return;
  }
  const p=r.player,[rows,cols]=dimensions[n];
  check(point(p)&&num(p.hp,.000001,100)&&num(p.ammo,0,1000)&&Number.isFinite(p.dir)&&Number.isFinite(p.pitch));
  check(object(r.stats)&&Array.isArray(r.props)&&r.props.length<=4096&&r.props.every(point));
  check(Array.isArray(r.enemies)&&r.enemies.length>0&&r.enemies.length<=1024&&r.enemies.every(e=>point(e)&&whole(e.type,0,32)));
  check(Array.isArray(r.secrets)&&r.secrets.every(point)&&Array.isArray(r.tanks)&&whole(r.slot,0,12));
  check(r.tanks.length>=7&&r.tanks.length<=13&&r.tanks.every(v=>num(v,0,1000))&&num(r.clock,0,1e10));
  // Outdated layouts are handled by readSlot's original venue migrations.
  if(!Object.hasOwn(r,'savedAt')){
   // Legacy checkpoints lack a timestamp. Original layouts are migrated by
   // readSlot. Full current maps must still be structurally sound.
   if(!r.stats.r20||n===24&&!r.stats.studio||n>=16&&!r.stats.revised)return;
  }
  check(gear(r.entryGear)&&num(r.stats.elapsed,0,1e10)&&(!Object.hasOwn(r,'savedAt')||whole(r.savedAt,1,Number.MAX_SAFE_INTEGER)));
  check(Array.isArray(r.map)&&r.map.length===rows&&r.map.every(row=>Array.isArray(row)&&row.length===cols&&row.every(t=>typeof t==='string'&&/^[.1234SRXGB]$/.test(t))));
  check(r.map[Math.floor(p.y)]?.[Math.floor(p.x)]==='.');
  for(const field of ['ice','slicks'])if(r.stats[field]!=null)check(Array.isArray(r.stats[field]));
  for(const e of r.enemies){
   if(e.origin!=null)check(whole(e.origin,0,24));
   if(e.regular)check(object(e.regular)&&object(e.regular.file));
  }
  if(n===18)check(object(r.stats.hot)&&object(r.stats.cold));
  if(n===14)check(Array.isArray(r.stats.flood));
  if(n===17)check(r.enemies.some(e=>e.type===3));
 }
 function valid(k,raw){
  if(raw==null)return null;
  try{const value=unpack(raw);validate(k,value);return value}catch{return null}
 }
 function warn(msg){reason=msg;$('saveNote').textContent=msg}
 function raw(k){try{return storage?.getItem(k)??null}catch{return null}}
 function disk(k,value){
  if(value===null)storage.removeItem(k);else storage.setItem(k,value);
  check(storage.getItem(k)===value);
 }
 function read(k){
  if(fallback.has(k))return fallback.get(k);
  const current=raw(k);
  if(!baseline.has(k))baseline.set(k,null);
  const value=valid(k,current);
  if(value!==null){recovered.delete(k);bad.delete(k);return value}
  const previous=valid(k,raw(shadow+k));
  if(previous!==null)recovered.add(k);
  else if(current!==null)bad.add(k);
  return previous;
 }
 function write(k,value){
  try{
   const text=value===null?null:String(value);
   if(text!==null)validate(k,text);
   const old=raw(k);
   if(!baseline.has(k))baseline.set(k,null);
   try{
    if(blocked||raw(pending)||baseline.get(k)!==old)throw Error('conflict');
    if(old!==null&&valid(k,old)!==null&&text!==null&&unpack(old)!==text){
     // Do not replace a useful recovery point with a duplicate pause save.
     if(!slot.test(k)||unpack(old).replace(/"savedAt":\d+,/,'')!==text.replace(/"savedAt":\d+,/,''))disk(shadow+k,old);
    }
    if(text===null)disk(shadow+k,null);
    const next=text===null?null:pack(text);
    if(next!==old||!storage)disk(k,next);
    baseline.set(k,next);fallback.delete(k);bad.delete(k);recovered.delete(k);
    if(!fallback.size&&reason!=='Interrupted import rolled back')reason='';
    return true;
   }catch(e){
    fallback.set(k,text);
    warn(e.message==='conflict'?'Another tab changed saves. Export before reloading.':'Session only • storage unavailable or full. Export before closing.');
    return false;
   }
  }catch{warn('Checkpoint rejected • previous save retained');return false}
 }
 function keys(){
  const result=new Set(fallback.keys());
  if(storage)for(let i=0;i<storage.length;i++){
   let k=storage.key(i);
   if(k.startsWith(shadow))k=k.slice(shadow.length);
   if(ours(k))result.add(k);
  }
  return result;
 }
 function snapshot(){
  const data={};
  for(const k of keys()){const v=read(k);if(v!==null)data[k]=v}
  for(const [k,v] of fallback){
   const m=slot.exec(k);
   if(m&&v!==null)data[k.slice(0,-m[1].length)+'last']=m[1];
  }
  return data;
 }
 function encode(data){
  const payload=JSON.stringify({time:Date.now(),data});
  return JSON.stringify({game:'Drenched',version:1,checksum:hash(payload),payload});
 }
 function decode(text){
  check(typeof text==='string'&&text.length<=16*1024*1024);
  const file=JSON.parse(text);
  check(file.game==='Drenched'&&file.version===1&&typeof file.payload==='string'&&hash(file.payload)===file.checksum);
  const {data,time}=JSON.parse(file.payload);
  check(object(data)&&whole(time,1,Number.MAX_SAFE_INTEGER)&&Object.keys(data).length>0);
  for(const [k,v] of Object.entries(data))validate(k,v);
  return {data,time};
 }
 // Keep a complete undo image until the next import. The marker is written
 // before touching live keys. Reload rolls back an interrupted installation.
 function install(data){
  for(const k of keys()){disk(shadow+k,null);disk(k,null)}
  for(const [k,v] of Object.entries(data))disk(k,pack(v));
 }
 function rollback(){
  const {data}=decode(storage.getItem(undo));
  install(data);disk(pending,null);baseline.clear();
  for(const k of keys())baseline.set(k,raw(k));
 }
 function replace(data){
  check(storage&&!blocked&&!raw(pending));
  const before=snapshot();
  for(const [k,v] of baseline)check(raw(k)===v);
  const backup=encode(Object.keys(before).length?before:{'drenched.mode':'story'});
  decode(backup);disk(undo,backup);disk(pending,'1');
  try{install(data);disk(pending,null)}
  catch(e){try{rollback()}catch{blocked=true}throw e}
 }
 try{
  storage=window.localStorage;
  if(raw(pending)){rollback();reason='Interrupted import rolled back'}
  // Observe the starting revision even for venues not opened yet.
  for(const k of keys())baseline.set(k,raw(k));
 }catch{blocked=!!storage;warn('Storage unavailable • export before closing')}
 return {getItem:read,setItem:write,removeItem:k=>write(k,null),encode,decode,snapshot,replace,
  get previous(){return raw(undo)},previousSlot:k=>valid(k,raw(shadow+k)),recovered,bad,
  get warning(){return reason},slot};
})();
const bookKey='drenched.burn.1';
let notes={tested:{},proof:{},heard:0,wins:0,folds:0},duel=null,challenge=null,nextTaunt=0,nextScan=0,readyBurn=0,toastUntil=0;
try{
 const data=JSON.parse(vault.getItem(bookKey));
 if(data?.tested&&data.proof)notes=data;
}catch{}
function inkBook(){
 try{if(!vault.setItem(bookKey,JSON.stringify(notes)))throw Error()}catch{$('bookSave').textContent='Session only • storage unavailable'}
}
const principal=e=>e===guru||((level===21||level===22)&&!e.extra);
function persona(e){
 if(principal(e))return headliners[level]??0;
 const table=personaMap[e.origin??level]||personaMap[level];
 return Number(table[e.type]??(e.type%8));
}
// Each regular can claim one recurring identity per chapter. Other actors
// sharing his dossier never inherit his memories or change the spawn budget.
const regulars=[
 ['Neville','Needs an audience','The hat is vintage.','Stop tagging the fucking hat!','The hat got a second date. He waited in the car.'],
 ['Brock','Charges when laughed at','I had two more reps in me.','WHO FUCKING FILMED MY SPOTTER?','His emergency contact is a mirror.'],
 ['Clint','Charges on the whistle','I was undercover.','That cone is interim management!','Somebody put a tiny tie on the cone.'],
 ['Jax','Calls his camera crew','I deleted that stream.','Stop clipping my fucking apology!','His mum pinned the clip.'],
 ['Trent','Backs away from losses','That was a paper loss.','That screenshot is pre-tax!','He tried to write me off as a business expense.'],
 ['Declan','Interrupts and rallies','I edited that bit out.','I WAS GETTING CONSISTENT VIEWS!','His mum had six tabs open.'],
 ['Kyle','Gets closer when ignored','I thought we agreed to forget.','You showed the GROUP CHAT?','He sent “who’s this?” from a new number.'],
 ['Azrik','Charges after a slight','My horns were still growing.','My dad OWNS this fucking pit!','His dad made him come back and sweep it.']
];
const cuts=[
 "She swiped right on the hat. Take it off. Let's check.",
 "Your spotter just filed for joint custody of that lift.",
 "You got frisked on the way into your own fucking job.",
 "Those two viewers? Your mum checking if you're at work.",
 "Your card got declined at the wishing well.",
 "Your podcast has chapters. The good one's called End.",
 "You sent me a dick pic. I forwarded it to Lost and Found.",
 "You're the reason Hell has a fucking suggestion box.",
 "Even your imaginary girlfriend wants to see other people.",
 "You named your biceps. They still won't call you Dad.",
 "I asked for your manager. You radioed a fucking cone.",
 "Your fans are bots. One just asked for a human.",
 "Your mum charges you rent in your own metaverse.",
 "I played your podcast backwards. You finally took something back.",
 "You said you needed space. How's your mum's garage?",
 "All that eternal torment and you're still on a trial shift."
];
const castByType=new Map();
notes.grudges??={};
function meetRegular(e){
 const k=persona(e);
 if(!castByType.has(k))castByType.set(k,e);
 if(castByType.get(k)!==e)return null;
 if(!e.regular){
  const file=notes.grudges[k]??={wins:0,walks:0,misses:0,lines:0};
  const past=file.wins&&file.venue!==level?{...file}:null;
  e.regular={file,past};
 }
 return e.regular;
}
function audience(e,radius){
 return enemies.filter(o=>o!==e&&o.hp>0&&!o.hidden&&!principal(o)&&!o.node&&!o.echo&&!o.drone&&!frozen(o)&&
  (level!==9||floorAt(o)===floorAt(e))&&Math.hypot(o.x-e.x,o.y-e.y)<=radius&&clearLine(e,o));
}
function cueRegular(e){
 const k=persona(e),r=meetRegular(e),p=r?.past;
 if(!p||r.greeted)return '';
 r.greeted=true;
 return levelNames[p.venue]+'? '+regulars[k][p.crowd?3:2];
}
function rememberBurn(e,n,crowd){
 const f=e.regular?.file;
 if(!f)return;
 f.wins++;if(e.quit)f.walks++;
 if(n>=26&&n<42)f.lines|=1<<(n-26);
 f.venue=level;f.line=n;f.crowd=crowd;
}
function loseFace(e,k,publicScene){
 const dx=player.x-e.x,dy=player.y-e.y,d=Math.hypot(dx,dy)||1;
 if(k===2||k===7||k===1&&publicScene){
  e.bait=clock+.8;e.vx=dx/d;e.vy=dy/d;e.stun=0;
  return 'SEEING RED  /  STEP ASIDE';
 }
 if(k===4||k===0&&publicScene){
  e.backOff=clock+1.55;e.stun=.25;
  return 'BACKPEDALLING  /  PUSH IN';
 }
 if(k===3||k===5){
  for(const ally of audience(e,6).slice(0,2)){
   ally.alert=true;ally.goal=cellOf(player);ally.until=clock+4;ally.confident=clock+3;
  }
  return 'BACKUP CALLED  /  CUT HIM OFF';
 }
 if(k===6){e.stun=.35;e.wait=.4;e.confident=clock+3;return 'NOT OVER IT  /  WATCH YOUR BACK'}
 return 'EGO BRUISED  /  R TO FINISH IN NEXT EXCHANGE';
}
function cutIn(){
 if(duel.id!==undefined||duel.setup!==undefined||duel.cut!==undefined)return;
 const e=duel.e,k=persona(e);
 if(!duel.canCut)return burnNotice('CATCH A WIND-UP, BRUISE HIS EGO OR MEET HIM AGAIN');
 const room=audience(e,4).length>0,bank=room?34:26;
 duel.cut=bank+k;
 duel.options=[bank+k,bank+(k+1+Math.floor(Math.random()*7))%8,bank+(k+4)%8];
 if(duel.options[1]===duel.options[2])duel.options[1]=bank+(k+2)%8;
 for(let i=2;i;i--){
  const j=Math.floor(Math.random()*(i+1));[duel.options[i],duel.options[j]]=[duel.options[j],duel.options[i]];
 }
 duel.selected=0;duel.left=Math.min(duel.left,4);
 $('burnClock').max=$('burnClock').value=duel.left;
 $('burnTitle').textContent=room?'HOT MIC  /  MAKE THEM LAUGH':'ONE ON ONE  /  MAKE IT PERSONAL';
 $('burnHint').textContent='1–3   •   A miss gives him the next move';
 paintBurnRows(duel.options);
}
function showGrudges(){
 const panel=$('grudges');panel.replaceChildren();
 let total=0;
 regulars.forEach(([name,style,,,note],k)=>{
  const f=notes.grudges[k];
  if(!f?.wins)return;
  const card=document.createElement('article');
  const line=(tag,t)=>{const el=document.createElement(tag);el.textContent=t;card.append(el);return el};
  line('h3',name+'  /  '+style);
  line('b',levelNames[f.venue]+'  •  '+(f.crowd?f.crowd+' watching':'just us'));
  line('blockquote','“'+burns[f.line]+'”');
  line('i',note);
  line('div',f.wins+' landed  /  '+f.walks+' walkouts  /  '+f.misses+' misses');
  for(const i of [k,k+8]){
   if(!(f.lines&(1<<i))){line('small',i<8?'🔒 Get him alone':'🔒 Get him in front of witnesses');continue}
   total++;
   const b=line('button','▶ '+cuts[i]);b.onclick=()=>playPage(b,'grudgeD',4*i,4);
  }
  panel.append(card);
 });
 if(!panel.children.length)panel.textContent='Land a burn on the first heckler of each type. They’ll remember.';
 $('grudgeCount').textContent='Repeat offenders  /  '+panel.children.length+' of 8   •   '+total+' of 16 cuts';
}
// The stolen microphone from the opening scene. A witness who pipes up
// becomes a valid target, but only while Roxy can still reach him.
const micLines=[
 "Your hat just asked me to walk it home alone.",
 "You asked the mirror for a spot. It stepped aside.",
 "Your badge is a sticker. I can see the banana.",
 "Your mum's in the chat. She's asking me to block you.",
 "You split the bill on a free sample.",
 "I've met your entire audience. Lovely dog.",
 "We broke up in March. It's fucking November.",
 "You brought a pitchfork to a union meeting.",
 "Keep the hat. I'm having the last word.",
 "Breathe out, sweetheart. We've all seen the photo.",
 "Arrest me. I'll wait for a grown-up.",
 "Leave that bit in. It's the first laugh you've had.",
 "Stop calling it a portfolio. It's a scratch card.",
 "I didn't interrupt you. You stopped to inhale.",
 "Oh, I miss you too. Hold still this time.",
 "You can't fire me. I brought the fucking water.",
 "That's a lot of confidence for a man on speakerphone.",
 "One more word and your mates get the uncut version.",
 "Oh, good. A witness. You'll want to sit down.",
 "Congratulations. You've made the group chat.",
 "I know. I was there. You cried into a bread roll.",
 "Fuck me, he's brought a character reference.",
 "You rehearsed that, didn't you? In the car.",
 "I've had a coffee. I can do this all fucking day."
];
notes.takes??=[];
notes.mic??={};
// Personalities govern puzzle answers. Spoken lines belong to the visible actor.
function localCue(e,turn=0){
 const actor=window.sfx.role(level,e);
 if(!actor)return lineCue(taunter(e),dossiers[persona(e)][1]);
 const [name,first,,challenge,last,tone]=actor;
 const id=turn===2?(last??challenge):turn===1?challenge:first;
 return {...lineCue(name,id),tone};
}
const bossSides={
 0:[106,108,107],1:[148,149,147],2:[172,174,173],3:[234,233,232],
 6:[315,316,314],14:[445,443,447],15:[455,457,453],16:[461,463,459],
 17:[467,469,465],18:[473,479,475],19:[483,485,481],20:[489,491,487],
 21:[495,497,493],22:[501,505,503],23:[531,533,529]
};
function lineCue(speaker,id){
 return {speaker,bank:'line'+id,part:0,text:window.sfx.line(id)};
}
function burnCue(n){
 return n>=42?{speaker:'ROXY',bank:'mouthD',part:n-42,text:micLines[n-42]}:
  {speaker:'ROXY',bank:n>=26?'grudgeD':'burn',part:n>=26?n-26:n,text:burns[n]};
}
function taunter(e){
 const k=persona(e);
 return e.regular?regulars[k][0].toUpperCase():dossiers[k][0];
}
function recordTake(e,kind,lines){
 const title=principal(e)?cases[caseId(e)][1]:taunter(e);
 const parts=lines.filter(Boolean).map(({speaker,bank,part,text,tone})=>({speaker,bank,tone,part:bank.startsWith('line')?0:part,text}));
 if(!parts.length)return;
 notes.takes.unshift({venue:level,title,kind,parts});
 notes.takes.length=Math.min(12,notes.takes.length);
}
function hotMic(){
 if(duel.id!==undefined||duel.setup!==undefined||duel.cut!==undefined)return;
 const e=duel.e,k=persona(e);
 if(!duel.canMic)return burnNotice('FIND A WITNESS OR A RETURNING HECKLER');
 const last=e.lastBurn??e.regular?.past?.line??e.regular?.file.line;
 const bank=(notes.mic[k]&1)&&(!(notes.mic[k]&2)||last===42+k)?50:42;
 duel.cut=bank+k;duel.mic=true;
 const start=Math.floor(Math.random()*3);
 duel.options=[bank+(k+1+Math.floor(Math.random()*3))%8,bank+(k+4+Math.floor(Math.random()*4))%8];
 duel.options.splice(start,0,duel.cut);
 duel.selected=0;duel.left=Math.min(duel.left,5);
 $('burnClock').max=$('burnClock').value=duel.left;
 $('burnTitle').textContent='● HOT MIC  /  '+taunter(e)+(e.regular?.past?'  •  REMATCH':'');
 $('burnHint').textContent='1–3   •   Match his weakness. A miss rallies his mates.';
 paintBurnRows(duel.options);
}
function showTakes(){
 const list=$('takes');list.replaceChildren();
 const count=Object.values(notes.mic).reduce((n,b)=>n+(b&1)+((b>>1)&1),0);
 $('takeCount').textContent='Hot mic  /  '+count+' of 16 finishers   •   '+notes.takes.length+' recent exchanges';
 for(const take of notes.takes){
  const card=document.createElement('article'),title=document.createElement('h3');
  title.textContent=take.title+'  /  '+take.kind;card.append(title);
  const where=document.createElement('i');where.textContent=levelNames[take.venue];card.append(where);
  for(const part of take.parts){
   const row=document.createElement('p'),name=document.createElement('b');
   name.textContent=part.speaker+'  ';row.append(name,part.text);card.append(row);
  }
  const play=document.createElement('button');play.textContent='▶ Replay exchange';
  play.onclick=()=>playTake(play,take.parts);card.append(play);list.append(card);
 }
 if(!list.children.length)list.textContent='Win or lose, your next exchange gets recorded here.';
}
burns.push(...cuts,...micLines);

const knownProof=k=>Object.values(notes.proof).includes(k);
const verdictLines=[
 [
  "Does the mindset come in a smaller ego?",
  "Hang on. Let me explain what a woman is.",
  "Which rule? The one you wrote after I won?",
  "Put my attitude on the clock. It's working overtime.",
  "All that pressure and you still can't perform.",
  "It's a paddling pool, not a dynasty.",
  "High value? Did you leave the price tag on?",
  "Is the delay travelling with us today?",
  "Captain of what? The fucking minibar?",
  "You take requests? Great. Take a break.",
  "I paid for quiet. You're the noise.",
  "Another encore? Read the tombstones.",
  "You can have my soul. I'm keeping the loyalty points.",
  "Where do I return the last four hours?",
  "You matched me with my own blocked list.",
  "Was it the one I wrote, or the one you stole?",
  "Start by finding the fucking sink.",
  "Weird. The hotel imagined it too.",
  "I kept the jacket. It actually gave me warmth.",
  "A prank? Brilliant. Where's the funny bit?",
  "Is the cut to your personality permanent?",
  "I manifested a restraining order.",
  "I'm wearing the last nerve you've got left.",
  "Is that why they all make the same mistake?"
 ],
 [
  "Is this the part where you sell me a course?",
  "Two mics. Still nothing to say.",
  "Admin privileges? Meet water damage.",
  "This meeting could've been an email.",
  "Your warranty's just expired.",
  "I'm not calling you Daddy. Neither are your kids.",
  "Nobody RSVP'd to your personality.",
  "The only thing taking off is my patience.",
  "The rats left a day before you did.",
  "Even the smoke machine wants a solo career.",
  "You've got a one track mind. It's out of service.",
  "Your fan club's a fucking séance.",
  "I came for a roast. You're the one getting it.",
  "Your instructions are missing a step. Fuck off.",
  "My thumb's got a restraining order against you.",
  "You played the victim in every key.",
  "A standing ovation for a man who found the tap.",
  "Your family tree's a dating app.",
  "The dog came running. I came for the dog.",
  "Your camera deserves a better human.",
  "I need a spotter for your fucking ego.",
  "That's your bullshit coming back in retrograde.",
  "My breakdown got better ratings than your show.",
  "Your black belt's holding up rented trousers."
 ],
 [
  "Your platinum package is a free trial at your mum's gym.",
  "Your only sponsor is a skip ad. And I fucking clicked it.",
  "You banned your own alt for agreeing with a woman.",
  "Your exit interview says even the lift quit on you.",
  "Your little blue pill is a dishwasher tablet.",
  "You got caught putting stilts on the height chart.",
  "Same vows. Different bride. You left the last name in.",
  "Your emotional baggage is still circling terminal two.",
  "You failed the lifeboat drill. In the fucking simulator.",
  "Your sold out crowd was one guy refreshing the page.",
  "Your wife booked the quiet carriage. On another train.",
  "Your own tribute band booked a different dead guy.",
  "Six foot two? Take off the horns, you garden gnome.",
  "You came with spare parts and still no fucking spine.",
  "Your own algorithm matched you with customer support.",
  "Your solo's a ringtone. I found the fucking invoice.",
  "You logged one dish as a dependent on your taxes.",
  "Your cousin left a review. Romantic weekend for two.",
  "Biscuit picked me. You were just the guy with the tin opener.",
  "Your mum filmed the prank. She sent me the outtakes.",
  "Your before and after pictures are twelve minutes apart.",
  "You billed the universe. The universe filed a chargeback.",
  "The public voted. Even your bots want you off the island.",
  "I found your refund policy. Gentlemen, form a queue."
 ]
];
const debateBanks=['openingD','counterD','finishD'];
// Venue, opponent, first two claims (voice ids or captions), exhibit, crowd reaction.
const cases=[
 [4,'Alpha',105,107,'Gym contract • 0.00 billed to Mum','The entire front row cancels.'],
 [6,'Derek',146,147,'Sponsor report • 100% skips','Derek has left his own podcast.'],
 [7,'Supreme Mod',171,173,'Ban log • same IP, same fedora','Appeal denied by himself.'],
 [9,'Karen',231,232,'Resignation letter • signed Lift B','The office applauds on company time.'],
 [10,'Pressure King','Feel that pressure, sweetheart?','Nobody beats my jet!','Pharmacy slip • lemon fresh, 30 washes','The plumbers demand a refund.'],
 [11,'Moist Father','This pool is my birthright!','Call me Daddy. Everybody does.','CCTV • platform shoes under the ruler','Banned from the big slide.'],
 [12,'Chadwick',312,313,'Vows.doc • Find and Replace missed Brenda','Brenda objects. So does the bride.'],
 [13,'Captain','Your flight is delayed indefinitely.','Nothing takes off without me.','Unclaimed luggage • 14 years of feelings','Gate agent upgrades Roxy.'],
 [14,'Admiral','I was born to command this ship!','Nobody abandons my ship.','Training log • virtual dinghy sunk in port','The iceberg gets a medal.'],
 [15,'DJ Catfish','Any requests, ladies?','Even the fog moves to my beat.','Ticket audit • 8000 visits, one wristband','The sound guy finally unmutes the band.'],
 [16,'Conductor','Quiet carriage! Can you hear me at the back?','My mind is always on the rails.','Mrs C • one way, opposite direction','The entire carriage whispers YES.'],
 [17,'Count Encore','Shall I play it again?','My fans would die for me.','Tribute night • replacement corpse confirmed','Standing ovation from the undertaker.'],
 [18,'Dark Roast','One soul per stamp, darling.','Welcome to your eternal roast.','Passport • five foot one without horns','Hell freezes over for a second.'],
 [19,'Store Manager','No returns after assembly.','Just follow my instructions.','Packing list • two knobs, no backbone','Customer service puts him on hold.'],
 [20,'CEO Cupid',441,447,'Compatibility report • 99% with Help Desk','Support marks him unresolved.'],
 [21,'Ash',453,455,'Invoice • 30 seconds, polyphonic','His label changes its number.'],
 [21,'Dean',459,461,'Tax form • child named Side Plate','The sink files for sole custody.'],
 [21,'Marcus',465,467,'Suite 6 • five stars from “Cousin”','The family chat goes silent.'],
 [21,'Julian',471,475,'Microchip record • Biscuit followed Roxy home','Biscuit keeps the jacket.'],
 [22,'Jax',481,483,'Raw footage • Mum yelling “Take seven!”','Mum pins the comment.'],
 [22,'Brody',487,489,'Photo metadata • 09:04 and 09:16','His abs lose their blue tick.'],
 [22,'Zen',493,495,'Cosmic invoice • payment reversed','Mercury blocks his number.'],
 [22,'Max Hype',499,503,'Exit poll • 4000 identical votes against Max','The island votes to keep the shark.'],
 [23,'Apex',527,529,'Fine print • full refunds for unsatisfied men','The queue reaches the surface.']
];
// Each actor's five takes share a single bank. The first two captions live in cases.
const outbursts={
 "4": [
  "Hey! Who gave you my prescription?",
  "Then why did the damn thing say finish?",
  "You need a stronger comeback."
 ],
 "5": [
  "Turn that camera off! Waist up!",
  "They're orthopedic! I need those inches!",
  "Back to the shallow end."
 ],
 "7": [
  "That's private! Don't unzip that!",
  "Those are my feelings! Stop going through them!",
  "That joke missed its connection."
 ],
 "8": [
  "That training log is classified!",
  "The fucking mouse was upside down!",
  "That barely made a ripple."
 ],
 "9": [
  "Don't show them the ticket count!",
  "Dad! I told you to use different browsers!",
  "Boo! Get off my stage!"
 ],
 "10": [
  "Where did you get my wife's ticket?",
  "She said she was saving me a seat!",
  "Try that again at the next stop."
 ],
 "11": [
  "That's my name on the poster! Isn't it?",
  "I died for that band! Twice!",
  "I've heard better at a wake."
 ],
 "12": [
  "Put that passport down, mortal.",
  "The horns count! They're fucking attached!",
  "Even hell has standards."
 ],
 "13": [
  "That packing list is confidential!",
  "It's sold separately! Page fucking twelve!",
  "Try again. With the diagrams."
 ]
};
function rivalCue(id,part){
 const [,speaker,a,b]=cases[id];
 if(!outbursts[id])return {...lineCue(speaker,part===0?a:part===1?b:bossSides[id][part-2]),part};
 return {speaker,bank:'rival'+id+'D',part,text:part===0?a:part===1?b:outbursts[id][part-2]};
}
const caseId=e=>level===21?15+e.type:level===22?19+e.type:cases.findIndex(c=>c[0]===level);
notes.trials??={};
const claimText=n=>typeof n==='number'?window.sfx.line(n):n;
function bookPortrait(page,v,row){
  const img=art.people?.[v]?.[row]?.[0];
  if(img){
   const portrait=surface(78,78),size=76/Math.max(img.width,img.height);
   portrait.drawImage(img.sheet||img,img.x||0,img.y||0,img.width,img.height,(78-img.width*size)/2,77-img.height*size,img.width*size,img.height*size);
   page.append(portrait.canvas);
  }
}
function caseFiles(){
 const list=$('files');list.replaceChildren();
 let count=0;
 cases.forEach(([venue,name,a,b,receipt,reaction],id)=>{
  const file=notes.trials[id],page=document.createElement('article');
  if(file?.won)count++;
  function add(tag,line){const child=document.createElement(tag);child.textContent=line;page.append(child)}
  const row=venue===21?id-15:venue===22?id-19:venue>=13?3:venue>=11?5:venue>=9?3:venue===7?6:4;
  bookPortrait(page,venue,row);
  add('i',levelNames[venue]);add('h3',name);
  for(let r=0;r<3;r++){
   if(r===2){
    add('b',file?.proof||notes.proof[venue]!==undefined?'✦ '+receipt:'✦ Sealed • win both exchanges');
   }else if(file?.seen>r)add('div','“'+claimText(r?b:a)+'”');
   for(const [n,ok] of Object.entries(file?.tests?.[r]||{}))
    add('div',(ok?'✓ ':'× ')+verdictLines[r][n]);
  }
  if(file?.won){
   page.className='closedCase';
   const listen=document.createElement('button');
   listen.textContent='▶ Final exchange';
   listen.onclick=()=>playTake(listen,[rivalCue(id,2),{bank:'finishD',part:id},rivalCue(id,3)]);
   page.append(listen);
   add('i',name+' / “'+rivalCue(id,3).text+'”');
   add('b',reaction);
  }
  list.append(page);
 });
 $('caseCount').textContent='Boss files  /  '+count+' of 24 silenced';
}
function debateGate(e,id,round){
 if(activeTower)return 'SPRAY THE SPEAKER';
 if(e.locked)return ({1:'BREAK THE BROADCAST',2:'SPRAY RED NODES',3:'SOAK THE TEAM',6:'DESTROY BOTH SPEAKERS'})[id]||'BREAK SHIELD';
 if(clock<e.vent)return 'WAIT FOR THE VENT';
 if(id===5&&e.phase===3&&clock>=e.open)return 'RIDE THE SIDE SLIDE';
 if(id===12&&e.casting)return 'SURVIVE HELLFIRE';
 if(id===15&&stats.broken<2||id===16&&!(clock<e.open))return exHint();
 if(round===2){
  const last=id<7||[12,18,22,23].includes(id)?3:id===13||id===14?2:1;
  if(e.phase<last)return 'FIGHT TO PHASE '+last+'  /  THEN G';
 }
}
function debate(e){
 const id=caseId(e),[,name,a,b,receipt]=cases[id],round=e.argument||0;
 const researched=notes.proof[level]!==undefined;
 const gate=debateGate(e,id,round);
 if(gate)return burnNotice(gate);
 const file=notes.trials[id]??={seen:0,tests:[]};
 file.seen=Math.max(file.seen,round+1);
 if(notes.proof[level]!==undefined||round===2)file.proof=true;
 inkBook();
 // Draw plausible distractors from the same social circle.
 const rivals=[[0,4,5,20,23],[1,2,9,11,19,22],[3,7,8,10,13],[6,14,15,16,17,18],[12,11,5,21,14]];
 const pool=rivals.find(group=>group.includes(id)).filter(i=>i!==id);
 const options=[id];
 while(options.length<(researched&&round===2?2:3))options.splice(Math.floor(Math.random()*(options.length+1)),0,pool.splice(Math.floor(Math.random()*pool.length),1)[0]);
 duel={e,id,round,options,selected:0,left:round===2?12:10};
 held=focus=false;challenge=null;$('taunt').hidden=$('burnNote').hidden=true;
 const claim=[a,b,receipt][round];
 $('burnTitle').textContent=name.toUpperCase()+'   /   '+['OPENING','REBUTTAL','LAST WORD'][round]+'   •   '+(round===2?'✦ '+receipt:'“'+claimText(claim)+'”');
 window.sfx.exchange(rivalCue(id,round));
 paintBurnRows(options,verdictLines[round]);
 $('burnHint').textContent='1–'+options.length+' or wheel + click   •   G cancel'+(researched&&round===2?'   ✦ Evidence ruled one out':'')+(patience===100?'   •   F snap':'');
 $('burnClock').max=$('burnClock').value=duel.left;
 $('exchange').hidden=false;
}
function verdict(i){
 const {id,e,round,options}=duel,n=i===-1?id:options[i];
 if(n===undefined)return;
 endBurn(true);nextTaunt=clock+9;readyBurn=clock+3.8;
 if(!reachable(e))return burnNotice('OUT OF EARSHOT');
 const gate=debateGate(e,id,round);
 if(gate)return burnNotice(gate);
 if(i===-1)snap();
 const file=notes.trials[id],[,,,,receipt,reaction]=cases[id];
 (file.tests[round]??={})[n]=n===id;
 if(n!==id){
  e.exposed=0;e.wait=Math.min(e.wait,.24);annoy(14);
  burnNotice('OBJECTION  /  '+cases[id][1].toUpperCase()+' GETS THE NEXT SHOT',3);
 }else{
  notes.wins++;stats.burns=(stats.burns||0)+1;
  breakBrace(e,0);
  e.exposed=clock+[3.5,1.45,.92][difficulty];
  if(round===1)file.proof=true;
  e.argument=Math.min(2,round+1);
  // Advance at most one scripted phase. Leave the knockout for the exhibit.
  const hit=id<7?60:id===12||id===18?40:id===22?42:id===23?50:id===13?65:id===14?60:Math.ceil(e.hp*.33);
  const multiplier=(rage?2:1)*(id===1&&e.stun>0?2:1);
  soak(e,round===2?999:Math.min(hit,Math.floor((e.hp-1)/multiplier)),0);
  if(!e.hp){
   file.won=true;scatter(e.x,e.y,1,35,pink);window.sfx.bell(2);
   burnNotice('SILENCED  /  '+cases[id][1].toUpperCase()+'   ✦   '+reaction,4.5);
  }else burnNotice(debateGate(e,id,e.argument)||(round===0?'G  /  REBUTTAL': '✦ '+receipt+'   •   G LAST WORD'),3.6);
 }
 reactionPortrait($('burnNote'),e,n===id);
 const response={speaker:'ROXY',bank:debateBanks[round],part:n,text:verdictLines[round][n]};
 const answer=n!==id?4:!e.hp?3:null;
 const reactionLine=answer===null?null:rivalCue(id,answer);
 window.sfx.exchange(response,reactionLine);
 recordTake(e,n!==id?'OBJECTION':!e.hp?'SILENCED':'REBUTTAL',[rivalCue(id,round),response,reactionLine]);
 inkBook();
}

let stopPage=()=>{};
function playTake(button,parts){
 let i=0;
 function next(){
  const p=parts[i++];
  if(!p||!(/^(line[0-9]+|burn|grudgeD|mouthD|openingD|counterD|finishD|rival[0-9]+D)$/).test(p.bank))return;
  playPage(button,p.bank,p.part*4,p.bank.startsWith('line')?Infinity:4,i<parts.length?next:null,p.tone);
 }
 next();
}
function playPage(button,key,from,length,after=null,tone=0){
 const replay=button.dataset.live;
 stopPage();
 if(replay)return;
 const label=button.textContent,sound=new Audio(mediaUrl('assets/audio/'+key+'.ogg'));
 if(Number.isFinite(tone)&&tone){sound.preservesPitch=false;sound.playbackRate=2**(clamp(tone,-5,2)/12)}
 const crop=window.sfx.speechWindow(key);
 if(crop){from=crop[0];length=crop[1]-from}
 window.sfx.media(sound,key,'voices');
 button.dataset.live='1';button.textContent='■ Stop';
 const stop=()=>{
  if(!button.dataset.live)return;
  sound.pause();sound.onended=sound.ontimeupdate=sound.onerror=null;
  window.sfx.releaseMedia(sound);
  delete button.dataset.live;button.textContent=label;stopPage=()=>{};
 };
 stopPage=stop;
 const finish=()=>{if(!button.dataset.live)return;stop();after?.()};
 sound.onended=finish;sound.onerror=stop;
 const monitor=()=>{
  if(stopPage!==stop||!button.dataset.live)return;
  if(sound.currentTime>=from+length-.025)finish();
  else requestAnimationFrame(monitor);
 };
 requestAnimationFrame(monitor);
 sound.currentTime=from;sound.play().catch(()=>{if(stopPage===stop)stop()});
}
$('book').addEventListener('close',()=>stopPage());
const bookTabs=['takeTab','journalTab','caseTab','grudgeTab'];
for(const tab of bookTabs){
 $(tab).ontoggle=()=>{
  if($(tab).open)for(const other of bookTabs)if(tab!==other)$(other).open=false;
  if($(tab).open||!bookTabs.some(t=>$(t).open))stopPage();
 };
}
function showBook(){
 showTakes();$('takeTab').open=false;
 showGrudges();$('grudgeTab').open=false;
 caseFiles();
 $('caseTab').open=false;
 const list=$('pages');list.replaceChildren();
 $('bookCount').textContent=notes.wins+' burns  /  '+notes.folds+' walkouts  /  '+Object.keys(notes.proof).length+' of 25 receipts';
 dossiers.forEach(([title,id,retort,hint,proof],k)=>{
  const page=document.createElement('article'),tests=notes.tested[k]||{};
  const [v,row]=[[0,0],[5,0],[2,2],[8,1],[6,1],[6,4],[21,3],[18,1]][k];
  bookPortrait(page,v,row);
  const add=(tag,text)=>{const item=document.createElement(tag);item.textContent=text;page.append(item)};
  add('h3','0'+(k+1)+'   '+title);
  add('i',notes.heard&(1<<k)?'Mia • '+hint:'Still a mystery. Get him talking.');
  for(const [line,success] of Object.entries(tests)){
   if(!burns[line])continue;
   const btn=document.createElement('button');btn.textContent=(success?'✓  ':'×  ')+burns[line]+'  ▶';
   btn.onclick=()=>playTake(btn,[burnCue(+line)]);page.append(btn);
  }
  if(!Object.keys(tests).length)add('div','No field tests yet.');
  if(knownProof(k))add('b','✦ '+proof+'  “'+burns[k+16]+'”');
  list.append(page);
 });
 for(const [n,k] of Object.entries(notes.proof)){
  const item=document.createElement('small');item.textContent=levelNames[n]+' / '+scraps[n]+' • '+dossiers[k][0];list.append(item);
 }
 const journal=$('journal'),chapters=campaign.filter(n=>notes.visited?.[n]||notes.proof[n]!==undefined);
 $('journalCount').textContent='Roxy’s tapes   /   '+chapters.length+' of 25';
 $('journalTab').open=false;
 journal.replaceChildren();
 if(!chapters.length)journal.textContent='Start a chapter to collect its tape.';
 for(const n of chapters){
  const entry=document.createElement('article'),title=document.createElement('h3'),body=document.createElement('p'),note=document.createElement('i');
  title.textContent=String(campaign.indexOf(n)+1).padStart(2,'0')+'   /   '+levelNames[n];
  body.textContent=memories[n].join(' ');
  note.textContent=notes.proof[n]!==undefined?'✦ '+scraps[n]+'   /   '+marginNotes[n]:'Find a secret or break three objects here to read the margin note.';
  const listen=document.createElement('button');
  listen.textContent='▶ Play tape';
  listen.onclick=()=>playPage(listen,'episode'+n,0,12);
  entry.append(title,body,note,listen);journal.append(entry);
 }
 if(notes.coda){
  const button=document.createElement('button');
  button.textContent='▶ Side B  /  Replay the ending';
  button.onclick=()=>{stopPage();$('book').close();playCoda(notes.coda,true)};
  journal.prepend(button);
 }
 $('book').showModal();$('book').scrollTop=0;
}
$('bookBtn').onclick=showBook;
function reactionPortrait(el,e,lost){
 const g=surface(64,64);
 g.imageSmoothingEnabled=false;
 const frames=uniform(e)?art.special[e.special]:art.people[e.origin??level]?.[e.type];
 const img=level===22&&e.extra?art.propFrames[408+e.type]:frames?.[lost?3:0];
 if(img){
  g.drawImage(img.sheet||img,img.x||0,img.y||0,img.width,img.height,0,0,64,64);
 }else{
  const k=persona(e);
  g.drawImage(art.ego,(k%4)*80+2,((k>>2)*2+Number(lost))*80+2,76,76,0,0,64,64);
 }
 g.canvas.setAttribute('aria-hidden','true');
 el.prepend(g.canvas);
}
function burnNotice(msg,seconds=2.2){
 const el=$('burnNote');el.textContent=msg;el.hidden=false;toastUntil=clock+seconds;
}
function discoverProof(){
 if(notes.proof[level]!==undefined)return;
 const k=headliners[level]??Number(personaMap[level][0]);
 notes.proof[level]=k;
 cases.forEach(([venue],id)=>{
  if(venue===level)(notes.trials[id]??={seen:0,tests:[]}).proof=true;
 });
 inkBook();burnNotice('✦ '+scraps[level]+'  /  NEW MARGIN NOTE   •   J BOOK',4);
 window.sfx.bell(2);
}
function resetBurn(){
 castByType.clear();
 duel=challenge=null;nextScan=readyBurn=toastUntil=0;nextTaunt=4;
 for(const id of ['burnNote','exchange','taunt'])$(id).hidden=true;
}
function reachable(e){
 if(!e||e.hp<=0||e.hidden||e.node||e.echo||e.drone||frozen(e)||!enemies.includes(e))return false;
 if(level===9&&floorAt(e)!==floorAt(player))return false;
 if(principal(e)){
  if(level===21){if(!e.started||exZone(player.x,player.y)!==e.type)return false}
  else if(level===22){if(stats.live!=='duel'||stats.round!==e.type||tvZone(player.y)!==e.type)return false}
  else if(!arena)return false;
 }
 const dx=e.x-player.x,dy=e.y-player.y,d=Math.hypot(dx,dy);
 return d<9&&d>.01&&clearLine(player,e)&&!behindCover(e,dx,dy,d);
}
function markBurn(){
 let best=null,score=Infinity;
 for(const e of enemies){
  const x=e.x-player.x,y=e.y-player.y,d=x*cos+y*sin,miss=Math.abs(y*cos-x*sin);
  if(d<=0||d>9||miss>.39+d*.085||Math.abs(feet(player)-feet(e)+player.pitch*d)>(principal(e)?2:.68))continue;
  const cost=miss*6+d;
  if(cost<score&&reachable(e)){best=e;score=cost}
 }
 return best;
}
function burnChoice(e,reply){
 if(principal(e))return debate(e);
 const k=persona(e),base=reply?8:0;
 // Shuffle without revealing which test will work. Repeat the same line at your peril.
 const options=[base+k,base+(k+1+Math.floor(Math.random()*3))%8,base+(k+4+Math.floor(Math.random()*4))%8];
 if(!reply&&(notes.heard&(1<<k)))options.push(8+k);
 const evidence=Object.values(notes.proof);
 if(evidence.length)options.push(16+(knownProof(k)?k:evidence[Math.floor(Math.random()*evidence.length)]));
 for(let i=options.length-1;i>0;i--){
  const j=Math.floor(Math.random()*(i+1));[options[i],options[j]]=[options[j],options[i]];
 }
 const rival=meetRegular(e),callback=cueRegular(e);
 const canCut=!!(rival?.past||e.wind>0||e.nerve===1||reply);
 const canMic=!!(rival?.past||audience(e,4).length||e.calledOut);
 const prompt=reply?e.prompt:localCue(e,rival?.past?1:0);
 duel={e,options,reply,selected:0,left:reply?5:7,canCut,canMic,prompt};
 if(!reply)window.sfx.exchange(prompt);
 held=focus=false;challenge=null;$('taunt').hidden=true;
 $('burnTitle').textContent=(rival?regulars[k][0].toUpperCase()+' • ':'')+dossiers[k][0]+' / '+(callback||e.callback||(reply?'“'+(e.retort||window.sfx.line(dossiers[k][1]))+'”':'PICK A FIGHT'));
 e.callback='';
 paintBurnRows(options);
 $('burnHint').textContent=(canMic?'T HOT MIC   •   ':'')+(canCut?'R CUT IN   •   ':'')+'1–'+options.length+' or wheel + click   •   G cancel'+(!reply&&notes.heard&&(notes.heard&(notes.heard-1))?'   •   V chain':'')+(patience===100?'   •   F I’M DONE':'');
 $('burnClock').max=$('burnClock').value=duel.left;
 $('exchange').hidden=false;
}
// Chain an observed reply onto a fresh opener. Neither half is graded in advance.
function paintBurnRows(options,lines=burns){
 reactionPortrait($('burnTitle'),duel.e,false);
 $('burnRows').replaceChildren(...options.map((n,i)=>{
  const row=document.createElement('li');row.textContent=(i+1)+'   '+(lines===burns&&n>=16&&n<24?'✦ ':'')+lines[n];const tried=duel.id!==undefined?notes.trials[duel.id].tests[duel.round]?.[n]:notes.tested[persona(duel.e)]?.[n];
  if(lines===burns&&!duel.e.triedCallback&&duel.e.regular?.past?.line===n){
   row.classList.add('missed');row.textContent+='   / HE REMEMBERS';
  }else if(tried===false){row.classList.add('missed');row.textContent+='   ×'}
  else if(tried===true)row.textContent+='   ✓';
  return row;
 }));
 $('burnRows').firstChild.classList.add('chosen');
}
function chainBurn(){
 if(duel.cut!==undefined||duel.id!==undefined||duel.reply||duel.setup!==undefined)return;
 const n=duel.options[duel.selected];
 if(n>=8)return burnNotice('CHOOSE AN OPENER FIRST',1);
 const bank=dossiers.map((_,k)=>k+8).filter(i=>notes.heard&(1<<(i-8)));
 if(bank.length<2||!bank.includes(8+persona(duel.e)))return burnNotice('LEARN THIS TYPE AND ONE OTHER',1);
 duel.setup=n;
 const k=persona(duel.e);
 const order=bank.filter(i=>i!==8+k);
 for(let i=order.length-1;i>0;i--){
  const j=Math.floor(Math.random()*(i+1));[order[i],order[j]]=[order[j],order[i]];
 }
 duel.options=order.slice(0,3);
 if(bank.includes(8+k))duel.options.splice(Math.floor(Math.random()*(duel.options.length+1)),0,8+k);
 duel.selected=0;duel.left+=3;
 $('burnClock').max=duel.left;
 $('burnTitle').textContent='DOUBLE TAP  /  '+burns[n];
 $('burnHint').textContent='Pick a learned punchline   •   G cancel';
 paintBurnRows(duel.options);
}
function endBurn(answered=false){
 if(!answered&&duel)window.sfx.cancelExchange();
 duel=null;$('exchange').hidden=true;
}
function pickFight(){
 if(duel){endBurn();readyBurn=clock+.65;return}
 if(clock<readyBurn)return burnNotice('CATCH YOUR BREATH  /  '+Math.ceil(readyBurn-clock)+'s',.7);
 if(challenge&&(clock>challenge.until||!reachable(challenge.e)))challenge=null;
 const e=challenge?.e||markBurn();
 if(!reachable(e))return burnNotice('G  /  AIM AT A NEARBY HECKLER');
 burnChoice(e,!!challenge);
}
function breakNerve(e,duration){
 if(principal(e))return;
 e.wind=e.rush=e.bait=e.dodgeEnd=e.backOff=0;e.baitRun=false;e.stun=duration;e.wait=duration+.25;
}
function answerBurn(i){
 if(duel.id!==undefined)return verdict(i);
 const {e,options,reply,setup,cut,mic,prompt}=duel,n=i===-1?25:options[i];
 if(n===undefined)return;
 endBurn(true);readyBurn=clock+2.6;nextTaunt=clock+9;
 if(!reachable(e))return burnNotice('OUT OF EARSHOT');
 const k=persona(e),snapNow=n===25,match=snapNow||(cut!==undefined?n===cut:n%8===k);
 const combo=!snapNow&&setup!==undefined;
 const stale=!snapNow&&((clock<e.remembers&&(e.lastBurn===n||combo&&setup===e.lastBurn))||
  (!e.triedCallback&&e.regular?.past?.line===n));
 e.triedCallback=true;
 const botched=combo&&setup!==k;
 if(!snapNow){
  (notes.tested[k]??={})[n]=match;
  if(combo)notes.tested[k][setup]=!botched;
  notes.heard|=1<<k;e.lastBurn=n;e.remembers=clock+22;
 }
 if(snapNow)snap();
 const spoken=combo?[burnCue(setup),burnCue(botched||!match?24:n)]:[burnCue(n)];
 e.calledOut=false;
 if(stale||!match||botched){
  if(e.regular)e.regular.file.misses++;
  annoy(stale?16:11);
  e.alert=true;e.goal=cellOf(player);e.until=clock+4;e.confident=clock+3.5;
  if(!frozen(e)&&!(e.rush>0||e.foam>0)){
   e.stun=0;e.wait=0;
   if(!(e.wind>0))sidestep(e,true);
  }
  e.prompt=localCue(e,stale?1:0);
  e.retort=e.prompt.text;
  if(cut!==undefined&&!snapNow){
   e.confident=clock+5;e.backOff=0;
  }
  if(mic){
   for(const mate of audience(e,4).slice(0,2)){
    mate.alert=true;mate.goal=cellOf(player);mate.until=clock+4;mate.confident=clock+3;
   }
  }
  window.sfx.exchange(...spoken,e.prompt);
  recordTake(e,stale?'REPEAT':'MISS',[prompt,...spoken,e.prompt]);
  burnNotice('MISS   /   “'+e.retort+'”',3);reactionPortrait($('burnNote'),e,false);
  if(!reply&&cut===undefined){challenge={e,until:clock+3.8};readyBurn=clock}
  inkBook();return;
 }
 notes.wins++;stats.burns=(stats.burns||0)+1;
 const big=n>=16||combo;
 const witnesses=audience(e,big?4:2.4);
 e.exposed=clock+(big?3.8:2.35);e.confident=0;
 let result=reply?'COMEBACK':'CRITICAL BURN';
 breakNerve(e,big?2.4:1.6);
 e.nerve=(e.nerve??2)-(big||reply?2:1);
 if(e.nerve<=0){
  e.hp=0;e.dead=0;e.quit=true;
  const angle=Math.atan2(e.y-player.y,e.x-player.x);
  e.fleeX=Math.cos(angle);e.fleeY=Math.sin(angle);stats.kos++;notes.folds++;
  result='PUBLIC HUMILIATION  /  WALKOUT';scatter(e.x,e.y,.9,18,pink);award('LAST WORD');
 }else result=loseFace(e,k,witnesses.length>0);
 rememberBurn(e,n,witnesses.length);
 if(e.quit&&witnesses.length)result='WALKOUT  /  '+witnesses.length+' LAUGHING';
 for(const other of witnesses){
  breakNerve(other,big?1.35:.55);
  if(e.quit)other.laughUntil=clock+1.35;
  if(snapNow)soak(other,6,1);
 }
 if(mic&&!snapNow)notes.mic[k]=(notes.mic[k]||0)|(n>=50?2:1);
 if(e.quit&&!combo&&!snapNow){
  const mate=witnesses.find(o=>persona(o)!==k&&reachable(o)&&!o.calledOut);
  if(mate){
   const wk=persona(mate);
   meetRegular(mate);mate.calledOut=true;mate.callback='';mate.retort='';
   mate.prompt=localCue(mate,1);
   mate.retort=mate.prompt.text;
   challenge={e:mate,until:clock+7};readyBurn=clock+.55;nextScan=readyBurn;
   notes.heard|=1<<wk;
   spoken.push(mate.prompt,burnCue(58+wk));
   result+='   •   G TAKE ON '+taunter(mate);
  }else if(level===12&&stats.mia&&k===5)spoken.push(lineCue('MIA',297));
  else spoken.push(localCue(e,2));
 }
 window.sfx.exchange(...spoken);
 recordTake(e,mic&&!snapNow?'HOT MIC':e.quit?'WALKOUT':'BURN',[prompt,...spoken]);
 if(snapNow){cups.length=0;scatter(e.x,e.y,1,38,aqua)}
 burnNotice(result);reactionPortrait($('burnNote'),e,true);inkBook();window.sfx.bell(big?2:1);
}
function burnStep(dt){
 if(!playing)return;
 if(clock>=toastUntil&&!$('burnNote').hidden)$('burnNote').hidden=true;
 if(duel){
  duel.left-=dt;$('burnClock').value=Math.max(0,duel.left);
  if(duel.left<=0||duel.e.hp<=0||ride||stats.slide||stats.dive||stats.driving){
   endBurn();readyBurn=clock+1;
  }
  return;
 }
 if(clock<nextScan)return;
 nextScan=clock+.14;
 if(challenge&&(clock>challenge.until||!reachable(challenge.e)))challenge=null;
 if(!challenge&&clock>=readyBurn&&!ride&&!stats.slide&&!stats.dive&&!stats.driving&&(arena||level===21||level===22||clock>=nextTaunt&&!window.sfx.busy())){
  const e=markBurn();
  if(e&&principal(e)){
   $('taunt').hidden=false;
   $('taunt').textContent='G  /  '+cases[caseId(e)][1].toUpperCase()+'  •  '+['DEBATE','REBUTTAL','LAST WORD'][e.argument||0];
   return;
  }
  if(e&&clock>=nextTaunt&&!window.sfx.busy()&&Math.hypot(e.x-player.x,e.y-player.y)<6){
   const k=persona(e);e.retort='';e.callback=cueRegular(e);
   challenge={e,until:clock+4};nextTaunt=clock+17;
   notes.heard|=1<<k;inkBook();
   e.prompt=localCue(e,e.callback?1:0);
   window.sfx.exchange(e.prompt);
  }
 }
 $('taunt').hidden=!challenge;
 if(challenge)$('taunt').textContent='G  /  '+(challenge.e.callback?regulars[persona(challenge.e)][0]+' • '+challenge.e.callback:'ANSWER '+dossiers[persona(challenge.e)][0]);
}

// Movement stays in the normal collision solver, including stairs, props and other actors.
function sidestep(e,revenge){
 const x=e.x-player.x,y=e.y-player.y,d=Math.hypot(x,y)||1;
 e.dodgeSide=-(e.dodgeSide||e.side||1);
 e.evadeX=-y/d*e.dodgeSide;e.evadeY=x/d*e.dodgeSide;
 e.dodgeEnd=clock+(revenge?.36:.27);e.dodgeAgain=clock+(difficulty===2?1.45:2.6);
 e.dodgeTurn=false;
}
function footwork(e,dt){
 if(principal(e)||e.node||e.echo||e.drone||frozen(e)||level===9&&floorAt(e)!==floorAt(player)||!level&&stats.jukebox&&e.crew)return false;
 if(e.stun>0||e.foam>0){e.bait=e.baitRun=0;if(e.foam>0)e.dodgeEnd=0;return false}
 if(clock<e.backOff){
  const x=e.x-player.x,y=e.y-player.y,step=dt*2.5/(Math.hypot(x,y)||1);
  move(e,x*step,y*step,.18);e.age+=dt;return true;
 }
 if(e.bait){
  if(clock>=e.bait){e.bait=0;e.baitRun=true;e.rush=.91}
  else return true;
 }
 if(e.baitRun){
  guard(e,dt,0,0,1);if(!(e.rush>0))e.baitRun=false;
  return true;
 }
 const x=e.x-player.x,y=e.y-player.y,d2=x*x+y*y;
 if(d2>100||d2<.26)return false;
 if(e.confident>clock)e.wait-=dt*.75;
 // Spotters call nearby allies into the fight. Never pull the scripted cast or another floor.
 if(difficulty===2&&e.alert&&e.type===1&&!(clock<e.rally)&&d2<36&&clearLine(e,player)){
  e.rally=clock+5;
  let count=0;
  for(const ally of enemies){
   if(ally===e||ally.hp<=0||principal(ally)||ally.node||ally.echo||ally.drone||
      level===9&&floorAt(ally)!==floorAt(e)||Math.hypot(e.x-ally.x,e.y-ally.y)>5||!clearLine(e,ally))continue;
   ally.alert=true;ally.goal=cellOf(player);ally.until=clock+3;
   ally.side=count?1:-1;ally.confident=clock+1.5;
   if(++count===2)break;
  }
 }
 if(e.wind>0||e.rush>0)return false;
 if(e.dodgeEnd>clock){
  const step=dt*3.85,ox=e.x,oy=e.y;
  move(e,e.evadeX*step,e.evadeY*step,.18);
  if(Math.abs(ox-e.x)+Math.abs(oy-e.y)<step*.35&&!e.dodgeTurn){
   e.dodgeTurn=true;e.evadeX*=-1;e.evadeY*=-1;
  }
  e.age+=dt*2;return true;
 }
 if(!difficulty||clock<balance[difficulty].delay||e.exposed>clock)return false;
 if(held&&d2>2.1&&x*cos+y*sin>0&&Math.abs(y*cos-x*sin)<.52&&
    !(clock<e.dodgeAgain)&&!(clock<e.watch)&&clearLine(e,player)&&!behindCover(e,x,y,Math.sqrt(d2))){
  e.watch=clock+.5;
  if(held&&stats.shots>0&&(difficulty===2||e.alert)){
   sidestep(e,false);e.alert=true;e.goal=cellOf(player);e.until=clock+3;return false;
  }
 }
 if(!e.alert&&!e.engaged)return false;
 const d=Math.sqrt(d2);
 if(e.confident>clock||difficulty===2){
  // Cut off a retreat when Roxy reloads. Attackers split left and right.
  if(d>1.3&&d<7&&!(e.detour>clock)){
   const wing=(e.side||1)*(refill>0?.42:.78);
   const step=dt*(refill>0?1.65:e.confident>clock?1.26:.61)/d;
   move(e,(-x+y*wing)*step,(-y-x*wing)*step,.18);
  }
 }
 return false;
}
// Short-lived observations belong to this encounter, never the campaign save.
// Only a visible group gets a read. Its plan fixes positions at the callout.
let tactics;
function resetTactics(){
 tactics={scan:0,next:0,still:0,back:0,strafe:0,jet:0,read:'',actors:[],boss:null};
}
function combatView(e,range){
 if(!e||e.hp<=0||e.hidden||e.echo||e.node||e.drone||frozen(e))return false;
 if(level===9&&floorAt(player)!==floorAt(e))return false;
 if(level===21&&(e.extra?e.section:e.type)!==exZone(player.x,player.y))return false;
 if(level===22&&(stats.live==='poll'||(e.extra?e.section:e.type)!==tvZone(player.y)))return false;
 const x=e.x-player.x,y=e.y-player.y,d=Math.hypot(x,y);
 return d>.05&&d<range&&clearLine(player,e)&&!behindCover(e,x,y,d);
}
function bossWindow(e){
 if(level===21)return e.started&&!e.hidden&&e.type===exZone(player.x,player.y)&&
  !(e.type===0&&stats.broken<2||e.type===1&&!(clock<e.open));
 if(level===22)return stats.live==='duel'&&stats.round===e.type&&tvZone(player.y)===e.type;
 return arena&&!activeTower&&!e.locked&&!e.casting&&!(clock<e.vent)&&
  !(level===11&&e.phase===3&&clock>=e.open);
}
function bossJet(e,amount){
 if(!difficulty||!bossWindow(e))return amount;
 tactics.boss=e;
 const hard=difficulty===2;
 // Successful arguments and a deliberate weapon swap each buy a short burst.
 if(e.exposed>clock||e.cracked>clock)return amount;
 if(!(clock<e.jetUntil)||e.jetLoad==null){e.jetLoad=0;e.jetChip=0}
 e.jetUntil=clock+(hard?1.85:1.35);
 const limit=hard?7:11;
 if(e.jetLoad<limit){
  const hit=Math.min(amount,limit-e.jetLoad);
  e.jetLoad+=hit;return hit;
 }
 if(!(clock<e.returnReady)&&!e.returnAt&&!(e.wind>0||e.rush>0||e.mark||clock<e.punishUntil)&&cups.length<20&&combatView(e,11)){
  e.returnAt=clock+(hard?.78:1.04);
  e.returnAim=Math.atan2(player.y-e.y,player.x-e.x);
  e.returnReady=clock+(hard?3.6:5);
  window.sfx.play('warning',e);
 }
 // Chip is time limited even during rage, and shared across continuous streams.
 if(clock<e.jetChip)return 0;
 e.jetChip=clock+(hard?.46:.29);
 return 1;
}
function braced(e){
 return e.jetUntil>clock&&e.jetLoad>=(difficulty===2?7:11);
}
function breakBrace(e,duration){
 e.jetUntil=e.jetLoad=e.returnAt=0;
 e.cracked=clock+duration;
}
function returnFire(e){
 if(!e.returnAt)return;
 if(!bossWindow(e)||e.hp<=0||e.stun>0||e.wind>0||e.rush>0||e.mark){e.returnAt=0;return}
 if(clock<e.returnAt||duel?.e===e)return;
 e.returnAt=0;
 if(cups.length>20||!combatView(e,12))return;
 const a=e.returnAim;
 const ricochet=angle=>{
  shootCup(e,angle,'water');cups[cups.length-1].rebound=true;
 };
 ricochet(a);
 if(difficulty===2){ricochet(a-.27);ricochet(a+.27)}
 window.sfx.play('squirt',e);
}
// A combat assignment is not a costume. Keep local faces, including on old saves.
// Only the industrial shield and sprayer uniforms belong in these workplaces.
function uniform(e){
 return level===10&&e.special===2&&e.type===0||level===19&&e.special===0&&e.type===0;
}
// Venue pairs place pressure on different routes. No extra bodies in doorways.
const assignments=[
 '32','13','23','10','12','01','23','30','31','02','20','12','03',
 '10','02','31','12','30','32','01','23','31','13','02','20'
];
const calls=['BLOCK','SKATE','SPLIT','RALLY'];
function staffVenue(){
 let i=0;
 for(const e of enemies){
  if(principal(e)||e.node||e.echo||e.drone||e.crew||e.copy!==undefined||e.type>2||
     (level===5||level===11)&&e.type===2||level===7&&e.type===1||level===8&&e.type===0||
     level===23&&e.type===0)continue;
  if(i++%4!==1)continue;
  const pair=assignments[level];
  e.special=level===0?[3,1,0,2][e.type]:
    level===24?[2,3,0,2][e.type]:
    level===23?[0,2,3,1][hall(e.x,e.y)]:+pair[(i>>2)%2];
  e.readyAt=2+(i%7)*.32;
 }
}
// Level objectives can interrupt or alter a specialist's telegraphed move.
function disrupted(e){
 switch(level){
  case 0:return stats.jukebox&&e.y<12;
  case 1:return stats.wash>0&&e.special===3;
  case 2:return stats.power&&stats.beat>0&&e.special===3;
  case 3:return cards===1?e.x<12:cards===2&&e.x>=27;
  case 4:return waterCell(e.x,e.y)&&e.special===1;
  case 5:return e.y>=25&&e.y<30&&(cards&2);
  case 6:return stats.hot>0&&e.special===3;
  case 7:return stats.parade;
  case 8:return stats.jammed>clock;
  case 9:return stats.jamFloor===floorAt(e)&&stats.jamUntil>clock;
  case 10:return cards===3&&ventReady();
  case 11:return stats.leak&&waterCell(e.x,e.y)===3;
  case 12:return stats.onAir&&!stats.remixed&&e.special===3;
  case 13:return stats.checked&&(stats.missed||stats.seconds<12);
  case 14:return Math.abs(stats.roll)>.85||seaDepth(e.x,e.y)>.6;
  case 15:return stats.streak>=3&&Math.round(festBeat())===stats.lastHit;
  case 16:return e.x>=22&&tunnel();
  case 17:return stats.requiem||stats.vigil&&stats.notes===1;
  case 18:return stats.cold[cellOf(e)];
  case 19:return stats.driving;
  case 20:return stats.disabled&(1<<e.type);
  case 21:return stats.muted>0&&e.special===3;
  case 22:return stats.live==='poll'||stats.cast&&e.special===3;
  case 23:return stats.boost>0;
  case 24:return stats.cut&&e.special===2;
 }
}
function specialist(e,dt){
 const k=e.special;
 if(k==null)return false;
 const cancel=()=>{e.castAt=0;e.readyAt=clock+2};
 if(e.stun>0||e.foam>0||e.wind>0||e.rush>0||e.bait||e.baitRun||e.order||
   e.dodgeEnd>clock||e.exposed>clock||e.backOff>clock||frozen(e)||duel||
   stats.driving||stats.bird||stats.parade||e.detour>clock||
   level===0&&stats.jukebox&&e.crew||level===20&&stats.mirror&&e.copy!==undefined){
  if(e.castAt)cancel();
  return false;
 }
 if(!e.castAt&&clock<e.readyAt)return false;
 if(disrupted(e)||!combatView(e,8)){
  if(e.castAt)cancel();
  return false;
 }
 const x=player.x-e.x,y=player.y-e.y,d=Math.hypot(x,y);
 if(!e.castAt){
  if(d<1.6||clock<(tactics.specialAt||0)||clock<balance[difficulty].delay)return false;
  e.castAt=clock+[.85,.65,1.05,1.25][k]+(difficulty?0:.35);
  e.vector=Math.atan2(y,x);
  tactics.specialAt=clock+(difficulty===2?1.1:1.75);
  engage(e);
 }
 e.age+=dt;
 if(clock<e.castAt)return true;
 e.castAt=0;e.readyAt=clock+(difficulty===2?4:6);
 e.wait=Math.max(.65,e.wait);
 const aim=e.vector;
 if(k===0){
  // Screen the nearest ally by intercepting the player's firing lane.
  let target=e;
  for(const a of enemies)if(a!==e&&!principal(a)&&a.hp>0&&a.special==null&&
    Math.hypot(a.x-e.x,a.y-e.y)<3&&clearLine(e,a)&&clearLine(player,a)){target=a;break}
  const angle=Math.atan2(player.y-target.y,player.x-target.x);
  e.order={role:'PRESS',start:clock,end:clock+.95,x:target.x+1.3*Math.cos(angle),y:target.y+1.3*Math.sin(angle)};
  e.coverUntil=clock+1.6;
 }else if(k===1){
  e.side=-e.side;
  e.order={role:'FLANK',start:clock,end:clock+1.05,x:e.x+3*Math.cos(aim+e.side*1.2),y:e.y+3*Math.sin(aim+e.side*1.2)};
  if(cups.length<18)shootCup(e,aim,'water');
 }else if(k===2){
  // The safe gap between both shots tracks the original aim, never the player.
  if(cups.length<18)for(const sign of [-1,1])shootCup(e,aim+sign*.24,'water');
 }else{
  let count=0;
  for(const a of enemies){
   if(a===e||principal(a)||a.order||a.castAt||a.wind>0||a.rush>0||a.stun>0||a.foam>0||a.crew||
     Math.hypot(a.x-e.x,a.y-e.y)>5||!combatView(a,8))continue;
   a.order={role:'PRESS',start:clock+.18,end:clock+1,x:player.x,y:player.y};
   if(++count===2)break;
  }
  if(!count&&cups.length<18)shootCup(e,aim,'water');
 }
 window.sfx.play(k===0?'metal':'squirt',e);
 return true;
}
function tacticalStep(){
 const t=tactics;
 if(!difficulty)return;
 if(t.boss){
  if(t.boss.hp<=0)t.boss=null;
  else returnFire(t.boss);
 }
 if(clock<t.scan||clock<balance[difficulty].delay)return;
 t.scan=clock+.24;
 const team=t.actors;team.length=0;
 for(const e of enemies){
  if(principal(e)||e.castAt||e.order||level===23&&stats.run===1&&e.type===0||!(e.alert||e.engaged)||e.wind>0||e.rush>0||e.bait||e.baitRun||
     e.foam>0||e.stun>0||e.exposed>clock||e.backOff>clock||e.dodgeEnd>clock||
     level===0&&stats.jukebox&&e.crew||level===20&&stats.mirror&&e.copy!==undefined||
     !combatView(e,8))continue;
  team.push(e);
  if(team.length===6)break;
 }
 const moving=Math.hypot(lateralX,lateralY);
 // A change of direction actively erases the previous prediction.
 const side=lateralY*cos-lateralX*sin,seen=team.length>0;
 t.strafe=clamp(t.strafe*.73+(seen&&Math.abs(side)>1?Math.sign(side):0),-3,3);
 t.back=clamp(t.back+(seen&&lateralX*cos+lateralY*sin<-.9?1:-2),0,6);
 t.still=clamp(t.still+(seen&&moving<.45?1:-2),0,8);
 t.jet=clamp(t.jet+(seen&&held&&!refill&&[4,5,6,11,12].includes(slot)?1:-2),0,6);
 t.read=!seen?'':refill>0?'RELOAD':t.jet>=3?'SPLIT':t.back>=3?'CHASE':
  Math.abs(t.strafe)>1.9?'CUT OFF':t.still>=5?'PIN':'';
 if(clock<t.next||!seen||!t.read&&difficulty===1||duel||stats.driving||stats.bird||stats.parade)return;
 // A lone pursuer can close a gap on a reload, but cannot lay down cover alone.
 if(team.length===1){
  const e=team[0];
  if(t.read==='RELOAD'&&Math.hypot(player.x-e.x,player.y-e.y)>2.4){
   e.order={role:'PRESS',start:clock,end:clock+.62,x:player.x,y:player.y};
   t.next=clock+2.6;
  }
  return;
 }
 const hard=difficulty===2;
 const plan=t.read||'FLANK';
 const distance=e=>(player.x-e.x)**2+(player.y-e.y)**2;
 team.sort((a,b)=>distance(a)-distance(b));
 const front=team[0],rear=team[team.length-1];
 const right=t.strafe<0?-1:1;
 const run=plan==='RELOAD'||plan==='CHASE';
 const width=plan==='SPLIT'?2.8:1.65;
 const assign=(e,role,wing,delay)=>{
  e.order={role,start:clock+delay,end:clock+delay+(hard?1.08:.84),
   x:player.x+clamp(lateralX*.55,-1.65,1.65)-sin*wing,
   y:player.y+clamp(lateralY*.55,-1.65,1.65)+cos*wing};
 };
 assign(front,run?'PRESS':'FLANK',run?0:width*right,0);
 if(hard&&team.length>2)assign(team[1],'FLANK',-width*right,.28);
 if(distance(rear)>8&&cups.length<16&&!(leadActor()?.wind>0||clock<stats.supportAfter)){
  assign(rear,'COVER',0,0);
  rear.order.end=clock+(hard?.88:1.12);
  rear.order.aim=Math.atan2(rear.order.y-rear.y,rear.order.x-rear.x);
 }else assign(rear,'FLANK',-width*right,.32);
 t.next=clock+(hard?3.25:4.4);
 t.call=plan;t.until=clock+1.05;
}
function followOrder(e,dt){
 const o=e.order;
 if(!o)return false;
 if(e.foam>0||e.stun>0||e.wind>0||e.rush>0||e.bait||e.baitRun||e.exposed>clock||
   e.dodgeEnd>clock||e.backOff>clock||frozen(e)||e.hidden||duel?.e===e||
   level===0&&stats.jukebox&&e.crew||level===20&&stats.mirror&&e.copy!==undefined||
   level===9&&floorAt(e)!==floorAt(player)||level===22&&(stats.live==='poll'||e.section!==tvZone(player.y))||
   level===21&&e.section!==exZone(player.x,player.y)){
  e.order=null;return false;
 }
 if(clock<o.start)return false;
 if(e.detour>clock||stats.driving||stats.parade||stats.bird){e.order=null;return false}
 const d=Math.hypot(e.x-player.x,e.y-player.y);
 if(clock>=o.end||d<1.1){
  e.order=null;
  if(o.role==='COVER'&&d>=1.1&&cups.length<20&&combatView(e,9)){
   // Lock the final line before release so a late reversal still dodges it.
   shootCup(e,o.aim,'water');e.wait=1.35;return true;
  }
  return false;
 }
 e.age+=dt;e.wait=Math.max(0,e.wait-dt);
 if(o.role==='COVER'){
  if(o.end-clock>.38)o.aim=readStrafe(e);
  return true;
 }
 const x=o.x-e.x,y=o.y-e.y,len=Math.hypot(x,y);
 if(len<.24){e.order=null;return false}
 const step=dt*(o.role==='PRESS'?3.35:2.72)*balance[difficulty].pace/len;
 const u=e.x,v=e.y;
 move(e,x*step,y*step,.18);
 if(u===e.x&&v===e.y){e.order=null;return false}
 return true;
}
// R41B. Sample the simulation's actual attack timers. Keep HUD work out of AI.
function leadActor(){
 if(level===21)return enemies[exZone(player.x,player.y)];
 if(level===22)return tvZone(player.y)===stats.round&&['trial','duel'].includes(stats.live)?enemies[stats.round]:null;
 return arena?guru:null;
}
function leadCue(e){
 let cue;
 function offer(label,left,span,source=e,safe=false){
  if(left>0&&left<=span+.001&&(!cue||left<cue.left))cue={label,left,span,source,safe};
 }
 if((level===23||level===22)&&stats.target){
  const a=stats.target,inside=Math.hypot(player.x-a.x,player.y-a.y)<(level===23?1.65:1.45);
  offer(inside?'MARK / MOVE':'MARK / CLEAR',level===23?stats.delay:a.until-clock,level===23?1.4:1.25,a,!inside);
 }
 if(!e||e.hp<=0)return cue;
 if(level===9&&e.mark){
  const inside=Math.hypot(player.x-e.mark.x,player.y-e.mark.y)<1.6;
  offer(inside?'RED TAPE / MOVE':'TAPE / CLEAR',e.mark.time,1.45,e.mark,!inside);
 }
 if(level===12&&e.phase===2)offer('SPEAKERS / GAP',e.wait,.95);
 if(level===18&&e.phase===3)offer('EMBERS / GAP',stats.rain-clock,1);
 if(e.returnAt)offer('RETURN / DODGE',e.returnAt-clock,difficulty===2?.78:1.04);
 if(e.wind>0){
  let label='VOLLEY / DODGE',left=e.wind,span=e.tellSpan||left;
  if(e.attack==='RUSH'||e.attack==='SPIN'||level===19||level===12&&e.phase===3)label='RUSH / SIDESTEP';
  if(level===7)label='BAN WAVE / DODGE';
  if(level===10&&e.pulse||level===11&&e.phase>=2&&e.volley%2===0)label='RING / FIND GAP';
  if(level===13)label='BAGS / SIDESTEP';
  if(level===14)label=e.volley%2?'LOBSTER / DODGE':focus||keys.has('z')?'SURGE / BRACED':'SURGE / HOLD Z';
  if(level===15){
   left=e.strike-festBeat();span=e.beatSpan||3;
   label=e.slam?(Math.abs(player.x-e.lane)<1.6?'DROP / MOVE':'DROP / HOLD'):'VINYL / DODGE';
  }
  if(level===16){
   const offset=5.5+((e.volley+1)*3)%7-player.x;
   label=Math.abs(offset)<1.15?'GAP / HOLD':offset>0?'GAP / EAST':'GAP / WEST';
  }
  if(level===17&&e.blink)label='BATS / BLINK';
  if(level===18&&e.phase>=2)label=e.doused?'RUNE / DOUSED':'SPRAY RUNE / MOVE';
  if(level===21)label=e.type===3?(Math.hypot(player.x-e.tx,player.y-e.ty)<1.3?'GUILT / MOVE':'GUILT / GAP'):e.type===0?'AMP / DODGE':'EX / SIDESTEP';
  if(level===22)label='LIVE / DODGE';
  if(level===23)label='MIC / SIDESTEP';
  offer(label,left,span,e,level===18&&e.doused);
 }
 return cue;
}
function drawLeadCue(c){
 const dx=c.source.x-player.x,dy=c.source.y-player.y;
 const side=dy*cos-dx*sin,ahead=dx*cos+dy*sin;
 const direction=Math.hypot(dx,dy)<.45?'HERE':Math.abs(side)>Math.abs(ahead)?(side>0?'RIGHT':'LEFT'):ahead<0?'BACK':'FRONT';
 const tag=c.label+' / '+direction, width=tag.length*6+10,x=(w-width)>>1;
 const tint=c.safe?aqua:c.left/c.span<.32?'#ff759e':orange;
 box(x,7,width,17,ink);type(tag,x+5,10,paper);
 box(x+3,20,width-6,2,'#60415a');
 box(x+3,20,Math.ceil((width-6)*c.left/c.span),2,tint);
}
function paceLead(){
 const e=leadActor();
 if(tactics.lead&&tactics.lead!==e){
  const old=tactics.lead;
  old.wind=old.rush=old.returnAt=0;old.telling=old.wasAttacking=false;old.mark=null;
  old.wait=Math.max(old.wait||0,.85);
 }
 tactics.lead=e;
 if(!e||e.hp<=0)return;
 if(e.wind>0){
  if(!e.telling){
   e.tellSpan=e.wind;e.telling=true;
   if(level===15)e.beatSpan=Math.max(.01,e.strike-festBeat());
   if(!e.hidden&&clearLine(e,player)&&!(level===17&&e.blink))window.sfx.play('warning',e);
  }
  // Keep the secondary stream counter out of an active primary attack.
  e.returnAt=0;
 }else e.telling=false;
 // After a major cast, give the player a short, readable counter window.
 if(e.wasAttacking&&!(e.wind>0||e.rush>0||e.mark)&&bossWindow(e)&&e.wait>.5){
  e.punishUntil=clock+[.85,.68,.52][difficulty];
 }
 e.wasAttacking=e.wind>0||e.rush>0;
 if(e.phase!==e.lastPhase){
  if(e.lastPhase!=null&&e.phase>e.lastPhase){
   e.returnAt=0;e.wait=Math.max(e.wait||0,[1.25,1,.8][difficulty]);
   if(!e.rush&&!e.wind)e.cracked=Math.max(e.cracked||0,clock+.55);
  }
  e.lastPhase=e.phase;
 }
}

function tacticalHUD(){
 if(!duel&&!keys.has('tab')){
  const cue=leadCue(leadActor());
  if(cue)return drawLeadCue(cue);
  const lead=leadActor();
  if(lead?.hp>0&&lead.punishUntil>clock&&bossWindow(lead)&&!braced(lead)&&!(lead.exposed>clock||lead.cracked>clock)){
   const x=(w-86)>>1;
   box(x,7,86,14,ink);type('COUNTER / HIT',x+4,10,aqua);
   box(x+3,19,80*(lead.punishUntil-clock)/[.85,.68,.52][difficulty],2,aqua);
   return;
  }
 }
 const t=tactics,e=t.boss;
 if(!difficulty||!t||duel||keys.has('tab'))return;
 let label='',color=aqua;
 if(e&&e.hp>0&&bossWindow(e)){
  if(e.returnAt){label='RETURN FIRE / MOVE';color=orange}
  else if(e.exposed>clock||e.cracked>clock)label='OPEN '+(Math.max(e.exposed||0,e.cracked||0)-clock).toFixed(1);
  else if(braced(e)){label='BRACED / PUMP OR G';color=pink}
 }
 if(!label&&t.until>clock){label='PACK / '+t.call;color=orange}
 if(!label)return;
 const x=(w-label.length*6)>>1;
 box(x-4,7,label.length*6+8,13,ink);type(label,x,10,color);
}

function soak(e,amount,weapon,stream=null){
  if(e.castAt){e.castAt=0;e.readyAt=clock+3}
  if(e.coverUntil>clock){
   e.coverUntil=0;
   if(!rage&&weapon!==1&&weapon!==3&&weapon!==2){scatter(e.x,e.y,.72,9,orange);window.sfx.play('metal',e);return}
  }
  if(difficulty&&principal(e)&&e.hp>0){
   if(weapon===6||stream==='hose'||stream==='lightJet'){
    amount=bossJet(e,amount);if(!amount)return;
   }else if(weapon===1&&stream==='pump'&&braced(e)&&bossWindow(e)){
    breakBrace(e,difficulty===2?1.15:1.48);
    window.sfx.bell(1);
   }
  }
  if(level===23&&e===guru)return apexHit(amount);
  if(level===22&&!e.extra)return tvHit(e,amount);
  if(level===21&&!e.extra)return exHit(e,amount);
  if(level>=16&&e===guru){
   if(!arena||e.hp<=0)return;
   if(level===18&&e.casting)return;
   const minHP=level===20&&e.phase===1?60:level===19&&e.phase===1?65:level===18?[0,80,40,0][e.phase]:0;
   e.hp=Math.max(minHP,e.hp-amount*(rage?2:1));scatter(e.x,e.y,.8,9,aqua);
   if(!e.hp&&level===18){
    for(const c of Object.keys(stats.hot)){stats.cold[c]=true;floors[c]=art.abyss[7]}
    for(const b of enemies)if(b.hp>0&&b.y<18){b.hp=0;stats.kos++;scatter(b.x,b.y,.75,12,aqua)}
    window.sfx.play('burst',e);scatter(e.x,e.y,1.3,40,orange);
   }
   if(!e.hp){stats.kos++;arena=false;cups.length=0;finisher(e);tell(level===20?'DELETE NORTH':level===19?'EXIT NORTH':endHint());saveRun()}
   return;
  }
  if(level===15&&e===guru){
   if(!arena||e.hp<=0)return;
   e.hp=Math.max(0,e.hp-amount*(rage?2:1));scatter(e.x,e.y,.8,9,'#ff82e1');
   if(!e.hp){stats.kos++;arena=false;cups.length=0;finisher(e);tell('E / MUTE THE DECKS')}
   return;
  }
  if(level===14&&e===guru){
   if(!arena||e.hp<=0)return;
   e.hp=Math.max(0,e.hp-amount*(rage?2:1));scatter(e.x,e.y,.8,10,aqua);
   if(!e.hp){stats.kos++;arena=false;cups.length=0;finisher(e);tell(stats.launched?'ESCAPE EAST':'LAUNCH CREW WEST')}
   return;
  }
  if(level===13&&e===guru){captainHit(amount);return}
  if(level===12&&e===guru){chadHit(amount*(rage?2:1));return}
  if(level===11&&e===guru){moistHit(amount*(rage?2:1));return}
  if(level===11&&e.type===2&&e.hp>0&&(e.ring??4)>0&&!rage&&weapon!==3&&weapon!==9){
    e.ring=Math.max(0,(e.ring??4)-amount);tell(e.ring?'PUNCTURE RING':'DEFLATED');window.sfx.play('squeak',e);return;
  }
  if(level===10&&e===guru){tankHit(amount*(rage?2:1));return}
  if(level===9&&e===guru){reviewHit(amount*(rage?2:1));return}
  if(level>=8||((inventory&256)&&e!==guru)){
    if(e.hp<=0)return;
    if(weapon===8&&amount<900){
      if(frozen(e)){shatter(e);return}
      e.ice=clock+5;e.slide=e.wind=e.rush=0;if(!stats.taught){stats.taught=true;tell('PUMP / SHATTER   WASHER / LAUNCH')}frost(e.x,e.y);
      scatter(e.x,e.y,.65,20,'#b0ffff');annoy(6);return;
    }
    if(frozen(e)){
      if(weapon===4||weapon===6){
        const a=Math.atan2(e.y-player.y,e.x-player.x);
        e.vx=Math.cos(a)*10;e.vy=Math.sin(a)*10;e.slide=.55;e.ice=clock+1;return;
      }
      if(weapon===1||weapon===3){shatter(e);return}
    }
    if(level===8&&e.type>0&&weapon!==8&&weapon!==3&&!rage&&!frozen(e)){
      const knight=enemies.find(o=>o.type===0&&o.hp>0&&!frozen(o)&&o.foam<=0&&Math.hypot(o.x-e.x,o.y-e.y)<1.65&&clearLine(o,e));
      if(knight){e.ward=clock+.42;knight.guardUntil=clock+.45;soak(knight,Math.max(1,amount*.6|0),weapon);return}
    }
  }
  if(e.echo){e.hp=0;scatter(e.x,e.y,.7,15,'#56fffd');return}
  if(level===7){
    if(e===guru){adminHit(amount*(rage?2:1));return}
    if(e.type===1&&(e.pillow??5)>0&&!rage){
      e.pillow=Math.max(0,(e.pillow??5)-amount);
      scatter(e.x,e.y,.72,13,'#ffaada');if(!e.pillow)tell('PILLOW / WATERLOGGED');return;
    }
    if(clock<e.shield&&!rage){scatter(e.x,e.y,.7,7,'#ff485b');return}
  }
  if(e===guru&&level===6){hitKing(amount*(rage?2:1));return}
  if(e===guru){hurtBoss(amount,weapon);return}
  if(e.hp<=0)return;
  annoy(3);
  if(level===5&&e.type===2&&e.plate!==0&&e.wind<=0&&!(clock<e.open)&&!rage&&weapon!==3){
    e.plate=(e.plate??4)-1;window.sfx.play('metal',e);
    tell(e.plate?'PLATE / BAIT SLAM':'PLATE BROKEN');return;
  }
  const brace=difficulty&&weapon===6&&!rage&&!(e.exposed>clock)&&clock<e.steady;
  if(weapon===6&&!brace){shove(e);e.steady=clock+1.3}
  if(brace)amount=Math.max(1,Math.ceil(amount*.55));
  // On Bad Day light fire can interrupt the tell, but not an already
  // committed last fraction of a second. Pump and foam still interrupt.
  const committed=difficulty===2||difficulty===1&&(e.rush>0||e.wind>0&&e.wind<=.26);
  const commit=committed&&!rage&&!(e.exposed>clock)&&(e.rush>0||e.wind>0)&&[0,4,5,6].includes(weapon);
  const wind=e.wind,rush=e.rush;
  if(rage){shove(e);amount*=2;if(amount>=e.hp&&!(level===12&&weddingFinish(e)))finisher(e)}
  if(amount>=e.hp)annoy(15);
  e.hp-=amount;e.stun=[.12,.42,.42,.62,.09,.09,.12,.04,.22,.85,.5,.16,.12][weapon]??.12;e.wind=e.rush=0;
  if(e.hp>0){
   if(commit){e.wind=wind;e.rush=rush;e.stun=0}
   else if(e.crash>0)e.stun=Math.max(e.crash,e.stun);
   else if(brace)e.stun=0;
   if(difficulty&&!commit&&!(e.exposed>clock)&&!(clock<e.dodgeAgain)&&[0,4,5,6].includes(weapon)){
    sidestep(e,false);e.dodgeEnd+=e.stun;
   }
  }
  scatter(e.x,e.y,.72,e.hp<=0?27:9,weapon===2?'#a4ffc6':'#32dafa');
  e.goal=cellOf(player);e.alert=true;e.until=clock+3.6;
  if(e.hp>0){
    const dx=e.x-player.x,dy=e.y-player.y,k=[.03,.19,.06,.28,.145,.05,.085,.02,.1,.5,.42,.16,.24][weapon]/Math.max(.2,Math.hypot(dx,dy));
    move(e,dx*k,dy*k,.17);return;
  }
  chain=clock<=chainUntil?chain+1:1;chainUntil=clock+3.2;
  if(chain%3===0)supply();
  stats.best=Math.max(stats.best,chain);stats.kos++;
  if(chain>=2||stats.kos===4)remark(3);
  window.sfx.play('slap',e);
  if(weapon===4&&level===4)window.sfx.quip(55);
  if(weapon===3&&level<4)window.sfx.quip(15);
  else if(!window.sfx.talk(e.type,true,0,null,e))window.sfx.play('grunt',e);
}
function remark(event){if(level>=10)return;if(level===9){if(event===2)window.sfx.call(217);return}if(level===8){window.sfx.call([192,195,191,188,190][event]);return}window.sfx.quip(level===7?[128,128,127,128,128][event]:level===6?[102,101,101,102,102][event]:level===5?[75,77,76,78,79][event]:level===4?[56,50,57,56,58][event]:29+5*level+event)}
function reset(){
  player.zap=0;
  soundUntil=priorityUntil=0;$('soundCue').textContent='';
  resetBurn();resetTactics();
  ride=null;$('lift').hidden=true;
  openingVolley=guardUntil=slow=finishTime=0;difficulty=Number($('difficulty').value);
  patience=rage=meltdowns=0;lastCheck='';$('snap').hidden=true;
  Object.assign(player,{x:10.5,y:8.15,dir:-Math.PI/2,pitch:0,hp:100,ammo:12});
  setupLevel(Number($('venue').value));
  cos=Math.cos(player.dir);sin=Math.sin(player.dir);
  $('phone').firstElementChild.textContent=level===12?'MIA':'MIA / CALL';
  $('radio').style.backgroundImage='url('+(level===12?art.wedding:level===11?art.summer:level===10?art.works:level===9?art.karen:art.episode)+')';
  if(level===11){$('radio').style.backgroundPosition='0 100%';$('radio').firstElementChild.textContent='THE MOIST FATHER'}
  if(level===10){$('radio').style.backgroundPosition='0 100%';$('radio').firstElementChild.textContent='PRESSURE KING'}
  if(level===9){$('radio').style.backgroundPosition='0 100%';$('radio').firstElementChild.textContent='KAREN / HR'}
  stats={tour:true,spillway:true,overtime:true,chaos:true,descent:true,detours:true,offScript:true,r20:true,shots:0,hits:0,broken:0,kos:0,best:0,nextMist:0,elapsed:0,damage:0};
  if(level>=12||(inventory&2048))Object.assign(stats,{pressure:0,vx:0,vy:0,slicks:[]});
  if(level===24)Object.assign(stats,{studio:2,cut:false,safe:0,alarms:0,alarm:0,exposure:0});
  if(level===23)Object.assign(stats,{run:0,line:0,leg:1,travel:0,noise:0,jams:0,boost:0,grace:4,rams:0,reinforcements:0,panels:0,pulse:9,nextBark:15});
  if(level===22)Object.assign(stats,{round:0,live:"walk",results:[],retakes:0});
  if(level===21)Object.assign(stats,{order:[],muted:0});
  if(level===20)Object.assign(stats,{matches:0,disabled:0,taunts:[0,0,0],nextDate:0,badDates:0});
  if(level>=16)Object.assign(stats,{revised:true,notes:0,spark:0,cold:{},hot:{}});
  if(level===15)Object.assign(stats,{wings:0,dives:0,perfect:0,beatHits:0,streak:0,bestBeat:0});
  if(level===14)Object.assign(stats,{roll:0,seals:0,flood:[.18,.27],pump:false,launched:false});
  if(level===13){stats.seconds=0;stats.reverse=false}
  if(level===12)Object.assign(stats,{mia:{x:23,y:43.5,type:7,hp:100,age:0,side:1,foam:0,stuck:0,next:0,meter:0,fury:0,snaps:0,throwAt:0},remix:1});
  chain=chainUntil=blind=clouds.length=drops.length=0;
  wash.clear();wetMarks.length=0;dryFloor();drainLine();
  dressCover();stockDrums();
  slot=swap=bannerTime=0;tanks=[12,6,4,2,60,40,72,1,8,1,3,48,96];
  props.forEach(p=>p.used=!!p.spirit);
  enemies.length=cups.length=balloons.length=bursts.length=0;
  spawns.forEach(([x,y,type])=>enemies.push({x,y,type,foam:0,rush:0,crash:0,hp:level===24?[5,7,11,6][type]:level===23?[7,8,9,150][type]:level===22?tvHP[type]:level===21?exLife[type]:level>=16?[6,7,8,level===20?120:level===19?130:level===18?120:70][type]:level===15?[7,6,9,90][type]:level===14?[6,5,8,64][type]:level===13?[6,5,9,48][type]:level===12?[7,6,5,5,7,phaseHP*3][type]:level===11?[4,6,6,5,9,phaseHP*3][type]:level>=9?[5,7,8,phaseHP*3][type]:level===8?[10,6,7,5][type]:level===7?[6,7,5,6,4,7,phaseHP*3][type]:type===4?phaseHP*3:type===3?5:[[4,3,7],[5,4,8],[5,4,9],[6,5,10],[5,6,11],[7,5,12],[6,5,7]][level][type],age:0,wind:0,wait:1,stun:0,dead:0}));
  if(level===24){
    enemies.forEach((e,i)=>{e.wait+=i%4*.22});
  }else if(level===4||level===6||level===7||level>=9){
    guru=level===8||level===24?null:enemies.find(e=>e.type===(level>=13?3:level>=11?5:level>=9?3:level===7?6:4));
    Object.assign(guru,{phase:1,volley:0});
  }
  if(level===21||level===22)enemies.slice(4).forEach((e,i)=>{
    e.extra=true;e.hp=3+e.type;e.wait=1.2+i%4*.55;
    e.section=level===22?tvZone(e.y,e.x):exZone(e.x,e.y);
    if(level===21)e.origin=[2,0,20,7][e.section]??0;
  });
  if(level===23){
    // Seat each faction in its own hall. The keynote draws from all three.
    const seats=[0,0,0];
    enemies.forEach((e,i)=>{
      if(e===guru)return;
      const roomId=hall(e.x,e.y);
      e.hall=roomId===3?seats.indexOf(Math.min(...seats)):roomId;
      const row=delegates[e.hall];
      e.origin=row[seats[e.hall]++%row.length];
      e.wait+=i%3*.55;
    });
  }
  enemies.forEach((e,i)=>e.side=i%2?1:-1);startJob();staffVenue();
  zoom=cooldown=refill=hit=hurt=step=flash=0;
  sway=lift=stride=clock=0;sprayDrops.length=0;
  if(runMode==='plus'){
    let order=0;
    for(const e of enemies)if(e!==guru&&!e.node&&!e.echo&&(!(level===21||level===22)||e.extra)&&++order%3===0)e.hp+=2;
  }
  if(difficulty===2)for(const e of enemies)if(!principal(e)&&!e.node&&!e.echo&&!e.drone)e.hp+=Math.max(1,Math.ceil(e.hp*.22));
  if(runMode==='fury')patience=100;
  if(level===13)rollLuggage();
  restart=false;
  hud();
}
// Grid traversal uses unnormalized camera rays so depth is perpendicular to the screen.
let face, u, wallX, wallY;
function trace(dx,dy,pitch){
  let x=player.x|0,y=player.y|0;
  const sx=dx<0?-1:1, sy=dy<0?-1:1;
  const tx=1/Math.abs(dx||1e-10), ty=1/Math.abs(dy||1e-10);
  let ax=(dx<0?player.x-x:x+1-player.x)*tx, ay=(dy<0?player.y-y:y+1-player.y)*ty,d;
  do {
    face=ax<ay;
    if(face){d=ax;ax+=tx;x+=sx}
    else {d=ay;ay+=ty;y+=sy}
  } while(map[y][x]==='.'||pitch!==undefined&&parapet[y*64+x]!==-Infinity&&
    feet(player)+.64+pitch*(pitch<0?Math.min(ax,ay):d)>parapet[y*64+x]&&!(level===16&&player.x>=22&&tunnel()));
  wallX=x;wallY=y;
  u=face?player.y+dy*d:player.x+dx*d;
  u-=Math.floor(u);
  if(face?dx<0:dy>0)u=1-u;
  return d;
}
// Office props stay on their own floor. Rebuild after reset or checkpoint restore.
let officeSource,officeCount;
const officeProps=[[],[],[],[]];
function officeScenery(a){
  if(officeSource!==props||officeCount!==props.length){
    officeSource=props;officeCount=props.length;
    for(const floor of officeProps)floor.length=0;
    for(const p of props)officeProps[floorAt(p)].push(p);
  }
  return officeProps[floorAt(a)];
}
const pickups=new Set([17,24,36,37,56,84,101,109,130,149,166,167,185,328]);
function solidProp(p){
  return !p.used&&!p.sent&&!p.parcel&&!p.spirit&&!p.luggage&&p.r>0&&!pickups.has(p.id)&&(p.id<66||p.id>67);
}
// Check the destination floor before changing floors or committing a checkpoint.
function clearLanding(x,y){
  for(const dx of [0,-.18,.18])for(const dy of [0,-.18,.18])
    if(tile(x+dx,y+dy)!=='.')return false;
  return !props.some(p=>solidProp(p)&&Math.hypot(p.x-x,p.y-y)<p.r+.18)&&
    !enemies.some(e=>!e.used&&e.hp>0&&Math.hypot(e.x-x,e.y-y)<.5);
}
function move(a,dx,dy,r){
  if(a===player)r=Math.max(r,stats.driving?.34:.18); // Currents must respect the walking footprint.
  const scenery=level===9?officeScenery(a):props;
  function clear(x,y){
    if(level===22&&a!==player&&a.type!==undefined&&tvZone(y,x)!==(a.section??a.type))return false;
    if(level===21&&a!==player&&a.type!==undefined&&exZone(x,y)!==(a.section??a.type))return false;
    // Keep the camera outside moving actors in every venue. Permit escape
    // from old checkpoints where the two footprints already overlap.
    if(a!==player){
      const gap=(player.x-x)**2+(player.y-y)**2;
      if(gap<(r+.18)**2&&gap<=(player.x-a.x)**2+(player.y-a.y)**2)return false;
    }
    return stepOK(a,x,y)&&tile(x-r,y-r)==='.' && tile(x+r,y-r)==='.' &&
      tile(x-r,y+r)==='.' && tile(x+r,y+r)==='.' &&
      !scenery.some(p=>{
        if(!solidProp(p))return false;
        const d=(p.x-x)**2+(p.y-y)**2;
        return d<(r+p.r)**2&&d<=(p.x-a.x)**2+(p.y-a.y)**2;
      }) &&
      !enemies.some(e=>{
        if(e===a||e.hp<=0||e.used)return false;
        const dist=(e.x-x)**2+(e.y-y)**2;
        // A moving platform or old save can leave two actors intersecting.
        // Only an outward step may pass while their footprints still overlap.
        return dist<(r+.17)**2&&dist<=(e.x-a.x)**2+(e.y-a.y)**2;
      });
  }
  // Sweep knockback, frame stalls and fast belts through the same cells
  // as ordinary movement. Slide along a blocked axis without crossing it.
  const steps=Math.ceil(Math.max(Math.abs(dx),Math.abs(dy))/.14);
  if(!steps||!Number.isFinite(steps))return;
  dx/=steps;dy/=steps;
  for(let i=0;i<steps;i++){
    if(dx&&clear(a.x+dx,a.y))a.x+=dx;
    if(dy&&clear(a.x,a.y+dy))a.y+=dy;
  }
}
// No hard ammo gates. Pressure is paid in time and position.
const balance=[
 {damage:.55,fill:.72,pace:.83,grace:.55,delay:2.3,hint:'Gentle pursuit • Fast refills • Longer recovery after a hit'},
 {damage:1,fill:1,pace:1.06,grace:.21,delay:1.7,hint:'Packs punish habits • Pump breaks a boss brace • G opens a damage window'},
 {damage:1.28,fill:1.09,pace:1.19,grace:.16,delay:1.15,hint:'Crossfire • Predictive rushes • Dodge return fire or break the brace with your pump'}
];
let fillTime=1,guardUntil=0,openingVolley=0;
// Stagger newly alerted groups. Existing attack animations and boss clocks stay in sync.
function engage(e){
 if(e.engaged)return;
 e.engaged=true;
 // Let the first act introduce a group in waves. Later acts keep faster reads.
 const early=level<=2&&clock<8;
 const gap=early?[.64,.39,.16][difficulty]:[.52,.28,.13][difficulty];
 const ready=Math.max(clock,Math.min(clock+gap*3,openingVolley));
 e.wait=Math.max(e.wait||0,ready-clock);
 openingVolley=ready+gap;
}
function supply(){
 if(rage||refill||slot===7||spec().size<4||player.ammo>=spec().size)return;
 const amount=Math.min(spec().size-player.ammo,Math.ceil(spec().size*[.4,.25,.13][difficulty]));
 player.ammo+=amount;
 stats.reclaimed=(stats.reclaimed||0)+amount;
 stats.supplyUntil=clock+1.2;stats.bonus=amount;
}
function refillTime(){
 const heavy=slot===9||slot===3||slot===10;
 const cost=(heavy?1.18:1)*(waterCell(player.x,player.y)?.7:1);
 return spec().fill*balance[difficulty].fill*cost*(1-.42*player.ammo/spec().size);
}
function reload(){
  if(stats.charge||rage || refill || player.ammo===spec().size)return;
  fillTime=refill=refillTime();
  stats.wetFill=!!waterCell(player.x,player.y);
  stats.refills=(stats.refills||0)+1;
  window.sfx?.play('fill');
}
const balloons=[],bursts=[];
function splashCrown(b,count,color){
  puddle(b.x,b.y,b.geyser?1.7:b.small?.39:.89);
  const first=drops.length;
  scatter(b.x,b.y,Math.max(.06,b.height||0),count,color);
  for(let i=first;i<drops.length;i++){
    const a=drops[i];
    a.bounce=true;a.life+=.36;
    a.vx*=2;a.vy*=2;a.vz*=1.35;
  }
}
function burst(b){
  splashCrown(b,b.small?8:28,b.duck?'#ffe14f':aqua);
  bursts.push({...b,life:.48});
  if(!b.small)window.sfx.play('burst',b);
  let connected=false;
  if(activeTower&&Math.hypot(activeTower.x-b.x,activeTower.y-b.y)<2.4&&clearLine(b,activeTower)){hitTower(9);connected=true}
  for(const p of cover)if(p.durability&&Math.hypot(p.x-b.x,p.y-b.y)<2.3&&clearLine(b,p))crumble(p,2);
  for(const e of enemies){
    const dx=e.x-b.x,dy=e.y-b.y,d=Math.hypot(dx,dy);
    if(e.hp<=0||d>2.85)continue;
    if(!clearLine(b,e))continue;
    if(impact(e,b.small?3:d<1?11:d<2?7:4,3)){connected=true;hit=.18}
  }
  if(connected&&(!b.duck||!b.group.hit)){stats.hits++;if(b.duck)b.group.hit=true}
}
function projectiles(dt){
  for(let i=bursts.length-1;i>=0;i--)if((bursts[i].life-=dt)<=0)bursts.splice(i,1);
  for(let i=balloons.length-1;i>=0;i--){
    const b=balloons[i],n=Math.ceil(dt*160);
    if(b.ally||b.cork){partyStep(b,i,dt);continue}
    if(b.duck){duckStep(b,i,dt);continue}
    for(let j=0;j<n;j++){
      const step=dt*11/n,x=b.x+b.dx*step,y=b.y+b.dy*step;
      b.height+=b.slope*step+feet(b)-zAt(x,y);
      if(tile(x,y)!=='.'||b.height<.045||b.height>(sectors?roofZ[(y|0)*64+(x|0)]-zAt(x,y):1.38)||
        (activeTower&&Math.hypot(x-activeTower.x,y-activeTower.y)<.45)||
        cover.some(p=>p.durability&&b.height<p.h&&(x-p.x)**2+(y-p.y)**2<p.r*p.r)||
        enemies.some(e=>e.hp>0&&b.height<1.18&&(x-e.x)**2+(y-e.y)**2<.15)){
        if(b.geyser)surge(b);else burst(b);balloons.splice(i,1);break;
      }
      b.x=x;b.y=y;
    }
  }
}
function drawBalloon(b){
  const projection=focal/b.z,x=w/2+((b.y-player.y)*cos-(b.x-player.x)*sin)*projection;
  const y=horizon+(eye-feet(b)-b.height)*projection;
  const scale=b.life||b.geyser?projection:Math.min(projection,h*.57);
  if(sectors&&x>=0&&x<w&&y>=0&&y<h&&screenZ[(x|0)*h+(y|0)]<b.z-.03)return;
  function dot(px,py,r,color){
    if(px<0||px>=w||depth[px|0]<b.z)return;
    ctx.fillStyle=color;ctx.beginPath();ctx.arc(px,py,r,0,7);ctx.fill();
  }
  if(!b.life&&(b.ally||b.cork||b.kind==='rose'||b.kind==='cork')){
    if(x<0||x>=w||depth[x|0]<b.z)return;
    const size=scale*.3;
    ctx.drawImage(art.props[b.ally?188:b.kind==='rose'?184:186],x-size*.5,y-size*.5,size,size);return;
  }
  if(!b.life&&(b.duck||b.kind==='chair'||b.kind==='drone')){
    if(x<0||x>=w||depth[x|0]<b.z)return;
    const size=scale*(b.small?.27:b.duck?.56:.5);
    ctx.drawImage(art.props[b.duck?167:b.kind==='chair'?173:171],x-size*.5,y-size*.5,size,size);return;
  }
  if(b.geyser)return geyserFX(b,x,y,scale,dot);
  if(b.kind==='water'&&!b.life){if(b.rebound)dot(x,y,.195*scale,'#ffae30');dot(x,y,.15*scale,'#ff465b');dot(x,y,.09*scale,'#fff69c');return}
  if(b.soda&&!b.life){
    if(x<0||x>=w||depth[x|0]<b.z)return;
    const size=scale*.39;
    ctx.save();ctx.translate(x,y);ctx.rotate(Math.sin(b.age*12)*.28);
    if(b.kind==='spritz'){
      ctx.fillStyle='#ff65d1';ctx.beginPath();ctx.arc(0,0,size*.46,0,Math.PI*2);ctx.fill();
      ctx.fillStyle='#fff';ctx.fillRect(-size*.24,-size*.24,size*.18,size*.18);ctx.restore();return
    }
    if(b.kind==='mic'){ctx.drawImage(art.props[394],-size*.65,-size*.65,size*1.3,size*1.3);ctx.restore();return}
    if(level===22){
      const id=b.kind==='tvDrone'?375:b.kind==='shake'?376:b.kind==='coconut'?377:378;
      ctx.drawImage(art.props[id],-size*.7,-size*.7,size*1.4,size*1.4);ctx.restore();return
    }
    if(b.kind==='vinylEx'||b.kind==='pizza'){
      ctx.rotate(b.age*6);ctx.drawImage(art.props[b.kind==='pizza'?354:350],-size*.65,-size*.65,size*1.3,size*1.3);ctx.restore();return
    }
    if(b.kind==='letter'||b.kind==='heart'){ctx.drawImage(art.props[b.kind==='heart'?344:343],-size*.6,-size*.6,size*1.2,size*1.2);ctx.restore();return}
    if(b.kind==='meatball'||b.kind==='tape'){
      ctx.rotate(b.age*7);ctx.drawImage(art.props[b.kind==='meatball'?327:324],-size*.69,-size*.69,size*1.38,size*1.38);ctx.restore();return;
    }
    if(['ember','ticket','bat'].includes(b.kind)){
      ctx.drawImage(art.props[b.kind==='bat'?264:b.kind==='ticket'?250:249],-size*.6,-size*.6,size*1.2,size*1.2);ctx.restore();return;
    }
    if(b.kind==='vinyl'||b.kind==='lager'||b.kind==='chord'){
      ctx.rotate(b.age*7);ctx.drawImage(art.props[b.kind==='vinyl'?232:b.kind==='lager'?231:233],-size*.62,-size*.62,size*1.24,size*1.24);ctx.restore();return
    }
    if(b.kind==='lobster'||b.kind==='octopus'){ctx.rotate(b.age*5);ctx.drawImage(art.props[b.kind==='lobster'?220:219],-size*.7,-size*.7,size*1.4,size*1.4);ctx.restore();return}
    if(b.kind==='case'){ctx.rotate(b.age*6);ctx.drawImage(art.props[192],-size*.5,-size*.5,size,size);ctx.restore();return}
    if(b.kind==='ban'){
      ctx.rotate(b.age*6);const r=Math.min(24,size*.36);
      ctx.fillStyle='#c22bff';ctx.fillRect(-r,-r,r*2,r*2);
      ctx.fillStyle='#fff4ab';ctx.fillRect(-r*.8,-r*.18,r*1.6,r*.36);ctx.fillRect(-r*.18,-r*.8,r*.36,r*1.6);
      ctx.restore();return;
    }
    if(b.kind==='wave'){
      ctx.strokeStyle='#ff52c3';ctx.lineWidth=3;
      for(let i=1;i<=3;i++){ctx.beginPath();ctx.arc(0,0,size*i*.23,0,7);ctx.stroke()}
      ctx.restore();return;
    }
    ctx.drawImage(b.kind?art.props[b.kind==='paper'?162:b.kind==='stamp'?163:b.kind==='mug'?164:b.kind==='heart'?145:b.kind==='can'?128:b.kind==='coin'?111:110]:b.shake?art.props[92]:b.weight?art.props[83]:art.cup,-size*.66,-size*.5,size*1.32,size);ctx.restore();return;
  }
  if(!b.life){
    dot(x,y,.104*scale,'#500b5a');dot(x,y,.09*scale,'#ff318d');
    dot(x-.03*scale,y-.04*scale,.026*scale,'white');return;
  }
  if(b.kind==='ban'||b.kind==='can')ctx.save();
  if(b.kind==='ban'||b.kind==='can')ctx.globalAlpha=.32;
  const t=1-b.life/.48;
  for(let i=0;i<54;i++){
    const a=i*2.4,r=t*scale*(.45+i%9*.18);
    dot(x+r*Math.sin(a),y+r*Math.cos(a)+scale*t*(t-.6),Math.max(1,(1-t)*scale*.105),b.soda?(i%2?'#ff890a':'#ffee67'):[aqua,paper,'#207cee'][i%3]);
  }
  if(b.kind==='ban'||b.kind==='can')ctx.restore();
}
function jetDamage(origin,pitch,distance,target){
  return origin+pitch*distance-feet(target)>.83?2:1;
}
// Shielded bosses still get their contextual hint. Only damage earns accuracy.
function impact(e,amount,weapon,stream){
  const hp=e.hp;
  soak(e,amount,weapon,stream);
  return !principal(e)||e.hp<hp;
}
// Carry only the fraction of this frame spent waiting for the next jet.
// A fresh trigger, swap or refill never banks shots. Bound catch-up in rage.
function heldFire(dt){
  const stream=slot===4||slot===5||slot===6||slot===11||slot===12;
  let credit=stream&&flash+dt>0&&cooldown>=-dt?Math.max(0,-cooldown):0;
  for(let i=0;i<2;i++){
    const before=stats.shots;
    fire();
    if(!credit||stats.shots===before||cooldown>.12)return;
    cooldown-=credit;
    if(cooldown>0)return;
    credit=-cooldown;
  }
}
function fire(){
  if(slot===11&&keys.has('q')&&stats.pressure<1&&player.ammo>=8)return;
  if(ride||stats.slide||stats.dive||stats.driving)return;
  if(stats.charge||cooldown>0 || refill)return;
  if(level===23&&slot!==7&&(rage||player.ammo))conShot();
  if(level===22&&slot!==7&&(rage||player.ammo))tvShot();
  if(level===21&&slot!==7&&(rage||player.ammo))ampShot();
  if(level===20&&slot!==7&&(rage||player.ammo))crackVat();
  if(level===18&&slot!==7&&(rage||player.ammo)){quench();forgeSpray()}
  if(slot===12)return !rage&&!player.ammo?reload():hose();
  if(slot===7)return sprinkler();
  if(!rage&&!player.ammo)return reload();

  kickSpeed+=[104,440,195,520,38,55,115,0,190,90,215,120][slot];
  cooldown=slot===1 && boosted?.42:spec().delay;if(rage)cooldown*=.48;flash=.1;if(!rage)player.ammo--;stats.shots++;
  if(slot===11&&stats.pressure>=1&&(rage||player.ammo>=7)){
    if(!rage)player.ammo-=7;
    stats.pressure=0;kickSpeed+=350;cooldown=.8;window.sfx.play('geyser');if(level===12)window.sfx.call(284);
    balloons.push({geyser:true,gold:true,x:player.x,y:player.y,dx:cos,dy:sin,slope:player.pitch,height:.64});return;
  }
  if(slot===10){
    if(level!==15&&level<20)window.sfx.call(259);
    balloons.push({duck:true,x:player.x,y:player.y,dx:Math.cos(player.dir),dy:Math.sin(player.dir),height:.6,age:0,lifeLeft:2.5,group:{hit:false}});return;
  }
  if(slot===9){
    stats.charge=.55;flash=0;window.sfx.play('geyser');return;
  }
  if(slot===3){
    balloons.push({x:player.x,y:player.y,dx:Math.cos(player.dir),dy:Math.sin(player.dir),slope:player.pitch,height:.64});
    window.sfx.play('launch');if(level!==15)window.sfx.quip(14);return;
  }
  if(slot!==4&&slot!==6)window.sfx?.play(slot===8?'freeze':slot===2?'foam':slot===1?'pump':'squirt');
  // The pump sends a fan of five jets. Each stops at its first visible target.
  const struck=new Map(),damaged=new Set();
  const spread=slot===11?0:[0,2,8,0,0,0,0,0,0][slot];
  for(let j=-spread;j<=spread;j++){
    const angle=player.dir+j*(slot===2?(focus?.032:.054):focus?.041:.076);
    const dx=Math.cos(angle),dy=Math.sin(angle);
    let nearest=trace(dx,dy,player.pitch),target;
    const eyeZ=feet(player)+.64,wallRange=nearest;
    if(sectors)nearest=shotLimit(dx,dy,nearest,player.pitch);
    const maxRange=slot===11?10:slot===6?15:slot===4?(focus?11:8):slot===2?5.4:Infinity;
    if(slot===4||slot===6){
      for(let i=cups.length-1;i>=0;i--){
        const b=cups[i],x=b.x-player.x,y=b.y-player.y,d=x*dx+y*dy;
        if(!b.rebound&&d>.1&&d<Math.min(nearest,maxRange)&&Math.abs(x*dy-y*dx)<.26&&Math.abs(eyeZ+player.pitch*d-feet(b)-b.height)<.32){
          scatter(b.x,b.y,b.height,16,'#ffe253');cups.splice(i,1);
        }
      }
    }
    if(activeTower){
      const x=activeTower.x-player.x,y=activeTower.y-player.y,d=x*dx+y*dy;
      if(d>0&&d<nearest&&d<=maxRange&&Math.abs(x*dy-y*dx)<.48&&Math.abs(eyeZ-feet(activeTower)+d*player.pitch-.75)<.75){
        nearest=d;target=activeTower;
      }
    }
    for(const e of enemies){
      if(e.hp<=0)continue;
      const x=e.x-player.x,y=e.y-player.y,d=x*dx+y*dy;
      const height=eyeZ-feet(e)+player.pitch*d;
      if(d>0 && d<=maxRange && d<nearest && Math.abs(y*dx-x*dy)<(e===guru?.57:e.type===2?.32:.245) && height>.015 && height<(e===guru?(level===18?2.6:1.68):1.1)){
        nearest=d;target=e;
      }
    }
    if(slot===8&&sectors&&nearest<wallRange&&!target&&player.pitch<-.04){
      frost(player.x+dx*nearest,player.y+dy*nearest);continue;
    }
    if(slot===8&&!sectors&&player.pitch<-.04&&.64/-player.pitch<nearest){
      const d=.64/-player.pitch;
      frost(player.x+dx*d,player.y+dy*d);scatter(player.x+dx*d,player.y+dy*d,.05,25,aqua);continue;
    }
    let obstacle;
    for(const p of cover){
      if(!p.durability)continue;
      const x=p.x-player.x,y=p.y-player.y,d=x*dx+y*dy;
      if(d<=0||d>=nearest||Math.abs(x*dy-y*dx)>p.r||eyeZ-feet(p)+player.pitch*d>p.h+(p.bob||0)||eyeZ-feet(p)+player.pitch*d<(p.bob||0))continue;
      obstacle=p;nearest=d;
    }
    if(nearest<=maxRange&&(!j||slot===1)&&slot!==8)
      waterHit(dx,dy,nearest,!target&&!obstacle&&nearest===wallRange,!target&&!obstacle&&nearest<wallRange);
    if(slot===4||slot===6)jetDistance=Math.min(nearest,maxRange);
    if(slot===11){
      const reach=Math.min(nearest-.16,maxRange);
      fizz(player.x+dx*reach,player.y+dy*reach);
    }
    if(obstacle){
      if(nearest<=maxRange)damaged.add(obstacle);
      continue;
    }
    if(!target&&nearest>maxRange)continue;
    if(!target&&(!j||slot===1)){
      const height=eyeZ+player.pitch*nearest-zAt(player.x+dx*(nearest-.02),player.y+dy*(nearest-.02));
      if(nearest<wallRange&&sectors)scatter(player.x+dx*(nearest-.02),player.y+dy*(nearest-.02),Math.max(.02,height),10,aqua);
      else if(height>0&&height<1.4)scatter(player.x+dx*(nearest-.04),player.y+dy*(nearest-.04),height,slot===1?4:9,slot===2?'#bbffcf':'#5ddcff');
    }
    if(!target&&nearest===wallRange&&Math.abs(player.pitch*nearest)<.45)uncover();
    if(level===2 && !target && nearest===wallRange && wallX===9 && wallY===24 && !cacheOpen && Math.abs(player.pitch*nearest)<.45){
      cacheOpen=true;remark(2);map[24][9]='.';
      for(let y=25;y<=27;y++)for(let x=9;x<=12;x++)map[y][x]='.';
      props.push({id:30,x:11.5,y:26.5,h:1,r:.28,secret:true},{id:31,x:12.5,y:25.5,h:.62,r:.26});
      tell('SECRET / PUMP ROOM');window.sfx.play('fill');
    }
    if(target)struck.set(target,(struck.get(target)||0)+jetDamage(eyeZ,player.pitch,nearest,target));
  }
  if(slot===6)move(player,-cos*(focus?.015:.084),-sin*(focus?.015:.084),.18);
  else if(slot!==4)splash();
  const speakerHit=activeTower&&struck.has(activeTower);
  if(speakerHit){
    const tower=activeTower;
    hitTower(struck.get(tower));struck.delete(tower);
  }
  for(const p of damaged)crumble(p,slot===1||slot===6?2:1);
  let connected=!!speakerHit;
  const boost=level===15&&struck.size&&(!struck.has(guru)||arena||struck.size>1)?onBeatShot():1;
  for(const [e,base] of struck){
    const damage=base*boost;
    if(!level && e.y>=outside)window.sfx.quip(1);
    if(level===1 && e.type===0)window.sfx.quip(7);
    if(level===2 && e.type===1)window.sfx.quip(8);
    if(slot===11){e.bubbles=clock+.5;if(impact(e,damage*2,4,"lightJet"))connected=true;continue}
    if(slot===2)e.foam=2.7;
    if(impact(e,slot===6?damage*3:slot===2?2*boost:damage,slot,slot===1?'pump':slot===4||slot===5?'lightJet':null))connected=true;
  }
  if(connected){stats.hits++;hit=.13;if(slot!==4&&slot!==6)window.sfx?.play('splat')}
}
// Heavy guards commit to one heading. A miss gives Roxy time to counter.
function guard(e,dt,dx,dy,d){
  if(e.rush>0){
    e.age+=dt*2;
    const steps=Math.ceil(dt*90);
    for(let j=0;j<steps;j++){
      const step=6.8*dt/steps,x=e.x+step*e.vx,y=e.y+step*e.vy;
      const blocked=!stepOK(e,x,y)||tile(x+.19,y+.19)!=='.'||tile(x-.19,y+.19)!=='.'||
        tile(x+.19,y-.19)!=='.'||tile(x-.19,y-.19)!=='.'||
        props.some(p=>p.r>.1&&solidProp(p)&&(x-p.x)**2+(y-p.y)**2<(p.r+.19)**2)||
        enemies.some(o=>o!==e&&o.hp>0&&(x-o.x)**2+(y-o.y)**2<.13);
      if(blocked){
        for(const p of cover)if(p.durability&&Math.hypot(x-p.x,y-p.y)<p.r+.19)crumble(p,2);
        e.stun=1.65;e.crash=1.65;e.rush=0;window.sfx.play('grunt',e);
        for(const other of enemies)if(other!==e&&other!==guru&&other.hp>0&&Math.hypot(other.x-x,other.y-y)<.52)soak(other,7,1);
        if(level<6)window.sfx.quip(20);break;
      }
      if(Math.hypot(player.x-x,player.y-y)<.55){
        damage(22);e.rush=0;
        for(let i=0;i<9;i++)move(player,e.vx*.095,e.vy*.095,.18);
        break;
      }
      e.x=x;e.y=y;
    }
    e.rush-=dt;
    if(e.rush<=0){e.wait=2.1;e.stun=Math.max(e.stun,.55)}
  }else if(e.wind>0){
    if((e.wind-=dt)<=0){e.rush=.98;window.sfx.play('pump',e)}
  }else if(e.wait<=0){
    e.wind=difficulty===2?.72:.83;
    const heading=readStrafe(e);
    e.vx=Math.cos(heading);e.vy=Math.sin(heading);window.sfx.play('grunt',e);
  }else if(d>1.15){
    e.age+=dt;move(e,-dx/d*dt*.8,-dy/d*dt*.8,.17);
  }
}
function damage(amount){
  if(clock<guardUntil)return;
  guardUntil=clock+balance[difficulty].grace;
  amount=runMode==='glass'?player.hp:Math.ceil(amount*balance[difficulty].damage*
    (runMode==='fury'||runMode==='daily'?2:1));
  annoy(amount*1.4);if(level===12)miaRage(amount*1.7);
  stats.damage+=Math.min(player.hp,amount);
  player.hp=Math.max(0,player.hp-amount);
  if(!player.hp&&runMode!=='glass'&&level===18&&stats.ward&&!stats.spent){
   stats.spent=true;player.hp=35;guardUntil=clock+3;
   tell('ONE LAST ENCORE / +35 HP');window.sfx.bell(2);
   scatter(player.x,player.y,.6,22,aqua);
  }
  if(player.hp>0&&player.hp<35&&!arena){
    if(level<10)remark(4);else window.sfx.reaction(279,75);
  }
  hurt=.31;window.sfx.play('hurt');
}
const cups=[];
// Lead the last observed strafe, then commit. Changing direction beats the shot.
let lateralX=0,lateralY=0;
function readStrafe(e){
 const dx=player.x-e.x,dy=player.y-e.y;
 const tracked=Math.abs(tactics.strafe)>1.9||tactics.back>=3;
 const lead=e===guru||!difficulty?0:difficulty===2?Math.min(tracked?.7:.4,Math.hypot(dx,dy)/8):tracked?.27:0;
 return Math.atan2(dy+lateralY*lead,dx+lateralX*lead);
}
function toss(e,dt,dx,dy,d){
  if(e.wind>0){
    if((e.wind-=dt)<=0){
      const aim=difficulty&&e.lead!=null?e.lead:Math.atan2(-dy,-dx);
      cups.push({x:e.x,y:e.y,vx:Math.cos(aim),vy:Math.sin(aim),height:.79,age:0,soda:true});
      window.sfx.play('squirt',e);e.wait=2.35;
    }
  }else if(e.wait<=0){e.wind=.76;e.lead=readStrafe(e)}
  else{
    e.age+=dt;
    const side=Math.cos(e.age*1.75),back=d<3?1:d>5?-.74:0;
    move(e,(dx*back-dy*side)*dt/d,(dy*back+dx*side)*dt/d,.17);
  }
}
function sodaStep(dt){
  for(let i=cups.length-1;i>=0;i--){
    const b=cups[i],n=Math.ceil(64*dt);
    for(let j=0;j<n;j++){
      const step=dt/n,x=b.x+step*4.1*b.vx,y=b.y+step*4.1*b.vy;
      if(sectors&&b.fromZ===undefined){
        b.fromZ=feet(b);b.aimZ=feet(player);b.travel=Math.max(.15,Math.hypot(player.x-b.x,player.y-b.y)/4.1);
      }
      b.age+=step;b.height=.66+.13*Math.cos(3*b.age);
      if(sectors)b.height+=b.fromZ+(b.aimZ-b.fromZ)*Math.min(1,b.age/b.travel)-zAt(x,y);
      const blocked=b.height<.02||tile(x,y)!=='.'||props.some(p=>!p.used&&(p.id<66||p.id>67)&&p.h>(sectors?b.height:.67)&&p.r>.29&&(x-p.x)**2+(y-p.y)**2<p.r*p.r);
      if(!blocked){
        if((level>=8||stats.ice)&&enemies.some(e=>frozen(e)&&Math.hypot(x-e.x,y-e.y)<.39)){
          scatter(x,y,.5,6,aqua);cups.splice(i,1);break;
        }
        b.x=x;b.y=y
      }
      const contact=!blocked&&b.height<1.15&&Math.hypot(player.x-x,player.y-y)<.34;
      if(blocked||contact||b.age>3.4){
        if(contact&&b.fan){
          if(b.fan.spent){cups.splice(i,1);break}
          b.fan.spent=true;
        }
        if(b.kind==='can'){
          if(Math.hypot(player.x-x,player.y-y)<1.35&&clearLine(b,player))damage(12);
          scatter(x,y,.45,22,'#bbff38');
        }else if(contact&&b.kind==='spritz'){mist=.62;damage(7)}else if(contact){if(b.kind==='pizza'||b.kind==='lager'||b.kind==='tape'||b.kind==='letter'&&!stats.spam){stats.slowUntil=clock+1.35;mist=.36}if(b.kind==='octopus'){stats.slowUntil=clock+1.8;mist=.45}damage(level===15?8:b.kind==='lobster'?9:13)}
        if(Math.hypot(player.x-x,player.y-y)<7)window.sfx.play('splat',b);
        bursts.push({...b,life:.48});cups.splice(i,1);break;
      }
    }
  }
}
function update(dt){
  if(stats.dive){diveStep(dt);return}
  if(stats.slide){slideStep(dt);window.sfx.tick();return}
  if(level===10&&!stats.called&&clock>.18){window.sfx.call(273);stats.called=true}
  if(level===6){
    if(!stats.cleaned&&clock>.25){stats.cleaned=true;annoy(100);window.sfx.cue(150)}
    for(let i=enemies.length-1;i>=0;i--){
      const e=enemies[i];
      if(e.echo&&(clock>e.expiry||e.hp<=0))enemies.splice(i,1);
      if(e.type===0&&e.hp>0&&Math.hypot(player.x-e.x,player.y-e.y)<4.5)annoy(dt*6);
    }
  }
  if(rage>0&&(rage-=dt)<=0){rage=0;window.sfx.calm()}
  if(level===5&&cards!==7&&clock%5<1.65&&player.y<15&&clock>=(stats.puffAt||0)){
    stats.puffAt=clock+.05;
    scatter(11+Math.random()*18,9.5,.09,4,'#dcffff');
  }
  if(stats.turret)waterGarden(dt);
  if(level===7){
    if(clock>.24)window.sfx.quip(125);
    if(!stats.portrait&&cards===7){stats.portrait=clock+3.5}
    const show=arena?clock<stats.bossPortrait:clock<stats.portrait;
    $('radio').hidden=!show;
    if(show){
      $('radio').style.backgroundPosition=arena?'0 100%':'100% 0';
      $('radio').firstElementChild.textContent=arena?'SUPREME MOD':'MIA / HELP!';
    }
    if(!secrets[0].open&&props.some(p=>p.id===122&&Math.hypot(p.x-player.x,p.y-player.y)<1.85)){
      routeTime=.2;routeText='E / STAR PANIC';
    }
  }
  if(level>=8||stats.ice){
    if(level===9)officeTick(dt);
    if(level===8)broadcastStep(dt);
    if(level===8&&clock>.2&&!stats.called){window.sfx.call(193,194);stats.called=true}
    if(stats.ice)for(let i=stats.ice.length-1;i>=0;i--)if(clock>stats.ice[i].end)stats.ice.splice(i,1);
  }
  if(clock>.22){
    if(!level)window.sfx.quip(player.y>=outside?0:6);
    else if(level===1 && player.x<10 && player.y<outside)window.sfx.quip(3);
    else if(level===2)window.sfx.quip(4);
    else if(level===3)window.sfx.quip(9);
    else if(level===5)window.sfx.quip(70);
    else if(level===4&&!arena)window.sfx.quip(49);
  }
  window.sfx.tick();
  for(const k of ['q','e'])if(keys.has(k)&&!(slot===11&&k==='q'))player.dir+=(k==='q'?-1:1)*2.5*dt;
  const f=keys.has('w')-keys.has('s'),side=keys.has('d')-keys.has('a');
  const speed=(level===15&&stats.bumped?.45:1)*(level===14?1-.46*seaDepth(player.x,player.y):1)*(stats.slowUntil>clock?.5:1)*(focus?1.6:keys.has('shift')?4.3:2.75)*(rage?1.38:1)*dt/(Math.hypot(f,side)||1);
  cos=Math.cos(player.dir);sin=Math.sin(player.dir);
  const oldX=player.x,oldY=player.y;
  if(stats.parade)paradeStep(dt);
  else if(stats.bird)birdStep(dt);
  else if(stats.driving)drive(dt,f,side);
  else if(f||side){
    move(player,(cos*f-sin*side)*speed,(sin*f+cos*side)*speed,.18);
    step+=speed*4;
  }
  if(level===6)beltMove(player,dt);
  if(stats.rolling)for(const a of props)if(a.rolling)rollAisle(a,dt);
  if(level===4||level===8||level===10||level===11)waterStep(dt,f||side);
  if(level===5)stats.running=keys.has('shift')&&!focus&&Math.hypot(player.x-oldX,player.y-oldY)>dt*2;
  gymFloor(player,dt);
  if(stats.slicks){
    if(f||side){stats.vx=(cos*f-sin*side)*2.7;stats.vy=(sin*f+cos*side)*2.7}
    else{stats.vx*=Math.exp(-dt*4);stats.vy*=Math.exp(-dt*4)}
    if(level===12)reception(dt);
    champagneStep(dt);
  }
  lateralX=clamp((player.x-oldX)/(dt||1),-4,4);
  lateralY=clamp((player.y-oldY)/(dt||1),-4,4);
  pumpMotion(dt,f||side);
  if(level===13)airportStep(dt);
  if(level===24)agencyStep(dt);else if(level===23)conStep(dt);else if(level===22)tvStep(dt);else if(level===21)exStep(dt);else if(level===20)dateStep();else if(level===19)storeStep(dt);else if(level>=16)endStep(dt);
  if(level===21&&stats.rescue&&!playing)return;
  if(level===15)festivalStep(dt);
  if(level===14)shipStep(dt);
  zoom+=(Number(focus)-zoom)*Math.min(1,dt*15);
  grin-=dt;routeTime-=dt;bannerTime-=dt;swap=Math.max(0,swap-dt);cooldown-=dt;flash-=dt;hit-=dt;hurt-=dt;
  if(refill>0 && (refill-=dt)<=0){player.ammo=spec().size;refill=0}
  if($('autorefill').checked&&!player.ammo&&slot!==7&&cooldown<=0&&!stats.driving)reload();
  if(held&&!stats.driving)heldFire(dt);
  geyserStep(dt);
  const pumping=slot===12&&held&&!refill&&!stats.driving&&flash>0;
  linePressure=clamp(linePressure+dt*(pumping?(focus?2.5:1.8):-3),0,1);
  window.sfx.jet(stats.driving?Math.abs(stats.motor)>1:(slot===4||slot===6||slot===12)&&held&&!refill&&flash>0,pumping?linePressure:0);
  effectsStep(dt);projectiles(dt);sodaStep(dt);
  mist-=dt;
  settleShutters();
  tacticalStep();
  for(const e of enemies){
    if(level===12&&e.echo&&clock>e.expiry)e.hp=0;
    if(e.hp<=0){
      e.dead+=dt;
      if(e.quit&&e.dead<1.32){
       move(e,e.fleeX*dt*2.7,e.fleeY*dt*2.7,.17);
       e.age+=dt*2;
      }
      if(e.throwTo)fly(e);
      if(level===4&&e===guru&&e.dead>6.5)window.sfx.quip(62);
      continue;
    }
    if(e.crash>0)e.crash=Math.max(0,e.crash-dt);
    if(specialist(e,dt)||followOrder(e,dt)||footwork(e,dt))continue;
    if(level===24){agencyAI(e,dt);continue}
    if(level===23){conAI(e,dt);continue}
    if(level===21||level===22){if(e.extra)supportStep(e,dt);continue}
    if(level===20&&stats.mirror&&e.copy!==undefined&&!frozen(e)){
      e.foam-=dt;e.stun-=dt;
      if(e.stun<=0)pursue(e,dt);
      continue;
    }
    if(e.node||level===9&&floorAt(e)!==floorAt(player))continue;
    if((level>=8||stats.ice)&&e!==guru){
      if(frozen(e)){iceStep(e,dt);continue}
      if(!e.drone&&stats.ice?.some(p=>Math.hypot(e.x-p.x,e.y-p.y)<.87)&&!(clock<e.balance)){
        e.balance=clock+3;e.stun=.9;e.crash=.9;shove(e);scatter(e.x,e.y,.12,8,aqua);
      }
    }
    if(e===guru){if(level===20)cupid(dt);else if(level===19)manager(dt);else if(level>=16)finalBoss(dt);else if(level===15)djStep(dt);else if(level===14)admiral(dt);else if(level===13)captain(dt);else if(level===12)chad(dt);else if(level===11)moist(dt);else if(level===10)tankBoss(dt);else if(level===9)humanResources(dt);else if(level===7)admin(dt);else if(level===6)broadcast(dt);else bossStep(dt);continue}
    if(level===6)beltMove(e,dt);
    gymFloor(e,dt);e.foam-=dt;
    e.stun-=dt;e.wait-=dt*balance[difficulty].pace*(runMode==='plus'?1.25:1);
    const dx=e.x-player.x,dy=e.y-player.y,d=Math.hypot(dx,dy)||.001;
    const security=level>=2&&level<5&&e.type===2;
    if(e.stun>0||e.foam>0){e.rush=0;e.wind=0}
    if(level>=6&&e.rush>0){guard(e,dt,dx,dy,d);continue}
    if(security && (e.rush>0||e.wind>0)){guard(e,dt,dx,dy,d);continue}
    if(e.stun>0)continue;
    if(level===0&&e.crew&&stats.jukebox){
      if(e.y>=6&&e.y<7&&e.x>=22&&e.x<25){
        soak(e,99,1);window.sfx.play('fill');
      }else{
        e.goal=6*64+23;e.until=clock+2;pursue(e,dt);
      }
      continue;
    }
    if(sectors&&feet(player)-feet(e)>.26&&e.type!==1&&e.type!==3){
      if(d<7&&clearLine(player,e)){e.goal=cellOf(player);e.until=clock+2;e.alert=true}
      if(e.alert)pursue(e,dt);
      continue;
    }
    if(d>(e.alert?9:e.type===3?7.8:security?6:5.1)||trace(dx/d,dy/d)<d||sectors&&!clearLine(player,e)||behindCover(e,dx,dy,d)){
      e.wind=0;
      if(e.alert&&e.foam<=0)pursue(e,dt);
      continue;
    }
    e.goal=cellOf(player);e.until=clock+3.6;
    if(e.detour>clock&&d>1.5&&e.foam<=0){pursue(e,dt);continue}
    e.nextCell=null;
    if(level===1 && e.type===2 && dx*cos+dy*sin>0)window.sfx.quip(2);
    if(level===2 && e.type===2 && dx*cos+dy*sin>0)window.sfx.quip(5);
    if(!e.spoken && (clock>.32) && d<(e.type===3?8:5.3) && dx*cos+dy*sin>0)
      e.spoken=window.sfx?.talk(e.type,false,0,null,e);
    engage(e);
    if(!e.alert)annoy(9);
    e.alert=true;
    if(clock<balance[difficulty].delay)continue;
    const heavy=e.type===2, dash=e.type===0;
    const ranged=level>0&&e.type===1;
    const reach=ranged?3.7:heavy?1.06:dash?1.47:.82;
    if(e.foam>0){e.wind=0;move(e,-dx/d*dt*.21,-dy/d*dt*.21,.17);continue}
    if(level>=16){finaleAI(e,dt,dx,dy,d);continue}
    if(level===15){festivalAI(e,dt,dx,dy,d);continue}
    if(level===14){shipAI(e,dt,dx,dy,d);continue}
    if(level===13){terminalAI(e,dt,dx,dy,d);continue}
    if(level===12){weddingAI(e,dt,dx,dy,d);continue}
    if(level===11){parkAI(e,dt,dx,dy,d);continue}
    if(level===10){pressureAI(e,dt,dx,dy,d);continue}
    if(level===9){officeAI(e,dt,dx,dy,d);continue}
    if(level===8){villaAI(e,dt,dx,dy,d);continue}
    if(level===7){expoAI(e,dt,dx,dy,d);continue}
    if(level===6){cafeAI(e,dt,dx,dy,d);continue}
    if(level===5){gymAI(e,dt,dx,dy,d);continue}
    if(security){guard(e,dt,dx,dy,d);continue}
    if(e.type===3){toss(e,dt,dx,dy,d);continue}
    if(e.wind>0){
      if(dash && e.wind<.28 && d>.74)move(e,-dx/d*dt*3,-dy/d*dt*3,.17);
      if((e.wind-=dt)<=0){
        if(ranged&&(level===3||level===4)&&d<4){
          clouds.push({x:player.x,y:player.y,life:3.6,cloud:true});
          window.sfx.play('squirt',e);
        }else if(ranged && d<4 && dx*cos+dy*sin>d*.55){
          if(level===2||level===3)window.sfx.quip(level===2?23:24);
          if(level===2)blind=.34;else mist=.72;damage(5);window.sfx.play('splat',e);
        }else if(d<(heavy?1.28:1.04)){
          damage(heavy?21:dash?12:9);
        }

        e.wait=ranged?2.6:heavy?1.36:.92;
      }
    }else if(d<reach && e.wait<=0){
      e.wind=ranged?.95:heavy?.86:dash?.58:.42;
    }else if(ranged&&d<3.7){
      e.age+=dt;
      const back=d<2.25?.8:0,side=Math.cos(e.age*2)*e.side;
      move(e,(dx*back-dy*side)*dt/d,(dy*back+dx*side)*dt/d,.17);
    }else if(d>.75){
      e.age+=dt;
      const v=dt*(heavy?.65:dash?.94:1.21)/d;
      const sidestep=e.type===1&&d>1.2?Math.sin(e.age*4)*.76:dash&&d>2.1?e.side*.44:0;
      const x=e.x,y=e.y;
      move(e,(-dx+dy*sidestep)*v,(-dy-dx*sidestep)*v,.17);
      if(Math.hypot(e.x-x,e.y-y)<v*d*.3){
        e.stuck=(e.stuck||0)+dt;
        if(e.stuck>.18){e.detour=clock+.67;e.stuck=0}
        move(e,dy*v*e.side,-dx*v*e.side,.17);
      }else e.stuck=0;
    }
  }
  for(const p of props){
    if(p.id===17 && !p.used && player.hp<100 && Math.hypot(player.x-p.x,player.y-p.y)<.86 && clearLine(player,p)){
      p.used=true;player.hp=Math.min(100,player.hp+35);tell('HEALTH UP');window.sfx?.play('fill');
    }
  }
  paceLead();animateCast(dt);
  if(player.hp===0){stop('WIPED OUT',true);return}
  findLoot();hud();
  if(jobs[level])jobStep(dt);else challengeStep(dt);
  if(level===2)checkPasses();else earlyGoal();
  if(secrets.some(s=>s.open)||cacheOpen||stats.broken>=3)discoverProof();
  const check=1+(stats.files||0)*262144+cards+inventory*8+Number(cacheOpen)*1024+secrets.filter(s=>s.open).length*2048+(stats.offline||0)*65536+(guru?.phase||0)*8192+Number(guru?.hp===0)*32768;
  if(playing&&check!==lastCheck){if(lastCheck)saveRun();lastCheck=check}
  if(playing&&stats.elapsed>=nextBackup&&$('periodic').checked&&!duel&&!ride&&!stats.slide&&!stats.dive){
   nextBackup=stats.elapsed+60;saveRun();
  }
}
function hud(){
  let total=0;for(const e of enemies)if(!e.echo)total++;
  const labels={goal:(levelNames[level]+' / ')+stats.kos+ ' OF '+total+' SOAKED',
    health:'♥ '+player.hp,tank:player.ammo+' / '+spec().size,
    notice:fallback?'RIGHT DRAG TO AIM   •   SPACE TO SPRAY':''};
  for(const id in labels)if($(id).textContent!==labels[id])$(id).textContent=labels[id];
}
function shade(rgb,k){
  return 0xff000000 | ((((rgb&0xff00ff)*k)>>>8)&0xff00ff) | ((((rgb&0xff00)*k)>>>8)&0xff00);
}
const backSigns={ [16*37+12]:4,[18*37+4]:0,[6*37+4]:0,[12*37+27]:1,
  [4*37+30]:1,[5*37+17]:2,[1*37+15]:2,[27*37+22]:3,[21*37+22]:3 };
// Bake small repeating details once. The raycaster just samples a cell's three surfaces.
const floors=[],ceilings=[],walls=[];
async function materials(brick,wood,tile,tin,plaster,sources){
  const [panel,cement,oak,stain,grid,street]=sources||await Promise.all(
    ['wall1','wallcement','floorwood1','roofstain','rooftile','florconcrete'].map(n=>load(n+'.png')));
  function paint(source,tint,details){
    const g=surface(128,128);
    if(source)g.drawImage(source,0,0,128,128);
    const rect=(c,...a)=>{g.fillStyle=c;g.fillRect(...a)};
    rect(tint,0,0,128,128);
    if(details)details(g,rect);
    const tile=texture(g.canvas);g.canvas.width=0;return tile;
  }
  function dado(base,accent,trim){
    return paint(base,trim,(g,r)=>{
      r('#0d09279a',0,72,128,56);
      for(let i=0;i<128;i+=16)r('#13092494',i,75,2,53);
      for(const y of [6,69,121]){r('#10091b',0,y-3,128,7);r(accent,0,y,128,2)}
    });
  }
  function light(base,c){
    return paint(base,'#19133247',(g,r)=>{
      r('#09081a',5,37,118,54);
      g.shadowBlur=14;g.shadowColor=c;
      for(const y of [46,69]){r(c,10,y,108,13);r('#fffbe6',12,y+3,104,6)}
    });
  }
  function poster(base,c,title,sub){
    return paint(base,'#24112b47',(g,r)=>{
      g.translate(64,60);g.rotate(-.07);
      r('#100923',-48,-51,96,103);r(c,-45,-48,90,97);r('#1d1034',-42,-45,84,91);
      g.fillStyle=c;g.beginPath();g.arc(0,1,26,0,7);g.fill();
      for(let i=3;i<29;i+=5)r('#1d1034',-27,i,54,2);
      g.fillStyle='#fff1c4';g.beginPath();
      for(const [x,y] of [[1,-23],[16,-23],[4,-3],[14,-3],[-10,26],[-4,4],[-14,4]])g.lineTo(x,y);
      g.fill();g.textAlign='center';g.font='italic 1000 19px sans-serif';g.fillText(title,0,-28,80);
      g.font='bold 12px monospace';g.fillText(sub,0,40,80);
    });
  }
  const neon='#ff3487',ice='#50faff',gold='#ffb635';
  Object.assign(art,{
    mall:dado(panel,ice,'#51165c55'),
    marble:paint(grid,'#ffe6f450',(g,r)=>{r('#483557',0,0,2,128);r('#483557',0,0,128,2)}),
    glass:paint(null,'#96d5f5',(g,r)=>{
      for(let x=0;x<128;x+=64){r('#ffffff88',x+4,6,56,12);r('#332c50',x,0,5,128)}
      r('#30244a',0,0,128,6);
    }),
    lounge:dado(panel,gold,'#74203048'),velvet:dado(wood,neon,'#62054199'),
    wash:dado(tile,ice,'#1478a04a'),bay:dado(cement,gold,'#1a275366'),
    mint:dado(plaster,'#42ffbc','#01544277'),ash:paint(stain,'#35152e47'),
    grid:paint(grid,'#22315345'),oak:texture(oak),slab:texture(cement),
    tubes:light(grid,ice),bulbs:light(stain,gold),rig:light(tin,neon),
    carpet:paint(null,'#33164a',(g,r)=>{
      for(let i=0;i<16;i++){
        g.save();g.translate(16+i%4*32,16+(i>>2)*32);g.rotate(i*2);
        g.strokeStyle=[ice,neon,gold][i%3];g.lineWidth=2;
        g.beginPath();g.moveTo(-6,5);g.lineTo(0,-6);g.lineTo(6,5);g.stroke();g.restore();
      }
    }),
    posters:[poster(brick,neon,'SOUR NOTE','FRI  /  9PM'),poster(wood,ice,'8 BALL','HUSTLERS'),poster(tile,neon,'SPIN IT','24 HOURS'),poster(tin,gold,'FEEDBACK','SOLD OUT'),poster(panel,neon,'SALE','NO REFUNDS'),poster(tile,gold,'BUNS','OPEN LATE'),poster(tile,ice,'TOYS','BIG KIDS')],
    asphalt:[0,1,2,3].map(i=>paint(street,'#14153693',(g,r)=>{
      if(i===1)r('#ffd373',0,0,8,128);
      if(i===2)r('#ffe191',12,59,104,9);
      if(i===3){r('#0c0d20',12,35,104,58);for(let x=17;x<112;x+=9)r('#595476',x,37,4,54)}
    })),
    siding:dado(brick,neon,'#39215f5c'),kerb:dado(cement,'#ffad31','#25204b68')
  });
  art.beams=[stain,grid,tin,grid].map((base,i)=>paint(base,'#1e133349',(g,r)=>{
    r('#191329',0,40,128,48);
    r('#6d6076',0,42,128,5);r('#484454',0,79,128,5);
    for(const x of [7,117])r('#a6a0ad',x,60,5,5);
    r([neon,ice,gold,'#f1ffff'][i],0,69,128,3);
  }));
  art.details=[oak,tile,cement,grid].map((base,i)=>paint(base,i===3?'#ffe6f450':'#23153044',(g,r)=>{
    if(i===1){
      r('#16243c',34,34,60,60);
      for(let x=37;x<94;x+=7)r('#a5b6bf',x,36,3,56);
    }else if(i===2){
      for(let j=0;j<4;j++){
        g.translate(64,64);g.rotate(Math.PI/2);g.translate(-64,-64);
        r('#f6aa21',14,10,100,5);r('#181222',18,16,92,4);
      }
    }else{
      g.translate(64,64);g.rotate(-.36);
      r('#fff1bd',-20,-26,40,52);r(neon,-17,-21,34,13);
      for(let j=0;j<4;j++)r('#272137',-15,j*5,28,2);
      r('#593527',-8,17,20,6);
    }
  }));
  const g=surface(1536,384),gradient=g.createLinearGradient(0,0,0,384);
  ['#0e0c28','#271857','#742373','#ff6559'].forEach((c,i)=>gradient.addColorStop(i/3,c));
  g.fillStyle=gradient;g.fillRect(0,0,1536,384);
  let seed=32;
  const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  g.fillStyle='#ffdfbb';
  for(let i=0;i<850;i++)g.fillRect(rnd()*1536,rnd()*340,1.4,1.4);
  g.shadowColor='#ffaaff';g.shadowBlur=24;
  g.beginPath();g.arc(1210,286,30,0,7);g.fill();g.shadowBlur=0;
  for(const color of ['#471941','#17122e']){
    for(let x=0;x<1536;){
      const width=16+(rnd()*43|0),top=(color==='#17122e'?338:303)+(rnd()*55|0);
      g.fillStyle=color;g.fillRect(x,top,width,100);g.fillRect(x+6,top-6,10,7);
      if(rnd()<.26){g.fillRect(x+9,top-30,2,25);g.fillStyle=neon;g.fillRect(x+9,top-31,2,2)}
      for(let y=top+5;y<384;y+=6)for(let j=3;j<width-3;j+=6)if(rnd()<.29){
        g.fillStyle=rnd()<.45?'#ff9c6e':'#696be1';g.fillRect(x+j,y,3,2);
      }
      x+=width;
    }
  }
  art.sky=new Uint32Array(g.getImageData(0,0,1536,384).data.buffer);g.canvas.width=0;
}
// Carve display alcoves into solid walls, leaving the locked routes intact.
function scenery(){
  if(level>=4)return;
  if(level===0){
    room(16,16,17,17);room(31,20,31,22);
    prop(57,17,16,1.23,.34);prop(58,16,16,.75);
    prop(59,15,30,.55,.14);prop(59,18,30,.55,.14);
    prop(57,31,21,1.24,.3);prop(58,27,39,.73);
    // Keep Big Fizz by the taps and arcade instead of beside the spawn car.
    spawns.push([16.5,23.5,3],[27.5,20.5,3]);
  }else if(level===1){
    room(22,26,23,27);
    prop(57,23,27,1.23,.3);prop(62,22,26,.79,.29);
    prop(62,18,32,.8,.32);prop(59,19,32,.53,.14);prop(58,27,37,.79);
    spawns.push([21.5,35.5,3]);
  }else if(level===2){
    room(4,17,5,18);
    prop(63,4,17,1.08,.33);prop(63,5,18,.78,.31);prop(59,6,19,.52);
    prop(57,2,21,1.22,.33);prop(63,27,17,.84,.3);
    spawns.push([20.5,22.5,3]);
  }else{
    room(15,10,16,11);room(22,10,23,11);room(10,21,11,22);
    prop(60,15,10,1.26,.32);prop(60,23,10,1.26,.32);
    prop(61,10,22,.86,.33);prop(61,8,21,.82,.34);
    prop(57,36,15,1.24,.31);prop(58,36,16,.75);
    prop(59,32,8,.58,.14);prop(61,21,30,.87,.36);
    spawns.push([32.5,15.5,3],[30.5,26.5,3],[16.5,13.5,3]);
  }
}
function dress(){
  const a=art;
  const themes={
    'ATRIUM':[a.marble,a.glass,a.tubes,a.mall,4],
    'FOOD COURT':[a.floor,a.grid,a.bulbs,a.lounge,5],
    'BOUTIQUE':[a.oak,a.ash,a.rig,a.velvet,4],
    'TOY SHOP':[a.carpet,a.grid,a.tubes,a.wash,6],
    'POOL HALL':[a.oak,a.ash,a.bulbs,a.mint,1],
    'ARCADE':[a.carpet,a.roof,a.rig,a.arcade,0],
    'THE DIVE':[a.boards,a.ash,a.bulbs,a.lounge,0],
    'TAP ROOM':[a.floor,a.ash,a.bulbs,a.wall,0],
    'LIVE STAGE':[a.oak,a.roof,a.rig,a.velvet,3],
    'SOAP STORE':[a.floor,a.grid,a.tubes,a.wash,2],
    'DRYERS':[a.slab,a.roof,a.bulbs,a.bay,2],
    'RINSE ROOM':[a.tiles,a.grid,a.tubes,a.soap,2],
    'WARDROBE':[a.carpet,a.ash,a.bulbs,a.velvet,3],
    'MIX BOOTH':[a.floor,a.roof,a.rig,a.arcade,3],
    'MAIN STAGE':[a.boards,a.roof,a.rig,a.stage,3],
    'CROSSROADS':[a.oak,a.ash,a.rig,a.lounge,3]
  };
  const fallback=level===1?[a.tiles,a.grid,a.tubes,a.wash,2]:[a.slab,a.roof,a.tubes,a.bay,3];
  for(let y=0;y<map.length;y++)for(let x=0;x<map[y].length;x++){
    const i=y*64+x;
    if(level===24){
      const b=a.studio,west=x<19,east=x>29,booth=y<11,dock=y>=41;
      const lab=west&&y>=20&&y<29,makeup=west&&y<20;
      const wardrobe=east&&y<26;
      const runway=x>=20&&x<=27&&y>=11&&y<40;
      floors[i]=dock||booth||lab?b[11]:runway&&x>=22&&x<=25?b[9]:makeup||wardrobe||runway?b[10]:b[8];
      const soft=runway?(x===22||x===25)&&y%4===1:(x+1)%5===0&&y%5===2;
      ceilings[i]=soft?b[13]:dock||booth||lab?b[14]:b[12];
      const bay=(x+2*y)%5===0;
      walls[i]=booth?b[bay?7:4]:dock?b[bay?14:6]:lab?b[5]:makeup?b[bay?15:2]:
        wardrobe?b[bay?0:3]:runway?b[bay?1:15]:west?b[bay?2:0]:east?b[bay?4:7]:b[bay?0:1];
      continue;
    }
    if(level===23){
      const b=a.conTiles,r=hall(x,y)*4;
      floors[i]=b[r+2];ceilings[i]=b[r+3];walls[i]=b[r+Number((x+y)%4===0)];continue;
    }
    if(level===22){
      const b=a.tvTiles,r=tvZone(y,x);
      floors[i]=b[r===0?(x>24&&x<32?3:2):r===1?6:r===2?(x<22||x>33?14:15):10];
      walls[i]=b[r===0?((x+2*y)%5===0?1:0):r===1?((x%6===0&&y%3===0)?4:5):r===2?((x+y)%5===0?13:0):8+Number(x%4===0)];
      if(x>=52)floors[i]=b[3];
      if(r===1&&(y===36||x===27||x===28))floors[i]=b[3];
      if(r===0&&y<49&&x>=24&&x<=32)floors[i]=b[2];
      if(r===0&&y>=53&&(x<27||x>29))floors[i]=b[2];
      if(r===2&&y>=21&&y<=24&&x>=23&&x<=31)floors[i]=b[14];
      ceilings[i]=b[r===1?7:11];continue;
    }
    if(level===21){
      const base=4*(exZone(x,y)<0?3:exZone(x,y)),tiles=a.exTiles;
      floors[i]=tiles[base+2];ceilings[i]=tiles[base+3];walls[i]=tiles[base+Number((x+y)%4===0)];
      continue;
    }
    if(level===20){
      const b=a.dateTiles,lab=y<25,suite=y<11;
      floors[i]=b[lab?(x>=24&&x<=32?13:12):x<17||x>39?5:4];
      ceilings[i]=b[lab?14:6];
      walls[i]=b[suite?(x%4?15:7):lab?8+(x+y)%4:x<17?(y%3?1:0):x>39?(y%3?2:0):x%4?3:7];
      continue;
    }
    if(level===19){
      const b=a.shop,cafe=x<15&&y>26&&y<34,stock=y<35&&!cafe;
      floors[i]=b[cafe?13:stock?(belts[i]||x===22&&y<18?12:10):x<17||x>=28&&x<38?5:4];
      ceilings[i]=b[stock?11:6];
      walls[i]=b[cafe?14:stock?(x===29||x===38||y<14?8:9):y>52?(x%3?9:0):x<17?(y%3?3:1):x<28?7:x<38?2:y%4?1:15];
      continue;
    }
    if(level>=16){
      const b=level===17?a.grave:level===18?a.abyss:a.rail;
      if(level===16){
        floors[i]=b[x>20?5:y<15?4:2];walls[i]=b[x>20?7:y<15?4:y<28?1:0];ceilings[i]=b[x>20?6:3];
      }else if(level===17){
        floors[i]=b[y<11?6:x>=21&&x<=25||y>=28&&y<=30?2:1];
        walls[i]=b[y<11?(x%3?4:5):y<16?13:y<30?(x%3?0:14):11];ceilings[i]=b[7];
      }else{
        floors[i]=b[lava(x,y)?6:y<18?(x%5===2&&y%5===0?8:7):x<19?5:x>36?7:4];
        const shrine=y<=16||x>=37&&y<33;
        walls[i]=a.brim[shrine?((x+y)%4===0?2:1):((x*3+y)%7===0?2:0)];
        if(!lava(x,y)&&(y===48||y===41||x<14&&y===25||y<15&&(x===23||x===32)))floors[i]=a.brim[3];
        ceilings[i]=b[10];
      }
      continue;
    }
    if(level===15){
      const b=a.fest,stage=y<14||y<31&&(x<16||x>=37);
      floors[i]=stage?b[2]:y<23?b[10]:y<33?b[6]:b[1];
      ceilings[i]=b[11];
      walls[i]=y<14?b[(x+y)%4?12:3]:stage?b[x<16?8:9]:y>38?b[4]:b[(x+y)%4?0:13];
      continue;
    }
    if(level===14){
      const b=a.ship,hold=holdAt(x,y),bar=y>=29&&y<=40&&x>=17&&x<=21;
      floors[i]=hold>=0?b[7]:bar?b[10]:y>=16&&y<25?b[5]:b[1];
      ceilings[i]=(x+y)%4?b[6]:b[11];
      walls[i]=hold>=0?(x+y)%3?b[4]:b[6]:bar?b[9]:y>=16&&y<25?b[2]:
        x<=6||x>=32||y<=5||y>=55?b[8]:(x+y)%3?b[0]:b[12];
      continue;
    }
    if(level===13){
      const b=a.air,k=belts[i],claim=x<19&&y>24&&y<40;
      floors[i]=k?b[k>4?2:1]:claim?a.slab:y<8?a.carpet:b[0];
      ceilings[i]=(x+y)%3?b[8]:a.tubes;
      const accent=(x+y)%5;
      walls[i]=claim?b[7]:x>35&&y>=26&&y<40?b[6]:y<=16?b[accent?3:4]:
        accent===0?b[5]:accent===1?b[4]:y>=38?a.tower[3]:b[3];
      continue;
    }
    if(level===12){
      const b=a.estate,z=weddingZone(x,y),dance=z==='BALLROOM'||z==='MARQUEE';
      floors[i]=z==='MAZE'?b[2]:dance&&x>17&&x<31?b[1]:z==='KITCHEN'?b[7]:Math.abs(x-24)<=1||z==='SUITE'?b[0]:a.marble;
      ceilings[i]=dance?a.rig:z==='KITCHEN'?a.grid:z==='CHAPEL'?x%4===0?a.bulbs:a.oak:b[6];
      walls[i]=b[z==='MAZE'?5:z==='KITCHEN'?7:dance&&y<3?8:z==='CHAPEL'?(x+y)%3?3:4:(x+y)%4?6:4];
      continue;
    }
    if(level===11){
      const b=a.park;
      floors[i]=b[waterCell(x,y)?0:x<15||y>36?1:2];
      ceilings[i]=x%4===0?a.tubes:a.grid;
      walls[i]=b[y>=12&&y<16?8:x<15?4:x>=34?5:y<12?6:y>36?7:3];
      continue;
    }
    if(level===10){
      const b=a.plant;
      floors[i]=b[y<11||x>=19&&x<=23||x<13||x>=30?2:0];
      ceilings[i]=x%4===0&&y%3===1?a.tubes:y<11?a.rig:a.grid;
      walls[i]=b[x===3||x===39||y===2?6:y===36?8:y<11?4:[3,5,3,7,4,8,3][(x+2*y)%7]];
      continue;
    }
    if(level===9){
      const b=a.tower,f=floorAt({x,y}),u=x%31,v=y%30;
      floors[i]=b[v>=24?0:f===3?2:f===0||f===2&&u>19?0:1];
      ceilings[i]=x%3===0&&y%3===1?a.bulbs:f===2?a.grid:f===1?a.tubes:a.ash;
      walls[i]=b[v>=24?3:v===4||u===3||u===27?6:(x+3*y)%8===1?7:[3,4,8,5][f]];
      continue;
    }
    if(level===8){
      const b=a.decor,studio=y>=16&&y<30&&x>=14&&x<=31;
      floors[i]=b[poolTile(x,y)?1:studio||x>33?2:0];
      ceilings[i]=y<14||y>30&&x>=14&&x<=32?a.roof:x%3===0&&y%3===1?a.bulbs:studio?a.rig:a.ash;
      walls[i]=b[y<14?6:studio?((x+y)%5?5:7):x>33?((x+y)%4?4:8):[3,3,6,4,7,3,8][(x+3*y)%7]];
      continue;
    }
    if(level===7){
      const b=a.hall,park=x>=35&&y>=30,stage=x>=12&&y<15;
      floors[i]=b[park?2:stage||y<30?0:1];
      ceilings[i]=x%3===1&&y%3===0?a.tubes:stage?a.rig:y%4===1?a.beams[1]:a.roof;
      walls[i]=b[park?5:stage?((x+y)%4?8:7):x<14&&y>28?4:(x+y)%4===1?6:x>33||x<13?7:3];
      continue;
    }
    if(level===6){
      const b=a.beans;
      floors[i]=y<14?a.carpet:y>=32||x>29?b[2]:x<16?b[1]:b[0];
      ceilings[i]=x%4===2&&y%3===0?a.bulbs:y<14?a.rig:x<16?a.roof:a.ash;
      walls[i]=b[y<14?((x+y)%4?4:8):x<16&&y<32?5:(x+y)%5===1?6:(x+y)%3?3:7];
      continue;
    }
    if(level===5){
      const g=a.gymTiles,steam=y<13&&x<32,lane=y>=25&&y<=29&&(x===18||x===22);
      floors[i]=lane||y===9&&x>=11&&x<=28?g[2]:steam?g[1]:x>=32&&y<12?a.marble:x<12?a.tiles:g[0];
      ceilings[i]=x%3===1&&y%3===0?a.tubes:y%5===2?a.beams[1]:steam?g[1]:a.roof;
      walls[i]=g[steam?((x+y)%3?7:1):x<12?4:(x+y)%5===1?6:(x+y)%4?5:x>28?8:3];
      continue;
    }
    if(level===4){
      const pool=lagoon(x,y);
      floors[i]=art.tropic[pool?1:y<=14||x>=33||x<12||y<23?2:0];
      ceilings[i]=a.roof;
      walls[i]=art.tropic[y<=14&&x>10?8:x>=33?4:x<12?(y<22?5:6):(x+y)%3?3:7];
      continue;
    }
    const [floor,roof,lamp,wall,ad]=themes[zone(x+.5,y+.5)]||fallback;
    const lane=y-outside;
    const stripe=lane===6?x%2*2:(lane>=2&&lane<=4||lane>=9)&&x%3===0?1:0;
    floors[i]=lane>=0?a.asphalt[(x+5*y)%37===0?3:stripe]:floor;
    ceilings[i]=x%3===1&&y%3===0?lamp:y%5===2?a.beams[level]:roof;
    if(lane<0&&map[y][x]==='.'&&((x*13+y*23)%31===1))floors[i]=a.details[level];
    const area=zone(x+.5,y+.5);
    const display=area==='FOOD COURT'?13:area==='TOY SHOP'?14:area==='BOUTIQUE'?12:15;
    const n=x*13+y*7;
    walls[i]=n%9===2?a.posters[ad]:level===3&&n%3!==1?a.fronts[display]:
      level<3&&n%5<2?a.fronts[level*4+(n%4)]:wall;
  }
}
// Heights are in map units. Each cell stores a flat floor or a north-facing
// incline, plus the absolute height of its ceiling. No work on flat maps.
const baseZ=new Float32Array(4096),slopeZ=new Float32Array(4096),roofZ=new Float32Array(4096);
// Depth is column-major for ray writes and sprite clipping. RGBA remains row-major.
let sectors=false,eye=.64,screenZ=new Float32Array(0);
// Bake architectural accents once per venue, outside the ray loop. Never
// replace moving surfaces, interactive tiles, light sources or route signs.
function finishVenue(){
 const forms=['stage','grid','stage','tile','wood','mat','wood','tile','stage','tile',
 'grid','tile','wood','grid','wood','stage','wood','stone','stone','grid','stage','tile','wood','grid','stage'];
 const form=forms[level],panel=art.venues[level],inset=art.insets[level];
 // Bake shadowed upper panels from the venue's own architecture.
 const upper=['wall','grid','rig','ash','boards','grid','oak','rig','ash','grid','grid','tubes','oak','grid','boards','rig','oak','wall','wall','grid','rig','boards','oak','rig','grid'][level];
 const source=level===24?art.studio[12]:level===23?art.conTiles[3]:level===19?art.shop[11]:art[upper];
 art.crown=source.map(v=>shade(v,170));
 const colors=['#ff758d','#5cebea','#ffd16d','#bd89ff'];
 const floorsByArea=new Map(),roofsByArea=new Map();
 function trim(source,key,high){
  const cache=high?roofsByArea:floorsByArea;
  if(cache.has(key))return cache.get(key);
  const g=surface(256,256),im=g.createImageData(256,256);
  new Uint32Array(im.data.buffer).set(source);g.putImageData(im,0,0);
  const rect=(c,...r)=>{g.fillStyle=c;g.fillRect(...r)};
  const dark='#09091caa',glint='#ffefde55',accent=colors[key];
  rect(accent+'19',0,0,256,256);
  if(high&&form==='stone'){
   // Corbelled ribs and a central keystone over the crypt and the furnace.
   for(let x=0;x<256;x+=4){
    const y=Math.round(Math.abs(128-x)*.68);
    for(const dy of [0,128]){
     rect(dark,x,dy+y,4,36);rect(glint,x,dy+y+5,4,3);
     rect(level===18?'#f4532277':'#9d83d677',x,dy+y+27,4,4);
    }
   }
   for(const y of [0,128]){rect('#201a2a',110,y,36,54);rect(glint,115,y+4,26,40)}
  }else if(high&&form==='wood'){
   for(let x=0;x<256;x+=32){
    rect('#30161377',x,0,30,256);rect(glint,x,0,2,256);
   }
   rect(dark,0,20,256,34);rect('#cf93497a',0,25,256,6);
   if(level===16){rect(dark,89,70,78,160);rect('#ffe4a6ae',97,78,62,144)}
  }else if(high){
   for(const x of [8,212]){
    rect(dark,x,0,36,256);rect(glint,x+3,0,4,256);
    rect(accent+'88',x+12,0,6,256);
    for(let y=0;y<256;y+=128){rect('#111227',x-4,y,44,14);rect(glint,x-4,y,44,3)}
   }
   if(key%2)for(let y=66;y<190;y+=12)rect(dark,78,y,100,6);
  }else if(form==='wood'||form==='stone'){
   const step=form==='wood'?32:64;
   for(let y=0;y<256;y+=step){
    rect(dark,0,y,256,4);rect(glint,0,y+4,256,2);
    rect(dark,(y*3)%256,y,4,step);
    if(form==='wood')rect('#ca813337',0,y+5,256,20);
   }
  }else if(form==='grid'){
   rect(dark,12,12,232,232);
   for(let x=16;x<242;x+=16){rect('#464657',x,16,7,224);rect(glint,x,16,2,224)}
   for(const y of [16,126,235])rect('#232537',12,y,232,8);
   for(const x of [0,248])rect(accent+'9a',x,0,8,256);
  }else{
   const n=form==='tile'?64:128;
   for(let i=0;i<256;i+=n){rect(dark,i,0,4,256);rect(dark,0,i,256,4)}
   if(form==='mat'){
    rect(accent+'ac',8,8,240,5);rect(accent+'ac',8,244,240,5);
    for(let i=12;i<244;i+=16)rect(dark,12,i,232,3);
   }else if(form==='stage'){
    for(const x of [8,238])for(const y of [8,238])rect(glint,x,y,9,9);
    rect(dark,15,0,26,256);rect(accent+'9c',20,0,4,256);rect('#202335',30,0,7,256);
   }
  }
  const result=new Uint32Array(g.getImageData(0,0,256,256).data.buffer);
  g.canvas.width=0;cache.set(key,result);return result;
 }
 const zones=new Map();
 for(let y=0;y<map.length;y++)for(let x=0;x<map[y].length;x++){
  if(map[y][x]!=='.')continue;
  const c=y*64+x,name=zone(x+.5,y+.5);
  if(!zones.has(name))zones.set(name,zones.size%4);
  const k=zones.get(name),wall=[1,-1,64,-64].some(d=>'1234'.includes(map[(c+d)>>6]?.[(c+d)&63]));
  if(wall&&!(level===13&&walls[c]===art.air[3]||level===14&&walls[c]===art.ship[8])){
   // Stagger inset bays down both axes without changing the texture with view angle.
   const bay=(x+3*y+level*2+k)%7;
   if(bay===0&&(level!==24||x>=19&&x<=28&&y<40))walls[c]=panel;
   else if(bay===3||bay===5&&[3,7,19,22,23,24].includes(level))walls[c]=inset;
  }
  if(roofZ[c]<40&&ceilings[c]!==art.tubes&&ceilings[c]!==art.bulbs&&ceilings[c]!==art.rig&&
     (level!==24||ceilings[c]!==art.studio[13])&&((form==='stone'||form==='wood'||level===22)?(x+y)%2===0:(x+k)%3===1))ceilings[c]=trim(ceilings[c],k,true);
  if(slopeZ[c]||belts[c]||baseZ[c]!==0||y>=outside&&level<2)continue;
  const f=floors[c];
  if(level===14&&f===art.ship[7]||level===4&&f===art.tropic[1]||level===5&&f===art.gymTiles[2]||
     level===8&&f===art.decor[1]||level===11&&f===art.park[0]||level===12&&f===art.estate[1]||
     level===15&&f===art.fest[10]||level===18&&(f===art.abyss[6]||f===art.abyss[7]))continue;
  const strip=level===10?x===12||x===30||y===14||y===32||x%5===2||x>=14&&x<=28&&y>14&&y<32&&y%4<2||x<14&&y<14||x>=30&&y%3===1||x<13&&y%3===1:
    form==='stage'?(x+k)%6===2:form==='mat'?name==='BOXING':form==='wood'?y%8<3:wall||(y+k)%7===0;
  if(strip)floors[c]=trim(f,k,false);
 }
}
function buildHeights(){
 sectors=true;
 baseZ.fill(0);slopeZ.fill(0);roofZ.fill(1.8);
 if(!sectors)return;
 function deck(x,y,r,b,z,texture){
  for(let j=y;j<=b;j++)for(let i=x;i<=r;i++){
   const c=j*64+i;baseZ[c]=z;
   if(texture)floors[c]=texture;
  }
 }
 function climb(x,r,y,n,z,grade=false){
  for(let j=0;j<n;j++)for(let i=x;i<=r;i++){
   const c=(y+j)*64+i;
   baseZ[c]=z*(n-j)/(grade?n:n+1);slopeZ[c]=grade?-z/n:0;
   floors[c]=grade?art.slab:art.oak;
  }
 }
 for(let y=0;y<map.length;y++)for(let x=0;x<map[y].length;x++){
  const c=y*64+x;
  const outdoor=level===4?y>=17&&x<34:level===8?y<14||y>=31&&x>=14&&x<=32:
    level===11?y<12||y>=15:level===12?weddingZone(x,y)==='MAZE':y>=outside;
  if(outdoor)roofZ[c]=40;
  else if(challenges[level]||level===12)roofZ[c]=level===7?3.9:level===9?2.55:y<15?3.35:2.65;
  else if(level===0&&x>=10&&x<=22)roofZ[c]=y<=10?3.35:2.45;
  else if(level===1&&y<22)roofZ[c]=2.45;
  else if(level===2)roofZ[c]=y>=20||y<=10?3.4:2.6;
  else if(level===3)roofZ[c]=x>=12&&x<=26?3.9:2.5;
  else if(level===10)roofZ[c]=y<=34?3.55:2.35;
 }
 if(level===0){
  deck(2,25,3,32,.72,art.boards);climb(2,3,33,4,.72);
  for(let i=1;i<=3;i++)deck(3+i,25,3+i,33,.72-.18*i);
  deck(4,26,6,29,.18);
  deck(5,24,5,24,.18,art.boards);
  deck(10,8,10,8,.55);deck(9,8,9,8,.3);deck(8,8,8,8,.1);
  deck(11,1,22,8,.8,art.boards);climb(11,21,9,4,.8);
  deck(10,19,22,24,-.24);deck(10,18,22,18,-.12);deck(10,25,22,25,-.12);
  deck(22,6,24,6,.8);climb(24,25,7,4,.8,true);deck(24,3,29,6,.8);
 }
 if(level===1){
  deck(26,28,31,32,.8,art.slab);climb(26,31,33,4,.8);
  deck(29,27,30,27,.6);deck(29,26,30,26,.4);deck(29,25,30,25,.2);
  deck(12,2,22,9,.72);climb(17,17,9,4,.72,true);
  deck(23,4,33,9,.72);climb(28,28,10,4,.72);
 }
 if(level===2){
  deck(10,1,12,2,1,art.boards);deck(7,7,9,9,.5);deck(3,3,9,5,1,art.boards);climb(3,6,6,5,1);
  deck(23,3,23,5,1,art.boards);
  for(let i=1;i<=4;i++)deck(23+i,3,23+i,5,1-i*.2,art.boards);
  deck(33,14,34,17,.8,art.boards);
  for(let i=1;i<=4;i++)deck(33,14-i,34,14-i,.8-i*.16);
  for(let i=1;i<=4;i++)deck(33-i,16,33-i,17,.8-i*.16);
  deck(10,2,22,8,1,art.boards);deck(15,9,21,10,.75,art.boards);climb(12,12,9,5,1,true);climb(18,18,9,5,1);
  deck(14,23,30,27,.72,art.boards);deck(26,21,30,22,.72,art.boards);deck(31,19,33,22,.72,art.boards);
  for(let y=20;y<=22;y++)deck(14,y,23,y,.18*(y-19),art.oak);
 }
 if(level<=2)for(let i=0;i<4096;i++)roofZ[i]=Math.max(roofZ[i],baseZ[i]+2.45);
 if(level===3){
  deck(19,1,21,1,1);
  // Stockroom catwalk and kitchen stairs.
  deck(1,1,11,8,1,art.boards);climb(3,5,9,5,1);climb(8,9,9,5,1);
  deck(26,8,30,11,1,art.marble);climb(29,30,12,5,1);
  // U-shaped mezzanine. A long return ramp on the right, stairs on the left.
  deck(12,12,26,13,1,art.marble);
  deck(12,14,15,21,1,art.marble);deck(23,14,26,21,1,art.marble);
  climb(12,15,22,5,1);climb(23,26,22,5,1,true);
  deck(12,2,36,11,1);
  // Connect the shop entrances to the mezzanine.
  for(let x=7;x<=11;x++)for(let y=18;y<=19;y++)baseZ[y*64+x]=(x-6)/6;
  for(let x=27;x<=31;x++)baseZ[16*64+x]=(32-x)/6;
  for(let x=29;x<=31;x++)for(let y=15;y<=17;y++)baseZ[y*64+x]=(32-x)/6;
  // Upper landings stay accessible from both stores.
  for(let y=16;y<19;y++)for(let x=7;x<=10;x++)baseZ[y*64+x]=(x-6)/6;
  // Meet the kitchen landing without a half-height lip above the food court.
  deck(30,15,30,15,.33);
 }
 if(level===10){
  deck(2,6,12,12,1.2,art.plant[2]);climb(3,12,13,6,1.2,true);
  deck(30,7,41,12,.96,art.plant[2]);climb(30,39,13,5,.96,true);

  deck(3,36,13,40,-.72,art.plant[2]);
  for(let j=1;j<=3;j++)deck(3,32+j,9,32+j,-.18*j);
  deck(18,12,24,19,.9,art.plant[2]);climb(18,24,20,5,.9,true);
  deck(11,2,31,6,.9,art.plant[2]);deck(19,7,23,11,.9,art.plant[2]);
  for(let k=1;k<=4;k++){
   deck(18-k,12,18-k,18,.9-k*.18);
   deck(24+k,12,24+k,18,.9-k*.18);
  }
  deck(13,12,17,13,.96,art.plant[2]);deck(25,12,29,13,.96,art.plant[2]);
 }
 // Terraces stop at the walls bounding each approach.
 if(level===4){
  deck(0,0,45,14,1);climb(1,10,15,4,1);climb(22,22,15,4,1,true);
  deck(35,17,42,21,.72);climb(34,43,22,4,.72);
  deck(18,26,26,32,-.2);deck(13,27,32,29,-.2);
  deck(29,17,34,20,.72,art.boards);climb(29,32,21,4,.72);
  deck(11,16,11,16,.6);deck(12,16,12,16,.4);deck(13,16,13,16,.2);
  deck(5,3,9,5,1.6,art.boards);climb(5,9,6,3,.6);
  for(let j=6;j<=8;j++)for(let i=5;i<=9;i++)baseZ[j*64+i]+=1;
  deck(10,7,10,7,1.15,art.boards);
  deck(39,14,43,16,.72);deck(42,18,43,20,.72);
  for(let c=0;c<4096;c++)roofZ[c]=Math.max(roofZ[c],baseZ[c]+2.55);
 }
 if(level===5){
  deck(1,13,9,16,.8);climb(1,9,17,4,.8);
  for(let i=1;i<=4;i++)deck(9+i,15,9+i,15,.8-i*.16);
  for(let i=1;i<=4;i++)deck(9+i,17,9+i,17,.64-i*.13);
  deck(25,13,25,13,.75);deck(26,13,30,13,.6);
  deck(24,12,24,13,.9);climb(24,24,14,4,.9);
  deck(0,0,40,11,.9);climb(20,20,12,4,.9);
  deck(31,13,36,17,.6);climb(31,36,18,3,.6,true);
  deck(31,16,31,16,.6);for(let i=1;i<=3;i++)deck(27+i,16,27+i,16,.15*i);
 }
 if(level===6){
  deck(0,0,44,16,1);climb(3,40,17,5,1,true);
  deck(12,2,32,6,1.22);
  deck(2,11,8,16,1,art.boards);deck(1,21,2,24,0);
  deck(33,10,42,16,1,art.boards);
  climb(2,8,17,5,1,true);climb(38,42,17,5,1,true);
  deck(16,23,28,23,.8,art.air[2]);
  // The counter had a trough behind it, trapping players before the blue lock.
  deck(16,22,28,22,.2);
  for(let j=0;j<3;j++)deck(20+j,22,24-j,22,.4+.2*j);
  deck(17,24,20,24,.6);deck(24,24,28,24,.6);
  deck(13,24,14,24,.2);deck(29,24,30,24,.2);
  for(let i=1;i<=4;i++){
   deck(16-i,23,16-i,23,.8-i*.16,art.slab);
   deck(28+i,23,28+i,23,.8-i*.16,art.slab);
  }
  climb(21,23,24,4,.8);
  deck(13,30,15,31,0);
  for(let y=12;y<=26;y++)for(let x=1;x<=42;x++)roofZ[y*64+x]=3.6;
 }
 if(level===7){
  deck(2,12,12,20,.8,art.boards);climb(2,12,21,4,.8);
  deck(12,26,15,30,.72,art.boards);climb(13,15,31,4,.72);
  for(let i=1;i<=3;i++)deck(12-i,26,12-i,30,.72-i*.18);
  deck(22,26,26,26,.8,art.boards);
  for(let i=1;i<=4;i++){
   deck(22-i,26,22-i,26,.8-i*.16,art.oak);
   deck(26+i,26,26+i,26,.8-i*.16,art.oak);
  }
  deck(23,24,25,25,.6);deck(23,23,24,23,.4);deck(23,22,24,22,.2);
  deck(37,10,45,16,1.4,art.boards);
  deck(39,15,40,15,1.2);deck(39,16,40,16,1);
  deck(13,1,35,13,1.15);climb(23,25,14,5,1.15);
  deck(35,17,45,23,.8);climb(35,45,24,4,.8,true);
  for(let i=1;i<=3;i++)deck(31+i,18,31+i,19,.2*i);
 }
 if(level===8){
  deck(3,0,42,13,1.55);
  climb(5,10,14,7,1.55,true);climb(36,40,14,7,1.55,true);
  deck(16,17,30,28,.85);
  for(let j=18;j<=28;j++)for(let i=1;i<=4;i++){
   baseZ[j*64+11+i]=.17*i;baseZ[j*64+35-i]=.17*i;
  }
  deck(17,10,29,13,2.3);
  for(let y=7;y<10;y++)for(let x=17;x<=19;x++){
   baseZ[y*64+x]=1.55+(y-7)*.25;slopeZ[y*64+x]=.25;
  }
  for(let y=14;y<=28;y++)for(let x=4;x<=42;x++)roofZ[y*64+x]=3.9;
 }
 if(level===9)for(const y of [0,30]){
  deck(0,y,61,y+9,.75);climb(0,30,y+10,3,.75);
  climb(31,61,y+10,4,.75,true);
 }
 if(level===9){
  // Offset the print room, lower the stacks and raise HR above the glass wall.
  deck(35,24,41,27,.6,art.boards);deck(34,24,34,27,.6);
  for(let i=1;i<=3;i++)deck(34,24-i,41,24-i,.6-i*.15);
  deck(4,24,10,27,-.2);
  deck(12,44,18,51,-.22);
  deck(43,32,45,33,1.25);deck(40,34,52,38,1.25,art.marble);
  deck(40,39,52,39,1);deck(39,34,39,39,1);deck(53,34,53,39,1);
  for(let i=0;i<4096;i++)roofZ[i]=Math.max(roofZ[i],baseZ[i]+2.3);
 }
 if(level===11){

  deck(3,6,13,10,1.68,art.boards);deck(36,7,47,10,1.68,art.boards);
  for(let j=1;j<=4;j++){
   deck(3,10+j,13,10+j,1.68-j*.192,art.boards);
   deck(36,10+j,47,10+j,1.68-j*.192,art.boards);
   deck(4,39+j,13,39+j,j*.21,art.boards);
  }
  deck(4,44,13,46,.84,art.boards);
  deck(3,15,45,16,.72);climb(3,45,17,3,.72);
  // Join the slide launch deck to the VIP incline.
  climb(22,26,12,5,1.2,true);
  for(let j=12;j<=16;j++)for(let i=22;i<=26;i++)baseZ[j*64+i]+=.72;
  deck(15,2,33,11,1.92);
 }
 if(level===12){
  deck(0,0,48,23,.84);climb(3,45,24,4,.84);
  deck(13,2,35,6,1.06);
  deck(17,38,31,46,-.22);
  deck(2,36,13,45,.84,art.oak);
  for(let j=1;j<=4;j++){
   deck(12+j,42,12+j,45,.84-.21*j,art.oak);
   deck(4,36-j,7,36-j,.84-.21*j,art.oak);
   deck(12+j,13,12+j,15,.84+.18*j,art.oak);
  }
  deck(17,13,30,15,1.56,art.oak);
  // Two short return stairs flank the choir, leaving the defence floor clear.
  for(let i=1;i<=3;i++)for(const x of [19,28])deck(x,15+i,x+1,15+i,1.56-.18*i,art.oak);
  for(let i=13;i<=15;i++)for(let x=12;x<=30;x++)roofZ[i*64+x]=3.6;
  deck(35,41,45,45,.8,art.oak);
  for(let j=1;j<=3;j++)deck(36,37+j,45,37+j,.2*j);
 }
 if(level===13){
  deck(0,0,54,16,1.2);climb(7,11,17,5,1.2);climb(22,32,17,6,1.2,true);climb(44,47,17,5,1.2);
  deck(3,25,18,38,-.22);
  for(let j=1;j<=4;j++){
   deck(3,43+j,14,43+j,-.2*j,art.slab);
   deck(39,43+j,51,43+j,.22*j,art.air[0]);
   deck(15+j,3,15+j,5,1.2+.18*j);
   deck(39-j,3,39-j,5,1.2+.18*j);
  }
  deck(3,48,14,53,-.8,art.slab);deck(39,48,53,51,.88,art.carpet);
  deck(20,3,34,5,1.92);
  deck(15,48,15,50,-.6);deck(16,48,16,50,-.4);deck(17,48,17,50,-.2);
  deck(38,48,38,49,.66);deck(37,48,37,49,.44);deck(36,48,36,49,.22);
  for(let y=0;y<55;y++)for(let x=0;x<55;x++){
   const c=y*64+x;roofZ[c]=y<=16?4.6:y>=40?3.75:x<19?2.25:3;
   if(belts[c])floors[c]=art.air[belts[c]>4?2:1];
  }
 }
 if(level===14){
  deck(0,0,38,15,1.08);
  climb(15,23,16,5,1.08,true);
  for(let j=1;j<=4;j++){
   deck(3,48+j,8,48+j,-j*.18,art.ship[5]);
   deck(30,48+j,35,48+j,j*.22,art.ship[1]);
   deck(2,12-j,8,12-j,1.08+.21*j);
   deck(30,12-j,36,12-j,1.08+.21*j);
  }
  deck(3,53,8,59,-.72,art.ship[5]);deck(30,53,35,59,.88,art.ship[1]);
  deck(2,4,8,7,1.92);deck(30,4,36,7,1.92);
  deck(15,33,16,34,0,art.ship[10]);deck(22,30,23,31,0,art.ship[10]);
  for(let y=0;y<61;y++)for(let x=0;x<39;x++)roofZ[y*64+x]=y<16||y>=41?40:3;
 }
 if(level===15){
  for(const x of [4,37])deck(x,23,x+11,30,1.2);
  deck(2,26,3,28,1.2);deck(49,26,50,28,1.2);
  deck(4,13,15,22,2.04,art.fest[2]);deck(38,16,50,22,2.04,art.fest[2]);
  for(let j=1;j<=4;j++){
   deck(4,23-j,7,23-j,1.2+j*.21);
   deck(45,23-j,48,23-j,1.2+j*.21);
   deck(4,42+j,13,42+j,.2*j,art.boards);
  }
  deck(4,47,13,50,.8,art.boards);
  for(let i=1;i<=3;i++)deck(13+i,45,13+i,47,.8-i*.2,art.boards);
  climb(4,8,31,6,1.2,true);climb(44,48,31,6,1.2,true);
  deck(0,0,52,12,1.32);deck(10,13,42,13,1.32);climb(22,30,14,6,1.32,true);
  for(let i=0;i<4096;i++)if(slopeZ[i])floors[i]=art.fest[5];
 }
 if(level===16){
  deck(22,14,33,44,1.3);
  deck(14,10,20,18,.84);climb(14,19,19,5,.84,true);
  deck(14,30,19,34,.75);climb(14,19,35,4,.75);
  for(let y=26;y<30;y++)deck(16,y,18,y,.15*(y-25));
  deck(4,3,12,8,.82);climb(4,12,9,5,.82);
  for(let i=0;i<4096;i++)roofZ[i]=i%64>20?40:3.2;
  for(let y=42;y<=45;y++)for(let x=4;x<=12;x++)roofZ[y*64+x]=40;
  for(let y=26;y<=30;y++)for(let x=16;x<=18;x++)roofZ[64*y+x]=40;
  railFloor(0);
 }
 if(level===17){
  deck(16,4,30,10,1);climb(16,30,11,5,1,true);
  deck(31,10,31,12,1.24);deck(28,11,30,11,1.1);
  for(let x=28;x<=30;x++)slopeZ[11*64+x]=0;
  deck(1,2,14,16,1.28);climb(1,14,17,6,1.28,true);
  deck(32,2,43,18,1.45);climb(32,43,19,7,1.45,true);
  // Return steps from the two memorial walks to the Moon bell court.
  for(let i=1;i<=3;i++){
   deck(20-i,19,20-i,21,.8-.2*i,art.slab);
   deck(26+i,17,26+i,18,.6-.2*(i-1),art.slab);
  }
  deck(20,19,26,22,.8);climb(20,26,23,4,.8);
  for(let j=0;j<4;j++)deck(20,15+j,26,15+j,.2*(j+1));
  deck(32,37,44,42,-.68);for(let y=34;y<37;y++)deck(32,y,44,y,-.17*(y-33));
  for(let i=0;i<4096;i++)if((i>>6)<=10)roofZ[i]=4.25;
 }
 if(level===18){
  deck(14,0,40,18,1.68);climb(21,33,19,7,1.68,true);
  deck(1,10,13,25,1.6);climb(2,13,26,8,1.6,true);
  deck(37,10,52,25,1.32);deck(37,10,40,16,1.68);climb(37,52,26,7,1.32,true);
  // The choir ledge ends at the stair, not a one-tile trench beside it.
  deck(43,10,52,18,2.52);climb(46,51,18,6,1.2,true);
  for(let y=18;y<24;y++)for(let x=46;x<=51;x++)baseZ[y*64+x]+=1.32;
  for(let y=27;y<=41;y++)deck(25,y,29,y,-.2*Math.min(4,y-26,42-y));
  deck(14,50,40,59,1.26);for(let y=44;y<=49;y++)deck(23,y,31,y,.18*(y-43));
  for(let i=0;i<4096;i++){
   const x=i%64,y=i>>6;
   roofZ[i]=y<=5&&x>=20&&x<=34?6:40;
   if(slopeZ[i]&&!lava(x,y))floors[i]=art.brim[3];
  }
 }
 if(level===19){
  roofZ.fill(4.35);
  deck(1,35,15,41,1.16,art.shop[13]);climb(1,15,42,6,1.16,true);
  deck(40,35,52,40,.96);for(let x=36;x<=39;x++)deck(x,35,x,35,.192*(x-35));climb(40,52,41,5,.96);
  deck(1,26,15,34,1.16);
  // South-facing incline down to the loading bay.
  for(let y=30;y<=34;y++)deck(41,y,45,y,.16*(y-29));
  deck(0,0,56,13,1.12);deck(19,14,25,14,1.12);climb(19,25,15,6,1.12,true);
  climb(43,46,11,6,1.12,true);
  deck(25,31,36,33,.75,art.shop[13]);for(let y=28;y<=30;y++)deck(25,y,36,y,(y-27)*.19);
  for(let i=0;i<4096;i++)if(slopeZ[i])floors[i]=art.shop[12];
 }
 if(level===20){
  roofZ.fill(4.65);
  deck(1,25,15,31,1.22,art.dateTiles[13]);climb(1,15,32,6,1.22,true);
  deck(41,25,55,37,.98,art.dateTiles[4]);climb(41,55,38,5,.98);
  // Descend from the banks into the clone factory.
  for(let j=1;j<=6;j++){
   deck(8,18+j,12,18+j,1.22*j/7);
   deck(44,18+j,48,18+j,.98*j/7);
  }
  // Join the privacy booths to the bank and give the court a walkable east exit.
  deck(16,29,16,30,.97,art.slab);
  for(let i=1;i<=4;i++)deck(37-i,28,37-i,28,.98-.196*i,art.slab);
  deck(17,26,22,30,.72);climb(17,22,31,4,.72);
  deck(37,26,40,29,.98);climb(37,38,30,5,.98,true);
  for(let y=26;y<=51;y++)for(let x=17;x<=39;x++)roofZ[y*64+x]=4.45;
  deck(14,0,42,10,1.12);deck(24,11,32,11,1.12);climb(24,32,12,5,1.12,true);
  deck(4,1,12,8,.88);climb(4,12,9,5,.88);
  deck(44,3,53,8,1.32);deck(44,9,46,9,1.32);climb(47,53,9,6,1.32,true);
 }
 if(level===21){
  roofZ.fill(4.35);
  for(let y=19;y<41;y++)for(let x=3;x<=19;x++)roofZ[y*64+x]=2.82;
  deck(0,0,60,18,1.1);climb(27,33,19,5,1.1,true);
  // Separate levels for the archive, darkroom gantry and recording stage.
  deck(3,10,18,15,1.24);climb(4,11,16,5,1.24,true);
  deck(43,11,56,15,1.52);climb(51,56,16,6,1.52,true);
  deck(16,42,44,46,.84);climb(16,44,47,4,.84,true);
  for(const [l,r] of [[17,19],[21,24],[37,40]])for(let y=38;y<=41;y++)for(let x=l;x<=r;x++){
   const i=y*64+x;baseZ[i]=(y-38)*.21;slopeZ[i]=.21;
  }
  for(let y=10;y<22;y++)for(let x=3;x<=57;x++)if(x<20||x>40)roofZ[y*64+x]=4.3;
  for(let y=20;y<=29;y++)for(let x=20;x<=40;x++)roofZ[y*64+x]=40;
 }
 if(level===22){
  for(let i=0;i<4096;i++)roofZ[i]=tvZone(i>>6,i&63)===1?4.5:40;
  for(let y=30;y<=42;y++)for(let x=24;x<=31;x++)roofZ[y*64+x]=4.6;
  deck(21,44,33,47,1.05);climb(20,33,48,5,1.05,true);
  deck(19,30,35,33,1.15);climb(19,35,34,5,1.15,true);
  deck(8,18,14,21,.9);climb(8,14,22,4,.9,true);
  deck(39,16,46,19,1.15);climb(39,46,20,5,1.15,true);
  deck(0,0,57,14,1.2);climb(25,31,15,6,1.2,true);
 }
 if(level===24){
  roofZ.fill(3.5);deck(1,1,47,10,1.2);
  climb(6,10,11,6,1.2,true);climb(20,27,11,6,1.2,true);climb(40,43,11,6,1.2,true);
  climb(37,38,11,6,1.2,true);
  deck(3,28,16,37,.72);deck(2,31,3,33,.72);climb(4,16,38,4,.72,true);
  for(let i=1;i<=4;i++){
   deck(3,23+i,11,23+i,.18*i);
   deck(21-i,28,21-i,37,.18*i);
   deck(39,22+i,47,22+i,-.18*i);
   deck(39,33-i,47,33-i,-.18*i);
  }
  deck(39,27,47,28,-.72);
  deck(12,25,12,25,.18,art.studio[11]);
  for(let y=11;y<48;y++)for(let x=2;x<48;x++){
   const c=y*64+x;
   roofZ[c]=y>=41?4.7:x>=20&&x<=27?4.25:x>38&&y>20&&y<33?2.1:x<17&&y>19&&y<27?1.98:3.35;
   if(slopeZ[c])floors[c]=art.studio[11];
  }
 }
 if(level===23){
  roofZ.fill(4.8);deck(0,0,62,13,1.2);
  deck(1,10,8,19,1.56,art.conTiles[14]);climb(1,8,20,7,1.56,true);
  deck(55,5,61,16,1.2);climb(57,60,17,6,1.2,true);
  deck(29,41,37,43,.86,art.conTiles[6]);climb(29,37,44,4,.86);

  climb(10,14,14,6,1.2,true);climb(49,53,14,6,1.2,true);
  // Before the tape opens the stage exit the backstage pit needs a way back.
  for(let i=0;i<5;i++){
   deck(26+i,14,26+i,16,1-.2*i,art.conTiles[14]);
   deck(25-i,14,25-i,16,.8-.2*i,art.conTiles[14]);
  }
  // Backstage cut-throughs are drops onto the floor below.
  for(const line of feeds)feedCells(line,(x,y,across)=>floors[64*y+x]=art.rails[+across]);
 }
 for(let i=0;i<4096;i++)roofZ[i]=Math.max(roofZ[i],baseZ[i]+1.6);
}
// Interior outdoor walls have visible tops. Keep the collision map intact:
// the renderer treats these as raised floors, so rays above them continue.
// Only bridge short spans bounded by open sky on BOTH ends. Never extend
// a ray into the void, through a closed gate or into a neighbouring room.
// A facade belongs to a map cell, never to the direction of a particular ray.
// Match the lintels across the street frontage, including the loading ramps.
// Per-venue lighting is baked at map load, never per light per frame.
// A 4x4 irradiance grid per cell keeps glow anchored to the scenery.
const radiance=new Uint8Array(256*256),reliefs=new Uint8Array(4096);
const venueHues=['ff3188','52dfff','ffb446','ff56bc','ffae57','bdff62',
 'ff9051','ff60dd','ff4372','63cfff','4bfde5','ffdb57','ffd68c','65dfff',
 'ff8870','ca68ff','ffae48','bc85ff','ff541a','62acff','ff4fae','ff4867','53ffe1','ffb54c',"ed469e"];
let accent,emblem;
const tintRB=new Uint32Array(32),tintG=new Uint32Array(32);
function litShade(rgb,gain,light){
 const t=light>>3,k=gain*(256-t)>>8;
 return 0xff000000|((((rgb&0xff00ff)*k+tintRB[t])>>>8)&0xff00ff)|
  ((((rgb&65280)*k+tintG[t])>>>8)&65280);
}
function bakeLighting(){
 const ink=parseInt(venueHues[level],16);
 accent=(ink>>16)|(ink&65280)|((ink&255)<<16);
 for(let t=0;t<32;t++){
  tintRB[t]=(accent&0xff00ff)*t;
  tintG[t]=(accent&65280)*t;
 }
 emblem=level===24?art.studio[1]:art.marquees[level];
 radiance.fill(0);reliefs.fill(0);
 function glow(x,y,r,power){
  const left=Math.max(0,Math.floor((x-r)*4)),right=Math.min(256,(x+r)*4);
  for(let j=Math.max(0,Math.floor((y-r)*4));j<Math.min(256,(y+r)*4);j++){
   for(let i=left;i<right;i++){
    const fall=1-(((i+.5)*.25-x)**2+((j+.5)*.25-y)**2)/(r*r);
    if(fall>0)radiance[j*256+i]=Math.max(radiance[j*256+i],power*fall*fall);
   }
  }
 }
 const width=map[0].length;
 for(let y=1;y<map.length-1;y++)for(let x=1;x<width-1;x++){
  const c=y*64+x;
  if(map[y][x]==='.'){
   if(roofZ[c]<40&&(ceilings[c]===art.tubes||ceilings[c]===art.bulbs||ceilings[c]===art.rig))
    glow(x+.5,y+.5,2.55,110);
   if(level===24&&ceilings[c]===art.studio[13])glow(x+.5,y+.5,3.8,166);
   if(level===18&&floors[c]===art.abyss[6])glow(x+.5,y+.5,2.3,202);
   continue;
  }
  // Keep wayfinding signs, low rails, event gates and secret doors intact.
  if(!'1234'.includes(map[y][x])||signs[y*width+x]||level===2&&backSigns[y*37+x]!==undefined||
     parapet[c]!==-Infinity)continue;
  const street=y===outside-1;
  if(!street&&(x*41+y*17+level*13)%11!==2||street&&x%6!==0)continue;
  if(map[y-1][x]!=='.'&&map[y+1][x]!=='.'&&map[y][x-1]!=='.'&&map[y][x+1]!=='.')continue;
  if(level===24&&!(x>=18&&x<=29&&y<40))continue;
  reliefs[c]=1;glow(x+.5,y+.5,3.8,238);
 }
 for(const a of props){
  if([0,1,5,12,14,27,28,29,30,42,44,57].includes(a.id)||a.station||a.relay||a.aircast)
   glow(a.x,a.y,a.id===42?3.45:2.65,204);
 }
}
// Integer blend in the ImageData byte order. Avoid packed channel overflow.
function spillLight(rgb,strength){
 const k=strength>>3;
 return 0xff000000|((((rgb&0xff00ff)*(256-k)+(accent&0xff00ff)*k)>>>8)&0xff00ff)|
  (((rgb&65280)*(256-k)+(accent&65280)*k)>>8&65280);
}

const facade=new Float32Array(4096);
function bakeFrontage(){
 facade.fill(0);
 const width=map[0].length;
 for(let y=0;y<map.length;y++)for(let x=0;x<width;x++){
  const c=y*64+x;
  if(roofZ[c]===40){
   if(map[y][x]==='.')continue;
   // Sample all open neighbours once. Ramp approach direction must not
   // change the silhouette of a wall, even around a convex corner.
   let ground=baseZ[c],adjacent=0;
   for(const [u,v] of [[x-1,y],[x+1,y],[x,y-1],[x,y+1]]){
    if(map[v]?.[u]!=='.')continue;
    const n=v*64+u;
    ground=Math.max(ground,baseZ[n],baseZ[n]+slopeZ[n]);
    if(roofZ[n]<40)adjacent=Math.max(adjacent,roofZ[n]+.24);
   }
   const m=map[y][x];
   let size=level===16&&x>=21?.28:1.45;
   if(level===18)size=m==='2'?.28:m==='X'||y<10?3.8:y>=45?1.85:x<14||x>40?3.25:1.6;
   if(level===22)size=m==='2'?.42:y<13?3.4:x>=52&&y>=23?.38:1.45;
   if('XBRGS'.includes(m))size=Math.max(size,2.25);
   facade[c]=Math.max(ground+size,adjacent,level===22&&y>=29&&y<=43&&x>=5&&x<=50&&m!=='2'?4.74:0);
   continue;
  }
  const street=(level===0||level===1||level===6)&&y===outside-1;
  let roof=roofZ[c];
  if(street){
   for(let u=Math.max(0,x-2);u<=Math.min(width-1,x+2);u++)
    if(roofZ[y*64+u]<40)roof=Math.max(roof,roofZ[y*64+u]);
   roof=Math.max(roof,level===0?2.45:level===1?3.25:2.65);
  }
  facade[c]=roof+.24;
 }
}
const parapet=new Float32Array(4096);
function bakeParapets(){
 bakeFrontage();
 parapet.fill(-Infinity);
 const height=map.length,width=map[0].length;
 for(const step of [1,64]){
  const limit=step===1?width:height;
  for(let y=1;y<height-1;y++)for(let x=1;x<width-1;x++){
   const start=y*64+x;
   if(map[y][x]!=='.'||roofZ[start]!==40)continue;
   let top=-Infinity;
   for(let j=1;j<=7&&j+(step===1?x:y)<limit;j++){
    const c=start+j*step,u=c&63,v=c>>6,m=map[v][u];
    if(roofZ[c]!==40)break;
    if(m==='.'){
     for(let i=start+step;i<c;i+=step){
      // Follow the sunken river along its length, including the end caps.
      if(level===18&&map[i>>6][i&63]==='2'&&(i>>6)<40)
       parapet[i]=baseZ[(i>>6)*64+27]+.28;
      else parapet[i]=Math.max(parapet[i],top);
     }
     break;
    }
    if(!'1234'.includes(m)||signs[v*width+u])break;
    const size=level===18?(m==='2'?.28:v<10?3.8:v>=45?1.85:u<14||u>40?3.25:1.6):
     level===22?(m==='2'?.42:v<13?3.4:u>=52&&v>=23?.38:1.45):
     level===16&&u>20?.28:1.45;
    top=Math.max(top,baseZ[c]+size);
   }
  }
 }
}
function zAt(x,y){
 if(!sectors)return 0;
 const i=(y|0)*64+(x|0);
 return baseZ[i]+slopeZ[i]*(y-(y|0));
}
const feet=a=>zAt(a.x,a.y);
// Compare both planes at the shared edge, independent of frame time.
function edgeRise(c,n,t=.5){
 const delta=n-c;
 return baseZ[n]-baseZ[c]+(delta===64?-slopeZ[c]:delta===-64?slopeZ[n]:t*(slopeZ[n]-slopeZ[c]));
}
function stepOK(a,x,y){
 if(!sectors)return true;
 const c=cellOf(a),n=(y|0)*64+(x|0);
 if((a.x|0)!==(x|0)&&(a.y|0)!==(y|0))return zAt(x,y)-feet(a)<=.255;
 return c===n||edgeRise(c,n,y-(y|0))<=.255;
}
function shotLimit(dx,dy,max,pitch){
 const origin=feet(player)+.64;
 for(let d=.04;d<max;d+=.065){
  const x=player.x+d*dx,y=player.y+d*dy,z=origin+pitch*d;
  const c=(y|0)*64+(x|0);
  if(z<=(parapet[c]!==-Infinity&&tile(x,y)!=='.'?parapet[c]:zAt(x,y))||z>=roofZ[c])return d;
 }
 return max;
}
// Every ray samples the same panorama row at a given screen height.
let skyOffsets=new Int32Array(0);
// Flat surfaces share the same exact perspective depth at each screen row.
// Cache only this frame's eye and horizon. Slopes use the full per-ray solve.
const planeRows=new Map(),rowPool=[];
const recentPlane=[NaN,NaN],recentDepth=[null,null];
function planeDepth(num){
 let row=planeRows.get(num);
 if(row)return row;
 const index=planeRows.size;
 if(index>=48)return null;
 row=rowPool[index]??=new Float64Array(300);
 for(let j=0;j<h;j++)row[j]=num/(j-horizon||1e-8);
 planeRows.set(num,row);
 return row;
}
function plainSpan(start,end,x,dx,dy,row,litBase,tex,minGain,cap){
     for(let j=start,i=j*w+x;j<end;j++,i+=w){
      const t=row[j];screenZ[x*h+j]=t;
      const u=((player.x+t*dx)*256)&255,v=((player.y+t*dy)*256)&255;
      const light=radiance[litBase+((v&192)<<2)+(u>>6)];
      const k=Math.min(256,Math.max(minGain,Math.floor((245+(light>>2))/(1+.073*t))));
      pixels[i]=litShade(tex[u+(v<<8)],k,cap?0:light);
     }
}
function wallSpan(top,bottom,x,d,floor,frequency,col,tex,wallGain,light,skirting){
    const tint=light>>3,gain=wallGain*(256-tint)>>8,rb=tintRB[tint],green=tintG[tint];
    for(let j=top,i=j*w+x;j<bottom;j++,i+=w){
     const above=eye+(horizon-j)*d/focal-floor;
     const v=clamp(Math.floor(256-above*frequency),0,255);
     const src=tex[col+(v<<8)];
     const rgb=0xff000000|((((src&0xff00ff)*gain+rb)>>>8)&0xff00ff)|
       ((((src&65280)*gain+green)>>>8)&65280);
     pixels[i]=skirting&&above<.1?shade(rgb,above<.075?149:240):rgb;
     screenZ[x*h+j]=d;
    }
}
function sectorView(){
 planeRows.clear();recentPlane.fill(NaN);
 if(screenZ.length!==w*h)screenZ=new Float32Array(w*h);
 const onTrain=level===16&&player.x>=22,underpass=onTrain&&tunnel();
 const drift=level===18?1152:level===16?Math.floor(clock*75)%1536:0;
 eye=(stats.driving?.94:onTrain&&keys.has('z')?.31:.64)+feet(player);
 if(stats.dive)eye=.64+1.2*(1-stats.dive.t)+1.75*Math.sin(Math.PI*stats.dive.t);
 else if(level===15)eye+=stats.rideHeight||0;
 const panorama=level===22?art.tvSky:level===18?art.pitSky:level===16?art.railSky:level===17?art.graveSky:level===15?art.festSky:level===14?art.storm:[4,8,11,12].includes(level)?art.sea:art.sky;
 const skyRow=level===18?200:level===22?301:level>=14?248:[4,8,11,12].includes(level)?335:383;
 if(skyOffsets.length!==h)skyOffsets=new Int32Array(h);
 for(let j=0;j<h;j++)skyOffsets[j]=clamp(skyRow-Math.floor((horizon-j)*245/focal),0,383)*1536;
 const pulseWater=Math.floor(clock*15);
 const minGain=level>=13?118:96,parkWater=level===11?art.park[0]:null;
 const lava=level===18?art.abyss[6]:null;
 const scrollY=clock*49,scrollX=clock*20;
 const lavaX=Math.floor(clock*14),lavaY=Math.floor(clock*27);
 const surge=level===11?Math.cos(clock*.7)*180:0;
 const pulse=level===15?Math.floor(festBeat()):0;
 const dancing=level===12&&stats.onAir&&!stats.remixed;
 const inset=art.insets[level],venueWall=art.venues[level];
 const waterTex=level===14?art.ship[7]:level===4?art.tropic[1]:level===8?art.decor[1]:parkWater;
 const beltTex=level===5?art.gymTiles[2]:null;
 const wideTex=level===14?art.ship[8]:level===13?art.air[3]:null;
 const flashGain=Math.max(0,flash)*300;
 for(let x=0;x<w;x++){
  const r=(x-w*.5)/focal,dx=cos-sin*r,dy=sin+cos*r;
  let ix=player.x|0,iy=player.y|0;
  const sx=dx<0?-1:1,sy=dy<0?-1:1,tx=1/Math.max(1e-9,Math.abs(dx)),ty=1/Math.max(1e-9,Math.abs(dy));
  let ax=(dx<0?player.x-ix:ix+1-player.x)*tx,ay=(dy<0?player.y-iy:iy+1-player.y)*ty;
  let top=0,bottom=h,az=-1;
  depth[x]=1e5;
  for(let n=0;top<bottom&&n<128;n++){
   const side=ax<ay,d=(side?ax:ay)||1e-7,c=iy*64+ix;
   const wx=player.x+d*dx,wy=player.y+d*dy;
   // Raised water surfaces clip sprites without modifying navigation heights.
   const waterZ=level===14?.4*seaDepth(ix,iy):0;
   const cap=parapet[c]!==-Infinity&&!underpass&&map[iy][ix]!=='.';
   const grade=cap?0:slopeZ[c],base=cap?parapet[c]:baseZ[c]+waterZ;
   const floor=base+grade*(wy-iy),roof=underpass?2.62:roofZ[c];
   const high=roof===40?top:clamp(Math.ceil(horizon+(eye-roof)*focal/d),top,bottom);
   const low=clamp(Math.ceil(horizon+(eye-floor)*focal/d),high,bottom);
   for(let band=0;band<2;band++){
    const start=band?low:top,end=band?bottom:high;
    if(start>=end)continue;
    if(!band&&roof===40){
     if(az<0)az=Math.floor((Math.atan2(dy,dx)/(2*Math.PI)+1)*1536+drift)%1536;
     for(let j=start,i=j*w+x;j<end;j++,i+=w){
      screenZ[x*h+j]=1e5;pixels[i]=panorama[skyOffsets[j]+az];
     }
     continue;
    }
    const tex=band?(cap?walls[c]:floors[c]):ceilings[c];
    const water=band&&(tex===waterTex||level===10&&waterCell(ix,iy));
    const belt=band&&tex===beltTex,spot=band&&dancing&&litTile(ix,iy);
    const beltCode=band&&(level===6||level===13||level===19||level===23)?belts[c]:0;
    const direction=beltCode?beltDirection(beltCode):0;
    const scroll=direction?Math.floor(clock*256*(beltCode>4?2:2.35)):0;
    const disco=band&&level===15?tex===art.fest[10]&&((ix+iy+pulse)&1):band&&level===12&&tex===art.estate[1]&&((ix+iy+(clock/.46875|0))&1);
    const num=(eye-(band?base+grade*(player.y-iy):roof))*focal;
    const offset=band?grade*dy*focal:0;
    const patch=band&&!cap&&!direction&&!spot&&!disco?slickTiles[c]:null;
    let row=null;
    if(offset===0&&end-start>=4){
     if(recentPlane[band]!==num){
      recentPlane[band]=num;recentDepth[band]=planeDepth(num);
     }
     row=recentDepth[band];
    }
    const litBase=iy*1024+ix*4;
    const ordinary=tex!==lava&&!direction&&!water&&!belt&&!spot&&!disco;
    if(ordinary&&!patch&&row){
     plainSpan(start,end,x,dx,dy,row,litBase,tex,minGain,cap);
     continue;
    }
    for(let j=start,i=j*w+x;j<end;j++,i+=w){
     const t=row?row[j]:num/(j-horizon+offset||1e-8);
     screenZ[x*h+j]=t;
     const u=((player.x+t*dx)*256)&255,v=((player.y+t*dy)*256)&255;
     const light=radiance[(iy*4+(v>>6))*256+ix*4+(u>>6)];
     const k=Math.min(256,Math.max(minGain,Math.floor((245+(light>>2))/(1+.073*t))));
     if(tex===lava){
      pixels[i]=tex[((u+lavaX)&255)+(((v+lavaY)&255)<<8)];
     }else if(direction){
      const bx=direction===1?u:direction===2?v:direction===3?255-u:255-v;
      const by=direction===1?v:direction===2?255-u:direction===3?255-v:u;
      pixels[i]=shade(tex[bx+(((by+scroll)&255)<<8)],k);
     }else if(water)pixels[i]=shade(tex[((u+(level===11&&iy>=33?surge:scrollX))&255)+(((v+scrollY)&255)<<8)],k);
     else if(belt)pixels[i]=iy===9&&cards!==7&&clock%5<1.65?0xffeddddd:shade(tex[u+(((v-(iy===9?0:clock*(cards&2?-922:422)))&255)<<8)],k);
     else if(spot)pixels[i]=((u|v)&240)===240?0xffeeffff:0xffac27ff;
     else if(disco)pixels[i]=shade(tex[u+(v<<8)],k*.68|0);
     else pixels[i]=litShade(tex[u+(v<<8)],k,cap?0:light);
     if(patch){
      const wet=patch[(v&240)+(u>>4)];
      if(wet)pixels[i]=gloss(pixels[i],wet,((v+(u>>2)+pulseWater)&31)<4);
     }
    }
   }
   top=high;bottom=low;
   if(side){ix+=sx;ax+=tx}else{iy+=sy;ay+=ty}
   const m=map[iy]?.[ix],next=iy*64+ix;
   if(m===undefined){
    // Open map edge: finish the ray without indexing a neighbouring row.
    if(az<0)az=Math.floor((Math.atan2(dy,dx)/(2*Math.PI)+1)*1536+drift)%1536;
    for(let j=top,i=j*w+x;j<bottom;j++,i+=w){pixels[i]=panorama[skyOffsets[j]+az];screenZ[x*h+j]=1e5}
    break;
   }
   const raised=!underpass&&m!=='.'&&parapet[next]!==-Infinity;
   const solid=m!=='.'&&!raised,z=raised?parapet[next]:baseZ[next]+slopeZ[next]*(wy-iy)+(level===14?.4*seaDepth(ix,iy):0);
   const lintel=solid?bottom:roofZ[next]===40?top:clamp(Math.ceil(horizon+(eye-roofZ[next])*focal/d),top,bottom);
   const lip=solid?bottom:clamp(Math.ceil(horizon+(eye-z)*focal/d),lintel,bottom);
   if(!solid&&lintel===top&&lip===bottom)continue;
   const key='BRG'.indexOf(m),placard=level===2?backSigns[iy*37+ix]:undefined;
   const tex=raised?walls[next]:solid?(m==='X'?(level===24?art.studio[6]:level===22?art.setGate[iy===43?(ix>=52?1:0):iy===29?(stats.reverseShow?0:1):2]:level===19&&(ix===29||ix===38)&&iy<30?art.shop[8]:art.shutter):m==='S'?art.secret:art.doors[key]||signs[iy*map[0].length+ix]||art.directions[placard]||(roof===40&&roofZ[next]!==40?walls[next]:walls[c])):level===14&&seaDepth(ix,iy)?art.ship[7]:level===15?art.fest[14]:level===10?art.plant[5]:level===22?art.tvTiles[3]:level===24?art.studio[7]:level===18?art.brim[0]:level===17?art.grave[0]:level===16?art.rail[4]:art.wood;
   const u=side?wy:wx;
   const wide=solid&&tex===wideTex;
   const facing=(side?dx>0:dy<0)?1:-1;
   const col=Math.floor(facing*u*(wide?64:256))&255;
   const k=Math.max(level===18?200:wide?246:level===22?225:level===21?205:level>=13?153:78,Math.min(256,Math.floor((side?226:255)/(1+.075*d)+flashGain)));
   const skyline=roof===40&&!raised?facade[next]||Infinity:Infinity;
   const street=roof===40&&iy===outside-1;
   const light=radiance[(c>>6)*1024+(c&63)*4+514];
   const wallGain=Math.min(256,k+(light>>2)+6);
   const skirting=solid&&!wide&&'1234'.includes(m);
   const badge=skirting&&tex!==inset&&tex!==venueWall&&reliefs[next]&&!underpass&&col>=24&&col<232;
   const px=badge?Math.floor((col-24)*256/208):0;
   const wallHeight=skyline===Infinity?roof-floor:skyline-floor;
   const panel=wide||solid&&(!skirting||signs[iy*map[0].length+ix]||placard!==undefined);
   // Draw one complete display below a recessed upper band. Keep the
   // exterior skyline and door artwork out of this indoor span.
   const crown=solid&&!panel&&skyline===Infinity&&wallHeight>2.62;
   if(crown){
    const join=clamp(Math.ceil(horizon+(eye-floor-2.45)*focal/d),top,bottom);
    const beam=clamp(Math.ceil(horizon+(eye-floor-2.53)*focal/d),top,join);
    if(beam>top)wallSpan(top,beam,x,d,floor+2.53,256/(wallHeight-2.53),col,art.crown,wallGain,light,false);
    for(let j=beam,i=j*w+x;j<join;j++,i+=w){
     pixels[i]=j===beam?shade(accent,185):j===join-1?0xff392338:0xff160f19;
     screenZ[x*h+j]=d;
    }
    top=join;
   }
   const frequency=256/Math.max(.25,crown?2.45:wallHeight);
   const plaqueY=Math.min(1.12,wallHeight*.52);
   // Most indoor walls have no openings or applied signage.
   if(solid&&skyline===Infinity&&!badge){
    wallSpan(top,bottom,x,d,floor,frequency,col,tex,wallGain,light,skirting);
    depth[x]=d;break;
   }
   // Skip the entire aperture between the lintel and the ledge.
   for(let j=top,i=j*w+x;j<bottom;j++,i+=w){
    if(j===lintel&&j<lip){
     if(lip===bottom)break;
     j=lip;i=j*w+x;
    }
    const height=eye+(horizon-j)*d/focal;
    const v=raised?Math.floor((z-height)*156)&255:solid?clamp(Math.floor(256-(height-floor)*frequency),0,255):
     Math.floor(((j<lintel?roofZ[next]:z)-height)*156)&255;
    if(height>skyline){
     if(az<0)az=Math.floor((Math.atan2(dy,dx)/(2*Math.PI)+1)*1536+drift)%1536;
     pixels[i]=panorama[skyOffsets[j]+az];screenZ[x*h+j]=1e5;continue;
    }
    // Keep the cap and its neon drip edge continuous across doors and walls.
    if(street&&height>skyline-.24){
     const trim=skyline-height;
     pixels[i]=trim<.045?0xff241725:trim<.08?(level===1?0xfff6ec56:0xff863aff):trim<.195?0xff392439:0xff1c1021;
     screenZ[x*h+j]=d;continue;
    }
    const above=height-floor;
    let rgb=litShade(tex[col+(v<<8)],wallGain,light);
    if(badge&&Math.abs(above-plaqueY)<.405&&wallHeight>1.25){
     const py=Math.floor((plaqueY+.405-above)*256/.81);
     rgb=shade(emblem[px+(Math.min(255,py)<<8)],Math.min(256,wallGain+56));
    }else if(skirting&&above<.1){
     rgb=above<.075?shade(rgb,149):shade(rgb,240);
    }else if(!solid&&!raised&&j===lip)rgb=0xff6ae6ff;
    else if(!solid&&!raised&&j<lintel&&height-roofZ[next]<.075)
     rgb=spillLight(shade(rgb,148),196);
    pixels[i]=rgb;screenZ[x*h+j]=d;
   }
   if(solid){depth[x]=d;break}
   top=lintel;bottom=lip;
  }
 }
 ctx.putImageData(frame,0,0);
}
// A wall distance alone cannot describe a window, parapet or stepped ramp.
// Emit every visible interval, merging matching final runs across columns.
function clipSector(left,right,d,foot,head=0){
 ctx.beginPath();
 const first=Math.max(0,Math.floor(head)),last=Math.min(h,Math.ceil(foot)+1);
 const near=d-.002;
 let prevTop=-1,prevBottom=-1,start=left;
 for(let x=left;x<=right;x++){
  let a=first,b=x===right?0:last;
  while(a<b&&screenZ[x*h+a]<near)a++;
  while(b>a&&screenZ[x*h+b-1]<near)b--;
  let j=a+1;
  while(j<b){
   if(screenZ[x*h+j]>=near){j++;continue}
   ctx.rect(x,a,1,j-a);
   do{j++}while(j<b&&screenZ[x*h+j]<near);
   a=j;
  }
  if(a===prevTop&&b===prevBottom)continue;
  if(prevBottom>prevTop)ctx.rect(start,prevTop,x-start,prevBottom-prevTop);
  start=x;prevTop=a;prevBottom=b;
 }
 ctx.clip();
}

function world(){
  const wet=waterCell(player.x,player.y);
  const rise=wet===3?(stats.leak?.22:0):wet?(stats.depth||0)*.16:0;
  focal=w*(.64+.26*zoom);
  horizon=h*.5+player.pitch*focal+rise*Math.sin(clock*5)*h*.11;
  sectorView();
}
// Render-only state stays out of saves and never changes an attack timer.
const motion=new WeakMap();
// Atlas rows are tied to the character, independent of the active venue.
const leadRows=[4,6,7,9,10,11,12,13,14,15,16,19,20,21,22,23,17,18];
function leadRow(a){
 if(level===17||level===18)return (level===17?28:30)+(a.phase>=3?1:0);
 return 12+leadRows.indexOf(level);
}
function performanceFrame(a,m,turn,angles){
 const v=a.origin??level,lead=a===guru,crew=uniform(a),staff=v===24;
 if(!m||a.quit||frozen(a)||(a.hp>0&&a.crash>0)||a.throwTo||a===stats.mia||
    (lead&&level===12&&a.phase===3))return;
 const r=crew?a.special:lead?leadRow(a):staff?36+a.type:v===0&&a.type<3?8+a.type:-1;
 const set=art.motionC[r],wide=crew||staff;
 if(a.hp<=0){
   if(!set||a.dead<.045)return;
   if(a.dead<(a.launch?.44:.23))return set[wide?3:2];
   if(!wide)return set[3];
   return;
 }
 if(a.rush>0)return;
 if(a.wind>0||a.castAt||a.order?.role==='COVER'){
   const left=a.castAt?a.castAt-clock:a.order?.role==='COVER'?a.order.end-clock:a.wind;
   if(left>.085&&set)return set[wide?2:1];
   return;
 }
 if(m.release>0)return;
 if(m.recoil>.055)return set?.[wide?3:2];
 if(a.stun>0||m.recoil>0||a.coverUntil>clock||m.pace<.15)return;
 const pass=m.step%1>=.46;
 if(a.dodgeEnd>clock||a.order?.role==='FLANK'&&Math.abs(m.turn)>.42){
   if(crew)return pass?art.special[a.special][0]:set[1];
   if(level===22&&a.extra)return;
   if(!pass&&set&&!staff)return set[0];
   return art.people[v]?.[a.type]?.[pass?0:1];
 }
 if(crew&&Math.abs(m.turn)>.38)return pass?set[0]:art.special[a.special][1];
 if(staff&&Math.abs(m.turn)>.38)return set[pass?1:0];
 if(turn===1&&pass&&angles?.passing!=null)return art.motionC[40+(angles.passing>>2)][angles.passing%4];
 if(!turn&&lead&&!pass)return set?.[0];
}
// Tiny prop comedy is inside the same sector mask as the actor.
const epitaphs=['HAT WINS','WHEY TOO WET','REFUND DENIED','NO SIGNAL','ONE STAR','MIC DROP','LEFT ON READ','SKILL ISSUE'];
const lastWords=['ALL SHOOK UP','BENCHED','OFF AIR','FIRED','DRAINED','NO REFUNDS','I OBJECT','GATE CLOSED','MAN OVERBOARD','ENCORE','DERAILED','FLAT PACKED','UNMATCHED','EXPIRED','ZERO VOTES','ALPHA VERSION','DECOMPOSED','HELL FROZE OVER'];
function punchline(a,cx,foot,dh,k){
 const t=a.dead-.22;
 if(t<0||t>1.03||dh<39)return;
 const big=a===guru;
 const y=Math.round(foot-dh*(.59+.33*Math.min(t*3,1)));
 for(let j=0;j<3;j++){
  const p=t*8+j*2.094,px=Math.round(cx+Math.cos(p)*dh*.27),py=Math.round(y+Math.sin(p)*dh*.057);
  if(k%3===0||big){
    // Rubber ducks in a tiny holding pattern.
    const s=Math.cos(p)>0?-1:1;
    box(px-3,py,7,3,'#ffd331');box(px+s*2-2,py-3,4,4,'#ffec69');
    box(px+s*2,py-2,1,1,'#19122b');box(px+s*4-1,py-1,3,1,'#fc7025');
  }else{
    const token=souvenirs[k===6?6:k%2?4:7];
    ctx.drawImage(token,px-4,py-3,8,7);
  }
 }
 if(t<(a.launch?.4:.28)||(!big&&a.z>4.6))return;
 const line=(big&&lastWords[leadRows.indexOf(level)])||epitaphs[k];
 const x=Math.round(cx-line.length*3);
 box(x-3,y-19,line.length*6+5,11,'#130c20ed');
 type(line,x,y-17,big?'#ffda48':'#96faff');
}
function animateCast(dt){
 for(const e of enemies){
  if(e.node||e.drone||e.hp<=0)continue;
  let m=motion.get(e);
  if(!m){
   m={x:e.x,y:e.y,hp:e.hp,step:(e.x*7+e.y*3)%2,pace:0,turn:0,
      recoil:0,wind:0,release:0,wet:0,facing:1,dx:0,dy:0,hold:0,windMax:0};
   motion.set(e,m);
  }
  const dx=e.x-m.x,dy=e.y-m.y,dist=Math.hypot(dx,dy);
  m.x=e.x;m.y=e.y;
  if(frozen(e)){m.hp=e.hp;m.wind=m.cast=m.release=m.recoil=m.hold=m.pace=0;continue}
  // Keep a world-space heading through brief pathfinding pauses. A wind-up
  // faces its target. Knockback must never turn the attacker backwards.
  if(e.wind>0||e.castAt)m.release=0;
  if(e.wind>0&&e.wind>m.wind)m.windMax=e.wind;
  m.hold-=dt;
  if(e.wind>0||e.hp<m.hp||e.stun>0)m.hold=0;
  else if(dist>.0005&&dist<.5){
    m.dx=dx/dist;m.dy=dy/dist;m.hold=.32;
  }
  const strafe=dy*cos-dx*sin;
  if(Math.abs(strafe)>.004&&dist<.5)m.facing=Math.sign(strafe);
  const ease=Math.min(1,dt*15);
  m.turn+=(clamp(strafe/Math.max(.01,dt),-1,1)-m.turn)*ease;
  m.pace+=((dist>.0005&&dist<.5?1:0)-m.pace)*ease;
  if(dist<.5)m.step=(m.step+Math.min(dist*3.8,dt*11))%2;
  m.recoil=Math.max(0,m.recoil-dt);
  m.release=Math.max(0,m.release-dt);
  m.wet=Math.max(0,m.wet-dt*.07);
  if(e.hp<m.hp){
   m.release=0;
   if(!m.recoil&&!(e.wind>0||e.rush>0))m.recoil=.19;
   m.wet=Math.min(1,m.wet+.22+.06*(m.hp-e.hp));
  }else if((m.wind>0&&!(e.wind>0)&&(m.wind<=dt+.0001||e.rush>0||level===15&&e.strike!=null)||m.cast&&clock>=m.cast&&!e.castAt)&&!(e.stun>0||e.foam>0||duel))m.release=.16;
  m.wind=e.wind;m.cast=e.castAt;m.hp=e.hp;
 }
}
function actorPose(a,m){
 if(a.quit)return Math.floor(a.dead*10)%2;
 if(a.hp<=0)return 3;
 if(level===6&&a===guru)return a.rush>0?2:a.wind>0?1:0;
 if(a.crash>0)return 3;
 if(a.castAt||m?.release>0||a.rush>0||a.order?.role==="COVER")return 2;
 if(a.wind>0){
   const left=a.wind/(m?.windMax||a.wind);
   return left>.78?0:left>.26?1:2;
 }
 if(m?.recoil>0||a.stun>0)return 1;
 return m?(m.pace>.15?Math.floor(m.step):0):(a.age*5|0)%2;
}
function bearing(a,m){
 if(a.quit&&m)return 3;
 if(!m||m.hold<=0||a.castAt||a.hp<=0||a.wind>0||a.order?.role==='COVER'||m.release>0||m.recoil>0||a.stun>0||a.crash>0)return 0;
 const x=a.x-player.x,y=a.y-player.y,len=Math.hypot(x,y);
 const along=(m.dx*x+m.dy*y)/(len||1);
 if(along<-.64)return 0;
 const sign=x*m.dy-y*m.dx<0?-1:1;
 return sign*(along>.9?3:along>.49?2:1);
}
// Expressions are visual only. An incoming attack always owns the silhouette.
function expression(a,m){
 if(a.quit)return a.dead<.24?2:-1;
 if(a.hp<=0)return a.dead<.15?3:-1;
 if(a.castAt||a.wind>0||a.rush>0||a.crash>0||m?.release>0||frozen(a))return -1;
 if(m?.recoil>0)return 3;
 if(a.laughUntil>clock)return 1;
 if(a.exposed>clock)return 2;
 if(a.confident>clock||challenge?.e===a||duel?.e===a)return 0;
 return -1;
}
// Each persona drops its most prized possession. Tiny pixel props are
// rasterised once, then follow the actor's existing clipped render pass.
const souvenirs=[
 ['...11111...','..1333331..','..1333331..','..1222221..','11111111111','13333333331','11111111111'],
 ['.1.......1.','141.....141','14111111141','14155555141','14111111141','141.....141','.1.......1.'],
 ['1...111...1','11112221111','12225222221','12255522221','.122522221.','..1222221..','...12221...','....111....'],
 ['1111111','1533331','1466661','1466661','1465661','1466661','1466661','1335331','1111111'],
 ['..11111..','.1552221.','152212221','152111221','152212221','122111221','122212221','.1222211.','..11111..'],
 ['..1111..','.154441.','.145441.','.144441.','.133331.','..1661..','..1331..','..1331..','..1111..'],
 ['.111..111.','1777117771','1757717771','1777177771','.17771771.','..177171..','...1711...','....11....'],
 ['1.........1','12.......21','152.....251','1522...2251','.1522.2251.','..122.221..','...11.11...']
].map(rows=>{
 const g=surface(rows[0].length,rows.length);
 rows.forEach((row,y)=>[...row].forEach((c,x)=>{
  if(c!=='.'){g.fillStyle=['','#130c20','#ffb837','#443554','#8a92af','#fff8e3','#41eaff','#ff3576'][c];g.fillRect(x,y,1,1)}
 }));
 return g.canvas;
});
function knockout(a,cx,foot,dh){
 const t=a.dead;
 if(!(t>.09&&t<1.32)||a.node||a.drone)return;
 const k=persona(a),token=souvenirs[k],side=a.side<0?-1:1;
 const q=clamp((t-.09)/.62,0,1),bounce=clamp((t-.71)/.29,0,1);
 const size=clamp(Math.round(dh/58),1,6);
 const x=cx+side*dh*(.31*q+.045*bounce);
 const y=foot-token.height*size*.51-dh*(.68*(1-q)+2.46*q*(1-q)+.43*bounce*(1-bounce));
 ctx.save();ctx.translate(Math.round(x),Math.round(y));ctx.rotate(side*(q*6.283+.42*Math.sin(bounce*Math.PI)));
 ctx.drawImage(token,-token.width*size/2,-token.height*size/2,token.width*size,token.height*size);
 ctx.restore();
 // Three staggered fans of beads at the splashdown, without particle objects.
 punchline(a,cx,foot,dh,k);
 const hit=t-.31;
 if(hit<0||hit>.56)return;
 for(let j=-3;j<=3;j++){
  const f=hit/(.36+.06*Math.abs(j));
  if(f>1)continue;
  const r=Math.max(1,Math.ceil(size*(1-f)*1.6));
  box(Math.round(cx+dh*j*(.044+.115*f)),Math.round(foot-dh*(.07+(1.74-.28*Math.abs(j))*f*(1-f))),r,2*r,j%2?aqua:paper);
 }
}
function sprite(a){
  const d=a.z;
  const scale=focal/d;
  const cx=w/2+((a.y-player.y)*cos-(a.x-player.x)*sin)*scale;
  // Fade pass-through scenery before its billboard crosses the camera.
  const scenery=a.id!==undefined&&!a.pane&&a.crew==null&&a.row==null;
  const soft=scenery&&!solidProp(a);
  // Tall decorative cutouts have much wider art than their footprints.
  // Fade them near the camera without fading shootable cover.
  const decor=scenery&&!soft&&!a.durability&&!a.mark&&!a.station&&!a.task&&a.h>1.1;
  const nearFade=soft?clamp((Math.hypot(a.x-player.x,a.y-player.y)-.27)/.48,0,1):
    decor?clamp((d-.2)/(.34*a.h),.14,1):1;
  if(!nearFade)return;
  const wet=waterCell(a.x,a.y),immersion=level===14?seaDepth(a.x,a.y)*.4:wet===3?(stats.leak?.16:0):wet?(stats.depth||0)*.22:0;
  const foot=horizon+(eye-.64-feet(a)-(a.bob||0))*scale+(a.drone&&a.hp>0?.31+.05*Math.sin(clock*6):.64)*scale;
  const m=a.id===undefined?motion.get(a):null;
  let img,sx=0,sy=0,sw,dh,turn=0,flip=false,mood=-1,cast=false;
  if(a.id!==undefined){
    if(level===24&&a.crew!=null){
      const walking=a.sent&&a.stride>0;
      const away=walking&&a.runX*(a.x-player.x)+a.runY*(a.y-player.y)>0;
      img=walking?(away?art.rescue[4+a.crew]:art.propFrames[a.id]):art.rescue[a.crew];
      sw=img.width;
      dh=scale*(walking?1.3:a.crew===2?.94:1.27);
      if(!$('motion').checked){
        if(walking){
          const lateral=a.runY*cos-a.runX*sin;
          if(Math.abs(lateral)>.56){
            img=art.motionC[4+a.crew][[0,2,1,2][Math.floor(a.stride*2)%4]];
            sw=img.width;flip=lateral<0;
          }else flip=(Math.floor(a.stride)&1)!==0;
        }else if(a.sent&&a.readyAt-clock<.24){
          img=art.motionC[4+a.crew][3];sw=img.width;dh=scale*1.26;
        }
        else dh*=1+.008*Math.sin(clock*2.7+a.crew*1.9);
      }
    }else if(level===15&&a.row!=null&&a.id>=235&&a.id<=238&&!$('motion').checked){
      const beat=festBeat()-a.col*.04;
      const step=(Math.floor(beat*2+.5)+a.row*2+8)&3;
      img=art.motionC[32+a.id-235][step];sw=img.width;dh=scale*a.h;
    }else if(a.pane){
      const l=cx-scale*.51,t=foot-scale*1.4;
      const from=Math.max(0,Math.floor(l)),to=Math.min(w,Math.ceil(cx+scale*.51));
      if(from>=to||t>=h||foot<=0)return;
      ctx.save();clipSector(from,to,d,foot);ctx.beginPath();
      for(let i=Math.max(0,l|0);i<Math.min(w,cx+scale*.51);i++)if(depth[i]>d)ctx.rect(i,t,1,scale*1.4);
      ctx.clip();ctx.translate(l,t);ctx.scale(scale,scale);
      ctx.fillStyle='#69ebff38';ctx.fillRect(0,0,1.02,1.4);
      ctx.strokeStyle='#d3faff';ctx.lineWidth=.018;ctx.strokeRect(.01,.015,1,1.37);
      ctx.fillStyle='#a5f7ff88';ctx.fillRect(0,.65,1.02,.08);
      ctx.beginPath();ctx.moveTo(.14,.55);ctx.lineTo(.43,.14);ctx.moveTo(.29,.52);ctx.lineTo(.46,.28);
      if(a.durability===1)for(let j=0;j<8;j++){ctx.moveTo(.5,.7);ctx.lineTo(.51+.22*Math.cos(j*.8),.72+.23*Math.sin(j*.8));ctx.lineTo(.5+.61*Math.cos(j*.8+.16),.7+.74*Math.sin(j*.8+.16))}
      ctx.stroke();ctx.restore();return;
    }
    if(!img){img=level===4&&a.task==='PASS'?art.propFrames[29]:a.drum?art.drums[(a.gold?3:0)+2-a.durability]:level===10&&a.station?art.valves[Number(!!(cards&a.bit))]:level>=9&&a.skin?art.propFrames[a.id>=66?(level===12?189:161):a.skin]:a.skin?art.propFrames[a.id>=66?(level===7?132:116):a.skin]:level===5&&a.id>=64&&a.id<=66?art.propFrames[a.id===66?100:88]:a.id>=64&&a.id<=67?art.smash[level%4][a.id-64]:art.propFrames[a.id]; sw=img.width; dh=scale*a.h;if(a.id===314||a.id===297)dh*=1+.05*Math.sin(clock*6);if(a.id===24 || a.id>=27&&a.id<=29)dh*=1+.06*Math.sin(clock*4);}
  }else{
    const pose=actorPose(a,m);
    const extra=a.extra&&level===22,uniformed=uniform(a);
    const frames=uniformed?art.special[a.special]:a.drone||a.node||extra?null:art.people[a.origin??level][a===guru&&level===12&&a.phase===3?6:a.type];
    // The specialist atlas uses column 1 as a profile, not a second front stride.
    const profile=uniformed&&m&&m.hold>0&&Math.abs(m.dx*sin-m.dy*cos)>.58;
    const specialPose=a.hp<=0?3:a.castAt||a.coverUntil>clock||a.wind>0||a.rush>0||m?.release>0?2:profile?1:0;
    img=uniformed?frames[specialPose]:extra?art.propFrames[408+a.type]:a.drone?art.propFrames[134]:a.node?art.propFrames[129]:
      frames[a===stats.mia?(clock<a.fury?3:clock<a.throwAt?2:(a.age*6|0)%2):pose];
    cast=!!frames&&a!==stats.mia&&!a.throwTo;
    if(cast)mood=expression(a,m);
    const alt=mood>=0&&art.reactions.get(frames)?.[mood];
    if(alt)img=alt;
    else if(cast&&!uniformed&&a.hp<=0&&!a.quit&&a.dead<.15)img=frames[1];
    sw=img.width;
    const facing=mood>=0||uniformed?0:bearing(a,m),angles=facing&&art.turns.get(frames?frames[0]:img);
    if(angles){
      turn=Math.abs(facing);
      const stride=a.quit?(a.dead*10|0)%2:m.pace>.15&&m.step>=1;
      const cell=turn===1?angles.side+(angles.full&&stride?1:0):
        turn===2&&angles.full?angles.back-1:angles.back;
      flip=(turn===3||turn===2&&!angles.full)?stride:facing<0;
      img=angles.sheet;sx=(cell%4)*96;sy=(cell>>2)*96;sw=96;
    }
    if((cast||extra)&&!$('motion').checked){
      const next=performanceFrame(a,m,turn,angles);
      if(next){
        img=next;sx=sy=turn=0;sw=img.width;
        flip=a.hp>0&&(facing?facing<0:(a.dodgeEnd>clock||Math.abs(m.turn)>.38)&&m.facing<0);
      }
    }
    dh=scale*(level===24?[1.16,1.18,1.42,1.11][a.type]:level===23&&a===guru?2.4:level===20&&a===guru?2.1:level===19&&a===guru?1.93:level===18?[1.45,1.28,1.05,2.65][a.type]:level>=13?[1.12,1.09,1.24,1.48][a.type]:level===12?[1.18,1.12,1.08,1.1,1.15,a.phase===3?1.75:1.32,1.3,1.09][a.type]:level===11?[1.1,1.1,1.18,1.14,1.19,1.6][a.type]:level>=9?[1,1.15,1.1,1.56][a.type]:level===8?[1.22,1.09,1.13,1.09,.52][a.type]:level===7?[1.12,1.2,1.08,1.15,1.06,1.15,1.86][a.type]:[1.06,1.09,1.19,1.07,1.76][a.type]);
  }
  // A canvas can have transparent rows beneath the soles. Keep the
  // original scale for every animation frame and align its visible base.
  let lean=a.extra&&level===22&&a.wind>0?a.side*.11*Math.sin(a.wind*3.9):0;
  if(m&&a.hp>0&&!frozen(a)&&!$('motion').checked){
    const stride=Math.sin(m.step*Math.PI)*m.pace,impact=m.recoil/.19;
    const push=m.release/.16,brace=a.wind>0?1-a.wind/Math.max(a.wind,m.windMax||0):0;
    const weight=a===guru?.45:a.type===2?.7:1;
    lean=weight*(stride*.034+m.turn*.07+(a.side||1)*(.14*impact-.06*brace+.12*push))+
      (a.rush>0?.14*m.facing:0);
    dh*=1+weight*(.012*Math.sin(clock*3+a.x)+.026*Math.abs(stride)-.065*brace+.055*push-.09*impact);
  }
  // Resolve the height before placing the soles, including the defeat frame.
  const reduced=(cast||m)&&$('motion').checked;
  const spinning=!reduced&&a.hp<=0&&(a.launch||a.throwTo);
  const gag=cast&&!a.quit&&a.hp<=0&&a.dead>0&&d<10&&!reduced;
  if(cast&&!reduced){
    const beat=Math.sin(clock*21+a.x),sign=a.side<0?-1:1;
    if(mood===1){lean+=beat*.07;dh*=1+.048*beat}
    else if(mood===2){lean+=beat*.045;dh*=.94}
    else if(mood===0)lean-=.055*sign;
    else if(mood===3)lean+=.105*sign*(a.hp<=0?1:m.recoil/.19);
    else if(a.hp>0&&m&&a.wind>0){
      const load=1-clamp(a.wind/(m.windMax||a.wind),0,1);
      dh*=1-.085*load;lean-=sign*.095*load;
    }else if(a.hp>0&&m?.release>0)lean+=sign*.13*m.release/.16;
    else if(a.hp>0&&m&&m.pace>.15)dh*=1-.029*m.pace*Math.abs(Math.sin(m.step*Math.PI));
    else if(a.hp>0&&m&&!frozen(a))dh*=1+.012*Math.sin(clock*3.7+a.x*4);
  }
  if(a.special!=null&&a.hp>0){
    if(uniform(a))flip=!!m&&m.hold>0&&m.dx*sin-m.dy*cos>.58;
    if(a.castAt)lean+=.055*Math.sin(clock*23);
  }
  if(reduced)lean=0;
  else if(m&&a.hp>0&&!frozen(a)&&!a.wind&&!a.rush){
    if(a.dodgeEnd>clock)lean+=.17*m.facing;
    if(m.recoil>0)lean+=.11*(a.side||1)*Math.sin((.19-m.recoil)*33);
  }
  const fall=gag?clamp((a.dead-.18)/.55,0,1):0;
  const sh=turn?96:img.height;
  const dw=dh*sw/sh,left=cx-dw/2;
  if(fall&&!a.launch&&!a.throwTo)dh*=1-.12*fall*fall;
  const drawY=foot-dh+dh*(turn?turnGap(img,sx,sy):soleGap(img))/sh;
  if(img.sheet){sx+=img.x;sy+=img.y;img=img.sheet}
  if(gag){
    const k=persona(a),q=clamp((a.dead-.15)/.32,0,1);
    lean+=(a.side<0?-1:1)*Math.sin(q*Math.PI)*[.22,-.18,.31,-.25,.16,-.13,.26,-.2][k];
  }
  // The arc of a rotating rectangle extends past both original sides.
  const swing=spinning?Math.max(0,(Math.hypot(dw,dh)-dw)*.5):0;
  const margin=Math.ceil(swing+(Math.abs(lean)+(gag?.52:0))*dh);
  const end=Math.min(w,Math.ceil(left+dw)+margin);
  const x=Math.max(0,Math.floor(left)-margin);
  // Test the actual bounds after sole alignment, recoil and rotation.
  if(x>=end || foot+margin<0 || drawY-margin>h)return;
  if([0,1,5,12,13,14,17,20,24,25,27,28,29,30,32,34,42,44,57].includes(a.id) && depth[clamp(Math.floor(cx),0,w-1)]>d){
    ctx.save();clipSector(Math.max(0,Math.floor(cx-dh)),Math.min(w,Math.ceil(cx+dh)),d,foot);
    ctx.globalCompositeOperation='lighter';
    const glow=art.glows[a.id===0||a.id===44?0:1];
    ctx.drawImage(glow,cx-dh,foot-1.66*dh,2*dh,1.9*dh);
    ctx.drawImage(glow,cx-.8*dh,foot-.13*dh,1.6*dh,.46*dh);
    ctx.restore();
  }
  // One clip and one draw per sprite, even when several pillars divide it.
  {
    ctx.save();
    ctx.globalAlpha*=nearFade;
    const base=a.hp>0&&!a.drone?foot-immersion*scale:foot;
    clipSector(x,end,d,base,Math.min(drawY-margin,foot-dh*(a.launch||a.throwTo?2:1.25)-30));
    ctx.fillStyle='#0c04179c';ctx.beginPath();
    ctx.ellipse(cx,foot-Math.min(1,dh*.012),dw*.39,dh*.055,0,0,Math.PI*2);ctx.fill();

    if(level===15&&a.row!==undefined&&d<2)ctx.globalAlpha=clamp((d-.75)*.8,.18,1);
    if(clock<a.shield)ctx.globalAlpha=.63;
    if(a.echo)ctx.globalAlpha=.47+.23*Math.sin(clock*17);
    if(a.rolling){
      ctx.translate(cx,foot-dh*.5);
      ctx.rotate(a.cart||a.trolley||a.raft||a.barCart||a.lostBag ? .09*Math.sin(clock*34) : clock*18);
      ctx.translate(-cx,-foot+dh*.5);
    }
    if(level===6&&a===guru&&a.rush>0){
      ctx.translate(cx,foot-dh/2);ctx.rotate(.22*Math.sin(clock*36));ctx.scale(.68+.32*Math.cos(clock*18),1);ctx.translate(-cx,-foot+dh/2);
    }
    if(a===guru&&level===12&&a.phase===3&&a.wind>0&&Math.floor(clock*8)%2){
      box(cx+dw*.3,foot-dh*.32,dh*.12,dh*.08,'#ffbc19');
    }
    if(spinning&&a.throwTo){
      ctx.translate(cx,foot-dh*.5);ctx.rotate(a.side*Math.PI*2*a.dead/.52);ctx.translate(-cx,-foot+dh*.5);
    }
    if(spinning&&a.launch&&!a.throwTo){
      const t=Math.min(1,a.dead/.62);
      ctx.translate(cx,foot-dh*.5-1.9*dh*t*(1-t));ctx.rotate((a.side||1)*t*Math.PI*2);ctx.translate(-cx,-foot+dh*.5);
    }
    if(a.dead>0)ctx.globalAlpha=Math.max(0,1-Math.max(0,a.dead-(a===guru?.99:.72))*(a===guru?2:1.5));
    if(a.fall){
      const t=clamp(1-(a.fall-clock)/.48,0,1);
      ctx.translate(cx,foot);ctx.rotate(a.sign*1.37*t*t);ctx.translate(-cx,-foot);
    }
    if(m||lean||flip||gag){
      ctx.save();ctx.translate(cx,foot);ctx.rotate(lean);
      if(flip)ctx.scale(-1,1);
      if(gag&&a.dead>=.15){
        const bounce=Math.sin(clamp((a.dead-.15)/.55,0,1)*Math.PI*2)*Math.exp(-(a.dead-.15)*3);
        ctx.scale(1+.23*bounce,1-.24*bounce);
      }
      ctx.drawImage(img,sx,sy,sw,sh,-dw/2,drawY-foot,dw,dh);
      ctx.restore();
    }else ctx.drawImage(img,sx,sy,sw,sh,left,drawY,dw,dh);
    if(gag)knockout(a,cx,foot,dh);
    if(a.drum&&a.durability===1&&d<9){
      for(let i=0;i<6;i++){
       const f=(clock*2.6+i/6)%1;
       box(cx+dh*(i%2?1:-1)*(.25+f*.24),foot-dh*(.46+.17*f-.63*f*f),2,3,a.gold?'#ffde85':aqua);
      }
    }
    if(cast&&mood>=0&&d<7&&!reduced&&a.hp>0){
      const hand=mood===1?-1:1;
      const bx=Math.round(cx+hand*.26*dh),by=Math.round(foot-.86*dh);
      const r=clamp(Math.round(dh/68),1,4);
      if(mood===2||mood===3){
        for(let j=0;j<3;j++){
          const f=(clock*2.8+j*.33)%1;
          box(bx+j*r*3,by+Math.floor(dh*f*.21),r,r*2,j===1?paper:aqua);
        }
      }else if(mood===0&&Math.sin(clock*7)>.32){
        box(bx-2*r,by,5*r,r,paper);box(bx,by-2*r,r,5*r,paper);
      }
    }
    if(d<10&&(a.hp>0||a.quit&&a.dead<1)){
     const label=a.castAt?calls[a.special]:a.coverUntil>clock?'BLOCK':a.quit?'OWNED':a.order?.role==='COVER'?'INCOMING':a.order?.role==='PRESS'?'PRESS':a.order?'FLANK':a.laughUntil>clock?'HA HA!':a.bait?'RUSH!':a.exposed>clock?'BURNED':a.dodgeEnd>clock?'DODGE':a.confident>clock?'SMUG':a.regular?.past&&d<6?regulars[persona(a)][0].toUpperCase():'';
     if(label&&depth[clamp(Math.floor(cx),0,w-1)]>=d-.1){
      const x=Math.round(cx-label.length*3),y=Math.max(4,Math.round(foot-dh-14));
      box(x-2,y-2,label.length*6+4,12,ink);type(label,x,y,a.bait||a.confident>clock?orange:pink);
     }
    }
    if(m?.recoil>0&&a.hp>0&&d<9&&!frozen(a)){
      const t=1-m.recoil/.19;
      for(let j=-1;j<=1;j++){
        const x=cx+dh*j*(.08+t*.2),y=foot-dh*(.63+.2*Math.sin(t*3)+.06*j);
        box(Math.round(x),Math.round(y),2,2+3*(1-t),j?aqua:paper);
      }
    }
    if(m&&m.wet>0&&a.hp>0&&d<9&&!frozen(a)){
      // Falling highlights on the jacket, with a fixed four-drop budget.
      const r=Math.max(1,Math.round(dh*.013));
      for(let i=0;i<4*m.wet;i++){
        const t=(clock*1.65+i*.37+a.x)%1;
        box(Math.round(cx+dw*((i%2?1:-1)*(.09+.025*i))),Math.round(foot-dh*(.68-.58*t)),r,r*2,i%2?aqua:'#d6ffff');
      }
    }
    if(level===7&&a.type===1&&a.hp>0&&(a.pillow??5)>0){
      box(cx-12,foot-dh-6,24,4,ink);box(cx-11,foot-dh-5,22*(a.pillow??5)/5,2,'#ff6dc0');
    }
    if(a.node&&a.hp>0){
      const bx=Math.round(cx)-13,by=Math.round(foot-dh)-15;
      box(bx-2,by,30,14,ink);type('NODE',bx,by+1,paper);box(bx,by+10,26*a.hp/9,3,'#ff3455');
    }
    if(frozen(a)){
      ctx.globalAlpha=.75;ctx.drawImage(art.props[148],left,foot-dh,dw,dh);ctx.globalAlpha=1;
      box(cx-12,foot-dh-6,24*(a.ice-clock)/5,3,aqua);
    }
    if(a.hp>0&&!frozen(a)&&level===8){
      const tag=clock<a.ward?'COVERED':clock<a.guardUntil?'GUARD':a.type===1&&a.wind>0&&!a.called?'LIVE':a.drone?'AD':'';
      if(tag)type(tag,Math.round(cx-tag.length*3),Math.round(foot-dh-12),'#ff94e3');
    }
    if((level===23&&!a.castAt&&a.hp>0&&d<8)||(level===20&&a.bark>clock&&a.hp>0)||((level>=15||level===8&&!a.aircast)&&d<9&&a.mark)||
       (level===14&&d<9&&(a.ship||a.wind>0&&a.type===1))||
       (level===13&&d<10&&(a.terminal||a.luggage===1||a.wind>0&&a.type===1))){
      const tag=level===23&&a.hp>0?(a===guru?'APEX':badges[a.origin]):level===22?tvLabel(a):level===20&&a.bark>clock?profiles[a.type]:level===20&&a.profile!==undefined?profiles[a.profile]:(level>=15||level===8)?a.mark:level===14?(a.ship||"BACK UP"):a.terminal||(a.luggage?'PINK CASE':'LOOK AWAY');
      const px=Math.round(cx-tag.length*3),py=Math.max(4,Math.round(foot-dh)-13);
      box(px-2,py-2,tag.length*6+4,12,ink);type(tag,px,py,a.luggage?'#ff67ac':'#ffe566');
      if(level===20&&a.integrity){
        box(cx-21,py+9,42,5,ink);box(cx-20,py+10,a.integrity*4,3,aqua);
      }
    }
    if(level===9&&d<8&&(a.lift||a.memo||a.durability&&(a.shred||a.security||a.printer)||a.team&&a.hp>0)){
      const tag=a.memo?'E '+a.memo:a.printer?'JAM':a.lift?'LIFT':a.shred?'SHRED':a.security?'ALARM':'TEAM';
      const x=Math.round(cx)-tag.length*3,y=Math.max(8,Math.round(foot-dh)-12);
      box(x-2,y-2,tag.length*6+4,12,ink);type(tag,x,y,a.lift?aqua:'#ff8f74');
      if(a.security&&a.scan>0)box(x,y+8,30*a.scan/1.6,2,'#ff214a');
    }
    if(d<10&&(a.task||a.station||(a.cart||a.boiler||a.raft||a.trolley||a.feedback||a.barCart||a.lostBag)&&a.durability||a.crew&&a.hp>0)){
      const active=a.station&&(a.bit===8?stats.power:cards&a.bit);
      const tag=a.feedback?'BLAST ON BEAT':a.barCart?'BAR / FIRE':a.lostBag?'CART / FIRE':a.trolley?'CAKE / FIRE':a.raft?'RAFT / FIRE':a.boiler?'STEAM':a.cart?'SPRAY':level===7&&a.task==='RIDE'?'E RIDE':level===3&&cards&&a.station&&a.bit!==4&&!active?'CLOSED':a.task?(a.charge?'LINK '+Math.floor(a.charge/1.5*100):a.task):a.crew?'CREW':active?'ON':(d<1.6?'E / ':'')+a.station;
      const px=Math.round(cx-tag.length*3),py=Math.max(4,Math.round(foot-dh)-13);
      box(px-3,py-2,tag.length*6+6,12,ink);type(tag,px,py,active?aqua:'#ffdf56');
    }
    if(level===12&&d<9&&(a===stats.mia||a.id===185||a.dj&&a.durability&&guru.locked)){
      const tag=a===stats.mia?(a.fury>clock?'MIA !!!':'MIA'):a.id===185?'C / POP':'SMASH';
      box(cx-23,foot-dh-14,46,12,ink);type(tag,cx-tag.length*3,foot-dh-12,a===stats.mia?'#ff74b5':'#ffdf72');
    }
    if(level===11&&d<9&&(a.slide||a.id===167||a.shock&&a.durability||a.type===2&&a.hp>0&&(a.ring??4)>0)){
      const tag=a.slide?'E SLIDE':a.shock?'VOLT':a.id===167?'B DUCK':'ARMOUR';
      box(cx-24,foot-dh-14,48,12,ink);type(tag,cx-tag.length*3,foot-dh-12,aqua);
    }
    if((a.radioRig&&a.durability||a.desk&&!stats.remixed)&&d<12){
      const label=a.radioRig?'LIVE / SHOOT':stats.onAir?'MIA ON AIR':'DJ / E';
      box(cx-40,foot-dh-15,80,12,ink);type(label,cx-label.length*3,foot-dh-13,'#ffdf72');
    }
    if(a.id===166||level>=10&&a.id>=27&&a.id<=29){
      const tag=a.id===166?'0 / BFG':passNames[a.id-27];
      box(cx-24,foot-dh-15,48,12,ink);type(tag,cx-3*tag.length,foot-dh-13,aqua);
    }
    if((a.relay||a.aircast)&&a.durability){
      box(cx-16,foot-dh-14,34,13,ink);type('LIVE',cx-12,foot-dh-12,'#ff79ad');box(cx-14,foot-dh-4,a.durability*(a.aircast?.78:3.5),2,aqua);
    }
    if(clock<a.shield)ctx.drawImage(art.props[129],left,foot-dh,dw,dh);
    if((a===guru&&(activeTower||guru.locked))||a===activeTower){
      ctx.strokeStyle=a===guru?'#5af8ff':'#ffdd5f';ctx.lineWidth=2;
      ctx.beginPath();ctx.ellipse(cx,foot-dh*.5,dw*(.49+.035*Math.sin(clock*10)),dh*.52,0,0,7);ctx.stroke();
      if(a===activeTower)type('SPRAY',Math.round(cx)-15,Math.round(foot-dh)-11,orange);
    }
    if(a.id===328||a.id===24 || a.id===36 || a.id===37||a.id===56||a.id===84||a.id===101||a.id===109||a.id===130||a.id===149){
      const tag=a.id===328?'HOSE':a.id===24?passNames[a.key]:a.id===36?'PUMP':a.id===56?'BAZOOKA':a.id===149?'ICE':a.id===130?'HOLY':a.id===109?'HYDRO':a.id===101?'SOAKER':a.id===84?'WASHER':'FOAM';
      const color=a.id===24?passColors[a.key]:'#caff47';
      box(Math.round(cx)-16,Math.round(foot-dh)-13,32,11,ink);
      type(tag,Math.round(cx)-tag.length*3,Math.round(foot-dh)-11,color);
    }
    if(a.hyped>clock&&a.hp>0)type('HYPE',cx-12,foot-dh-10,'#ff67da');
    if(a.foam>0&&a.hp>0){
      for(let i=0;i<13;i++){
        ctx.beginPath();ctx.arc(cx+Math.sin(i*5)*dw*.28,foot-dh*(.24+.14*Math.sin(i+clock*3)),dh*(.06+.025*Math.cos(i)),0,Math.PI*2);
        ctx.fillStyle='#bbffe9df';ctx.fill();ctx.strokeStyle=paper;ctx.stroke();
      }
    }
    if(a.crash>0&&a.hp>0){
      for(let j=0;j<3;j++){
        const t=clock*8+j*2.094;
        type('+',Math.round(cx+Math.cos(t)*dw*.23),Math.round(foot-dh+Math.sin(t)*5),orange,2);
      }
    }
    if(level===24&&a.wind>0&&a.hp>0&&d<11){
      const label=['LOOK AWAY','SPRAY','RUSH','ALERT'][a.type];
      const x=Math.round(cx-label.length*3),y=Math.max(4,Math.round(foot-dh)-14);
      box(x-2,y-2,label.length*6+4,12,ink);type(label,x,y,a.type===2?orange:aqua);
    }
    if(a.wind>0 && a.hp>0){
      if(a.type===2&&level>=2){
        const bar=Math.min(68,dw);
        box(cx-bar/2,foot-dh+20,bar,4,ink);
        box(cx-bar/2,foot-dh+20,bar*clamp(1-a.wind/(m?.windMax||.83),0,1),4,'#ff4422');
      }
      ctx.fillStyle='#ff5531';ctx.fillRect(cx-3,foot-dh,6,11);ctx.fillRect(cx-3,foot-dh+14,6,4);
    }
    ctx.restore();
  }
}
const objects=[];
// Each glyph is five columns wide. HUD coordinates stay on the scene's pixel grid.
const alphabet={
  0:[14,17,19,21,25,17,14],1:[4,12,4,4,4,4,14],2:[14,17,1,6,8,16,31],
  3:[30,1,1,14,1,1,30],4:[2,6,10,18,31,2,2],5:[31,16,16,30,1,1,30],
  6:[14,16,16,30,17,17,14],7:[31,1,2,4,8,8,8],8:[14,17,17,14,17,17,14],
  9:[14,17,17,15,1,1,14],'/':[1,1,2,4,8,16,16],
  A:[14,17,17,31,17,17,17],B:[30,17,17,30,17,17,30],C:[15,16,16,16,16,16,15],
  D:[30,17,17,17,17,17,30],E:[31,16,16,30,16,16,31],F:[31,16,16,30,16,16,16],
  G:[15,16,16,23,17,17,14],H:[17,17,17,31,17,17,17],I:[14,4,4,4,4,4,14],
  K:[17,18,20,24,20,18,17],L:[16,16,16,16,16,16,31],M:[17,27,21,21,17,17,17],
  N:[17,25,25,21,19,19,17],O:[14,17,17,17,17,17,14],P:[30,17,17,30,16,16,16],
  Q:[14,17,17,17,21,18,13],R:[30,17,17,30,20,18,17],S:[15,16,16,14,1,1,30],T:[31,4,4,4,4,4,4],
  U:[17,17,17,17,17,17,14],V:[17,17,17,17,17,10,4],W:[17,17,17,21,21,21,10],
  Z:[31,1,2,4,8,16,31],J:[7,2,2,2,2,18,12],X:[17,17,10,4,10,17,17],Y:[17,17,10,4,4,4,4],
  ':':[0,4,4,0,4,4,0],'-':[0,0,0,31,0,0,0],
  '+':[0,4,4,31,4,4,0],'~':[4,4,14,14,31,31,14]
};
const ink='#100f22',paper='#fff4d2',orange='#ff963c',aqua='#60f5ff';
function box(x,y,b,l,color){
  ctx.fillStyle=color;ctx.fillRect(x,y,b,l);
}
// Cache only short, opaque, pixel-aligned HUD labels. Keep the vector
// path for moving text, fades and scaled displays. Cap storage at 96 labels.
const hudLabels=new Map();
function type(str,x,y,color,size=1){
  str=String(str);
  if(str.length>=2&&str.length<=32&&size===1&&Number.isInteger(x)&&Number.isInteger(y)
      &&ctx.globalAlpha===1&&/^#[0-9a-f]{6}$/i.test(color)){
    const key=color+str;
    let image=hudLabels.get(key);
    if(!image){
      if(hudLabels.size>=96){
        const oldest=hudLabels.keys().next().value;
        hudLabels.get(oldest).width=0;hudLabels.delete(oldest);
      }
      const g=surface(str.length*6,7);
      g.fillStyle=color;
      for(let k=0;k<str.length;k++){
        const rows=alphabet[str[k]];
        if(rows)for(let j=0;j<7;j++)for(let i=0;i<5;i++)
          if(rows[j]&(16>>i))g.fillRect(k*6+i,j,1,1);
      }
      image=g.canvas;hudLabels.set(key,image);
    }
    ctx.drawImage(image,x,y);return;
  }
  for(const ch of String(str)){
    const rows=alphabet[ch];
    if(rows)for(let j=0;j<7;j++)for(let i=0;i<5;i++)
      if(rows[j] & (16>>i))box(x+i*size,y+j*size,size,size,color);
    x+=6*size;
  }
}
function panel(x,y,width,height,color){
  box(x+2,y-1,width-4,height+3,ink);
  box(x-1,y+2,width+2,height-4,ink);
  box(x+2,y,width-4,height,'#323045');
  box(x,y+2,width,height-4,'#262137');
  box(x+2,y+2,width-4,height-4,ink);
  box(x+3,y,width-6,1,color);
  box(x+1,y+2,1,2,color);
  box(x+width-2,y+2,1,2,color);
}
function meter(x,water){
  const y=h-41, value=water?(rage?spec().size:player.ammo):player.hp;
  const color=water?(!rage&&!refill&&value<=spec().size*.2?pink:aqua):player.hp<=30?'#ff4156':orange;
  panel(x,y,86,32,color);
  // A changing label and empty segments duplicate the warning colour.
  if(water&&!rage&&!refill&&value<=spec().size*.2||!water&&value<=30){
    type('!',x+6,y+5,color,2);
    box(x+3,y+20,80,1,color);
  }else type(water?'~':'+',x+6,y+5,color,2);
  type(String(value),x+22,y+5,paper,2);
  const unit=water?(rage?'MAX':refill?'FILL':'/'+spec().size):'HP';
  type(unit,x+80-unit.length*6,y+10,color);
  const fraction=water?(refill?1-refill/fillTime:value/spec().size):value/100;
  for(let i=0;i<12;i++){
    const on=i<Math.ceil(fraction*12);
    box(x+7+i*6,y+22,5,6,on?color:'#393248');
    if(on)box(x+7+i*6,y+22,5,1,paper);
  }
}
function officeMap(){
 const f=floorAt(player),u=f%2*31,v=(f>>1)*30;
 const size=Math.floor(Math.min((h-44)/30,(w-40)/31)),ox=Math.round(w/2-15.5*size),oy=Math.round(h/2-15*size);
 const X=a=>Math.floor(ox+(a.x-u)*size),Y=a=>Math.floor(oy+(a.y-v)*size);
 panel(ox-7,oy-18,31*size+14,30*size+36,aqua);
 type(stops[f],ox,oy-13,paper);
 for(let j=0;j<30;j++)for(let i=0;i<31;i++)if(map[v+j][u+i]==='.')
  box(ox+i*size,oy+j*size,size,size,baseZ[(v+j)*64+u+i]>.05?'#337481':'#343454');
 for(const a of props){
  if(a.used||floorAt(a)!==f)continue;
  const x=X(a),y=Y(a);
  if(a.memo)type(a.memo,x-a.memo.length*3,y-3,'#ffe463');
  else if(a.security&&a.durability)type('CAM',x-8,y-3,f?'#fb889e':'#ffe463');
  else if(a.lift)type('LIFT',x-12,y-3,aqua);
  else if(a.shred&&a.durability)type('X',x-2,y-3,'#ff557e');
  else if(a.id>=27&&a.id<=29){box(x-4,y-4,9,9,paper);box(x-3,y-3,7,7,passColors[a.id-27])}
  else if(a.id===25)type('EXIT',x-12,y-4,'#ff557e');
  else if(a.pane)box(x-2,y-2,5,5,'#6db9cb');
  else if(a.id===17||a.r<.1&&a.id!==67)box(x-2,y-2,4,4,'#b7ff72');
 }
 for(const e of enemies)if(e.hp>0&&floorAt(e)===f)box(X(e)-2,Y(e)-2,5,5,orange);
 box(X(player)-3,Y(player)-3,7,7,aqua);
 for(let j=4;j<=9;j++)box(X(player)+j*cos,Y(player)+j*sin,2,2,paper);
 type(f===2?'X SHREDDER / GREEN GEAR':'E UP / X DOWN / GREEN GEAR',ox,oy+30*size+5,paper);
}
function floorPlan(){
  if(level===9)return officeMap();
  const size=Math.min(8,Math.floor((h-40)/map.length),Math.floor((w-40)/map[0].length));
  if(size<2)return;
  const x=Math.round((w-map[0].length*size)/2),y=Math.round((h-map.length*size)/2);
  panel(x-6,y-18,map[0].length*size+12,map.length*size+36,aqua);
  type(levelNames[level],x,y-13,paper);
  for(let j=0;j<map.length;j++)for(let i=0;i<map[j].length;i++){
    if(map[j][i]!=='.'){
      const key='BRG'.indexOf(map[j][i]);
      if(key>=0)box(x+i*size,y+j*size,size,size,passColors[key]);
      continue;
    }
    const floor=sectors&&baseZ[j*64+i]>.05?(slopeZ[j*64+i]?'#19aeb1':baseZ[j*64+i]>.65?'#585cb3':'#337481'):j>=outside?'#293967':j>=10?'#5e3032':i<7?'#144248':i>=14?'#48295b':'#312d45';
    box(x+i*size,y+j*size,size,size,map[j][i]==='.'?floor:'#827990');
  }
  for(const a of props)if(!a.used){
    if(level>=4&&level<=7&&a.task&&a.bit!==cards+1)continue;
    const goal=level===4&&a.station&&cards===1?'RIDE':a.aircast?(a.durability?'DRONE':'TAPE'):level===8&&a.mark==='ERASE'?'ERASE':a.task||(a.relay&&a.durability?'DISH':a.tank&&a.durability&&!stats.leak?'!':a.slide&&!a.bonus&&((a.y>35&&!(cards&1))||(a.x<15&&!(cards&2)))?'RIDE':'');
    if(goal){
      const px=x+Math.floor(a.x*size)-goal.length*3,py=y+Math.floor(a.y*size)-4;
      box(px-1,py-1,goal.length*6+2,10,ink);type(goal,px,py,'#ffe463');continue;
    }
    if(a.dj&&a.durability&&guru.locked){type('DJ',x+Math.floor(a.x*size)-5,y+Math.floor(a.y*size)-4,'#ffe745');continue}
    if(a.slide){type('S',x+Math.floor(a.x*size)-2,y+Math.floor(a.y*size)-3,aqua);continue}
    if(a.id===328||a.id===185||a.id===167||a.id===166||a.id===36||a.id===37||a.id===56||a.id===84||a.id===101||a.id===109||a.id===130||a.id===149){
      box(x+Math.floor(a.x*size)-3,y+Math.floor(a.y*size)-3,6,6,'#caff47');continue;
    }
    if(a.id===24||a.id>=27&&a.id<=29){
      const px=x+Math.floor(a.x*size),py=y+Math.floor(a.y*size);
      box(px-4,py-4,9,9,paper);box(px-3,py-3,7,7,passColors[a.key??(a.id-27)]);continue;
    }
    const r=[17,24,25].includes(a.id)?3:1;
    box(x+Math.floor(a.x*size)-r,y+Math.floor(a.y*size)-r,r*2,r*2,a.id===24?'#ffe155':a.id===25?'#ff4382':a.id===17?'#6cff85':ink);
  }
  for(const e of enemies)if(e.hp>0)box(x+Math.floor(e.x*size)-2,y+Math.floor(e.y*size)-2,5,5,orange);
  if(jobs[level]){
    const targets=cards===7?props.filter(a=>a.id===25):level===0?[...enemies.filter(a=>a.crew&&a.hp>0),...props.filter(a=>a.station)]:
      props.filter(a=>a.station&&(level===2?(stats.power?a.bit===1<<stats.sequence[stats.beat]:a.bit===8):
        level===3?(cards?a.bit===4:a.bit!==4):level===1?a.bit===(!cards?1:stats.basket?2:4):a.bit===4?cards===3:!(cards&a.bit)));
    for(const a of targets){
      const label=a.station||(a.crew?'!':'EXIT'),px=x+Math.round(a.x*size)-label.length*3,py=y+Math.round(a.y*size)-4;
      box(px-2,py-2,label.length*6+4,12,ink);type(label,px,py,'#ffdf56');
    }
  }
  if(level===22&&stats.gate&&tvZone(player.y)!==stats.round){
    const [i,j]=stats.round===3&&tvZone(player.y)===1?stats.returnGate:stats.gate;type('GATE',x+(i+2)*size-12,y+j*size,aqua);
  }
  if(level===21&&stats.rescue){
    type('STAIRS',x+18*size-18,y+41*size,aqua);type('HOME',x+30*size-12,y+56*size,pink);
  }
  if(level===18&&!stats.bridge&&stats.notes<2)type('STYX',x+27*size-12,y+34*size-4,aqua);
  if(level===23){
    if(stats.run<2)feedCells(feeds[stats.line],(i,j)=>box(x+i*size,y+j*size,2,2,aqua));
    if(guru.hp)type('APEX',x+guru.x*size-11,y+guru.y*size-4,pink);
  }
  if(level>=16)for(const a of props)if(!a.used&&a.mark&&!['LILITH','RAVEN','ASH','EDGAR'].includes(a.mark)){
    if(level===19&&(a.mark==='DOCK'&&!stats.bay||a.mark==='LUNCH'&&!secrets[0].open))continue;
    if(level===20&&a.mark==='BLOCK'&&!secrets[0].open)continue;
    const match=level===20&&a.profile!==undefined;
    const name=level===22?tvLabel(a):match?profiles[a.profile]:a.mark;
    const shift=level===22&&a.poll!==undefined?(a.side?15:-15):0;
    const l=x+a.x*size-name.length*3+shift,t=y+a.y*size-4;
    box(l-2,t-1,name.length*6+4,11,ink);
    type(name,l,t,match&&stats.pick?.profile===a.profile?aqua:'#ffe463');
  }
  if(level===15)festMap(x,y,size);
  if(level===14)shipMap(x,y,size);
  if(level===13)airportMap(x,y,size);
  if(level===12){
    const [tx,ty,label]=!stats.cutFeed?[4,16,'LIVE']:!stats.remixed?[24,19,'DJ']:!arena?[40,12,'STAGE']:[24,2,'EXIT'];
    const left=x+tx*size-label.length*3,top=y+ty*size;
    box(left-2,top-2,label.length*6+4,12,ink);type(label,left,top,'#ffe463');
  }
  const px=x+Math.round(player.x*size),py=y+Math.round(player.y*size);
  box(px-2,py-2,5,5,aqua);
  for(let i=3;i<=8;i++)box(px+Math.round(i*cos),py+Math.round(i*sin),2,2,aqua);
  type('ROXY',x,h-y+5,aqua);type('GUYS',x+36,h-y+5,orange);type('HP',x+72,h-y+5,'#6cff85');
  if(size*map[0].length>=185)type('GUN',x+164,h-y+5,'#caff47');
  type('GOAL',x+94,h-y+5,'#ffe463');
}
let faceFrame=-1,faceTick=0,wasTalking=false,smirkUntil=0;
function portrait(){
  const dialog=$('caption'),speaking=dialog.textContent!=='',reply=speaking&&dialog.className==='roxy';
  const talk=window.sfx.mouth();
  if(wasTalking&&!reply)smirkUntil=clock+.85;
  wasTalking=reply;
  let frame=0;
  if((rage||patience>=80)&&!reply)frame=8;
  else if(patience>=55&&!speaking)frame=5;
  else if(hurt>.08)frame=7;
  else if(reply)frame=talk;
  else if(grin>0)frame=6;
  else if(speaking)frame=(clock%1.85)<.67?5:4;
  else if(clock<smirkUntil)frame=4;
  else if(clock%3.81<.115)frame=3;
  else if(player.hp<32)frame=8;
  else if(hit>0)frame=6;
  if(frame!==faceFrame && (clock>=faceTick || frame===7)){
    faceFrame=frame;faceTick=clock+.075;
    $('face').style.backgroundPosition=((frame%3)*50)+'% '+(Math.floor(frame/3)*50)+'%';
    $('face').dataset.pose=frame;
  }
}
let soundUntil=0,priorityUntil=0;
window.combatCaption=(cue,side)=>{
 if(!playing||duel||clock<priorityUntil&&cue!=='WIND-UP')return;
 if(cue==='WIND-UP')priorityUntil=clock+1;
 soundUntil=clock+(cue==='WIND-UP'?1:.8);
 $('soundCue').textContent=side+'  /  '+cue;
};
function overlay(){
 if((duel||clock>soundUntil)&&$('soundCue').textContent)$('soundCue').textContent='';
  portrait();patienceMeter();
  const mia=$('caption').className==='mia'&&$('caption').textContent!=='';
  $('phone').hidden=!mia||level===12&&clock<stats.mia.fury;$('roxy').hidden=mia;

  if(mia)$('phone').style.backgroundPosition=window.sfx.mouth()?'0% 100%':'100% 0%';
  $('snap').hidden=!rage||keys.has('tab');
  $('snap').classList.toggle('bang',rage>7.75);
  $('roxy').classList.toggle('furious',rage>0);
  meter(9,false);meter(w-95,true);
  if(!$('cleanHud').checked&&!keys.has('tab')){
   type('TAB / MAP',15,42,aqua);
   if(runMode==='story'&&w>305&&!duel){
    const x=(w>>1)-45;
    box(x-4,h-15,97,13,ink);
    type('G',x,h-12,aqua);type('BURN',x+12,h-12,paper);
    type('J',x+54,h-12,pink);type('BOOK',x+66,h-12,paper);
   }
  }
  panel(9,8,88,17,orange);
  if(level===24){
    type('SAFE '+stats.safe+'/4',14,13,aqua);
    if(stats.exposure||clock<stats.alarm){
     panel(10,69,94,18,pink);
     type(clock<stats.alarm?'ALARM':'CAMERA',14,72,paper);
     box(14,81,85*(clock<stats.alarm?(stats.alarm-clock)/6:stats.exposure/1.6),3,pink);
    }
  }else if(level===23){
    const r=broadcastRig();
    type(stats.upload?(stats.inRange?'LIVE ':'RETURN ')+Math.ceil(stats.upload)+'S':stats.run===3?(stats.reinforcements===3?'GET OUT':'LIFT '+Math.ceil(stats.escape)+'S'):stats.run===2?'ON AIR':(stats.line?'EAST ':'WEST ')+Math.floor(stats.travel)+'M',14,13,pink);
    if(stats.run===1){
      const dx=r.x-player.x,dy=r.y-player.y,dist=Math.hypot(dx,dy);
      const bearing=(Math.round((Math.atan2(dy,dx)-player.dir)*4/Math.PI)%8+8)%8;
      const label=stats.jam?'JAMMED':stats.noise>0?'JAMMING':stats.boost>0?'BOOST':'LIVE';
      panel(10,72,113,27,aqua);
      type(label+' '+Math.ceil(dist)+'M '+['AHEAD','FR','RIGHT','BR','BACK','BL','LEFT','FL'][bearing],14,76,stats.noise||stats.jam?pink:paper);
      box(14,88,104,4,ink);
      box(14,88,104*(stats.jam?1:stats.noise>0?stats.noise/2.6:clamp(stats.boost/3,0,1)),4,stats.jam||stats.noise?pink:aqua);
    }
    if(stats.target){
      const safe=Math.hypot(player.x-stats.target.x,player.y-stats.target.y)>=1.65;
      const l=(w>>1)-44,c=safe?aqua:pink;
      panel(l,h-62,88,23,c);type(safe?'CLEAR':'MOVE',l+27,h-57,c);
      box(l+5,h-46,78*stats.delay/1.4,3,c);
    }
  }else if(level===22)tvHUD();else if(level===21){
    if(arena&&guru.wind>0){
      const risk=Math.hypot(player.x-guru.tx,player.y-guru.ty)<1.3;
      panel(w/2-53,34,106,16,risk?pink:aqua);
      type(risk?'MOVE / RED FLAG':'CLEAR',w/2-46,38,risk?pink:aqua);
    }
    type(stats.rescue?'BISCUIT':'EX '+stats.order.length+'/3',14,13,'#ff79b9');
    const k=exZone(player.x,player.y),e=enemies[k];
    if(k>=0&&k<3&&e.hp){
      panel(w/2-67,h-32,134,22,orange);
      const tag=k===0?'AMP '+stats.broken+'/2':clock<e.open?'FIRE '+Math.ceil(e.open-clock):k===1?'WASH':'FAKES';
      type(exNames[k]+' / '+tag,w/2-60,h-28,paper);
      box(w/2-60,h-17,120,4,ink);box(w/2-60,h-17,120*e.hp/exLife[k],4,pink);
    }
  }else   if(level===20){
    const pair=!stats.factory,bits=stats.disabled;
    type(stats.backdoor?'DELETE':bits===7?'CUPID':pair?'PAIR ONE':'OFF '+bits.toString(2).split('0').join('').length+'/3',14,13,'#ff79b9');
  }else if(level===19)type(stats.driving?(stats.load?'LOADED':'FORKLIFT'):stats.docked?'DISPATCH':stats.bay||'FUKKEA',14,13,'#ffe333');else if(level>=16)finalHUD();else if(level===15)festivalHUD();
  else if(level===14)shipHUD();
  else if(level===13)boardingHUD();
  else if(jobs[level]){
    type(jobs[level],14,13,paper);
    if(level===10&&cards===3){
      box(13,21,80,3,'#ff4864');box(32,21,42,3,'#84ff56');
      box(52+39*Math.sin(clock*1.65),19,3,7,paper);
    }
    if(level===1&&stats.wash>0)box(13,21,80*stats.wash/10,2,aqua);
  }else if(level===12){
    type(arena?'SHOWTIME':stats.remixed?'OFF AIR':stats.onAir?'MIA ON AIR':stats.cutFeed?'DJ BOOTH':'LIVE FEED',15,13,paper);
    if(stats.onAir&&!stats.remixed)box(14,21,78*stats.hold/9,2,aqua);
  }else if(level===8){
    const drone=props.find(a=>a.aircast);
    type(stats.erased?'OFFLINE':stats.tape?'TAPE':!drone.durability?'DOWN':clock<stats.jammed?'JAM '+Math.ceil(stats.jammed-clock):'LIVE '+drone.durability,15,13,paper);
  }else type(challenges[level][0],15,13,paper);
  if(level===11&&!arena&&clock<stats.nextSlide){
    box(13,22,78*(stats.nextSlide-clock)/13,2,aqua);
    type('CHAIN +HP '+Math.ceil(stats.nextSlide-clock),105,13,aqua);
  }
  if(!jobs[level]&&level<12&&level!==8)for(let i=0;i<3;i++){
    box(47+15*i,11,12,11,cards&(1<<i)?passColors[i]:'#343143');
    type('123'[i],51+15*i,13,cards&(1<<i)?ink:passColors[i]);
  }
  const hint=currentHint();
  box(12,53,hint.length*6+5,12,ink);type(hint,15,55,paper);
  const place=zone(player.x,player.y);
  if(stats.tide&&waterCell(player.x,player.y)){
    const danger=stats.tide==='BRACE'||stats.tide==='WAVE';
    box(12,68,73,14,ink);type('TIDE '+stats.tide,15,70,danger?orange:aqua);
    box(14,79,67*stats.depth,2,aqua);
  }
  type(place,16,31,ink);type(place,15,30,paper);
  panel(w-95,h-57,86,14,aqua);
  type(slot===1&&boosted?'2 TURBO':(slot===12?'H':slot===11?'C':slot===10?'B':(slot+1)%10)+' '+spec().name,w-87,h-53,paper);
  if(level===12){
    const m=stats.mia,angry=clock<m.fury,pink=angry?'#ffdb68':'#ff70ba';
    box(12,68,89,17,ink);type(angry?'MIA / DONE '+Math.ceil(m.fury-clock):'MIA PATIENCE',15,70,pink);
    box(15,81,83*(angry?(m.fury-clock)/10:m.meter/100),2,pink);
    const face=$('radio');
    face.hidden=!angry&&!(clock<stats.intro);
    if(!face.hidden){
      face.style.backgroundPosition=angry?'100% 0%':'0% 100%';
      const label=angry?'MIA / DONE':'CHADWICK';
      if(face.firstElementChild.textContent!==label)face.firstElementChild.textContent=label;
    }
  }
  if(arena&&guru.hp>0)bossMeter();
  if(stats.turret||clock<stats.mute){
    const line=clock<stats.mute?'SWAP LOCK':'HOLY '+Math.ceil(stats.turret.until-clock)+'S';
    panel(w-95,h-74,86,16,orange);type(line,w-89,h-69,paper);
  }
  if(chain>1&&clock<chainUntil){
    const text=chain+'X SOAK';
    box(w-86,53,75,16,ink);type(text,w-80,57,orange);
    box(w-86,68,75*(chainUntil-clock)/3.2,2,aqua);
  }
  if(finishTime>0&&rage<=7.75){
    const x=Math.round(w/2)-finish.length*3;
    box(x-5,Math.round(h*.21),finish.length*6+10,14,'#bd1656');type(finish,x,Math.round(h*.21)+4,'#fff8b1');
  }
  if(bannerTime>0){
    const left=Math.round(w/2-banner.length*3);
    const by=Math.round(h*(rage>7.75?.38:.31));
    box(left-4,by,banner.length*6+7,13,ink);type(banner,left,by+3,aqua);
  }
  if(clock<stats.supplyUntil&&!stats.driving&&!refill){
    const boost='+'+stats.bonus+' WATER';
    type(boost,w-85,h-88,aqua);
  }
  const label=stats.charge?'CHARGING':rage?'UNLIMITED':refill?(stats.wetFill?'FAST FILL':'REFILLING'):!player.ammo?'R / REFILL':'';
  if(label){
    const x=Math.round(w/2-label.length*3),y=Math.round(h*.58);
    box(x-4,y-3,label.length*6+7,13,ink);
    type(label,x,y,aqua);
    if(refill)box(x-4,y+8,(label.length*6+7)*(1-refill/fillTime),2,aqua);
  }
}
let sway=0,lift=0,stride=0,clock=0;
const sprayDrops=[];
function pumpMotion(dt,moving){
  clock+=dt;
  stride+=(Number(moving)-stride)*Math.min(1,dt*10);
  sway*=Math.exp(-dt*11);lift*=Math.exp(-dt*11);
  for(let i=sprayDrops.length-1;i>=0;i--){
    const a=sprayDrops[i];
    a.x+=a.dx*dt;a.y+=a.dy*dt;a.dy+=350*dt;
    if((a.life-=dt)<=0)sprayDrops.splice(i,1);
  }
}
function splash(){
  for(let i=0;i<14;i++){
    const angle=Math.random()*6.283,speed=26+Math.random()*64;
    sprayDrops.push({x:0,y:0,dx:speed*Math.cos(angle),dy:speed*Math.sin(angle)-28,life:.11+Math.random()*.16});
  }
}
// Broken highlights run along a continuous core. Keep the centre of the sight open.
function torrent(x,y,cx,cy,scale,power,fan){
 const width=scale*(3+power*5),phase=clock*(26+power*17);
 ctx.save();ctx.lineCap='round';ctx.lineJoin='round';
 for(let i=-3;i<=3;i++){
  const side=i/3;
  ctx.beginPath();ctx.moveTo(x,y);
  for(let n=1;n<=12;n++){
   const t=n/12,wave=Math.sin(t*11-phase+i)*t;
   const spread=(1-t)*width+t*scale*fan;
   ctx.lineTo(x+(cx-x)*t+side*spread+wave*scale*1.7,
     y+(cy-y)*t+Math.sin(t*Math.PI)*(3-power*9)*scale+side*width*.5+wave*scale*2);
  }
  ctx.strokeStyle=['#107be194','#16bffaab','#84f5ffcc','#f4ffff'][3-Math.abs(i)];
  ctx.lineWidth=i?width*.65:width*.33;ctx.stroke();
 }
 // Foam beads accelerate down the core and peel off under gravity.
 for(let j=0;j<21;j++){
  const t=(clock*(2.8+power)+j*.618)%1;
  const reach=(j%2?1:-1)*scale*(fan*t+power*6)*(1+.42*Math.sin(j*7));
  const r=scale*(1+power*(1-t)*2);
  box(Math.round(x+(cx-x)*t+reach),Math.round(y+(cy-y)*t+scale*t*(9*t+Math.sin(j*3)*8)),r,r*1.7,j%3?'#70dfff':paper);
 }
 const radius=scale*Math.min(19,4+32/Math.max(1,jetDistance));
 for(let i=0;i<28;i++){
  const t=(i*.618+phase*.091)%1,angle=i*2.4,r=radius*t;
  ctx.globalAlpha=1-t*t;
  box(cx+Math.cos(angle)*r,cy+Math.sin(angle)*r+6*t*t*scale,scale*2,scale*2,i%3?aqua:paper);
 }
 ctx.restore();
}
// A moving chain of highlights follows the arc from the nozzle to the
// actual ray angle. Keep the inner sight clear at the point of impact.
function jetArc(x,y,tx,ty,s,width,bend,tint,phase){
 const mx=(x+tx)*.5,my=(y+ty)*.5-bend*s;
 ctx.save();ctx.lineCap='round';
 ctx.beginPath();ctx.moveTo(x,y);ctx.quadraticCurveTo(mx,my,tx,ty);
 ctx.strokeStyle=tint;ctx.lineWidth=width*s;ctx.stroke();
 ctx.strokeStyle='#eaffff';ctx.lineWidth=Math.max(.7,width*s*.32);ctx.stroke();
 for(let j=0;j<8;j++){
  const t=(clock*6+j/8+phase)%1,b=1-t;
  const px=x*b*b+2*t*b*mx+tx*t*t,py=y*b*b+2*t*b*my+ty*t*t;
  const r=s*(1.3+b*width*.35);
  box(Math.round(px),Math.round(py+Math.sin(j*13+phase)*t*6*s),r*1.5,r,j%2?tint:paper);
 }
 ctx.restore();
}
function muzzleMist(x,y,s,force,color){
 if(!force)return;
 ctx.save();ctx.globalAlpha=Math.min(.86,force);
 const r=(6+10*force)*s;
 ctx.drawImage(art.glows[1],x-r,y-r,2*r,2*r);
 for(let i=0;i<10;i++){
  const f=(clock*9+i*.37)%1,angle=i*2.4;
  const size=Math.ceil(s*(1-f)*2);
  box(Math.round(x+Math.cos(angle)*r*f),Math.round(y+Math.sin(angle)*r*f),size,size,i%3?color:paper);
 }
 ctx.restore();
}
function weapon(cx,cy){
  const t=refill?1-refill/fillTime:0;
  const tilt=Math.sin(Math.PI*t);
  const pump=tilt*Math.sin(6*Math.PI*t);
  const calm=$('motion').checked||$('steady').checked;
  const recoil=clamp(flash/.1,0,1);
  const action=calm?0:1;
  const walk=calm?0:stride*(1-zoom*.85);
  const scale=Math.min(h/270,w/385)*(1+.085*zoom+action*(.032*recoil-.05*tilt));
  const x=Math.round(cx+scale*(Math.sin(step)*4*walk+sway+action*tilt*24+action*kickOffset*(slot===5?(stats.shots%2?1:-1):.39)));
  const y=Math.round(h+swap*400+scale*(10+action*(Math.sin(clock*2)+Math.sin(step*2)*2*walk+lift+kickOffset+recoil*4+tilt*12+pump*5)));
  if(stats.driving){
    const t=stats.load?1:0;
    for(const s of [-1,1]){
      const l=cx+s*51*scale,top=h-(84+t*27)*scale;
      box(l-5*scale,top,10*scale,70*scale,'#242435');
      box(l-3*scale,top,6*scale,70*scale,'#bbc6d4');
    }
    if(t)ctx.drawImage(art.props[324],cx-54*scale,h-137*scale,108*scale,103*scale);
    ctx.drawImage(art.cab,0,0,w,h);
    box(cx-65,h-22,130,13,ink);type('SPACE FORKS / E PARK',cx-60,h-19,'#ffe463');return;
  }
  if(refill){
    // Visible intake while the weapon is lowered, scaled by refill progress.
    const tint=slot===11?'#ffdb6d':slot===2?'#85ffbb':aqua;
    for(let j=0;j<12;j++){
      const f=(t*3+j*.618)%1;
      const r=scale*(1+2*(1-f));
      box(x+(j%2?1:-1)*(24+f*18)*scale,h-(12+f*48)*scale,r,r*1.6,j%3?tint:paper);
    }
  }
  if(slot===12){
    const live=flash>0&&!refill,pressure=linePressure;
    const shake=live&&!calm?pressure*2.1:0;
    const mx=x+scale*(3+pressure*6+Math.sin(clock*71)*shake);
    const my=y-scale*(135-tilt*51-pressure*9+Math.sin(clock*58)*shake);
    if(live){
      torrent(mx+23*scale,my+27*scale,cx,cy,scale,.46+.54*pressure,focus?2:16);
      muzzleMist(mx+23*scale,my+27*scale,scale,pressure,aqua);
    }
    ctx.save();ctx.translate(mx,my);ctx.scale(scale,scale);ctx.rotate(.36*tilt);
    // The top left of the atlas has static spray. Crop it off at the brass rim.
    ctx.drawImage(art.nozzle,0,73,480,407,0,23.57,155,131.43);
    // Replace the baked gauge needle with live line pressure.
    ctx.translate(104.5,53);
    ctx.beginPath();ctx.arc(0,0,8,0,7);ctx.fillStyle=pressure===1?'#fff5ac':paper;ctx.fill();
    for(let i=0;i<9;i++)box(6*Math.cos(-3.6+.5*i)-.6,6*Math.sin(-3.6+.5*i)-.6,1.4,1.4,i>6?'#df171d':ink);
    ctx.rotate(-3.6+4*pressure+shake*.035*Math.sin(clock*84));
    box(-2,-1,9,2,'#cf1323');box(-1,-1,2,2,ink);ctx.restore();
    panel(w-94,h-79,85,17,pressure===1?orange:aqua);
    type(focus?'JET  / RMB':'FAN  / RMB',w-89,h-76,paper);
    box(w-89,h-67,75,2,'#264069');box(w-89,h-67,75*pressure,2,pressure===1?orange:aqua);
    return;
  }
  if(slot===11){
    const gold='#ffda68',mx=x+19*scale,my=y-(123-tilt*60)*scale;
    if(held&&flash>0&&!refill)jetArc(mx,my,cx,cy,scale,3,9,gold,.37);
    if(held&&flash>0&&!refill)for(let i=1;i<=24;i++){
      const t=i/24,r=scale*(1+2*(1-t));
      box(mx+(cx-mx)*t+Math.sin(clock*39+i)*5,my+(cy-my)*t+Math.cos(clock*62+i)*4,r,r,i%3?gold:paper);
    }
    ctx.drawImage(art.bottle,mx-9*scale,my-9*scale,142*scale,142*scale);
    box(w-96,h-76,87,17,ink);type(stats.pressure>=1?'FIRE / TOAST':'Q HOLD  RMB POP',w-94,h-74,gold);
    box(w-94,h-63,82*stats.pressure,3,gold);return;
  }
  if(slot===10){
    const ducks=balloons.some(b=>b.duck&&!b.small);
    ctx.save();ctx.translate(x+(96-zoom*18)*scale,y-(54-tilt*55-recoil*25)*scale);
    ctx.rotate(action*(.075*Math.sin(clock*4)+recoil*.45));ctx.scale(scale,scale);
    ctx.drawImage(art.props[167],-56,-56,112,112);
    if(ducks)box(14,-32,4,4,Math.sin(clock*21)>0?'#ff274a':paper);
    ctx.restore();
    if(balloons.some(b=>b.duck))type('RMB / POP',w-84,h-70,'#ffe224');return;
  }
  if(slot===9){
    const c=stats.charge?1-stats.charge/.55:0;
    const mx=x+(8-zoom*12+Math.sin(clock*72)*c*2)*scale,my=y-(137-tilt*68-recoil*16)*scale;
    if(c||recoil){
      if(c)for(let j=0;j<3;j++){
        const f=(clock*2+j/3)%1;
        ctx.strokeStyle=j===1?pink:aqua;ctx.lineWidth=1.4;
        ctx.beginPath();ctx.ellipse(mx,my,(1-f)*32*scale,(1-f)*16*scale,clock+j,0,Math.PI*2);ctx.stroke();
      }
      ctx.save();ctx.globalCompositeOperation='lighter';
      const r=(12+c*32+recoil*44)*scale;
      ctx.drawImage(art.glows[1],mx-r,my-r,r*2,r*2);
      for(let i=0;i<30;i++){
        const a=i*2.4+clock*12,d=(1-c)*((i*9)%45)+recoil*60;
        box(mx+Math.cos(a)*d*scale,my+Math.sin(a)*d*scale,3,3,i%2?aqua:paper);
      }
      ctx.restore();
    }
    ctx.drawImage(art.props[166],mx-3*scale,my-3*scale,167*scale,167*scale);
    if(c){box(cx-28,cy+16,56,4,ink);box(cx-27,cy+17,54*c,2,aqua)}
    return;
  }
  if(slot===8){
    const mx=x+(22-zoom*13)*scale,my=y-(119-tilt*50)*scale;
    if(recoil>0){
      ctx.save();ctx.globalAlpha=recoil;ctx.beginPath();ctx.moveTo(mx,my);ctx.lineTo(cx,cy);
      ctx.strokeStyle='#46cbff';ctx.lineWidth=10*scale;ctx.stroke();ctx.strokeStyle=paper;ctx.lineWidth=3*scale;ctx.stroke();
      ctx.restore();
    }
    if(recoil>0)for(let j=0;j<8;j++){
      const f=(clock*6+j*.125)%1;
      const px=mx+(cx-mx)*f,py=my+(cy-my)*f+Math.sin(j*2.4)*9*scale;
      box(px-2,py,5,1,paper);box(px,py-2,1,5,aqua);
    }
    ctx.drawImage(art.queen,mx-12*scale,my-22*scale,178*scale,178*scale);return;
  }
  if(slot===7){
    ctx.save();ctx.translate(x,y);ctx.rotate(.05*action*Math.sin(clock*4));
    ctx.drawImage(art.props[130],-72*scale,-129*scale,144*scale,144*scale);
    ctx.restore();
    return;
  }
  if(slot===5){
    for(let i=0;i<2;i++){
      const side=i?1:-1,kick=(stats.shots&1)===i?recoil:0;
      const mx=x+side*(48-zoom*14)*scale,my=y-(112-tilt*51-kick*6)*scale;
      if(kick>.15)jetArc(mx,my,cx,cy,scale,4,5,i?'#22bfff':'#36e9cf',i*.31);
      ctx.save();ctx.translate(mx,my);ctx.rotate(side*action*(kick*.11+tilt*.29));
      ctx.drawImage(art.twins,i*116,0,116,232,(i?-16:-100)*scale,-47*scale,116*scale,232*scale);
      ctx.restore();
    }
    return;
  }
  if(slot===4||slot===6){
    const live=held&&flash>0&&!refill;
    const heavy=slot===6;
    const mx=x+(heavy?18:25-zoom*18)*scale,my=y-((heavy?116:120)-tilt*55)*scale;
    if(live)torrent(mx,my,cx,cy,scale,heavy?.86:.18,heavy?7:2);
    if(heavy)ctx.drawImage(art.hydrant,mx-10*scale,my-25*scale,181*scale,181*scale);
    else ctx.drawImage(art.washer,mx-6*scale,my-14*scale,168*scale,168*scale);
    return;
  }
  if(slot===3){
    ctx.save();ctx.translate(x+(114-zoom*49)*scale,y+(tilt*64+recoil*14)*scale);
    ctx.rotate(action*(-.2*recoil+.39*tilt));
    muzzleMist(-95*scale,-115*scale,scale,recoil,aqua);
    ctx.drawImage(art.launcher,-109*scale,-135*scale,175*scale,175*scale);
    ctx.restore();return;
  }
  if(slot===2){
    if(flash>0)for(let i=0;i<30;i++){
      const f=(clock*6+i/30)%1;
      ctx.fillStyle=i%2?'#8cfbd8':'#eafff9';ctx.beginPath();
      ctx.arc(x+Math.sin(i*21)*f*33*scale,y-88*scale+(cy-y+88*scale)*f,(2+4*f)*scale,0,Math.PI*2);ctx.fill();
    }
    for(const a of sprayDrops){
      ctx.beginPath();ctx.arc(cx+a.x*2.2,cy+a.y,2+a.life*14,0,Math.PI*2);
      ctx.fillStyle='#afffdfba';ctx.fill();ctx.strokeStyle='#ecfff3';ctx.stroke();
    }
    ctx.drawImage(art.foam,x-80*scale,y-(108-tilt*38)*scale,160*scale,108*scale);return;
  }
  if(!slot){
    const px=x+(46-zoom*28)*scale,py=y-108*scale;
    const angle=action*(-.09*recoil-.34*tilt);
    if(flash>0){
      const tipX=px+scale*(80-56*Math.cos(angle)+100*Math.sin(angle));
      const tipY=y+scale*(-56*Math.sin(angle)-100*Math.cos(angle));
      jetArc(tipX,tipY,cx,cy,scale,2.6,8,aqua,0);
    }
    for(const a of sprayDrops)box(Math.round(cx+a.x),Math.round(cy+a.y),2,2,aqua);
    ctx.save();ctx.translate(px+80*scale,y);ctx.rotate(angle);
    ctx.drawImage(art.pistol,-80*scale,-108*scale,108*scale,108*scale);
    ctx.restore();return;
  }
  if(flash>0){
    const muzzle=y-(102-recoil*6-kickOffset*.62)*scale;
    muzzleMist(x,muzzle,scale,recoil,aqua);
    for(let j=-2;j<=2;j++){
      const spread=focal*Math.tan(j*(focus?.041:.076));
      jetArc(x+j*scale,muzzle,cx+spread,cy,scale,2.3,6-Math.abs(j),j%2?'#2589db':aqua,.14*j+.3);
    }
  }
  for(const a of sprayDrops)box(Math.round(cx+a.x),Math.round(cy+a.y),2,2,a.life<.07?'#3099de':paper);
  ctx.save();
  ctx.translate(x,y);ctx.rotate(-.35*tilt+.014*walk*Math.sin(step));
  ctx.scale(scale,scale);
  // Telescoping barrel slides behind the fixed grip and pressure housing.
  const travel=Math.round(recoil*6+kickOffset*.62+tilt*3+pump*3);
  ctx.drawImage(art.pump,0,0,160,46,-80,-107+travel,160,46);
  ctx.drawImage(art.pump,0,46,160,61,-80,-61,160,61);
  const fill=refill?player.ammo/spec().size+(1-player.ammo/spec().size)*t:player.ammo/spec().size;
  ctx.translate(0,-37);
  ctx.beginPath();ctx.arc(0,0,13.5,0,Math.PI*2);
  ctx.fillStyle=fill<.19?'#ff8647':'#42e6f6';ctx.fill();
  for(let j=0;j<=8;j++){
    const a=-3.6+j*.51;
    box(Math.round(11*Math.cos(a))-1,Math.round(11*Math.sin(a))-1,2,2,j<2?'#bc3037':ink);
  }
  const angle=-3.6+4.08*fill-.23*recoil+.09*pump;
  for(let j=0;j<=10;j++)box(Math.round(j*Math.cos(angle))-1,Math.round(j*Math.sin(angle))-1,2,2,ink);
  box(-2,-2,4,4,orange);
  ctx.restore();
}
// Project the actual hit boundary onto the local floor, including ramps.
// Each dot is depth tested so the warning cannot bleed through a wall.
function dangerRing(p,r){
 const inside=Math.hypot(player.x-p.x,player.y-p.y)<r;
 for(let i=0;i<64;i++){
  const t=i*Math.PI/32,x=p.x+r*Math.cos(t),y=p.y+r*Math.sin(t);
  const dx=x-player.x,dy=y-player.y,d=dx*cos+dy*sin;
  if(d<.1||tile(x,y)!=='.')continue;
  const u=Math.floor(w/2+(dy*cos-dx*sin)*focal/d);
  const v=Math.floor(horizon+(eye-zAt(x,y)-.025)*focal/d);
  if(u>=0&&u<w&&v>=0&&v<h&&screenZ[u*h+v]>=d-.03)box(u,v,3,3,i%2?inside?pink:aqua:paper);
 }
}
function floorPatch(p,color){
 const z=(p.x-player.x)*cos+(p.y-player.y)*sin;
 if(z<=.25)return;
 const x=w*.5+((p.y-player.y)*cos-(p.x-player.x)*sin)*focal/z;
 const y=horizon+(eye-feet(p))*focal/z,r=.82*focal/z;
 const lo=Math.max(0,Math.floor(x-r)),hi=Math.min(w,Math.ceil(x+r));
 if(lo>=hi||y-r>h||y+r<0)return;
 ctx.save();clipSector(lo,hi,Math.max(.05,z-.35),y+r);
 ctx.fillStyle=color;ctx.strokeStyle=paper;ctx.beginPath();
 ctx.ellipse(x,y,r,.35*focal/z,0,0,Math.PI*2);ctx.fill();ctx.stroke();ctx.restore();
}
function render(){
  if(stats.slide){chute();return}
  world();runoff();
  if(level===5&&cards===3&&player.y<14)floorPatch({x:4.5,y:9.5},'#46fcdf88');
  if(level===23&&stats.target)dangerRing(stats.target,1.65);
  if(level===22){
    if(stats.target)dangerRing(stats.target,1.45);
    if(stats.round===2&&stats.live==='trial')floorPatch({x:trophySpot()[0]+.5,y:trophySpot()[1]+.5},'#33ffd4aa');
  }
  objects.length=0;
  if(level===17||level===18)ritualLights();
  if(level===18){
    // Wind-blown sparks over the open caldera. Fixed budget, no particle allocations.
    for(let j=0;j<54;j++){
      const u=Math.floor((j*137+Math.sin(j+clock)*8+clock*5)%w);
      const v=h-1-Math.floor((j*89+clock*(12+j%23))%h);
      if(screenZ[u*h+v]<4)continue;
      ctx.fillStyle=j%4?'#ff6029ba':'#ffd77c';ctx.fillRect(u,v,1,1+j%2);
    }
  }
  if(level===18&&stats.solo){
    const drums=props.find(a=>a.mark==='BLAST');
    if(drums)floorPatch(drums,'#ff550066');
  }
  if(level===21){
    if(arena&&guru.wind>0)dangerRing({x:guru.tx,y:guru.ty},1.3);
    const m=enemies[2];
    if(m.hp&&m.hidden&&exZone(player.x,player.y)===2){
      for(const x of [46.5,54.5]){
        const y=x<50?31.5:28.5;
        if(Math.hypot(player.x-x,player.y-y)>1.65)objects.push({...m,x,y});
      }
    }
  }
  if(level===18&&arena&&guru.wind>0&&guru.tx!==undefined)floorPatch({x:guru.tx+.5,y:guru.ty+.5},guru.doused?'#44ffff99':'#ff330099');
  if(stats.ice)for(const p of stats.ice)floorPatch(p,'#85efffb0');
  if(stats.slicks)for(const p of stats.slicks)if(clock<=p.until)floorPatch(p,'#ffbd47aa');
  if(stats.turret)objects.push(stats.turret);
  if(level===9){
    const f=floorAt(player);
    for(const a of officeScenery(player))if(!a.used)objects.push(a);
    for(const a of enemies)if(floorAt(a)===f)objects.push(a);
    if(guru.mark)dangerRing(guru.mark,1.6);
  }else{
    for(const a of props){
      if(a.used)continue;
      const dx=a.x-player.x,dy=a.y-player.y,d=dx*cos+dy*sin;
      if(d>.1&&Math.abs(dy*cos-dx*sin)<d*w/(2*focal)+a.h*2+1)objects.push(a);
    }
    // Cull before sorting. Keep a generous margin for raised arms and large bosses.
    for(const e of enemies){
      if(e.used||e.dead>1.5)continue;
      const dx=e.x-player.x,dy=e.y-player.y,d=dx*cos+dy*sin;
      if(d>.1&&Math.abs(dy*cos-dx*sin)<d*w/(2*focal)+4)objects.push(e);
    }
  }
  if(level===15)for(const f of fans){
    const dx=f.x-player.x,dy=f.y-player.y,d=dx*cos+dy*sin;
    if(Math.abs(dy)>16||dx*dx+dy*dy<.85*.85||d<=.1||Math.abs(dy*cos-dx*sin)>d*w/(2*focal)+1.4)continue;
    objects.push(f);
  }
  if(stats.mia)objects.push(stats.mia);
  objects.push(...balloons,...cups,...bursts,...drops,...clouds);
  for(const a of objects)a.z=(a.x-player.x)*cos+(a.y-player.y)*sin;
  objects.sort((a,b)=>b.z-a.z);
  for(const a of objects)if(!a.used && a.z>.1 && !(a.dead>1.5)){
    if(a.drop||a.cloud)drawEffect(a);else if(a.height!==undefined)drawBalloon(a);else sprite(a);
  }
  if(level===14){
    // Rotate the depth-tested scene as one layer. Keep the crosshair and HUD stable.
    const angle=$('motion').checked?0:stats.roll*.032*sin;
    if(Math.abs(angle)>.001){
      ctx.save();ctx.translate(w/2,h/2);ctx.rotate(angle);
      const cover=1+Math.abs(angle)*w/h;ctx.scale(cover,cover);
      ctx.drawImage(canvas,-w/2,-h/2);ctx.restore();
    }
    const depth=seaDepth(player.x,player.y);
    if(depth){ctx.fillStyle='#1ccbf43c';ctx.fillRect(0,h*(1-.32*depth)+Math.sin(clock*4)*3,w,h)}
  }
  ctx.fillStyle=vignette;ctx.fillRect(0,0,w,h);
  const cx=w/2,cy=h/2;
  if(level===15&&stats.surf){
    ctx.fillStyle='#36ecfe28';ctx.fillRect(0,h-18,w,18);
  }
  if(stats.parade){
    ctx.drawImage(art.props[126],w/2-160,h-111+Math.sin(clock*28)*2,320,200);
  }
  if(stats.bird){
    ctx.drawImage(art.props[70],cx-160,h-103+Math.sin(clock*13)*5,170,170);
    ctx.fillStyle='#55edff55';ctx.fillRect(0,h-11,w,11);
  }
  if(!stats.dive)weapon(cx,cy);
  if(blind>0){ctx.fillStyle='rgba(255,248,217,'+blind*($('motion').checked?.34:1.68)+')';ctx.fillRect(0,0,w,h)}
  if(mist>0){ctx.fillStyle='rgba(194,255,239,'+Math.min(.42,mist)+')';ctx.fillRect(0,0,w,h)}
  if(hurt>0){ctx.fillStyle='rgba(255,34,25,'+hurt+')';ctx.fillRect(0,0,w,h)}
  ctx.save();ctx.translate(Math.round(cx),Math.round(cy));
  if($('bigSight').checked)ctx.scale(1.65,1.65);
  const brightSight=$('contrast').checked;
  if(brightSight){box(-2,-2,5,5,ink);box(-1,-1,3,3,'#efff44')}
  if(hit>0)ctx.rotate(Math.PI/4);
  for(let j=0;j<4;j++){
    ctx.rotate(Math.PI/2);ctx.fillStyle='#130c21';ctx.fillRect(3,-1,5,3);
    ctx.fillStyle=hit>0?'#ffae30':brightSight?'#efff44' :'#eeffff';ctx.fillRect(4,0,3,1);
  }
  ctx.restore();
  overlay();tacticalHUD();
  if(runMode!=='story'&&!keys.has('tab')){
   const label=timedRun()?(runMode==='daily'?'DAILY ':'RUSH ')+Math.max(0,Math.ceil(secondsLeft()))+'S':
     runMode==='plus'?'NG+':runMode==='glass'?'ONE HIT':'FUSE';
   const x=(w-label.length*6)>>1;
   box(x-4,h-15,label.length*6+8,13,ink);
   type(label,x,h-12,timedRun()&&secondsLeft()<15?pink:aqua);
  }
  document.getElementById('hud').classList.toggle('mapOpen',keys.has('tab'));
  if(keys.has('tab'))floorPlan();
}
function loop(now){
  if(!playing)return;
  const elapsed=Math.max(0,now-last)/1000;
  stats.elapsed+=elapsed;last=now;
  if(timedRun()&&secondsLeft()<=0){stop('WIPED OUT',true);$('brief').textContent='Time’s up. Each soak buys five seconds.';return}
  // Catch up short hitches in bounded steps. Never run a hidden tab's backlog.
  const span=Math.min(elapsed,.1),steps=Math.max(1,Math.ceil(span/.05)),dt=span/steps;
  for(let i=0;i<steps&&playing;i++){
   burnStep(dt);slow=Math.max(0,slow-dt);finishTime-=dt;
   if(ride)travel(dt);else update(dt*(duel?.15:slow?.23:1));
  }
  if(!playing)return;
  render();
  count++;
  if(now-fpsStart>=750){
    $('fps').textContent=Math.round(count*1000/(now-fpsStart))+' FPS';
    count=0;fpsStart=now;
  }
  raf=requestAnimationFrame(loop);
}
let endingTimers=[];
function credits(){
 $('sip').style.backgroundImage='url('+art.coffee+')';
 $('menu').hidden=true;$('ending').hidden=false;
 const beats=[
 [0,0,'18:03   /   ORDER 07','“One cappuccino for Roxy!”',151],
 [4400,0,'AT LONG LAST','“Oh my God. That’s fucking beautiful.”',141],
 [8650,0,'DRENCHED   /   GROUNDS FOR DIVORCE','Starring Roxy  •  First break  •  One coffee'],
 [12300,1,'SOME GUY, OFFSCREEN','“You know, you’d look prettier if you smiled.”',156],
 [16500,1,'PATIENCE   /   100%','MIA  /  3 MISSED CALLS']
 ];
 for(const [time,panel,title,line,clip] of beats)endingTimers.push(setTimeout(()=>{
   $('sip').style.backgroundPosition=(panel*100)+'% 100%';
   $('credits').textContent=title;$('lastLine').textContent=line;
   if(clip)window.sfx.ending(clip);
   if(time===16500){$('ending').classList.add('last');window.sfx.play('pump')}
 },time));
}
let stopCoda=()=>{};
const sideBLines=[
 "I almost did it. I had the whole world on one fader.",
 "Twenty seconds of tape. Enough to make them believe us.",
 "Then I heard Mia. Three little taps, right under my thumb.",
 "So I killed the feed. Same as Friday. Only this time, I still had a job.",
 "We sent the invoices to payroll. Every last name got a cheque.",
 "Mia bought the Dive with hers. I bought a lock for the dressing room.",
 "First night back, she tapped three times. I pulled the plug.",
 "She laughed. She was counting the band in.",
 "We played till sunrise. Nobody took a picture.",
 "Biscuit, sweetheart. Please stop eating the evidence.",
 "I kept the sleeve. Sometimes one person believing you is enough.",
 "I put the book down. Both hands round a hot cup. Imagine that."
];
function curtainCall(){
 if(level!==18){
  $('ending').classList.add('encore');
  $('sip').style.backgroundImage='url('+art.encore+')';
  $('sip').style.backgroundSize='200% 200%';
  $('sip').style.backgroundPosition='0% 0%';
  $('credits').textContent=stats.requiem?'REQUIEM / THE LAST NOTE':'ONE LAST ENCORE';
  window.sfx.ending(393);
  return;
 }
 notes.coda={ward:stats.spent?'spent':stats.ward?'held':'none',receipts:Object.keys(notes.proof).length,
  sleeve:notes.proof[6]!==undefined,bosses:Object.values(notes.trials).filter(f=>f.won).length,
  kos:stats.kos,time:Math.floor(stats.elapsed),found:secrets.filter(s=>s.open).length,total:secrets.length};
 inkBook();playCoda(notes.coda);
}
function micSignal(){
 let grille;
 try{grille=new AudioContext()}catch{}
 function knock(){
  if(!grille)return;
  const at=grille.currentTime,o=grille.createOscillator(),g=grille.createGain();
  o.frequency.setValueAtTime(310,at);o.frequency.exponentialRampToValueAtTime(96,at+.055);
  g.gain.setValueAtTime(.34*Number($('effects').value)/100,at);
  g.gain.exponentialRampToValueAtTime(.0001,at+.11);
  o.connect(g).connect(grille.destination);o.start();o.stop(at+.12);
 }
 return {knock,close:()=>grille?.close()};
}
function playCoda(run,replay=false){
 const end=$('ending'),frame=$('sip'),back=$('closeEnd'),cut=$('cutFeed'),hold=$('endPause');
 const controls=[hold,$('endPrev'),$('endNext'),$('roll')];
 const reduced=$('motion').checked||matchMedia('(prefers-reduced-motion: reduce)').matches;
 const artB=mediaUrl('assets/pixel/sideB.webp'),old=mediaUrl('assets/pixel/encore31.jpg');
 const sound=file=>{
  const a=new Audio(mediaUrl('assets/audio/'+file+'.ogg'));
  window.sfx.media(a,file,file==='backwash'?'music':'voices');
  return a;
 };
 const tape=sound('sideB'),coffee=[401,402,403,404].map(id=>sound('line'+id)),theme=sound('backwash');
 theme.loop=true;
 const pages=[];
 function diary(cell,title,n){pages.push([artB,cell,title,sideBLines[n],tape,n*5,5])}
 diary(0,'HELL  /  MASTER OUT',0);
 diary(0,'CAMERA 04  /  READY TO AIR',1);
 diary(1,'MIA  /  MIC IN',2);
 diary(1,'OFF AIR  /  0 VIEWERS',3);
 for(let j=0;j<4;j++)pages.push([old,[1,2,2,3][j],j%2?'ROXY':'MIA',window.sfx.line(401+j),coffee[j],0,3.6]);
 diary(0,'MONDAY  /  BACK PAY',4);
 diary(2,'THE DIVE  /  SIX WEEKS LATER',5);
 diary(1,'SOUND CHECK  /  MIC IN',6);
 diary(2,'ONE, TWO, THREE…',7);
 diary(2,'04:56  /  LAST CALL',8);
 if(run.sleeve)diary(3,'ORDER 07  /  “I BELIEVE YOU”',10);
 const creditsAt=pages.length;
 pages.push([artB,2,'DRENCHED  /  SPILL THE TEA','Concept and direction  /  Byron'],
  [artB,1,'THE CREW','Development  /  OpenAI Codex   •   Illustration and voices  /  OpenAI'],
  [old,0,'ONE LAST ENCORE',run.ward==='spent'?'At the exact second Roxy’s heart stopped, the cemetery band played her back in.':run.ward==='held'?'The band saved Roxy an encore. She left it for the next poor soul in the queue.':'At midnight the band unplugged. For once the cemetery was quiet.'],
  [artB,2,'THE BOOK OF BURN',run.receipts+' receipts   •   '+run.bosses+' bosses silenced   •   '+run.kos+' soaked in Hell in '+run.time+'s   •   '+run.found+'/'+run.total+' secrets'],
  [artB,3,'THE NEW HOUSE RULES','The camera came down. The first night back, somebody asked for a photo. Mia said no. He said okay.']);
 diary(3,'EXHIBIT A  /  BITE MARKS',9);
 diary(3,'07:54  /  BOTH HANDS FREE',11);
 let i=-1,t=0,last=0,raf=0,paused=false,ended=false,live=true,voice,muted=false,taps=0;
 // Three knocks on the mic grille, timed to the narration rather than wall timers.
 const mic=micSignal();
 const play=a=>a.play().catch(e=>{if(e.name!=='AbortError'&&a===voice)muted=true});
 function jump(n){
  cancelAnimationFrame(raf);voice?.pause();
  if(hold.hidden&&!paused)play(theme);
  i=Math.max(0,Math.min(n,pages.length-1));t=0;taps=0;last=performance.now();ended=false;
  const [src,cell,title,line,a,offset]=pages[i];
  frame.style.backgroundImage='url("'+src+'")';
  frame.style.backgroundPosition=(cell%2*100)+'% '+(cell>1?100:0)+'%';
  frame.style.backgroundSize='200% 200%';
  $('endCount').textContent=(i<creditsAt?'SIDE B':i<pages.length-2?'CREDITS':'AFTER HOURS')+'  /  '+String(i+1).padStart(2,'0')+' OF '+pages.length;
  $('credits').textContent=title;$('lastLine').textContent=line;
  develop(frame);
  hold.hidden=false;cut.hidden=true;$('roll').hidden=i>=creditsAt;
  $('endPrev').disabled=!i;$('endNext').disabled=i===pages.length-1;
  hold.textContent=paused?'Play':'Pause';
  theme.volume=Number($('music').value)/100*(i<3?0:a ? .12 : .28);
  voice=a;muted=false;
  if(a){a.volume=Number($('voices').value)/100;a.currentTime=offset;if(!paused)play(a)}
  draw();
 }
 function draw(){
  const length=pages[i][6]||5;
  $('endProgress').value=(i+Math.min(1,t/length))/pages.length;
  frame.style.transform=reduced?'none':'scale('+(1+.026*t/length)+')';
  if(!paused)raf=requestAnimationFrame(tick);
 }
 function tick(now){
  if(!live||paused)return;
  const [,,,,a,offset,length=5]=pages[i];
  const dt=Math.max(0,now-last)/1000;last=now;
  if(a&&!muted&&!a.error&&!a.ended)t=Math.max(0,a.currentTime-offset);
  else t+=dt;
  if((i===2||i===10)&&taps<3&&t>=3.78+taps*.34){
   mic.knock();taps++;$('credits').textContent=(i===2?'MIA':'SOUND CHECK')+'  /  '+'TAP '.repeat(taps);
  }
  if(i===2&&t>=4.75)cut.hidden=false;
  if(i===2&&t>=length){a.pause();theme.pause();t=length;hold.hidden=true;cut.focus();return}
  if(t<length)return draw();
  if(i<pages.length-1)return jump(i+1);
  $('endProgress').value=1;voice?.pause();theme.pause();ended=paused=true;hold.textContent='Replay';
 }
 function pause(){
  if(hold.hidden)return;
  if(ended){paused=false;theme.currentTime=0;play(theme);jump(0);return}
  paused=!paused;hold.textContent=paused?'Play':'Pause';
  if(paused){cancelAnimationFrame(raf);voice?.pause();theme.pause()}
  else{last=performance.now();play(theme);if(voice&&!voice.ended)play(voice);draw()}
 }
 function visibility(){if(document.hidden&&!paused)pause()}
 function key(e){
  if(e.repeat)return;
  if(e.key==='Escape')back.click();
  else if(e.key==='ArrowRight')$('endNext').click();
  else if(e.key==='ArrowLeft')$('endPrev').click();
  else if(e.key.toLowerCase()==='e'&&!cut.hidden)cut.click();
  else if(e.key===' '&&e.target===hold)pause();
  else return;
  e.preventDefault();
 }
 document.addEventListener('visibilitychange',visibility);document.addEventListener('keydown',key);
 end.classList.add('encore','sideB');$('menu').hidden=true;end.hidden=false;
 for(const b of controls)b.hidden=false;
 back.textContent=replay?'BACK TO BOOK':'VIEW RESULTS';
 $('roll').onclick=()=>{jump(creditsAt);hold.focus()};
 cut.onclick=()=>{jump(3);hold.focus()};hold.onclick=pause;
 $('endPrev').onclick=()=>jump(i-1);$('endNext').onclick=()=>jump(i+1);
 stopCoda=()=>{
  live=false;cancelAnimationFrame(raf);mic.close();
  for(const a of [tape,...coffee,theme])window.sfx.releaseMedia(a);
  for(const b of [...controls,cut]){b.hidden=true;b.onclick=null}
  frame.style.transform='';end.classList.remove('sideB');back.textContent='VIEW RESULTS';
  document.removeEventListener('visibilitychange',visibility);document.removeEventListener('keydown',key);
  stopCoda=()=>{};
  if(replay){showBook();$('journalTab').open=true}
 };
 jump(0);play(theme);hold.focus();
}
$('closeEnd').onclick=()=>{
 stopCoda();
 $('roll').hidden=true;$('roll').onclick=null;
 $('ending').classList.remove('encore');$('sip').style.backgroundPosition='';
 endingTimers.forEach(clearTimeout);endingTimers=[];
 window.sfx.stopMusic(true);$('ending').hidden=true;$('ending').classList.remove('last');$('menu').hidden=false;
};
function scorecard(end,won){
  const total=Math.floor(stats.elapsed),time=Math.floor(total/60)+':'+String(total%60).padStart(2,'0');
  const totalSecrets=secrets.length+Number(level===2);
  const secretsFound=Number(cacheOpen)+secrets.filter(s=>s.open).length;
  const accuracy=stats.shots?Math.round(100*stats.hits/stats.shots)+'%':'—';
  const count=enemies.filter(e=>!e.echo).length+(stats.recycled||0);
  const pace=stats.kos/count;
  if(won)try{
    const key=bestKey+level+'.'+difficulty;
    vault.setItem(key,Math.min(total,Number(vault.getItem(key)??Infinity)));
    replayAwards();
    if(stats.burns&&!stats.shots)award('DRY WIT');
    if(totalSecrets&&secretsFound===totalSecrets)award('ALL SECRETS');
    if(stats.damage===0)award('BONE DRY');
    if(level===17&&stats.choir===3)award('REUNION TOUR');
    if(level===17&&stats.requiem)award('REQUIEM');
    if(level===18)award('HELL HATH NO FURY');
  }catch{}
  const escape=won&&guru?.hp>0&&[4,6,11,12,13,14,15,16,17,19,20,21,23].includes(level);
  const rank=won?((pace===1||escape)&&secretsFound===totalSecrets?'S':escape||pace>=.85?'A':pace>=.6?'B':'C'):end?'OUT':'LIVE';
  const entries=[['Soaked',stats.kos+' / '+count],['Secrets',secretsFound+' / '+totalSecrets],
    ['Accuracy',accuracy],escape?['Escape','Boss alive']:['Best chain',stats.best+'×'],['Finishers',stats.finishes||0],['Water earned',stats.reclaimed||0],
    level===24?['Safe at van',stats.safe+' / 4']:level===18?['Backfires',stats.counters||0]:level===17?['Memorials',(stats.choir||0)+' / 3']:level===23?['Rig hits / jams',stats.rams+' / '+stats.jams]:level===22?['Retakes',stats.retakes]:level===21?['Amps',stats.broken+' / 2']:level===20?['Lines off',stats.broken+' / 3']:['Smashed',(stats.broken+(stats.tanksBurst||0))+' / '+cover.length],['Damage taken',stats.damage]];
  for(const row of entries)row[1]=String(row[1]).replaceAll('&','&amp;').replaceAll('<','&lt;');
  $('report').innerHTML='<header><strong>'+levelNames[level]+'</strong><time>'+time+'</time><em>'+rank+'</em></header>'+
    '<dl>'+entries.map(([name,value])=>'<div><dt>'+name+'</dt><dd>'+value+'</dd></div>').join('')+'</dl>';
  $('report').hidden=false;
}
// Separate venue slots preserve the campaign when jumping into a later chapter.
// Standard checkpoints retain the R12 namespace. Each replay mode has its own
// checkpoint, leaderboard and route through the campaign.
const modes={
 story:['Campaign','Original rules and saves.'],
 plus:['New Game+','All 13 weapons. Standard attack timers tick 25% faster. Every third regular gets +2 HP.'],
 glass:['Glass cannon','One hit ends the run. Start with the full arsenal. No revivals.'],
 rush:['Last orders','90 seconds per venue. Each soak buys 5 seconds. The clock stops on pause.'],
 fury:['Short fuse','Start ready to snap. Double patience gain and damage taken. Rage lasts 4 seconds.'],
 daily:['Daily double','One venue each UTC day. Full arsenal, double damage and the Last Orders clock.']
};
const gallery={
 'LAST WORD':'Make an enemy walk out with a burn.', 'DRY WIT':'Finish a venue with a burn and no shots.',
 'CITY WATER':'Collect the hydrant.', 'SPIN DRY':'Trigger a finisher.',
 'OFF AIR':'Silence the Podcast King.', 'ALL SECRETS':'Find every secret in one venue.',
 'BONE DRY':'Finish without taking damage.', 'HIGH SCORE':'Open the arcade passage.',
 'UNBANNED':'Beat the Supreme Mod.', 'ICE QUEEN':'Shatter three frozen enemies in one venue.',
 'EXIT INTERVIEW':'Defeat Human Resources.', 'REUNION TOUR':'Light the three memorials and leave the graveyard.',
 'REQUIEM':'Take the peaceful crossing.', 'HELL HATH NO FURY':'Collect your order in Hell.',
 'HAPPY HOUR':'Finish with a chain of five or more.', 'BAD TENANT':'Break ten objects in a single clear.',
 'I SAID NO':'Snap three times before clearing a venue.', 'PHOTO FINISH':'Win with 10 HP or less.',
 'FULL HOUSE':'Clear all 25 venues in Campaign.', 'SECOND ROUND':'Clear all 25 in New Game+.',
 'HANDLE WITH CARE':'Win in Glass Cannon.', 'CLOSING TIME':'Win in Last Orders.',
 'STILL FUMING':'Win in Short Fuse.', 'REGULAR':'Win the Daily Double.',
 'NO TIP':'Backfire three spells and finish Hell.', 'OVERTIME':'Win a timed run with under five seconds left.'
};
function stored(k){try{return vault.getItem(k)}catch{return null}}
const wonBadge=k=>stored('drenched.badge.'+k)==='1';
function cleared(id,n){
 const prefix=id==='story'?'drenched.best.':'drenched.r32.'+id+'.best.';
 return [0,1,2].some(i=>stored(prefix+n+'.'+i)!==null);
}
function plusReady(){return wonBadge('HELL HATH NO FURY')||cleared('story',18)}
let runMode='story',saveKey='drenched.r12.',bestKey='drenched.best.',dailyDate='';
function timedRun(){return runMode==='rush'||runMode==='daily'}
function secondsLeft(){return 90+5*stats.kos-stats.elapsed}
function configureRun(id){
 if(!Object.hasOwn(modes,id)||id==='plus'&&!plusReady())id='story';
 runMode=id;
 dailyDate=new Date().toISOString().slice(0,10);
 saveKey=id==='story'?'drenched.r12.':'drenched.r32.'+id+'.';
 bestKey=id==='story'?'drenched.best.':saveKey+'best.'+(id==='daily'?dailyDate+'.':'');
 const daily=id==='daily';
 $('venue').disabled=$('tour').disabled=daily;
 $('replay').textContent=id==='story'?'Replay ★':modes[id][0]+' ★';
 const last=stored(saveKey+'last');
 if(daily)$('venue').value=campaign[(Math.floor(Date.parse(dailyDate)/86400000)*7)%campaign.length];
 else if(last&&campaign.includes(+last)&&readSlot(+last))$('venue').value=last;
 else{
  // A missing or interrupted last-venue write must not strand valid slots.
  let newest=null;
  for(const n of campaign){
   const r=readSlot(n);
   if(r&&(!newest||(r.savedAt||0)>(newest.savedAt||0)))newest=r;
  }
  $('venue').value=newest?.level??0;
 }
 try{vault.setItem('drenched.mode',id)}catch{}
}
function replayMenu(){
 // Import completion badges from the existing per-venue best times.
 if(!wonBadge('FULL HOUSE')&&campaign.every(n=>cleared('story',n)))award('FULL HOUSE');
 const list=$('runs'),medals=$('medals');
 list.replaceChildren();medals.replaceChildren();
 for(const [id,[name,detail]] of Object.entries(modes)){
  const b=document.createElement('button'),desc=document.createElement('small');
  b.disabled=id==='plus'&&!plusReady();
  b.setAttribute('aria-pressed',id===runMode);
  b.textContent=name;
  desc.textContent=b.disabled?'Finish Hell to unlock.':detail;
  if(id==='plus'||id==='story')desc.textContent+='  '+campaign.filter(n=>cleared(id,n)).length+'/25';
  b.append(desc);
  b.onclick=()=>{
   configureRun(id);titleMenu();$('venue').onchange();$('replays').close();
   ($('continue').hidden?$('startBtn'):$('continue')).focus();
  };
  list.append(b);
 }
 let count=0;
 for(const [name,goal] of Object.entries(gallery)){
  const tile=document.createElement('div'),line=document.createElement('small'),got=wonBadge(name);
  if(got){tile.className='won';count++}
  tile.textContent=(got?'★ ':'☆ ')+name;line.textContent=goal;tile.append(line);medals.append(tile);
 }
 $('medalCount').textContent='Achievements  /  '+count+' of '+Object.keys(gallery).length;
 $('replays').showModal();
}
function replayAwards(){
 const medal={glass:'HANDLE WITH CARE',rush:'CLOSING TIME',fury:'STILL FUMING',daily:'REGULAR'}[runMode];
 if(medal)award(medal);
 if(stats.best>=5)award('HAPPY HOUR');
 if(stats.broken+(stats.tanksBurst||0)>=10)award('BAD TENANT');
 if(meltdowns>=3)award('I SAID NO');
 if(player.hp<=10)award('PHOTO FINISH');
 if(level===18&&stats.counters>=3)award('NO TIP');
 if(timedRun()&&secondsLeft()<5)award('OVERTIME');
 if((runMode==='story'||runMode==='plus')&&campaign.every(n=>cleared(runMode,n)))
  award(runMode==='story'?'FULL HOUSE':'SECOND ROUND');
}

let nextBackup=60,saved=null,restoring=false,lastCheck='',intro=false;
const chapterText=[
 ['08:05 / THE SPILL','The people taking bets are her old crew. Soak the three crew members on the raised stage. Storm the stairs or hit E at the northeast jukebox to lure them under the sprinklers. Tab marks the crew.'],
 ['09:12 / SPIN CYCLE','Coffee down her shirt. One clean top in the dryer. Press E at the northwest washer. Catch the basket on the west belt or collect it at the far end. Start the southeast dryer after the spin. Escape through the east exit.'],
 ['11:30 / SOUND CHECK','The band needs a replacement sound tech. Restore power in the northeast with E. Follow the set list with E. Bass in wardrobe, drums in the booth, lead up the rigging. Tab tracks the next stop. Exit behind the south stage.'],
 ['13:15 / STORE CREDIT','The band pays up in mall vouchers. Roxy can smell the espresso from here. E at Style opens the northwest stockroom. Food opens the kitchen stairs instead. Spray popcorn carts to bowl over security. Find the Toys override and flee through Staff.'],
 ['15:40 / ALL INCLUSIVE','The café is closed for a private seminar. The man with the headset has booked the whole bloody beach. Spray the west pump. Ride the flamingo with E or climb the boardwalk to the east dock. Steal the villa pass. Beat the Alpha or escape within 18 seconds of stealing it.'],
 ['17:55 / ONE LAST SET','The villa pass opens the Alpha’s gym. Sprint through Lockers with Shift. Spray the upstairs weight rack to reverse the treadmills. Hold the steam valve for four seconds to open the café.'],
 ['18:00 / GROUNDS FOR DIVORCE','The gym machine takes tokens. Across the street, The Daily Grind is still open. Derek has booked the rooftop for a live podcast. Deliver the west brew east in 42 seconds. Ride the bag conveyor or use the floor. Spray steam tanks for five seconds of heat. Keep 21 seconds to skip Derek after the loft mic.'],
 ['EPISODE TWO / ROXY’S DAY OFF','Mia texts from WeebCon. “The Supreme Moderator locked me on the cosplay stage. Bring water.” Win Star Panic with E or deploy the sprinkler with 8 and fire by LINK. Grab the catwalk badge. Press E at the southeast car to crash the parade.'],
 ['EPISODE TWO / 20:45','The WeebCon rescue is trending. A mansion full of influencers is streaming Mia’s location. Hunt the LIVE drone round the pool and studio. Optional dishes jam it for seven seconds and slow it permanently. Collect the tape. Climb either outside wing and press E at ERASE on the roof.'],
 ['EPISODE TWO / 21:30','Mia traced the stream to head office. HR needs a signed complaint. Roxy brought a pump. Spray lobby CCTV. E to grab the payslip and copy it in Payroll. Smash both shredders in Records. Shoot printers to jam cameras. Lift E up, X down.'],
 ['EPISODE TWO / 22:12','HR has cut off the water. Mia found the emergency override. Pick up the Big Fucking Geyser, aim through the glass and fire. Climb either filter tower. E flushes the opposite wing and opens the high crossing. Close the other valve. Press E on green at the centre vent.'],
 ['EPISODE THREE / 09:00','Mia bought two tickets. Roxy brought a ticking duck. Press B to equip it and right-click to detonate. Ride south and northwest with E. Chain slides within 13 seconds for health. Shoot inflatable chairs at hecklers and smash the aquarium glass. In phase three, ride the slide and rush the exit before his shield returns.'],
 ['EPISODE THREE / 16:00','Mia’s sister is getting married. Chadwick has the mic. Grab the champagne, hold Q to shake, then fire. Right-click to bounce a cork. Shoot the LIVE rig in the roses. Cross the choir balcony. Spray cake trolleys to launch them. Press E at the DJ booth and cover Mia on the dance floor. Follow the pink squares for a 2.5x boost. Dance on pink for three seconds during the mix to ditch Chadwick.'],
 ['EPISODE THREE / 18:45','Mia booked a surprise trip. Press E to check in, grab the pink case off the west carousel and scan at A7. Detour to the southeast lounge for a fast pass. It opens the express bridge at A7. Spray baggage carts to clear a lane. Missed boarding? Rebook southeast. Board in the first half of the B12 countdown on your first try to bypass the Captain.'],
 ['EPISODE THREE / DAY TWO','Seal both flooded holds with E. Start the pump north of the piano bar. Hold Z or aim to brace. Launch the west crew boat in the green, then launch east dead centre or soak the Admiral for a wider window. Rescue the laundry duck aft west for a wider escape window. Shoot a bar cart to send it rolling with the deck.'],
 ['EPISODE THREE / DAY THREE','Use the outer ramps west and east. E dives at pink arrows. Or replace Rave with four E taps on green at the drum kit above Thrash. Blast speakers on beat. Hold Z to ride the crowd north. Fire when the ticks turn green for double damage. Four consecutive beats clear projectiles. Earn four consecutive beats or two perfect dives to MUTE without fighting Catfish.'],
 ['MIDNIGHT / OFF THE RAILS','Climb the baggage ladder, pick a safe lane and hold Z through tunnels. Or take the east mail train and press E at TRANSFER during a tunnel. Vent the dining car before pressure bursts to bypass the conductor. Pull the brake.'],
 ['THE CEMETERY / ONE LAST ENCORE','Read the coffin. Ring Rose, Bat, Moon. Looking at a ghost freezes it. For a peaceful crossing, light VIGIL west of Rose with E and lead the first ghost there instead of ringing Bat. Finish at Moon. A peaceful crossing OR lighting three band memorials wins one revival in Hell. Ask Ash and Edgar.'],
 ['HELL HATH NO FURY','Break ANY TWO seals. Spray a connected path up the middle of the Styx from bank to bank. Cool the forge on the west heights. Or start the east drums with E and defend for ten seconds. Styx extends spray defence, forge shrinks lava, drums clear shots. Spray incoming fire and the glowing rune to backfire his spell.'],
 ['FÜKKEA / SOME ASSEMBLY REQUIRED','Take the hose at the entrance. Pick ONE bay with E. West opens the kitchen, east opens lighting. Deliver to the opposite dock. E boards a forklift. Drive with W/S, steer with the mouse or A/D. Ram racks or drive the bypasses. Space lifts and delivers LOAD. Find the meatballs for a lunch break exit past management.'],
 ['MATCH HQ / 99+ UNREAD',"Someone put Roxy back on the market. E pairs one identical profile across banks and starts the factory. Stop the other lines by matching, shooting vats or recalling live clones with E at the northeast MIRROR. Beat Cupid or make three flawless pairs and find BLOCK for a quiet DELETE."],
 ['FOUR MISSED CALLS / ONE GOOD BOY',"Julian kept Biscuit. Take either stair round the courtyard. Settle three arguments to open the penthouse. Spray Ash’s amps, put Dean on spin with E and use the cameras to expose Marcus. A receipt up the west stairs exposes Marcus instantly. Soak Julian or mute both phones, take Biscuit with E and escape through the flat’s fire stairs to the south entrance."],
 ['LIVE / SEASON ONE',"First vote picks the route. A enters the villa. B takes the east pier to the lagoon first. E at a coloured podium buys 60 votes. Hit buzzers in order, spray the villa cameras, follow the trophy from centre to west to east. Leave the vote alone and win first try for an instant elimination. Cut the live feed on the north stage."],
 ['B3 / PIRATE TV',"Steal the live feed. E at SWITCH chooses west or east. E at RIG starts the broadcast. Spray to boost and ram enemies ahead. Clear saboteurs and E to unjam. The west MIX loft stops jams and pulses. Grab the tape on stage. Escape by the southeast lift or start the northeast UPLINK and defend it for twelve seconds."],["AGENCY / AFTER HOURS", "Take the runway north to the raised control booth. E cuts the feed and opens the fire doors. Spray cameras before they call security. Find Nia, Jo, Tess and Rae with Tab. Press E nearby to send each to the south van. Stay close to speed up the escape. E at the van when all four are safe."]];
function readSlot(index){
 try{
  const r=JSON.parse(vault.getItem(saveKey+index));
  if(runMode==='daily'&&r?.day!==dailyDate)return null;
  // An old studio snapshot carries the old walls. Rebuild from the new
  // plan and restore each rescued woman instead of loading stale geometry.
  if(index===24&&r?.version===12&&r.player&&!r.stats?.studio){
   return {...r,refit:true};
  }
  if(index===23&&!r){
   const tv=JSON.parse(vault.getItem(saveKey+'manosphere'));
   if(tv?.inventory&1)return {version:12,level:23,inventory:tv.inventory,difficulty:tv.difficulty};
  }
  if(index===22&&!r){
   const ex=JSON.parse(vault.getItem(saveKey+'island'));
   if(ex?.inventory&1)return {version:12,level:22,inventory:ex.inventory,difficulty:ex.difficulty};
  }
  if(index===21&&!r){
   const hq=JSON.parse(vault.getItem(saveKey+'ex'));
   if(hq?.inventory&1)return {version:12,level:21,inventory:hq.inventory,difficulty:hq.difficulty};
  }
  if(index===20&&!r){
   const shop=JSON.parse(vault.getItem(saveKey+'dating'));
   if(shop?.inventory&1)return {version:12,level:20,inventory:shop.inventory,difficulty:shop.difficulty};
  }
  if(index===19&&!r){
   const train=JSON.parse(vault.getItem(saveKey+'warehouse'));
   if(train?.inventory&1)return {version:12,level:19,inventory:train.inventory,difficulty:train.difficulty};
  }
  if(index>=13&&index<=15&&r?.version===12&&r.player&&!r.stats?.tour)
   return {version:12,level:index,inventory:r.inventory,difficulty:r.difficulty};
  if(index>=10&&index<=12&&r?.version===12&&r.player&&!r.stats?.spillway)
   return {version:12,level:index,inventory:r.inventory,difficulty:r.difficulty};
  if([6,7,9].includes(index)&&r?.version===12&&r.player&&!r.stats?.overtime)
   return {version:12,level:index,inventory:r.inventory,difficulty:r.difficulty};
  if(index>=3&&index<=5&&r?.version===12&&r.player&&!r.stats?.chaos)
   return {version:12,level:index,inventory:r.inventory,difficulty:r.difficulty};
  if(index<=2&&r?.version===12&&r.player&&!r.stats?.openingActs)
   return {version:12,level:index,inventory:r.inventory,difficulty:r.difficulty};
  if([16,17,18].includes(index)&&r?.version===12&&r.player&&!r.stats?.descent)
   return {version:12,level:index,inventory:r.inventory,difficulty:r.difficulty};
  if([19,20,23].includes(index)&&r?.version===12&&r.player&&!r.stats?.detours)
   return {version:12,level:index,inventory:r.inventory,difficulty:r.difficulty};
  if([8,21,22].includes(index)&&r?.version===12&&r.player&&!r.stats?.offScript){
   return {version:12,level:index,inventory:r.inventory,difficulty:r.difficulty};
  }
  if(index===23&&r?.version===12&&r.player&&r.stats?.run===undefined){
   // The original convention's checkpoints refer to a different floor plan.
   return {version:12,level:index,inventory:r.inventory,difficulty:r.difficulty};
  }
  if(r?.version===12&&r.player&&((index>=16&&!r.stats?.revised)||(!jobs[index]&&!r.stats?.r20)||(jobs[index]&&!r.stats?.r19)))return {version:12,level:index,inventory:r.entryGear||1,difficulty:r.difficulty};
  if(r?.version===12&&r.level===index&&Number.isInteger(r.inventory)&&(r.inventory&1)&&r.inventory<8192)return r;
 }catch{}
 return null;
}
function saveRun(){
 if(player.hp<=0)return;
 const snap={version:12,savedAt:Date.now(),day:dailyDate,level,difficulty,inventory,entryGear,player,slot,tanks,cards,map,props,enemies,stats,
  clock,patience,rage,meltdowns,boosted,cacheOpen,secrets,arena,phase:activeTower?.x,chain,chainUntil};
 try{
  nextBackup=stats.elapsed+60;
  if(!vault.setItem(saveKey+level,JSON.stringify(snap))){
   // A quota failure leaves a newer session copy. Include its position in
   // exports without changing the last durable pointer.
   return false;
  }
  if(!vault.setItem(saveKey+"last",level))return false;
  $('saveNote').textContent=vault.warning||'Checkpoint saved in this browser';return true;
 }catch{$('saveNote').textContent='Saving unavailable in this browser'}
}
function restoreRun(r){
 if(!r.player)return;
 inventory=r.inventory;entryGear=r.entryGear;
 if(level===24&&r.refit){
  slot=r.slot;tanks=r.tanks;player.ammo=r.player.ammo;player.hp=r.player.hp;
  stats.cut=!!r.stats.cut;
  if(stats.cut){
   for(const row of map)for(let x=0;x<row.length;x++)if(row[x]==='X')row[x]='.';
   props.find(p=>p.mark==='UPLINK').mark='';planExit();
   for(const p of props)if(p.crew!=null&&r.props.some(old=>old.crew===p.crew&&old.sent)){
    p.mark='';p.sent=true;p.used=true;stats.safe++;
   }
  }
  tell('STUDIO REFIT / '+stats.safe+' SAFE');hud();return;
 }
 Object.assign(player,r.player);slot=r.slot;tanks=r.tanks;tanks[7]??=1;tanks[8]??=8;tanks[9]??=1;tanks[10]??=3;tanks[11]??=48;tanks[12]??=96;cards=r.cards;map=r.map;props=r.props;
 cos=Math.cos(player.dir);sin=Math.sin(player.dir);
 enemies.splice(0,enemies.length,...r.enemies);stats=r.stats;stats.band=-1;clock=r.clock;
 // Recast legacy checkpoints before reconnecting the personality journal.
 for(const e of enemies){
  if(level===0&&e.crew&&e.origin!==2){
   e.origin=2;
   if(e.type!==0)delete e.regular;
  }
  if(level===21&&e.extra)e.origin??=0;
 }
 // Reconnect saved rivals to the live journal after JSON breaks object identity.
 castByType.clear();
 for(const e of enemies)if(e.regular){
  const k=persona(e);
  e.regular.file=notes.grudges[k]??=e.regular.file;
  castByType.set(k,e);
 }
 // Resume with a fresh read, never an unseen queued shot.
 for(const e of enemies){
  e.order=null;e.returnAt=0;e.castAt=0;
  if(e.wind>0||e.rush>0){e.wind=e.rush=0;e.baitRun=false;e.wait=Math.max(.8,e.wait||0)}
  e.telling=e.wasAttacking=false;e.punishUntil=0;if(level===9)e.mark=null;
 }
 if(level===22||level===23)stats.target=null;
 if(level===12&&stats.mia){const b=enemies.find(a=>a.type===5);if(b?.phase===2)b.wait=Math.max(1,b.wait)}
 if(level===18&&stats.rain!=null)stats.rain=Math.max(stats.rain,clock+1.1);
 guardUntil=clock+.6;
 if(level>=12||(inventory&2048)){stats.slicks??=[];stats.pressure??=0;stats.vx??=0;stats.vy??=0}
 patience=r.patience;rage=r.rage||0;meltdowns=r.meltdowns;chain=r.chain;chainUntil=r.chainUntil;
 boosted=r.boosted;cacheOpen=r.cacheOpen;secrets=r.secrets;addPassage();arena=r.arena;
 cover.splice(0,cover.length,...props.filter(p=>p.durability!==undefined));
 guru=level===8||level===24?null:enemies.find(e=>e.type===(level>=13?3:level>=11?5:level>=9?3:level===7?6:4));activeTower=props.find(p=>p.tower&&p.x===r.phase);
 if(level===16)railFloor();
 if(level===17){
  // Old preview saves already have the same books and angel, without prompts.
  for(const a of props){
   if(a.id===309&&a.y===6.5)a.mark=a.x<23?'BASS':'DRUMS';
   if(a.id===310&&a.x===6.5&&a.y===39.5)a.mark='VOCALS';
  }
  if(guru.hp&&tile(guru.x,guru.y)!=='.')Object.assign(guru,{x:23.5,y:8.5});
 }
 if(level===18){
  for(const c of Object.keys(stats.hot))floors[c]=art.abyss[6];
  for(const c of Object.keys(stats.cold))floors[c]=art.abyss[7];
 }
 dryFloor();refreshCover();routeTime=0;if(level===24&&stats.cut)planExit();
 if(level===15){
  // A reloaded song starts a new downbeat. Re-arm any pending attacks.
  stats.streak=0;stats.lastHit=stats.drumBeat=undefined;
  for(const e of enemies)if(e.wind>0){e.wind=0;e.wait=.75}
 }
 if(level===15&&stats.drop)window.sfx.track("drop");
 else if(level<16&&arena&&guru.hp>0)window.sfx.track(level===14?'cruise':level===13?'airport':level===12?'wedding':level>=9?'review':level>=6?'studio':'apex');
 if(rage)window.sfx.resumeFury();
 bakeParapets();bakeLighting();
 tactics.boss=enemies.find(e=>principal(e)&&braced(e)&&bossWindow(e));
 tell('CHECKPOINT RESTORED');hud();
}
function records(){
 try{
  const best=vault.getItem(bestKey+$('venue').value+'.'+$('difficulty').value);
  const badges=Object.keys(gallery).filter(wonBadge);
  $('records').textContent=(best?'BEST '+best+'s   •   ':'')+'★ '+badges.length+'/'+Object.keys(gallery).length+'  •  '+modes[runMode][0]+(runMode==='daily'?' / '+dailyDate:'');
 }catch{}
}
$('difficulty').onchange=records;
function slotMenu(){
 records();
 saved=readSlot(Number($('venue').value));
 $('continue').hidden=!saved||$('startBtn').disabled;
 if(saveStatus())$('saveNote').textContent=saveStatus();
 if(saved)$('continue').textContent=saved.player?'CONTINUE / '+Math.floor(saved.player.hp)+' HP':'CONTINUE CAMPAIGN';
}
// The same time line drives captions, camera and sound. No game clock runs here.
const narration=["For six years I mixed sound at the Dive. Last night they fired me.","I cut the feed when some prick put the dressing room camera on the big screen.","Mia quit halfway through her set. Walked right off stage, still wearing their microphone.","We were meeting at eight. I'd get my last pay. She'd give back the mic.","I bought coffee with the change in my guitar case. Then this guy turns up.","I said no. He took the picture anyway.","Then I saw what they were doing with it.","They'd put a price on getting me to smile. And Mia's name was next.","That mic was still on. I hit record. First page of the Book of Burn."];
const opening=[
 [0,'FRIDAY   /   THE DIVE','ROXY',narration[0],'diary0.ogg',4],
 [6000,'23:48   /   CAMERA 04','ROXY',narration[1],'diary1.ogg',5],
 [12000,'23:49   /   DEAD AIR','ROXY',narration[2],'diary2.ogg',6],
 [18000,'SATURDAY   /   07:54','ROXY',narration[3],'diary3.ogg',7],
 [24000,'08:03   /   PARKING LOT','ROXY',narration[4],'diary4.ogg',0],
 [30000,'08:03   /   PARKING LOT','SELFIE GUY','Come on, give me a smile.','line6.ogg',1],
 [32900,'FIRST CONTACT','ROXY',narration[5],'diary5.ogg',1],
 [38900,'08:04   /   THE SPILL','ROXY','His elbow. My coffee. My only clean shirt.','brief-2.ogg',2],
 [41800,'PATIENCE DEPLETED','ROXY','I WANTED ONE FUCKING COFFEE!','line123.ogg',3],
 [45200,'THE DIVE   /   MAIN STAGE','ROXY','He ran inside. His mates put the selfie on the big screen.','brief-1.ogg',1],
 [49700,'LIVE   /   312 WATCHING','ROXY',narration[6],'diary6.ogg',5],
 [55700,'LIVE   /   884 WATCHING','ROXY',narration[7],'diary7.ogg',1],
 [61700,'REC   /   TAPE 01','ROXY',narration[8],'diary8.ogg',7],
 [67700,'08:05   /   FIRST WARNING','ROXY','Smile, dickhead. You’re about to go viral.','line326.ogg',8]
];
const durationMs=71900,film=$('film'),seenKey='drenched.soundcheck.seen';
let seen=false;
try{seen=!!vault.getItem(seenKey)}catch{}
const filmTime=t=>Math.floor(t/60)+':'+String(Math.floor(t)%60).padStart(2,'0');
function develop(el){
 if($('motion').checked||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 el.classList.remove('cut');void el.offsetWidth;el.classList.add('cut');
}
function readScript(title,rows,active,seek){
 const dialog=$('transcript'),list=$('scriptList');
 $('scriptTitle').textContent=title;
 list.replaceChildren();
 rows.forEach(([seconds,who,line],i)=>{
  const b=document.createElement('button'),label=document.createElement('b');
  label.textContent=filmTime(seconds)+' / '+who;
  b.append(label,line);
  if(i===active)b.setAttribute('aria-current','true');
  b.onclick=()=>{dialog.close();seek(i)};
  list.append(b);
 });
 dialog.onclose=()=>{if(!dialog.open)list.replaceChildren()};
 dialog.showModal();list.children[active].focus();
}
function showFilm(campaignStart){
 const reduced=$('motion').checked||matchMedia('(prefers-reduced-motion: reduce)').matches;
 const track=(file,bus,level=1)=>{
  const path='assets/audio/'+file;
  const sound=new Audio(typeof embedded==='undefined'?path:embedded[path]);
  window.sfx.media(sound,file.split('.')[0],bus,level);
  return sound;
 };
 const mic=micSignal();let taps=0;
 const theme=track('backwash.ogg','music',.23);
 theme.loop=true;
 const artUrl=mediaUrl('assets/pixel/soundcheck.jpg');
 const sounds=opening.map(([,,,,file])=>file&&track(file,file.endsWith('.ogg')?'voices':'effects'));
 const play=a=>a.play().catch(()=>{});
 const spill=track('splat.wav','effects',.48);
 let pos=0,last=0,shot=-1,paused=false,raf=0;
 $('menu').hidden=true;
 film.showModal();$('hold').focus();
 $('hold').textContent='Pause';$('meter').max=durationMs;
 function draw(){
  const i=opening.findLastIndex(c=>pos>=c[0]);
  const [start,stamp,who,line]=opening[i];
  const t=(pos-start)/((opening[i+1]?.[0]??durationMs)-start);
  if(shot!==i){
   sounds[shot]?.pause();spill.pause();shot=i;taps=0;
   if(i===7){spill.currentTime=0;if(!paused)play(spill)}
   const picture=opening[i][5],cell=picture%4,shotEl=$('shot');
   develop(shotEl);$('rewind').disabled=i===0;
   shotEl.classList.toggle('reveal',picture===8);
   shotEl.classList.toggle('broadcast',i>=9&&i<=11);
   shotEl.style.backgroundImage=picture>=4&&picture<8?'url("'+artUrl+'")':'';
   shotEl.style.backgroundPosition=picture===8?'center':(cell%2*100)+'% '+(cell>1?100:0)+'%';
   $('evidence').textContent=({0:'STAFF 07   /   FINAL SHIFT',1:'CAM 04   /   SIGNAL LOST',2:'MIA   /   PRIVATE CHANNEL',3:'MIA   •   See you at eight. Bring the book.',9:'LIVE   •   THE SMILE CHALLENGE',10:'BOUNTY   /   $500',11:'UP NEXT   /   MIA',12:'●   REC   /   THE BOOK OF BURN'})[i]||'';
   $('slate').textContent=stamp;$('speaker').textContent=who;$('words').textContent=line;
   $('speaker').style.backgroundColor=i===5?'#ffc651':'';
   if(sounds[i]){sounds[i].currentTime=0;if(!paused)play(sounds[i])}
  }
  if(i===2&&!paused&&taps<3&&pos-start>=4680+taps*355){
   mic.knock();taps++;$('evidence').textContent='MIA   /   '+'TAP '.repeat(taps);
  }
  const zoom=i===7?1.04+.21*Math.exp(-10*t):i===6||i===11?1.52-.23*t:i%2?1.04+.13*t:1.16-.12*t;
  $('shot').style.transform=reduced?'scale(1.035)':'scale('+zoom+') translateX('+(i===6||i===11?-8+3*t:0)+'%)';
  const stampTime=filmTime(pos/1000)+' / '+filmTime(durationMs/1000);
  if($('filmClock').textContent!==stampTime)$('filmClock').textContent=stampTime;
  $('meter').value=pos;
  theme.volume=.22*Number($('music').value)/100*Math.min(1,(durationMs-pos)/900);
 }
 function finish(){
  mic.close();cancelAnimationFrame(raf);
  for(const a of [theme,spill,...sounds])if(a)window.sfx.releaseMedia(a);
  document.removeEventListener('visibilitychange',visibility);
  film.close();
  for(const id of ['hold','forward','rewind','skip','filmScript'])$(id).onclick=null;
  film.onkeydown=film.oncancel=null;
  if(campaignStart){
   seen=true;try{vault.setItem(seenKey,'1')}catch{}
   story(0);
  }else{$('menu').hidden=false;$('filmBtn').focus()}
 }
 function tick(){
  const now=performance.now();pos+=now-last;last=now;
  if(pos>=durationMs)return finish();
  draw();raf=requestAnimationFrame(tick);
 }
 function pause(){
  paused=!paused;$('hold').textContent=paused?'Play':'Pause';
  if(paused){cancelAnimationFrame(raf);theme.pause();spill.pause();sounds[shot]?.pause()}
  else{
   play(theme);if(shot===7&&!spill.ended)play(spill);if(sounds[shot]&&!sounds[shot].ended)play(sounds[shot]);
   last=performance.now();tick();
  }
 }
 function visibility(){if(document.hidden&&!paused)pause()}
 function move(delta){
  const target=Math.max(0,shot+delta);
  if(target>=opening.length)return finish();
  pos=opening[target][0];theme.currentTime=pos/1000;last=performance.now();draw();
 }
 $('filmScript').onclick=()=>{
  if(!paused)pause();
  readScript('On the Record',opening.map(([ms,,who,line])=>[ms/1000,who,line]),shot,i=>move(i-shot));
 };
 $('hold').onclick=pause;$('skip').onclick=finish;
 $('rewind').onclick=()=>move(-1);$('forward').onclick=()=>move(1);
 film.oncancel=e=>{e.preventDefault();finish()};
 film.onkeydown=e=>{
  if(e.key===' '&&e.target===$('hold')){e.preventDefault();if(!e.repeat)pause()}
  if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();move(e.key==='ArrowRight'?1:-1)}
 };
 document.addEventListener('visibilitychange',visibility);
 play(theme);last=performance.now();tick();
}
$('filmBtn').onclick=()=>showFilm(false);
// The IDs here follow asset order. Campaign order moves the cemetery and Hell to the end.
const memories=[
 [
  "I know that stage. I laid every cable under it.",
  "Three of my old crew are taking bets. One of them taught me to solder."
 ],
 [
  "I left my shirt spinning here before work. My last pay slip's in the pocket.",
  "They washed the ink right off it. Lucky I write everything down."
 ],
 [
  "The band offered me a shift. I needed the money. I missed the noise.",
  "Then I heard my own voice coming through the monitors. Somebody was sampling my no."
 ],
 [
  "They paid me in mall vouchers. Guess whose face is on the bloody gift card?",
  "The girl at the till slipped me a delivery note. Beach resort. Private seminar."
 ],
 [
  "There's my picture, twelve feet high. How to turn a no into a yes.",
  "I want the bloke selling this course to explain it to me. Slowly. Underwater."
 ],
 [
  "The villa pass gets me into his gym. My old boss is on the members' wall.",
  "Six years without a raise. Apparently I bought that bastard a sauna."
 ],
 [
  "Derek wants my side of the story. He's already selling adverts in the middle of it.",
  "I promised myself one hot coffee today. He can interview the fucking steam."
 ],
 [
  "Mia missed our meeting. I thought she was angry I hadn't called.",
  "Then I heard her tapping our sound check through the mic. Three taps means help."
 ],
 [
  "I got Mia off that stage. Somebody posted the address of her sister's wedding.",
  "Every time we move, the map moves. Look up, Rox. It's following us."
 ],
 [
  "The stream belongs to the company that owns the Dive. My signature's on the release.",
  "I signed for a locker key. They cropped out the word locker."
 ],
 [
  "We sent the tape to every bar in town. Head office shut the water off.",
  "The night plumber left me his keys. His daughter's on that list too."
 ],
 [
  "Mia bought us two tickets. For ten whole minutes we were just idiots on a slide.",
  "Then her sister rang. Chadwick's selling tickets to the wedding. Front row costs extra."
 ],
 [
  "Mia's sister didn't ask me to stop the wedding. She asked me to stop the broadcast.",
  "There's a difference. I'm aiming for the camera. Mostly."
 ],
 [
  "Mia booked us a way out. Two seats, one suitcase, no forwarding address.",
  "My notebook's in that pink case. So is the only copy of the tape."
 ],
 [
  "Somebody paid the crew to sink our luggage. They got the wrong deck.",
  "There's a kid in a life jacket asking if I'm the captain. I said yes."
 ],
 [
  "Our old band got us backstage. For once, I wanted to hear the whole damn song.",
  "Then the screens lit up with Mia's address. Give me the sound desk."
 ],
 [
  "The train home was supposed to be quiet. Then the guard called me by my stage name.",
  "I haven't used that name since Julian. How the hell did he know it?"
 ],
 [
  "The last name in the book belongs to a band that died before I was born.",
  "Their fans kept the amps warm. We played the tape backwards. Something answered."
 ],
 [
  "He offered to erase every copy. All I had to do was sign for everybody.",
  "That's how this started. Nobody gets to sign for someone else. Not even me."
 ],
 [
  "The guard's delivery slip led to a warehouse. I found my old flat in aisle six.",
  "Same sofa. Same coffee stain. Even Biscuit's bloody chew marks. Somebody rebuilt my life."
 ],
 [
  "Every showroom is a dating profile. They're testing which lies get a second date.",
  "My account's been active for three years. I deleted it the night I met Julian."
 ],
 [
  "Four men sold my private messages. Julian threw in the spare keys.",
  "I could forgive the sofa. I can hear my dog barking behind that door."
 ],
 [
  "Biscuit's safe with Mia's sister. I volunteered for the show. Yes, really.",
  "They'll give me thirty seconds live if I win. I've got twenty seconds of tape."
 ],
 [
  "They cut me off after one word. So I followed the cable downstairs.",
  "Every bloke who paid for a copy is in this room. Lovely. One sound check."
 ],["A photographer offered four women paid work. Then he locked the doors.", "They're forcing them to work on webcams. Nia got a message out through the booking calendar."]];
// What Roxy wrote down after finding each physical clue.
const marginNotes=[
 "My old sound tech crossed my name out of the betting pool. Then he wrote Mia’s underneath. I taught him how to read a room.",
 "The laundry tag still has my staff number. Payroll says I never worked there. Keeping the shirt.",
 "There’s a breath before the sample. Mine. I recognise the click my front tooth makes on a mic.",
 "Someone scrawled a room number on the voucher. The cashier looked over her shoulder twice before handing it back.",
 "His seminar handout calls me a success story. He’s helpfully printed the names of all his sponsors on the back.",
 "Six monthly debits from the Dive. Same date as every unpaid overtime claim. Same amount down to the cent.",
 "My cup says ROXY. Underneath it the barista wrote ‘I heard the whole tape. I believe you.’ I’m keeping the sleeve.",
 "Three dents in the grille of Mia’s mic. Our old distress signal. We made it up the night the van broke down.",
 "A little red dot is moving away from the house. It’s tracking her phone, even with the app closed.",
 "Found the other half of the form. My signature sits right under ‘replacement locker keys cost five bucks’.",
 "The plumber circled his daughter’s name. I asked if I could keep it. He rang her first. See how easy that was?",
 "Mia kept both wristbands. One for the book, one for her sister. We used to do that at gigs we couldn’t afford.",
 "The bride crossed the broadcast clause out herself. There’s a second copy with her initials traced back in.",
 "Mia sewed a pocket into the lining. The tape fits exactly. She remembered I never trust the locks.",
 "The crew list has a price next to my bag. Somebody spent more trying to drown this book than I earned last year.",
 "Someone wrote ‘PLAY IT’ on the set list. Half the band signed. The other half asked who’s on the tape. Fair question.",
 "My old stage name was Feedback. Only four people called me that. The return address on this label is Julian’s.",
 "The coffin lid has three little dents in it. I knocked twice. Something inside finished the signal.",
 "His ledger has a column for permission. Every box is blank. I’m tearing the page out and leaving the names behind.",
 "The catalogue calls our old living room ‘Recently Single’. They got the wallpaper right. Biscuit never slept on that side.",
 "Every match lists the same source. A form I signed for a locker key six years ago. Full fucking circle.",
 "Biscuit’s adoption form has my thumbprint in gravy. Julian kept the pedigree. He always did like a piece of paper.",
 "The producer’s running order says ‘Roxy cries’ at 8:14. At 8:14 I was in the booth changing the password.",
 "On the back of the broadcast log, a dedication to a dead band. The date is tonight. Venue’s a cemetery.","Nia had booked every slot for the next month under one name. Nobody Else. They called it a scheduling error."];
const leads=[
 'STAFF ONLY / STAGE INPUTS','PAYROLL / WASH 07','STOLEN AUDIO / TRACK 03','DISPATCH / BEACHFRONT','SEMINAR / GUEST LIST','DIRECT DEBIT / THE DIVE',
 'ORDER 07 / PAID','MIA / THREE TAPS','LOCATION SHARING / ON','LOCKER 07 / SIGN HERE','NIGHT SHIFT / SPARE KEYS','WEDDING / FRONT ROW',
 'BRIDE / NO CAMERAS','BAG 07 / PRIORITY','SALVAGE / CASH OFFER','MONITOR 02 / LIVE','FEEDBACK / RETURN ADDRESS','SIDE B / PLAY IN REVERSE',
 'FINAL RELEASE / UNSIGNED','AISLE 06 / DISPLAY ONLY','ACCOUNT / STILL ACTIVE','BISCUIT / FRONT DOOR','LIVE SLOT / 30 SECONDS','B3 / PRIVATE SCREENING',"BOOKING 04 / HELP"];

const voiceovers=[
 "Three idiots on stage. I can take the stairs, or hit the jukebox and let the sprinklers do the encore.",
 "Start the washer, catch the basket and get to the dryer. I swear to God, if somebody took my machine…",
 "Power first. Then bass in wardrobe, drums in the booth, lead up the rigging. I should be getting paid for this.",
 "Stockroom or kitchen stairs? Either way, I need the override in Toys. Security gets the popcorn cart.",
 "Spray the west pump, ride the flamingo, steal the villa pass. Eighteen seconds to ditch the Alpha.",
 "Sprint through Lockers. Soak the weights upstairs, then hold the steam valve for four seconds. That counts as cardio.",
 "Forty-two seconds to get this brew across the café. Steam tanks buy me time. Derek, swallow the fucking microphone.",
 "Mia’s locked on the cosplay stage. Win Star Panic, grab the catwalk badge, then crash the parade with that car.",
 "They’re streaming Mia’s location. Drop the drone, grab the tape, get to the roof and hit erase.",
 "Soak the cameras. Copy my payslip in Payroll. Smash both shredders. Human Resources can file this under go fuck yourself.",
 "Grab the geyser and fire through the glass. Flush one tower, shut the other valve, then hit the vent on green.",
 "Ride both slides, south then northwest. When his shield drops, ride straight for the exit. Yes, the duck ticks.",
 "Shoot the live rig in the roses. Start the mix at the booth, cover Mia, dance on pink. Chadwick, sit down.",
 "Check in. Pink case off the west carousel. Scan at A seven, board at B twelve. I packed light. Thirteen weapons.",
 "Seal both holds. Pump by the piano bar. Launch the west boat on green, then nail the centre on the east one.",
 "Hit the speakers on the beat. Ride the crowd and dive at the pink arrows. Fuck, I love this band.",
 "Up the ladder. Stay low through tunnels. Vent the dining car before it blows, then pull the brake. Quiet carriage, my arse.",
 "Read the coffin. Ring Rose, Bat, Moon. Stare down the ghosts. Apparently the dead still need eye contact.",
 "Break two seals. Cool the forge and guard the drums. Spray his glowing rune to send that shit straight back.",
 "Grab the hose. Pick a bay, drive a forklift to the opposite dock. Space lifts the load. Shelving is optional.",
 "Match identical profiles across the banks. Then wreck the vats or recall the clones. Oh good, he comes in bulk.",
 "Three arguments to settle. Soak the amps, spin Dean, expose Marcus. Then I’m getting my fucking dog back.",
 "Buzzers in order. Soak the cameras. Chase the trophy from centre to west to east. Kill the feed on the north stage.",
 "Pick a route at the switch. Start the broadcast, keep the rig moving. Grab the tape and find the southeast lift.","Kill the feed upstairs. Find the crew and lead them to the van. If the alarm trips, get behind cover."];
const replyTimes=[2.2,4.43,5.8,5.25,5.1,6.23,5.12,2.32,2.54,4.43,3.15,5.75,5.71,6.45,3.05,5.45,5.82,5,3.93,6,5.51,5.39,5.64,4.28,4.94];
const cueTimes=[3.25,3.95,5.25,4.95,4.65,5.72,4.33,3.85,4.04,3.89,3.42,5.7,3.65,5.02,3.26,4.79,5.11,3.95,3.45,4.9,4.95,4.98,4.43,4.5,4.94];
const mediaUrl=path=>typeof embedded==='undefined'?(path==='assets/audio/episode24.ogg'?path+'?v=44b':path):embedded[path];
let stopBriefing=()=>{};
function briefing(n){
 stopBriefing();
 const view=$('venueShot'),button=$('briefPlay'),bar=$('briefBar');
 const voice=new Audio(mediaUrl('assets/audio/episode'+n+'.ogg'));
 $('briefClue').textContent=leads[n];
 window.sfx.media(voice,'episode'+n,'voices');
 const reduced=$('motion').checked||matchMedia('(prefers-reduced-motion: reduce)').matches;
 const text=voiceovers[n],split=text.lastIndexOf('. ')+1;
 const lines=[text.slice(0,split),text.slice(split).trim()];
 const poster=new Image();
 poster.src=mediaUrl('assets/pixel/cut'+n+'.webp');
 let raf=0,active=true,done=false,paused=true,cut=-1,last=0,elapsed=0,silent=false;
 function draw(){
  const i=elapsed<6?0:elapsed<12?1:elapsed<12+cueTimes[n]?2:3;
  if(i!==cut){
   cut=i;develop($('reel'));
   $('briefPrev').disabled=i===0;$('briefNext').disabled=i===3;
   // The middle chapters are contact sheets. Frame a single cell for each beat.
   if(i<2&&n>=6&&n<=18&&n!==13){
    const cell=({6:[0,1],7:[1,0],8:[1,2],9:[0,1],10:[0,2],11:[0,2],12:[0,1],
      14:[0,1],15:[0,3],16:[0,1],17:[0,3],18:[1,0]})[n][i];
    $('comic').style.backgroundSize='200% 200%';
    $('comic').style.backgroundPosition=(cell%2*100)+'% '+(cell>1?100:0)+'%';
   }
   $('briefScene').textContent=['ROXY / ON TAPE','FOLLOW THE LEAD','ENTRY POINT','WATCH OUT'][i];
   $('briefClue').hidden=i!==1;
   view.style.backgroundPosition=i===3?'center bottom':'center top';
  }
  const phrase=i<2?memories[n][i]:lines[+(elapsed>=12+replyTimes[n])];
  if($('briefLine').textContent!==phrase)$('briefLine').textContent=phrase;
  const progress=elapsed/20;
  view.hidden=i<2||!poster.naturalWidth;
  if(!reduced){
   $('comic').style.transform='scale('+(i===1?1.34-(elapsed-6)*.034:1.02+elapsed*.021)+')';
   view.style.transform='scale('+(i===2?1.26-progress*.2:1+progress*.12)+')';
  }
  const stamp=filmTime(elapsed)+' / 0:20';
  if($('briefClock').textContent!==stamp)$('briefClock').textContent=stamp;
  bar.value=progress;
 }
 function pause(){
  paused=true;voice.pause();cancelAnimationFrame(raf);button.textContent='Play';
 }
 function finish(){
  $('briefClock').textContent='0:20 / 0:20';
  $('briefPrev').disabled=false;$('briefNext').disabled=true;
  pause();done=true;elapsed=20;$('briefClue').hidden=true;bar.value=1;button.textContent='Replay';
  view.hidden=true;$('comic').style.transform='';
  $('briefScene').textContent='READY';$('briefLine').textContent=text;
 }
 function tick(){
  if(paused||!active)return;
  const now=performance.now();
  elapsed=silent||voice.error?elapsed+(now-last)/1000:voice.currentTime;last=now;
  if(elapsed>=20||voice.ended)return finish();
  draw();raf=requestAnimationFrame(tick);
 }
 function start(){
  if(done){elapsed=0;voice.currentTime=0;cut=-1;done=false}
  paused=false;button.textContent='Pause';last=performance.now();
  voice.play().catch(e=>{
   if(!active||paused)return;
   if(e.name==='NotAllowedError')pause();
   else silent=true;
  });
  tick();
 }
 const visibility=()=>{if(document.hidden&&!paused)pause()};
 document.addEventListener('visibilitychange',visibility);
 view.style.backgroundImage='url("'+poster.src+'")';
 $('briefNumber').textContent=String(campaign.indexOf(n)+1).padStart(2,'0')+' / 25';
 button.onclick=()=>paused?start():pause();
 const shots=[0,6,12,12+cueTimes[n]];
 function seek(delta){cue(shots[clamp((done?4:cut)+delta,0,3)])}
 $('briefScript').onclick=()=>{
  if(!paused)pause();
  const beats=[0,6,12,12+replyTimes[n]];
  const rows=[...memories[n],...lines].map((line,i)=>[beats[i],'ROXY',line]);
  readScript($('storyTitle').textContent,rows,beats.findLastIndex(t=>elapsed>=t),i=>cue(beats[i]));
 };
 function cue(seconds){
  elapsed=seconds;
  done=false;voice.currentTime=elapsed;last=performance.now();cut=-1;
  button.textContent=paused?'Play':'Pause';draw();
 }
 $('briefPrev').onclick=()=>seek(-1);$('briefNext').onclick=()=>seek(1);
 $('chapter').onkeydown=e=>{
  if(e.key==='Escape')$('back').click();
  else if(e.key==='ArrowLeft'||e.key==='ArrowRight')seek(e.key==='ArrowLeft'?-1:1);
  else return;
  e.preventDefault();
 };
 $('briefSkip').onclick=finish;
 stopBriefing=()=>{
  active=false;pause();window.sfx.releaseMedia(voice);
  document.removeEventListener('visibilitychange',visibility);
  view.hidden=true;view.removeAttribute('style');$('comic').style.transform='';
  $('briefScript').onclick=$('briefPrev').onclick=$('briefNext').onclick=$('chapter').onkeydown=null;
  button.onclick=$('briefSkip').onclick=null;stopBriefing=()=>{};
 };
 start();
}
// Indexed by venue ID, including the detour on the way to the cemetery.
const dispatches=[
 ['MIA  /  DRAFT, 07:56','Rox, I know you needed that job. I saw you turn the camera off. Six years behind that desk and you didn’t even hesitate.'],
 ['LAUNDRY  /  MISSED CALL','Your manager came for the shirt. Said it was company property. I told him the shirt could come and collect itself.'],
 ['THE BAND  /  CASH GIG','Our engineer walked out over a sample they made us play. Can you get here by eleven? Bring your own headphones.'],
 ['BASS PLAYER  /  VOICE NOTE','Sorry about the vouchers, Feedback. They docked our whole fee when you pulled that sample. I’d have pulled it too.'],
 ['CASHIER  /  BACK OF THE VOUCHER','I used to work the resort desk. He plays your clip, pauses it right after you say no, then sells the next ten seconds.'],
 ['GYM RECEPTION  /  INTERNAL','If anyone asks, the sauna was a staff donation. Do NOT show them the direct debit forms.'],
 ['DEREK  /  GUEST RELEASE','Could you sound a bit more upset on the second take? Our sponsor’s a divorce lawyer.'],
 ['MIA  /  UNSENT','I took a shift at the con. Thought I could cover your rent until we got your pay. They recognised the mic.'],
 ['MIA  /  FAMILY CHAT','My sister just sent me a screenshot of her front door. She took it off somebody else’s phone.'],
 ['HR  /  SIX YEARS AGO','Welcome to the Dive, Roxy! Sign once for your locker. Keep the yellow copy. You’ll never need it.'],
 ['NIGHT SHIFT  /  22:07','I heard the recording. My daughter’s the one asking where the camera is. She says you can use her name. I left the gate open.'],
 ['MIA  /  TWO DAY PASSES','We used to sneak in through the pump room. Today I paid. If you tell anyone about this I’ll deny it.'],
 ['THE BRIDE  /  PRIVATE','Dad practised this dance in the kitchen for six months. He’ll do it for me. He won’t do it for strangers.'],
 ['MIA  /  GATE CHANGE','The groom can keep the honeymoon upgrade. My sister gave us the tickets. She’s taking Dad fishing.'],
 ['TRANSFER DESK  /  BAG 07','Your case was diverted to the ship before boarding. Odd thing is, somebody bought it a cabin.'],
 ['STAGE MANAGER  /  CREW PASS','The lifeboat crew dropped your bag at the stage door. We can give you a clean channel. Whose voices are on that tape?'],
 ['MIA  /  QUIET CARRIAGE','I saw you reach for the fader and stop. You were right. We’ve only asked one of them.'],
 ['LINER NOTES  /  SIDE B','The first recording they stole was a band’s last gig. The singer asked for silence. They sold the encore at his funeral.'],
 ['MIA  /  PRIVATE CHANNEL','He’s put every stolen recording on one desk. If you open that channel, everyone hears it. Can you still hear me?'],
 ['DELIVERY NOTE  /  FEEDBACK','Customer supplied floor plan and spare key. Distress sofa to match photograph. Dog hair charged separately.'],
 ['QUALITY CONTROL  /  AISLE SIX','Our testers preferred the version where Roxy apologises. Please remove the other version from all showrooms.'],
 ['JULIAN  /  17 MISSED CALLS','I only lent them the keys, Rox. And before you start, the dog signed his own release. There’s a paw print.'],
 ['MIA  /  GREEN ROOM','Thirty seconds. Read the names of the men who paid. Leave the women off it. I’ve got the dog and the stopwatch.'],
 ['PRODUCER  /  INCIDENT REPORT','First word broadcast before emergency cut was “Payroll”. Legal wants to know how she got the invoices.'],["NIA  /  BOOKING REQUEST", "We came for a catalogue shoot. Security took our phones. We can get ourselves out if you open the fire doors. The producer’s cable runs through our booth."]];
function story(index){
 $('dispatch').textContent=dispatches[index][0];
 $('message').textContent=dispatches[index][1];
 intro=true;
 (notes.visited??={})[index]=true;inkBook();
 $('chapter').hidden=false;$('menu').hidden=true;
 $('chapter').firstElementChild.classList.toggle('expo',index>=7);
 comicPanel($('comic'),index);
 $('time').textContent=chapterText[index][0];
 $('storyTitle').textContent=levelNames[index];
 $('storyText').textContent=chapterText[index][1];
 briefing(index);$('chapter').scrollTop=0;$('enter').focus({preventScroll:true});
}
$('continue').onclick=()=>{
 saved=readSlot(+$('venue').value);
 if(!saved){slotMenu();return}
 restoring=true;
 $('startBtn').click();
};
$('enter').onclick=e=>{stopBriefing();intro=false;$('chapter').hidden=true;begin(e)};
$('back').onclick=()=>{stopBriefing();intro=restoring=false;$('chapter').hidden=true;$('menu').hidden=false};
function comicPanel(el,index){
 el.style.backgroundImage='url('+(index===24?mediaUrl('assets/pixel/agency.webp'):index===23?art.conComic:index===22?art.tvComic:index===21?art.exComic:index===20?art.dateComic:index===19?art.storeComic:index===16?art.railComic:index===17?art.graveComic:index===18?art.hellComic:index===15?art.gig:index===14?art.liner:index===13?art.terminal:index===12?art.wedding:index===11?art.summer:index===10?art.works:index===9?art.karen:index===8?art.mia:index===7?art.episode:index===6?art.coffee:art.chapters)+')';
 el.style.backgroundSize=index>=13?'cover':index>=6?'200% 200%':'200% 300%';
 el.style.aspectRatio=index===24?'16/9':index>=6?'1':'1.5';
 el.style.backgroundPosition=index>=6?'0% 0%':(index%2*100)+'% '+(Math.floor(index/2)*50)+'%';
}
function stop(title='PAUSED',end=false){
  if(!playing)return;
  endBurn();challenge=null;
  for(const id of ['burnNote','taunt'])$(id).hidden=true;
  if(ride){ride=null;$('lift').hidden=true;window.sfx.track('office')}
  if(!end)saveRun();
  $('radio').hidden=$('snap').hidden=$('continue').hidden=true;
  playing=false;restart=end;held=focus=locked=fallback=false;
  cancelAnimationFrame(raf);keys.clear();
  if(document.pointerLockElement===canvas)document.exitPointerLock();
  window.sfx?.stopMusic(end);
  $('menu').hidden=false;$('menu').className='overlay';$('hud').hidden=true;
  $('home').hidden=false;$('tour').hidden=!end;
  $('heading').textContent=title;
  $('brief').textContent=end?(title==='WIPED OUT'?'Take another run. Your starting gear is restored.':'Finally. A cappuccino. Almost five seconds of peace.'):'Health '+player.hp+'   /   '+spec().name+'   /   '+player.ammo+' left';
  $('pauseTask').textContent=end?'':zone(player.x,player.y)+'   /   '+currentHint();
  scorecard(end,end&&title!=='WIPED OUT');
  $('choice').hidden=!end;
  $('menu').querySelector('section').scrollTop=0;
  if(end)advance=title==='WIPED OUT'?level:campaign[campaign.indexOf(level)+1]??-1;
  if(title==='NO REP'){
    $('venue').value='6';$('brief').textContent='Leg day survived. Try The Daily Grind across the street.';
  }
  if(title==='CAFFEINATED'){
    $('venue').value='7';$('brief').textContent='Episode Two / Mia needs a lift from WeebCon.';credits();
  }
  $('sip').style.backgroundSize=level>=13?'cover':'';
  if(title==='LAST STOP')$('venue').value='19';
  if(title==='DEPLATFORMED'){
    $('venue').value=advance;
    $('menu').hidden=true;$('ending').hidden=false;
    $('sip').style.backgroundImage='url('+art.conComic+')';
    $('credits').textContent=stats.aired?'PIRATE TV / LEAKED LIVE':'PIRATE TV / '+(guru.hp?'APEX STILL TALKING':'APEX OFF AIR');
    $('brief').textContent='Next stop / One Last Encore';window.sfx.ending(535);
  }
  if(title==='CANCELLED'){
    $('venue').value='24';
    $('menu').hidden=true;$('ending').hidden=false;
    $('sip').style.backgroundImage='url('+art.tvComic+')';
    $('credits').textContent='OFF AIR / '+stats.retakes+' RETAKES';
    $('brief').textContent='Follow the cable / Negative Space';window.sfx.ending(507);
  }
  if(title==='ALL ABOARD'){
    $('venue').value='23';$('brief').textContent='NIA / All four safe. We traced the studio feed to the convention in B3.';
  }
  if(title==='GOOD BOY'){
    $('venue').value='22';
    $('menu').hidden=true;$('ending').hidden=false;
    $('sip').style.backgroundImage='url('+art.exComic+')';
    $('credits').textContent='BISCUIT / HOME SAFE';
    $('brief').textContent='Next stop / Influencer Island';window.sfx.ending(479);
  }
  if(title==='UNMATCHED'){
    $('venue').value='21';
    $('menu').hidden=true;$('ending').hidden=false;
    $('sip').style.backgroundImage='url('+art.dateComic+')';
    $('credits').textContent='ACCOUNT DELETED / '+stats.badDates+' BAD DATES';
    $('brief').textContent='Next stop / The Ex Factor';window.sfx.ending(451);
  }
  if(title==='FULLY ASSEMBLED'){
    $('venue').value='20';
    $('menu').hidden=true;$('ending').hidden=false;
    $('sip').style.backgroundImage='url('+art.storeComic+')';
    $('credits').textContent='FÜKKEA / '+stats.broken+' RACKS DOWN';
    $('brief').textContent='Next stop / Terms and Conditions';window.sfx.ending(421);
  }
  if(['LAST STOP','ENCORE FROM HELL','DECAF'].includes(title)){
    if(level===17)$('venue').value='18';
    $('brief').textContent=['Next stop / Some Assembly Required','Hell is open. Coffee is downstairs.','One cup. No refunds.'][level-16];
    $('menu').hidden=true;$('ending').hidden=false;
    $('sip').style.backgroundImage='url('+[art.railComic,art.graveComic,art.hellComic][level-16]+')';
    $('credits').textContent=['REQUEST STOP / MIDNIGHT','ENCORE / HELL ANSWERED','DRENCHED / END OF THE LINE'][level-16];
    if(level===16)window.sfx.ending(383);
    else curtainCall();
  }
  if(title==='SOUND OFF'){
    $('venue').value='16';
    $('brief').textContent=stats.beatHits+' synced hits / '+stats.bestBeat+' beat streak / '+stats.perfect+' perfect dives';
    $('menu').hidden=true;$('ending').hidden=false;
    $('sip').style.backgroundImage='url('+art.gig+')';
    $('credits').textContent='FEEDBACK / '+stats.bestBeat+' BEAT STREAK';window.sfx.ending(371);
  }
  if(title==='SHIP HAPPENS'){
    $('venue').value='15';
    $('brief').textContent='Two boats launched. All passengers accounted for. Except the prawns.';
    $('menu').hidden=true;$('ending').hidden=false;
    $('sip').style.backgroundImage='url('+art.liner+')';
    $('credits').textContent='MV MISTAKE / ABANDONED';window.sfx.ending(351);
  }
  if(title==='CLEARED FOR TAKEOFF'){
    $('venue').value='14';
    $('brief').textContent='Gate B12 / '+Math.ceil(stats.seconds)+' seconds left / '+(stats.delays||0)+' missed departures';
    $('menu').hidden=true;$('ending').hidden=false;
    $('sip').style.backgroundImage='url('+art.terminal+')';
    $('credits').textContent='DR 021 / BOARDING COMPLETE';window.sfx.ending(331);
  }
  if(title==='JUST DRENCHED'){
    $('venue').value='13';
    $('brief').textContent='The happy couple escaped. The best man is still buffering.';
    $('menu').hidden=true;$('ending').hidden=false;
    $('sip').style.backgroundImage='url('+art.wedding+')';$('sip').style.backgroundPosition='100% 100%';
    $('credits').textContent='JUST DRENCHED / '+(stats.finishes||0)+' FINISHERS / MIA SNAPPED '+stats.mia.snaps+'X';
    $('lastLine').textContent='Roxy  /  “Where are we flying?”';window.sfx.ending(291);
  }
  if(title==='ALL DRY'){
    $('venue').value='12';
    $('brief').textContent='Flamingo impounded. Two wedding invitations. No plus ones.';
    $('menu').hidden=true;$('ending').hidden=false;
    $('sip').style.backgroundImage='url('+art.summer+')';$('sip').style.backgroundPosition='100% 100%';
    $('credits').textContent='WET AND WILD / SAVE THE DATE';
    $('lastLine').textContent='Mia  /  “I got us matching wedding invitations!”';window.sfx.ending(247);
  }
  if(title==='HIGH PRESSURE'){
    $('venue').value='11';
    $('brief').textContent='Water restored. City engineers have several questions.';
    $('menu').hidden=true;$('ending').hidden=false;
    $('sip').style.backgroundImage='url('+art.works+')';$('sip').style.backgroundPosition='100% 100%';
    $('credits').textContent='WATER WORKS / PRESSURE RESTORED';
    $('lastLine').textContent='Mia  /  “I said turn it a QUARTER turn.”';window.sfx.ending(253);
  }
  if(title==='RESIGNED'){
    $('venue').value='10';
    $('brief').textContent=(stats.panes||0)+' panes smashed. Two shredders retired. One chair missing.';
    $('menu').hidden=true;$('ending').hidden=false;
    $('sip').style.backgroundImage='url('+art.karen+')';$('sip').style.backgroundPosition='100% 100%';
    $('credits').textContent='HR / COMPLAINT RESOLVED';
    $('lastLine').textContent='“I’m taking the chair.”';window.sfx.ending(216);
  }
  if(title==='OFFLINE'){
    $('venue').value='9';
    $('brief').textContent='Feed cut. '+(stats.shattered||0)+' ice statues shattered. Mia is off the map.';
    $('menu').hidden=true;$('ending').hidden=false;
    $('sip').style.backgroundImage='url('+art.mia+')';$('sip').style.backgroundPosition='100% 100%';
    $('credits').textContent='UNSUBSCRIBED / 0 VIEWERS';
    $('lastLine').textContent='“Mia, I’m keeping the pool.”';
    window.sfx.ending(189);
  }
  if(title==='MIA RESCUED'){
    $('venue').value='8';
    $('brief').textContent='Mia is safe. Next stop, Unsubscribed. Cut the livestream.';
    $('menu').hidden=true;$('ending').hidden=false;
    $('sip').style.backgroundImage='url('+art.episode+')';$('sip').style.backgroundPosition='100% 100%';
    $('credits').textContent='PERMANENTLY BANNED / MIA RESCUED';
    $('lastLine').textContent='“Mia! Get in the car. We’re leaving!”';
    window.sfx.ending(168);
  }
  if(title==='HIGH TIDE'){
    $('venue').value='5';$('brief').textContent='Next stop, No Rep. Grab the Super Soaker in Cardio.';
  }
  if(title==='SOLD OUT'){
    $('venue').value='4';$('brief').textContent='Next stop, Splash Damage. Find the washer in pool maintenance.';
  }
  if(title==='ENCORE'){
    $('venue').value='3';$('brief').textContent='Next stop, Retail Therapy. Find the Balloon Bazooka in Toys.';
  }
  if(title==='CLEAN GETAWAY'){
    $('venue').value='2';
    $('brief').textContent='Next stop, Backstage Pass. Restore power in the northeast.';
  }
  if(title==='BAR CLEARED'){
    $('venue').value='1';
    $('brief').textContent='Next stop, Spin Cycle. Start the northwest washer with E.';
  }
  $('replay').hidden=!end;
  if(end){
    if(runMode==='daily'){
     advance=-1;$('venue').value=level;
     if(title!=='WIPED OUT')$('brief').textContent='Daily Double / '+dailyDate+' / '+levelNames[level];
    }
    if(title!=='WIPED OUT')try{
      if(runMode!=='daily'&&title==='ALL ABOARD')vault.setItem(saveKey+'manosphere',JSON.stringify({inventory,difficulty}));
      if(runMode!=='daily'&&title==='GOOD BOY')vault.setItem(saveKey+'island',JSON.stringify({inventory,difficulty}));
      if(runMode!=='daily'&&title==='UNMATCHED')vault.setItem(saveKey+'ex',JSON.stringify({inventory,difficulty}));
      if(runMode!=='daily'&&title==='FULLY ASSEMBLED')vault.setItem(saveKey+'dating',JSON.stringify({inventory,difficulty}));
      let committed=true;
      if(advance>=0&&!readSlot(advance)?.player)committed=vault.setItem(saveKey+advance,JSON.stringify({version:12,savedAt:Date.now(),level:advance,inventory,difficulty,ward:level===17&&!!(stats.requiem||stats.choir===3)}));
      if(advance>=0&&committed)committed=vault.setItem(saveKey+'last',advance);
      if(!committed)throw Error();
      vault.removeItem(saveKey+level);$('saveNote').textContent=runMode==='daily'?'Daily cleared':advance>=0?'Next venue unlocked':level===23?'Convention closed':level===22?'Show cancelled':level===21?'Biscuit rescued':level===20?'Account deleted':level===19?'Warehouse complete':'Campaign complete';
    }catch{$('saveNote').textContent='Saving unavailable'}
    slotMenu();
  }
  $('startBtn').focus({preventScroll:true});
  $('startBtn').textContent=!end?'RESUME':advance>=0&&advance!==level?'NEXT LEVEL':'PLAY AGAIN';

}
$('venue').onchange=()=>{
  $('saveNote').textContent='';slotMenu();advance=-1;$('report').hidden=true;
  $('brief').textContent=Number($('venue').value)>=16?['E ladder or mail / Z duck','Ritual / Bells / Vigil','Two seals of three / Cool the Styx','E operate • Space forks • H fire hose','E pair • Spray vats or recall at MIRROR','Spray amps • E wash and expose • Rescue Biscuit','E rig vote and buzz • Spray cams • Hold trophy • E cut feed','E switch / start • Spray rig to boost • E tape • Lift SE or uplink NE','E cut feed • Tab locate crew • E guide • Van south'][Number($('venue').value)-16]:$('venue').value==='15'?'Feedback / E dive • Z crowd surf • Shoot on green':$('venue').value==='14'?'Ship Happens / Z brace • E operate • Tab map':$('venue').value==='13'?'Final Call / E check in • Tab flight map':$('venue').value==='12'?'Wedding / C champagne • Hold Q to shake • Right-click cork':$('venue').value==='11'?'Wet and Wild / B duck, right-click to pop, E slide':$('venue').value==='10'?'Water Works / Grab the BFG straight ahead.':$('venue').value==='9'?'Corporate Culture / Lift E up, X down':$('venue').value==='8'?'Unsubscribed. Smash the three dishes in any order.':$('venue').value==='7'?'Notice Me, Senpai! Find Mia on the cosplay stage.':$('venue').value==='6'?'Grounds for Divorce. Find the hydrant in the west roastery.':$('venue').value==='5'?'Grab the Super Soaker. Sprint through the west marker with Shift.':$('venue').value==='4'?'Head west to the tiki bar. Find the washer in pool maintenance.':$('venue').value==='3'?'Trip either alarm with E, then climb to Toys.':$('venue').value==='2'?'Restore power northeast. E operates the sound desk.':$('venue').value==='1'?'Start the northwest washer with E.':'Soak the stage crew. Tab marks your targets.';
  $('startBtn').textContent='START LEVEL';
};
$('startBtn').onclick=event=>{
  if(restart&&!restoring){
    const n=Number($('venue').value);
    if(!seen&&n===0&&runMode==='story'&&!$('menu').className)showFilm(true);
    else story(n);
    return;
  }
  begin(event);
};
function begin(event){
  captureX=event.clientX;captureY=event.clientY;
  if(playing)return;
  if(restart){
    if(restoring&&saved.difficulty!==undefined)$('difficulty').value=saved.difficulty;
    carry=restoring?saved.inventory:advance===Number($('venue').value)?(advance===level?entryGear:inventory):1;
    if(['plus','glass','daily'].includes(runMode))carry=8191;
    const ward=restoring?saved.ward:advance===18&&(level===17?(stats.requiem||stats.choir===3):stats.ward);
    reset();
    if(level===18)stats.ward=!!ward;
    if(restoring)try{restoreRun(saved)}catch{
      restoring=false;restart=true;titleMenu();
      $('saveNote').textContent='Cannot resume. Use Settings → Saves to recover a checkpoint.';return;
    }
    nextBackup=stats.elapsed+60;
    updateRules();
    restoring=false;
  }
  playing=true;
  $('menu').hidden=true;$('hud').hidden=false;
  try{canvas.requestPointerLock()?.catch(()=>{fallback=true})}
  catch{fallback=true}
  try{window.sfx?.init();window.sfx?.playMusic('level')}catch{}
  count=0;fpsStart=last=performance.now();raf=requestAnimationFrame(loop);
};
document.addEventListener('pointerlockchange',()=>{
  if(document.pointerLockElement===canvas){
    if(!playing)return document.exitPointerLock();
    locked=true;lockTime=performance.now();fallback=false;
  }else if(locked)stop();
});
document.addEventListener('pointerlockerror',()=>{fallback=true});
window.addEventListener('blur',()=>stop());
window.addEventListener('pagehide',()=>{if(playing)saveRun()});
document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
document.addEventListener('mousemove',e=>{
  if(!playing||ride||stats.slide||stats.dive || (!locked && !(fallback && e.buttons)))return;
  // Ignore the cursor warp Chromium can emit when capturing the pointer.
  if(locked && e.movementX===-captureX && e.movementY===-captureY)return;
  if(locked && performance.now()-lockTime<180 && Math.hypot(e.movementX,e.movementY)>100)return;
  const rate=.00023*Number($('sense').value)*(focus?.61:1);
  sway=clamp(sway-e.movementX*.055,-6,6);
  lift=clamp(lift-e.movementY*.035,-3,3);
  player.dir+=e.movementX*rate;
  player.pitch=clamp(player.pitch-e.movementY*rate*($('invert').checked?-1:1),-.62,.62);
});
canvas.onwheel=e=>{e.preventDefault();
  if(duel){
    const rows=$('burnRows').children;rows[duel.selected].classList.remove('chosen');
    duel.selected=(duel.selected+(e.deltaY>0?1:-1)+rows.length)%rows.length;
    rows[duel.selected].classList.add('chosen');return;
  }
  if(playing&&!ride&&!stats.slide&&!swap)for(let i=1;i<=weapons.length;i++){
    const next=(slot+i*(e.deltaY>0?1:-1)+weapons.length)%weapons.length;
    if(inventory&1<<next){select(next);break}
  }};
canvas.oncontextmenu=e=>e.preventDefault();
canvas.onmousedown=e=>{
  if(duel){if(e.button===0)answerBurn(duel.selected);else if(e.button===2)pickFight();return}
  if(!playing||ride||stats.slide||stats.dive||stats.driving)return;
  if(e.button===0 && (locked || fallback)){held=true;fire()}
  if(e.button===2&&slot===11){cork();return}
  if(e.button===2&&slot===10){for(const a of balloons)if(a.duck)a.lifeLeft=0;return}
  if(e.button===2)focus=true;
};
window.addEventListener('mouseup',e=>{
  if(e.button===0)held=false;
  if(e.button===2)focus=false;
});
document.addEventListener('keydown',e=>{
  if(!playing)return;
  const key=e.key.toLowerCase();
  if(key==='j'){if(!e.repeat){stop();showBook()}return}
  if(key==='g'){
    if(!e.repeat&&!ride&&!stats.slide&&!stats.dive&&!stats.driving&&!stats.parade&&!stats.bird)pickFight();
    return;
  }
  if(duel){
    if(e.repeat)return;
    if(key==='escape'){pickFight();return}
    if(key==='t')hotMic();
    else if(key==='r')cutIn();
    else if(key==='v')chainBurn();
    else if(key==='f'&&patience===100)answerBurn(-1);
    else if(/^[1-5]$/.test(key))answerBurn(+key-1);
    else if(key==='enter')answerBurn(duel.selected);
    else if('wasd'.includes(key))keys.add(key);
    return;
  }
  if(key==='tab'&&$('toggleMap').checked){
    e.preventDefault();
    if(!e.repeat&&!ride&&!stats.slide&&!stats.dive){
     if(keys.has('tab'))keys.delete('tab');else keys.add('tab');
    }
    return;
  }
  keys.add(key);
  if((ride||stats.slide||stats.dive)&&key!=='escape'){if(key==='tab')e.preventDefault();return}
  if(liftAccess()&&(key==='e'||key==='x')){keys.delete(key);if(!e.repeat)board(key==='e'?1:-1);return}
  if(key==='tab')e.preventDefault();
  if(key==='e'&&!e.repeat&&level===11&&nearSlide()){keys.delete(key);startSlide(nearSlide());return}
  if(key==='e'&&level===4&&nearbyStation()){keys.delete(key);if(!e.repeat)rideBird();return}
  if(key==='e'&&jobs[level]&&nearbyStation()){keys.delete(key);if(!e.repeat)stationUse();return}
  if(level===8&&key==='e'){keys.delete(key);if(!e.repeat)eraseTape();return}
  if(level===24&&key==='e'){keys.delete(key);if(!e.repeat)agencyUse();return}
  if(level===23&&key==='e'){keys.delete(key);if(!e.repeat)conUse();return}
  if(level===22&&key==='e'){keys.delete(key);if(!e.repeat)tvUse();return}
  if(level===21&&key==='e'){keys.delete(key);if(!e.repeat)exUse();return}
  if(level===20&&key==='e'){keys.delete(key);if(!e.repeat)dateUse();return}
  if(level===19&&key==='e'){keys.delete(key);if(!e.repeat)storeUse();return}
  if(stats.driving&&key===' '){e.preventDefault();if(!e.repeat)forks();return}
  if(key==='h'&&!stats.driving)select(12);
  if(key==='e'&&level>=16){keys.delete(key);if(!e.repeat)endUse();return}
  if(key==='e'&&level===15){keys.delete(key);if(!e.repeat)festUse();return}
  if(key==='e'&&level===14){keys.delete(key);if(!e.repeat)shipUse();return}
  if(key==='e'&&level===13){keys.delete(key);if(!e.repeat)airportUse();return}
  if(key==='e'&&level===12){keys.delete(key);if(!e.repeat)takeDeck();return}
  if(key==='e'&&!e.repeat&&level===9){keys.delete(key);paperLeak();return}
  if(key==='e'&&!e.repeat&&level===7&&cards===3&&!stats.parade){
   const car=props.find(a=>a.task==='RIDE');
   if(Math.hypot(player.x-car.x,player.y-car.y)<1.4&&clearLine(player,car)){
    keys.delete(key);startParade(car);return;
   }
  }
  if(key==='e'&&!e.repeat)arcade();
  if(key==='escape')stop();
  if(key==='b')select(10);
  if(key==='c')select(11);
  if(key==='0')select(9);
  if(key==='1'||key==='2'||key==='3'||key==='4'||key==='5'||key==='6'||key==='7'||key==='8'||key==='9')select(Number(key)-1);
  if(key==='r')reload();
  if(key===' '){held=true;if(!e.repeat)fire()}
  if(key==='f'&&!e.repeat)snap();
  if(key==='f3'&&!e.repeat){e.preventDefault();$('fps').hidden=!$('fps').hidden}
});
document.addEventListener('keyup',e=>{
  if(e.key==='Tab'&&$('toggleMap').checked)return;
  keys.delete(e.key.toLowerCase());
  if(e.key===' ')held=false;
});
const acts=[[0,1,2,3,4,5,6],[7,8,9,10],[11,12,13,14,15],[16,19,20,21,22,24,23],[17,18]];
const campaign=acts.flat();
$('sense').oninput=()=>{$('value').textContent=($('sense').value/10).toFixed(1)+'×'};
$('replay').onclick=replayMenu;
configureRun(stored('drenched.mode')||'story');
// Campaign order differs from asset order. Use the same comic crops as intros.

function updateRules(){
 $('rules').textContent=runMode==='story'?balance[+$('difficulty').value].hint:modes[runMode][1];
}
function titleMenu(){
 if(!restart){window.sfx.stopMusic(true);restart=true}
 $('menu').className='';$('heading').textContent='DRENCHED';
 $('report').hidden=$('home').hidden=true;
 $('choice').hidden=$('tour').hidden=$('replay').hidden=false;
 $('menu').querySelector('section').scrollTop=0;
 $('startBtn').textContent='START LEVEL';
 $('saveNote').textContent='';
 advance=-1;slotMenu();updateRules();
}
$('home').onclick=titleMenu;
function browse(page){
 const list=$('cards');list.replaceChildren();
 const strip=$('tourProgress');strip.replaceChildren();
 for(const [i,b] of [...$('acts').children].entries())b.setAttribute('aria-pressed',i===page);
 let cleared=0;
 for(const n of campaign){
  let best;
  try{best=vault.getItem(bestKey+n+'.'+$('difficulty').value)}catch{}
  if(best)cleared++;
  const segment=document.createElement('i');
  segment.className=n===+$('venue').value?'current':best?'cleared':'';
  strip.append(segment);
  if(!acts[page].includes(n))continue;
  const button=document.createElement('button'),image=document.createElement('span');
  // Use the comic artwork here. The cut sheets belong to the narrated reel.
  comicPanel(image,n);
  image.style.aspectRatio='16/9';
  // Six venues share a 2x3 sheet. Other comics are 2x2 or standalone covers.
  if(n<=12||n>=14&&n<=18){
   image.style.backgroundSize='200% auto';
   if(n>=14)image.style.backgroundPosition='0% 19%';
  }
  else image.style.backgroundPosition='center 26%';
  button.dataset.cleared=!!best;
  const label=document.createElement('small'),name=document.createElement('strong');
  const state=readSlot(n);
  label.textContent=String(campaign.indexOf(n)+1).padStart(2,'0')+' / '+
    (state?.player?'SAVE '+Math.ceil(state.player.hp)+' HP':best?'BEST '+best+'s':state?'CARRY GEAR':page===4?'FINALE':'NEW RUN');
  name.textContent=levelNames[n];
  button.append(image,label,name);button.setAttribute('aria-current',n===+$('venue').value);
  button.onclick=()=>{
    $('picker').close();$('venue').value=n;titleMenu();$('venue').onchange();
    ($('continue').hidden?$('startBtn'):$('continue')).focus();
  };
  list.append(button);
 }
 $('progress').textContent=cleared+' / 25 cleared on '+$('difficulty').selectedOptions[0].textContent;
}
['I • Coffee','II • Viral','III • Away','IV • Exes','Encore'].forEach((title,i)=>{
 const b=document.createElement('button');b.textContent=title;b.onclick=()=>browse(i);$('acts').append(b);
});
$('tour').onclick=()=>{browse(acts.findIndex(a=>a.includes(+$('venue').value)));$('picker').showModal()};
$('creditBtn').onclick=()=>$('staff').showModal();
$('picker').addEventListener('keydown',e=>{
 const inActs=e.target.parentElement===$('acts');
 const container=inActs?$('acts'):$('cards');
 const all=Array.from(container.children),index=all.indexOf(e.target);
 if(index<0)return;
 const cols=inActs?1:getComputedStyle(container).gridTemplateColumns.split(' ').length;
 const step={ArrowLeft:-1,ArrowRight:1,ArrowUp:-cols,ArrowDown:cols}[e.key];
 if(step){e.preventDefault();all[clamp(index+step,0,all.length-1)].focus()}
});
$('options').onclick=()=>{$('prefState').textContent=saveStatus();$('prefs').showModal()};
for(const b of document.querySelectorAll('[data-close]'))b.onclick=()=>b.closest('dialog').close();
const prefKey='drenched.preferences.17';
const controls=[...$('prefs').querySelectorAll('input'),$('difficulty')];
function preferences(save){
 for(const id of ['voices','music','effects'])$(id+'Level').value=$(id).value+'%';
 document.body.classList.toggle('opaque',$('opaque').checked);
 if(!$('soundText').checked)$('soundCue').textContent='';
 if(!$('toggleMap').checked)keys.delete('tab');
 document.body.classList.toggle('largeText',$('largeText').checked);
 document.body.classList.toggle('reduced',$('motion').checked);
 updateRules();
 if(save)try{if(!vault.setItem(prefKey,JSON.stringify(Object.fromEntries(controls.map(el=>[el.id,el.type==='checkbox'?el.checked:el.value])))))throw Error();$('prefState').textContent='Settings saved'}catch{$('prefState').textContent='Session only • export your settings'}
}
function setPrefs(data){
 for(const el of controls){
  if(el.type==='checkbox')el.checked=data[el.id]??(el.id==='periodic'||el.id==='motion'&&matchMedia('(prefers-reduced-motion: reduce)').matches);
  else el.value=data[el.id]??(el.id==='difficulty'?'1':el.defaultValue);
  if(el.id==='difficulty'&&el.selectedIndex<0)el.value=1;
  el.oninput?.();
 }
 preferences(false);records();
}
for(const el of controls)el.addEventListener('input',()=>preferences(true));
window.addEventListener('storage',e=>{
 if(!e.key||e.key.startsWith('drenched.')){
  $('saveNote').textContent='Saves changed in another tab • reload before continuing';
  if(!playing&&restart)slotMenu();
 }
});
$('defaults').onclick=()=>{setPrefs({difficulty:$('difficulty').value});preferences(true)};
let prefs={};
try{prefs=JSON.parse(vault.getItem(prefKey))||{}}catch{}
setPrefs(prefs);
function checkpointLabel(r){
 if(!r)return 'No checkpoint';
 const time=r.savedAt?new Date(r.savedAt).toLocaleString():'Earlier build';
 return r.player?Math.ceil(r.player.hp)+' HP  /  '+Math.floor(r.stats.elapsed||0)+'s  /  '+time:'Venue unlocked  /  '+time;
}
function saveStatus(){
 const key=saveKey+$('venue').value;
 return vault.warning||(vault.recovered.has(key)?'Recovered previous checkpoint':vault.bad.has(key)?'Damaged checkpoint • import a backup':vault.recovered.size?'Recovered a previous save copy':vault.bad.size?'Some damaged records were skipped':'');
}
function showSaves(){
 const n=+$('venue').value,key=saveKey+n;
 const current=readSlot(n),raw=vault.previousSlot(key),prior=raw&&JSON.parse(raw);
 const fresh=prior&&(runMode!=='daily'||prior.day===dailyDate);
 $('slotTitle').textContent=modes[runMode][0]+'  /  '+levelNames[n];
 $('currentSlot').textContent=checkpointLabel(current);
 $('previousSlot').textContent=fresh?checkpointLabel(prior):'No earlier checkpoint';
 $('rollBack').disabled=!fresh||vault.recovered.has(key);
 $('undoImport').disabled=!vault.previous;
 $('storageState').textContent=saveStatus()||'Browser saves active • export before moving devices.';
 $('savePreview').hidden=true;$('saveFile').value='';
 if(!$('saves').open)$('saves').showModal();
}
$('openSaves').onclick=showSaves;
$('exportSave').onclick=()=>{
 try{
  const file=new Blob([vault.encode(vault.snapshot())],{type:'application/json'});
  const a=document.createElement('a');a.href=URL.createObjectURL(file);
  a.download='Drenched-'+new Date().toISOString().slice(0,19).replace(/:/g,'-')+'.json';
  a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000);
  $('storageState').textContent='Backup prepared • check your downloads.';
 }catch{$('storageState').textContent='Export failed. Keep this window open.'}
};
function previewSave(message,action){
 $('savePreview').hidden=false;$('saveSummary').textContent=message;
 $('applySave').onclick=()=>{
  try{
   action();playing=false;restart=true;
   $('applySave').disabled=true;location.reload();
  }catch{
   $('savePreview').hidden=true;
   $('storageState').textContent='Could not apply. Check storage space and other tabs. Export before reloading.';
  }
 };
 $('cancelSave').onclick=()=>{$('savePreview').hidden=true;$('saveFile').value=''};
 $('cancelSave').focus();
}
$('rollBack').onclick=()=>{
 const key=saveKey+$('venue').value,previous=vault.previousSlot(key);
 if(!previous)return;
 previewSave('Return to this earlier checkpoint? The current one becomes the previous copy.',()=>{
  if(!vault.setItem(key,previous)||!vault.setItem(saveKey+'last',$('venue').value))throw Error();
 });
};
function previewProfile(text,label){
 const {data,time}=vault.decode(text);
 const slots=Object.keys(data).filter(k=>vault.slot.test(k));
 const names=[...new Set(slots.map(k=>levelNames[+vault.slot.exec(k)[1]]))];
 const badges=Object.keys(data).filter(k=>k.startsWith('drenched.badge.')).length;
 previewSave(label+' • '+new Date(time).toLocaleString()+'\n'+slots.length+' venue saves • '+badges+' badges'+
  (names.length?'\n'+names.join(' / '):'')+'\nReplace all Drenched progress, Book of Burn and settings? This reloads the game. Your current profile becomes the undo copy.',()=>vault.replace(data));
}
$('undoImport').onclick=()=>{try{previewProfile(vault.previous,'Before import')}catch{$('storageState').textContent='Undo copy unavailable'}};
$('chooseSave').onclick=()=>{$('saveFile').value='';$('saveFile').click()};
$('saveFile').onchange=async()=>{
 const f=$('saveFile').files[0];if(!f)return;
 $('savePreview').hidden=true;
 try{
  if(f.size>16*1024*1024)throw Error();
  const text=await f.text();
  if($('saves').open&&$('saveFile').files[0]===f)previewProfile(text,'Import backup');
 }catch{$('storageState').textContent='Invalid, damaged or incompatible backup. No changes made.'}
};

function titleSpray(){
 const spray=$('spritz'),brush=spray.getContext('2d');
 let timer=0;
 function frame(){
  timer=0;
  if($('menu').hidden||$('menu').className||document.querySelector('dialog[open]')||$('motion').checked||matchMedia('(prefers-reduced-motion: reduce)').matches||document.hidden){
   brush.clearRect(0,0,spray.width,spray.height);return;
  }
  const height=360,width=Math.round(height*innerWidth/innerHeight);
  if(spray.width!==width||spray.height!==height){spray.width=width;spray.height=height}
  brush.clearRect(0,0,width,height);
  const time=performance.now()/1000;
  for(let i=0;i<52;i++){
   const t=(i*.618+time*(.22+i%4*.07))%1;
   brush.fillStyle=i%3?'#daffff85':'#44eaffab';
   brush.fillRect(width*(.38+(i*.317)% .6)-t*22,height*t,1,1+i%3);
  }
  timer=setTimeout(frame,40);
 }
 const refresh=()=>{clearTimeout(timer);frame()};
 new MutationObserver(refresh).observe($('menu'),{attributes:true,attributeFilter:['hidden','class']});
 const blocker=new MutationObserver(refresh);
 for(const el of document.querySelectorAll('dialog'))blocker.observe(el,{attributes:true,attributeFilter:['open']});
 document.addEventListener('visibilitychange',refresh);
 $('motion').addEventListener('input',refresh);$('defaults').addEventListener('click',refresh);frame();
}
titleSpray();
// Measure only while the menu is visible. System fallback faces vary widely,
// and a select's scrollWidth does not reveal a truncated selected option.
function bindMenuFit(){
 const menu=$('menu'),heading=$('heading'),choice=$('choice'),panel=heading.parentElement;
 const pen=document.createElement('canvas').getContext('2d');
 function fit(){
  if(menu.hidden||menu.classList.contains('overlay'))return;
  heading.style.removeProperty('--fit');
  choice.classList.remove('stacked');
  const fields=Array.from(choice.querySelectorAll('select'));
  for(const field of fields)field.style.removeProperty('font-size');
  const width=choice.clientWidth;
  if(!width)return;
  const size=parseFloat(getComputedStyle(heading).fontSize);
  // Include the rotated box, italic overhang, stroke and shadow.
  const extent=heading.getBoundingClientRect().width+.24*size;
  if(extent>width)heading.style.setProperty('--fit',size*width/extent+'px');
  const labels=fields.map(field=>{
   const css=getComputedStyle(field);
   pen.font=css.fontWeight+' '+css.fontSize+' '+css.fontFamily;
   return {field,size:parseFloat(css.fontSize),text:pen.measureText(field.selectedOptions[0]?.label||'').width};
  });
  // Reserve space for native arrows and padding, even with classic scrollbars.
  if(labels.some(({field,text})=>text+40>field.clientWidth)){
   choice.classList.add('stacked');
   for(const {field,size,text} of labels){
    if(text+40>width)field.style.fontSize=Math.max(11,size*(width-40)/text)+'px';
   }
  }
 }
 new ResizeObserver(fit).observe(panel);
 new MutationObserver(fit).observe($('rules'),{childList:true});
 choice.addEventListener('change',fit);
 window.addEventListener('resize',fit);
 document.fonts.ready.then(fit);
 fit();
}
bindMenuFit();
// Keep one looping stream outside the combat mixer. On restrictive browsers,
// unlock it during a real menu gesture without delaying a new game.
function titleMusic(){
 const track=new Audio(),button=$('themeButton'),volume=$('music');
 track.preload='none';track.loop=true;
 track.src=mediaUrl('assets/audio/title.ogg');
 let enabled=true,blocked=false,frame=0,pending=false;
 const visible=()=>!document.hidden&&!$('menu').hidden&&!$('menu').className&&
  !$('film').open&&!$('book').open&&$('chapter').hidden&&$('ending').hidden;
 function label(){
  const live=enabled&&!track.paused&&volume.valueAsNumber>0;
  button.textContent=live?'PAUSE THEME':'PLAY THEME';
  button.setAttribute('aria-pressed',String(live));
 }
 function sync(){
  const here=visible();
  const goal=here&&enabled?volume.valueAsNumber*.0065:0;
  cancelAnimationFrame(frame);
  if(!goal&&(document.hidden||!volume.valueAsNumber||track.paused)){
   track.pause();track.volume=0;label();return;
  }
  if(goal&&track.paused&&!pending&&!blocked){
   track.volume=0;pending=true;
   track.play().then(()=>{pending=false;label()},e=>{
    pending=false;blocked=e.name!=='AbortError';label();
    if(e.name==='NotSupportedError')button.textContent='NO AUDIO';
   });
  }
  const start=performance.now(),from=track.volume;
  function fade(now){
   const t=clamp((now-start)/(goal?380:145),0,1);
   track.volume=from+(goal-from)*t;
   if(t<1)frame=requestAnimationFrame(fade);
   else if(!goal){track.pause();label()}
  }
  frame=requestAnimationFrame(fade);label();
 }
 button.onclick=()=>{
  if(!volume.valueAsNumber){$('options').click();volume.focus();return}
  enabled=track.paused||!enabled;blocked=false;sync();
 };
 function unlock(e){
  if(!visible()||!enabled||!track.paused||e.target===button||e.target.closest?.('#filmBtn,#startBtn,#continue,#bookBtn'))return;
  blocked=false;sync();
 }
 for(const event of ['pointerdown','keydown','click'])document.addEventListener(event,unlock,true);
 const watch=new MutationObserver(sync);
 for(const id of ['menu','film','book','chapter','ending'])
  watch.observe($(id),{attributes:true,attributeFilter:['hidden','class','open']});
 volume.addEventListener('input',sync);
 $('defaults').addEventListener('click',sync);
 document.addEventListener('visibilitychange',sync);
 window.addEventListener('pagehide',()=>{cancelAnimationFrame(frame);track.pause()});
 window.addEventListener('pageshow',sync);
 sync();
}
titleMusic();
prepare().then(()=>{
  $('startBtn').disabled=$('replay').disabled=false;$('tour').disabled=runMode==='daily';slotMenu();
  $('startBtn').textContent='START GAME';
}).catch(err=>{
  $('brief').style.display='block';
  $('brief').textContent='Could not load the bar. Check the asset files and refresh.';
  console.error(err);
  $('startBtn').textContent='RETRY LOADING';$('startBtn').disabled=false;$('startBtn').onclick=()=>location.reload();
});
})();
