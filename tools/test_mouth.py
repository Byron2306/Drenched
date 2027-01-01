"""Check Hot Mic handoffs, crowd rallies, unlocks, audio and journal playback."""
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
window.testMouth=()=>{
 $('venue').value='3';reset();room(4,4,14,14);props.length=cover.length=0;
 Object.assign(player,{x:6.5,y:8.5,dir:0,pitch:0,hp:100});cos=1;sin=0;clock=6;
 const check=(x,m)=>{if(!x)throw Error(m)};
 const actor=k=>({x:9.5,y:8.5,hp:15,side:1,wait:4,wind:0,stun:0,foam:0,dead:0,origin:[0,0,2,2,1,0,1,18][k],type:[0,1,2,1,2,2,1,0][k]});
 const fresh=k=>{resetBurn();let e=actor(k),o=actor((k+1)%8);o.y+=1;enemies.splice(0,enemies.length,e,o);burnChoice(e,false);hotMic();return [e,o]};
 for(let k=0;k<8;k++)for(let j=0;j<2;j++){
  let [e,o]=fresh(k);
  check(duel.cut===42+k+j*8,'unlock '+k);
  answerBurn(duel.options.indexOf(duel.cut));
  check(e.quit&&o.calledOut&&challenge?.e===o,'witness '+k);
  check(notes.takes[0].parts.length===4,'actors');
  clock+=1;pickFight();check(duel?.e===o,'retarget');endBurn();
 }
 const [a,b]=fresh(0);answerBurn(duel.options.findIndex(i=>i!==duel.cut));
 check(b.confident>clock&&!a.quit,'rally');
 check(notes.takes.length===12,'limit');showBook();
};
prepare().then('''))
    p.route('http://local/**',serve)
    p.goto('http://local/index.html')
    p.wait_for_function("!document.querySelector('#startBtn').disabled")
    p.evaluate("testMouth()")
    p.click('#takeCount')
    assert '16 of 16' in p.inner_text('#takeCount')
    assert p.locator('#takes article').count()==12
    p.locator('#takes button').first.click()
    p.wait_for_selector('#takes button[data-live]')
    assert p.evaluate("""async()=>{
      const ctx=new AudioContext(), data=await ctx.decodeAudioData(await (await fetch('assets/audio/mouthD.ogg')).arrayBuffer());
      const samples=data.getChannelData(0), span=data.sampleRate*4;
      await ctx.close();
      return Array.from({length:24},(_,i)=>samples.subarray(i*span,(i+1)*span).some(v=>Math.abs(v)>.02)).every(Boolean);
    }""")
    assert not errors,errors
    b.close()
    print('16 finishers, handoffs, rally, archive, replay and 24 voice slots passed')
