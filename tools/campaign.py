"""Run from repo root with Playwright Chromium installed. Local runtime only."""
from playwright.sync_api import sync_playwright
from pathlib import Path
import base64, json, os, sys
with sync_playwright() as p:
 b=p.chromium.launch(args=['--disable-gpu','--disable-dev-shm-usage'],executable_path=os.getenv('CHROMIUM'))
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
  if '--casting' in sys.argv:
   result=t.evaluate('cmd',Path('tools/casting.js').read_text())
   clips=result.pop('lines')
   for key in clips:assert Path('assets/audio',key+'.ogg').is_file(),key
   print(result,'clips',len(clips))
  elif '--saves' in sys.argv:
   print(t.evaluate('cmd',Path('tools/saves.js').read_text()))
  elif '--pacing' in sys.argv:
   print(t.evaluate('cmd',Path('tools/pacing.js').read_text()))
  elif '--combat' in sys.argv:
   d=int(sys.argv[sys.argv.index('--combat')+1])
   assert d in (0,1,2)
   t.evaluate('cmd',Path('tools/combat.js').read_text())
   for n in range(25):
    for boss in (0,1):
     r=t.evaluate('cmd',f'fightD({n},{d},{boss})')
     if not r:continue
     image=r.pop('view')
     if image and '--snapshots' in sys.argv:
      out=Path(sys.argv[sys.argv.index('--snapshots')+1]);out.mkdir(parents=True,exist_ok=True)
      (out/f'{n}-{boss}.png').write_bytes(base64.b64decode(image))
     print(json.dumps(r),flush=True)
     assert not r['leaks'] and r['shots'] and (not boss or r['loss']>0),r
  elif '--telegraphs' in sys.argv:
   print(t.evaluate('cmd',Path('tools/telegraphs.js').read_text()))
  elif '--balance' in sys.argv:
   print(t.evaluate('cmd',Path('tools/balance.js').read_text()))
  elif '--regress' in sys.argv:
   print(t.evaluate('cmd',Path('tools/regress.js').read_text()))
  elif '--views' in sys.argv:
   out=Path(sys.argv[sys.argv.index('--views')+1])
   out.mkdir(parents=True,exist_ok=True)
   t.evaluate('cmd',Path('tools/views.js').read_text())
   for n in range(25):
    data=t.evaluate('cmd',f'captureVenue({n})')
    for i,image in enumerate(data.pop('shots')):
     (out/f'{n:02}-{i}.png').write_bytes(base64.b64decode(image))
    print(n,json.dumps(data),flush=True)
    assert not data['issues'],data
  else:
   print(json.dumps(t.evaluate("cmd",Path('tools/animation.js' if '--animation' in sys.argv else 'tools/visibility.js' if '--visibility' in sys.argv else 'tools/campaign.js').read_text())))
   if "--animation" in sys.argv and "--sheet" in sys.argv:
    Path(sys.argv[sys.argv.index("--sheet")+1]).write_bytes(base64.b64decode(t.evaluate("demo")))
 except Exception:
  print(t.evaluate('cmd','[level,player.x,player.y,inventory,currentHint()]'))
  raise
 t.unroute_all(behavior='wait')
 b.close()
 assert not errors,errors
