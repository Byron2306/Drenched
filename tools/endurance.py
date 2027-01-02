"""Continuous assisted campaign on one page. Run from repo root with Playwright.
Uses campaign.js movement, HP grants and instant damage, with real level transitions.
No checkpoint reloads. Skips cinematics. Does not measure real-time frame rate.
"""
import json, os, re, sys, time
from pathlib import Path
from playwright.sync_api import sync_playwright

engine = sys.argv[1] if len(sys.argv)>1 else 'chromium'
laps = int(sys.argv[2]) if len(sys.argv)>2 else 1
assert laps > 0
route = Path('tools/campaign.js').read_text()
# Use the same objective scripts as the routing test, but bypass its reset shortcuts.
helpers, actions = route.split("});act('JUKEBOX');",1)
helpers = helpers[helpers.index('Object.assign(window,'):]
helpers = helpers[:helpers.index(' next:()=>')] + helpers[helpers.index(' kill:()=>'):]
helpers = helpers.replace('return next()', 'return') + '});'
actions = "act('JUKEBOX');"+actions.split('if(logbook.length')[0]
reload = "saveRun();{let snap=readSlot(24);reset();restoreRun(snap)}"
assert actions.count(reload)==1
actions = actions.replace('window.finish()}', '}window.finish()')
stages = re.split(r'(?:window\.finish|next)\(\)\s*\n', actions.replace(reload,''))
assert len(stages)==25 and all('reset()' not in s for s in stages)
# Preserve the walk to the exit for the first venues.
ends = re.findall(r'(window\.finish|next)\(\)\s*\n',actions)
with sync_playwright() as pw:
    opts = dict(executable_path=os.getenv('CHROMIUM'),args=['--disable-gpu','--disable-dev-shm-usage']) if engine=='chromium' else {}
    b = getattr(pw,engine).launch(**opts)
    t = b.new_page(viewport={'width':1120,'height':700})
    errors = []
    t.on('pageerror',lambda e:errors.append(str(e)))
    t.on('crash',lambda _:errors.append('page crashed'))
    t.add_init_script('let seed=41;Math.random=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296)')
    def serve(r):
        f=Path(r.request.url.split('local/')[1].split('?')[0])
        if f.name=='main.js':
            return r.fulfill(content_type='text/javascript',body=f.read_text().replace('prepare().then(', 'window.cmd=code=>eval(code);prepare().then('))
        r.fulfill(path=str(f))
    t.route('http://local/**',serve)
    t.goto('http://local/index.html')
    t.wait_for_selector('#startBtn:enabled',timeout=120000)
    c=t.context.new_cdp_session(t) if engine=='chromium' else None
    def js(expr):
        return t.evaluate('cmd',expr)
    def click(name):
        t.locator('#'+name).click(timeout=10000)
    start=time.monotonic()
    order=js('campaign')
    assert len(set(order))==25
    for lap in range(laps):
        t.select_option('#venue','0')
        t.select_option('#difficulty','0')
        js(helpers)
        for i,n in enumerate(order):
            click('startBtn')
            if t.is_visible('#skip'):click('skip')
            assert t.is_visible('#chapter'),(lap,n,js('inspect()'))
            # Stop the RAF loop in the same event turn. Only the route advances simulation.
            js("$('enter').click();cancelAnimationFrame(raf);draw()")
            assert js('playing && level==='+str(n)+' && inventory===entryGear'),js('inspect()')
            stage=stages[i].replace("act('A')","act('B')") if n==22 and lap%2 else stages[i]
            js(stage+('window.finish()' if i<24 and ends[i]=='window.finish' else ''))
            if n==22:print("Island order",js("stats.reverseShow"),file=sys.stderr)
            state=js('inspect()')
            assert not state[1] and not js('issues.length') and not errors,(state,errors,js('issues.slice(0,3)'))
            if i<24:
                assert state[2]==int(state[3])==order[i+1] and js('!!readSlot(advance)'),state
            else:
                assert state[9]=='DECAF' and js('!!notes.coda'),state
                click('roll')
            if t.is_visible('#ending'):click('closeEnd')
            assert t.is_visible('#menu')
            data=dict(lap=lap+1,level=n,outcome=state[9],steps=js('steps'),frames=js('frames'),elapsed=round(time.monotonic()-start,1))
            if c and i%6==0:
                c.send('HeapProfiler.collectGarbage')
                data.update(c.send('Runtime.getHeapUsage'),**c.send('Memory.getDOMCounters'))
            print(json.dumps(data),flush=True)
        click('home')
    assert not errors,errors
    b.close()
