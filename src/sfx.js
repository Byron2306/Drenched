// Decode once, start audio from the Start gesture, suspend on pause.
(() => {
  let ctx, music, effects, ready, active=false, source, offset=0, since=0;
  const buffers={};
  const trims={"airport":-4.5,"apex":-1.9,"backwash":0.1,"brief-1":8,"brief-2":8,"brief-3":7.8,"brief0":8,"brief1":5.2,"brief10":8,"brief11":6.9,"brief12":6.9,"brief13":7.1,"brief14":6.5,"brief15":7.0,"brief16":7.4,"brief17":8,"brief18":8,"brief19":7.1,"brief2":7.1,"brief20":7.3,"brief21":8,"brief22":7.5,"brief23":8,"brief3":8,"brief4":8,"brief5":8,"brief6":7.7,"brief7":7.4,"brief8":8,"brief9":8,"burn":-1.9,"con":-0.6,"counterD":1.9,"cruise":-1.5,"diary0":5.0,"diary1":6.6,"diary2":5.8,"diary3":7.4,"diary4":7.3,"diary5":8,"diary6":7.0,"diary7":8,"diary8":8,"drop":-2.4,"elevator":-0.5,"episode0":3.6,"episode1":4.5,"episode10":8,"episode11":6.9,"episode12":4.7,"episode13":6.3,"episode14":5.5,"episode15":4.8,"episode16":5.3,"episode17":7.5,"episode18":6.6,"episode19":5.3,"episode2":4.2,"episode20":5.5,"episode21":5.1,"episode22":4.1,"episode23":5.0,"episode24":1.2,"episode3":5.8,"episode4":5.4,"episode5":5.6,"episode6":5.7,"episode7":6.1,"episode8":7.3,"episode9":7.7,"ex":-0.1,"expo":-0.9,"express":-2.3,"festival":-1.8,"fill":3,"finishD":6.3,"flatpack":-2.3,"freeze":8,"fury":-1.4,"geyser":-5,"glass":5,"grind":-0.3,"grudgeD":-0.5,"grunt":-2,"gym":-2.4,"hurt":-6,"inferno":-2.9,"island":-0.6,"jet":-3,"line0":-0.2,"line1":0.8,"line10":1.7,"line100":-1.0,"line101":-1.5,"line102":-1.9,"line103":0.0,"line104":0.1,"line105":-1.8,"line106":-2.6,"line107":-0.9,"line108":-0.4,"line109":1.3,"line11":3.0,"line110":1.3,"line111":-3.5,"line112":-1.8,"line113":-1.9,"line114":-2.0,"line115":1.1,"line116":-0.8,"line117":3.1,"line118":-2.5,"line119":0.4,"line12":0.0,"line120":-0.6,"line121":-0.1,"line122":-2.8,"line123":-2.4,"line124":-1.0,"line125":-2.1,"line126":-2.2,"line127":1.1,"line128":-2.9,"line129":-0.4,"line13":0.2,"line130":4.0,"line131":1.1,"line132":-1.1,"line133":-1.9,"line134":-2.1,"line135":-1.8,"line136":-2.9,"line137":-2.4,"line138":-2.5,"line139":-2.4,"line14":3.3,"line140":-1.9,"line141":-1.9,"line142":-2.2,"line143":-1.2,"line144":-2.4,"line145":-2.7,"line146":-0.9,"line147":-0.3,"line148":-1.5,"line149":0.5,"line15":-1.1,"line150":-5.2,"line151":-3.0,"line152":-0.8,"line153":0.2,"line154":0.6,"line155":-4.0,"line156":-2.3,"line157":-1.2,"line158":-1.9,"line159":-2.2,"line16":-0.4,"line160":-0.9,"line161":-1.6,"line162":-1.6,"line163":-2.4,"line164":-1.5,"line165":-1.9,"line166":-1.4,"line167":-1.9,"line168":-2.4,"line169":-1.5,"line17":-0.7,"line170":-2.0,"line171":-2.2,"line172":-2.1,"line173":-1.9,"line174":-2.1,"line175":-1.9,"line176":-2.6,"line177":0.4,"line178":-2.6,"line179":1.3,"line18":-2.0,"line180":-3.3,"line181":-2.4,"line182":-1.5,"line183":-1.2,"line184":-1.5,"line185":-2.1,"line186":-1.9,"line187":-2.0,"line188":-2.2,"line189":-2.2,"line19":-2.1,"line190":-1.0,"line191":-2.0,"line192":-1.0,"line193":-1.8,"line194":-2.1,"line195":-0.4,"line196":-1.9,"line197":-1.9,"line198":-0.4,"line199":-1.3,"line2":1.1,"line20":-1.7,"line200":2.6,"line201":0.7,"line202":-2.6,"line203":-2.0,"line204":-1.6,"line205":-1.7,"line206":-2.4,"line207":-1.0,"line208":-1.4,"line209":-1.6,"line21":-0.2,"line210":-1.6,"line211":-1.6,"line212":-1.6,"line213":-1.8,"line214":-2.0,"line215":-2.0,"line216":-1.7,"line217":-1.4,"line218":-1.0,"line219":-0.9,"line22":-2.2,"line220":-1.6,"line221":-1.5,"line222":-1.7,"line223":-1.7,"line224":-1.7,"line225":-1.2,"line226":-1.3,"line227":-0.4,"line228":-1.6,"line229":-1.8,"line23":-1.3,"line230":-2.5,"line231":-2.8,"line232":-2.0,"line233":-2.1,"line234":-1.1,"line235":0.2,"line236":-0.1,"line237":-1.3,"line238":-2.0,"line239":-1.4,"line24":-2.1,"line240":-0.6,"line241":-2.0,"line242":-2.2,"line243":-2.1,"line244":-2.2,"line245":-1.1,"line246":-2.2,"line247":-1.4,"line248":-1.9,"line249":-1.4,"line25":1.0,"line250":-2.5,"line251":-2.3,"line252":-0.8,"line253":-1.8,"line254":-2.3,"line255":-1.5,"line256":-1.8,"line257":-1.9,"line258":-2.1,"line259":-2.4,"line26":-2.2,"line260":-2.8,"line261":-2.6,"line262":-2.3,"line263":-2.0,"line264":-1.0,"line265":-1.5,"line266":-1.6,"line267":-2.7,"line268":-0.8,"line269":-1.3,"line27":-2.2,"line270":-2.4,"line271":-2.9,"line272":-2.5,"line273":-2.5,"line274":-2.4,"line275":-1.8,"line276":-1.8,"line277":-1.9,"line278":-1.4,"line279":-2.2,"line28":-2.1,"line280":-1.8,"line281":-2.1,"line282":-1.9,"line283":-1.5,"line284":-1.3,"line285":-2.0,"line286":-1.4,"line287":-1.5,"line288":-1.6,"line289":-2.2,"line29":-2.2,"line290":-1.6,"line291":-2.1,"line292":-1.2,"line293":-1.9,"line294":-1.1,"line295":-1.7,"line296":-2.0,"line297":-2.3,"line298":-2.0,"line299":-2.1,"line3":-2.1,"line30":0.3,"line300":-2.5,"line301":-2.8,"line302":-2.2,"line303":-2.2,"line304":-2.3,"line305":-2.1,"line306":-2.0,"line307":-2.3,"line308":-2.0,"line309":-2.5,"line31":0.0,"line310":-0.7,"line311":-1.6,"line312":-0.4,"line313":-1.3,"line314":-1.5,"line315":-2.2,"line316":-1.7,"line317":-1.0,"line318":-1.5,"line319":0.0,"line32":1.3,"line320":-2.3,"line321":-2.0,"line322":-1.7,"line323":-0.1,"line324":-2.0,"line325":-2.1,"line326":-2.6,"line327":-1.3,"line328":-2.7,"line329":-0.8,"line33":2.6,"line330":-2.3,"line331":-2.2,"line332":-2.3,"line333":-0.1,"line334":-2.1,"line335":-2.2,"line336":-2.0,"line337":-2.3,"line338":-2.2,"line339":-2.0,"line34":-1.4,"line340":-1.7,"line341":-1.9,"line342":-1.2,"line343":-1.9,"line344":-2.1,"line345":-2.4,"line346":-2.6,"line347":-2.1,"line348":-2.5,"line349":-2.2,"line35":0.9,"line350":-1.5,"line351":-2.2,"line352":-2.2,"line353":-2.1,"line354":-2.1,"line355":-2.5,"line356":-0.4,"line357":-2.3,"line358":-1.9,"line359":-1.5,"line36":-1.1,"line360":-2.2,"line361":-1.9,"line362":-2.3,"line363":-2.5,"line364":-2.0,"line365":-2.2,"line366":-2.3,"line367":-2.2,"line368":-2.1,"line369":-2.1,"line37":0.1,"line370":-2.5,"line371":-2.7,"line372":-2.3,"line373":-2.1,"line374":-1.9,"line375":-2.9,"line376":-2.1,"line377":-1.8,"line378":-2.1,"line379":-2.4,"line38":-0.4,"line380":-2.7,"line381":-2.6,"line382":-2.3,"line383":-1.2,"line384":-1.5,"line385":-2.0,"line386":-2.4,"line387":-1.6,"line388":-1.4,"line389":-2.5,"line39":-1.5,"line390":-2.0,"line391":-2.0,"line392":-1.5,"line393":-2.5,"line394":-1.7,"line395":-2.4,"line396":-2.1,"line397":-2.2,"line398":-2.4,"line399":-1.6,"line4":-1.9,"line40":1.2,"line400":-2.0,"line401":-2.3,"line402":-2.2,"line403":-2.6,"line404":-2.3,"line405":-0.6,"line406":-0.7,"line407":-3.4,"line408":-1.8,"line409":-2.4,"line41":-0.9,"line410":-1.9,"line411":-2.4,"line412":-1.8,"line413":-1.1,"line414":-1.4,"line415":-2.2,"line416":-1.5,"line417":-2.2,"line418":-1.6,"line419":-1.7,"line42":0.1,"line420":-1.9,"line421":-2.3,"line422":-3.1,"line423":-2.6,"line424":-3.2,"line425":-1.5,"line426":-1.5,"line427":-1.5,"line428":-1.8,"line429":-2.4,"line43":-0.2,"line430":-2.2,"line431":-1.4,"line432":-1.4,"line433":-0.5,"line434":-1.0,"line435":-2.6,"line436":-1.7,"line437":-1.5,"line438":-1.1,"line439":-1.0,"line44":1.6,"line440":-1.2,"line441":-1.7,"line442":-1.1,"line443":-1.8,"line444":-2.0,"line445":-1.3,"line446":-2.3,"line447":-2.2,"line448":-1.5,"line449":-2.2,"line45":2.0,"line450":-1.7,"line451":-1.2,"line452":-2.6,"line453":-2.2,"line454":-1.6,"line455":-2.2,"line456":-1.2,"line457":-1.5,"line458":-1.7,"line459":-0.7,"line46":-0.5,"line460":-2.0,"line461":0.0,"line462":-1.3,"line463":-0.1,"line464":-2.0,"line465":-3.1,"line466":-1.6,"line467":-3.0,"line468":-1.6,"line469":-2.0,"line47":-0.9,"line470":-1.3,"line471":-0.9,"line472":-1.7,"line473":3.2,"line474":-1.6,"line475":2.6,"line476":0.7,"line477":-3.1,"line478":-2.1,"line479":0.0,"line48":3.0,"line480":-2.6,"line481":-2.0,"line482":-2.2,"line483":-2.0,"line484":-2.4,"line485":-1.3,"line486":-2.2,"line487":-2.3,"line488":-1.7,"line489":-2.5,"line49":0.0,"line490":-2.7,"line491":-2.4,"line492":-2.4,"line493":-1.9,"line494":-2.1,"line495":-2.1,"line496":-1.8,"line497":-1.5,"line498":-1.9,"line499":-1.9,"line5":-0.3,"line50":0.5,"line500":-2.0,"line501":-1.7,"line502":-2.1,"line503":-2.0,"line504":-2.0,"line505":-0.4,"line506":-2.0,"line507":-1.5,"line508":-2.1,"line509":-1.4,"line51":1.9,"line511":-2.2,"line513":-2.3,"line515":-1.0,"line517":-2.5,"line519":-2.2,"line52":2.2,"line521":-0.7,"line523":-2.2,"line525":-0.2,"line527":-0.5,"line529":-1.6,"line53":0.8,"line531":-2.0,"line533":-1.3,"line535":-2.3,"line54":3.7,"line55":0.1,"line56":-1.8,"line57":-0.9,"line58":-5.2,"line59":-3.8,"line6":-1.5,"line60":-3.4,"line61":0.2,"line62":-1.3,"line63":-0.7,"line64":0.1,"line65":0.7,"line66":1.7,"line67":-5.1,"line68":-3.6,"line69":-4.0,"line7":-2.1,"line70":-4.2,"line71":0.8,"line72":1.9,"line73":1.5,"line74":-0.4,"line75":0.9,"line76":3.3,"line77":1.4,"line78":-1.9,"line79":-1.2,"line8":-1.3,"line80":2.0,"line81":-0.6,"line82":0.2,"line83":2.7,"line84":-0.3,"line85":0.2,"line86":3.3,"line87":0.1,"line88":1.1,"line89":2.4,"line9":2.6,"line90":1.8,"line91":-1.4,"line92":1.3,"line93":0.4,"line94":3.7,"line95":-1.7,"line96":-2.1,"line97":-1.1,"line98":1.4,"line99":-2.3,"love":-4.1,"metal":1,"mouthD":-0.2,"office":-0.7,"openingD":5.1,"pump":4,"review":-0.8,"ritual":-3.1,"rival10D":-2.9,"rival11D":0.7,"rival12D":-2.1,"rival13D":0.5,"rival4D":1.1,"rival5D":-1.7,"rival7D":0.0,"rival8D":-0.5,"rival9D":-2.7,"shatter":-3,"sideB":2.0,"slap":5,"splat":3,"squirt":5,"studio":-0.3,"sunset":-0.4,"surf":-1.4,"villa":-0.4,"wedding":-0.5,"wild":-0.6,"works":-0.5};
  // Gains are measured offline, with no PCM scans on the game thread.
  let master,score,foley,voiceFocus;
  const centre=document.getElementById('centreAudio');
  const db=name=>Math.pow(10,(trims[name]||0)/20);
  function mediaLevel(name,bus,scale=1){
    return Math.min(1,db(name)*scale*Number(document.getElementById(bus).value)/100);
  }
  function compressor(threshold,ratio,knee,attack,release){
    const c=ctx.createDynamicsCompressor();
    c.threshold.value=threshold;c.ratio.value=ratio;c.knee.value=knee;
    c.attack.value=attack;c.release.value=release;
    return c;
  }
  function mixer(){
    master=compressor(-5,15,3,.002,.12);
    const output=ctx.createGain();output.gain.value=.88;
    master.connect(output).connect(ctx.destination);
    score=ctx.createGain();foley=ctx.createGain();
    music.connect(score).connect(duck).connect(master);
    const presence=ctx.createBiquadFilter();
    presence.type='peaking';presence.frequency.value=2600;presence.Q.value=.85;presence.gain.value=1.6;
    voice.connect(presence).connect(compressor(-16,2.5,8,.008,.14)).connect(master);
    effects.connect(foley).connect(compressor(-13,3,6,.003,.1)).connect(master);
  }
  function focusSpeech(amount){
    if(!duck)return;
    const now=ctx.currentTime,quiet=amount<1&&voice.gain.value>0;
    duck.gain.setTargetAtTime(quiet?amount:1,now,quiet?.035:.16);
    foley.gain.setTargetAtTime(quiet?.77:1,now,quiet?.025:.11);
  }
  let listener,obstructed;
  function listen(player,blocked){listener=player;obstructed=blocked}
  function position(at,dialogue=false,important=false){
    const dx=at.x-listener.x,dy=at.y-listener.y,d=Math.hypot(dx,dy);
    const sideways=dy*Math.cos(listener.dir)-dx*Math.sin(listener.dir);
    const behind=dx*Math.cos(listener.dir)+dy*Math.sin(listener.dir)<0;
    const pan=centre.checked?0:(dialogue?.54:.88)*sideways/Math.max(1,d);
    const muffled=!important&&d>1&&d<24&&obstructed(at,listener);
    const floor=dialogue?.78:important?.74:.19;
    const gain=Math.max(floor,(muffled?.52:1)/(1+.115*Math.max(0,d-2)));
    return {pan,gain,hz:muffled?1800:behind?6500:14500};
  }
  function spatial(bus,at,dialogue=false,important=false){
    if(!at||!listener||!Number.isFinite(at.x+at.y))return bus;
    const level=ctx.createGain(),filter=ctx.createBiquadFilter(),p=ctx.createStereoPanner();
    filter.type='lowpass';filter.Q.value=-4;
    level.connect(filter).connect(p).connect(bus);
    function refresh(initial){
      const {pan,gain,hz}=position(at,dialogue,important);
      const set=(param,value)=>initial?param.value=value:param.setTargetAtTime(value,ctx.currentTime,.032);
      set(p.pan,pan);set(level.gain,gain);set(filter.frequency,hz);
    }
    refresh(true);
    if(dialogue)voiceFocus=refresh;
    return level;
  }
  let nextFocus=0;
  function speakTo(src,name,at){
    voiceFocus=null;
    const g=ctx.createGain();g.gain.value=db(name);
    src.connect(g).connect(spatial(voice,at,true));
  }
  const recent=new Map();
  // Bound repeated impacts per material and side while preserving warning cues.
  function impactGate(name,at){
    if(!at||!listener||!['splat','slap','glass','metal','burst','shatter','spray'].includes(name))return false;
    const key=name+(((at.y-listener.y)*Math.cos(listener.dir)-(at.x-listener.x)*Math.sin(listener.dir))>0?'R':'L');
    if(ctx.currentTime<recent.get(key))return true;
    recent.set(key,ctx.currentTime+(name==='spray'?.14:.055));return false;
  }
  // Short descending transients give the warning and heavy water distinct attacks.
  function thump(bus,from,to,amount,length,type='sine'){
    const o=ctx.createOscillator(),g=ctx.createGain(),t=ctx.currentTime;
    o.type=type;o.frequency.setValueAtTime(from,t);o.frequency.exponentialRampToValueAtTime(to,t+length);
    g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(amount,t+.004);
    g.gain.exponentialRampToValueAtTime(.0001,t+length);
    o.connect(g).connect(bus);o.start();o.stop(t+length+.004);
  }
  // Cinematics and replays also run while the game context is suspended.
  // Use a separate shared graph and release each media node when its scene closes.
  let cinema,cinemaOut;
  let liveMedia=0;
  // Skipping a shot can unload an element before it ever fires 'emptied'.
  // Disconnect both nodes synchronously, including for failed or aborted media.
  const cinemaNodes=new WeakMap();
  function releaseMedia(a){
    a.pause();
    const nodes=cinemaNodes.get(a);
    if(nodes){
      for(const node of nodes)node.disconnect();
      cinemaNodes.delete(a);
      liveMedia--;
      // Chromium can retain detached audio elements until the graph closes.
      if(liveMedia===0){cinema.close().catch(()=>{});cinema=cinemaOut=null}
    }
    a.removeAttribute('src');a.load();
  }
  function media(a,name,bus,scale=1){
    const volume=Number(document.getElementById(bus).value)/100;
    a.volume=Math.min(1,scale*volume);
    try{
      if(!cinema){
        cinema=new AudioContext();
        cinemaOut=cinema.createDynamicsCompressor();
        cinemaOut.threshold.value=-9;cinemaOut.knee.value=7;
        cinemaOut.ratio.value=6;cinemaOut.attack.value=.003;
        cinemaOut.connect(cinema.destination);
      }
      if(cinema.state==='suspended')cinema.resume().catch(()=>{});
      const g=cinema.createGain(),src=cinema.createMediaElementSource(a);
      g.gain.value=db(name);src.connect(g).connect(cinemaOut);
      cinemaNodes.set(a,[src,g]);liveMedia++;
    }catch{a.volume=mediaLevel(name,bus,scale)}
    return a;
  }

  const messages=new Set([459,461,463,471,473,475,477,479]);
  const exName=i=>i<459?'ASH':i<465?'DEAN / VOICE NOTE':i<471?'MARCUS':'JULIAN / VOICE NOTE';
  const replies=new Set(Array.from({length:14},(_,j)=>510+2*j));
  const files=['squirt','pump','splat','fill','grunt','hurt','backwash','con','island','ex','love','flatpack','express','ritual','inferno','festival','drop','cruise','airport','surf','apex','gym','wedding','wild','works','geyser','office','review','elevator','villa','expo','grind','studio','sunset','fury','jet','glass','slap','metal','freeze','shatter',...Array.from({length:537},(_,i)=>'line'+i).filter((_,i)=>!replies.has(i))];
  const script=["M'lady, may I have this dance?","I'm a gentleman, actually.","This hat is dry clean only!","Name three songs.","You're holding that wrong.","Hey! That's not waterproof!","Come on, give me a smile.","What's your number, sweetheart?","You got my good boot wet!","Sure. Do the sprinkler.","Then hold the door. From outside.","That's a shame.","Name three women who like you.","Still hit you, though.","Should've read the patch notes.","Give me a head start.","Nine one one. Want me to dial?","Great. Now do the socks."];
  script.push(...["I clean up pretty well.","My robe shrank!","I'm with the band.","Not the hair!","You missed a spot.","My glasses are fogging up!","Can I get a selfie?","That's a rental!","Got any spare change?","My towel's soaked!","You're not on the list.","These shades cost a fortune!","Let's test that theory.","Good. Now it fits your ego.","Which one? The wristband?","Relax. It's mostly glue.","Yeah. You were moving.","And yet you still can't read the room.","Sure. Hold still. Say cheese.","So's your personality.","No. But you could use some.","That's literally its job.","Check under absolutely fabulous.","And you still didn't see that coming."]);
  script.push(...["Nice parking. Did you land it?","Oh good. A drive-through car wash.","You brought a towel? Optimist.","Great. Even the soap has a fan club.","Backstage pass? I brought a hose.","Security? Who let you in?","I ordered a drink. I got a side quest.","Look at that. A rinse cycle with legs.","Smile, sweetheart. You’re on splash cam."]);
  script.push(...["I came for shoes. Why am I armed?","No thanks. I’m allergic to desperate.","Do you validate parking?","I’d like to return this man.","Oh, this comes in my size.","Attention shoppers. Flash flood.","Cleanup on aisle everywhere.","Can I see your receipt?","Free sample, gorgeous?","Ma’am, no running in the mall!"]);
  script.push(...["I said no ice, genius.","That wall had right of way.","Is that your idea of a mixer?","Aw, he comes with free refills.","Nice flash. Shame about the exposure.","I can still smell your personality.","Want a large?","Catch, sweetheart!","Free refills!","You gonna finish that?"]);
  script.push(...["Put it on his tab.","Blue pass. Still no free drinks.","Oh, so this is where they hide the good stuff.","Last call, gentlemen.","I am way too sober for this.","Oops. Delicate cycle.","One token. Can I wash his mouth out?","Found the missing socks.","Look at that. A whole load of idiots.","I’m hanging on by a thread here.","Relax. It was a cover band.","I’m with the band. Against their wishes.","So that’s what the roadies were hiding.","Thank you, good night. Get a towel.","My ears are ringing. So’s my fist.","You break it, you buy it. He’s paying.","Store credit? I want cash.","Ooh, the employee discount.","Buy one, get two drenched.","Where the hell’s customer service?"]);
  script.push(...["All inclusive? Does that include a restraining order?","I said poolside. Not drool side.","That’s a flotation device, not a personality.","Try factor fifty. For your ego.","Oh good. A lifeguard. Save yourself.","Oh, baby. This one has a motor.","I’m about to exfoliate your entire business model.","Now that’s a deep clean.","I found the minibar. It’s mostly chlorine.","Your seminar could’ve been an email.","Is this the part where you sell me a course?","Alpha male? Honey, you’re a beta test.","Refunds are available at the bottom of the pool.","Best vacation ever.","Welcome to the apex mindset!","Pain is a subscription!","Buy my platinum package!","My brand! It’s dissolving!","Need a pool buddy?","Let me do your back.","No splashing in my pool!"]);
  script.push(...["I asked for a double espresso. I got leg day.","Spot you? I’m trying to avoid you.","Great. Now your followers can watch you drown in shame.","Cute shield. Does it come in adult sizes?","Two guns. Zero patience.","Protein powder. Just add water.","I found the emergency snacks.","Finally. A key to the locker room.","Oh, you want a drop set?","I’m counting that as cardio.","THAT’S IT! I’M FUCKING DONE!","I WANTED ONE FUCKING COFFEE!","Congratulations! You made this EVERYBODY’S problem!","OH, FOR FUCK’S SAKE! MOVE!","I SAID, LEAVE ME THE FUCK ALONE!","HOW’S THAT FOR A FUCKING WARM-UP?","NO! MORE! FUCKING! REPS!","SOMEBODY GET ME MY GODDAMN COFFEE!","Hey, can you spot me?","Say hi to my followers!","Try getting through this!"]);
  script.push(...["Actually, I know how coffee works.","Great. A pyramid scheme with a loyalty card.","Try putting it in rice.","Read the room, Romeo.","A fucking cappuccino, Derek!","Two mics. Still nothing to say.","Oh look. A spin doctor.","And that's a wrap, dickhead.","Oh my God. That's fucking beautiful.","City water. My taxes at work.","I found the good beans.","That's one way to clear a table.","You cleaned WHAT?","Let me explain what women actually want.","Smash that subscribe button!","We're losing sponsors! Spin the desk!","Can we edit that out?","Sorry, we've just cleaned the machine.","One cappuccino for Roxy!","Actually, espresso is about pressure.","Have you heard of Bean Coin?","Hey, I'm working here!","Are you a parking ticket?","You know, you'd look prettier if you smiled."]);
  script.push(...["I don't care what your power level is.","Your waifu deserves better.","Consider this your beach episode.","Skip cutscene. Skip. Skip!","Switch to decaf, sweetheart.","Congratulations. You've unlocked personal hygiene.","Good! Fucking ban me!","Oh, for fuck's sake. There's a second floor?","Admin privileges? Meet water damage.","Holy sprinkler. Forgive me for what I'm about to do.","I was gone for one coffee.","Mia! Get in the car. We're leaving.","VIP? Very irritating people.","One more panel and I'm going to snap.","You have violated the rules of this server!","Activating the firewall!","Admin privileges! Everyone, get her!","My warranty!","Behold my ultimate technique!","She's limited edition!","Hold still! Just one photo!","In the original manga...","I can taste the colours!","You're on timeout!"]);
  script.push(...["Of course not.","I brought the fucking hydrant.","You wanted a cold bitch? Congratulations.","Nobody asked you, Sir Lancelot.","Like, share, and get the hell out of my way.","Now that's a cold open.","How's your liquid asset?","I'm putting your career on ice.","Mia, I'm keeping the pool.","Tell them to check their spam folder.","I found the minibar. Send help.","Try defrosting your personality.","Roxy, please tell me you didn't bring the pressure washer.","Oh, thank God.","Blue pass. Check the studio freezer.","He's live! Stop him before he calls his friends!","The gold pass opens the roof. Kill the feed!","Roxy? Did you just buy a mansion?","Stand back!","Chat, are we seeing this?","Let's give the boys a boost!","My drones pay for themselves!"]);
  function call(...ids){
    for(const i of ids)if(!used.has(i)){pending.push(i);used.add(i)}
  }
  script.push(...["I'm here to file a complaint.","Relax. I'm using the service lift.","I just opened up the floor plan.","Good. Tell them I'm working remotely.","I thought that said free stationery.","Oh, I'm about to circle back.","I am the fucking water cooler.","I'm putting in my two weeks. Of rain.","Karen, I don't even work here!","This meeting could've been an email.","Consider this my exit interview.","I want that in writing.","Tell payroll to deduct it from my bonus.","I'm taking the chair.","I found the executive bathroom.","Paper beats rock. Water beats paperwork.","Roxy? Why are you in their head office?","Please don't flood another building.","Did I just hear a window break?","Security's looking for you on twelve.","That's the shredder. Feed it their files.","The boss wants to circle back.","Roxy, step away from the water cooler.","She's calling in the whole department!","Roxy, are you actually stealing office furniture?","Blue badge first. Try reception.","The glass is cheaper than the doors.","Human Resources. This is Karen.","We need to discuss your attitude.","Mandatory team building!","Your position has been eliminated!","I'll need that in triplicate.","Can you sign for this?","Have you tried turning it off?","No question."]);
  script.push(...["Oh, fuck off. I'm on annual leave.", "That swimsuit needs planning permission.", "He's processing some very big feelings.", "Stairs? In this economy?", "Swallow the whistle, sweetheart.", "The fish have unionised.", "That's a very brave little noodle.", "Blink twice if you need help, birdie.", "I'm calling him a plumber.", "Mia. Who the fuck is getting married?", "Great. Even the water's against me.", "Like, subscribe, and get absolutely soaked.", "Congratulations. You're a grandmother.", "Dibs on the flamingo.", "Right. Who put decaf in the wave machine?", "Four quarters make a whole. You're welcome.", "This is my indoor voice.", "Your warranty's just expired.", "Tell them I'm in a meeting.", "We get one day off, and you flood a whole city.", "That guy's Speedo is hanging on for dear life.", "Why is that duck ticking?", "Roxy, there's a staircase.", "Can you make that lifeguard stop?", "Did you just break the aquarium?", "Here comes a dad with a pool noodle.", "He's riding a giant flamingo.", "Roxy, please don't call him Daddy.", "I got us matching wedding invitations!", "The river's running backwards!", "That drone's livestreaming you.", "Did that duck just have babies?", "Which float are you taking?", "You flooded the coffee stand.", "I said turn it a quarter turn!", "The geyser has a volume knob, you know.", "Check the warranty on that tank.", "Roxy? City Hall's on line two."]);
  script.push(...["Then why's she invited every man I've blocked?","It was fucking fruitcake.","A lady never tells.","Oh, for fuck's sake.","How much time have you got?","Jesus Christ, Mia!","That's my girl.","I'm calling it Champagne Supernova.","It's a wedding. I'm supposed to make a toast.","The bar's open. So's the roof.","I can see why he's single.","I object to the entire fucking playlist.","That's his third career in one speech.","Did he just indicate before running me over?","I think we've lost the deposit.","Where are we flying?","I brought something blue.","Tell the photographer to use landscape.","Roxy, please. It's my sister's special day.","That cake cost twelve thousand rand!","Where the hell were you hiding that hydrant?","Is he seriously recording a podcast?","The priest asked if anyone objects.","I LEARNED IT FROM YOU!","I AM SO FUCKING DONE!","What did you do to that bottle?","Please don't shake it!","There goes the chandelier.","That's my uncle Dennis.","Get those speakers off the dance floor!","He's doing a sales pitch at my sister's wedding!","He's got a fucking golf cart!","My sister says thank you.","Anywhere without a best man.","I found a shortcut through the kitchen.","Hold still, I've got you!","As a high value male, I believe...","Welcome to my live wedding podcast!","Everybody on the dance floor!","Buckle up, ladies!","Please remember to subscribe!"]);
  script.push(...["Does a pressure washer count as a liquid?","It's under a hundred mils. Per second.","That pink suitcase is mine!","Then why's it got my bloody underwear?","Roxy, that's the wrong carousel.","Good. I've always wanted a divorce from my luggage.","The moving walkway is ending.","So is my fucking patience.","He's filming us, Rox!","Smile, dickhead. You're about to go viral.","They've changed our gate!","Of course they have. I was enjoying the walk.","Final call! Run!","I'm running! My tits are already in business class!","Did we make it?","Yeah. Where's the plane?","I booked us a cruise.","Mia. Why the fuck are we at an airport?"]);
  script.push(...["Roxy! We got upgraded!","Mia. That's a fucking lifeboat.","They said the drinks were bottomless.","So's the bloody boat.","Is that man wearing a duck?","Finally. A man with emotional support.","My cabin's got a sea view!","Mine's got the actual fucking sea.","Should I plug the hole with a towel?","Use the bloke who sold us the cruise.","The buffet's sliding past!","Grab the prawns. Fuck the luggage.","He says he's the admiral.","Of what? The fucking bath?","Pull both handles when we're level!","I've been unbalanced since check-in.","Do we tip the crew?","We just tipped the entire ship.","I've booked us a music festival.","On land, Mia. Say the words."]);
  script.push(...["Look! We're on the guest list!","Mia, that's a missing persons poster.","He wants me on his shoulders.","Tell him to start with a fucking shower.","Roxy! They're doing a wall of death!","Good. I've got a pressure washer.","That's twelve quid for a warm beer!","For twelve quid I want custody of the glass.","You play anything, Rox?","Mostly the fucking victim, apparently.","Jump! They'll catch you!","You said that about the lifeboat!","That DJ's got a massive following.","So does a bin lorry in July.","Roxy, the bass just dropped!","So did my bra. Keep shooting.","I can't feel my legs!","Those aren't your legs, Mia.","I booked a quiet carriage home.","I love you. Don't fucking speak."]);
  script.push("Rox! Is that a thrash metal stage?","Fuck yes! That riff just fixed my spine!");
  script.push(...["I booked the quiet carriage.","Then why's he on fucking speakerphone?","Tickets, please!","Mia. That man's got horns.","Tunnel! Get down!","I just did my fucking hair!","Did you pull the emergency brake?","No. I pulled the emergency barista.","Why are we stopping at a cemetery?","Apparently it's a request stop.","Everyone here looks amazing.","I know. I'm criminally underdressed.","Rox! I found a ritual!","Does it say anything about coffee?","Three bells summon the band for an encore.","Fine. But I'm not paying another booking fee.","Is that the opening act?","That's a fucking portal, Mia!","I think we've summoned Hell.","Well. At least it's a dry heat.","There's a queue for coffee in Hell.","Of course there is. It's fucking Hell.","He wants your soul for an extra shot.","Still cheaper than the airport.","We did it. One cappuccino.","Oh my God. It's beautiful.","How is it, Rox?","It's fucking decaf."]);
  script.push(...["Roxy, the instructions say this requires two people.","So does a healthy relationship. Apparently that's fucking impossible too.","I think we've been in this kitchen before.","We have. I left a man in that cupboard.","The arrows say go right.","The arrows can go fuck themselves.","Rox, are you forklift certified?","Mia, I am forklift curious.","You just dropped an entire bedroom on him!","He said he wanted to move in together.","Is that an industrial fire hose?","Let's put the pressure back on management.","They've got unlimited meatballs!","Get a plate. This is the first good thing today.","He wants to see your receipt.","Tell him to check the fucking ceiling.","You beat the manager! What did we come here for?","One fucking mug, Mia.","Did you get it?","No. But I've got a forklift."]);
  script.push(...["I'm six foot two, if that matters.","You're standing on a fucking planter.","I read your whole profile. You like dogs.","That was a picture of a fucking dog.","You rejected me, so I made another account.","You made a whole fucking factory.","My love language is physical touch.","Mine's a pressure washer. Back up.","I see you matched with my twin.","I matched you with yourself. Get a room.","You owe me a date. I paid for premium.","Then take premium out for dinner.","All my exes are crazy.","Funny. They've started a support group.","I put entrepreneur. I sell feet pics.","Finally. A small business with sole.","I can give you a thousand men just like me.","That is a fucking threat.","Babe, I can change!","You can't even change your fucking sheets.","You look prettier without the attitude.","You looked taller on the planter.","You can't delete me. I'm the algorithm!","Watch me clear your fucking cache.","Rox, why are there six of him?","Apparently one red flag wasn't a parade.","Did you find anyone worth keeping?","Yeah. The dog. We're getting the dog."]);
  script.push(...["I wrote you a song, Rox.","You rhymed Roxy with fucking epoxy.","You never supported my music.","I paid for both your fucking amps!","Can I at least have my guitar back?","Check the classifieds. Under firewood.","Just tell me what needs doing, babe.","You need a list to find your own pants?","I did the dishes on your birthday.","That was my fucking birthday present.","You left a sock in the machine.","Oh good. You found the machine.","You imagined that whole weekend.","Your camera has a fucking timestamp.","She's my cousin. I told you.","You have six cousins called Stephanie?","Can we keep this between us?","Sure. Just us and your fucking wife.","Roxy. You still wear my jacket.","My jacket. You owe me for the zip.","I forgive you for leaving me.","Oh, thank fuck. I was sleeping so well.","You always come running back.","I came back for the fucking dog!","He likes me better.","He ate your passport, Julian.","So, we're still friends?","Sit. Stay. Good boy. Come on, Biscuit."]);
  script.push(...["It's just a prank, babe. Look at the camera!","Good. Get my good fucking side.","Chat, she wants me. Look at her eyes.","That's a twitch. You gave me that.","Bro, my phone's in my pocket!","Put it in rice, you absolute bellend.","I'm doing a cut. Guess my body fat.","Guess how little I fucking care.","You need a man who can spot you.","I need a man who can spot a bin.","That's imported whey!","Well, now it's a fucking milkshake.","I manifested you into my life.","Manifest a fucking towel.","I'm getting a lot of negative energy.","That's me. I'm sending it directly.","You're drowning out my inner voice.","Oh, thank God. There were two of you.","Roxy! Tell us who you're wearing!","Mostly the contents of my fucking hose.","The public wants to see you smile!","Let me read your cancellation notice.","Your breakdown is trending worldwide!","Wait till they see the fucking sequel.","We can fix this in the edit!","Edit this, you smug little prick.","Would you come back for season two?","I'd rather shit in my hands and clap."]);
  script.push(...["Welcome to the world's largest gathering of alphas.","Then who's watching the fucking podcast?","We've got a panel on female pleasure.","Is there a woman on it?","No, we couldn't get one to come.","Oh, I fucking bet you couldn't.","My course teaches men to take up space.","Start with the gap between your ears.","I'm a provider, sweetheart.","You asked me for my Netflix password.","We built this place with our bare hands!","It's a fucking furniture kit, Craig.","My followers call me the voice of reason.","Your mum's got six accounts, mate.","Can you name three songs by this band?","I slept with the drummer. Ask him.","We've got a quiet room for the introverts.","Then why's there a fucking microphone?","I taught every man in this room.","Oh good. One address for the refund.","I have a black belt in persuasion!","Convince your hair to come back.","I am the apex predator!","You're a Bluetooth speaker with tits.","You can't silence half the population!","Just the half holding a fucking mic.","Where the hell are you going?","Somewhere quiet. There's a cemetery next door."]);
  let melting=false;
  function cue(i){
    if(melting||exchangeActive){pending.push(i);return}
    if(returnSong&&((i>=146&&i<=149)||i>=171)){pending.push(i);return}
    pending.length=0;silence();next=0;pending.push(i);tick();
  }
  const pending=[];
  let returnSong=null;
  function snap(n){
    if(melting){resumeFury();return}
    pending.length=0;silence();next=0;
    pending.push(122+[0,1,5,6,7,2,3,4][n%8]);
    resumeFury();tick();
  }
  function resumeFury(){if(venue===15)return;returnSong=song;track('fury')}
  function calm(){
    if(!returnSong)return;
    const name=returnSong;returnSong=null;track(name);
  }
  function scene(stage){
    if(returnSong||exchangeActive){pending.push(105+stage);return}
    pending.length=0;silence();next=0;
    pending.push(105+stage);
  }
  function quip(id){
    const index=42+id;
    if(used.has(index)||pending.some(i=>i>=171)||pending.some(i=>i>=137&&i<=150))return;
    used.add(index);
    // Give a fresh reaction priority over older location chatter.
    if(index>=71&&!(pending[0]>=122))pending.unshift(index);else pending.push(index);
    if(pending.length>2)pending.pop();
  }
  // A weapon or a special event may request a line outside the current bank.
  let silentLine;
  const waiting=new Map();
  function requestLine(i){
    const key='line'+i;
    if(buffers[key]||waiting.has(key)||!files.includes(key))return;
    const owner=venue;
    waiting.set(key,decode(key).then(buf=>{if(owner===venue)buffers[key]=buf})
      .catch(error=>{
        console.warn(key,error);
        // Preserve caption timing instead of retrying a missing line every frame.
        if(owner===venue)buffers[key]=silentLine;
      }).finally(()=>waiting.delete(key)));
  }
  function tick(){
    if(voiceFocus&&talking&&ctx.currentTime>=nextFocus){
      nextFocus=ctx.currentTime+.05;voiceFocus(false);
    }
    if(active&&pending.length&&!talking){
      const i=pending[0];
      requestLine(i);
      if(i>=317)requestLine(i+i%2);
    }
    if(pending.length && active && !talking && ctx.currentTime>=next && buffers['line'+pending[0]] && (pending[0]<317||buffers['line'+(pending[0]+pending[0]%2)]))
      if(talk(0,false,pending[0]))pending.shift();
  }
  let venue=0;
  let voice,duck,talking,serial=0,sequence=[0,0,0],next=0,used=new Set();
  let sampleAt=0;
  function mouth(){
    if(!talking)return 0;
    const b=talking.buffer, data=b.getChannelData(0);
    const start=Math.floor((ctx.currentTime-sampleAt)*b.sampleRate);
    if(start<0)return 0;
    let power=0;
    for(let i=start;i<Math.min(data.length,start+1024);i+=4)power+=data[i]*data[i];
    return power>3.1?2:power>.052?1:0;
  }
  const caption=document.getElementById('caption');
  let exchangeActive=false,actorBank=null;
  const turns=[];
  // Dialogue follows the audio clock so pausing freezes the handoff as well.
  // Only one actor bank stays resident. Roxy's longer banks stay transient.
  async function nextTurn(){
    const line=turns.shift();
    if(!line){silence();next=ctx.currentTime+.3;return}
    const ticket=serial;
    const {speaker,bank,part,text}=line;
    const actor=speaker!=='ROXY';
    caption.className=speaker==='MIA'?'mia':actor?'':'roxy';
    caption.textContent=speaker+' / '+text;
    next=Infinity;
    try{
      const single=bank.startsWith('line');
      const buffer=buffers[bank]||(actorBank?.bank===bank?actorBank.buffer:await decode(bank));
      if(ticket!==serial)return;
      if(actor&&!single)actorBank={bank,buffer};
      const s=talking=ctx.createBufferSource();
      s.buffer=buffer;voiceRate(s,line.tone);speakTo(s,bank);
      focusSpeech(.42);
      const crop=speechWindow(bank);
      const offset=single?(crop?.[0]??0):part*4;
      sampleAt=ctx.currentTime-offset;
      s.onended=()=>{
        if(ticket!==serial)return;
        talking=null;nextTurn();
      };
      s.start(0,offset,single?(crop?.[1]??buffer.duration)-offset:4);
    }catch{
      // Keep subtitles useful if the browser cannot decode a clip.
      if(ticket===serial)setTimeout(()=>{if(ticket===serial)nextTurn()},3200);
    }
  }
  function exchange(line,...rest){
    if(!ctx||!active)return;
    // A fresh prompt supersedes an abandoned exchange. A quick answer waits
    // for the boast to finish without delaying the combat result.
    const start=!exchangeActive||line.speaker!=='ROXY';
    // A new answer takes priority over optional crowd chatter.
    if(!start)turns.length=0;
    if(start){silence();exchangeActive=true}
    turns.push(line);
    for(const part of rest)if(part)turns.push(part);
    if(start)nextTurn();
  }
  function silence(){
    if(exchangeActive){exchangeActive=false;turns.length=0;next=0}
    melting=false;serial++;document.getElementById('air').hidden=true;
    if(talking){talking.onended=null;talking.stop();talking=null}
    voiceFocus=null;focusSpeech(1);
    caption.textContent='';
  }
  function resetTalk(index){
    actorBank=null;recent.clear();
    if(streamName||source){stopSong();streamName=null}
    if(ready&&index!==venue)ready=ready.then(()=>index===venue&&loadBank(index));
    pending.length=0;silence();returnSong=null;song=index===24?'villa':index===23?'con':index===22?'island':index===21?'ex':index===20?'love':index===19?'flatpack':index>=16?['express','ritual','inferno'][index-16]:index===15?'festival':index===14?'cruise':index===13?'airport':index===12?'wedding':index===11?'wild':index===10?'works':index===9?'office':index===8?'villa':index===7?'expo':index===6?'grind':index===5?'gym':index===4?'surf':'backwash';offset=0;venue=index;adLibAt=0;sequence=[0,0,0];next=0;used.clear();
  }
  // Sprite row -> speaker, opening, Roxy's reply, challenge, defeat, semitones.
  // The last two speech slots are also used for Book of Burn exchanges.
  const cast=[
   [['FEDORA',0,9,1,2],['GAMER',3,12,4,5],['BIKER',6,15,7,8,-3],['BIG FIZZ',67,63,69,70,-2]],
   [['BATHROBE',18,30,18,19,-3],['JANITOR',22,34,22,23,-4],['TOWEL GUY',26,38,26,27,-2],['BIG FIZZ',68,61,67,70,-2]],
   [['GLAM',20,32,20,21,-1],['PAPARAZZO',24,36,177,25,-2],['BOUNCER',28,40,28,29,-3],['BIG FIZZ',69,64,68,70,-2]],
   [['CLERK',58,54,235],['COLOGNE',59,52,110],['MALL COP',60,53,60,29,-2],['BIG FIZZ',70,61,68,69,-2]],
   [['SNORKEL',109,93,7],['SUNBLOCK',110,94,109,null,-2],['LIFEGUARD',111,95,111,29,-2]],
   [['GYM BRO',130,113,489,491],['STREAMER',131,114,200,485],['POWERLIFTER',132,115,487,491,-3]],
   [['MANSPLAINER',152,133,146],['CRYPTO BRO',153,134,439],['LAPTOP NOMAD',154,135,154,5],['PICKUP ARTIST',155,136,156]],
   [['SENSEI',175,157,175,5,-2],['PILLOW KNIGHT',176,158,176],['PHOTOGRAPHER',177,159,24,25],['LORE MASTER',178,160,178],['GOBLIN',179,161,179],['MODERATOR',180,162,180,5,-2]],
   [['WHITE KNIGHT',199,184,199,null,-2],['INFLUENCER',200,185,131,485],['PODCAST BRO',201,186,147,149],['CRYPTO BRO',202,187,153,5]],
   [['INTERN',235,218,235],['IT SUPPORT',236,214,236,5],['MANAGER',237,208,235,null,-2]],
   [['PLUMBER',236,208,22],['PIPE FITTER',154,34,154,null,-2],['FOREMAN',132,13,28,null,-3]],
   [['BEACH BRO',109,93,130],['LIFEGUARD',111,95,111,null,-2],['FLOAT GUY',110,94,109],['POOL STREAMER',131,114,200,485],['NOODLE DAD',132,244,132,null,-3]],
   [['UNCLE DENNIS',70,61,68,null,-3],['BEST MAN',7,16,155],['PHOTOGRAPHER',177,65,24,25],['PODCAST GUEST',147,138,201,149],['BAND LEADER',3,12,20]],
   [['PASSENGER',235,214,154],['VLOGGER',131,114,200,485],['GROUND CREW',28,40,28,29,-2]],
   [['TOURIST',109,93,110],['LOUNGE SINGER',20,32,3],['DECKHAND',132,13,28,null,-3]],
   [['GATEKEEPER',3,12,4],['FAN',70,61,68],['GUITARIST',20,32,3,21,-2]],
   [['TICKET INSPECTOR',28,40,235,null,-2],['COMMUTER',7,16,155],['STOWAWAY',26,38,26,null,2]],
   [['NIGHT OWL',0,9,1,2,-2],['MOURNER',7,16,6],['SPECTRE',20,32,3,21,-3]],
   [['BRUTE',132,13,487,491,-5],['TEMPTER',7,16,156,null,-4],['IMP',6,15,155,null,2]],
   [['FITTER',4,13,22,5,-2],['SALES REP',58,54,235],['STOCK CLERK',154,34,154,25]],
   [['FLEX',425,426,431,443],['M LORD',427,428,433,445],['BLUE TICK',429,430,435,429]],
   null,null,null,
   [['CAMERAMAN',177,65,24,25],['AGENT',59,66,156],['SECURITY',28,40,132,29,-3],['STREAM TECH',131,114,200,485]]
  ];
  const productionCrew=[['CAMERA CREW',177,65,24,25],['BOOM OP',154,34,154,5],['PRODUCER',131,114,200,485]];
  function role(stage,e){
    if(!e||e.drone||e.node||e.echo)return;
    if(stage===22&&e.extra)return productionCrew[e.type];
    const home=e.origin??stage;
    // Returning contestants in the convention use their original performances.
    if(stage===23&&home===21)return [['ASH',453,454,455,457],['DEAN',459,460,461,463],['MARCUS',465,466,467,469]][e.type];
    if(stage===23&&home===22)return [['JAX',481,482,483,485],['BRODY',487,488,489,491],['ZEN',493,494,495,497]][e.type];
    return cast[home]?.[e.type];
  }
  // Recording windows in seconds. Skip long slates, stray clicks and the
  // unusable second take after the White Knight's shout. Leave masters intact.
  const speechEdits={
    line58:[1.17,2.64],line67:[.77,2.64],line68:[0,2.35],line69:[0,2.44],
    line70:[1.35,2.7],line111:[1.28,3.04],line130:[1.97,4],line132:[1.49,4],
    line150:[1.24,4],line155:[2.10,4],line156:[1.05,4],line178:[1.94,3.35],
    line180:[2.09,3.28],line199:[0,1.22],line202:[1.47,3.42]
  };
  const speechWindow=key=>speechEdits[key];
  function voiceRate(src,semitones){
    if(semitones)src.playbackRate.value=2**(semitones/12);
  }
  let adLibAt=0;
  function heckle(at){
    if(!active||talking||pending.length||returnSong||ctx.currentTime<adLibAt)return false;
    const actor=role(venue,at);
    if(!actor||used.has(actor[1]))return false;
    return talk(at.type,false,0,actor,at);
  }
  function reaction(...options){
    if(!active||talking||pending.length||returnSong||ctx.currentTime<adLibAt)return;
    const id=options.find(i=>!used.has(i));
    if(id===undefined)return;
    call(id);adLibAt=ctx.currentTime+9;
  }
  function talk(kind,wet=false,solo=0,guest=null,at=null){
    if(!active||talking||ctx.currentTime<next||(!solo&&pending.length))return false;
    if(!solo&&!guest&&at&&(at.node||at.drone||at.echo))return false;
    // Dating HQ already schedules each match's dialogue when he comes into view.
    if(venue>=10&&!solo&&!guest)return venue!==20&&!wet&&heckle(at);
    const home=at?.origin??venue;
    const actor=guest||(!solo&&role(venue,at?.type!=null?at:{type:kind}));
    if(!solo&&!actor)return false;
    if(venue>=4&&!solo&&wet)return false;
    const boss=solo>=105&&solo<=108;
    const wetLine=wet&&home<3&&kind<3;
    const alternate=home===0&&kind<3&&sequence[kind]%2;
    const index=solo||(wetLine?actor[4]:alternate?actor[3]:actor[1]);
    if(index==null)return false;
    const supreme=solo>=171&&solo<=174;
    const derek=solo>=146&&solo<=149;
    const answer=!solo?(home===0&&kind<3?index+9:wetLine?index+12:actor[2]):derek?solo-9:solo>=317?solo+solo%2:solo>=312?[279,286,287,289,290][solo-312]:
      solo===300?299:solo===311?292:solo===310?310:solo===307?307:solo===308?282:
      solo>=294&&solo<=306?solo-18:solo>=257&&solo<=275?solo-19:solo>=219&&solo<=226?solo-16:solo===227?216:solo>=230&&solo<=234?[211,212,210,213,215][solo-230]:solo===193?181:solo===194?182:solo===198?189:supreme?[163,164,165,168][solo-171]:boss?[100,101,102,103][solo-105]:solo===150?145:solo;
    if(!buffers['line'+index]||!buffers['line'+answer]){
      requestLine(index);requestLine(answer);return false;
    }
    if(guest)adLibAt=ctx.currentTime+10;
    if(!solo&&used.has(index))return false;
    used.add(index);
    if(!wet&&!solo&&home===0&&kind<3)sequence[kind]++;
    const ticket=++serial;
    function speak(i){
      const s=talking=ctx.createBufferSource();
      if(messages.has(i))window.sfx.bell(1);
      s.buffer=buffers['line'+i];
      if(index===300)melting=true;
      const roxy=!solo?i===answer:i>=317?i%2===0:i>=276?i<294:i===answer;
      const mia=!!solo&&(i>=317&&i%2===1&&(i<425||i>=449&&i<453)||i>=294&&i<=311||i>=257&&i<=275||i>=219&&i<=229||i>=193&&i<=198);
      if(!roxy&&actor)voiceRate(s,actor[5]);
      speakTo(s,'line'+i,roxy||mia?null:at);
      focusSpeech(s.buffer===silentLine?1:.48);
      const live=derek&&i===index;
      document.getElementById('air').hidden=!live;
      caption.className=live?'live':mia?'mia':roxy?'roxy':'';
      caption.textContent=(live?'ON AIR / DEREK':actor&&!roxy?actor[0]:mia?'MIA':roxy?'ROXY':i>=509?(i<515?'MC':i<521?'CRAIG':i<527?'PANEL':'APEX'):i>=481?['JAX','BRODY','ZEN','MAX HYPE'][Math.min(3,Math.floor((i-481)/6))]:i>=453?exName(i):i===447?'CEO':i>=425?['FLEX','M LORD','BLUE TICK'][((i-425)/2)%3]:i>=312?'CHADWICK':i>=230&&i<=234?'KAREN / HR':supreme?'SUPREME MOD':i===150?'BARISTA':boss?'THE ALPHA':'GUEST')+'  /  '+script[i];
      s.onended=()=>{
        if(ticket!==serial)return;
        talking=null;
        if(i===300)speak(281);
        else if(i===281&&index===300)speak(299);
        else if(i!==answer)speak(answer);
        else{next=ctx.currentTime+.65;silence()}
      };
      const start=ctx.currentTime+(roxy?.12:0),crop=speechWindow('line'+i);
      sampleAt=start-(crop?.[0]??0);
      if(crop)s.start(start,crop[0],crop[1]-crop[0]);
      else s.start(start);
    }
    speak(index);return true;
  }
  async function prepare(){
    try{ctx=new AudioContext({sampleRate:32000})}catch{ctx=new AudioContext()}
    music=ctx.createGain(); effects=ctx.createGain();
    voice=ctx.createGain();duck=ctx.createGain();mixer();
    for(const [id,bus] of [['voices',voice],['music',music],['effects',effects]]){
      const slider=document.getElementById(id);
      slider.oninput=()=>{
        bus.gain.value=Number(slider.value)/100;
        if(id==='voices')focusSpeech(talking&&talking.buffer!==silentLine?.48:1);
      };
      slider.oninput();
    }
    // Silent buffers time caption-only comebacks against the audio clock and pause
    // with the rest of the scene. The notification is a separate effect.
    const pause=silentLine=ctx.createBuffer(1,Math.floor(ctx.sampleRate*2.55),ctx.sampleRate);
    for(const id of replies)buffers['line'+id]=pause;
    await loadBank(venue);
  }
  // Only decode the current cast plus shared reactions. Discard old voices
  // between chapters so a long campaign does not retain every PCM buffer.
  async function loadBank(index){
    const ranges=[317,335,355,377,387,397,405,425,453,481,509,537];
    const banks=[[0,18],[18,42],[18,42],[52,61],[93,113],[113,133],[130,157],
      [157,193],[181,203],[203,239],[248,276],[238,248],[276,317]];
    const [lo,hi]=index===24?[181,203]:banks[index]||[ranges[index-13],ranges[index-12]];
    const local=new Set((index===22?productionCrew:cast[index]||[]).flatMap(row=>row.slice(1,3)));
    if(index===0)for(const id of [20,21,24,25,28,29,32,33,36,37,40,41])local.add(id);
    const needed=name=>{
      if(!name.startsWith('line'))return true;
      const n=Number(name.slice(4));
      const shared=local.has(n)||n>=122&&n<130||n>=55&&n<=57||index===11&&n===266||
        index<4&&n>=61&&n<=70||index===4&&n>=93&&n<=108;
      return replies.has(n)||shared||n>=lo&&n<hi||n===259||n===240;
    };
    for(const key of Object.keys(buffers))if(!needed(key))delete buffers[key];
    const queue=files.filter(name=>!songs.has(name)&&!buffers[name]&&needed(name));
    const first=queue.indexOf('line'+lo);
    if(first>0)queue.unshift(...queue.splice(first));
    async function worker(){
      while(queue.length&&venue===index){
        const name=queue.shift();
        try{const buffer=await decode(name);if(venue===index)buffers[name]=buffer}catch(error){console.warn(name,error)}
      }
    }
    await Promise.all(Array.from({length:3},worker));
  }
  const songs=new Set(['backwash','con','island','ex','love','flatpack','express','ritual','inferno','festival','drop','cruise','airport','surf','apex','gym','wedding','wild','works','office','review','elevator','villa','expo','grind','studio','sunset','fury']);
  // An on-demand line can race the chapter loader or a second Hot Mic.
  // Share work only while decoding, leaving retention to the voice banks.
  const decoding=new Map();
  function decode(name){
    if(!decoding.has(name))
      decoding.set(name,decodeFile(name).finally(()=>decoding.delete(name)));
    return decoding.get(name);
  }
  async function decodeFile(name){
    const ogg=name==='burn'||name.endsWith('D')||songs.has(name)||name==='jet'||name==='geyser'||name.startsWith('line');
    const path='assets/audio/'+name+(ogg?'.ogg':'.wav');
    const res=await fetch(path);
    if(!res.ok)throw Error(name+' HTTP '+res.status);
    return ctx.decodeAudioData(await res.arrayBuffer());
  }
  // Stream long songs through one mixer input. The two rhythm tracks alone
  // need an AudioBuffer clock to keep hit windows in sync with the downbeat.
  let stream,streamName;
  function stopSong(){
    if(stream){
      stream.pause();
      if(streamName!==song){stream.removeAttribute('src');stream.load();streamName=null}
    }
    if(source){
      offset=(offset+ctx.currentTime-since)%source.buffer.duration;
      source.stop();source.disconnect();source=null;
    }
  }
  const musicCache=new Map();
  async function soundtrack(name){
    if(!musicCache.has(name)){
      musicCache.clear();
      musicCache.set(name,decode(name).catch(error=>{musicCache.delete(name);console.warn(name,error)}));
    }
    return musicCache.get(name);
  }
  const sprayNoise=new Map();
  function play(name,at=null){
    if(!active||!ctx||impactGate(name,at))return;
    if(at&&listener&&document.getElementById('soundText')?.checked){
      const cue={warning:'WIND-UP',spray:'SPRAY',launch:'LAUNCH',glass:'GLASS',shatter:'SHATTER',burst:'BURST',pump:'BLAST'}[name];
      const dx=at.x-listener.x,dy=at.y-listener.y;
      if(cue&&(name==='warning'||dx*dx+dy*dy<144)){
        const bearing=Math.round((Math.atan2(dy,dx)-listener.dir)*4/Math.PI);
        const side=['FRONT','FRONT RIGHT','RIGHT','BACK RIGHT','BEHIND','BACK LEFT','LEFT','FRONT LEFT'][(bearing%8+8)%8];
        window.combatCaption?.(cue,side);
      }
    }
    const bus=spatial(effects,at,false,name==='warning');
    if(name==='warning'){
      thump(bus,1750,640,.21,.16,'triangle');
      thump(bus,390,135,.27,.19);
      name='metal';
    }
    if(name==='spray'){
      thump(bus,650,220,.13,.12,'triangle');
      name='squirt';
    }
    if(name==='pump')thump(bus,158,52,.34,.22);
    if(name==='geyser')thump(bus,122,38,.44,.39);
    if(name==='slap')thump(bus,260,105,.11,.1);
    if(name==='glass'||name==='shatter'){
      thump(bus,3700,2100,.07,.09,'triangle');
      thump(bus,2950,1600,.05,.16,'triangle');
    }
    if(name==='slide'){play('fill',at);play('splat',at);return}
    if(name==='wade'){
      if(!active||!buffers.splat)return;
      const src=ctx.createBufferSource(),gain=ctx.createGain();
      src.buffer=buffers.splat;src.playbackRate.value=1.25+Math.random()*.35;gain.gain.value=.14;
      src.connect(gain).connect(bus);src.start();return;
    }
    if(name==='squeak'||name==='whistle'){
      if(!active)return;
      const o=ctx.createOscillator(),g=ctx.createGain(),t=ctx.currentTime,k=name==='squeak'?1:2.6;
      o.type='triangle';o.frequency.setValueAtTime(610*k,t);o.frequency.exponentialRampToValueAtTime(1120*k,t+.045);
      o.frequency.exponentialRampToValueAtTime(680*k,t+.12*k);
      g.gain.setValueAtTime(.17,t);g.gain.exponentialRampToValueAtTime(.001,t+.14*k);
      o.connect(g).connect(bus);o.start();o.stop(t+.15*k);return;
    }
    if(name==='launch'||name==='burst'){
      const pop=name==='burst';
      if(!active||!ctx||!buffers[pop?'splat':'pump'])return;
      const s=ctx.createBufferSource();
      s.buffer=buffers[pop?'splat':'pump'];s.playbackRate.value=pop?.54:.62;
      s.connect(bus);s.start();if(pop)play('splat',at);
      const osc=ctx.createOscillator(),env=ctx.createGain(),now=ctx.currentTime;
      osc.frequency.setValueAtTime(pop?170:350,now);
      osc.frequency.exponentialRampToValueAtTime(43,now+.29);
      env.gain.setValueAtTime(.38,now);env.gain.exponentialRampToValueAtTime(.001,now+.32);
      osc.connect(env).connect(bus);osc.start();osc.stop(now+.34);return;
    }
    if(name==='foam'){play('fill',at);play('splat',at);return}
    if(!active || !buffers[name])return;
    const src=ctx.createBufferSource(), level=ctx.createGain();
    src.buffer=buffers[name];
    src.playbackRate.value=({pump:.78,fill:.6,grunt:.85}[name]||1)*(.955+Math.random()*.09);
    level.gain.value=db(name)*({splat:.6,hurt:.48,grunt:.38,pump:1.25}[name]||1);
    src.connect(level).connect(bus);src.start();
    // Add a short filtered spray tail behind the trigger.
    if(name==='squirt'||name==='pump'||name==='splat'){
      const dur=name==='pump'?.29:.115, t=ctx.currentTime;
      const hiss=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),env=ctx.createGain();
      if(!sprayNoise.has(dur)){
        const noise=ctx.createBuffer(1,Math.floor(ctx.sampleRate*dur),ctx.sampleRate);
        const samples=noise.getChannelData(0);
        for(let i=0;i<samples.length;i++)samples[i]=Math.random()*2-1;
        sprayNoise.set(dur,noise);
      }
      hiss.buffer=sprayNoise.get(dur);
      filter.type='bandpass';filter.frequency.setValueAtTime(name==='pump'?1900:4800,t);
      filter.frequency.exponentialRampToValueAtTime(580,t+dur);
      env.gain.setValueAtTime(name==='pump'?.55:.24,t);
      env.gain.exponentialRampToValueAtTime(.002,t+dur);
      hiss.connect(filter).connect(env).connect(bus);hiss.start();
    }
  }
  let song='backwash',motor;
  function track(name){
    if(returnSong&&name!=='fury'){returnSong=name;return}
    if(song===name){if(active&&!source&&!streamName)window.sfx.playMusic();return}
    song=name;stopSong();offset=0;
    if(active)window.sfx.playMusic();
  }
  let jetGain;
  function jet(on,pressure=0){
    if(!on&&motor){
      jetGain.gain.setTargetAtTime(0,ctx.currentTime,.012);
      motor.stop(ctx.currentTime+.06);motor=null;
    }
    if(!on||!active||!buffers.jet)return;
    if(motor){
      motor.playbackRate.setTargetAtTime(1+pressure*.21,ctx.currentTime,.055);
      jetGain.gain.setTargetAtTime(db("jet")*(.31+pressure*.24),ctx.currentTime,.045);
      return;
    }
    const gain=jetGain=ctx.createGain();gain.gain.value=0;
    gain.gain.setTargetAtTime(db("jet")*.31,ctx.currentTime,.012);
    motor=ctx.createBufferSource();motor.buffer=buffers.jet;
    motor.loop=true;motor.loopStart=.42;motor.loopEnd=3.55;
    motor.connect(gain).connect(effects);motor.start();
  }
  window.sfx={role,speechWindow,listen,media,releaseMedia,call,cue,busy:()=>!!(exchangeActive||talking||pending.length||!active),
    bell(i){
      if(!ctx)return;
      for(const ratio of [1,2.03,3.91]){
        const o=ctx.createOscillator(),g=ctx.createGain(),t=ctx.currentTime;
        o.frequency.value=[294,349,440][i]*ratio;
        g.gain.setValueAtTime(.22/ratio,t);g.gain.exponentialRampToValueAtTime(.0001,t+2);
        o.connect(g).connect(effects);o.start();o.stop(t+2);
      }
    },
    // Both loops have 128 quarter notes. Kick onsets lead the grid by
    // about 30ms on the festival track and 10ms on the headliner track.
    beat(){
      if(!source||venue!==15)return null;
      const t=offset+ctx.currentTime-since-(ctx.outputLatency||0)-.006;
      return (t+(song==='drop'?.01:.03))*128/source.buffer.duration;
    },
    meltdown(){
      silence();next=0;pending.unshift(300);tick();
    },
    exchange,cancelExchange(){if(exchangeActive)silence()},line:i=>script[i],
    async burn(n,text,id,follow,reply,bank='burn',speaker='HECKLER'){
      if(!active||!ctx)return;
      silence();
      const ticket=serial;
      caption.className=n<0?'':'roxy';
      caption.textContent=(n<0?speaker:'ROXY')+' / '+text;
      next=ctx.currentTime+4;
      const key=n<0?'line'+id:bank;
      let buffer=buffers[key];
      if(!buffer){
        try{
          buffer=await decode(key);
          if(ticket!==serial)return;
          if(n>=0){
            // Retain only the current four-second debate clip.
            if(bank==='burn')buffers.burn=buffer;
            else{
              const offset=n*4*buffer.sampleRate;
              const clip=ctx.createBuffer(buffer.numberOfChannels,Math.min(buffer.length-offset,4*buffer.sampleRate),buffer.sampleRate);
              for(let c=0;c<buffer.numberOfChannels;c++)clip.copyToChannel(buffer.getChannelData(c).subarray(offset,offset+clip.length),c);
              buffer=clip;
            }
          }
        }
        catch{if(ticket===serial)setTimeout(()=>{if(ticket===serial)silence()},3000);return}
      }
      if(ticket!==serial||!active)return;
      const s=talking=ctx.createBufferSource();s.buffer=buffer;speakTo(s,key);
      const offset=n<0||bank!=='burn'?0:n*4;
      sampleAt=ctx.currentTime-offset;
      focusSpeech(.48);
      s.onended=()=>{
       if(ticket!==serial)return;
       talking=null;
       if(follow!==undefined&&active){window.sfx.burn(follow,reply);return}
       silence();next=ctx.currentTime+.3;
      };
      s.start(0,offset,n<0?buffer.duration:4);
    },
    skipDialogue:silence,
    async ending(i,onBeat){
      silence();pending.length=0;
      // Even a fast checkpoint finish can race the initial audio decode.
      const ticket=serial;
      const scene={
        189:['villa',198,189],216:['office',227,216],247:['wild',266,247],
        253:['works',272,253],291:['wedding',291,309],535:['con',535,536],507:['island',507,508],479:['ex',479,480],451:['love',451,452],421:['flatpack',421,422,423,424],383:['express',383,384,385,386],393:['ritual',393,394,395,396],401:['inferno',401,402,403,404],371:['drop',371,372,373,374],351:['cruise',351,352,353,354],331:['airport',331,332,333,334]
      }[i];
      if(scene){
        const [theme,...lines]=scene;
        returnSong=null;active=true;track(theme);
        if(lines.some(n=>!buffers['line'+n]))await ready;
        function exchange(j){
          if(ticket!==serial)return;
          onBeat?.(j);
          if(j>=lines.length){talking=null;focusSpeech(1);return}
          const n=lines[j],mia=i===291?j===1:j%2===0;
          const text=i===189?(j?'Mia, I’m keeping the pool.':'Roxy? Did you just buy a mansion?'):script[n];
          document.getElementById('lastLine').textContent=(i===535&&!j?'Apex':i===507&&!j?'Max Hype':i===479&&!j?'Julian / Voice note':mia?'Mia':'Roxy')+'  /  “'+text+'”';
          if(messages.has(n))window.sfx.bell(1);
          const buffer=buffers['line'+n];
          if(!buffer){setTimeout(()=>exchange(j+1),3200);return}
          const line=talking=ctx.createBufferSource();line.buffer=buffer;speakTo(line,"line"+n);focusSpeech(.42);
          line.onended=()=>exchange(j+1);line.start();
        }
        exchange(0);return;
      }
      if(i===168){returnSong=null;active=true;track('expo')}
      if(i===151){returnSong=null;active=true;track('sunset')}
      if(i===156)stopSong();
      if(!buffers['line'+i])await ready;
      if(ticket!==serial||!buffers['line'+i])return;
      talking=ctx.createBufferSource();talking.buffer=buffers['line'+i];speakTo(talking,"line"+i);focusSpeech(.42);talking.onended=()=>{if(ticket===serial)silence()};talking.start();
    },
    reaction,heckle,snap,resumeFury,calm,jet,scene,track,tick,quip,mouth,talk,resetTalk,
    init(){ready??=prepare().catch(console.error);ctx?.resume()},
    async playMusic(){
      active=true;
      const name=song;
      score.gain.value=db(name);
      if(name!=='festival'&&name!=='drop'){
        musicCache.clear();
        if(!stream){
          stream=new Audio();stream.loop=true;
          ctx.createMediaElementSource(stream).connect(music);
        }
        if(streamName!==name){
          streamName=name;
          const url='assets/audio/'+name+'.ogg';
          stream.src=typeof embedded==='undefined'?url:embedded[url];
        }
        try{await stream.play();return}
        catch(error){
          if(!active||song!==name||error.name==='AbortError')return;
          console.warn('Stream unavailable',name,error);
        }
      }
      const buffer=await soundtrack(name);
      if(!active||source||song!==name||!buffer)return;
      source=ctx.createBufferSource();source.loop=true;source.buffer=buffer;
      source.connect(music);since=ctx.currentTime;source.start(0,offset);
    },
    stopMusic(end){
      active=false;jet(false);
      if(end)silence();
      else ctx?.suspend();
      stopSong();
      if(end&&stream){stream.removeAttribute('src');stream.load();streamName=null}
    },
    play
  };
})();
