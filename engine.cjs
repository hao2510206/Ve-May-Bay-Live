const GateSpaces=require('./spaces.js');
const routes=require('./routes.json');
const {DestinationPoll}=require('./destination-poll.cjs');
const provinceRoutes=new Map(routes.filter(r=>r.group==='Việt Nam · 34 tỉnh thành').map(r=>[r.cityVi,r]));
const routeByCode=new Map(routes.map(r=>[r.code,r]));
const rotation={rotate:routes,'rotate-duo':routes.filter(r=>r.scope==='city'&&['TPE','JFK','HKG','CUN'].includes(r.code)),'rotate-stars':routes.filter(r=>r.scope==='stars'),'rotate-immortals':routes.filter(r=>r.scope==='immortals'),'rotate-vn':routes.filter(r=>r.scope==='vn'&&r.group.startsWith('Việt Nam')),'rotate-world':routes.filter(r=>r.scope==='world')};
function chooseRoute(value,round){
 const fixed=routeByCode.get(value);
 if(fixed)return fixed;
 const pool=rotation[value]||routes;
 return pool[round%pool.length];
}
const effects={
 postcards:['Mưa bưu thiếp','Postcard shower'],
 economy:['Phổ thông','Economy'],business:['Thương gia','Business boarding'],
 balloons:['Bóng bay','Balloons'],gold:['Vé vàng','Golden pass'],motorcade:['Đoàn xe VIP','VIP motorcade'],
 jet:['Chuyên cơ','Private jet'],fireworks:['Pháo hoa','Fireworks'],paper:['Máy bay giấy','Paper planes'],
 star:['Vệt sao','Star trail'],confetti:['Pháo giấy','Confetti burst'],club:['CLB hàng không','Flight club'],follow:['Theo dõi','Follow']
};
const defaultRules=require('./default-rules.json');
const defaults={rulesRevision:1,version:1,space:'auto',destination:'rotate',lang:'en',w:1090,h:1938,capacity:50,boarding:120,firstMin:10,auto:true,board:true,voteLimit:0,destinationVoting:true,rotatePA:true,stampShake:true,readNames:false,voice:true,music:22,volume:85,sfx:65,speaker:0,englishVoice:-1,
 rules:defaultRules,edits:{vi:{},en:{}}};
const clean=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/gi,'d').toLowerCase();
const clamp=(x,min,max,d)=>Number.isFinite(Number(x))?Math.min(max,Math.max(min,Math.round(Number(x)))):d;
function settings(raw={}){
 const c={...defaults}; for(const [k,lo,hi] of [['w',240,5000],['h',240,5000],['capacity',1,50],['boarding',10,1800],['firstMin',1,1000000],['voteLimit',0,9999],['music',0,100],['volume',0,100],['sfx',0,100],['speaker',0,4],['englishVoice',-1,903]]) c[k]=clamp(raw[k],lo,hi,c[k]);
 for(const k of ['auto','board','destinationVoting','voice','readNames','rotatePA','stampShake'])if(typeof raw[k]==='boolean')c[k]=raw[k];
 c.space=GateSpaces.valid(raw.space)?raw.space:'auto';
 c.destination=(routeByCode.has(raw.destination)||Object.hasOwn(rotation,raw.destination))?raw.destination:'rotate';
 c.lang=raw.lang==='vi'?'vi':'en'; c.rules=structuredClone(defaults.rules);
 if(Array.isArray(raw.rules))c.rules=raw.rules.slice(0,160).filter(r=>r&&Object.hasOwn(effects,r.action)&&['member','chat','any','coins','roses','gift','like','roomLikes','share','follow'].includes(r.type)).map(r=>({type:r.type,action:r.action,enabled:r.enabled!==false,value:r.type==='chat'?String(r.value||'').slice(0,160):clamp(r.value,1,9999999,1),labelVi:String(r.labelVi||'').slice(0,48),labelEn:String(r.labelEn||'').slice(0,48)}));
 if(Array.isArray(raw.rules)&&!raw.rulesRevision&&c.rules.length<160&&!c.rules.some(r=>r.action==='postcards'&&['like','roomLikes'].includes(r.type))){
   c.rules.push({...defaultRules.find(r=>r.type==='roomLikes')});
 }
 c.edits={vi:{},en:{}};for(const l of ['vi','en']) for(const [k,v] of Object.entries(raw.edits?.[l]||{}))if(/^(?:cue\d{2}|r-[a-z]+-\d{1,2}|land-[a-z0-9]{2,8})$/.test(k)&&typeof v==='string')c.edits[l][k]=v.trim().slice(0,240);
 return c;
}
const boarding=p=>['boarding','last','final'].includes(p);
const checkoutActions=new Set(['economy','business','balloons','gold','motorcade','jet','fireworks']);
const phases=['boarding','last','final','closed','cabin','premium','arrived'];
const lengths={last:15,final:10,closed:13,cabin:10,premium:10,arrived:14};
class Flight{
 constructor(c,push=()=>{},history={}){this.c=c;this.push=push;this.history=new Map(Object.entries(history));this.chats=new Map();this.remainingViews=new Map();this.poll=new DestinationPoll();this.nextVotedRoute=null;this.round=0;this.wait=[];this.seats=[];this.phase='idle';this.route=chooseRoute(c.destination,0);this.logs=[];this.deck=[];this.shown=null;this.elapsed=0;this.now=0;this.nextBoard=0;this.flightMotion=null;this.quietFlights=0;this.fxId=0;this.test=false;this.likes=new Map();this.roomLikes=0;this.roomPostcards=null;this.pending=[];this.ledger=new Map();this.heldShows=[];this.rewards=[];this.vip=null;this.returning=[];this.tow=null;this.ticket=null;this.card=null;this.lastEvent='';}
 log(s){this.logs.unshift(s);if(this.logs.length>40)this.logs.pop();}
 showChat(e){
   const text=String(e.text||'').replace(/[\u0000-\u001f\u007f\s]+/gu,' ').trim().slice(0,350);
   if(!text)return;
   const at=e.chatAt??this.now,until=at+Math.min(28,Math.max(5,2.8+Array.from(text).length*.068));
   if(until<=this.now)return;
   this.chats.delete(e.id);
   this.chats.set(e.id,{id:e.id,text,at,until});
 }
 duo(){return !!GateSpaces.get(this.c.space,this.route.code).duo;}
 pickView(route){
   if(!route.views?.length)return route;
   const options=[{theme:route.theme,label:route.detailVi||route.cityVi},...route.views];
   let bag=this.remainingViews.get(route.code);
   if(!bag?.remaining.length){
     const remaining=options.slice();
     for(let i=remaining.length-1;i>0;i--){
       const j=Math.floor(Math.random()*(i+1));
       [remaining[i],remaining[j]]=[remaining[j],remaining[i]];
     }
     if(remaining[0].theme===bag?.last)[remaining[0],remaining[1]]=[remaining[1],remaining[0]];
     bag={remaining,last:null};
     this.remainingViews.set(route.code,bag);
   }
   const view=bag.remaining.shift();bag.last=view.theme;
   const {views,...flightRoute}=route;
   return {...flightRoute,theme:view.theme,viewLabel:view.label,viewLabelEn:view.labelEn||route.detailEn||route.city,alternateView:view.theme!==route.theme};
 }
 applySettings(config){
   const changed=config.destination!==this.c.destination;
   if(!config.destinationVoting){
     this.poll.reset();
     if(this.nextVotedRoute&&this.phase==='idle')this.route=chooseRoute(config.destination,0);
     this.nextVotedRoute=null;
   }
   if(changed&&this.phase==='idle')this.nextVotedRoute=null;
   this.c=config;
   if(changed&&this.phase!=='arrived'){
     const route=chooseRoute(config.destination,this.phase==='idle'?0:Math.max(0,this.round-1));
     this.route=this.phase==='idle'?route:this.pickView(route);
   }
 }
 start(){if(this.phase!=='idle')return;this.round=0;this.begin();}
 begin(){const voted=this.nextVotedRoute;
 this.nextVotedRoute=null;this.poll.reset();this.partnerCard=null;this.flightMotion=null;const retained=new Set(this.wait.map(p=>p.id));for(const id of this.chats.keys())if(!retained.has(id))this.chats.delete(id);this.rewards=this.rewards.filter(r=>retained.has(r.id));this.route=this.pickView(voted||chooseRoute(this.c.destination,this.round));this.round++;this.phase='boarding';this.elapsed=0;this.nextBoard=this.now+.6;this.seats=[];this.shown=null;this.deck=this.heldShows.splice(0);this.tow=null;this.ledger.clear();for(const p of this.wait){p.coins=0;p.roses=0;}this.card=null;this.ticket=null;this.likes.clear();this.roomLikes=0;this.roomPostcards=null;this.push('cue','welcome');const pending=this.pending.splice(0);for(const e of pending)this.receive(e,true);this.log('Mở cửa '+this.route.gate+' · '+this.route.flight);}
 stop(nextRoute=null){this.nextVotedRoute=nextRoute;this.poll.reset();this.partnerCard=null;this.flightMotion=null;this.chats.clear();this.ledger.clear();this.heldShows=[];this.rewards=[];this.vip=null;this.returning=[];this.tow=null;this.wait=[];this.pending=[];this.seats=[];this.deck=[];this.shown=null;this.phase='idle';this.route=nextRoute||chooseRoute(this.c.destination,0);this.elapsed=0;this.card=null;this.ticket=null;this.likes.clear();this.roomLikes=0;this.roomPostcards=null;this.push('reset');}
 advance(){if(this.phase==='idle')return;let next=phases[phases.indexOf(this.phase)+1];
 if(this.vip&&boarding(this.phase)){if(!this.card?.struck)return;next='closed';}
 if(this.vip&&!next){
   this.wait=this.returning.map(p=>this.passenger(p));this.returning=[];this.vip=null;
   this.push('reset');this.begin();return;
 }
 if(!next){if(this.c.auto)this.begin();else this.stop(this.nextVotedRoute);return;}
 this.phase=next;this.elapsed=0;
 if(next==='last')this.push('cue','last');
 if(next==='closed'){
   this.poll.closed=true;
   const winner=this.poll.top[0];
   if(this.c.destinationVoting&&winner){
     this.nextVotedRoute=provinceRoutes.get(winner.city);
     this.log('Bình chọn chuyến sau · '+winner.city+' · '+winner.votes+' phiếu');
   }
   if(this.vip)this.push('cue',this.vip.kind,this.find(this.vip.id));else this.push('cue','depart');this.ticket=null;this.card=null;this.partnerCard=null;this.heldShows.push(...this.deck);this.deck=[];this.shown=null;}
 if(next==='cabin'){
   // Draw once in the game engine so both windows see the same event.
   const incident=this.quietFlights===0&&Math.random()<.18?{at:2.6+Math.random()*1.8,variant:Math.floor(Math.random()*2)}:null;
   this.quietFlights=incident?3:Math.max(0,this.quietFlights-1);
   this.flightMotion={start:this.now,seed:Math.floor(Math.random()*65536),incident};this.push('cue','takeoff');
 }
 if(next==='arrived'){this.push('cue',this.route.code,this.vip&&this.find(this.vip.id));for(const p of this.seats){const h=this.history.get(p.id)||{stamps:[],flights:0};if(!h.stamps.includes(this.route.code))h.stamps.push(this.route.code);h.flights++;this.history.set(p.id,h);}this.push('saveHistory');}
 this.log(this.route.flight+' · '+({last:'Gọi khách lần cuối',final:'Sắp đóng cửa',closed:'Đã đóng cửa',cabin:'Cất cánh',premium:'Khoang cao cấp',arrived:'Đã hạ cánh'}[next]));}
 tick(dt){if(this.phase==='idle')return;this.now+=dt;this.elapsed+=dt;
 const shower=this.roomPostcards;
 if(shower&&this.now-shower.start>=shower.duration){
   if(shower.remaining>0){shower.remaining--;shower.start=this.now;shower.serial=++this.fxId;this.push('cue','postcards');}
   else this.roomPostcards=null;
 }
 for(const [id,msg] of this.chats)if(msg.until<=this.now)this.chats.delete(id);
 if(boarding(this.phase)){
   const card=this.card,age=card?this.now-card.at:0;
   for(const c of [card,this.partnerCard]){
     if(c&&!c.struck&&this.now-c.at>=(c===this.partnerCard?1.9:1.65)){c.struck=true;c.stampedAt=this.now;this.push('stamp',{gold:!!c.gold,partner:c===this.partnerCard});}
   }
   if(this.vip){if(age>=3.75)this.advance();return;}
   for(const c of [card,this.partnerCard]){
     if(c?.convoy&&!c.convoyStarted&&this.now-c.at>=3.75&&!(this.shown?.action==='motorcade'&&this.now-this.shown.start<5.8)){
       c.convoyStarted=true;this.showEffect('motorcade',c.p,5.8);this.nextBoard=Math.max(this.nextBoard,this.now+5.8);
     }
   }
   if(this.now>=this.nextBoard){
     const i=this.rewards.findIndex(r=>this.seats.length<this.c.capacity||this.seats.some(p=>p.id===r.id));
     if(i>=0){const reward=this.rewards.splice(i,1)[0],p=this.find(reward.id);if(p)this.checkIn(p,reward);}
     else if(this.wait.length&&this.seats.length<this.c.capacity){
       this.board();
     }
     if(this.card?.at===this.now&&this.duo()&&!this.vip)this.board(false,true);
   }
 }
 if(this.phase==='boarding'&&!this.vip&&[47,98].some(at=>this.elapsed>=at&&this.elapsed-dt<at))this.push('cue','advisory');
 if(this.phase==='cabin'&&this.elapsed>=3&&!this.cruised){this.cruised=true;this.push('cue','cruise');}
 if(this.phase!=='cabin')this.cruised=false;
 if(this.shown&&this.now-this.shown.start>=this.shown.duration)this.shown=null;
 const rewardBusy=(this.card?.reward||this.partnerCard?.reward)&&this.now<this.nextBoard;
 if(!this.shown&&!rewardBusy&&this.deck.length&&boarding(this.phase)){
   const fx=this.deck.shift();this.showEffect(fx.action,fx,4);
 }
 if(boarding(this.phase)&&(rewardBusy||this.rewards.some(r=>this.seats.length<this.c.capacity||this.seats.some(p=>p.id===r.id))))return;
 if(this.vip){
   const duration={closed:this.vip.kind==='fireworks'?17:12,cabin:8,premium:8,arrived:6};
   if(this.elapsed>=duration[this.phase])this.advance();
   return;
 }
 const full=boarding(this.phase)&&this.seats.length>=this.c.capacity;
 if(full&&this.phase!=='final'){this.phase='last';this.advance();this.push('cue','last');return;}
 const duration=this.phase==='boarding'?this.c.boarding:full&&this.phase==='final'?3.4:(this.duo()?({closed:6.8,cabin:5.7,premium:3.1,arrived:5.8}[this.phase]??lengths[this.phase]):lengths[this.phase]);
 if(this.elapsed>=duration)this.advance();
 }
 find(id){return this.wait.find(p=>p.id===id)||this.seats.find(p=>p.id===id);}
 passenger(e){return {id:e.id,name:e.name,avatar:e.avatar||'',paid:false,coins:0,roses:0,seat:'',joined:this.now,stamps:this.history.get(e.id)?.stamps?.length||0,flights:this.history.get(e.id)?.flights||0};}
 ensure(e){let p=this.find(e.id);if(!p){p=this.passenger(e);this.wait.push(p);this.ticket={p,at:this.now};}return p;}
 board(seed=false,partner=false){if(!this.wait.length||this.seats.length>=this.c.capacity)return;this.wait.sort((a,b)=>Number(b.paid)-Number(a.paid)||Number(b.stamps>0)-Number(a.stamps>0)||a.joined-b.joined);
 const index=partner?this.wait.findIndex(q=>q.paid!==this.card.business&&!this.rewards.some(r=>r.id===q.id)):0;
 if(index<0)return;
 const p=this.wait[index],queued=this.rewards.findIndex(r=>r.id===p.id);
 if(!seed&&queued>=0){this.checkIn(p,this.rewards.splice(queued,1)[0]);return;}
 this.wait.splice(index,1);p.ticketPaid=p.paid;const i=this.seats.length; p.seat=(Math.floor(i/6)+1)+'ABCDEF'[i%6];p.at=this.now-(seed?10:0);this.seats.push(p);if(seed)return;const issued={p,business:p.paid,at:this.now,gold:!!p.gold};
 const call=p.paid?'business':p.flights?'return':'economy';
 if(partner){this.partnerCard=issued;if(this.c.readNames)this.push('cue',call,p);return;}
 this.partnerCard=null;this.card=issued;this.ticket={p,at:this.now};this.nextBoard=this.now+3.12;
 if(this.c.readNames||(!this.shown&&!this.deck.length))this.push('cue',call,p);}
 showEffect(action,p,duration){
   this.shown={action,id:p.id,name:p.name,avatar:p.avatar,start:this.now,serial:++this.fxId,duration};
   this.push('cue',action,p);
 }
 checkIn(p,reward){
   this.partnerCard=null;const returning=!!p.seat;
   if(!returning){
     this.wait=this.wait.filter(q=>q.id!==p.id);
     const n=this.seats.length;p.seat=(Math.floor(n/6)+1)+'ABCDEF'[n%6];p.at=this.now;this.seats.push(p);
   }
   p.gold=!!(p.gold||reward.gold);
   const previousClass=p.ticketPaid??p.paid;
   const previousIndex=returning?this.seats.slice(0,this.seats.indexOf(p)).filter(q=>(q.ticketPaid??q.paid)===previousClass).length:0;
   p.ticketPaid=p.paid;
   this.card={p,business:p.paid,previousClass,previousIndex,at:this.now,upgrade:returning,reward:true,gold:p.gold,balloons:reward.balloons,convoy:reward.convoy};
   this.ticket={p,at:this.now};this.nextBoard=this.now+(reward.convoy?9.55:p.gold?3.75:3.12);
   this.showEffect(p.gold?'gold':reward.balloons?'balloons':p.paid?'business':'economy',p,p.gold?3.75:3.12);
 }
 reward(p,actions){
   const plan={id:p.id,gold:actions.includes('gold')||!!p.gold,balloons:actions.includes('balloons'),convoy:actions.includes('motorcade')};
   const kind=actions.includes('fireworks')?'fireworks':actions.includes('jet')?'jet':'';
   if(kind){
     this.returning=[...this.seats,...this.wait].filter(q=>q.id!==p.id);
     this.vip={kind,id:p.id};this.wait=[];this.seats=[];this.rewards=[];this.deck=[];this.heldShows=[];
     this.push('reset');this.phase='boarding';this.elapsed=0;this.shown=null;this.card=null;p.seat='';p.paid=true;
     this.checkIn(p,{...plan,convoy:false});return;
   }
   const card=[this.card,this.partnerCard].find(c=>c?.p.id===p.id);
   if(card?.p.id===p.id&&(!this.duo()||card.business===p.paid)&&!card.struck&&this.now-card.at<(card===this.partnerCard?1.9:1.65)){
     // Promote the ticket already in the printer when the gift arrives before the impression.
     Object.assign(card,{reward:true,gold:!!(card.gold||plan.gold),balloons:!!(card.balloons||plan.balloons),convoy:!!(card.convoy||plan.convoy)});
     p.gold=card.gold;this.nextBoard=Math.max(this.nextBoard,card.at+(card.convoy?9.55:card.gold?3.75:3.12));
     if(this.shown?.id!==p.id||this.shown?.action!==(card.gold?'gold':card.balloons?'balloons':'business')){
       this.showEffect(card.gold?'gold':card.balloons?'balloons':'business',p,this.nextBoard-this.now);
     }
     return;
   }
   const queued=this.rewards.find(r=>r.id===p.id);
   if(queued){queued.gold||=plan.gold;queued.balloons||=plan.balloons;queued.convoy||=plan.convoy;}
   else this.rewards.push(plan);
 }
 action(action,p){
   if(['business','gold','motorcade','jet','fireworks'].includes(action)){
     if(!this.find(p.id))this.wait.push(p);
     if(action==='business')p.paid=true;
     this.reward(p,[action]);return;
   }
   if(action!=='economy'&&this.deck.length<150)this.deck.push({action,name:p.name,id:p.id,avatar:p.avatar});
 }
 receive(e,replayed=false){if(this.phase==='idle')return this.log('Chưa mở chuyến · '+e.name);
 const roomActions=replayed?(e.roomActions||[]):[];
 if(e.type==='like'&&!replayed){
   const before=this.roomLikes;this.roomLikes+=clamp(e.count,1,999999,1);
   let showers=0;
   for(const r of this.c.rules){
     if(!r.enabled||r.type!=='roomLikes')continue;
     const crossings=Math.floor(this.roomLikes/r.value)-Math.floor(before/r.value);
     if(!crossings)continue;
     if(r.action==='postcards')showers=Math.max(showers,crossings);
     else if(!roomActions.includes(r.action))roomActions.push(r.action);
   }
   if(showers){
     if(this.roomPostcards)this.roomPostcards.remaining+=showers;
     else{
       this.roomPostcards={start:this.now,duration:4,serial:++this.fxId,remaining:showers-1,community:true};
       this.push('cue','postcards');
     }
     this.log('Cả phòng · '+this.roomLikes+' tim · Mưa bưu thiếp');
   }
   e={...e,roomActions};
 }
 const voted=!replayed&&this.c.destinationVoting&&boarding(this.phase)&&e.type==='chat'&&this.poll.vote(e.text,e.id,this.c.voteLimit);
 const known=this.find(e.id)||this.ledger.get(e.id);if(known){if(e.avatar)known.avatar=e.avatar;if(e.name)known.name=e.name;}
 if(this.vip||!boarding(this.phase)){
   const unit=Number(e.coins)||0;
   const coins=(this.find(e.id)?.coins||0)+unit*clamp(e.count,1,999999,1);
   if(this.vip?.id===e.id&&this.vip.kind==='jet'&&boarding(this.phase)&&e.type==='gift'&&
      this.c.rules.some(r=>r.enabled&&r.action==='fireworks'&&(r.type==='coins'&&coins>=r.value||r.type==='gift'&&r.value===Number(e.giftId)||r.type==='any'))){
     this.card.p.coins=coins;if(Number(e.giftId)===5655)this.card.p.roses+=clamp(e.count,1,999999,1);
     this.vip.kind='fireworks';this.log(e.name+' · Nâng chuyến riêng lên tiệc pháo hoa');return;
   }
   const immediate=!this.vip&&e.type==='gift'&&this.c.rules.some(r=>r.enabled&&['jet','fireworks'].includes(r.action)&&
      (r.type==='coins'&&coins>=r.value||r.type==='gift'&&r.value===Number(e.giftId)||r.type==='any'));
   if(!immediate){
     if(e.type==='chat'){
       if(this.find(e.id))this.showChat(e);
       e={...e,chatAt:this.now};
     }
     if(e.type==='gift'||this.pending.length<2000)this.pending.push(e);
     return this.log('Giữ cho chuyến sau · '+e.name);
   }
 }
 const current=this.find(e.id),count=clamp(e.count,1,999999,1),unit=e.coins==null?null:Number(e.coins);
 let p=current||this.ledger.get(e.id)||this.passenger(e);const oldCoins=p.coins,oldRoses=p.roses,oldLikes=this.likes.get(e.id)||0;
 const gift=e.type==='gift';if(gift){this.ledger.set(p.id,p);this.tow={name:p.name,at:this.now};p.coins+=Number.isFinite(unit)&&unit>=0?unit*count:0;if(Number(e.giftId)===5655)p.roses+=count;}
 if(e.type==='like')this.likes.set(e.id,oldLikes+count);
 const actions=roomActions.slice();
 for(const r of this.c.rules){if(!r.enabled)continue;let hit=false;
 switch(r.type){
 case 'chat':{const words=clean(e.text).split(/[^a-z0-9]+/).filter(Boolean),joined=words.join('');hit=e.type==='chat'&&r.value.split('|').some(s=>{const t=clean(s).replace(/\s/g,'');return t&&(t.length<=3?words.includes(t):joined.includes(t));});break;}
 case 'gift':hit=gift&&Number(e.giftId)===r.value;break;
 case 'any':hit=gift;break;
 case 'coins':hit=gift&&p.coins>=r.value&&(checkoutActions.has(r.action)||oldCoins<r.value);break;
 case 'roses':hit=gift&&oldRoses<r.value&&p.roses>=r.value;break;
 case 'like':hit=e.type==='like'&&Math.floor((oldLikes+count)/r.value)>Math.floor(oldLikes/r.value);break;
 default:hit=e.type===r.type;}
 if(hit&&!actions.includes(r.action))actions.push(r.action);}
 const checkout=gift&&actions.some(k=>checkoutActions.has(k));
 if((checkout||actions.some(k=>k==='economy'||k==='business'))&&!current){this.wait.push(p);this.ticket={p,at:this.now};}
 const speaking=e.type==='chat'&&(current||this.wait.includes(p));
 if(speaking)this.showChat(e);
 if(!actions.length){if(voted){this.log(e.name+' · Bình chọn '+voted);return;}this.log(e.name+' · '+(speaking?'Bình luận':gift?'Ghi nhận quà':'Chưa khớp luật'));return;}
 if(checkout){
   if(actions.includes('business'))p.paid=true;
   this.reward(p,actions);
 }
 for(const key of actions){
   if(checkout&&checkoutActions.has(key))continue;
   if(!this.vip)this.action(key,p);
 }
 this.lastEvent=e.name+' · '+actions.map(k=>effects[k][0]).join(', ');this.log(this.lastEvent);}
 snapshot(){const top=this.seats.slice().sort((a,b)=>b.coins-a.coins||b.roses-a.roses||a.at-b.at);
 const next=this.nextVotedRoute||chooseRoute(this.c.destination,this.phase==='idle'?0:this.round);
 return {roomPostcards:this.roomPostcards,voteLeaders:this.c.destinationVoting?this.poll.top.map(({city,votes})=>({cityVi:city,city:provinceRoutes.get(city).city,votes})):[],partnerCard:this.partnerCard||null,flightMotion:this.flightMotion,vip:this.vip,chats:[...this.chats.values()],phase:this.phase,elapsed:this.elapsed,now:this.now,route:this.route,round:this.round,nextCity:next.city,nextCityVi:next.cityVi,wait:[...this.wait.filter(p=>p.paid).slice(0,8),...this.wait.filter(p=>!p.paid).slice(0,8)],waiting:this.wait.length,seats:this.seats,top:top.slice(0,3),first:top[0]?.paid&&top[0].coins>=this.c.firstMin?top[0].id:'',tow:this.tow,ticket:this.ticket,card:this.card,shown:this.shown,deck:[...(this.card?.convoy&&!this.card.convoyStarted?[{name:this.card.p.name,action:'motorcade'}]:[]),...this.rewards.slice(0,3).map(r=>({name:this.find(r.id)?.name||'',action:r.gold?'gold':'business'})),...this.deck.slice(0,3)].slice(0,3),reserved:this.pending.length,logs:this.logs.slice(0,16),test:this.test};}
}
module.exports={Flight,settings,defaults,effects,routes};

