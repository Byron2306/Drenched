// Targeted combat invariants. The test runs only in the local Playwright harness.
window.sfx=new Proxy(window.sfx,{get:(a,k)=>k==='beat'?()=>null:()=>false});
(()=>{
 let checks=0;
 const check=(ok,name)=>{if(!ok)throw Error(name);checks++};
 const start=n=>{$('venue').value=n;$('difficulty').value=1;reset();playing=true;render();animateCast(.04)};
 start(24);
 const guardActor=enemies.find(a=>a.type===2&&!a.special);
 const z=feet(guardActor);
 check(jetDamage(z+.34,.1,3,guardActor)===1,'uphill body');
 check(jetDamage(z+1.34,-.1,4,guardActor)===2,'downhill high');
 guardActor.stun=guardActor.crash=.2;
 for(let i=0;i<6;i++)update(.04);
 check(guardActor.crash<=0&&actorPose(guardActor,motion.get(guardActor))!==3,'guard recovery');
 guardActor.wind=.55;animateCast(.04);
 guardActor.wind=0;animateCast(.04);
 check(!motion.get(guardActor).release,'interrupted wind-up');
 guardActor.wind=.03;animateCast(.04);guardActor.wind=-.01;animateCast(.04);
 check(motion.get(guardActor).release>0,'release missing');
 guardActor.ice=clock+1;animateCast(.04);
 check(!motion.get(guardActor).release,'stale release');
 start(9);
 arena=true;guru.locked=true;
 check(!impact(guru,6,6),'shielded hit');
 guru.locked=false;
 const before=guru.hp;
 for(let i=0;i<24;i++)impact(guru,3,6);
 check(before-guru.hp===12&&braced(guru),'jet budget');
 check(impact(guru,2,1,'pump')&&!braced(guru)&&guru.cracked>clock,'pump did not break brace');
 for(const n of leadRows){
  start(n);guru.hp=0;finisher(guru);guru.dead=.74;
  const pose=performanceFrame(guru,motion.get(guru),0,null);
  check(pose===art.motionC[leadRow(guru)][3],'missing landing '+n);
 }
 return {checks};
})()
