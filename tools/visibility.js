window.sfx=new Proxy(window.sfx,{get:(a,k)=>k==='beat'?()=>null:()=>false});
(()=>{
 let sweeps=0,edges=0,checks=0,blocked=0,missing=[];
 for(const n of campaign){
  $('venue').value=n;reset();playing=true;render();animateCast(.05);
  if(player.zap||currentHint()?.includes('NaN'))throw Error('bad reset '+n);
  player.zap=90;
  if(n===16){
   for(const a of props.filter(p=>['CLIMB','HATCH'].includes(p.mark))){
    const x=a.mark==='CLIMB'?26.5:8.5,y=a.y+1.25;
    if(!clearLanding(x,y))throw Error('blocked by default');
    props.push({x,y,r:.3,id:1});
    if(clearLanding(x,y))throw Error('unsafe landing');
    props.pop();
   }
  }
  // Sweep the camera into actual boundary walls from all four directions.
  const home={...player};
  for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){
   let count=0;
   for(let y=1;y<map.length-1&&count<12;y++)for(let x=1;x<map[0].length-1&&count<12;x++){
    if(tile(x,y)!=='.')continue;
    if(tile(x+dx,y+dy)==='.'){
      const c=y*64+x,next=c+dy*64+dx;
      const src={x:x+.5+dx*.49,y:y+.5+dy*.49};
      if(stepOK(src,src.x+dx*.02,src.y+dy*.02)!==(edgeRise(c,next)<=.255))throw Error('ramp '+n);
      edges++;continue;
    }
    if(!clearLanding(x+.5,y+.5))continue;
    Object.assign(player,{x:x+.5,y:y+.5});
    move(player,dx*2,dy*2,.18);
    if((player.x-x-.5)*dx+(player.y-y-.5)*dy>.320001)throw Error('camera crossed wall '+n);
    sweeps++;count++;
   }
   if(!count)throw Error('no wall probe '+n);
  }
  Object.assign(player,home);
  const ox=player.x,oy=player.y;
  props.push({id:17,r:.12,x:ox+.15,y:oy});
  move(player,.14,0,.18);
  if(player.x===ox)throw Error('medkit blocked '+n);
  props.pop();player.x=ox;
  const e=enemies.find(a=>a.hp>0&&!a.node&&!a.drone&&a!==guru);
  if(!e)throw Error('no actor '+n);
  const view=(x,y,dir)=>{
    Object.assign(player,{x,y,dir,pitch:0});cos=Math.cos(dir);sin=Math.sin(dir);
    world();const buf=()=>ctx.getImageData(0,0,w,h).data,base=buf();
    e.z=(e.x-x)*cos+(e.y-y)*sin;sprite(e);
    return buf().some((v,i)=>v!==base[i]);
  };
  for(let k=0;k<16;k++){
   const dir=k*Math.PI/8,x=e.x-Math.cos(dir)*1.35,y=e.y-Math.sin(dir)*1.35;
   if(tile(x,y)!=='.'||!clearLine({x,y},e)||Math.abs(zAt(x,y)-feet(e))>.18)continue;
   for(const off of [-.53,0,.53]){
    checks++;
    if(!view(x,y,dir+off))missing.push([n,k,off]);
   }
  }
  // A full-height wall must occlude the actor when standing on its other side.
  for(let k=0;k<4;k++){
   const dir=k*Math.PI/2,dx=Math.cos(dir),dy=Math.sin(dir);
   const x=e.x-dx*2,y=e.y-dy*2;
   if(tile(x,y)!=='.'||tile(x+dx,y+dy)==='.'||Math.abs(zAt(x,y)-feet(e))>.05)continue;
   blocked++;
   if(view(x,y,dir))throw Error('wall leak '+n);
  }
 }
 if(missing.length||!checks||!blocked)throw Error(JSON.stringify({checks,blocked,missing}));
 return {checks,blocked,missing,sweeps,edges};
})()
