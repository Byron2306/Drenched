// Staged timing and damage checks. Not a progression test.
window.sfx=new Proxy(window.sfx,{get:(a,k)=>k==='beat'?()=>null:()=>false});
(()=>{
 let checks=0;
 const check=(ok,name)=>{if(!ok)throw Error(name+' at '+level);checks++};
 const begin=n=>{
  $('venue').value=n;$('difficulty').value=1;reset();playing=true;arena=true;
  if(n===21){player.x=30.5;player.y=10.5;guru.started=true;stats.order=[0,1,2]}
  if(n===22){stats.round=3;stats.live='duel';player.y=8}
  if(n===15)guru.strike=festBeat()+2;
  guru.wind=.8;guru.wait=1;paceLead();
 };
 for(const n of leadRows){
  begin(n);check(leadActor()===guru,'active boss');
  const cue=leadCue(guru);
  check(cue?.left>0&&cue.left<=cue.span&&cue.source===guru,'warning');
  drawLeadCue(cue);
  guru.returnAt=clock+.2;paceLead();check(!guru.returnAt,'stacked counter');
  guru.wind=0;paceLead();check(!guru.telling,'stale wind');
 }
 begin(9);guru.mark={x:player.x,y:player.y,time:.3};
 check(!leadCue(guru).safe,'mark unsafe');
 guru.mark.x+=2;check(leadCue(guru).safe,'mark escaped');
 begin(14);guru.volley=2;keys.add('z');check(leadCue(guru).label.includes('BRACED'),'brace');
 keys.delete('z');check(leadCue(guru).label.includes('HOLD Z'),'brace instruction');
 arena=false;paceLead();check(!guru.wind&&guru.wait>=.85,'hidden charge');
 begin(16);guru.volley=0;player.x=8.5;check(leadCue(guru).label==='GAP / HOLD','ticket gap');
 begin(18);guru.phase=3;stats.rain=clock+.4;
 check(leadCue(guru).label==='EMBERS / GAP','rain priority');
 begin(21);guru.tx=player.x;guru.ty=player.y;guru.aim=0;guru.wind=.01;
 stats.muted=0;exStep(.04);
 check(cups.length===8&&!cups.some(b=>Math.abs(b.vy)<.001),'escape channel');
 begin(4);
 const volley=()=>{
  shootCup(guru,0,'water');Object.assign(cups.at(-1),{x:player.x,y:player.y});
 };
 volley();volley();const second=cups.pop();sodaStep(.02);
 check(player.hp===87,'first hit');
 clock+=.5;cups.push(second);sodaStep(.02);
 check(player.hp===87,'same volley hit twice');
 volley();sodaStep(.02);check(player.hp===74,'separate volley ignored');
 guru.wind=.05;guru.rush=.4;guru.returnAt=clock+.2;saveRun();
 const save=JSON.parse(localStorage.getItem(saveKey+level));
 reset();restoreRun(save);
 check(!guru.wind&&!guru.rush&&!guru.returnAt&&guardUntil>clock,'restore');
 return {checks,leads:leadRows.length};
})()
