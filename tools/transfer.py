"""Exercise the standalone download, import to a separate local web origin and undo."""
import os,sys,json,tempfile
from pathlib import Path
from playwright.sync_api import sync_playwright
with sync_playwright() as pw, tempfile.TemporaryDirectory() as folder:
    b=pw.webkit.launch() if os.getenv('WEBKIT') else pw.firefox.launch() if os.getenv('FIREFOX') else pw.chromium.launch(executable_path=os.getenv('CHROMIUM'),args=['--disable-gpu','--disable-dev-shm-usage'])
    errors=[]
    def open_game(url):
        p=b.new_page(viewport={'width':1120,'height':720})
        p.on('pageerror',lambda e:errors.append(str(e)))
        p.set_default_timeout(90000)
        def serve(r):
            f=Path(r.request.url.split('local/')[1].split('?')[0])
            r.fulfill(path=str(f))
        p.route('http://local/**',serve)
        p.goto(url)
        p.wait_for_selector('#startBtn:enabled:has-text("START GAME")')
        return p
    def saves(p):
        p.click('#options')
        p.click('#openSaves')
        p.wait_for_selector('#saves[open]')
    def apply(p):
        with p.expect_navigation():
            p.click('#applySave')
        p.wait_for_selector('#startBtn:enabled:has-text("START GAME")')
    def export(p,name):
        with p.expect_download() as d:
            p.click('#exportSave')
        path=Path(folder)/name
        d.value.save_as(str(path))
        return path
    p=open_game(Path(sys.argv[1]).resolve().as_uri())
    p.select_option('#venue','24')
    p.click('#startBtn')
    p.click('#enter')
    p.wait_for_timeout(550)
    p.keyboard.press('Escape')
    p.click('#home')
    p.click('#options')
    p.check('#centreAudio')
    p.locator('#music').press('Home')
    p.click('#openSaves')
    path=export(p,'backup.json')
    profile=json.loads(json.loads(path.read_text())['payload'])['data']
    assert 'drenched.r12.24' in profile and 'drenched.burn.1' in profile,profile.keys()
    print('Offline checkpoint exported',flush=True)
    p.close()
    p=open_game('http://local/index.html')
    saves(p)
    p.set_input_files('#saveFile',dict(name='bad.json',mimeType='application/json',buffer=b'{"game":"Drenched"}'))
    p.wait_for_selector('#storageState:has-text("Invalid")')
    assert not p.is_visible('#savePreview')
    p.set_input_files('#saveFile',str(path))
    p.click('#cancelSave')
    assert not p.is_checked('#centreAudio')
    p.set_input_files('#saveFile',str(path))
    apply(p)
    print('After reload', p.input_value('#venue'), p.is_visible('#continue'),p.input_value('#music'),p.is_checked('#centreAudio'),p.locator('#saveNote').text_content(),p.evaluate('Object.keys(localStorage)'),errors,flush=True)
    assert p.input_value('#venue')=='24' and p.is_visible('#continue')
    assert p.is_checked('#centreAudio') and p.input_value('#music')=='0'
    saves(p)
    copied=json.loads(json.loads(export(p,'copy.json').read_text())['payload'])['data']
    assert all(copied.get(k)==v for k,v in profile.items())
    print('Preview, cancel, transfer, reload and re-export passed',flush=True)
    p.click('#undoImport')
    apply(p)
    assert not p.is_checked('#centreAudio') and not p.is_visible('#continue')
    assert not errors,errors
    print('Undo passed',flush=True)
    b.close()
