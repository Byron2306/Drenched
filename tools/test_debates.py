"""All boss debates in the game runtime, with scripted shield windows."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM'),args=['--no-zygote','--disable-gpu','--disable-dev-shm-usage'])
    p=b.new_page(viewport={'width':1280,'height':720})
    p.set_default_timeout(120000)
    errors=[]
    p.on('pageerror',lambda e:errors.append(str(e)))
    def serve(r):
        path=root/r.request.url.split('local/')[1].split('?')[0]
        if path.name!='main.js':
            return r.fulfill(path=str(path))
        r.fulfill(content_type='text/javascript',body=path.read_text().replace('prepare().then(','''
window.runDebates=()=>{
 const check=(x,msg)=>{if(!x)throw Error(msg)};
 const spoken=[],original=window.sfx.exchange;
 window.sfx.exchange=(...parts)=>spoken.push(...parts.filter(Boolean));
 cases.forEach(([v,name],id)=>{
  spoken.length=0;
  $('venue').value=v;reset();
  const k=v===21?id-15:id-19;
  const e=v===21||v===22?enemies[k]:guru;
  check(e&&principal(e)&&caseId(e)===id,name+' target');
  const [x,y]=v===21?[[9,46],[10,24],[43,24],[29,9]][k]:v===22?[12,[46,33,20,9][k]]:[9,9];
  room(x-1,y-1,x+4,y+1);cover.length=0;
  Object.assign(player,{x:x+.5,y:y+.5});
  Object.assign(e,{x:x+2.5,y:y+.5,started:true,hidden:false,open:999,wait:2});
  if(v===22)Object.assign(stats,{live:'duel',round:k});
  if(v===21)Object.assign(stats,{broken:2,order:k===3?[0,1,2]:[]});
  arena=true;
  check(reachable(e),name+' reach');
  burnChoice(e,false);
  const hp=e.hp;
  answerBurn(duel.options.findIndex(n=>n!==id));
  check(e.wait<=.24&&hp===e.hp&&!e.argument,name+' miss');
  for(let r=0;r<3;r++){
   if(activeTower||e.locked){
    burnChoice(e,false);check(!duel,name+' shield');
   }
   activeTower=null;e.locked=false;e.vent=0;cover.length=0;
   if(r===2&&id%2===0)discoverProof();
   if(id===6&&r===1)e.phase=3;
   if(id===12)e.phase=r+1;
   if((id===13||id===14)&&r)e.phase=2;
   burnChoice(e,false);
   check(duel?.round===r&&new Set(duel.options).size===(r===2&&notes.proof[v]!==undefined?2:3),name+' round '+r);
   answerBurn(duel.options.indexOf(id));
   check(r===2?!e.hp:e.hp>0,name+' hp '+e.hp);
  }
  check(notes.trials[id].won,name+' win');
  if(typeof cases[id][2]==='string'){
   const actor=spoken.filter(line=>line.speaker===name);
   check(actor.map(line=>line.part).join()==='0,4,0,1,2,3',name+' dialogue order');
   check(actor.every(line=>line.text&&line.bank==='rival'+id+'D'),name+' bank');
   check(spoken.at(-2).speaker==='ROXY',name+' last word');
  }
  if(v===22)check(stats.live===(k===3?'off':'walk'),name+' gate');
  if(v===21&&k<3)check(stats.order.includes(k),name+' order');
 });
 window.sfx.exchange=original;
};
prepare().then('''))
    p.route('http://local/**',serve)
    p.goto('http://local/index.html')
    p.click('#startBtn')
    if p.is_visible('#film'): p.click('#skip')
    p.click('#enter')
    p.evaluate('runDebates()')
    p.reload()
    p.click('#bookBtn')
    p.click('#caseCount')
    assert p.locator('.closedCase').count()==24
    p.click('#journalCount')
    p.locator('#journal button').first.click()
    p.wait_for_selector('#journal button[data-live]')
    p.click('#caseCount')
    p.locator('#files button').first.click()
    p.wait_for_selector('#files button[data-live]')
    assert not errors,errors
    print('24 debates, misses, shields, knockouts, TV and ex progression and saved files passed')
    b.close()
