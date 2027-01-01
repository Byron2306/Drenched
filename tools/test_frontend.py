"""Campaign navigation, pause, preferences and last-act handoff with actual browser saves."""
from pathlib import Path
import os
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv('CHROMIUM'), args=[
        '--no-zygote','--js-flags=--max-old-space-size=384','--disable-accelerated-2d-canvas', '--disable-gpu', '--disable-dev-shm-usage', '--disable-software-rasterizer'])
    page = browser.new_page(viewport={'width':1280,'height':720})
    page.set_default_timeout(150000)
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))

    def serve(route):
        path = root / route.request.url.split('local/')[1].split('?')[0]
        if path.name == 'main.js':
            route.fulfill(content_type='text/javascript',body=path.read_text().replace(
                'prepare().then(', """window.finishTest=title=>{
                  inventory|=1<<12;
                  if(level===17)stats.requiem=true;
                  stop(title,true);
                  return [advance,readSlot(advance)?.inventory,localStorage.getItem(saveKey+'last')];
                };
                window.ward=()=>stats.ward&&!stats.spent;
                window.rescue=()=>{guardUntil=0;damage(500);return stats.spent&&player.hp===35};
                window.gear=()=>inventory;
                prepare().then("""))
        else:
            route.fulfill(path=str(path))

    page.route('http://local/**',serve)
    page.goto('http://local/index.html')
    page.wait_for_function("!document.getElementById('startBtn').disabled")
    page.click('#options')
    page.check('#contrast')
    page.check('#motion')
    page.click('#prefs [data-close]')
    page.click('#tour')
    cards=page.locator('#cards button')
    total=0
    for tab in page.locator('#acts button').all():
        tab.click()
        total+=cards.count()
        assert cards.evaluate_all("a=>a.every(b=>b.querySelector('span').style.backgroundImage.includes('url'))")
    assert total==25
    page.locator('#acts button').nth(3).click()
    cards.last.click()
    assert page.input_value('#venue')=='23'
    for title,n in [('DEPLATFORMED',17),('ENCORE FROM HELL',18)]:
        page.click('#startBtn')
        page.click('#enter')
        a,gear,last=page.evaluate('t=>finishTest(t)',title)
        assert a==n and last==str(n) and gear&4096
        page.click('#closeEnd')
        assert page.input_value('#venue')==str(n)
    page.click('#startBtn')
    page.click('#enter')
    assert page.evaluate('gear()')&4096 and page.evaluate('ward()')
    page.keyboard.press('Escape')
    page.click('#home')
    assert page.is_visible('#continue')
    page.reload()
    page.wait_for_selector('#continue')
    assert page.is_checked('#contrast') and page.input_value('#venue')=='18'
    page.click('#continue')
    assert page.evaluate('gear()')&4096 and page.is_hidden('#menu')
    assert page.evaluate('ward()')
    assert page.evaluate('rescue()')
    page.evaluate("finishTest('DECAF')")
    page.click('#endPause')
    assert page.text_content('#endPause')=='Play'
    page.click('#endNext')
    page.click('#endNext')
    page.click('#endPause')
    page.wait_for_selector('#cutFeed',timeout=16000)
    page.keyboard.press('e')
    assert 'OFF AIR' in page.inner_text('#credits')
    page.click('#roll')
    page.wait_for_function("document.querySelector('#credits').innerText.includes('DRENCHED')")
    page.click('#closeEnd')
    page.click('#bookBtn')
    page.click('#journalCount')
    page.get_by_text('Replay the ending',exact=False).click()
    page.click('#roll')
    page.click('#endNext')
    page.click('#endNext')
    assert 'heart stopped' in page.inner_text('#lastLine')
    page.keyboard.press('Escape')
    assert page.is_visible('#book')
    assert not errors,errors
    print('25 cards, settings, pause, Manosphere to Encore to Hell and saved hose passed')
    browser.close()
