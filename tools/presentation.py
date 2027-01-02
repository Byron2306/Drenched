from playwright.sync_api import sync_playwright
from pathlib import Path
import os
with sync_playwright() as q:
 b=q.webkit.launch() if os.getenv('WEBKIT') else q.firefox.launch() if os.getenv('FIREFOX') else q.chromium.launch(executable_path=os.getenv('CHROMIUM'),args=['--disable-gpu','--disable-dev-shm-usage'])
 p=b.new_page(viewport={'width':1280,'height':720})
 errors=[]
 p.on('pageerror',lambda e:errors.append(str(e)))
 def serve(r):
  f=Path(r.request.url.split('local/')[1].split('?')[0])
  if f.name=='main.js':return r.fulfill(content_type='text/javascript',body=f.read_text().replace('prepare().then(', 'window.cmd=code=>eval(code);prepare().then('))
  r.fulfill(path=str(f))
 p.route('http://local/**',serve)
 p.goto('http://local/index.html')
 p.wait_for_selector('#startBtn:enabled',timeout=120000)
 def click(i):p.click('#'+i,timeout=8000)
 def code(js):return p.evaluate('cmd',js)
 def shot(n):
  if os.getenv('SHOTS'):p.screenshot(path=os.environ['SHOTS']+'/'+n+'.jpg')
 click('creditBtn');shot('staff');p.keyboard.press('Escape')
 click('tour')
 assert code("$('tourProgress').children.length")==25
 p.locator('#cards button').first.focus();p.keyboard.press('ArrowRight')
 assert code("document.activeElement===$('cards').children[1]")
 p.keyboard.press('Escape')
 for w,h in [(390,844),(800,450),(1280,720)]:
  p.set_viewport_size({'width':w,'height':h})
  shot('menu'+str(w));click('filmBtn');click('filmScript')
  assert p.locator('#scriptList button').count()==14
  assert code("Array.from($('scriptList').children).every((b,i)=>b.lastChild.textContent===opening[i][3])")
  shot('script'+str(w))
  p.locator('#scriptList button').nth(8).click()
  assert 'COFFEE' in p.inner_text('#words')
  shot('film'+str(w));click('skip')
 click('options')
 prefs=['soundText','steady','opaque','toggleMap','bigSight','cleanHud']
 for i in prefs:p.check('#'+i)
 p.keyboard.press('Escape');p.reload();p.wait_for_selector('#startBtn:enabled',timeout=90000)
 assert all(p.is_checked('#'+i) for i in prefs)
 for n in code('campaign'):
  code('story('+str(n)+')')
  code("$('briefScript').click()")
  assert code("$('scriptList').children.length===4"),n
  for i in range(4):
   if i:code("$('briefScript').click()")
   assert code("""(()=>{
    const b=$('scriptList').children[%d],line=b.lastChild.textContent;
    b.click();return !!line && $('briefLine').textContent===line
   })()"""%i),n
  code("$('briefSkip').click();$('briefPrev').click();$('back').click()")
  code("$('venue').value='%d';reset();render()"%n)
 assert not errors,errors
 p.reload();p.wait_for_selector('#startBtn:enabled',timeout=90000)
 p.select_option('#venue','24');click('startBtn');click('briefPlay')
 shot('agency');p.keyboard.press('ArrowRight')
 assert p.inner_text('#briefScene')=='FOLLOW THE LEAD'
 click('enter');p.wait_for_timeout(300)
 for state in [True,False]:
  p.keyboard.press('Tab')
  assert code("keys.has('tab')")==state
 p.wait_for_selector("#hud:not(.mapOpen)",timeout=3000)
 code("window.sfx.play('warning',{x:player.x-Math.sin(player.dir),y:player.y+Math.cos(player.dir)})")
 assert 'RIGHT' in p.inner_text('#soundCue')
 assert p.is_visible('#soundCue')
 shot('hud');p.keyboard.press('Escape')
 code('playCoda({ward:"held",receipts:14,bosses:8,kos:23,time:70,found:2,total:3},true)')
 click('roll');shot('credits');assert 'CREDITS' in p.inner_text('#endCount')
 click('closeEnd')
 assert not errors,errors
 print('Passed menus, 14 intro cues, 100 briefing cues, 25 HUD renders, preferences, map, directional warning and credits')
 b.close()
