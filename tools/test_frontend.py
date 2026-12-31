"""Campaign navigation, pause, preferences and last-act handoff with actual browser saves."""
from pathlib import Path
import os
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv('CHROMIUM'), args=[
        '--no-zygote', '--disable-gpu', '--disable-dev-shm-usage', '--disable-software-rasterizer'])
    page = browser.new_page(viewport={'width':1280,'height':720})
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))

    def serve(route):
        path = root / route.request.url.split('local/')[1]
        if path.name == 'main.js':
            route.fulfill(content_type='text/javascript',body=path.read_text().replace(
                'prepare().then(', """window.finishTest=title=>{
                  inventory|=1<<12;
                  stop(title,true);
                  return [advance,readSlot(advance)?.inventory,localStorage.getItem(saveKey+'last')];
                };
                window.gear=()=>inventory;
                prepare().then("""))
        else:
            route.fulfill(path=str(path))

    page.route('http://local/**',serve)
    page.goto('http://local/index.html')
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
    assert total==24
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
    assert page.evaluate('gear()')&4096
    page.keyboard.press('Escape')
    page.click('#home')
    assert page.is_visible('#continue')
    page.reload()
    page.wait_for_selector('#continue')
    assert page.is_checked('#contrast') and page.input_value('#venue')=='18'
    page.click('#continue')
    assert page.evaluate('gear()')&4096 and page.is_hidden('#menu')
    assert not errors,errors
    print('24 cards, settings, pause, Manosphere to Encore to Hell and saved hose passed')
    browser.close()
