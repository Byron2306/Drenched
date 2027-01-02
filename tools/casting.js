// Exercise the live spawns, including specialist flags and visiting factions.
(()=>{
 const lines=new Set(),roles=new Set(),missing=[];
 let count=0,specials=0;
 for(const n of campaign){
  $('venue').value=n;reset();
  if(n===0&&enemies.filter(e=>e.crew&&e.origin===2).length!==3)throw Error('Dive stage');
  if(n===23&&new Set(enemies.filter(e=>e!==guru).map(e=>e.origin)).size!==21)throw Error('delegations');
  for(const e of enemies){
   if(tile(e.x,e.y)!=='.'||props.some(p=>!p.used&&p.r>.05&&Math.hypot(e.x-p.x,e.y-p.y)<p.r+.17)||
     enemies.some(o=>o!==e&&Math.hypot(e.x-o.x,e.y-o.y)<.37))throw Error('blocked spawn '+[n,e.x,e.y]);
   if(principal(e)||e.drone||e.node||e.echo)continue;
   const id=[n,e.origin,e.type].join('/');
   if(n===23&&hall(e.x,e.y)!==3&&hall(e.x,e.y)!==e.hall)throw Error('hall '+id);
   count++;
   if(e.special!=null)specials++;
   if(uniform(e)&&(![10,19].includes(n)||e.special===3))throw Error('uniform '+id);
   const actor=window.sfx.role(level,e);
   if(!actor){missing.push(id);continue}
   roles.add(id);
   for(const turn of [0,1,2]){
    const cue=localCue(e,turn);
    if(!cue.text||cue.speaker!==actor[0])throw Error('cue '+id);
    lines.add(cue.bank);
   }
   if(!window.sfx.line(actor[2]))throw Error('answer '+id);
   lines.add('line'+actor[2]);
  }
  for(const [id,c] of cases.entries())if(c[0]===n)for(let part=0;part<5;part++){
   const cue=rivalCue(id,part);
   if(!cue.text||cue.speaker!==c[1])throw Error('debate '+id);
   lines.add(cue.bank);
  }
  render();
 }
 if(missing.length)throw Error('Uncast '+[...new Set(missing)]);
 return {count,specials,roles:roles.size,lines:[...lines]};
})()
