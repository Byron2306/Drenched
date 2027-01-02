// Decode once, start audio from the Start gesture, suspend on pause.
(() => {
  let ctx, music, effects, ready, active=false, source, offset=0, since=0;
  const buffers={};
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
  script.push(...["Of course not.","I brought the fucking hydrant.","You wanted a cold bitch? Congratulations.","Nobody asked you, Sir Lancelot.","Like, share, and get the hell out of my way.","Now that's a cold open.","How's your liquid asset?","I'm putting your career on ice.","Mia, I'm keeping the pool.","Tell them to check their spam folder.","I found the minibar. Send help.","Try defrosting your personality.","Roxy, please tell me you didn't bring the pressure washer.","Oh, thank God.","Blue pass. Check the studio freezer.","He's live! Stop him before he calls his friends!","The gold pass opens the roof. Kill the feed!","Roxy? Did you just buy a mansion?","Stand back! I'll protect you!","Chat, are we seeing this?","Let's give the boys a boost!","My drones pay for themselves!"]);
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
      s.buffer=buffer;s.connect(voice);
      duck.gain.setTargetAtTime(.38,ctx.currentTime,.04);
      const offset=single?0:part*4;
      sampleAt=ctx.currentTime-offset;
      s.onended=()=>{
        if(ticket!==serial)return;
        talking=null;nextTurn();
      };
      s.start(0,offset,single?buffer.duration:4);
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
    if(duck)duck.gain.setTargetAtTime(1,ctx.currentTime,.11);
    caption.textContent='';
  }
  function resetTalk(index){
    actorBank=null;
    if(streamName||source){stopSong();streamName=null}
    if(ready&&index!==venue)ready=ready.then(()=>index===venue&&loadBank(index));
    pending.length=0;silence();returnSong=null;song=index===24?'villa':index===23?'con':index===22?'island':index===21?'ex':index===20?'love':index===19?'flatpack':index>=16?['express','ritual','inferno'][index-16]:index===15?'festival':index===14?'cruise':index===13?'airport':index===12?'wedding':index===11?'wild':index===10?'works':index===9?'office':index===8?'villa':index===7?'expo':index===6?'grind':index===5?'gym':index===4?'surf':'backwash';offset=0;venue=index;adLibAt=0;sequence=[0,0,0];next=0;used.clear();
  }
  // Pick a recorded heckle and retort as a pair. Scripted calls retain priority.
  const visitors=[
    [236,208,'TECH'],[111,95,'LIFEGUARD'],[7,16,'GUEST'],[28,40,'GATE AGENT'],
    [109,93,'TOURIST'],[3,12,'GATEKEEPER'],[7,16,'COMMUTER'],[0,9,'NIGHT OWL'],
    [105,102,'DEMON'],[58,54,'SALES REP'],[155,136,'MATCH'],[1,10,'WINGMAN'],
    [131,114,'CAMERA CREW'],[152,133,'DELEGATE'],[131,114,'CAMERA CREW']
  ];
  let adLibAt=0;
  function heckle(){
    const pair=visitors[venue-10];
    if(!pair||!active||talking||pending.length||returnSong||ctx.currentTime<adLibAt||used.has(pair[0]))return false;
    return talk(0,false,0,pair);
  }
  function reaction(...options){
    if(!active||talking||pending.length||returnSong||ctx.currentTime<adLibAt)return;
    const id=options.find(i=>!used.has(i));
    if(id===undefined)return;
    call(id);adLibAt=ctx.currentTime+9;
  }
  function talk(kind,wet=false,solo=0,guest=null){
    if(!active||talking||ctx.currentTime<next||(!solo&&pending.length))return false;
    if(venue>=10&&!solo&&!guest)return !wet&&heckle();
    if(venue>=4&&!solo&&!guest&&(wet||kind>(venue===8?3:venue===7?5:venue===6?3:2)))return false;
    const boss=solo>=105&&solo<=108;
    const first=kind*3;
    const index=guest?guest[0]:solo|| (venue===9?235+kind:venue===8?199+kind:venue===7?175+kind:venue===6?152+kind:venue===5?130+kind:venue===4?109+kind:kind===3?67+venue:venue===3?58+kind:venue===0?first+(wet?2:sequence[kind]%2):18+kind*4+(venue-1)*2+Number(wet));
    const supreme=solo>=171&&solo<=174;
    const derek=solo>=146&&solo<=149;
    const answer=guest?guest[1]:derek?solo-9:solo>=317?solo+solo%2:solo>=312?[279,286,287,289,290][solo-312]:
      solo===300?299:solo===311?292:solo===310?310:solo===307?307:solo===308?282:
      solo>=294&&solo<=306?solo-18:solo>=257&&solo<=275?solo-19:solo>=219&&solo<=226?solo-16:solo===227?216:solo>=230&&solo<=234?[211,212,210,213,215][solo-230]:solo===193?181:solo===194?182:solo===198?189:supreme?[163,164,165,168][solo-171]:boss?[100,101,102,103][solo-105]:solo===150?145:solo||(venue===9?[218,214,208][kind]:venue===8?184+kind:venue===7?157+kind:venue===6?133+kind:venue===5?113+kind:venue===4?93+kind:kind===3?[63,61,64,61][venue]:venue===3?[54,52,53][kind]:index+(venue?12:9));
    if(!buffers['line'+index]||!buffers['line'+answer]){
      requestLine(index);requestLine(answer);return false;
    }
    if(guest)adLibAt=ctx.currentTime+10;
    if(!solo&&used.has(index))return false;
    used.add(index);
    if(!wet&&!solo&&kind<3)sequence[kind]++;
    const ticket=++serial;
    duck.gain.setTargetAtTime(.48,ctx.currentTime,.04);
    function speak(i){
      const s=talking=ctx.createBufferSource();
      if(messages.has(i))window.sfx.bell(1);
      s.buffer=buffers['line'+i];s.connect(voice);
      if(index===300)melting=true;
      const roxy=guest?i===answer:i>=317?i%2===0:i>=276?i<294:i===answer;
      const mia=i>=317&&i%2===1&&(i<425||i>=449&&i<453)||i>=294&&i<=311||i>=257&&i<=275||i>=219&&i<=229||i>=193&&i<=198;
      const live=derek&&i===index;
      document.getElementById('air').hidden=!live;
      caption.className=live?'live':mia?'mia':roxy?'roxy':'';
      caption.textContent=(live?'ON AIR / DEREK':guest&&!roxy?guest[2]:mia?'MIA':roxy?'ROXY':i>=509?(i<515?'MC':i<521?'CRAIG':i<527?'PANEL':'APEX'):i>=481?['JAX','BRODY','ZEN','MAX HYPE'][Math.min(3,Math.floor((i-481)/6))]:i>=453?exName(i):i===447?'CEO':i>=425?['FLEX','M LORD','BLUE TICK'][((i-425)/2)%3]:i>=312?'CHADWICK':i>=230&&i<=234?'KAREN / HR':venue===9?['INTERN','IT SUPPORT','MANAGER'][kind]:venue===8?['WHITE KNIGHT','INFLUENCER','PODCAST BRO','CRYPTO BRO'][kind]:supreme?'SUPREME MOD':venue===7?['SENSEI','PILLOW KNIGHT','PHOTOGRAPHER','LORE MASTER','GOBLIN','MODERATOR'][kind]:i===150?'BARISTA':boss?'THE ALPHA':venue===6?['MANSPLAINER','CRYPTO BRO','LAPTOP NOMAD','PICKUP ARTIST'][kind]:venue===5?['GYM BRO','STREAMER','POWERLIFTER'][kind]:venue===4?['SNORKEL','SUNBLOCK','LIFEGUARD'][kind]:kind===3?'BIG FIZZ':[['FEDORA','GAMER','BIKER'],['BATHROBE','JANITOR','TOWEL GUY'],['GLAM','PAPARAZZO','BOUNCER'],['CLERK','COLOGNE','MALL COP']][venue][kind])+'  /  '+script[i];
      s.onended=()=>{
        if(ticket!==serial)return;
        talking=null;
        if(i===300)speak(281);
        else if(i===281&&index===300)speak(299);
        else if(i!==answer)speak(answer);
        else{next=ctx.currentTime+.65;silence()}
      };
      sampleAt=ctx.currentTime+(roxy?.12:0);s.start(sampleAt);
    }
    speak(index);return true;
  }
  async function prepare(){
    try{ctx=new AudioContext({sampleRate:32000})}catch{ctx=new AudioContext()}
    music=ctx.createGain(); effects=ctx.createGain();
    voice=ctx.createGain();duck=ctx.createGain();voice.connect(ctx.destination);music.connect(duck).connect(ctx.destination); effects.connect(ctx.destination);
    for(const [id,bus] of [['voices',voice],['music',music],['effects',effects]]){
      const slider=document.getElementById(id);
      slider.oninput=()=>{bus.gain.value=Number(slider.value)/100};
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
    const needed=name=>{
      if(!name.startsWith('line'))return true;
      const n=Number(name.slice(4));
      const shared=visitors[index-10]?.slice(0,2).includes(n)||n>=122&&n<130||n>=55&&n<=57||index===11&&n===266||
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
  function play(name){
    if(name==='slide'){play('fill');play('splat');return}
    if(name==='wade'){
      if(!active||!buffers.splat)return;
      const src=ctx.createBufferSource(),gain=ctx.createGain();
      src.buffer=buffers.splat;src.playbackRate.value=1.25+Math.random()*.35;gain.gain.value=.14;
      src.connect(gain).connect(effects);src.start();return;
    }
    if(name==='squeak'||name==='whistle'){
      if(!active)return;
      const o=ctx.createOscillator(),g=ctx.createGain(),t=ctx.currentTime,k=name==='squeak'?1:2.6;
      o.type='triangle';o.frequency.setValueAtTime(610*k,t);o.frequency.exponentialRampToValueAtTime(1120*k,t+.045);
      o.frequency.exponentialRampToValueAtTime(680*k,t+.12*k);
      g.gain.setValueAtTime(.17,t);g.gain.exponentialRampToValueAtTime(.001,t+.14*k);
      o.connect(g).connect(effects);o.start();o.stop(t+.15*k);return;
    }
    if(name==='launch'||name==='burst'){
      const pop=name==='burst';
      if(!active||!ctx||!buffers[pop?'splat':'pump'])return;
      const s=ctx.createBufferSource();
      s.buffer=buffers[pop?'splat':'pump'];s.playbackRate.value=pop?.54:.62;
      s.connect(effects);s.start();if(pop)play('splat');
      const osc=ctx.createOscillator(),env=ctx.createGain(),now=ctx.currentTime;
      osc.frequency.setValueAtTime(pop?170:350,now);
      osc.frequency.exponentialRampToValueAtTime(43,now+.29);
      env.gain.setValueAtTime(.38,now);env.gain.exponentialRampToValueAtTime(.001,now+.32);
      osc.connect(env).connect(effects);osc.start();osc.stop(now+.34);return;
    }
    if(name==='foam'){play('fill');play('splat');return}
    if(!active || !buffers[name])return;
    const src=ctx.createBufferSource(), level=ctx.createGain();
    src.buffer=buffers[name];
    src.playbackRate.value=({pump:.78,fill:.6,grunt:.85}[name]||1)*(.955+Math.random()*.09);
    level.gain.value={splat:.6,hurt:.48,grunt:.38,pump:1.25}[name]||1;
    src.connect(level).connect(effects);src.start();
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
      hiss.connect(filter).connect(env).connect(effects);hiss.start();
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
    if(!on&&motor){motor.stop();motor=null}
    if(!on||!active||!buffers.jet)return;
    if(motor){
      motor.playbackRate.setTargetAtTime(1+pressure*.21,ctx.currentTime,.055);
      jetGain.gain.setTargetAtTime(.31+pressure*.24,ctx.currentTime,.045);
      return;
    }
    const gain=jetGain=ctx.createGain();gain.gain.value=.31;
    motor=ctx.createBufferSource();motor.buffer=buffers.jet;
    motor.loop=true;motor.loopStart=.42;motor.loopEnd=3.55;
    motor.connect(gain).connect(effects);motor.start();
  }
  window.sfx={call,cue,busy:()=>!!(exchangeActive||talking||pending.length||!active),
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
      const t=offset+ctx.currentTime-since-(ctx.outputLatency||0);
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
      const s=talking=ctx.createBufferSource();s.buffer=buffer;s.connect(voice);
      const offset=n<0||bank!=='burn'?0:n*4;
      sampleAt=ctx.currentTime-offset;
      duck.gain.setTargetAtTime(.48,ctx.currentTime,.04);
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
          if(j>=lines.length)return;
          const n=lines[j],mia=i===291?j===1:j%2===0;
          const text=i===189?(j?'Mia, I’m keeping the pool.':'Roxy? Did you just buy a mansion?'):script[n];
          document.getElementById('lastLine').textContent=(i===535&&!j?'Apex':i===507&&!j?'Max Hype':i===479&&!j?'Julian / Voice note':mia?'Mia':'Roxy')+'  /  “'+text+'”';
          if(messages.has(n))window.sfx.bell(1);
          const buffer=buffers['line'+n];
          if(!buffer){setTimeout(()=>exchange(j+1),3200);return}
          const line=talking=ctx.createBufferSource();line.buffer=buffer;line.connect(voice);
          line.onended=()=>exchange(j+1);line.start();
        }
        exchange(0);return;
      }
      if(i===168){returnSong=null;active=true;track('expo')}
      if(i===151){returnSong=null;active=true;track('sunset')}
      if(i===156)stopSong();
      if(!buffers['line'+i])await ready;
      if(ticket!==serial||!buffers['line'+i])return;
      talking=ctx.createBufferSource();talking.buffer=buffers['line'+i];talking.connect(voice);talking.start();
    },
    reaction,heckle,snap,resumeFury,calm,jet,scene,track,tick,quip,mouth,talk,resetTalk,
    init(){ready??=prepare().catch(console.error);ctx?.resume()},
    async playMusic(){
      active=true;
      const name=song;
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
