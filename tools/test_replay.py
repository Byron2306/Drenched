"""Replay rules, saves and results in a fresh browser context."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv('CHROMIUM'))
    page = browser.new_page(viewport={'width':960,'height':540})
    errors = []
    page.on('pageerror',lambda e:errors.append(str(e)))

    def serve(route):
        path = root / route.request.url.split('local/')[1]
        if path.name != 'main.js':
            return route.fulfill(path=str(path))
        script = path.read_text().replace('prepare().then(', '''
        window.verifyReplay=()=>{
          const check=(x,label)=>{if(!x)throw Error(label)};
          const start=id=>{
            configureRun(id);restart=true;restoring=false;playing=false;
            window.sfx.init=window.sfx.playMusic=window.sfx.play=()=>{};
            canvas.requestPointerLock=()=>Promise.resolve();
            begin({clientX:0,clientY:0});cancelAnimationFrame(raf);
          };
          localStorage.setItem('drenched.best.18.1','150');
          $('venue').value=0;start('story');
          const hp=enemies[2].hp;
          saveRun();const story=stored(saveKey+0);
          start('plus');check(inventory===8191&&enemies[2].hp===hp+2,'plus equipment and health');
          for(const weapon of [10,11,12]){
            const e=enemies[2];e.hp=20;soak(e,1,weapon);
            check(Number.isFinite(e.x+e.y+e.stun),'invalid impact '+weapon);
          }
          soak(enemies[1],1,8);check(frozen(enemies[1]),'early freeze');
          select(11,true);keys.add('q');update(.05);keys.delete('q');
          check(stats.pressure>0,'early champagne');fizz(player.x,player.y);
          stats.turret={until:clock-.1};update(.016);check(!stats.turret,'early sprinkler expiry');
          player.hp=51;saveRun();check(stored('drenched.r12.0')===story,'overwrote campaign');
          const snapshot=readSlot(0);reset();restoreRun(snapshot);
          check(player.hp===51&&inventory===8191,'restore');
          stats.elapsed=45;stop('BAR CLEARED',true);
          check(advance===1&&readSlot(1).inventory===8191&&stored('drenched.r32.plus.best.0.1')==='45','carry');
          check(!stored('drenched.best.0.1'),'time isolation');
          $('venue').value=0;start('glass');damage(1);check(!player.hp,'glass hit');
          start('fury');check(patience===100,'short fuse');damage(10);check(player.hp===80,'double damage');
          start('rush');stats.kos=2;stats.elapsed=99;check(secondsLeft()===1,'time');
          stop('BAR CLEARED',true);check(wonBadge('CLOSING TIME')&&wonBadge('OVERTIME'),'achievements');
          start('rush');stats.elapsed=91;last=performance.now();loop(last);
          check(!playing&&$('heading').textContent==='WIPED OUT','timeout');
          start('daily');const id=level;check($('venue').disabled&&inventory===8191,'daily loadout');
          stats.elapsed=12;stop('DAILY CLEAR',true);
          check(+ $('venue').value===id&&advance===-1&&wonBadge('REGULAR'),'daily exit');
          configureRun('story');check(! $('venue').disabled&&stored('drenched.r12.0')===story,'campaign return');
        };
        prepare().then(''')
        route.fulfill(content_type='text/javascript',body=script)

    page.route('http://local/**',serve)
    page.goto('http://local/index.html')
    page.click('#replay')
    assert page.locator('#runs button').count()==6 and page.locator('#medals div').count()==26
    assert page.locator('#runs button').nth(1).is_disabled()
    page.locator('#runs button').nth(2).click()
    assert 'Glass' in page.text_content('#replay')
    page.evaluate('verifyReplay()')
    assert not errors,errors
    print('Replay menu, unlock, NG+, saves, damage, timer, daily and achievements passed')
    browser.close()
