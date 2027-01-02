// Run inside the isolated Playwright harness, with no scheduled game loop.
window.sfx=new Proxy(window.sfx,{get:(a,k)=>k==='beat'?()=>null:()=>false});
(()=>{
 $('venue').value=0;reset();playing=true;
 const steps=[],original=update;
 update=dt=>{steps.push(dt);original(dt)};
 try{
  last=1000;
  for(const now of [1016,1096,1596]){
   loop(now);cancelAnimationFrame(raf);
  }
  const expected=[.016,.04,.04,.05,.05];
  if(steps.length!==5||steps.some((dt,i)=>Math.abs(expected[i]-dt)>1e-6))
    throw Error(JSON.stringify(steps));
  Object.defineProperty(document,'hidden',{configurable:true,value:true});
  document.dispatchEvent(new Event('visibilitychange'));
  if(playing||$('menu').hidden)throw Error('hidden tab not paused');
  return {steps,paused:!playing};
 }finally{
  delete document.hidden;update=original;
 }
})()
