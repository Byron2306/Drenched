window.sfx=new Proxy(window.sfx,{get:(a,k)=>k==='beat'?()=>null:()=>false});
window.snapView=(x,y,dir,pitch)=>{
 Object.assign(player,{x,y,dir,pitch});
 cos=Math.cos(dir);sin=Math.sin(dir);render();
 return canvas.toDataURL().split(',')[1];
};
window.captureVenue=n=>{
 $('venue').value=n;reset();playing=true;
 const list=[],issues=[],shots=[];
 const cams=[[player.x,player.y,player.dir,0]];
 for(let y=1.5;y<map.length;y++)for(let x=1.5;x<map[0].length;x++){
  if(tile(x,y)!=='.'||!clearLanding(x,y))continue;
  list.push([x,y,zAt(x,y)]);
 }
 const zs=list.map(p=>p[2]),lo=Math.min(...zs),hi=Math.max(...zs);
 for(let z of [hi,lo,(lo+hi)/2]){
  let best=-1,pick;
  for(let [x,y,h] of list){
   let spread=Math.min(...cams.map(c=>Math.hypot(x-c[0],y-c[1])));
   if(spread<3)continue;
   for(let k=0;k<8;k++){
    let a=k*.785398+.16,d=0;
    for(let da of [-.44,0,.44])for(let i=1;i<=11;i++){
     if(tile(x+i*Math.cos(a+da),y+i*Math.sin(a+da))!=='.')break;
     d++;
    }
    let score=d+Math.min(20,spread)*.6-Math.abs(z-h)*65+Math.min(...cams.map(c=>1-Math.cos(a-c[2])))*6;
    if(score>best){best=score;pick=[x,y,a,cams.length===1?-.105:.155]}
   }
  }
  if(!pick)throw Error('no camera for venue '+n);
  cams.push(pick);
 }
 for(let a of [...enemies,...props]){
  if(a.used||a.pane||!a.r&&a.id!==undefined)continue;
  if(tile(a.x,a.y)!=='.')issues.push([a.id??'e',a.x,a.y]);
 }
 for(const c of cams){shots.push(snapView(...c));c.push(zAt(c[0],c[1]))}
 return {shots,cams,issues};
}
