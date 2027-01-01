"""Play the cold open in the actual offline build with a fresh profile."""
import os,sys
from pathlib import Path
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.getenv('CHROMIUM'),args=[
        '--no-zygote','--disable-gpu','--disable-dev-shm-usage','--disable-software-rasterizer'])
    p=browser.new_page(viewport={'width':1280,'height':720})
    errors=[]
    p.on('pageerror',lambda e: errors.append(str(e)))
    p.add_init_script("""window.sounds=[];window.Audio=class extends Audio {
      constructor(src){super(src);window.sounds.push(this)}
    }""")
    p.set_default_timeout(120000)
    p.goto(Path(sys.argv[1]).resolve().as_uri(),timeout=120000)
    p.screenshot(path='/tmp/menu.jpg')
    p.click('#filmBtn')
    p.wait_for_timeout(500)
    p.screenshot(path='/tmp/movie.jpg')
    p.keyboard.press('Space')
    p.keyboard.press('ArrowRight')
    assert p.inner_text('#speaker')=='ROXY'
    assert 'dressing room' in p.inner_text('#words')
    p.keyboard.press('ArrowLeft')
    p.keyboard.press('Escape')
    assert p.is_visible('#menu')
    p.set_viewport_size({'width':390,'height':844})
    p.screenshot(path='/tmp/phone.jpg')
    p.set_viewport_size({'width':1280,'height':720})
    p.click('#startBtn',timeout=120000)
    p.wait_for_selector('#film',timeout=2000)
    p.wait_for_timeout(1000)
    assert p.evaluate('sounds.some(a=>!a.paused&&a.currentTime>0)')
    p.wait_for_selector('#chapter',timeout=90000)
    assert p.evaluate('sounds.slice(0,-1).every(a=>a.paused&&!a.error)')
    p.wait_for_function('!sounds.at(-1).paused && sounds.at(-1).currentTime>0')
    p.click('#back')
    p.click('#startBtn')
    assert p.is_visible('#chapter')
    p.click('#back')
    p.click('#filmBtn')
    p.click('#skip')
    assert p.is_visible('#menu')
    assert not errors,errors
    print('Offline opening, audio, full playback, campaign handoff, skip and replay passed')
    browser.close()
