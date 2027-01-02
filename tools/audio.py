"""Run game mixer in Chromium with the real bank, then measure stereo output offline."""
from playwright.sync_api import sync_playwright
from pathlib import Path
import os
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM'),args=['--disable-gpu','--disable-dev-shm-usage','--autoplay-policy=no-user-gesture-required'])
    page=b.new_page()
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.on('console',lambda e:print(e.text[:140]) if e.type in ['error','warning'] else None)
    def serve(r):
        f=Path(r.request.url.split('local/')[1].split('?')[0])
        if f.name=='index.html':
            return r.fulfill(content_type='text/html',body=f.read_text().split('<script src="src/main')[0].replace('<link rel="stylesheet" href="src/style.css?v=42b">',''))
        if f.name=='sfx.js':
            return r.fulfill(content_type='text/javascript',body=f.read_text().replace('  window.sfx={','  window.checkAudio=async()=>{'+Path('tools/audio.js').read_text()+'};window.sfx={'))
        r.fulfill(path=str(f))
    page.route('http://local/**',serve)
    page.goto('http://local/index.html')
    print(page.evaluate('checkAudio()'))
    b.close()
    assert not errors,errors
