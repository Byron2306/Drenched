// Isolated firing range. Grants gear, so never count this as an opening fight.
window.sfx=new Proxy(window.sfx,{get:(a,k)=>k==='beat'?()=>null:()=>false});
(()=>{
 const check=(ok,name)=>{if(!ok)throw Error(name)};
 function start(k,d=1,n=0){
  $('venue').value=n;$('difficulty').value=d;carry=8191;reset();playing=true;
  inventory=8191;select(k);swap=cooldown=flash=refill=stats.pressure=0;
  keys.clear();stats.slicks=[];if(!n)enemies.length=0;
 }
 for(let k=0;k<weapons.length;k++){
  start(k);fire();
  check(stats.shots===1&&(k===7?stats.turret&&tanks[k]===0:player.ammo===weapons[k].size-1),'trigger '+k);
 }
 start(11);keys.add('q');fire();
 check(!stats.shots&&player.ammo===48,'premature toast');
 stats.pressure=1;fire();check(player.ammo===40&&balloons[0]?.gold,'toast cost');
 const rates={};
 for(const k of [4,5,6,11,12])for(const angry of [false,true]){
  const counts=rates[k+'-'+angry]=[];
  for(const hz of [20,30,60,120,144]){
   start(k);rage=angry?5:0;fire();
   for(let i=1;i<hz*2;i++){cooldown-=1/hz;flash-=1/hz;heldFire(1/hz)}
   counts.push(stats.shots);
   check(angry?player.ammo===spec().size:player.ammo===spec().size-stats.shots,'tank');
  }
  check(Math.max(...counts)-Math.min(...counts)<=1,'cadence '+k+' '+counts);
 }
 const losses=[];
 for(const d of [0,1,2]){
  start(4,d,9);arena=true;guru.locked=false;
  const hp=guru.hp;
  for(let i=0;i<20;i++)impact(guru,1,4,'lightJet');
  losses.push(hp-guru.hp);
  check(braced(guru)===!!d,'brace '+d);
  if(d){impact(guru,1,1,'pump');check(!braced(guru),'break '+d)}
 }
 check(losses[0]>losses[1]&&losses[1]>losses[2],'pressure '+losses);
 return {rates,losses};
})()
