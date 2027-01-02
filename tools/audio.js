const check=(ok,msg)=>{if(!ok)throw Error(msg)};
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const pl={x:0,y:0,dir:0},at={x:0,y:2};
const movie=media(new Audio('assets/audio/episode0.ogg'),'episode0','voices');
const meter=cinema.createAnalyser();cinemaOut.connect(meter);
await movie.play();
const data=new Float32Array(meter.fftSize);
let peak=0;
for(let i=0;i<60&&peak<.0001;i++){
 await wait(50);meter.getFloatTimeDomainData(data);peak=Math.max(...data.map(Math.abs));
}
check(peak>.0001,'silent cinematic '+peak);
check(cinemaNodes.has(movie),'cinema graph missing');
releaseMedia(movie);
check(!cinemaNodes.has(movie)&&movie.paused&&!movie.hasAttribute('src'),'cinema still connected');
for(let i=0;i<50;i++){
 const a=media(new Audio('assets/audio/episode0.ogg'),'episode0','voices');
 releaseMedia(a);
 check(!cinemaNodes.has(a)&&!a.hasAttribute('src'),'aborted cinematic '+i);
}
check(!cinema&&!liveMedia,'cinema graph retained');
listen(pl,()=>false);
window.sfx.init();await ready;await window.sfx.playMusic();
check(stream&&!stream.paused,'stream failed');
check(buffers.pump&&buffers.geyser&&buffers.jet&&buffers.line0,'decode');
check(talk(0,false,0,null,at)&&voiceFocus,'speech');
await wait(250);
check(duck.gain.value<.75,'speech duck');
pl.dir=Math.PI;tick();check(position(at).pan<0,'turn');
silence();await wait(500);check(duck.gain.value>.9,'release');
// Verify actual decoded speakers, not just the text lookup table.
for(const [stage,type,origin,id,name] of [
 [0,1,null,3,'GAMER'],[0,2,2,28,'BOUNCER'],[0,2,null,6,'BIKER'],
 [7,3,null,178,'LORE MASTER'],[12,2,null,177,'PHOTOGRAPHER'],
 [18,0,null,132,'BRUTE'],[24,2,null,28,'SECURITY']
]){
 resetTalk(stage);await ready;
 const e={...at,type,origin,special:3};
 check(talk(type,false,0,null,e)&&talking.buffer===buffers['line'+id]&&caption.textContent.startsWith(name+'  /'),name);
 check(!role(stage,{...e,drone:true}),'speaking drone');
 silence();
}
resetTalk(15);await ready;await window.sfx.playMusic();
check(Number.isFinite(window.sfx.beat()),'beat');
window.sfx.stopMusic(true);await ctx.close();
const results=[];
pl.dir=0;
for(const mode of ['right','left','centre','blocked','pressure']){
  ctx=new OfflineAudioContext(2,32000,32000);
  music=ctx.createGain();voice=ctx.createGain();duck=ctx.createGain();effects=ctx.createGain();
  mixer();active=true;recent.clear();
  centre.checked=mode==='centre';
  listen(pl,()=>mode==='blocked');
  at.y=mode==='left'?-2:2;
  if(mode==='pressure'){
    for(const name of ['pump','squirt','geyser','glass','splat','shatter','burst','warning'])play(name,at);
    jet(true,1);jet(true,1);
    const s=ctx.createBufferSource();s.buffer=buffers.line0;speakTo(s,'line0');s.start();
  }else play('glass',at);
  const rendered=await ctx.startRendering();
  const channels=[0,1].map(c=>{
    let peak=0,sum=0;
    for(const v of rendered.getChannelData(c)){sum+=v*v;peak=Math.max(peak,Math.abs(v))}
    check(peak>0&&peak<1,'output peak '+mode+' '+peak);
    return [Math.sqrt(sum/32000),peak];
  });
  const ratio=channels[1][0]/channels[0][0];
  if(mode==='right')check(ratio>2,'right');
  if(mode==='left')check(ratio<.5,'left');
  if(mode==='centre')check(Math.abs(1-ratio)<.05,'centre');
  if(mode==='blocked')check(channels[1][0]<results[0][1][0],'occlusion');
  results.push(channels);
}
return {moviePeak:peak,results};
