"""Run from repo root with Playwright Chromium installed. Local runtime only."""
from playwright.sync_api import sync_playwright
from pathlib import Path
import json, os, sys
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.getenv('CHROMIUM'))
 t=b.new_page()
 t.add_init_script("let randomSeed=41;Math.random=()=>((randomSeed=(Math.imul(1664525,randomSeed)+1013904223)>>>0)/4294967296)")
 errors=[]
 t.on('pageerror',lambda e:errors.append(str(e)))
 def serve(r):
  f=Path(r.request.url.split('local/')[1].split('?')[0])
  if f.name=='main.js':
   return r.fulfill(content_type='text/javascript',body=f.read_text().replace('prepare().then(', 'window.cmd=code=>eval(code);prepare().then('))
  if f.suffix=='.css':return r.fulfill(body=' ',content_type='text/css')
  r.fulfill(path=str(f))
 t.route('http://local/**',serve)
 t.goto('http://local/index.html')
 t.wait_for_function("!document.querySelector('#startBtn').disabled",timeout=120000)
 try:
  print(json.dumps(t.evaluate("cmd",Path('tools/visibility.js' if '--visibility' in sys.argv else 'tools/campaign.js').read_text())))
 except Exception:
  print(t.evaluate('cmd','[level,player.x,player.y,inventory,currentHint()]'))
  raise
 assert not errors,errors
