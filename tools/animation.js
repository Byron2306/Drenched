// Exercise the real sprite renderer on an unoccluded test stage.
window.sfx=new Proxy(window.sfx,{get:(a,k)=>k==='beat'?()=>null:()=>false});
(()=>{
 const sheet=surface(7*128,30*128);
 let bosses=0,people=0,shots=0,crew=0,rows=0;
 const seen=new Set();
 for(const n of campaign){
  $('venue').value=n;reset();playing=true;render();animateCast(.05);
  screenZ.fill(Infinity);depth.fill(Infinity);cos=1;sin=0;horizon=169;
  const draw=(e,col,save)=>{
   Object.assign(player,{x:e.x-3,y:e.y,dir:0,pitch:0});
   e.z=3;eye=feet(e)+.64;focal=e===guru?151:222;
   ctx.clearRect(0,0,w,h);sprite(e);shots++;
   const x=w/2-64,y=88;
   if(!ctx.getImageData(x,y,128,105).data.some((v,i)=>i%4===3&&v>180))throw Error('empty '+[n,e.type,col]);
   if(save)sheet.drawImage(canvas,x,y,128,128,col*128,rows*128,128,128);
  };
  for(const e of enemies){
   const key=[n,e.type,e.special,e.origin,e.extra].join('/');
   if(e.node||e.drone||!motion.has(e)||seen.has(key)&&e!==guru)continue;
   seen.add(key);people++;
   if(e===guru)bosses++;
   const save=e===guru||n===0&&e.type<3&&e.special==null||n===24&&e.special==null;
   const m=motion.get(e);
   Object.assign(m,{hold:.3,dx:0,dy:1,pace:1,step:.1,turn:.8});
   draw(e,0,save);m.step=.7;draw(e,1,save);
   e.dodgeEnd=clock+.25;m.step=.13;draw(e,2,save);
   e.dodgeEnd=0;m.windMax=.6;e.wind=.38;draw(e,3,save);
   e.wind=0;m.release=.15;draw(e,4,save);
   m.release=0;m.recoil=.16;draw(e,5,save);
   e.hp=0;e.dead=.57;draw(e,6,save);
   $('motion').checked=true;draw(e,6,false);$('motion').checked=false;
   if(save)rows++;
  }
  if(n===24)for(const p of props.filter(p=>p.crew!=null)){
   draw(p,0,true);p.sent=true;p.readyAt=clock+.1;draw(p,1,true);
   p.runX=0;p.runY=1;
   for(let k=0;k<4;k++){p.stride=.1+.5*k;draw(p,k+2,true)}
   p.runX=1;p.runY=0;draw(p,6,true);crew++;rows++;
  }
 }
 if(bosses!==18||crew!==4)throw Error(JSON.stringify({bosses,crew}));
 window.demo=sheet.canvas.toDataURL().split(',')[1];
 return {bosses,people,shots,crew,rows};
})()
