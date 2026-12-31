"""Run with python tools/test_combat.py after installing Playwright Chromium."""
import os
from pathlib import Path
import subprocess
import sys
import tempfile

from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
with tempfile.TemporaryDirectory() as folder, sync_playwright() as pw:
    game = Path(folder) / "game.html"
    subprocess.run([sys.executable, root / "tools/standalone.py", game], check=True)
    game.write_text(game.read_text().replace("prepare().then(",
        "window.test={quench,paperLeak,eraseTape,conUse,tvUse,exUse,dateUse,storeUse,forks,endUse,time(t){clock=t},restoreRun,saveRun,champagneCheck(){       slot=11;player.ammo=48;cooldown=0;fire();       keys.add('q');for(let i=0;i<26;i++)update(.05);keys.clear();       if(stats.pressure!==1||!stats.slicks.length)throw Error('Champagne '+level);       fire();if(stats.pressure!==0)throw Error('Toast '+level);     },skyRay(){world();return screenZ[w>>1]},festUse,crowd,fans,shipUse,shipStep,airportUse,flightTarget,get secrets(){return secrets},takeover,litTile,render,stepOK,credit,keys,startSlide,slideStep,challengeStep,zAt,stationUse,feet,clearLine,jobHint,get cards(){return cards},art,miaRage,snap,balloons,board,travel,get ride(){return ride},villaAI,iceStep,frozen,admin,adminHit,waterGarden,broadcast,hitKing,soak,crumble,annoy,get rage(){return rage},get inventory(){return inventory},get arena(){return arena},get tower(){return activeTower},get slot(){return slot},get guru(){return guru},hurtBoss,hitTower,player,enemies,cups,guard,toss,sodaStep,reset,cover,fire,update,move,route,get props(){return props},get map(){return map},get stats(){return stats}};prepare().then("))
    browser = pw.chromium.launch(executable_path=os.getenv("CHROMIUM"))
    page = browser.new_page()
    page.goto(game.as_uri())
    page.select_option("#venue", "3")
    page.click("#startBtn")
    page.click("#enter")
    hit, dodge, direct, miss, blocked = page.evaluate("""()=>{
 const {player:p,enemies,cups,guard,toss,sodaStep}=test;
 enemies.length=0;
 const dt=1/60;
 let caseClock=100;
 function setup(){
 test.time(++caseClock);
 Object.assign(p,{x:16.5,y:17.5,hp:100,dir:0});
 return {x:20.5,y:17.5,wind:0,wait:0,stun:0,age:0,crash:0,rush:0};
 }
 function charge(dodge){
 const e=setup();
 p.x=16.5;e.x=20.5;for(let i=0;i<120;i++){
 guard(e,dt,e.x-p.x,e.y-p.y,Math.hypot(e.x-p.x,e.y-p.y));
 if(i===15&&dodge)p.y=18.8;
 if(e.wait>0)break;
 }
 return [p.hp,e.crash,e.x,e.y];
 }
 function soda(dodge,wall){
 const e=setup();
 if(wall){e.x=16.5;e.y=14.5;p.x=12.5;p.y=14.5}
 for(let i=0;i<48;i++)toss(e,dt,e.x-p.x,0,4);
 if(dodge)p.y+=1.25;
 for(let i=0;i<160;i++)sodaStep(dt);
 return [p.hp,cups.length];
 }
 return [charge(false),charge(true),soda(false,false),soda(true,false),soda(false,true)];
 }""")
    assert hit[0] == 78 and dodge[0] == 100 and dodge[1] > 1
    assert direct == [87, 0] and miss == blocked == [100, 0]
    for venue in range(4):
        result = page.evaluate("""venue=>{
          const {reset,cover,player,enemies,fire,update,move}=test;
          document.getElementById('venue').value=venue;
          reset();
          const bad=cover.some(p=>test.map[p.y|0][p.x|0]!=='.'||[...test.props,...enemies]
            .some(a=>a!==p&&a.x===p.x&&a.y===p.y));
          enemies.length=0;
          const p=cover[0];
          Object.assign(player,{x:p.x,y:p.y+1.2,dir:-Math.PI/2});
          fire();
          const cracked=p.durability;
          for(let i=0;i<13;i++)update(1/60);
          fire();
          const broken=p.durability;
          for(let i=0;i<14;i++)move(player,0,-.08,.18);
          const passed=Math.abs(player.y-p.y)<.2;
          const counts=[test.stats.shots,test.stats.broken,test.stats.hits];
          reset();
          return [bad,cracked,broken,passed,counts,test.stats.shots,cover.length];
        }""", venue)
        assert result == [False, 1, 0, True, [2, 1, 0], 0, 11 if venue==3 else 8], (venue,result)
    result = page.evaluate("""()=>{
      const {player,enemies,fire,update,route}=test;
      // The atrium's west pillar forces a detour to its far side.
      const step=route({x:12.5,y:14.5,goal:14*64+15});
      const e=enemies[0];
      enemies.length=1;
      Object.assign(player,{x:18.5,y:17.5,dir:0});
      Object.assign(e,{x:20.5,y:17.5,hp:1});
      fire();
      return [Math.floor(step/64),test.stats.hits,test.stats.shots,test.stats.best];
    }""")
    assert result == [13,1,1,1], result
    print("Cover, collision removal, resets, routing and hit accounting passed")
    result = page.evaluate("""()=>{
      const {player,enemies,cover,fire,update,reset}=test;
      reset();
      const p=cover[0],e=enemies[0];
      enemies.length=1;
      Object.assign(player,{x:p.x,y:p.y+1.5,dir:-Math.PI/2});
      Object.assign(e,{x:p.x,y:p.y-1,hp:5});
      const states=[];
      for(let i=0;i<3;i++){
        fire();
        states.push([p.durability,e.hp]);
        for(let j=0;j<13;j++)update(1/60);
      }
      return states;
    }""")
    assert result == [[1,5],[0,5],[0,4]], result
    page.evaluate("""()=>{
      const {player:p,reset,enemies,move,feet,route,stationUse,update,fire}=test;
      const change=v=>{document.querySelector('#venue').value=v;reset()};
      for(const v of [0,1,2,3,3,10]){
        change(v);
        const path=a=>route({...p,goal:64*(a.y|0)+(a.x|0)});
        if(v===10)for(const a of test.cover)if(a.pane)test.crumble(a,5);
        const exit=test.props.find(a=>a.id===25);
        if(path(exit)>=0)throw Error('Unlocked early '+v);
        const use=n=>{
          const a=test.props.find(t=>t.station===n);
          if(path(a)<0)throw Error('No route to '+n);
          p.x=a.x;p.y=a.y+.6;stationUse();
        };
        if(v===0){
          for(const e of enemies)if(e.crew){
            if(path(e)<0)throw Error('Crew inaccessible');
            e.hp=0;
          }
          update(.01);
        }else if(v===1){
          use('WASH');use('DRY');
          if(test.cards!==1)throw Error('Dryer bypass');
          enemies.length=0;
          for(let i=0;i<205;i++)update(.05);
          use("DRY");if(test.cards!==1)throw Error("Missing basket bypass");
          use("BASKET");
          use('DRY');
        }else if(v===2){
          use('POWER');
          const names=['BASS','DRUM','LEAD'];
          use(names[(test.stats.sequence[0]+1)%3]);
          if(test.cards!==0)throw Error('Bad sound check');
          for(const i of test.stats.sequence)use(names[i]);
        }else if(v===3){
          use(window.didStyle?'FOOD':'STYLE');window.didStyle=true;
          use('EXIT');
        }else{
          use('VENT');if(test.cards)throw Error('Early vent');
          use('WEST');use('EAST');use('VENT');
        }
        if(test.cards!==7||path(exit)<0)throw Error('Unreachable exit '+v);
      }
      change(3);
      enemies.length=0;
      Object.assign(p,{x:16.05,y:20.5});
      move(p,-.1,0,.18);
      if(p.x<16)throw Error('Walked up balcony face');
      const next=route({...p,goal:20*64+15});
      if(next<0||next===20*64+15)throw Error('AI failed to detour');
      for(const x of [12.5,26.5]){
        p.x=x;p.y=26.5;
        for(let i=0;i<54;i++)move(p,0,-.1,.18);
        if(feet(p)<.99)throw Error('Climb failed '+x);
      }
      change(3);
      const e=enemies[0];enemies.length=1;
      Object.assign(e,{x:15.5,y:20.5,hp:6,stun:99});
      Object.assign(p,{x:18.5,y:20.5,dir:Math.PI,pitch:0});
      fire();
      if(e.hp!==6)throw Error('Shot through ledge');
      for(let i=0;i<15;i++)update(.02);
      p.pitch=.34;fire();
      if(e.hp===6)throw Error('Aimed shot missed');
    }""")
    print("R19 routing, interlocks, both shutters, stairs, ramp, ledge clipping and raised target passed")
    page.goto(game.as_uri())
    page.select_option("#venue", "4")
    page.click("#startBtn")
    page.click("#enter")
    status = page.evaluate("""()=>{
      const {player:p,enemies,update}=test;
      for(const e of enemies)if(e!==test.guru)e.stun=1000;
      function visit(id){
        const a=test.props.find(p=>id>=27&&id<=29?p.task&&p.bit===1<<(id-27):p.id===id);
        if(a.task==="PUMP")test.crumble(a,5);Object.assign(p,{x:a.x+.23,y:a.y});update(.03);
      }
      for(const id of [27,84,28,29])visit(id);
      update(.03);
      const early=test.arena;
      Object.assign(p,{x:22.5,y:13.4});update(.03);
      const phases=[];
      for(let i=0;i<3;i++){
        test.hurtBoss(999,3);const hp=test.guru.hp;
        if(test.tower){
          test.hurtBoss(999,3);
          if(test.guru.hp!==hp)throw Error('Shield breached');
          test.hitTower(10);
        }
        phases.push(hp);
      }
      visit(25);
      return [early,test.arena,test.slot,phases,document.getElementById('heading').textContent];
    }""")
    assert status == [False,True,4,[120,60,0],"HIGH TIDE"], status
    print("Washer, stage trigger, shield thresholds and resort exit passed")
    assert page.input_value("#venue") == "5"
    page.click("#startBtn")
    page.click("#enter")
    page.evaluate("""()=>{
      test.enemies.forEach(e=>e.stun=100);
      if(!(test.inventory&16))throw Error('Lost campaign washer');
      Object.assign(test.player,{x:20.5,y:24.5});test.update(.03);
      test.annoy(100);
    }""")
    page.keyboard.press("f")
    page.wait_for_function("document.querySelector('#caption').textContent.includes('FUCKING DONE')",timeout=5000)
    page.keyboard.down("Space")
    page.wait_for_function("test.stats.shots>=5")
    page.keyboard.up("Space")
    assert page.evaluate("test.rage>0&&test.slot===5&&test.player.ammo===40")
    page.keyboard.press("Escape")
    page.reload()
    page.click("#continue")
    assert page.evaluate("test.rage>0&&test.slot===5&&test.inventory===49")
    page.evaluate("""()=>{
      for(let i=0;i<185;i++)test.update(.05);
      if(test.rage)throw Error('Rage timer');
      for(const id of [27,28,29,25]){
        const a=test.props.find(p=>id>=27&&id<=29?p.task&&p.bit===1<<(id-27):p.id===id);
        Object.assign(test.player,{x:a.x+.25,y:a.y,dir:0});test.update(.03);
        if(a.task==='RACK'){test.crumble(a,3);if(!a.used)throw Error('Rack')}
        if(a.task==='HOLD'){
          for(let i=0;i<82;i++)test.update(.05);
          if(!a.used)throw Error('Steam hold');
        }
        if(a.task==='RUN'){
          if(a.used)throw Error('Walking split');
          test.keys.add('shift');test.keys.add('w');test.update(.03);test.keys.clear();
          if(!a.used)throw Error('Sprint split');
        }
      }
    }""")
    assert page.inner_text("#heading") == "NO REP"
    print("No Rep, gear transfer, rage, checkpoint reload and café exit passed")
    assert page.input_value("#venue") == "6"
    page.click("#startBtn")
    page.click("#enter")
    page.wait_for_function("document.querySelector('#caption').textContent.includes('cleaned')")
    page.keyboard.press("f")
    result=page.evaluate('''()=>{
      const {player:p,enemies,update,cover,guru:g,broadcast,hitKing}=test;
      for(const e of enemies)if(e!==g)e.stun=100;
      function visit(id){
        const a=test.props.find(p=>id>=27&&id<=29?p.task&&p.bit===1<<(id-27):p.id===id);
        Object.assign(p,{x:a.x+.24,y:a.y});update(.03)
      }
      visit(109);
      test.soak(enemies[0],99,6);
      if(!test.stats.finishes)throw Error('Missing finisher');
      test.crumble(cover[0],2);
      if(test.stats.broken<3)throw Error('Chain reaction');
      visit(27);test.challengeStep(43);
      if(test.cards||test.map[26][30]!=='.')throw Error('Cold delivery retry');
      visit(27);visit(28);visit(29);
      Object.assign(p,{x:22.5,y:11.5});update(.03);
      const result=[test.slot,test.arena];
      for(let i=0;i<3;i++){
        const before=g.hp;
        hitKing(999);if(g.hp!==before)throw Error('Shield');
        for(let n=0;n<120&&g.locked;n++)broadcast(.05);
        if(i===0&&!test.cups.some(c=>c.kind==='wave'))throw Error('No waves');
        if(i===1&&!enemies.some(e=>e.follower))throw Error('No followers');
        if(i===2&&g.stun<=0)throw Error('No desk crash');
        hitKing(999);result.push(g.hp);
      }
      visit(25);return result;
    }''')
    assert result == [6,True,120,60,0], result
    page.wait_for_selector("#ending:not([hidden])")
    page.wait_for_function("document.querySelector('#lastLine').textContent.includes('cappuccino')")
    page.click("#closeEnd")
    assert page.inner_text("#heading") == "CAFFEINATED"
    print("Hydrant, finishers, destruction, Podcast King and coffee passed")
    assert page.input_value("#venue")=="7"
    page.click("#startBtn")
    page.click("#enter")
    page.evaluate("""()=>{
      test.enemies.forEach(e=>e.stun=100);
      window.visit=id=>{const a=test.props.find(p=>id>=27&&id<=29?p.task&&p.bit===1<<(id-27):p.id===id);Object.assign(test.player,{x:a.x+.23,y:a.y});test.update(.03)};
      visit(130)
    }""")
    page.wait_for_timeout(480)
    page.keyboard.down("Space")
    page.wait_for_function("!!test.stats.turret",timeout=3000)
    page.keyboard.up("Space")
    page.evaluate("Object.assign(test.player,{x:8.5,y:19.6})")
    page.keyboard.press("e")
    for _ in range(6):
        page.click("#board .lit",timeout=1800)
    assert page.evaluate("test.map[17][8]==='.'&&test.props.find(a=>a.id===122&&a.x===8.5).used")
    page.click("#leaveCab")
    page.evaluate("""()=>{
      if(test.cards!==1)throw Error('Arcade link');
      visit(28);if(test.cards!==3)throw Error('Catwalk');
      visit(29);
    }""")
    page.keyboard.press('e')
    page.wait_for_function('test.cards===7',timeout=12000)
    page.evaluate("""()=>{
      Object.assign(test.player,{x:24.5,y:12.5});
      test.update(.03);test.adminHit(999);test.adminHit(999);
    }""")
    assert page.evaluate("test.guru.locked&&test.guru.hp===120")
    page.keyboard.press("Escape")
    page.reload()
    page.click("#continue")
    status=page.evaluate("""()=>{
      const nodes=test.enemies.filter(e=>e.node);
      nodes.forEach(e=>test.soak(e,99,0));
      test.admin(.03);test.adminHit(999);
      const types=test.enemies.filter(e=>e.guest&&!e.node).map(e=>e.type);
      test.adminHit(999);
      Object.assign(test.player,{x:24.5,y:2.5});test.update(.03);
      return [nodes.length,types,test.guru.hp];
    }""")
    assert status==[2,[0,1,2,3,4,5],0],status
    assert page.inner_text("#heading")=="MIA RESCUED"
    print("WeebCon, sprinkler, VIP, firewall reload, admin summons and Mia rescue passed")
    page.click("#closeEnd")
    assert page.input_value("#venue")=="8"
    page.click("#startBtn")
    page.click("#enter")
    page.wait_for_function("document.querySelector('#caption').textContent.includes('pressure washer')")
    result=page.evaluate("""()=>{
      const {player:p,enemies,soak,villaAI,update,frozen,iceStep}=test;
      enemies.forEach(e=>e.stun=100);
      window.visit=id=>{const a=test.props.find(p=>id>=27&&id<=29?p.task&&p.bit===1<<(id-27):p.id===id);Object.assign(p,{x:a.x+.24,y:a.y});update(.03)};
      visit(149);
      const [fan,knight,crypto]=enemies;
      Object.assign(p,{x:23.5,y:40.5,dir:-Math.PI/2,pitch:0});
      Object.assign(fan,{x:23.5,y:37.5});
      Object.assign(knight,{x:24.5,y:37.5});
      soak(fan,3,0);
      if(fan.hp!==6||knight.hp>=10)throw Error("White Knight failed");
      soak(knight,1,8);soak(fan,2,0);
      if(!frozen(knight)||fan.hp!==4)throw Error("Ice failed to break protection");
      soak(fan,1,8);soak(knight,2,1);
      if(knight.hp>0||fan.hp>0||test.stats.shattered!==2)throw Error("Ice chain");
      crypto.wind=.01;villaAI(crypto,.02,-2,-2,2.83);
      if(!enemies.some(e=>e.drone))throw Error("No drone");
      Object.assign(crypto,{x:23.5,y:38});
      soak(crypto,1,8);soak(crypto,1,4);iceStep(crypto,.04);
      if(crypto.y>=38)throw Error("No washer launch");
      const influencer=enemies.find(e=>e.type===1&&e.hp>0);
      const count=enemies.length;
      influencer.wind=.01;villaAI(influencer,.02,2,2,2.83);
      if(enemies.length<=count)throw Error("No reinforcements");
      visit(25);
      if(document.querySelector('#heading').textContent==='OFFLINE')throw Error('Early exit');
      test.crumble(test.cover.find(o=>o.relay),8);update(.03);
      return [test.slot,test.stats.offline];
    }""")
    assert result==[8,1],result
    page.keyboard.press("Escape")
    page.reload()
    page.click("#continue")
    assert page.evaluate("test.stats.offline===1&&test.slot===8&&!test.guru")
    page.evaluate("""()=>{
      const drone=test.cover.find(p=>p.aircast);
      test.crumble(drone,36);
      Object.assign(test.player,{x:drone.x,y:drone.y});test.update(.03);
      if(!test.stats.tape)throw Error('Tape pickup');
      Object.assign(test.player,{x:23.5,y:6.5});
      test.eraseTape();
      if(!test.stats.erased)throw Error('Erase');
      Object.assign(test.player,{x:23.5,y:1.5});test.update(.03)
    }""")
    assert page.inner_text("#heading")=="OFFLINE"
    page.wait_for_function("document.querySelector('#lastLine').textContent.includes('keeping the pool')")
    print("Mia, White Knight, drones, livestream, freeze combos, rooftop checkpoint and ending passed")
    page.click("#closeEnd")
    assert page.input_value("#venue")=="9"
    page.click("#startBtn")
    page.click("#enter")
    page.wait_for_function("document.querySelector('#caption').textContent.includes('head office')")
    page.evaluate("""()=>{
      const {player:p,props,update,board,travel,enemies}=test;
      enemies.forEach(e=>e.stun=100);
      window.go=(x,y)=>{Object.assign(p,{x,y,dir:-Math.PI/2,pitch:0});update(.03)};
      window.claim=id=>{const cams=test.cover.filter(a=>a.security&&a.durability&&Number(a.x>=31)+2*Number(a.y>=31)===id-27);
        if(!cams.length)throw Error("Missing CCTV");
        for(const a of cams)test.crumble(a,4);
        update(.03)};
      window.rideLift=n=>{board(n);travel(3.1);update(.03)};
      for(const a of [...props,...enemies])if(test.map[a.y|0][a.x|0]!=='.')throw Error('Blocked spawn '+a.x+' '+a.y);
      go(15.5,26.5);board(1);if(test.ride)throw Error('Unlocked reception');
      const glass=props.find(a=>a.pane&&a.x===15.5);
      go(15.5,13.3);test.move(p,0,-.2,.18);
      if(p.y!==13.3)throw Error('Walked through glass');
      test.fire();if(glass.durability!==1)throw Error('Glass hit');
      test.crumble(glass,1);test.move(p,0,-.2,.18);
      if(p.y>=13.3)throw Error('Blocked passage');
      claim(27);go(15.5,26.5);
    }""")
    page.keyboard.press("e")
    page.wait_for_function("!test.ride&&test.player.x===46.5")
    page.evaluate("""()=>{
      rideLift(-1);if(test.player.x!==15.5)throw Error('Down');
      rideLift(1);claim(28);go(46.5,26.5);test.board(1);
      if(test.ride)throw Error('CCTV bypassed Payroll');
      go(57.5,5.5);test.paperLeak();go(36.5,24.8);test.paperLeak();
      go(46.5,26.5);rideLift(1);
      claim(29);go(15.5,56.5);
      test.crumble(test.cover.find(a=>a.shred),5);
      test.board(1);if(test.ride)throw Error('Unlocked HR');
    }""")
    page.keyboard.press("Escape")
    page.reload()
    page.click("#continue")
    page.evaluate("""()=>{
      const {player:p,soak,update,guru:b,cover,props}=test;
      if(test.stats.files!==1||test.stats.panes!==1)throw Error('Checkpoint');
      cover.filter(a=>a.shred||a.pane).forEach(a=>test.crumble(a,5));
      test.board(1);test.travel(3.1);
      soak(b,200,1);if(b.hp!==180)throw Error('Early damage');
      Object.assign(p,{x:46.5,y:40.5});update(.03);
      soak(b,200,1);b.wait=0;update(.03);
      if(!b.mark||b.hp!==120)throw Error('No stamp');
      soak(b,200,1);soak(b,200,1);
      const team=test.enemies.filter(e=>e.team);
      if(team.length!==4||!b.locked||b.hp!==60)throw Error('Team shield');
      team.forEach(e=>soak(e,100,1));update(.03);soak(b,200,1);
      Object.assign(p,{x:46.5,y:34.5});update(.03)
    }""")
    assert page.inner_text("#heading")=="RESIGNED"
    page.wait_for_function("document.querySelector('#lastLine').textContent.includes('taking the chair')")
    print("Tower, lift permissions, glass, records checkpoint, HR phases and resignation passed")
    page.click("#closeEnd")
    assert page.input_value("#venue")=="10"
    page.click("#startBtn")
    page.click("#enter")
    page.evaluate("""()=>{
      const {player:p,move,fire,update,props,enemies}=test;
      if(test.slot!==0)throw Error("Weapon not earned");
      for(let i=0;i<22;i++){move(p,0,-.103,.18);update(.03)}
      if(test.slot!==9)throw Error("BFG pickup");
      fire();for(let i=0;i<37;i++)update(.03);
      if(test.stats.panes!==5||test.stats.kos!==5||p.ammo!==0)throw Error("BFG impact");
      for(const a of [...props,...enemies])if(test.map[a.y|0][a.x|0]!=='.')throw Error("Blocked spawn");
      const reachable=()=>{
        const seen=new Set(),queue=[[21,38]];
        while(queue.length){
          const [x,y]=queue.pop(),n=y*64+x;
          if(seen.has(n)||test.map[y][x]!=='.')continue;
          seen.add(n);queue.push([x+1,y],[x-1,y],[x,y+1],[x,y-1]);
        }
        return (x,y)=>seen.has((y|0)*64+(x|0));
      };
      for(const name of ['EAST','WEST','VENT']){
        const a=props.find(q=>q.station===name),can=reachable();
        if(can(21,2)||!can(a.x,a.y))throw Error("Valve route "+name);
        Object.assign(p,{x:a.x,y:a.y+.65});if(name==='VENT')test.time(0);test.stationUse();update(.02);
      }
      if(!reachable()(21,2))throw Error("Unreachable exit");
    }""")
    page.keyboard.press('1')
    page.keyboard.press('0')
    page.keyboard.press('Escape')
    page.reload()
    page.click("#continue")
    page.evaluate("""()=>{
      const {player:p,update,guru:b,soak}=test;
      if(test.slot!==9||test.stats.panes!==5)throw Error("BFG checkpoint");
      Object.assign(p,{x:21.5,y:6.5});update(.03);
      for(let phase=1;phase<=3;phase++){
        if(b.phase!==phase||!test.arena)throw Error("Boss phase");
        soak(b,100,9);
        if(phase<3){
          soak(b,100,9);
          if(b.hp!==(3-phase)*60)throw Error("Vent shield");
          for(let i=0;i<48;i++)update(.03);
        }
      }
      Object.assign(p,{x:21.5,y:2.5});update(.03);
    }""")
    assert page.inner_text("#heading")=="HIGH PRESSURE"
    print("BFG charge, five-target burst, pressure valves, checkpoint and Pressure King passed")
    page.click("#closeEnd")
    assert page.input_value("#venue")=="11"
    page.click("#startBtn")
    page.click("#enter")
    page.wait_for_function("document.querySelector('#caption').textContent.includes('MIA')")
    page.wait_for_function("document.querySelector('#caption').textContent.includes('annual leave')")
    page.evaluate("""()=>{
      const {player:p,enemies,update,props,move,soak}=test;
      enemies.forEach(e=>e.stun=100);
      for(const a of [...props,...enemies])if(test.map[a.y|0][a.x|0]!=='.')throw Error("Blocked park spawn");
      for(let i=0;i<15;i++){move(p,0,-.14,.18);update(.03)}
      if(test.slot!==10)throw Error("Duck pickup");
      const frank=enemies.find(e=>e.type===2);
      soak(frank,2,0);if(frank.ring!==2||frank.hp!==6)throw Error("Armour");
      for(let i=0;i<10;i++)update(.03);test.fire();update(.03);if(!test.balloons.some(b=>b.duck))throw Error("Duck launch");
    }""")
    page.mouse.click(640,360,button='right')
    page.wait_for_function("test.balloons.filter(b=>b.small).length===6")
    page.evaluate("Object.assign(test.player,{x:19.5,y:41.5})")
    page.keyboard.press("e")
    page.wait_for_function("test.player.y===28.5")
    page.evaluate("""()=>{
      const {props,update,player:p,crumble}=test;
      crumble(props.find(a=>a.tank),2);
      if(!test.stats.leak)throw Error("Leak");
      const reach=()=>{
       const q=[[24,42]],seen=new Set();
       while(q.length){
        const [x,y]=q.pop(),i=y*64+x;
        if(test.map[y][x]!=='.'||seen.has(i))continue;
        seen.add(i);q.push([x-1,y],[x+1,y],[x,y-1],[x,y+1]);
       }
       return (x,y)=>seen.has((y|0)*64+(x|0));
      };
      if(test.cards!==5||reach()(24,2))throw Error('Park gate bypass');
      const slide=props.find(b=>b.slide&&b.x<15);
      if(!reach()(slide.x,slide.y))throw Error('Blocked slide');
      Object.assign(p,{x:slide.x,y:slide.y});test.startSlide(slide);test.slideStep(1.4);update(.03);
      if(!reach()(24,2))throw Error("Blocked VIP");
    }""")
    page.keyboard.press('Escape')
    page.reload()
    page.click('#continue')
    page.evaluate("""()=>{
      const {player:p,guru:b,update,soak}=test;
      if(!(test.inventory&1024)||!test.stats.leak)throw Error("Duck save");
      Object.assign(p,{x:24.5,y:10.5});update(.03);
      for(let i=0;i<3;i++)soak(b,100,3);
      if(b.phase!==3||b.hp!==60)throw Error("Slide shield");
      Object.assign(p,{x:16.5,y:9.9});
    }""")
    page.keyboard.press("e")
    page.wait_for_function("test.guru.hp===45")
    page.evaluate("""()=>{
      test.soak(test.guru,50,3);
      Object.assign(test.player,{x:24.5,y:2.5});test.update(.03)
    }""")
    assert page.inner_text("#heading")=="ALL DRY"
    page.wait_for_function("document.querySelector('#lastLine').textContent.includes('getting married')")
    print("R17 dialogue, duck cluster, armour, slides, leak, VIP gates, save and Moist Father passed")
    page.click("#closeEnd")
    assert page.input_value("#venue")=="12"
    page.click("#startBtn")
    page.click("#enter")
    page.wait_for_function("document.querySelector('#caption').textContent.includes('special day')")
    page.evaluate("""()=>{
      const {player:p,props,enemies,update,route,map}=test;
      for(const a of [...props,...enemies])if(map[a.y|0][a.x|0]!=='.')throw Error("Blocked wedding spawn");
      if(props.some(a=>[27,28,29].includes(a.id)))throw Error('Old pass');
      const path=(x,y)=>route({...p,goal:y*64+x});
      if(path(4,17)<0||path(24,21)>=0||path(24,2)>=0)throw Error('Initial routes');
      const duck=test.art.props[167],mia=test.art.people[12][7];
      if(duck.getContext('2d').getImageData(0,0,112,14).data.some(v=>v))throw Error('Duck bleed');
      if(mia.some(im=>im.getContext('2d').getImageData(0,0,2,im.height).data.some(v=>v)))throw Error('Mia bleed');
      p.y=42.5;update(.03);
      if(test.slot!==11)throw Error("Champagne pickup");
    }""")
    page.keyboard.down("q")
    page.evaluate("for(let i=0;i<30;i++)test.update(.05)")
    page.keyboard.up("q")
    page.evaluate("""()=>{
      test.fire();
      if(test.player.ammo!==40||!test.balloons.some(b=>b.gold))throw Error("Supernova charge");
      for(let i=0;i<20;i++)test.update(.05);
    }""")
    page.mouse.click(640,360,button="right")
    page.wait_for_function("test.player.ammo===36")
    page.evaluate("""()=>{
      const {player:p,cover,update,soak,enemies,annoy}=test;
      annoy(100);test.snap();
      for(let skin=175;skin<=180;skin++){
        const a=cover.find(a=>a.skin===skin&&a.durability);
        const e=enemies.find(e=>e.hp>0&&e!==test.guru&&!e.echo);
        Object.assign(p,{x:a.x,y:a.y+2});
        Object.assign(e,{x:a.x,y:a.y+.9});
        soak(e,100,1);
        if(e.throwTo?.kind!==skin-175)throw Error('Finisher '+skin);
        for(let i=0;i<12;i++)update(.05);
        if(a.durability)throw Error('Impact '+skin);
      }
      test.miaRage(100);
      if(!test.stats.mia.snaps)throw Error("Mia");
    }""")
    page.wait_for_function("document.querySelector('#caption').textContent.includes('LEARNED IT')")
    page.evaluate("""()=>{
      const {player:p,props,cover,update,soak,guru:g,crumble,route}=test;
      crumble(cover.find(a=>a.radioRig),10);
      if(route({...p,goal:21*64+24})<0||route({...p,goal:2*64+24})>=0)throw Error('Wrong shortcut');
      Object.assign(p,{x:24.5,y:21.5});
    }""")
    page.keyboard.press("e")
    page.wait_for_function("test.stats.onAir")
    page.reload()
    page.click("#continue")
    page.wait_for_function("test.stats.onAir && test.stats.cutFeed && test.guru.type===5")
    page.evaluate("""()=>{
      const {player:p,props,cover,update,soak,guru:g,crumble,route}=test;
      if(!test.stats.onAir)throw Error('No takeover');
      p.y=27.5;const t=test.stats.hold;update(.03);
      if(test.stats.hold!==t)throw Error('Progress outside floor');
      p.y=21.5;
      for(let i=0;i<185;i++){p.hp=100;update(.05)}
      if(!test.stats.remixed)throw Error("Mix incomplete");
      if(route({...p,goal:2*64+24})<0)throw Error("Marquee locked");
      Object.assign(p,{x:24.5,y:10.5});update(.03);
      if(!test.arena)throw Error('No speech');
      soak(g,200,1);soak(g,200,1);
      if(g.hp!==120||!g.locked)throw Error("DJ shield");
      for(const a of cover)if(a.dj)crumble(a,20);
      update(.03);
      if(g.phase!==3||g.locked)throw Error("Cart phase");
      for(let i=0;i<60&&!(g.rush>0);i++)update(.05);
      if(!(g.rush>0))throw Error("No charge");
      soak(g,200,1);Object.assign(p,{x:24.5,y:2.5});update(.03);
    }""")
    assert page.inner_text("#heading")=="JUST DRENCHED"
    page.wait_for_function("document.querySelector('#lastLine').textContent.includes('best man')")
    print("Wedding routing, champagne, six finishers, Mia, Chadwick and ending passed")
    assert page.input_value("#venue")=="13"
    page.click("#closeEnd")
    page.click("#startBtn")
    page.click("#enter")
    page.wait_for_function("document.querySelector('#caption').textContent.includes('pressure washer')")
    page.evaluate("""()=>{
      const {player:p,props,map,enemies,update,stats,stepOK,airportUse,flightTarget}=test;
      if(!(test.inventory&2048))throw Error('Wedding carry');
      for(const a of [...props,...enemies])if(map[a.y|0][a.x|0]!=='.')throw Error('Spawn '+a.x+','+a.y);
      const can=(x,y)=>test.route({...p,goal:y*64+x})>=0;
      if(can(9,5)||!can(5,29))throw Error('Security bypass');
      enemies.forEach(e=>e.stun=100);
      Object.assign(p,{x:27.5,y:46.5});
    }""")
    page.keyboard.press("e")
    page.evaluate("""()=>{
      const {player:p,props,update,stats,airportUse,flightTarget}=test;
      if(!stats.checked||stats.seconds<=0)throw Error('Check in');
      const pink=props.find(a=>a.luggage===1),wrong=props.find(a=>a.luggage===2);
      Object.assign(p,{x:wrong.x,y:wrong.y});airportUse();
      if(stats.bag)throw Error('Wrong bag');
      const start=pink.x;
      Object.assign(p,{x:10.5,y:29.5});update(.05);
      if(p.x<=10.5||start===pink.x)throw Error('Conveyor');
      Object.assign(p,{x:pink.x,y:pink.y});airportUse();
      if(!pink.used||flightTarget()!=='A7'||test.route({...p,goal:5*64+9})<0)throw Error('Security access');
      Object.assign(p,{x:25.5,y:27.5});update(.05);
      if(p.y>=27.5)throw Error('North belt');
      Object.assign(p,{x:27.5,y:14.9});airportUse();
      Object.assign(p,{x:25.5,y:27.5});update(.05);
      if(p.y<=27.5)throw Error('Reverse belt');
      Object.assign(p,{x:45.5,y:6.5});update(.05);test.soak(test.guru,500,1);airportUse();
      if(test.guru.hp!==48||test.arena)throw Error('Gate skip');
      Object.assign(p,{x:9.5,y:6.5});airportUse();
      if(flightTarget()!=='B12'||stats.seconds>60)throw Error('Gate change');
      stats.seconds=.01;update(.03);
      if(!stats.missed||flightTarget()!=='REBOOK')throw Error('Deadline');
      Object.assign(p,{x:45.5,y:6.5});airportUse();
      if(!stats.missed)throw Error('Expired boarding');
      Object.assign(p,{x:33.5,y:41.5});airportUse();
      if(stats.missed||stats.delays!==1||!stats.bag||stats.seconds<55)throw Error('Rebooking');
    }""")
    page.keyboard.press("Escape")
    page.reload()
    page.click("#continue")
    page.evaluate("""()=>{
      const {player:p,props,stats,update,soak,guru:g,airportUse,flightTarget}=test;
      if(flightTarget()!=='B12'||!stats.reverse||stats.delays!==1||!props.find(a=>a.luggage===1).used)throw Error('Flight save');
      Object.assign(p,{x:45.5,y:12.5});g.wait=0;update(.02);
      if(!test.arena||!g.wind||stats.reverse)throw Error('Captain telegraph');
      for(let i=0;i<19;i++)update(.05);
      if(!test.cups.some(a=>a.kind==='case'))throw Error('Suitcase throw');
      soak(g,100,1);
      Object.assign(p,{x:45.5,y:6.5});airportUse();
    }""")
    assert page.inner_text("#heading")=="CLEARED FOR TAKEOFF"
    page.wait_for_function("document.querySelector('#lastLine').textContent.includes('airport')")
    print("Airport transfer, voices, bags, walkways, security, rebooking, save, captain and boarding passed")
    assert page.input_value("#venue")=="14"
    page.click("#closeEnd")
    page.click("#startBtn")
    page.click("#enter")
    page.wait_for_function("document.querySelector('#caption').textContent.includes('upgraded')")
    page.evaluate("""()=>{
      const {player:p,stats:s,update,keys,props,map,enemies,shipUse,render,shipStep}=test;
      if(!(test.inventory&2048))throw Error('Airport carry');
      for(const a of [...props,...enemies])if(map[a.y|0][a.x|0]!=='.')throw Error('Ship spawn '+a.x+','+a.y);
      const can=(x,y)=>test.route({...p,goal:y*64+x})>=0;
      if(!can(6,26)||!can(32,26)||!can(19,21)||can(7,11))throw Error('Bulkhead');
      for(const e of enemies)e.stun=100;
      keys.clear();Object.assign(p,{x:19.5,y:55.5});
      for(let i=0;i<22;i++)update(.05);
      const x=p.x;keys.add('z');update(.05);keys.clear();
      if(Math.abs(p.x-x)>.01||s.flood[0]<=.18)throw Error('Brace / leak');
      Object.assign(p,{x:32.5,y:27.5});shipUse();render();
      let old=s.flood[1];update(.05);
      if(s.seals!==2||old<=s.flood[1])throw Error('Seal');
      Object.assign(p,{x:19.5,y:22.5});shipUse();
      if(s.pump)throw Error('Early pump');
      Object.assign(p,{x:6.5,y:27.5});shipUse();
      Object.assign(p,{x:19.5,y:22.5});shipUse();
      if(!s.pump||!can(7,11)||!can(31,11)||test.zAt(19,11)<1)throw Error('Bow');
      keys.add('tab');render();keys.clear();
      for(let i=0;i<90;i++)update(.05);
      if(s.flood.some(Boolean))throw Error('Drain');
    }""")
    page.keyboard.press("Escape")
    page.reload()
    page.click("#continue")
    page.evaluate("""()=>{
      const {player:p,stats:s,shipUse,render,update,soak,guru:g}=test;
      if(!s.pump||test.map[18][19]!=='.')throw Error('Ship checkpoint');
      Object.assign(p,{x:19.5,y:13.5});update(.05);g.wait=0;update(.05);
      if(!test.arena||!g.wind)throw Error('Admiral');
      g.wind=.01;update(.05);render();
      if(!test.cups.some(c=>c.kind==='lobster'))throw Error('Lobster');
      Object.assign(p,{x:7.5,y:12.5});s.roll=1;shipUse();
      if(s.launched)throw Error('Unsafe launch');
      s.roll=0;shipUse();
      if(!s.launched)throw Error('Crew');
      Object.assign(p,{x:31.5,y:12.5});shipUse();
      if(!g.hp)throw Error('Early escape');
      soak(g,99,1);shipUse();
    }""")
    assert page.inner_text("#heading")=="SHIP HAPPENS"
    page.wait_for_function("document.querySelector('#lastLine').textContent.includes('Say the words')")
    print("Ship route, roll, brace, leaks, pump, reload, lobster volley, two launches and finale passed")
    assert page.input_value("#venue")=="15"
    page.click("#closeEnd")
    page.click("#startBtn")
    page.click("#enter")
    page.wait_for_function("document.querySelector('#caption').textContent.includes('guest list') && window.sfx.beat()!=null")
    page.evaluate("""()=>{
      const {player:p,stats:s,update,keys,props,map,enemies,festUse,render,crowd,fans}=test;
      if(!(test.inventory&2048))throw Error('Cruise carry');
      for(const a of [...props,...enemies])if(map[a.y|0][a.x|0]!=='.')throw Error('Festival spawn '+a.x+','+a.y);
      const can=(x,y)=>test.route({...p,goal:y*64+x})>=0;
      if(!can(14,29)||!can(38,29)||can(26,4))throw Error('Stage ramps');
      for(const e of enemies)e.stun=100;
      keys.clear();crowd(0,0);const x=fans[0].x;crowd(4,0);
      if(fans[0].x===x)throw Error('Static fans');
      Object.assign(p,{x,y:34.4});crowd(0,.05);
      if(!s.bumped||p.x===x)throw Error('No crowd push');
      keys.add('z');crowd(0,.05);render();keys.clear();
      if(!s.surf||p.y>=34.4)throw Error('No surf');
      const original=sfx.beat;sfx.beat=()=>4;
      Object.assign(p,{x:13.5,y:29.5});festUse();
      for(let i=0;i<23;i++){update(.05);if(i%7===0)render()}
      if(s.wings!==1||s.perfect!==1||can(26,4)||test.feet(p)!==0)throw Error('Punk dive');
      sfx.beat=()=>5.45;
      Object.assign(p,{x:39.5,y:29.5});festUse();
      for(let i=0;i<23;i++)update(.05);
      if(s.wings!==3||s.perfect!==1||!can(26,4)||s.dives!==2)throw Error('Rave dive');
      keys.add('tab');render();keys.clear();sfx.beat=original;
    }""")
    page.keyboard.press("Escape")
    page.reload()
    page.click("#continue")
    page.evaluate("""()=>{
      const {player:p,stats:s,update,soak,guru:g,fire,render,festUse,cups}=test;
      if(s.wings!==3||test.map[16][26]!=='.')throw Error('Festival reload');
      Object.assign(p,{x:26.5,y:10.5,dir:-Math.PI/2,pitch:0});update(.02);
      if(!s.drop||!test.arena)throw Error('No drop');
      const original=sfx.beat;
      g.wait=10;
      for(let i=0;i<5;i++){
        sfx.beat=()=>i===0?.49:i;
        for(let j=0;j<5;j++)update(.05);
        if(i===4)cups.push({});
        p.dir=Math.atan2(g.y-p.y,g.x-p.x);fire();render();
      }
      if(g.hp!==81||s.bestBeat!==4||cups.length)throw Error('Sync damage '+g.hp+' '+s.bestBeat);
      soak(g,40,1);g.wait=0;update(.05);
      if(g.phase!==2||!g.slam)throw Error('No bass drop');
      sfx.beat=()=>8;update(.05);render();
      if(!cups.some(c=>c.kind==='vinyl'))throw Error('No vinyl');
      Object.assign(p,{x:26.5,y:5.5});soak(g,99,1);sfx.beat=original;festUse();
    }""")
    assert page.inner_text("#heading")=="SOUND OFF"
    page.wait_for_function("document.querySelector('#lastLine').textContent.includes('speak')")
    print("Festival routes, moving fans, surf, dives, beat streak, boss drop, save and ending passed")
    page.click("#closeEnd")
    for venue,title in [(16,"LAST STOP"),(17,"ENCORE FROM HELL"),(18,"DECAF")]:
        if venue==17:
            assert page.input_value("#venue")=="19"
            page.click("#startBtn")
            page.click("#enter")
            page.wait_for_function("document.querySelector('#caption').textContent.includes('instructions')")
            page.evaluate("""()=>{
              const {player:p,update,render,storeUse,keys,saveRun,restoreRun,reset,stepOK,forks,fire,soak}=test;
              const check=(ok,msg)=>{if(!ok)throw Error(msg)};
              function at(x,y,dir=-Math.PI/2){Object.assign(p,{x:x+.5,y:y+.5,hp:100,dir});update(.02);render()}
              function use(x,y){at(x,y+1);storeUse();render()}
              function resume(){
                saveRun();const snap=JSON.parse(localStorage.getItem('drenched.r12.19'));
                reset();restoreRun(snap);render();
              }
              function path(x,y){
                const q=[[p.x|0,p.y|0]],seen=new Set();
                for(let i=0;i<q.length;i++){
                  const [u,w]=q[i],id=w*64+u;
                  if(seen.has(id)||test.map[w]?.[u]!=='.')continue;
                  seen.add(id);
                  if(Math.hypot(x-u,y-w)<=1)return true;
                  if(test.props.some(a=>!a.used&&a.r>.1&&(a.x|0)===u&&(a.y|0)===w))continue;
                  for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){
                    if(stepOK({x:u+.5,y:w+.5},u+.5+dx,w+.5+dy))q.push([u+dx,w+dy]);
                  }
                }
                return false;
              }
              for(const e of test.enemies)check(test.map[e.y|0][e.x|0]==='.'&&!test.props.some(a=>!a.used&&!a.parcel&&a.x===e.x&&a.y===e.y),'bad spawn '+e.x+' '+e.y);
              check(path(7,39)&&path(49,50)&&!path(43,27),'showroom');
              at(28,53);check(test.slot===12,'hose pickup');
              use(49,50);check(test.stats.bay==='EAST'&&path(43,27),'east bay');
              at(43,23,Math.PI);
              for(let j=0;j<27;j++){fire();update(.06)}
              render();check(test.map[23][38]==='.'&&test.stats.broken===1,'hose collapse');
              use(43,27);check(test.stats.driving&&path(34,24),'forklift');
              at(35,24,Math.PI);forks();resume();check(test.stats.driving&&test.stats.load,'loaded save');
              at(33,23,Math.PI);keys.add('w');for(let j=0;j<32;j++)update(.05);keys.clear();render();
              check(test.stats.broken===2&&test.map[23][29]==='.'&&path(14,20),'ram');
              at(15,20,Math.PI);forks();check(test.stats.docked&&path(21,3),'dock');storeUse();check(!test.stats.driving,'park');
              at(21,12);check(test.arena,'manager');const g=test.guru;
              g.wait=0;update(.05);check(g.wind>0,'charge');soak(g,90,4);update(.05);render();check(g.phase===2,'phase');
              for(let j=0;j<42;j++)update(.05);
              check(g.rush<=0,'braking');soak(g,99,4);check(!g.hp,'boss');use(21,3);
            }""")
            assert page.inner_text("#heading")=="FULLY ASSEMBLED"
            page.wait_for_function("document.querySelector('#lastLine').textContent.includes('manager')")
            page.click("#closeEnd")
            print("FUKKEA routes, forklift, hose, collapse, delivery, checkpoint, manager and ending passed")
            assert page.input_value("#venue")=="20"
            page.click("#startBtn")
            page.click("#enter")
            page.wait_for_function("document.querySelector('#caption').textContent.includes('planter')")
            page.evaluate("""()=>{
              const {player:p,update,render,dateUse,keys,saveRun,restoreRun,reset,stepOK,forks,fire,soak}=test;
              const check=(ok,msg)=>{if(!ok)throw Error(msg)};
              function at(x,y,dir=-Math.PI/2){Object.assign(p,{x:x+.5,y:y+.5,hp:100,dir});update(.02);render()}
              function use(x,y){at(x,y+1);dateUse();render()}
              function resume(){
                saveRun();const snap=JSON.parse(localStorage.getItem('drenched.r12.20'));
                reset();restoreRun(snap);render();
              }
              function path(x,y){
                const q=[[p.x|0,p.y|0]],seen=new Set();
                for(let i=0;i<q.length;i++){
                  const [u,w]=q[i],id=w*64+u;
                  if(seen.has(id)||test.map[w]?.[u]!=='.')continue;
                  seen.add(id);
                  if(Math.hypot(x-u,y-w)<=1)return true;
                  if(test.props.some(a=>!a.used&&a.r>.1&&(a.x|0)===u&&(a.y|0)===w))continue;
                  for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){
                    if(stepOK({x:u+.5,y:w+.5},u+.5+dx,w+.5+dy))q.push([u+dx,w+dy]);
                  }
                }
                return false;
              }
              for(const e of test.enemies)check(test.map[e.y|0][e.x|0]==='.'&&!test.props.some(a=>!a.used&&!a.parcel&&a.x===e.x&&a.y===e.y),'bad spawn '+e.x+' '+e.y);

              keys.add('tab');render();keys.clear();
              check(test.enemies.length===32,'opening roster');
              check(test.props.every(a=>test.map[a.y|0][a.x|0]==='.'),'scenery embedded in wall');
              check(new Set(test.props.map(a=>a.y*64+a.x)).size===test.props.length,'overlapping scenery');
              check(!path(28,13)&&path(11,28)&&path(45,28),'lab locked');
              use(11,44);
              const right=k=>test.props.find(a=>a.side===1&&a.profile===k).y|0;
              use(45,right(1));check(test.stats.badDates===1&&!test.stats.matches,'wrong match');
              use(45,right(0));resume();check(test.stats.matches===1,'save pair');
              check(test.stats.matches===1&&test.stats.disabled===1&&path(28,13)&&!path(28,4),'lab open');
              if(!(test.inventory&4096))at(30,50);else{keys.clear();document.dispatchEvent(new KeyboardEvent("keydown",{key:"h"}))}check(test.slot===12,'hose');
              test.time(test.stats.batch+.1);update(.02);render();
              const clones=()=>test.enemies.filter(e=>e.copy!==undefined&&e.hp>0);
              check(clones().length===2,'batch '+clones().length);
              const n=test.enemies.length;soak(clones()[0],99,4);test.time(test.stats.batch+.1);update(.02);
              check(clones().length===2&&test.enemies.length===n,'clone recycling');
              for(const [i,x] of [[1,28],[2,46]]){
                at(x,18);for(let j=0;j<26;j++){fire();update(.05)}render();
                check(test.stats.disabled===(2<<i)-1&&!clones().some(e=>e.copy===i),'vat '+i);
                if(i===1)resume();
              }
              check(path(28,2),'ramp');
              at(28,9);check(test.arena,'arena');const g=test.guru;g.wait=0;
              for(let j=0;j<18;j++)update(.05);
              render();check(test.cups.some(c=>c.kind==='heart'),'volley');
              soak(g,200,4);update(.05);check(g.phase===2&&g.hp===60,'premium');
              soak(g,200,4);use(28,2);
            }""")
            assert page.inner_text("#heading")=="UNMATCHED"
            page.wait_for_function("document.querySelector('#lastLine').textContent.includes('dog')")
            page.click("#closeEnd")
            print("MATCH HQ pairing, clone recycling, vats, checkpoint, Cupid and deletion passed")
            assert page.input_value("#venue")=="21"
            page.click("#startBtn")
            page.click("#enter")
            page.wait_for_function("document.querySelector('#caption').textContent.includes('epoxy')")
            page.evaluate("""()=>{
              const {player:p,update,render,exUse,keys,saveRun,restoreRun,reset,stepOK,forks,fire,soak}=test;
              const check=(ok,msg)=>{if(!ok)throw Error(msg)};
              function at(x,y,dir=-Math.PI/2){Object.assign(p,{x:x+.5,y:y+.5,hp:100,dir});update(.02);render()}
              function use(x,y){at(x,y+1);exUse();render()}
              function resume(){
                saveRun();const snap=JSON.parse(localStorage.getItem('drenched.r12.21'));
                reset();restoreRun(snap);render();
              }
              function path(x,y){
                const q=[[p.x|0,p.y|0]],seen=new Set();
                for(let i=0;i<q.length;i++){
                  const [u,w]=q[i],id=w*64+u;
                  if(seen.has(id)||test.map[w]?.[u]!=='.')continue;
                  seen.add(id);
                  if(Math.hypot(x-u,y-w)<=1)return true;
                  if(test.props.some(a=>!a.used&&a.r>.1&&(a.x|0)===u&&(a.y|0)===w))continue;
                  for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){
                    if(stepOK({x:u+.5,y:w+.5},u+.5+dx,w+.5+dy))q.push([u+dx,w+dy]);
                  }
                }
                return false;
              }
              for(const e of test.enemies)check(test.map[e.y|0][e.x|0]==='.'&&!test.props.some(a=>!a.used&&!a.parcel&&a.x===e.x&&a.y===e.y),'bad spawn '+e.x+' '+e.y);


              check(!path(30,4)&&path(5,32)&&path(50,22),'three branches');
              keys.add('tab');render();keys.clear();
              check(test.enemies.length===33,'opening roster');
              check(test.props.every(a=>test.map[a.y|0][a.x|0]==='.'),'scenery embedded in wall');
              check(new Set(test.props.map(a=>a.y*64+a.x)).size===test.props.length,'overlapping scenery');
              const e=test.enemies;
              at(32,53);
              soak(e[0],90,4);check(e[0].hp===42,'amp shield');
              for(const x of [18,42]){
                at(x,50);for(let j=0;j<9;j++)update(.05);fire();render();
              }
              check(test.stats.broken===2,'amps');
              soak(e[0],90,4);resume();check(!e[0].hp,'saved');
              at(46,29);soak(e[2],99,4);check(e[2].hp===40,'fakes');
              use(50,22);check(!e[2].hidden,'proof');soak(e[2],99,4);
              at(14,30);soak(e[1],90,4);check(e[1].hp===48,'laundry');
              use(5,32);check(e[1].open>0,'spin');soak(e[1],99,4);
              resume();check(test.stats.order.join()==='0,2,1'&&path(30,4),'order and ramp');
              use(23,12);use(37,12);check(test.stats.muted===2,'mute');
              at(30,14);const g=test.guru;g.wait=0;
              for(let j=0;j<25;j++)update(.05);
              render();check(test.cups.some(c=>c.kind==='vinylEx'),'replay');
              for(const hp of [80,40,0]){soak(g,999,4);update(.05);render();check(g.hp===hp,'phase '+hp)}
              use(30,4);
            }""")
            assert page.inner_text("#heading")=="GOOD BOY"
            page.wait_for_function("document.querySelector('#lastLine').textContent.includes('Biscuit')")
            page.click("#closeEnd")
            print("EX FACTOR routes, shields, order, phones, phases and Biscuit passed")
            assert page.input_value("#venue")=="22"
            page.click("#startBtn")
            page.click("#enter")
            page.wait_for_function("document.querySelector('#caption').textContent.includes('good fucking side')")
            page.evaluate("""()=>{
              const {player:p,update,render,tvUse,keys,saveRun,restoreRun,reset,stepOK,forks,fire,soak}=test;
              const check=(ok,msg)=>{if(!ok)throw Error(msg)};
              function at(x,y,dir=-Math.PI/2){Object.assign(p,{x:x+.5,y:y+.5,hp:100,dir});update(.02);render()}
              function use(x,y){at(x,y+1);tvUse();render()}
              function resume(){
                saveRun();const snap=JSON.parse(localStorage.getItem('drenched.r12.22'));
                reset();restoreRun(snap);render();
              }
              function path(x,y){
                const q=[[p.x|0,p.y|0]],seen=new Set();
                for(let i=0;i<q.length;i++){
                  const [u,w]=q[i],id=w*64+u;
                  if(seen.has(id)||test.map[w]?.[u]!=='.')continue;
                  seen.add(id);
                  if(Math.hypot(x-u,y-w)<=1)return true;
                  if(test.props.some(a=>!a.used&&a.r>.1&&(a.x|0)===u&&(a.y|0)===w))continue;
                  for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){
                    if(stepOK({x:u+.5,y:w+.5},u+.5+dx,w+.5+dy))q.push([u+dx,w+dy]);
                  }
                }
                return false;
              }
              for(const e of test.enemies)check(test.map[e.y|0][e.x|0]==='.'&&!test.props.some(a=>!a.used&&!a.parcel&&a.x===e.x&&a.y===e.y),'bad spawn '+e.x+' '+e.y);



              const E=test.enemies;
              check(test.enemies.length===36,'opening roster');
              check(test.props.every(a=>test.map[a.y|0][a.x|0]==='.'),'scenery embedded in wall');
              check(new Set(test.props.map(a=>a.y*64+a.x)).size===test.props.length,'overlapping scenery');
              check(test.inventory&4096,'R27 hose carry');
              function poll(x,y,side){
                use(x,y);check(test.stats.cast,'vote');
                const a=test.stats.ballot[side];tvUse();check(test.stats.ballot[side]===a,'vote spam');
                test.stats.ballot[side]=500;test.stats.left=.01;update(.05);
                check(test.stats.results.at(-1)===side&&test.stats.live==='trial','vote tally');
              }
              keys.add('tab');render();keys.clear();
              check(path(10,50)&&path(46,50)&&!path(28,37),'beach gates');
              poll(26,55,0);soak(E[0],100,4);check(E[0].hp===28,'immunity');
              const crew=E.find(a=>a.extra);
              soak(crew,50,4);check(crew.hp<=0&&E[0].hp===28&&test.stats.round===0,'crew immunity leak');
              use(46,50);check(!test.stats.progress,'order');
              use(10,50);test.stats.left=.01;update(.05);check(test.stats.retakes===1&&!test.stats.progress,'retake');
              test.stats.event=0;update(.05);check(test.stats.results[0]===0,'villa vote');
              use(10,50);use(28,46);use(46,50);soak(E[0],100,4);
              check(path(7,35)&&!path(27,23),'villa opened');
              poll(14,40,0);resume();check(test.stats.results.join()==='0,0','saved votes');
              at(7,38);test.stats.event=0;update(.05);check(test.cups.some(a=>a.kind==='tvDrone'),'drones');
              for(const [x,y] of [[7,38],[27,34],[47,40]]){
                at(x,y);for(let j=0;j<16;j++)update(.05);fire();render();
              }
              check(test.stats.live==='duel','camera hits '+test.stats.progress);soak(E[1],99,4);
              check(path(27,23)&&!path(28,4),'lagoon opened');
              poll(41,26,1);at(27,24);
              for(const [x,y,frames] of [[27,24,62],[13,20,62],[42,25,84]]){at(x,y);for(let j=0;j<frames;j++){p.hp=100;update(.05)}}
              check(test.stats.live==='duel','hold');soak(E[2],99,4);resume();
              check(path(28,4)&&test.stats.results.join()==='0,0,1','stage ramp');
              at(28,11);check(test.arena,'finale');const g=test.guru;
              for(const hp of [84,42,0]){soak(g,300,4);update(.05);render();check(g.hp===hp,'phase '+hp)}
              use(28,4);
            }""")
            assert page.inner_text("#heading")=="CANCELLED"
            page.wait_for_function("document.querySelector('#lastLine').textContent.includes('clap')")
            page.click("#closeEnd")
            print("ISLAND votes, trials, retakes, checkpoint, sabotage, stage and finale passed")
            assert page.input_value("#venue")=="23"
            page.click("#startBtn")
            page.click("#enter")
            page.wait_for_function("document.querySelector('#caption').textContent.includes('podcast')")
            page.evaluate("""()=>{
              const {player:p,update,render,conUse,keys,saveRun,restoreRun,reset,stepOK,forks,fire,soak}=test;
              const check=(ok,msg)=>{if(!ok)throw Error(msg)};
              function at(x,y,dir=-Math.PI/2){Object.assign(p,{x:x+.5,y:y+.5,hp:100,dir});update(.02);render()}
              function use(x,y){at(x,y+1);conUse();render()}
              function resume(){
                saveRun();const snap=JSON.parse(localStorage.getItem('drenched.r12.23'));
                reset();restoreRun(snap);render();
              }
              function path(x,y){
                const q=[[p.x|0,p.y|0]],seen=new Set();
                for(let i=0;i<q.length;i++){
                  const [u,w]=q[i],id=w*64+u;
                  if(seen.has(id)||test.map[w]?.[u]!=='.')continue;
                  seen.add(id);
                  if(Math.hypot(x-u,y-w)<=1)return true;
                  if(test.props.some(a=>!a.used&&a.r>.1&&(a.x|0)===u&&(a.y|0)===w))continue;
                  for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){
                    if(stepOK({x:u+.5,y:w+.5},u+.5+dx,w+.5+dy))q.push([u+dx,w+dy]);
                  }
                }
                return false;
              }
              for(const e of test.enemies)check(test.map[e.y|0][e.x|0]==='.'&&!test.props.some(a=>!a.used&&!a.parcel&&a.x===e.x&&a.y===e.y),'bad spawn '+e.x+' '+e.y);



              const E=test.enemies;

              check(E.length===36&&new Set(E.slice(0,21).map(e=>e.origin)).size===21,'roster');
              check(test.secrets.length===6&&path(30,11)&&path(56,53),'open venue');
              check(test.props.every(a=>test.map[a.y|0][a.x|0]==='.'),'buried prop');
              const rig=()=>test.props.find(a=>a.broadcast);
              keys.add('tab');render();keys.clear();
              use(56,53);check(!test.stats.run,'early lift');
              for(const side of [0,1]){
                reset();at(12,56);
                if(!side){
                  for(let i=0;i<3;i++)soak(test.guru,200,1);
                  check(!test.guru.hp&&!test.stats.run,'boss optional from start');
                  use(56,53);check(!test.stats.run,'boss kill shortcut');
                }else use(10,52);
                use(12,52);check(test.stats.line===side&&test.stats.run===1,'route choice');
                fire();check(test.stats.boost>0,'boost');
                // Force an interception. Verify that it survives the checkpoint.
                const blocker=E[0];
                Object.assign(E[1],{x:side?13.5:12.5,y:side?52.5:51.5});
                update(.04);check(test.stats.rams===1&&E[1].hp<=0,'boosted ram');
                Object.assign(blocker,{x:12.5,y:53.5,stun:0});
                test.stats.grace=0;test.stats.noise=2.59;update(.04);
                check(test.stats.jam,'jam');resume();check(test.stats.jam,'saved jam');
                conUse();check(!test.stats.jam&&test.stats.jams===1,'recover');
                // Isolate the fastest possible rail run from combat and positioning.
                let frames=0;
                while(test.stats.run===1&&frames<3200){
                  for(const e of E)e.stun=5;
                  p.hp=100;test.stats.boost=3;
                  update(.05);frames++;
                  const r=rig();
                  check(test.map[r.y|0][r.x|0]==='.'&&!test.props.some(a=>a.r>.1&&Math.hypot(a.x-r.x,a.y-r.y)<.48),'obstructed line');
                  if(frames===400)resume();
                  if(frames%100===0)render();
                }
                check(test.stats.run===2&&frames>1200,'rail length '+frames);
                console.log('line',side,frames*.05,test.stats.travel);
                use(30,11);resume();check(test.stats.run===3&&path(56,53),'escape');
                test.stats.escape=.02;update(.05);check(test.stats.reinforcements===1,'security wave');
              }
              check(test.guru.hp>0,'live Apex extraction');
              use(56,53);
            }""")
            assert page.inner_text("#heading")=="DEPLATFORMED"
            page.wait_for_function("document.querySelector('#lastLine').textContent.includes('cemetery')")
            page.click("#closeEnd")
            print("PIRATE TV roster, routes, jamming, boost, saves, escape and optional boss passed")
            assert page.input_value("#venue")=="17"
        assert page.input_value("#venue")==str(venue)
        page.click("#startBtn")
        page.click("#enter")
        page.evaluate("""v=>{
          const {player:p,update,render,endUse,soak,keys,saveRun,restoreRun,reset,stepOK}=test;
          function at(x,y){Object.assign(p,{x,y,hp:100,dir:-Math.PI/2});update(.016);render()}
          function use(x,y){at(x+.5,y+1.5);endUse();render()}
          function reload(){
            saveRun();const snap=JSON.parse(localStorage.getItem('drenched.r12.'+v));
            reset();restoreRun(snap);render();
          }
          function check(ok,msg){if(!ok)throw Error(msg)}
          function path(x,y){
            const q=[[p.x|0,p.y|0]],seen=new Set();
            for(let i=0;i<q.length;i++){
              const [u,w]=q[i],id=w*64+u;
              if(seen.has(id)||test.map[w]?.[u]!=='.')continue;
              seen.add(id);
              if(Math.hypot(x-u,y-w)<=1)return true;
              if(test.props.some(a=>!a.used&&a.r>.1&&(a.x|0)===u&&(a.y|0)===w))continue;
              for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){
                if(stepOK({x:u+.5,y:w+.5},u+.5+dx,w+.5+dy))q.push([u+dx,w+dy]);
              }
            }
            return false;
          }
          for(const e of test.enemies)check(test.map[e.y|0][e.x|0]==='.'&&!test.props.some(a=>!a.used&&a.x===e.x&&a.y===e.y),'spawn '+e.x+' '+e.y);
          if(v===16){
            check(path(8,42),'car two');
            use(8,42);check(p.x===26.5,'ladder');
            keys.add('z');test.time(9.3);update(.02);render();check(p.hp===100,'tunnel');
            keys.delete('z');update(.02);check(p.hp<100,'bonk');
            test.time(13);use(24,39);reload();check(test.stats.lane===-1&&path(26,17),'lane');
            at(28.5,31);check(p.hp<100,'live wire');
            use(26,17);check(p.x===8.5&&test.stats.steam,'pressure');use(6,19);check(!test.stats.steam&&path(8,4),'vent');
          }
          if(v===17){
            use(8,15);check(!test.stats.notes,'ritual required');
            check(path(23,37)&&path(8,15)&&path(38,15)&&path(23,21),'grave routes');
            use(6,39);use(6,6);use(40,6);reload();
            check(test.stats.choir===3,'memorials');
            use(23,37);use(8,15);
            const spirit=test.props.find(a=>a.spirit&&!a.used);
            at(8.5,20);check(spirit.id===311,'freeze');p.dir=1.57;update(.02);check(spirit.id===312,'pursuit');
            use(23,21);check(!test.stats.notes,'bad sequence');
            use(8,15);use(38,15);reload();check(test.stats.notes===2,'forgot notes');
            use(23,21);reload();check(test.map[10][23]==='.'&&test.props.some(a=>a.id===314),'portal');
          }
          if(v===18){
            check(path(9,24)&&path(44,25)&&!path(27,4),'seal routes');
            at(27.5,46.5);test.fire();check(Object.keys(test.stats.cold).length,'cool lava');
            at(27.5,54.5);at(9.5,26.5);for(let i=0;i<21;i++){p.hp=100;test.fire();for(let j=0;j<5;j++)update(.05)}
            check(test.stats.notes===1,'forge '+test.props.find(a=>a.mark==='FORGE')?.heat);
            use(44,25);
            for(let i=0;i<210;i++){p.hp=100;p.x=44.5;p.y=26.5;update(.05)}
            reload();check(test.stats.notes===2&&test.map[18][27]==='.'&&path(27,4),'gate '+test.stats.notes+' '+test.stats.solo);
          }
          at(v===16?8.5:v===17?23.5:27.5,v===18?14.5:11.5);
          check(test.arena,'boss inactive');soak(test.guru,44,1);update(.02);render();
          check(test.guru.phase===2,'phase');test.guru.wait=0;
          for(let j=0;j<27;j++)update(.05);
          render();check(test.cups.length,'volley');
          if(v===18){
            check(Object.keys(test.stats.hot).length,'boil');soak(test.guru,40,1);
            for(let j=0;j<17;j++)update(.05);
            check(test.guru.phase===3&&test.cups.length>=16,'hellfire');
            check(test.stats.tempered&&test.stats.backbeat,'seal rewards');
            soak(test.guru,99,1);check(test.guru.hp===40,'skipped rune');
            test.quench();check(test.guru.doused,'counter');
            for(let j=0;j<10;j++)update(.05);
            check(!test.guru.casting&&test.guru.hp===32,'backfire');
          }
          soak(test.guru,99,1);check(!test.guru.hp,'boss');
          use(v===16?8:v===17?23:27,v===17?5:4);
        }""",venue)
        assert page.inner_text("#heading")==title
        page.click("#closeEnd")
        print(title,"passed")
    page.evaluate("""()=>{
      const {player:p,keys,reset,update,fire,render,stepOK,credit}=test;
      for(const v of [4,5,6,7,8,9,11,12]){
        document.querySelector('#venue').value=v;
        keys.clear();reset();
        const {props,map,secrets,cover}=test;
        if(secrets.length!==(v<=5?6:[6,7,9,11,12].includes(v)?7:4)||props.some(a=>a.id>=27&&a.id<=29))throw Error('Layout '+v);
        test.enemies.forEach(e=>e.stun=500);
        const reachable=()=>{
          const seen=new Set(),q=[[p.x|0,p.y|0]];
          if(v===9)q.push([46,26],[15,56],[46,56]);
          while(q.length){
            const [x,y]=q.pop(),i=y*64+x;
            if(map[y]?.[x]!=='.'||seen.has(i))continue;
            seen.add(i);
            for(const [u,w] of [[x-1,y],[x+1,y],[x,y-1],[x,y+1]])
              if(stepOK({x:x+.5,y:y+.5},u+.5,w+.5))q.push([u,w]);
          }
          return (x,y)=>seen.has((y|0)*64+(x|0));
        };
        for(const bit of [1,2,4]){
          const can=reachable();
          for(const a of props)if((a.task&&a.bit===bit||v===8&&a.relay)&&!can(a.x,a.y))throw Error('Goal '+v);
          if(v!==12)credit(bit);
        }
        if(v===8){
          const drone=cover.find(a=>a.aircast);
          test.crumble(drone,36);Object.assign(p,{x:drone.x,y:drone.y});update(.03);
          Object.assign(p,{x:23.5,y:6.5});test.eraseTape();
        }
        if(v===12){
          test.crumble(cover.find(a=>a.radioRig),10);
          Object.assign(p,{x:20.5,y:21.5});test.stats.onAir=true;test.stats.hold=0;
          test.takeover(.1);
          if(test.stats.hold!==.25)throw Error('Spotlight');
          test.takeover(10);
        }
        const can=reachable(),door=secrets[2],{x,y,dx,dy}=door;
        for(const a of props)if((a.id===25||a.slide||a.shred||a.security||a.tank)&&!can(a.x,a.y))throw Error('Exit route '+v);
        if(!can(x-dx,y-dy)||map[y][x]!=='S')throw Error('Secret route '+v);
        Object.assign(p,{x:x-dx+.5,y:y-dy+.5,dir:Math.atan2(dy,dx)});
        update(.01);fire();render();
        if(!door.open||!reachable()(x+dx,y+dy))throw Error('Secret wall '+v);
        Object.assign(p,{x:x+dx+.5,y:y+dy+.5});update(.02);
        if(!props.some(a=>a.hiddenPrize&&a.used))throw Error('Prize '+v);
      }
    }""")
    print("R20 height routes, spotlight and eight secret shots and pickups passed")
    page.evaluate("""()=>{
      const {player:p,reset,update,skyRay}=test;
      for(const [v,x,y,dir] of [[4,28.5,28.5,0],[6,39.5,39.5,-Math.PI/2]]){
        document.querySelector('#venue').value=v;reset();
        if(v===4)test.map[28][33]='.';
        Object.assign(p,{x,y,dir,pitch:.32});update(.001);
        if(skyRay()<1e4)throw Error('Outdoor entrance extends into sky '+v);
      }
    }""")
    print("Lagoon east gate and cafe terrace skyline passed")
    page.evaluate("""()=>{
      for(const v of [12,13,14,15]){
        document.querySelector('#venue').value=v;test.reset();
        test.enemies.forEach(e=>e.stun=10);test.champagneCheck();test.render();
      }
    }""")
    print("Champagne spray and charged shot across all four venues passed")
    browser.close()
    print("Charge, dodge, crash stun and soda collision tests passed")
