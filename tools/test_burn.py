"""Exercise insults through real controls and deterministic AI probes."""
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
window.scenario=()=>{
 room(4,4,12,12);props.length=cover.length=0;
 Object.assign(player,{x:6.5,y:8.5,dir:0,pitch:0,hp:100});
 enemies.length=1;const e=enemies[0];
 Object.assign(e,{x:10.5,y:8.5,type:0,hp:18,side:1,wait:12,wind:0,stun:0,foam:0,alert:true});
 cos=1;sin=0;nextTaunt=1000;clock=5;
 window.actor=e;
};
window.winningCut=()=>duel.options.indexOf(duel.cut)+1;
window.option=good=>duel.options.findIndex(n=>(n%8===persona(duel.e))===good)+1;
window.grudgeTest=()=>{
 const check=(v,msg)=>{if(!v)throw Error(msg)};
 for(let k=0;k<8;k++){
  for(const crowd of [0,1]){
   resetBurn();scenario();const e=actor;delete e.regular;e.nerve=2;e.quit=false;e.remembers=0;
   e.origin=[0,0,2,2,1,0,1,18][k];e.type=[0,1,2,1,2,2,1,0][k];
   check(persona(e)===k,'persona '+k);
   e.wind=.6;
   if(crowd)enemies.push({...e,x:11.3,wind:0});
   burnChoice(e,false);cutIn();
   check(duel.cut===26+k+8*crowd,'bank '+k);
   check(new Set(duel.options).size===3,'decoys');
   answerBurn(duel.options.indexOf(duel.cut));
   check(e.quit&&e.wind===0&&notes.grudges[k].crowd===crowd,'walkout '+k);
   if(crowd)check(enemies[1].stun>0&&!meetRegular(enemies[1]),'witness');
   enemies.length=0;enemies.push({...e,regular:null,hp:18,quit:false,nerve:2,lastBurn:null,remembers:0});
  }
 }
 const last=level;level=1;resetBurn();scenario();delete actor.regular;actor.remembers=0;
 const e=actor;e.origin=0;e.wind=0;
 burnChoice(e,false);check(duel.canCut&&$('burnTitle').textContent.includes(levelNames[last]),'rematch');
 cutIn();answerBurn(duel.options.indexOf(duel.cut));
 check(e.quit,'private callback');
 level=last;resetBurn();scenario();delete actor.regular;actor.quit=false;actor.origin=0;actor.wind=.5;
 burnChoice(actor,false);cutIn();answerBurn(duel.options.findIndex(n=>n!==duel.cut));
 check(actor.confident>clock&&!actor.quit,'miss');
 level=last;
};
window.verifyBurn=()=>{
 const check=(v,msg)=>{if(!v)throw Error(msg)};
 const load=(n,m=2)=>{$('venue').value=n;$('difficulty').value=m;reset()};
 for(let n=0;n<25;n++){
  load(n);
  for(const e of enemies)check(dossiers[persona(e)],'missing dossier '+n);
 }
 load(0);scenario();const e=actor;
 check(markBurn()===e,'target');
 map[8][8]='1';check(!markBurn(),'insult through wall');map[8][8]='.';
 burnChoice(e,false);answerBurn(duel.options.indexOf(0));
 check(e.nerve===1&&e.stun>0,'opener');
 burnChoice(e,false);answerBurn(duel.options.indexOf(0));
 check(e.confident>clock&&e.nerve===1,'stale');
 const y=e.y;footwork(e,.05);check(e.y!==y,'sidestep');
 discoverProof();check(knownProof(0),'receipt');
 burnChoice(e,false);answerBurn(duel.options.indexOf(16));
 check(e.quit&&e.hp===0,'proof');
 load(0);scenario();const f=actor;
 f.wind=.6;soak(f,1,0);check(f.wind===.6,'attack commitment');
 f.wind=0;f.bait=clock+.5;f.vx=-1;f.vy=0;clock+=.55;
 footwork(f,.04);check(f.baitRun&&f.x<10.5,'charge');
 load(0);scenario();playing=true;patience=100;burnChoice(actor,false);answerBurn(-1);playing=false;
 check(rage&&actor.quit,'snap');
 load(0);scenario();notes.heard|=3;
 burnChoice(actor,false);duel.selected=duel.options.indexOf(0);chainBurn();
 check(duel.setup===0,'chain opener');answerBurn(duel.options.indexOf(8));check(actor.quit,'double');
 load(0);scenario();soak(actor,1,0);const old=actor.y;
 for(let j=0;j<6;j++){clock+=.05;if(!footwork(actor,.05))actor.stun-=.05}
 check(actor.y!==old,'hit dodge');
 lateralY=3;check(readStrafe(actor)<Math.PI&&readStrafe(actor)>2,'leading');
 const hp=[];
 for(let m=0;m<3;m++){
  load(13,m);arena=true;guru.hp=100;
  for(let i=0;i<12;i++){soak(guru,3,6);clock+=.09}
  hp.push(guru.hp);
  const before=guru.hp;guru.exposed=clock+2;soak(guru,3,6);
  check(guru.hp===before-3,'open boss');
 }
 check(hp[0]<hp[1]&&hp[1]<hp[2],'brace');
 return hp;
};
prepare().then('''))
    p.route('http://local/**',serve)
    p.goto('http://local/index.html')
    p.select_option('#venue','3')
    p.click('#startBtn')
    p.click('#enter')
    p.evaluate('scenario()')
    p.keyboard.press('g')
    p.wait_for_selector('#exchange')
    assert 'PICK A FIGHT' in p.inner_text('#burnTitle')
    p.keyboard.press(str(p.evaluate('option(false)')))
    p.wait_for_selector('#taunt')
    p.keyboard.press('g')
    p.keyboard.press('r')
    assert 'ONE ON ONE' in p.inner_text('#burnTitle')
    p.keyboard.press(str(p.evaluate('window.winningCut()')))
    assert p.evaluate('actor.quit')
    p.wait_for_function("document.getElementById('caption').className==='roxy'")
    p.keyboard.press('j')
    p.wait_for_selector('#book')
    p.screenshot(path='/tmp/burn-book.jpg')
    p.keyboard.press('Escape')
    print('Boss HP after 12 hits',p.evaluate('verifyBurn()'))
    p.evaluate('grudgeTest()')
    p.reload()
    p.click('#bookBtn')
    assert 'Karaoke' in p.inner_text('#pages')
    p.click('#grudgeCount')
    assert '16 of 16' in p.inner_text('#grudgeCount').lower()
    assert p.locator('#grudges article').count()==8
    p.locator('#grudges button').first.click()
    p.wait_for_selector('#grudges button[data-live]')
    assert not errors,errors
    print('Dossiers, keyboard, counters, walkout, receipts, persistence, rage, brace, commitment and dodge passed')
    b.close()
