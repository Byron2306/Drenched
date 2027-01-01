"""Exercise each briefing in an offline release without entering combat."""
from pathlib import Path
import os,sys
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.getenv('CHROMIUM'),args=[
        '--no-zygote','--disable-gpu','--disable-dev-shm-usage','--disable-software-rasterizer'])
    page=browser.new_page(viewport={'width':1280,'height':720})
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.add_init_script("""window.Audio=class extends Audio{
        constructor(src){super(src);window.current=this}
    }""")
    page.goto(Path(sys.argv[1]).resolve().as_uri(),timeout=120000)
    page.wait_for_selector('#startBtn:enabled',timeout=60000)
    page.evaluate("document.querySelector('#filmBtn').click()")
    page.click('#skip')
    for n in range(25):
        page.select_option('#venue',str(n))
        page.click('#startBtn')
        if page.is_visible('#film'):
            page.click('#skip')
        page.wait_for_function('current.readyState>=2 && current.currentTime>0')
        page.evaluate('current.currentTime=6.25')
        page.wait_for_selector('#briefClue')
        page.click('#briefPlay')
        assert page.evaluate('current.paused')
        if n in [0,7,18,22]:
            page.screenshot(path=f'/tmp/brief{n}.jpg')
        page.click('#briefPlay')
        page.evaluate('current.currentTime=18.8')
        page.wait_for_function("document.getElementById('briefScene').textContent==='WATCH OUT'")
        if n!=18:
            page.click('#briefSkip')
        page.wait_for_function("document.getElementById('briefPlay').textContent==='Replay'")
        assert page.evaluate('current.paused')
        page.click('#briefPlay')
        page.click('#back')
        assert page.evaluate("current.paused && !current.hasAttribute('src')")
    assert not errors,errors
    print('25 / 25 offline briefings passed')
    browser.close()
