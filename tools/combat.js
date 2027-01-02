// Short repeatable firefights. Real weapon, reload, AI and damage code.
// Start each lead encounter independently. No puzzle or victory claims.
window.sfx=new Proxy(window.sfx,{get:(a,k)=>k==='beat'?()=>null:()=>false});
window.fightD=(n,d,boss)=>{
 $('difficulty').value=d;$('venue').value=n;held=focus=false;keys.clear();
 carry=boss?67:1;reset();playing=true;fallback=true;
 if(boss){
  if(!guru)return null;
  const spots=[];
  for(let k=0;k<24;k++){
   const a=k*Math.PI/12,x=guru.x+4.6*Math.sin(a),y=guru.y+4.1*Math.cos(a);
   if(!clearLanding(x,y)||!clearLine({x,y},guru)||Math.abs(zAt(x,y)-feet(guru))>.22)continue;
   if(n===9&&floorAt({x,y})!==floorAt(guru)||n===21&&exZone(x,y)!==3||n===22&&tvZone(y)!==3)continue;
   spots.push({x,y});
  }
  if(!spots.length)throw Error('no clear arena '+n);
  Object.assign(player,spots[0]);arena=true;
  if(n===13)stats.changed=true;
  if(n===14)stats.pump=true;
  if(n===15)stats.wings=3;
  if(n===17)stats.notes=3;
  if(n===19)stats.docked=true;
  if(n===20)stats.disabled=7;
  if(n===21){stats.order=[0,1,2];guru.started=true;guru.turn=0}
  if(n===22){stats.round=3;stats.live='duel'}
  select(6);
 }
 const start=guru?.hp||0;
 let wind=0,dodge=0,recoil=0,braces=0,returns=0,leaks=0,closest=99,view='',best=-1;
 const dist=e=>Math.hypot(e.x-player.x,e.y-player.y);
 const press=(key,down)=>document.dispatchEvent(new KeyboardEvent(down?'keydown':'keyup',{key}));
 for(let i=0;i<300&&playing;i++){
  const e=boss?guru:enemies.filter(a=>combatView(a,11)&&(!principal(a)||bossWindow(a))).sort((a,b)=>dist(a)-dist(b))[0];
  const shoot=!!e&&e.hp>0||n===10&&!boss&&i===16;
  if(shoot&&e){
   const angle=Math.atan2(e.y-player.y,e.x-player.x)-player.dir;
   const pitch=clamp((feet(e)-feet(player)+.08)/dist(e),-.45,.45);
   const rate=.00023*Number($('sense').value);
   document.dispatchEvent(new MouseEvent('mousemove',{buttons:1,movementX:Math.round(Math.atan2(Math.sin(angle),Math.cos(angle))/rate),movementY:Math.round((player.pitch-pitch)/rate)}));
  }
  if(i%5===0){
   const path=shoot&&e?(dist(e)<1.6?'s':dist(e)>6?'w':i%70<35?'d':'a'):'w';
   for(const key of 'wasd')if(keys.has(key)!==(key===path))press(key,key===path);
  }
  if(held!==shoot){
   if(shoot)canvas.dispatchEvent(new MouseEvent('mousedown',{button:0}));
   else window.dispatchEvent(new MouseEvent('mouseup',{button:0}));
  }
  if(boss&&i===110)press('2',true);
  if(boss&&i===180)press('7',true);
  burnStep(.04);update(.04);
  if(!playing)break;
  if(tile(player.x,player.y)!=='.')throw Error('player clipped '+n);
  let score=0;
  for(const a of enemies){
   if(a.hp<=0)continue;
   if(!Number.isFinite(a.x+a.y+a.hp))throw Error('invalid actor '+n);
   if(tile(a.x,a.y)!=='.')leaks++;
   closest=Math.min(closest,dist(a));
   if(dist(a)>11)continue;
   if(a.wind>0||a.castAt){wind++;if(a===e)score+=3}
   if(a.dodgeEnd>clock){dodge++;if(a===e)score+=2}
   if(motion.get(a)?.recoil>0){recoil++;if(a===e)score++}
  }
  if(boss&&braced(guru))braces++;
  if(boss&&guru.returnAt)returns++;
  if(d===1&&shoot&&i>12&&i%5===0&&score>best){render();best=score;view=canvas.toDataURL().split(',')[1]}
  if(boss&&guru.hp<=0)break;
 }
 return {n,d,boss,hp:player.hp,shots:stats.shots,hits:stats.hits,kos:stats.kos,damage:stats.damage,loss:start-(guru?.hp||0),wind,dodge,recoil,braces,returns,leaks,closest:+closest.toFixed(2),view};
}
