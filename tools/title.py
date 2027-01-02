"""Check the real menu stream and agency voice in Playwright, online or offline."""
from pathlib import Path
import os,sys
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    browser=sys.argv[1] if len(sys.argv)>1 else 'chromium'
    opts=dict(executable_path=os.getenv('CHROMIUM'),args=['--disable-gpu','--autoplay-policy=user-gesture-required']) if browser=='chromium' else {}
    b=getattr(pw,browser).launch(**opts)
    p=b.new_page(viewport={'width':1280,'height':720})
    errors=[]
    p.on('pageerror',lambda e:errors.append(str(e)))
    p.add_init_script("""window.clips=[];window.Audio=class extends Audio{
      constructor(...args){super(...args);clips.push(this)}
    }""")
    def serve(route):
        f=Path(route.request.url.split('local/')[1].split('?')[0])
        # Ogg duration and seeking rely on byte ranges, as on Pages.
        requested=route.request.headers.get('range')
        if f.suffix=='.ogg' and requested:
            lo,hi=requested.removeprefix('bytes=').split('-')
            size=f.stat().st_size
            start=int(lo or 0)
            end=min(int(hi or size-1),size-1)
            return route.fulfill(status=206,content_type='audio/ogg',headers={
                'Accept-Ranges':'bytes','Content-Range':f'bytes {start}-{end}/{size}'
            },body=f.read_bytes()[start:end+1])
        route.fulfill(path=str(f))
    p.route('http://local/**',serve)
    p.goto(Path(sys.argv[2]).resolve().as_uri() if len(sys.argv)>2 else 'http://local/index.html',timeout=120000)
    p.wait_for_selector('#startBtn:enabled',timeout=120000)
    p.set_default_timeout(8000)
    p.evaluate("window.theme=clips.find(a=>a.loop)")
    if os.getenv('SHOTS'):p.screenshot(path='/tmp/music45.jpg')
    if p.evaluate('theme.paused'):p.click('#themeButton')
    p.wait_for_function('theme.currentTime>.15 && theme.volume>.1')
    p.evaluate('theme.currentTime=theme.duration-.22')
    p.wait_for_function('theme.currentTime<1')
    p.click('#themeButton');p.wait_for_function('theme.paused')
    p.click('#themeButton');p.wait_for_function('!theme.paused')
    p.click('#options');p.locator('#music').press('Home')
    p.wait_for_function('theme.paused && !theme.volume')
    p.locator('#music').press('End')
    p.wait_for_function('!theme.paused && theme.volume>.64')
    p.keyboard.press('Escape')
    p.click('#filmBtn');p.wait_for_function('theme.paused')
    p.click('#skip');p.wait_for_function('!theme.paused')
    p.select_option('#venue','24');p.click('#startBtn')
    p.wait_for_function('theme.paused && clips.at(-1).currentTime>.1')
    print(browser,p.evaluate('[theme.duration,clips.at(-1).duration,clips.at(-1).src.slice(-26)]'),flush=True)
    assert p.evaluate('Math.abs(clips.at(-1).duration-20)<.05')
    p.click('#back');p.wait_for_function('!theme.paused')
    p.click('#startBtn');p.click('#enter');p.wait_for_function('theme.paused')
    p.keyboard.press('Escape');p.wait_for_selector('#home')
    assert p.evaluate('theme.paused')
    p.click('#home');p.wait_for_function('!theme.paused')
    assert not errors,errors
    print('menu, seam, volume, intro, agency, game, pause and title return passed')
    b.close()
