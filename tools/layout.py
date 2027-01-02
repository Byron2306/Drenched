"""Check responsive layouts with Playwright. Set FIREFOX, WEBKIT or SHOTS as needed."""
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
 p.set_default_timeout(6000)
 p.evaluate("document.body.classList.add('largeText');difficulty.value='2';venue.value='19';venue.dispatchEvent(new Event('change',{bubbles:true}))")
 def audit(name):
  for w,h in [(1920,1080),(1280,720),(1024,768),(961,640),(800,450),(568,320),(390,844),(320,568)]:
   p.set_viewport_size({'width':w,'height':h})
   p.evaluate('() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve(true))))')
   found=p.evaluate("""()=>{const root=document.querySelector('dialog[open]')||document.querySelector('#chapter:not([hidden]),#ending:not([hidden])')||document.querySelector('#menu section')
    const issues=[]
    for(const el of [root,...root.querySelectorAll('*')]){
     const r=el.getBoundingClientRect()
     if(!r.width||!r.height||!el.clientWidth||el.matches('canvas,#film,#frame,#shot,#comic,#venueShot,#reel,#coverArt,#spritz,option,progress'))continue
     if(el.scrollWidth>el.clientWidth+2||r.left< -2||r.right>innerWidth+2)issues.push((el.id||el.tagName)+':'+Math.round(el.scrollWidth-el.clientWidth))
    }
    const box=id=>document.getElementById(id).getBoundingClientRect()
    if(box('choice').width&&root.contains(document.getElementById('heading'))){
     if(box('heading').right+4>box('choice').right)issues.push('wordmark')
     for(const field of root.querySelectorAll('#choice select')){
      const pen=document.createElement('canvas').getContext('2d'),css=getComputedStyle(field)
      pen.font=css.fontWeight+' '+css.fontSize+' '+css.fontFamily
      if(pen.measureText(field.selectedOptions[0].label).width+34>field.clientWidth)issues.push(field.id)
     }
    }
    if(root.id==='film'&&box('subtitle').bottom>root.querySelector('nav').getBoundingClientRect().top)issues.push('subtitle')
    if(root.id==='ending'&&box('endControls').bottom>innerHeight)issues.push('endControls')
    return [...new Set(issues)].slice(0,8)
   }""")
   if found: errors.append((name,w,found));print(name,w,found,flush=True)
   if os.getenv('SHOTS') and w in [1280,390,800,1024,568,320]:p.screenshot(path=os.environ['SHOTS']+'/'+name+str(w)+'.jpg')
 audit('title')
 wide=p.add_style_tag(content='#menu #heading{font-family:monospace!important;letter-spacing:.09em!important}')
 audit('wide')
 wide.evaluate('el=>el.remove()')
 for btn in ['tour','options','bookBtn','creditBtn','replay','filmBtn']:
  p.evaluate("id=>document.getElementById(id).click()",btn)
  if btn=="options":p.evaluate("document.querySelector('#prefs details').open=true")
  if btn=='tour':
   cards=set()
   for act in p.locator('#acts button').all():
    act.click()
    panels=p.locator('#cards span')
    art=panels.evaluate_all('''async elements=>Promise.all(elements.map(async el=>{
     const css=getComputedStyle(el),img=new Image()
     img.src=css.backgroundImage.slice(5,-2)
     await img.decode()
     return img.src+' '+css.backgroundPosition
    }))''')
    assert all('/cut' not in url for url in art),art
    cards.update(art)
    if os.getenv('SHOTS'):
     for panel in panels.all():
      panel.screenshot(path=os.environ['SHOTS']+'/card'+panel.locator('..').locator('small').inner_text()[:2]+'.jpg')
   assert len(cards)==25,len(cards)
   p.locator('#acts button').first.click()
  audit(btn)
  if btn=='options':
   p.evaluate("openSaves.click()");audit('saves');p.keyboard.press('Escape')
  p.keyboard.press('Escape')
 p.evaluate('cmd','story(19)');audit('story');p.evaluate("back.click()")
 p.evaluate('cmd',"""$('venue').value=24;reset();playing=true;stop('PAUSED')""");audit('pause')
 p.evaluate('cmd','playCoda({ward:"held",receipts:14,bosses:8,kos:23,time:70,found:2,total:3},true)');audit('end')
 assert not errors,errors
 print("Passed 12 layout sweeps across 8 viewport sizes")
 b.close()
