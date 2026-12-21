class GateAudio{
 constructor(report){this.report=report;this.bed=new Audio('sound/terminal-bed.mp3');this.bed.loop=true;this.roundRobin={};this.queue=[];this.token=0;this.busy=false;this.cache=new Map();}
 settings(c){if(this.c&&(c.lang!==this.c.lang||c.space!==this.c.space||c.readNames!==this.c.readNames||!c.voice))this.stop();this.c=c;this.bed.volume=c.music/100*.62;}
 active(yes){if(yes&&this.c.music){if(this.bed.paused)this.bed.play().catch(()=>{});}else this.bed.pause();}
 vipAmbience(s){
   if(s.vip?.kind!=='fireworks'||!['closed','cabin','premium'].includes(s.phase)){this.lastPulse='';return;}
   const outside=s.phase==='closed',time=s.elapsed+(s.phase==='premium'?8:0);
   const gain=(outside?this.c.sfx:this.c.music)/100;
   if(!gain||outside&&time<.6)return;
   const beat=Math.floor((time-(outside?.57:0))/(outside?.56:60/112));
   const key=[s.round,s.vip.id,outside,beat].join('/');
   if(beat<0||this.lastPulse===key)return;
   this.lastPulse=key;
   const ctx=this.ctx||(this.ctx=new AudioContext());if(ctx.state==='suspended')ctx.resume().catch(()=>{});
   const t=ctx.currentTime;
   const tone=(freq,end,duration,level,type,offset=0)=>{
     const o=ctx.createOscillator(),v=ctx.createGain(),start=t+offset;
     o.type=type;o.frequency.setValueAtTime(freq,start);o.frequency.exponentialRampToValueAtTime(end,start+duration);
     v.gain.setValueAtTime(.0001,start);v.gain.exponentialRampToValueAtTime(Math.max(.0002,level*gain),start+.012);
     v.gain.exponentialRampToValueAtTime(.0001,start+duration);
     o.connect(v).connect(ctx.destination);o.start(start);o.stop(start+duration+.02);
   };
   const kit=GateSpaces.get(this.c.space,s.route.code);
   if(kit.family==='immortals'){
     const notes={sword:[440,660,880,740],crane:[392,440,587,523],portal:[294,440,523,587],cloud:[392,494,587,740]};
     const hz=notes[kit.kind][beat%4];tone(hz,hz,.55,.09,'sine');tone(hz*2,hz*1.995,.24,.025,'triangle',.09);return;
   }
   if(kit.family==='stars'){
     const hz={rocket:93,starship:164,saucer:220,ion:131}[kit.kind];
     tone(hz*2,hz,.26,.085,'triangle');tone(hz*(3+beat%3),hz*4,.17,.04,'sine',.12);return;
   }
   if(outside){tone(95+beat%4*17,34,.31,.17,'triangle');tone(610,250,.09,.032,'triangle',.12);}
   else{
     tone(127,42,.19,.22,'sine');
     const note=[146.83,174.61,130.81,164.81][Math.floor(beat/4)%4];
     tone(note,note,.31,.085,'triangle',.16);
     tone(note*(beat%2?3:2),note*(beat%2?3:2),.12,.04,'sine',.29);
   }
 }
 stop(){this.token++;this.queue=[];this.busy=false;if(this.playing){this.playing.pause();this.playing=null;}window.speechSynthesis?.cancel();this.bed.pause();}
 stamp(event={}){
   if(!this.c.sfx)return;
   const ctx=this.ctx||(this.ctx=new AudioContext()),t=ctx.currentTime,level=this.c.sfx/100;
   ctx.resume().catch(()=>{});
   // A dry contact, a resonant desk body, then two quieter room reflections.
   const body=ctx.createOscillator(),env=ctx.createGain();
   body.frequency.setValueAtTime(event.partner?164:178,t);body.frequency.exponentialRampToValueAtTime(47,t+.105);
   env.gain.setValueAtTime(.0001,t);env.gain.exponentialRampToValueAtTime(level*.46+.0001,t+.003);env.gain.exponentialRampToValueAtTime(.0001,t+.20);
   body.connect(env).connect(ctx.destination);body.start(t);body.stop(t+.205);body.onended=()=>{body.disconnect();env.disconnect();};
   if(!this.knock){
     this.knock=ctx.createBuffer(1,Math.ceil(.11*ctx.sampleRate),ctx.sampleRate);
     const samples=this.knock.getChannelData(0);
     for(let i=0;i<samples.length;i++){
       const sec=i/ctx.sampleRate;
       samples[i]=Math.exp(-sec*110)*(.55*Math.sin(2*Math.PI*760*sec)+.27*Math.sin(2*Math.PI*1430*sec))+(Math.random()*2-1)*.55*Math.exp(-sec*165);
     }
   }
   for(const [offset,gain] of [[0,.66],[.039,.21],[.092,.09]]){
     const hit=ctx.createBufferSource(),v=ctx.createGain();hit.buffer=this.knock;v.gain.value=level*gain;
     hit.connect(v).connect(ctx.destination);hit.start(t+offset);hit.onended=()=>{hit.disconnect();v.disconnect();};
   }
   // A short paper release follows the impact instead of masking its attack.
   const release=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),paper=ctx.createGain();
   release.buffer=this.knock;release.playbackRate.value=1.8;filter.type='highpass';filter.frequency.value=1950;
   paper.gain.value=.13*level;release.connect(filter).connect(paper).connect(ctx.destination);
   release.start(t+.17);release.onended=()=>{release.disconnect();filter.disconnect();paper.disconnect();};
   if(event.gold)this.chime('foil');
 }
 terminalEvents(s){
   if(s.phase==='idle'){this.terminalEdge='';this.lastScans=[];this.specialId=null;return;}
   const current=[];
   for(const c of [s.card,s.partnerCard]){
     if(!c)continue;const token=[s.round,c.at,c.p.id].join('/');
     if(!this.lastScans?.includes(token)&&s.now-c.at<.65)this.chime('scan');
     current.push(token);
   }
   this.lastScans=current;
   if(s.shown?.action==='postcards'&&s.shown.serial!==this.specialId){this.specialId=s.shown.serial;this.chime('postcards');}
   const stage=s.phase==='closed'&&s.elapsed>=(s.vip?8:4.5)?'roll':s.phase;
   const edge=[s.round,stage].join('/');
   if(this.terminalEdge===edge)return;
   this.terminalEdge=edge;
   if(stage==='roll'||stage==='cabin')this.airSweep(stage==='roll'?2.8:1.15);
   if(stage==='arrived')this.chime('gold');
 }
 airSweep(seconds){
  if(!this.c.sfx)return;const a=this.ctx||(this.ctx=new AudioContext());a.resume().catch(()=>{});
  const t=a.currentTime,n=Math.ceil(a.sampleRate*seconds),buf=a.createBuffer(1,n,a.sampleRate),data=buf.getChannelData(0);
  let last=0;for(let i=0;i<n;i++){last=(last+.12*(Math.random()*2-1))/1.12;data[i]=last;}
  const source=a.createBufferSource(),f=a.createBiquadFilter(),v=a.createGain();
  source.buffer=buf;f.type='lowpass';f.frequency.setValueAtTime(320,t);f.frequency.exponentialRampToValueAtTime(2700,t+seconds*.6);f.frequency.exponentialRampToValueAtTime(540,t+seconds);
  v.gain.setValueAtTime(.0001,t);v.gain.exponentialRampToValueAtTime(.36*this.c.sfx/100+.0001,t+seconds*.48);v.gain.exponentialRampToValueAtTime(.0001,t+seconds);
  source.connect(f).connect(v).connect(a.destination);source.start();source.onended=()=>{source.disconnect();f.disconnect();v.disconnect();};
 }
 async playPA(src,token,round,line,lang,guest,done){
  const a=this.ctx||(this.ctx=new AudioContext());if(a.state==='suspended')await a.resume();
  let bytes;
  if(src.startsWith('data:')){const binary=atob(src.slice(src.indexOf(',')+1));bytes=Uint8Array.from(binary,c=>c.charCodeAt(0)).buffer;}
  else{const response=await fetch(src);if(!response.ok)throw Error('Không tải được câu thông báo.');bytes=await response.arrayBuffer();}
  const clip=await a.decodeAudioData(bytes);
  if(token!==this.token)return;
  const source=a.createBufferSource(),hp=a.createBiquadFilter(),presence=a.createBiquadFilter(),lp=a.createBiquadFilter(),bus=a.createGain(),voice=a.createDynamicsCompressor();
  source.buffer=clip;hp.type='highpass';hp.frequency.value=155;presence.type='peaking';presence.frequency.value=1800;presence.Q.value=.82;presence.gain.value=2;lp.type='lowpass';lp.frequency.value=6700;
  voice.threshold.value=-18;voice.ratio.value=2.7;bus.gain.value=this.c.volume/100*.91;
  source.connect(hp).connect(presence).connect(lp).connect(voice).connect(bus).connect(a.destination);
  const nodes=[source,hp,presence,lp,voice,bus];
  for(const [sec,level] of [[.053,.20],[.109,.13],[.182,.075],[.26,.035]]){
   const delay=a.createDelay(.4),gain=a.createGain(),filter=a.createBiquadFilter();
   delay.delayTime.value=sec;gain.gain.value=level;filter.type='lowpass';filter.frequency.value=3100-sec*6000;
   voice.connect(delay).connect(filter).connect(gain).connect(bus);nodes.push(delay,filter,gain);
  }
  let timer,cleaned=false;const cleanup=()=>{if(cleaned)return;cleaned=true;clearTimeout(timer);for(const node of nodes)node.disconnect();};
  this.playing={pause:()=>{source.onended=null;try{source.stop();}catch{}cleanup();}};
  source.onended=()=>{timer=setTimeout(()=>{cleanup();done();},300);};
  this.bed.volume=this.c.music/100*.12;
  const start=a.currentTime+.18;source.start(start);
  if(round!=null)gate.call('subtitle',{id:line.id,lang,round,guest,duration:clip.duration+.18}).catch(()=>{});
 }


 chime(k){if(!this.c.sfx)return;try{const a=this.ctx||(this.ctx=new AudioContext());if(a.state==='suspended')a.resume();const special=['gold','fireworks','star','confetti'].includes(k);const notes=k==='foil'?[1397,2093]:k==='postcards'?[659,988,784,1175]:k==='scan'?[1245]:k==='balloons'?[622,832,1046]:k==='motorcade'?[196,247,294]:k==='jet'?[392,523,784]:k==='pa'?[523.25,659.25,783.99]:special?[660,880,1108]:['takeoff','last','SIN','NAS','DXB'].includes(k)?[523,659]:['paper','balloons','motorcade','jet'].includes(k)?[740,988]:[];
 notes.forEach((hz,i)=>{const o=a.createOscillator(),v=a.createGain(),t=a.currentTime+i*.115;o.type='sine';o.frequency.value=hz;v.gain.setValueAtTime(.0001,t);v.gain.exponentialRampToValueAtTime(.075*this.c.sfx/100+.0001,t+.015);v.gain.exponentialRampToValueAtTime(.0001,t+.48);o.connect(v).connect(a.destination);o.start(t);o.stop(t+.5);});}catch{}}
 isPA(line){return !!line&&(line.arrival||['welcome','depart','last','cruise','takeoff','advisory'].includes(line.key));}
 cue(event){const k=event.key,pa=this.isPA(this.lines.find(l=>l.id===event.id));this.chime(pa?'pa':k);if(!this.c.voice)return;const matches=this.lines.filter(l=>l.key===k);if(!matches.length)return;const line=matches.find(v=>v.id===event.id)||matches[0];
 const urgent=line.arrival||['last','takeoff','SIN','NAS','DXB','CDG','HND','VDO'].includes(k);if(urgent||pa&&k!=='cruise'||this.c.readNames&&this.voiceRound!==event.round)this.stop();
 this.voiceRound=event.round;
 const guest=this.c.readNames?event.guest:null,entry={line,lang:this.c.lang,round:event.round,route:event.route,pa,guest};
 if(guest){
   // An upgrade supersedes an unspoken ticket announcement for the same passenger.
   if(['gold','motorcade','jet','fireworks'].includes(k)){
     this.queue=this.queue.filter(item=>item.guest?.id!==guest.id||!['return','economy','business'].includes(item.line.key));
   }
   // The two desks and queued gift effects may speak in the same tick.
   if(this.queue.length>=8){const routine=this.queue.findIndex(item=>['economy','return','follow'].includes(item.line.key));this.queue.splice(routine<0?0:routine,1);}
   this.queue.push(entry);
 }else{
   if(!pa&&this.queue.some(item=>item.pa))return;
   this.queue=[entry];
 }
 this.drain();}
 async play(line,lang,text){this.stop();this.queue.push({line,lang,text,pa:this.isPA(line)});await this.drain();}
 flightCodeSpeech(text,lang,route){
  if(!route)return text;
  const letters=lang==='vi'?'ây bê xê đê e ép giê hát i giây ca e-lờ em en ô pê kiu a-rờ ét tê u vê đắp-liu ích i-grếch dét'.split(' '):'ay bee see dee ee eff gee aitch eye jay kay el em en oh pee cue ar ess tee you vee double-you ex why zee'.split(' ');
  const digits=(lang==='vi'?'không một hai ba bốn năm sáu bảy tám chín':'zero one two three four five six seven eight nine').split(' ');
  const spell=code=>Array.from(code.replace(/\s/g,'')).map(ch=>digits[ch]||letters[ch.charCodeAt(0)-65]||ch).join(' ');
  for(const code of [route.flight,route.gate])if(code&&/^[A-Z0-9 ]+$/.test(code))text=text.replace(code,()=>spell(code));
  return text;
 }
 async drain(){if(this.busy||!this.queue.length)return;this.busy=true;const token=this.token,{line,lang,text,round,route,pa,guest}=this.queue.shift(),c=this.c,phrase=text??GateSpaces.phrase(line,lang,c.edits,route,guest?.name);
 const done=()=>{if(this.token!==token)return;this.busy=false;this.playing=null;this.bed.volume=this.c.music/100*.62;this.drain();};
 const voice=lang==='en'?c.englishVoice:c.speaker;
 let speaker=voice;
 if(pa&&c.rotatePA){
   const pool=lang==='en'?[0,301,602,903]:[0,2,4,1,3];
   const turn=this.roundRobin[lang]||0;this.roundRobin[lang]=turn+1;
   speaker=pool[(turn+Math.max(0,pool.indexOf(voice)))%pool.length];
 }
 try{let src;if(line.liveSpeech||pa&&c.rotatePA||(lang==='vi'&&(phrase!==line.vi||c.speaker!==0))||(lang==='en'&&(phrase!==line.en||c.englishVoice>=0))){
 const words=pa?this.flightCodeSpeech(phrase,lang,route):phrase;
 const key=lang+':'+speaker+':'+words;src=this.cache.get(key);if(!src){const r=await gate.call('speak',{text:words,lang,speaker:speaker<0?301:speaker});if(token!==this.token)return;if(!r.ok)throw Error(r.message);src=r.audio;if(this.cache.size>45)this.cache.clear();this.cache.set(key,src);}}
 else if(line.realm)src='sound/realms/'+line.id+'-'+lang+'.mp3';
 else if(line.arrival)src='sound/arrival/'+line.key.toLowerCase()+'-'+lang+'.mp3';
 else src='sound/'+line.id+(lang==='vi'?'-vi.wav':line.start==null?'-en.wav':'.mp3');
 if(token!==this.token)return;if(pa){await this.playPA(src,token,round,line,lang,guest,done);return;}const a=this.playing=new Audio(src);a.volume=c.volume/100;if(round!=null)a.onplaying=()=>token===this.token&&gate.call('subtitle',{id:line.id,lang,round,guest,duration:a.duration}).catch(()=>{});a.onended=done;a.onerror=()=>{this.report('Không đọc được tệp âm thanh '+line.id);done();};this.bed.volume=c.music/100*.17;await a.play();
 }catch(e){if(token===this.token){this.report(e.message);done();}}}
}
