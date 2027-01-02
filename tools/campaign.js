// Assisted routing test. No normal ammo, damage, aim or audio coverage.
window.sfx=new Proxy(window.sfx,{get:(a,k)=>k==='beat'?()=>null:()=>false});
$('venue').value=0;$('difficulty').value=0;reset();playing=true;
Object.assign(window,{
 logbook:[],steps:0,issues:[],frames:0,
 inspect:()=>[level,playing,advance,$('venue').value,Math.round(player.x*10)/10,Math.round(player.y*10)/10,cards,currentHint(),guru&&[guru.hp,guru.phase,guru.locked,arena],$('heading').textContent,Math.round(clock)],
 points:()=>props.filter(a=>!a.used&&(a.mark||a.station||a.task||a.ship||a.terminal||a.id===25||a.slide||a.memo)).map(a=>[a.mark||a.station||a.task||a.ship||a.terminal||a.memo||a.id,a.x,a.y,a.bit]),
 tick:(n=1)=>{for(let j=0;j<n&&playing;j++){
 player.hp=100;if(ride)travel(.05);else update(.05);
 steps++;
 if(tile(player.x,player.y)!=='.'&&!stats.dive&&!stats.slide)throw Error('player in wall '+inspect());
 if(steps%25===0){for(const e of enemies)if(e.hp>0&&!e.used&&tile(e.x,e.y)!=='.')issues.push([level,e.type,e.x,e.y]);}
 if(steps%130===0){render();frames++;if(screenZ.some(v=>!(v>0&&isFinite(v))))throw Error('depth')}
 }},
 use:()=>{document.dispatchEvent(new KeyboardEvent('keydown',{key:'e'}));keys.clear();tick()},
 draw:()=>{cos=Math.cos(player.dir);sin=Math.sin(player.dir);render();frames++},
 next:()=>{
 if(playing||advance!==campaign[campaign.indexOf(level)+1]||Number($('venue').value)!==advance||!readSlot(advance))throw Error('handoff '+inspect());
 logbook.push(inspect());carry=inventory;let ward=level===17&&(stats.requiem||stats.choir===3);reset();if(level===18)stats.ward=!!ward;playing=true;draw();return [inspect(),points()]},
 kill:()=>{for(let i=0;i<5;i++)for(const a of [...enemies])if(a.hp>0&&!principal(a)&&!a.node&&!a.echo&&!a.drone){soak(a,500,3)}},
 obj:p=>typeof p==='string'?props.find(a=>!a.used&&[a.station,a.task,a.mark,a.memo,a.ship,a.terminal].includes(p)):typeof p==='number'?props.find(a=>a.id===p&&!a.used):Array.isArray(p)?{x:p[0],y:p[1]}:p,
 go:(target,r=.82)=>{
 let p=obj(target);if(!p)throw Error('missing '+target);
 kill();tick();if(!playing)return;
 let tries=0;
 while(playing&&tries++<12){
 const X=player.x,Y=player.y,idx=128*256+128,prev=new Int32Array(65536),q=[idx];prev.fill(-1);prev[idx]=idx;
 const xy=i=>[X+((i&255)-128)*.25,Y+((i>>8)-128)*.25];
 const blocked=props.filter(a=>!a.used&&!a.sent&&!a.parcel&&!a.spirit&&!a.luggage&&(a.id<66||a.id>67)&&a.r>=0);
 for(const e of enemies)if(!e.used&&e.hp>0)blocked.push({x:e.x,y:e.y,r:.17});
 let end=-1,best=Infinity,bxy;
 for(let i of q){
 let [x,y]=xy(i),d=Math.hypot(x-p.x,y-p.y);
 if(d<best){best=d;bxy=[x,y]}
 if(d<r&&clearLine({x,y},p)){end=i;break}
 for(let offset of [1,-1,256,-256]){
 const t=i+offset;if(prev[t]!==-1||!(t&255)||(t&255)===255)continue;
 let [u,v]=xy(t);if(tile(u-.18,v-.18)!=='.'||tile(u+.18,v-.18)!=='.'||tile(u-.18,v+.18)!=='.'||tile(u+.18,v+.18)!=='.'||zAt(u,v)-zAt(x,y)>.255||blocked.some(a=>(a.x-u)**2+(a.y-v)**2<(a.r+.18)**2))continue;
 prev[t]=i;q.push(t);
 }}
 if(end===-1)throw Error('no route '+[p.x,p.y,best,...bxy]+' '+inspect());
 const path=[];while(end!==idx){path.push(end);end=prev[end]}
 for(let i of path.reverse()){
 const [x,y]=xy(i);player.dir=Math.atan2(y-player.y,x-player.x);
 move(player,x-player.x,y-player.y,.18);keys.clear();
 if(steps%20===0)kill();tick();
 if(!playing)return;
 if(Math.hypot(player.x-x,player.y-y)>.16)break
 }
 if(Math.hypot(p.x-player.x,p.y-player.y)<r&&clearLine(player,p)){player.dir=Math.atan2(p.y-player.y,p.x-player.x);draw();return}
 }
 throw Error('stuck '+[p.x,p.y]+' '+inspect())},
 act:p=>{go(p,1.12);if(playing)use()},
 smash:a=>{go(a,1.55);crumble(a,100);tick()},
 finish:()=>{go(25);tick();return next()}
});act('JUKEBOX');window.finish()
act('WASH');tick(225);go('BASKET');act('DRY');window.finish()
act('POWER');for(let i of stats.sequence)act(['BASS','DRUM','LEAD'][i]);window.finish()
act('STYLE');act('EXIT');window.finish()
smash(obj('PUMP'));act('RIDE');tick(80);go('DOCK');go('PASS',1.14);window.finish()
go('RUN',1.2);keys.add('w');keys.add('shift');tick(1);keys.clear();smash(obj('RACK'));go('HOLD',1.8);tick(95);window.finish()
go('BREW');go([32,20]);go('SERVE');go('MIC');window.finish()
go(130,.6);if(!(inventory&128))throw Error('no sprinkler');
go('LINK',2);sprinkler();tick(34);go('BADGE');act('RIDE');tick(75);go(25)
window.battle=()=>{for(let i=0;i<22&&playing&&guru.hp>0;i++){kill();for(let a of enemies)if(a.node&&a.hp>0)soak(a,500,3);if(activeTower)hitTower(100);soak(guru,500,3);tick(10)}return inspect()}
battle();if(playing)go(25);next()
{let a=props.find(p=>p.aircast);crumble(a,99);go(a,1.14);go([30,10]);act('ERASE');window.finish()}
window.liftUp=()=>{let f=floorAt(player);act(landing[f].map(k=>k+.5));tick(65);if(floorAt(player)!==f+1)throw Error('failed lift')}
for(let a of cover.filter(p=>p.security&&floorAt(p)===0))smash(a)
liftUp();act('PAYSLIP');act('COPY');liftUp();for(let a of cover.filter(p=>p.shred))smash(a)
liftUp();for(const p of cover.filter(p=>p.pane&&floorAt(p)===3))crumble(p,99);go(25);battle();window.finish()
smash(cover.find(p=>p.x===21.5&&p.y===35.5));act('WEST');go([21,18],2);act('EAST');go('VENT',1.1);for(let i=0;i<200&&!ventReady();i++)tick();use();go(25);battle();window.finish()
window.chuteRun=i=>{act(props.filter(a=>a.slide)[i]);tick(32)}
chuteRun(0);chuteRun(1);smash(cover.find(p=>p.tank));go([38,18],1.5);go(25);battle();chuteRun(3);battle();window.finish()
smash(cover.find(p=>p.radioRig));act([24.5,19.5]);tick(195);go([34,10],1.8);soak(guru,500,3);for(let p of cover.filter(a=>a.dj))crumble(p,100);battle();window.finish()
act('CHECK IN');go([27.5,32.5],2);go([11.5,30.5],.55);for(let i=0;i<430&&!stats.bag;i++){if(terminalNear()?.id===191)use();tick()}act('A7');go([28,8],3);act('B12');next()
act('DUCK');act('PORT');act('STBD');act('PUMP');go('CREW',1.5);battle();tick(35)
window.sail=s=>{for(let j=0;j<12&&playing&&obj(s);j++){go(s,1.5);for(let i=0;i<26&&Math.abs(stats.roll)>.32;i++)tick();use()}}
sail('CREW');sail('ESCAPE');next()
for(let s of ['THRASH','RAVE']){go(s,1.1);for(let i=0;i<100&&!tight(festBeat());i++)tick();use();tick(24)}act('MUTE');next()
act(props.find(a=>a.mark==='CLIMB'&&a.y>40));act('LEFT');act('HATCH');act('VENT');act('BRAKE');next()
act('WEST');act(props.find(a=>a.mark==='DRIVE'&&a.x<30));for(let a of props.filter(a=>a.rack&&a.y>20))topple(a)
window.truck=eval('('+go.toString().replaceAll('.18','.34')+')')
truck('LOAD',1.5);forks();truck('DOCK',1.5);forks();use();go('EXIT',1.2);battle();act('EXIT');next()
act(props.find(a=>a.profile===0&&!a.side));go([40,38],1.5);act(props.find(a=>a.profile===0&&a.side));go([28.5,41.5],.48);player.dir=-Math.PI/2;draw();trace(0,-1);uncover();act('BLOCK')
for(let i of [1,2])for(let a of props.filter(a=>a.profile===i)){go([28,32],2);act(a)}act('DELETE');next()
for(let a of props.filter(p=>p.rig)){go(a,2);ampShot()}exHit(enemies[0],500);go([15,37],2);act('WASH');exHit(enemies[1],500);act('RECEIPT');go([28,27],3);act('PROOF');go([31,27],3);act('MUTE');act('MUTE');act('BISCUIT');go([29,27],2);go([14,36],2);go([30.5,56.5],2);next()
if(currentHint().includes('NaN'))throw Error('bad hint')
// The vote is stochastic even after using the bot farm. Follow the winning pier.
act('A');tick(255);act('BUZZ 1');act('BUZZ 2');act('BUZZ 3');tvHit(enemies[0],500)
for(let k=0;k<2;k++){
 const r=stats.round
 if(r===1){
  if(!stats.reverseShow)go([27.5,45.5],2)
  act(props.find(p=>p.poll===1&&!p.side));tick(250)
  for(let p of props.filter(p=>p.cam)){go(p,3);tvShot()}
 }else if(r===2){
  if(stats.reverseShow){go([54.5,49.5],1);go([54.5,25.5],1);go([44,25],2)}
  else{go([28,35],3);go([17,26],2)}
  tick(250)
  for(let i=0;i<9&&stats.live==='trial';i++){go(trophySpot().map(k=>k+.5),1.5);tick(82)}
 }else throw Error('wrong island round '+inspect())
 tvHit(enemies[r],500)
 if(stats.round===r)throw Error('trial unfinished '+inspect())
}
go([28,20],3);go('CUT',1.4);battle();act('CUT');next()
go([24,16],3);act('UPLINK');act('NIA');act('JO');saveRun();{let snap=readSlot(24);reset();restoreRun(snap)}go([26,33],3);act('TESS');act('RAE');go([26,33],3);go('VAN',1.25);tick(400);use();next()
act('RIG');conShot();for(let i=0;i<120&&stats.run===1;i++){kill();tick(25)}go([30,32],3);act('TAPE');act('UPLINK');tick(250);next()
act('RITUAL');act('ROSE');go([23,31],3);act('BAT');act('MOON');go('PORTAL',1.6);battle();act('PORTAL');next()
go([25,37],3);go('FORGE',3);for(let i=0;i<12;i++)forgeSpray();go([29,29],2);act('BLAST');tick(205);go([27,14],2);battle();act('COFFEE')
if(logbook.length!==24||playing||$('heading').textContent!=='DECAF'||issues.length)throw Error('campaign failure')
;[logbook.map(a=>a[0]),inspect(),steps,frames,issues.length]
