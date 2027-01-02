"""Black-box opening fights. Run with path to standalone, difficulty and optional venue numbers.
Only browser inputs and the visible menu/HUD. No injected JS, grants, clocks or targeting."""
from playwright.sync_api import sync_playwright
from pathlib import Path
import sys, os, json
with sync_playwright() as pw:
 b=pw.webkit.launch() if os.getenv('WEBKIT') else pw.firefox.launch() if os.getenv('FIREFOX') else pw.chromium.launch(args=['--disable-gpu','--disable-dev-shm-usage'],executable_path=os.getenv('CHROMIUM'))
 p=b.new_page(viewport={'width':1024,'height':640})
 errors=[]
 p.on('pageerror',lambda e:errors.append(str(e)))
 p.goto((sys.argv[1] if sys.argv[1].startswith('http') else Path(sys.argv[1]).resolve().as_uri()),timeout=120000)
 p.wait_for_selector('#startBtn:enabled',timeout=120000)
 p.set_default_timeout(20000)
 ui=lambda id:p.locator('#'+id)
 out=Path('live-'+Path(sys.argv[1]).stem+'-'+sys.argv[2]);out.mkdir(exist_ok=True)
 for n in [int(x) for x in sys.argv[3:] if x!='--photos'] or range(25):
  ui('difficulty').select_option(sys.argv[2])
  ui('venue').select_option(str(n))
  ui('startBtn').click()
  if ui('skip').is_visible():ui('skip').click()
  ui('enter').click()
  p.wait_for_timeout(350)
  p.keyboard.down('w')
  p.wait_for_timeout(800)
  p.keyboard.down('Space')
  p.wait_for_timeout(1400)
  p.keyboard.up('w')
  for key,ms in [('a',650),('d',1200),('a',550),('w',1300),('s',800),('d',500),('a',1000)]:
   p.keyboard.down(key)
   p.wait_for_timeout(ms)
   p.keyboard.up(key)
   if ui('menu').is_visible():break
   if ms==1200:p.keyboard.press('r')
  p.keyboard.up('Space')
  if '--photos' in sys.argv and not ui('menu').is_visible():p.screenshot(path=out/f'{n}.jpg',timeout=30000)
  if not ui('menu').is_visible():p.keyboard.press('Escape')
  ui('home').wait_for()
  print(json.dumps([n,ui('heading').text_content(),ui('goal').text_content(),ui('brief').text_content(),errors]),flush=True)
  ui('home').click()
 b.close()
 assert not errors,errors
