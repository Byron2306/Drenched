// SFX and music using WebAudio; prefers standalone WAVs in assets/sfx/, falls back to procedural synthesis
(function(){
  const SFX = {};
  let ctx = null;
  const buffers = {};
  let menuLoop = null, levelLoop = null;
  let menuMusicSource = null, levelMusicSource = null;

  function ensureCtx(){ if(!ctx){ ctx = new (window.AudioContext || window.webkitAudioContext)(); } }

  function createNoiseBuffer(durationSec=1){ ensureCtx(); const len = Math.floor(ctx.sampleRate * durationSec); const buf = ctx.createBuffer(1, len, ctx.sampleRate); const data = buf.getChannelData(0); for(let i=0;i<len;i++) data[i] = (Math.random()*2-1) * (1 - i/len); return buf; }

  function playNoiseAt(time, dur, opts={filterFreq:1000, gain:0.5, type:'white'}){
    ensureCtx(); const src = ctx.createBufferSource(); src.buffer = createNoiseBuffer(dur);
    const bi = ctx.createBiquadFilter(); bi.type = 'bandpass'; bi.frequency.value = opts.filterFreq || 1000; bi.Q.value = opts.q||0.8;
    const g = ctx.createGain(); g.gain.value = opts.gain || 0.5;
    src.connect(bi).connect(g).connect(ctx.destination);
    src.start(time); src.stop(time + dur + 0.02);
  }

  SFX.init = function(){ ensureCtx(); if(ctx.state === 'suspended') ctx.resume(); };

  // load sample WAV files from assets/sfx
  SFX.loadSamples = async function(){ try{ ensureCtx(); const names = ['shot','reload','grunt','hurt','menu_loop','level_loop']; for(const n of names){ try{ const resp = await fetch('assets/sfx/' + n + '.wav'); if(!resp.ok) continue; const ab = await resp.arrayBuffer(); const buf = await ctx.decodeAudioData(ab); buffers[n] = buf; }catch(e){} } }catch(e){} };

  function playBuffer(buf, when=0, opts={gain:1, loop:false}){
    if(!buf) return null;
    const src = ctx.createBufferSource(); src.buffer = buf; src.loop = !!opts.loop;
    const g = ctx.createGain(); g.gain.value = opts.gain || 1.0;
    src.connect(g).connect(ctx.destination);
    src.start(ctx.currentTime + when);
    return src;
  }

  SFX.play = function(name){ ensureCtx(); const now = ctx.currentTime;
    if(name==='shot'){
      if(buffers['shot']){ playBuffer(buffers['shot']); return; }
      playNoiseAt(now, 0.12, {filterFreq:1200, gain:0.6, q:1});
      const o = ctx.createOscillator(); const g = ctx.createGain(); o.type='sine'; o.frequency.setValueAtTime(1500, now); g.gain.setValueAtTime(0.0001, now); g.gain.exponentialRampToValueAtTime(0.3, now+0.01); g.gain.exponentialRampToValueAtTime(0.001, now+0.12); o.connect(g).connect(ctx.destination); o.start(now); o.stop(now+0.14);
    } else if(name==='reload'){
      if(buffers['reload']){ playBuffer(buffers['reload']); return; }
      const dur = 0.9; const buf = createNoiseBuffer(dur);
      const src = ctx.createBufferSource(); src.buffer = buf;
      const f = ctx.createBiquadFilter(); f.type='lowpass'; f.frequency.setValueAtTime(400, now); f.frequency.linearRampToValueAtTime(2400, now+dur);
      const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, now); g.gain.linearRampToValueAtTime(0.25, now+0.15); g.gain.linearRampToValueAtTime(0.05, now+dur);
      src.connect(f).connect(g).connect(ctx.destination); src.start(now); src.stop(now+dur+0.05);
    } else if(name==='grunt'){
      if(buffers['grunt']){ playBuffer(buffers['grunt']); return; }
      const o = ctx.createOscillator(); o.type='sawtooth'; o.frequency.setValueAtTime(120, now);
      const g = ctx.createGain(); g.gain.setValueAtTime(0.001, now); g.gain.exponentialRampToValueAtTime(0.6, now+0.02); g.gain.exponentialRampToValueAtTime(0.001, now+0.28);
      const bi = ctx.createBiquadFilter(); bi.type='lowpass'; bi.frequency.value = 800;
      o.connect(bi).connect(g).connect(ctx.destination); o.start(now); o.stop(now+0.32);
      playNoiseAt(now, 0.18, {filterFreq:700, gain:0.2});
    } else if(name==='hurt'){
      if(buffers['hurt']){ playBuffer(buffers['hurt']); return; }
      const o = ctx.createOscillator(); o.type='sawtooth'; const g = ctx.createGain(); const nowt = now;
      const lfo = ctx.createOscillator(); lfo.type='sine'; lfo.frequency.value = 6;
      const lfoGain = ctx.createGain(); lfoGain.gain.value = 12; lfo.connect(lfoGain);
      const freqParam = o.frequency; lfoGain.connect(freqParam);
      o.frequency.setValueAtTime(600, nowt);
      g.gain.setValueAtTime(0.001, nowt); g.gain.exponentialRampToValueAtTime(0.8, nowt+0.02); g.gain.exponentialRampToValueAtTime(0.001, nowt+0.4);
      const hp = ctx.createBiquadFilter(); hp.type='highpass'; hp.frequency.value = 200;
      o.connect(hp).connect(g).connect(ctx.destination); lfo.start(nowt); o.start(nowt); o.stop(nowt+0.45); lfo.stop(nowt+0.45);
    }
  };

  // music: prefer loop samples if present
  function startMenuMusic(){ ensureCtx(); stopMenuMusic(); const period = 4.0;
    if(buffers['menu_loop']){ menuMusicSource = playBuffer(buffers['menu_loop'], 0, {gain:0.8, loop:true}); return; }
    menuLoop = setInterval(()=>{
      const base = ctx.createOscillator(); const g = ctx.createGain(); base.type='triangle'; base.frequency.value = 110; g.gain.value = 0.08; base.connect(g).connect(ctx.destination); base.start(ctx.currentTime); base.stop(ctx.currentTime+period);
      const notes = [440, 523.25, 659.25, 587.33];
      notes.forEach((n,i)=>{ const o = ctx.createOscillator(); const gg = ctx.createGain(); o.type='square'; o.frequency.value = n; gg.gain.value = 0.0; o.connect(gg).connect(ctx.destination); const start = ctx.currentTime + i*0.15; gg.gain.setValueAtTime(0.0001, start); gg.gain.exponentialRampToValueAtTime(0.08, start+0.08); gg.gain.exponentialRampToValueAtTime(0.001, start+0.5); o.start(start); o.stop(start+0.6); });
    }, period*1000);
  }
  function stopMenuMusic(){ if(menuLoop){ clearInterval(menuLoop); menuLoop = null; } }

  function startLevelMusic(){ ensureCtx(); stopLevelMusic();
    if(buffers['level_loop']){ levelMusicSource = playBuffer(buffers['level_loop'], 0, {gain:0.85, loop:true}); return; }
    levelLoop = setInterval(()=>{
      const now = ctx.currentTime;
      const bass = ctx.createOscillator(); bass.type='sawtooth'; bass.frequency.value = 55; const gb = ctx.createGain(); gb.gain.value = 0.06; bass.connect(gb).connect(ctx.destination); bass.start(now); bass.stop(now+2.4);
      const leadNotes = [330, 392, 440, 494, 523]; leadNotes.forEach((n,i)=>{ const o = ctx.createOscillator(); const gg = ctx.createGain(); o.type='sine'; o.frequency.value = n; gg.gain.value = 0.0; o.connect(gg).connect(ctx.destination); const s = now + 0.2 + i*0.25; gg.gain.setValueAtTime(0.001, s); gg.gain.exponentialRampToValueAtTime(0.09, s+0.06); gg.gain.exponentialRampToValueAtTime(0.001, s+0.5); o.start(s); o.stop(s+0.6); });
    }, 2500);
  }
  function stopLevelMusic(){ if(levelLoop){ clearInterval(levelLoop); levelLoop = null; } }

  function stopMusicSources(){ try{ if(menuMusicSource){ try{ menuMusicSource.disconnect(); }catch(e){} menuMusicSource = null; } if(levelMusicSource){ try{ levelMusicSource.disconnect(); }catch(e){} levelMusicSource = null; } }catch(e){}
  }

  SFX.playMusic = function(name){ ensureCtx(); if(name==='menu'){ startMenuMusic(); } else if(name==='level'){ startLevelMusic(); } };
  SFX.stopMusic = function(name){ ensureCtx(); if(name==='menu'){ stopMenuMusic(); } else if(name==='level'){ stopLevelMusic(); } else { stopMenuMusic(); stopLevelMusic(); } stopMusicSources(); };

  // auto-load samples when initialized (non-blocking)
  try{ SFX.init(); SFX.loadSamples(); }catch(e){}

  window.sfx = SFX;
})();
