"""Repeatedly load every map in one tab, exercise water, check memory pools."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM'),args=['--no-zygote','--disable-gpu','--disable-dev-shm-usage'])
    p=b.new_page(viewport={'width':1280,'height':720})
    p.set_default_timeout(120000)
    errors=[]
    p.on('pageerror',lambda e:errors.append(str(e)))
    def serve(r):
        path=root/r.request.url.split('local/')[1].split('?')[0]
        if path.name!='main.js':
            return r.fulfill(path=str(path))
        r.fulfill(content_type='text/javascript',body=path.read_text().replace('prepare().then(','''
window.cycleMap=n=>{
 $('venue').value=n;reset();cos=Math.cos(player.dir);sin=Math.sin(player.dir);
 for(let y=1;y<map.length;y++)for(let x=1;x<map[y].length;x++)
  if(map[y][x]==='.')puddle(x+.5,y+.5,.21);
 render();
 if(dampCells.length+dryTiles.length>96||rowPool.length>48||
    slickTiles.filter(Boolean).length!==dampCells.length)throw Error('Pool '+n);
 return activeTiles.length;
};
prepare().then('''))
    p.route('http://local/**',serve)
    p.goto('http://local/index.html')
    p.wait_for_function("!document.querySelector('#startBtn').disabled")
    session=p.context.new_cdp_session(p)
    samples=[]
    for i in range(3):
        counts=[p.evaluate('cycleMap',v) for v in range(25)]
        session.send('HeapProfiler.collectGarbage')
        usage=session.send('Runtime.getHeapUsage')
        samples.append(usage['usedSize'])
        print(i+1,max(counts),usage,flush=True)
    assert samples[-1]<samples[0]+8*1024*1024,samples
    assert not errors,errors
    b.close()
