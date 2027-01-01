"""Replay the complete ending from a saved Book snapshot, offline."""
from pathlib import Path
import sys,os
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=os.getenv("CHROMIUM"),args=['--no-zygote','--disable-gpu','--disable-dev-shm-usage'])
    p=b.new_page(viewport={'width':1280,'height':720})
    errors=[]
    p.on('pageerror',lambda e:errors.append(str(e)))
    p.set_default_timeout(120000)
    p.add_init_script("""localStorage.setItem('drenched.burn.1',JSON.stringify({
        tested:{},proof:{6:1},visited:{6:true},heard:0,wins:0,folds:0,
        coda:{ward:'held',receipts:1,sleeve:true,bosses:1,kos:12,time:100,found:1,total:2}
    }));
    window.sounds=[];window.Audio=class extends Audio{
        constructor(src){super(src);sounds.push(this)}
    }""")
    p.goto(Path(sys.argv[1]).resolve().as_uri())
    p.click('#bookBtn')
    p.click('#journalCount')
    p.locator('#journal button').first.click()
    p.wait_for_selector('#cutFeed',timeout=30000)
    p.screenshot(path='/tmp/cutE.jpg')
    p.keyboard.press('e')
    p.wait_for_function("document.getElementById('credits').textContent.includes('ORDER 07')",timeout=65000)
    p.wait_for_function("document.getElementById('endPause').textContent==='Replay'",timeout=50000)
    assert 'Both hands' in p.inner_text('#lastLine')
    assert p.evaluate("sounds.slice(-6).every(a=>!a.error&&a.paused)")
    p.click('#endPause')
    p.click('#closeEnd')
    assert p.is_visible('#book') and not errors,errors
    print('Offline Side B, three knocks, sleeve, final shot, credits, audio and replay passed')
    b.close()
