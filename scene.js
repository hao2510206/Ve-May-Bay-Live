'use strict';
const realmTerms={
 "PASSENGER": [
  "EXPLORER",
  "PHI HÀNH VIÊN",
  "CULTIVATOR",
  "ĐẠO HỮU"
 ],
 "PASSENGERS": [
  "MISSION CREW",
  "PHI HÀNH ĐOÀN",
  "FELLOW CULTIVATORS",
  "CHƯ VỊ ĐẠO HỮU"
 ],
 "TOP PASSENGERS": [
  "DISTINGUISHED CREW",
  "PHI HÀNH VIÊN NỔI BẬT",
  "HONORED CULTIVATORS",
  "CHƯ VỊ CAO NHÂN"
 ],
 "BOARDING PASS": [
  "CABIN PASS",
  "THẺ KHOANG",
  "TRAVEL TALISMAN",
  "THÔNG HÀNH PHÙ"
 ],
 "YOUR TICKET": [
  "YOUR CABIN PASS",
  "THẺ KHOANG CỦA BẠN",
  "YOUR TALISMAN",
  "LỆNH PHÙ CỦA NGÀI"
 ],
 "GOLDEN BOARDING PASS": [
  "GOLD INSIGNIA",
  "PHÙ HIỆU VÀNG",
  "GOLD TALISMAN",
  "KIM PHÙ"
 ],
 "ECONOMY": [
  "CREW",
  "ĐỘI VIÊN",
  "DISCIPLE",
  "MÔN SINH"
 ],
 "BUSINESS": [
  "COMMAND",
  "CHỈ HUY",
  "HONORED GUEST",
  "THƯỢNG KHÁCH"
 ],
 "PREMIUM": [
  "COMMAND CREW",
  "BAN CHỈ HUY",
  "HONORED GUESTS",
  "CHƯ VỊ THƯỢNG KHÁCH"
 ],
 "FIRST CLASS": [
  "FLAGSHIP",
  "SOÁI HẠM",
  "GRANDMASTER",
  "ĐẠI LÃO"
 ],
 "FREE ECONOMY": [
  "FREE CREW PASS",
  "THẺ ĐỘI VIÊN",
  "FREE TALISMAN",
  "NHẬN LỆNH PHÙ"
 ],
 "1 GIFT → BUSINESS": [
  "1 GIFT → COMMAND",
  "1 QUÀ → CHỈ HUY",
  "1 GIFT → HONORED GUEST",
  "1 QUÀ → THƯỢNG KHÁCH"
 ],
 "DEPARTURES": [
  "LAUNCH CONTROL",
  "TRẠM ĐIỀU PHỐI",
  "REALM CROSSING",
  "SƠN MÔN"
 ],
 "FLIGHT": [
  "MISSION",
  "SỨ MỆNH",
  "JOURNEY",
  "HÀNH TRÌNH"
 ],
 "GATE": [
  "DOCK",
  "BẾN",
  "GATE",
  "MÔN"
 ],
 "GATE READY": [
  "DOCK READY",
  "BẾN SẴN SÀNG",
  "GATE OPEN",
  "KHAI MÔN"
 ],
 "NOW BOARDING": [
  "ASSEMBLING CREW",
  "TẬP HỢP ĐỘI",
  "GATHERING DISCIPLES",
  "ĐÓN ĐẠO HỮU"
 ],
 "PRIVATE CABIN": [
  "COMMAND DECK",
  "KHOANG CHỈ HUY",
  "INNER SANCTUM",
  "NỘI ĐIỆN"
 ],
 "PRIVATE CABIN  ·  CELEBRATION": [
  "ORBITAL GALA",
  "DẠ TIỆC QUỸ ĐẠO",
  "CELESTIAL BANQUET",
  "TIÊN YẾN"
 ],
 "CELEBRATION FLIGHT": [
  "ORBITAL CELEBRATION",
  "LỄ HỘI TINH VÂN",
  "CELESTIAL PROCESSION",
  "TIÊN DU MỪNG HỘI"
 ],
 "A R R I V E D": [
  "DOCKED",
  "ĐÃ CẬP BẾN",
  "REALM REACHED",
  "ĐÃ NHẬP CẢNH"
 ],
 "Your jet is arriving": [
  "Your transport is approaching",
  "Phương tiện riêng đang đến",
  "Your passage is ready",
  "Linh lộ của ngài đã mở"
 ],
 "Boarding the private jet": [
  "Commander, prepare to embark",
  "Mời chỉ huy lên đường",
  "My lord, the way is open",
  "Mời đại nhân khởi hành"
 ],
 "Cleared for takeoff": [
  "Launch authorized",
  "Đã có lệnh xuất phát",
  "The journey begins",
  "Linh lộ khai thông"
 ],
 "PASSPORT  ·  DESTINATION STAMPS": [
  "LOGBOOK  ·  LANDING MARKS",
  "NHẬT KÝ  ·  DẤU CẬP BẾN",
  "REALM REGISTER",
  "DU KÝ  ·  ẤN CẢNH GIỚI"
 ]
};
const gameTypeface='"Be Vietnam Pro", "Segoe UI", sans-serif';
const gameTypeReady=Promise.all([400,600,700].map(weight=>document.fonts.load(weight+' 16px "Be Vietnam Pro"')))
  .catch(error=>console.error('Không tải được bộ chữ tiếng Việt',error));
class GateScene{
 constructor(canvas){
 this.typeReady=false;gameTypeReady.then(()=>{this.typeReady=true;});
 this.canvas=canvas;this.g=canvas.getContext('2d');this.images={};this.avatars=new Map();this.positions=new Map();this.clock=0;this.c={lang:'en',board:true,capacity:50,boarding:120,rules:[]};
 this.s={phase:'idle',route:{city:'Singapore',code:'SIN',flight:'SL 635',gate:'A9',theme:'singapore',color:'#60758a'},seats:[],wait:[],top:[],deck:[],now:0,elapsed:0,waiting:0};
 this.ink='#183236';this.gold='#efd092';this.cream='#fff8e8';
 this.space=GateSpaces.get('classic');this.art=null;this.spaceCache=new Map();this.wantedSpace='';
 this.motionPreference=window.matchMedia('(prefers-reduced-motion: reduce)');
 this.layers=new Map();this.bodies=new Map();this.sideIndex=new Map();this.lines=[];this.dt=1/60;
 this.chatById=new Map();this.chatAnchors=new Map();this.chatLayout=new Map();this.chatObstacles=[];
 this.nameplateText=new Map();
 this.graphemes=new Intl.Segmenter(undefined,{granularity:'grapheme'});
 this.sampleTransfers=new Map();this.sampleLastAt=null;
 this.cardOrigin={x:230,y:844,z:1.42};this.lastDraw=-1;
 this.placeKeys=new Set();
 const assets=['singapore','clerk','clerk-sleeve','clerk-forearm','stamp-hand','desk','club-interior','portraits'];
 for(const key of assets){const image=new Image();image.onload=()=>{this.layers.clear();if(key==='portraits')this.bodies.clear();};image.src='assets/'+key+'.webp';this.images[key]=image;}
 const resize=()=>{const rect=canvas.getBoundingClientRect();this.visible=rect.width>1&&rect.height>1;if(!this.visible)return;
 const d=window.devicePixelRatio||1,w=Math.round(rect.width*d),h=Math.round(rect.height*d);if(canvas.width!==w)canvas.width=w;if(canvas.height!==h)canvas.height=h;};
 new ResizeObserver(resize).observe(canvas);window.addEventListener('resize',resize);resize();
 const run=ms=>{
   requestAnimationFrame(run);
   if(!this.typeReady||!this.visible||(this.canvas.id==='preview'&&document.hidden))return;
   const t=ms/1000, limit=this.previewOnly?1/26:0;
   if(t-this.lastDraw<limit)return;
   this.dt=Math.min(.1,Math.max(.001,t-this.lastDraw));this.t=t;this.lastDraw=t;this.draw();
 };requestAnimationFrame(run);}
 update(s){
   if(this.space.duo&&this.s.phase==='arrived'&&['boarding','idle'].includes(s.phase))DuoGate.leave(this,s);
   const reset=s.vip?.id!==this.s.vip?.id||s.round!==this.s.round||s.phase==='idle'||s.now<this.s.now;
   if(reset){this.positions.clear();this.sampleTransfers.clear();this.sampleLastAt=null;this.cardOrigin={x:230,y:844,z:1.42};}
   if(s.card&&(s.card.at!==this.s.card?.at||s.card.p.id!==this.s.card?.p.id||reset)){
     const p=s.card.p,home=this.loungePlace(p);
     const previous=this.s.seats.find(q=>q.id===p.id);
     if(this.space.id!=='classic'&&s.card.upgrade&&previous)this.cardOrigin=this.samplePlace(previous);
     else this.cardOrigin=s.card.upgrade?home:{...(this.positions.get(p.id)||{x:p.paid?492:135,y:884}),z:1.42};
   }
   const left=[0,0],duo=GateSpaces.get(this.c.space,s.route.code).duo;this.sideIndex.clear();
   for(const p of s.seats){const side=Number(duo?(p.ticketPaid??p.paid):p.paid);this.sideIndex.set(p.id,left[side]++);}
   const present=new Set(s.wait.map(p=>p.id));for(const id of this.positions.keys())if(!present.has(id))this.positions.delete(id);
   this.chatById=new Map((s.chats||[]).map(m=>[m.id,m]));
   for(const id of this.chatLayout.keys())if(!this.chatById.has(id))this.chatLayout.delete(id);
   if(!this.images[s.route.theme]){
     const key=s.route.theme,im=new Image();this.images[key]=im;this.placeKeys.add(key);
     if(this.placeKeys.size>4){const first=this.placeKeys.values().next().value;this.placeKeys.delete(first);delete this.images[first];}
     im.onload=()=>{this.layers.delete('airfield:'+key);this.layers.delete('sample-wall:'+key);for(const party of [true,false])this.layers.delete('vip-apron:'+party+':'+key);};
     im.src='assets/'+key+'.webp';
   }
   this.s=s;this.clock=performance.now()/1000;
 }
 cityName(){return this.c.lang==='vi'?(this.s.route.cityVi||this.s.route.city):this.s.route.city;}
 l(en,vi){
   const family=this.space?.family,local=this.c.lang==='vi';
   if(family&&en==='PRIVATE JET')return (local?this.space.craft:this.space.craftEn).toUpperCase();
   const terms=family&&realmTerms[en];return terms?terms[(family==='stars'?0:2)+(local?1:0)]:local?vi:en;
 }
 box(x,y,w,h,r,fill,line,width=1){const g=this.g;g.beginPath();g.roundRect(x,y,w,h,Math.min(r,Math.abs(w)/2,Math.abs(h)/2));g.fillStyle=fill;g.fill();if(line){g.lineWidth=width;g.strokeStyle=line;g.stroke();}}
 txt(s,x,y,size=16,color='#fff9e8',align='left',max=550,font=gameTypeface,weight=700){
 const g=this.g;g.font=weight+' '+size+'px '+font;g.textAlign=align;g.textBaseline='middle';g.fillStyle=color;g.fillText(String(s).normalize('NFC'),x,y,max);}
 grad(x,y,w,h,a,b){const f=this.g.createLinearGradient(x,y,x,y+h);f.addColorStop(0,a);f.addColorStop(1,b);this.box(x,y,w,h,0,f);}
 line(x,y,x2,y2,c,width=1){const g=this.g;g.beginPath();g.moveTo(x,y);g.lineTo(x2,y2);g.strokeStyle=c;g.lineWidth=width;g.stroke();}
 poly(pts,fill){const g=this.g;g.beginPath();pts.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.fillStyle=fill;g.fill();}
 oval(x,y,rx,ry,color){const g=this.g;g.beginPath();g.ellipse(x,y,rx,ry,0,0,Math.PI*2);g.fillStyle=color;g.fill();}
 img(name,x,y,w,h){const im=this.images[name];if(im?.complete&&im.naturalWidth)this.g.drawImage(im,x,y,w,h);}
 hash(s){let n=0;for(const ch of String(s))n=(n*31+ch.charCodeAt(0))>>>0;return n;}
 head(p,x,y,r){const g=this.g,h=this.hash(p.id),skin=['#bf8265','#f1caab','#d5a383','#edc1a7'][h%4];
 this.oval(x,y,r+1.4,r+1.4,this.cream);g.save();g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.clip();
 let av=this.avatars.get(p.avatar);if(!av&&/^https:\/\//i.test(p.avatar||'')){if(this.avatars.size>=400)this.avatars.delete(this.avatars.keys().next().value);av=new Image();av.referrerPolicy='no-referrer';av.onload=()=>{for(const k of this.bodies.keys())if(k.endsWith(':'+p.avatar))this.bodies.delete(k);};av.src=p.avatar;this.avatars.set(p.avatar,av);}
 if(av?.complete&&av.naturalWidth){const len=Math.min(av.naturalWidth,av.naturalHeight);g.drawImage(av,(av.naturalWidth-len)/2,(av.naturalHeight-len)/2,len,len,x-r,y-r,2*r,2*r);}
 else if(this.images.portraits?.naturalWidth){
   const im=this.images.portraits,cell=im.naturalWidth/4,idx=h%16;
   g.drawImage(im,(idx%4)*cell+2,Math.floor(idx/4)*cell+2,cell-4,cell-4,x-r,y-r,2*r,2*r);
 }
 else{this.oval(x,y,r,r,['#c6d9cf','#ddbaa3','#a3bec8','#e9d7ae'][h%4]);this.oval(x,y+r*.08,r*.73,r*.95,skin);
 const hair=['#41312d','#634535','#302c2e','#8a5a3e'][h%4];this.oval(x-r*.18,y-r*.66,r*.95,r*.56,hair);
 this.oval(x-r*.27,y,r*.065,r*.082,'#3e3530');this.oval(x+r*.27,y,r*.065,r*.082,'#3e3530');g.beginPath();g.arc(x,y+r*.23,r*.23,.15,Math.PI-.15);g.lineWidth=Math.max(1,r*.085);g.strokeStyle='#925f53';g.stroke();}
 g.restore();}
 paintBody(p,x,y,sz,walk=false,tag=false){
 const g=this.g;g.save();g.translate(x,y);g.scale(sz,sz);const m=this.hash(p.id),step=walk?Math.sin(this.t*9+m):0,bob=walk?Math.abs(step)*2:Math.sin(this.t*2+m)*.5;
 if(this.space.family){
   const k=this.space,c=p.paid?k.trim:k.wood,metal=k.family==='stars';
   if(metal){
     this.box(-18,-36,36,26,7,k.ink,c,2);
     this.poly([[-14,-32],[-6,-35],[0,-28],[7,-35],[14,-32],[10,-19],[-10,-19]],c);
     this.box(-4,-26,8,4,1,k.trim);this.box(-18,-19,36,4,2,k.wood);
   }else{
     this.poly([[-13,-35],[13,-35],[19,-11],[10,-8],[1,-12],[-12,-8],[-19,-11]],c);
     this.poly([[-11,-35],[-5,-36],[10,-17],[7,-16]],k.ink);
     this.box(-15,-21,30,4,1,p.paid?'#f9d58b':k.ink);
   }
   this.head(p,0,-44,15);
   if(metal){this.line(-17,-46,-14,-37,c,3);this.line(17,-46,14,-37,c,3);}
   else{this.oval(0,-59,5,4,k.ink);this.line(-6,-60,8,-62,k.trim,1.7);}
   if(tag){this.box(-32,4,64,13,6,p.paid?this.gold:'#eee7d4');this.txt(p.name,0,11,10,this.ink,'center',59);}
   g.restore();return;
 }
 const shirt=['#e8b84c','#70aaac','#b482b6','#d48087','#8795ce','#dba881'][m%6];this.box(-18,-37,36,25,7,shirt);this.box(-19,-27,4,10,2,'#e8baa0');this.box(15,-27,4,10,2,'#e8baa0');
 if(p.paid&&m%4===1){this.box(-15,-35,30,22,4,'#ad5752');this.txt('23',0,-23,14,'#fff8dc','center');}
 if(p.paid&&m%4===2){this.poly([[-14,-36],[0,-30],[13,-36],[11,-13],[-12,-13]],'#333c49');this.poly([[-4,-34],[4,-34],[0,-25]],'#e5c893');}
 this.head(p,0,-44,15);
 if(this.space.seasonColors){
   if(m%3!==0){
     const col=this.space.seasonColors[m%2],winter=['duopine','duopolar'].includes(this.space.id);
     if(winter){
       this.oval(0,-56,14,8,col);this.box(-15,-57,30,5,2,'#f9efdc');this.oval(2,-64,3.5,3.5,'#f9efdc');
     }else if(m%2){this.oval(0,-59,14,6,col);this.box(-14,-60,28,6,2,col);this.line(-11,-57,11,-59,this.space.trim,1.5);}
     else{this.poly([[-18,-55],[0,-66],[18,-55],[0,-52]],'#e7c78a');this.line(-14,-55,14,-55,'#aa7951',1);}
   }
 }else if(p.paid){
   if(m%2)this.poly([[-19,-58],[1,-64],[21,-57],[1,-52]],'#292e40');else{this.box(-18,-58,36,4,2,'#987147');this.box(-12,-66,22,11,4,'#d0b48b');}
 }else if(m%4===2){this.box(-14,-56,29,4,2,'#557d78');this.box(-9,-62,21,10,4,'#6d9690');}
 if(tag){this.box(-32,4,64,13,6,p.paid?this.gold:'#eee7d4');this.txt(p.name,0,11,10,this.ink,'center',59);}
 g.restore();}
 badge(x,y,w,title,color=this.ink,txt='#fff8e8'){this.box(x,y,w,19,4,color);this.txt(title,x+w/2,y+10,12,txt,'center',w-6);}
 plane(x,y,z=1,tint='#a76f78'){
 const g=this.g;g.save();g.translate(x,y);g.scale(z,z);this.oval(0,22,125,5,'#4b514c24');
 this.poly([[77,0],[101,-46],[134,-46],[120,2]],tint);this.poly([[110,-41],[133,-41],[130,-32],[105,-32]],'#f3dec8');
 g.beginPath();g.moveTo(-146,7);g.quadraticCurveTo(-115,-19,-78,-17);g.lineTo(82,-17);g.quadraticCurveTo(128,-15,151,-3);g.quadraticCurveTo(102,12,45,13);g.lineTo(-122,14);g.quadraticCurveTo(-152,14,-146,7);g.fillStyle='#fffaf0';g.fill();
 this.poly([[-143,8],[141,-2],[75,8],[-132,12]],'#d8b7a5');this.poly([[-130,-1],[-117,-10],[-104,-11],[-113,-1]],'#2e444e');
 for(let i=0;i<18;i++)this.box(-81+i*8.6,-10,5,6,2,'#3b4a50');
 this.poly([[12,1],[-47,35],[-62,34],[-19,5]],'#d8d7cb');this.poly([[21,7],[65,29],[80,29],[53,5]],'#e6e2d4');g.restore();}
  staticLayer(key, paint) {
    let layer = this.layers.get(key);
    if (!layer) {
      layer = document.createElement('canvas');
      layer.width = 864;
      layer.height = 1536;
      const display = this.g;
      this.g = layer.getContext('2d');
      this.g.scale(1.5, 1.5);
      try { paint(); } finally { this.g = display; }
      if (this.layers.size >= 10) this.layers.delete(this.layers.keys().next().value);
      this.layers.set(key, layer);
    }
    this.g.drawImage(layer, 0, 0, 576, 1024);
  }

  person(p, x, y, scale, walking=false, tag=false) {
    const g = this.g;
    const id = p.id + ':' + Number(p.paid) + ':' + (p.avatar || '');
    let sprite = this.bodies.get(id);
    if (!sprite) {
      sprite = document.createElement('canvas');
      sprite.width = 108; sprite.height = 145;
      const display = this.g;
      this.g = sprite.getContext('2d');
      this.g.scale(2, 2);
      this.paintBody(p, 27, 68, 1, false, false);
      this.g = display;
      if (this.bodies.size >= 300) this.bodies.delete(this.bodies.keys().next().value);
      this.bodies.set(id, sprite);
    }
    const step = walking ? Math.sin(this.t*10.7 + this.hash(p.id)%31) : 0;
    const bob = walking ? Math.abs(step)*2.5 : Math.sin(this.t*1.9 + this.hash(p.id)%13)*.4;
    g.save();g.translate(x,y);g.scale(scale,scale);
    this.oval(0,0,17,3.2,'#303f422f');
    for(const sign of [-1,1]){
      const hip=sign*7,foot=hip+sign*step*7,lift=Math.max(0,sign*step)*3;
      g.lineCap='round';this.line(hip,-16-bob,foot,-4-lift,'#434750',6);
      this.box(foot-3.5,-5-lift,8.5,5,2,'#383b40');
    }

    g.rotate(step*.027);
    g.drawImage(sprite,-27,-68-bob,54,72.5);
    this.nameplate(p,0,-(p.paid?69:65)-bob,tag?98:74,tag?11:10,p.id===this.s.first);
    g.restore();
  }

  loadSpace(){
    const kit=GateSpaces.get(this.c.space,this.s.route.code);
    const cacheKey=kit.id+'|'+(this.c.customId||'')+'|'+(this.c.customRev||0);
    if(this.wantedSpace===cacheKey)return;
    this.wantedSpace=cacheKey;
    const commit=art=>{
      if(this.wantedSpace!==cacheKey)return;
      this.positions.clear();this.sampleTransfers.clear();this.sampleLastAt=null;
      this.bodies.clear();this.space=kit;this.ticketSkin=art.ticketSkin;this.duoArt=kit.duo?art:null;
      this.art=kit.duo||['classic','sample01'].includes(kit.id)?null:art;this.ink=kit.ink;this.gold=kit.trim;
      this.layers.clear();
    };
    if(!this.images.sampleHall){
      const image=new Image();image.src='assets/spaces/sample01/hall.webp';this.images.sampleHall=image;
    }
    if(this.spaceCache.has(cacheKey)){commit(this.spaceCache.get(cacheKey));return;}
    const overrides=this.c.customParts;
    const keys=kit.duo?GateSpaces.parts(kit).filter(key=>key==='ticketSkin'||overrides?.[key]):GateSpaces.parts(kit);
    const partsReady=Promise.all(keys.map(async key=>{
      const image=new Image();image.src=GateSpaces.partURL(kit,key,overrides);
      await image.decode();return [key,image];
    }));
    Promise.all([this.images.sampleHall.decode(),partsReady]).then(([,parts])=>{
      if(this.wantedSpace!==cacheKey)return;
      const art=Object.fromEntries(parts);
      art.customBackdrop=!!(kit.family&&overrides?.cabin);
      if(this.spaceCache.size>=3)this.spaceCache.delete(this.spaceCache.keys().next().value);
      this.spaceCache.set(cacheKey,art);commit(art);
    }).catch(error=>console.error('Không tải được bộ không gian '+kit.id,error));
  }

  realmTransport(x,y,roll,closed,zoom=1,riders=[]){
    const g=this.g,k=this.space,im=this.art.craft,kind=k.kind;
    const portal=kind==='portal',mount=['sword','cloud','crane'].includes(kind);
    const scale=Math.min(251/im.naturalWidth,(closed?139:106)/im.naturalHeight)*zoom;
    const w=im.naturalWidth*scale,h=im.naturalHeight*scale,[u,v]=k.boardingPoint;
    const motion=Math.max(0,Math.min(1.4,roll)),t=this.t;
    g.save();g.translate(x,y);
    if(portal){
      const shut=Math.max(.001,1-motion);g.scale(shut,1);
      const cx=(.5-u)*w,cy=(.48-v)*h;
      g.save();g.translate(cx,cy);g.scale(w*.30,h*.30);
      const light=g.createRadialGradient(0,0,.04,0,0,1);light.addColorStop(0,'#ffffe39c');light.addColorStop(.69,'#7df2da8c');light.addColorStop(1,'#56888406');
      this.oval(0,0,1,1,light);g.restore();
      for(let j=0;j<3;j++){
        g.beginPath();g.ellipse(cx,cy,w*(.19+j*.04),h*(.19+j*.04),0,t*.75+j*2,t*.75+j*2+3.3);g.strokeStyle=j%2?'#eddd8f':'#b5ffe4';g.lineWidth=1.25*zoom;g.stroke();
      }
    }else{
      const direction=kind==='starship'||kind==='ion'||kind==='saucer'||mount?-1:0;
      const rise=kind==='rocket'?460:kind==='saucer'?168:kind==='crane'?175:105;
      g.translate(direction*660*motion*motion,-rise*motion*(kind==='rocket'?motion:1)+Math.sin(t*1.5)*(kind==='rocket'?0:1.8));
      if(closed&&motion>.01&&['rocket','ion','starship','sword'].includes(kind)){
        const glow=g.createLinearGradient(0,0,kind==='rocket'?0:w*.75,kind==='rocket'?h:0);glow.addColorStop(0,k.trim);glow.addColorStop(1,k.trim+'00');
        if(kind==='rocket')this.poly([[-w*.13,h*(1-v)-9],[0,h*(1-v)+62+9*Math.sin(t*13)],[w*.13,h*(1-v)-9]],glow);
        else this.poly([[w*(1-u)-15,-10],[w*(1-u)+82+12*Math.sin(t*9),0],[w*(1-u)-15,8]],glow);
      }
    }
    g.drawImage(im,-w*u,-h*v,w,h);
    if(mount)riders.slice(0,3).forEach((p,i)=>this.person(p,(i-1)*17*zoom,-4*zoom,.38*zoom,false));
    g.restore();
  }
  glassCraft(roll,closed){
    if(this.space.family){const riders=closed&&this.elapsed>8.8?this.s.seats:[];return this.realmTransport(310,455,roll,closed,1,riders);}
    const im=this.art.craft,kit=this.space;
    const balloon=kit.kind==='balloon',airship=kit.kind==='blimp';
    // Scale about the door, so the stairs touch the same point even as the gate display folds away.
    const reveal=closed?Math.min(1,this.elapsed/.8):0;
    const maxHeight=balloon?115+57*reveal:airship?106+24*reveal:101+12*reveal;
    const scale=Math.min((balloon?185:273)/im.naturalWidth,maxHeight/im.naturalHeight);
    const width=im.naturalWidth*scale,height=im.naturalHeight*scale;
    const [u,v]=kit.boardingPoint;
    const x=310-width*u-(balloon?55:airship?410:605)*roll*roll;
    const y=455-height*v-(balloon?325:airship?175:90)*roll*(balloon?1:roll);
    const g=this.g;
    g.save();g.globalAlpha=Math.max(0,1-roll);
    this.oval(x+width*.53,Math.min(504,Math.max(472,y+height+3)),width*.39,3.2,'#455c6138');g.restore();
    g.drawImage(im,x,y,width,height);
  }

  cabinShell(){
    const g=this.g,kit=this.space,kind=kit.kind;
    const gondola=kind==='balloon'||kind==='blimp';
    this.grad(0,0,576,1024,kind==='shuttle'?'#18243b':kit.ink,kind==='shuttle'?'#514f70':'#f0ddba');
    for(let i=0;i<13;i++){
      const x=(61+i*137)%570,y=105+i*77;
      if(kind==='shuttle'){this.oval(x,y,2,2,'#fffad8');continue;}
      this.oval(x,y,51,11,'#fff4dfaa');this.oval(x+8,y-7,22,14,'#fff4dfaa');
    }
    if(gondola){
      for(const x of [63,513]){this.line(x,0,x,270,kit.wood,6);this.line(x-4,0,x-4,270,kit.trim,2);}
      this.box(62,65,452,991,43,kit.wood,kit.trim,6);
      for(let y=90;y<1025;y+=21)this.line(65,y,511,y,'#e5c39755',3);
      for(const x of [226,350])this.line(x,0,x+(x<288?-158:158),200,kit.trim,4);
      this.box(80,130,416,920,22,'#e4d2b7');
      for(let y=142;y<1024;y+=24)this.line(88,y,487,y,'#8d695b38',1.3);
    }else{
      const sweep=kind==='glider'?332:kind==='shuttle'?540:440;
      this.poly([[91,sweep],[3,sweep+170],[3,sweep+223],[99,sweep+142]],kit.trim);
      this.poly([[485,sweep],[573,sweep+170],[573,sweep+223],[477,sweep+142]],kit.trim);
      g.beginPath();g.moveTo(65,1030);g.lineTo(65,257);g.bezierCurveTo(65,-24,511,-24,511,257);g.lineTo(511,1030);g.closePath();g.fillStyle='#e5e4d8';g.fill();g.strokeStyle=kit.ink;g.lineWidth=7;g.stroke();
      for(let i=0;i<12;i++)for(const x of [72,492])this.box(x,243+i*64,10,22,5,'#aacaCA',kit.ink,1.3);
      this.box(217,79,142,28,12,kit.ink,kit.trim,2);
    }
    this.box(270,148,36,880,6,kit.ink);this.line(274,150,274,1024,kit.trim,1.5);this.line(302,150,302,1024,kit.trim,1.5);
  }

  scenery(){
    const r=this.s.route, g=this.g;
    this.staticLayer('airfield:'+r.theme,()=>{
      this.grad(0,209,576,301,'#abd4d5','#f9dfb4');
      const im=this.images[r.theme];
      if(im?.naturalWidth){
        // The full poster remains on the postcard; here the panorama occupies the window wall.
        const ih=Math.min(im.naturalHeight,im.naturalWidth*244/576);
        this.g.drawImage(im,0,(im.naturalHeight-ih)*.45,im.naturalWidth,ih,0,211,576,244);
      }
      const water=this.art&&this.space.kind==='float';
      this.grad(0,441,576,70,water?'#80b9b4':'#a7a69b',water?'#487c81':'#c6baa4');
      for(let x=-64;x<650;x+=66){this.box(x,465,27,2,1,water?'#c9e8dc':'#f6efdb');if(water)this.line(x+8,475,x+44,476,'#b9e5de',1.4);}
      this.line(0,486,576,486,'#dfc673',2);
      for(let x=8;x<576;x+=43){this.oval(x,494,2,2,'#fff4c9');}
    });
  }

  terminalFloor(){
    this.staticLayer('terminal:'+this.s.route.theme,()=>{
      const g=this.g;
      this.grad(0,508,576,516,'#fff3d5','#eee1c8');
      for(let i=-6;i<=6;i++)this.line(288+i*22,512,288+i*150,1024,'#cdbf9e77',1);
      for(let i=0;i<8;i++)this.line(0,520+i*i*10,576,520+i*i*10,'#c6bca366');
      const rug=(x,end,edge,color)=>{
        g.beginPath();g.moveTo(x,735);g.lineTo(x,867);g.quadraticCurveTo(x,982,end,982);
        g.strokeStyle=edge;g.lineWidth=113;g.stroke();
        g.strokeStyle=color;g.lineWidth=105;g.stroke();
      };
      rug(230,-40,'#d4c99e','#8cafa6');rug(357,632,'#d6c399',this.s.route.theme==='dubai'?'#c89f65':'#ceaba7');
      this.box(0,513,576,60,0,'#f6edd8');this.line(0,514,576,514,'#d2c2a0',5);this.line(0,564,576,564,'#bb9c67',3);
      const benches=(x,business)=>{
        const dark=business?'#476450':'#915c44', light=business?'#78967a':'#bb8561';
        this.box(x-9,611,143,100,12,'#c4ab80');this.box(x-5,614,135,92,10,business?'#536c54':'#dfc6a7');
        for(let i=0;i<4;i++){
          const xx=x+i%2*48+(i>=2?11:0),yy=582+Math.floor(i/2)*54;
          this.box(xx+2,yy+14,42,39,6,'#826746');this.box(xx+4,yy+44,3,11,1,'#695947');
          this.box(xx+39,yy+44,3,11,1,'#695947');this.box(xx+1,yy,43,35,9,dark,'#af9f7e');
          this.box(xx+4,yy+2,37,27,7,light);this.line(xx+8,yy+7,xx+8,yy+23,'#ffffff25');
          this.box(xx,yy+30,45,13,5,light,dark);this.box(xx-2,yy+26,4,19,2,'#96774c');this.box(xx+42,yy+26,4,19,2,'#96774c');
        }
      };
      benches(6,false);benches(455,true);
      for(const x of [7,568]){
        this.box(x-5,563,12,18,3,'#c39972');
        for(let i=0;i<5;i++)this.poly([[x,566],[x-13+i*6,533-(i%2)*10],[x+2,559]],i%2?'#789267':'#597759');
      }
      this.grad(0,981,576,43,'#51535b','#2d303b');
      for(let x=0;x<576;x+=24)this.line(x,989,x-7,1017,'#696a712e',2);
    });
  }

  clerk(forearmsOnly=false){
    const g=this.g,s=this.s,t=this.t;
    const originY=616+Math.sin(t*2.15)*.55;
    const age=s.card?this.now-s.card.at:99;
    const ease=x=>{x=Math.min(1,Math.max(0,x));return x*x*(3-2*x);};
    const check=ease((age-.18)/.57)*(1-ease((age-2.05)/.68));
    const press=ease((age-1.36)/.29)*(1-ease((age-1.70)/.31));
    const directing=s.phase==='closed'?ease(this.elapsed/.8):0;
    const welcome=check||directing?0:Math.pow((1+Math.sin(t*.91))/2,5)*.36;
    // Absolute segment angles from vertical. Both sides use identical lengths and sockets.
    const aims=[
      [12+check*8+directing*45, -22-check*20+directing*124],
      [14+check*11+welcome*35, -25-check*31+press*37+welcome*204]
    ];
    if(!this.armPose)this.armPose=aims.map(pair=>pair.slice());
    if(!forearmsOnly){
      const mix=1-Math.exp(-this.dt*18);
      aims.forEach((a,i)=>a.forEach((v,j)=>this.armPose[i][j]+=(v-this.armPose[i][j])*mix));
    }
    const torso=this.art?.torso||this.images.clerk;
    const upperArm=this.art?.upper||this.images['clerk-sleeve'],forearm=this.art?.fore||this.images['clerk-forearm'];
    if(!torso?.naturalWidth||!upperArm?.naturalWidth||!forearm?.naturalWidth)return;
    const [left,right,depth]=this.space.rig||[.115,.885,.485];
    const height=149,width=height*torso.naturalWidth/torso.naturalHeight;
    const top=6-height,bodyX=-width*(left+right)/2,shoulderY=top+depth*height;
    // A single isotropic scale preserves the portrait. The two shoulder sockets move with the image.
    const reach=3-shoulderY,upperLength=reach*.45;
    const upperH=upperLength/.80,upperW=upperH*upperArm.naturalWidth/upperArm.naturalHeight;
    const foreH=(reach-upperLength)/.90,foreW=foreH*forearm.naturalWidth/forearm.naturalHeight;
    g.save();g.translate(288,originY);
    for(let i=0;i<2;i++){
      const side=i?1:-1,shoulderX=bodyX+width*(i?right:left);
      const [upper,lower]=this.armPose[i].map(a=>a*Math.PI/180);
      g.save();
      if(forearmsOnly){
        const elbowX=shoulderX+side*Math.sin(upper)*upperLength,elbowY=shoulderY+Math.cos(upper)*upperLength;
        g.translate(elbowX,elbowY);g.scale(side,1);g.rotate(-lower);
        g.drawImage(forearm,-foreW*.50,-foreH*.10,foreW,foreH);
      }else{
        g.translate(shoulderX,shoulderY);g.scale(side,1);g.rotate(-upper);
        g.drawImage(upperArm,-upperW*.50,-upperH*.12,upperW,upperH);
      }
      g.restore();
    }
    if(!forearmsOnly)g.drawImage(torso,bodyX,top,width,height);
    g.restore();
  }

  nameplate(p,cx,bottom,maxWidth,size=10,accent=false){
    const g=this.g,name=String(p.name||p.id||'').trim().normalize('NFC');
    if(!name)return;
    const limit=Math.max(10,Math.floor(maxWidth)-6),key=size+'|'+limit+'|'+name;
    let item=this.nameplateText.get(key);
    g.font='600 '+size+'px '+gameTypeface;
    if(!item){
      let text=name,width=g.measureText(text).width;
      // On a crowded deck, keep the last words of a multi-part name readable.
      if(width>limit*1.55){
        const words=name.split(/\s+/u);
        for(let i=0;i<words.length-1&&width>limit*1.55;i++){
          words[i]=this.graphemes.segment(words[i])[Symbol.iterator]().next().value.segment+'.';
          text=words.join(' ');width=g.measureText(text).width;
        }
      }
      if(width>limit*1.55){
        let prefix='';
        for(const {segment} of this.graphemes.segment(text)){
          if(g.measureText(prefix+segment+'…').width>limit*1.38)break;
          prefix+=segment;
        }
        text=prefix+'…';width=g.measureText(text).width;
      }
      item={text,w:Math.min(limit,width)+6};
      if(this.nameplateText.size>=2048)this.nameplateText.delete(this.nameplateText.keys().next().value);
      this.nameplateText.set(key,item);
    }
    const w=item.w,h=size+4,left=cx-w/2,top=bottom-h;
    this.box(left,top,w,h,3,accent?'#58421af5':'#142932ec');
    g.fillStyle=accent?'#ffe8ac':'#fffaf0';g.textAlign='center';g.textBaseline='middle';
    g.fillText(item.text,cx,top+h*.50,limit);
    if(this.chatById.size){
      const m=g.getTransform(),f=this.frame;
      const x=(m.a*cx+m.c*top+m.e-f.x)/f.scale,y=(m.b*cx+m.d*top+m.f-f.y)/f.scale;
      const bw=(Math.abs(m.a)*w+Math.abs(m.c)*h)/f.scale,bh=(Math.abs(m.b)*w+Math.abs(m.d)*h)/f.scale;
      this.chatObstacles.push({x:x-bw/2,y:y-1,w:bw,h:bh+2});
      this.chatAnchor(p,cx,top-1,true);
    }
  }

  chatAnchor(p,x,y,local=false){
    if(!this.chatById.has(p.id))return;
    if(local){
      const m=this.g.getTransform(),frame=this.frame;
      const drawX=m.a*x+m.c*y+m.e,drawY=m.b*x+m.d*y+m.f;
      x=(drawX-frame.x)/frame.scale;y=(drawY-frame.y)/frame.scale;
    }
    if(x>=0&&x<=576&&y>16&&y<1024)this.chatAnchors.set(p.id,{x,y});
  }

  wrapComment(text){
    const g=this.g,rows=[];
    let line='';
    for(const word of text.normalize('NFC').split(' ')){
      const combined=line?line+' '+word:word;
      if(g.measureText(combined).width<=192){line=combined;continue;}
      if(line){rows.push(line);line='';}
      if(g.measureText(word).width<=192){line=word;continue;}
      for(const {segment} of this.graphemes.segment(word)){
        if(line&&g.measureText(line+segment).width>192){rows.push(line);line='';}
        line+=segment;
      }
    }
    if(line)rows.push(line);
    return rows;
  }

  passengerBubbles(){
    if(!this.chatAnchors.size)return;
    const g=this.g,used=this.chatObstacles.slice(),labels=[];
    const clamp=(v,lo,hi)=>Math.min(hi,Math.max(lo,v));
    const overlap=(x,y,w,h,b)=>Math.max(0,Math.min(x+w,b.x+b.w)-Math.max(x,b.x))*Math.max(0,Math.min(y+h,b.y+b.h)-Math.max(y,b.y));
    g.save();g.font='600 14px '+gameTypeface;
    // Give the newest speaker first choice of space when several people stand together.
    for(const msg of [...this.chatById.values()].reverse()){
      const tip=this.chatAnchors.get(msg.id);
      if(!tip||msg.until<=this.now)continue;
      g.font='600 14px '+gameTypeface;
      let data=this.chatLayout.get(msg.id);
      if(data?.text!==msg.text){
        data={text:msg.text,rows:this.wrapComment(msg.text)};
        this.chatLayout.set(msg.id,data);
      }
      const pages=Math.ceil(data.rows.length/2),progress=clamp((this.now-msg.at)/(msg.until-msg.at),0,.999);
      const index=Math.floor(progress*pages)*2,rows=data.rows.slice(index,index+2);
      const w=Math.max(38,...rows.map(s=>g.measureText(s).width+22)),h=11+rows.length*17;
      const cx=tip.x,cy=tip.y;
      let best,cost=Infinity;
      for(const dy of [0,-h-5,-2*h-10, h+22]){
        for(const dx of [0,-w*.44,w*.44,-w*.86,w*.86]){
          const x=clamp(cx-w/2+dx,5,571-w),y=clamp(cy-h-10+dy,6,1017-h);
          const tailX=clamp(cx,x+10,x+w-10),tailY=y+h<cy?y+h:y;
          let crossing=0;
          for(const b of used)for(const t of [.25,.55,.8]){
            const px=cx+(tailX-cx)*t,py=cy+(tailY-cy)*t;
            if(px>b.x&&px<b.x+b.w&&py>b.y&&py<b.y+b.h)crossing+=32;
          }
          const score=used.reduce((n,b)=>n+overlap(x-2,y-2,w+4,h+4,b),0)*9+Math.abs(dx)*.55+Math.abs(dy)+crossing;
          if(score<cost){cost=score;best={x,y,w,h};}
        }
      }
      const {x,y}=best,above=y+h<=cy+1;
      const bx=clamp(cx,x+10,x+w-10),by=above?y+h:y;
      const alpha=clamp((msg.until-this.now)/.35,0,1);
      labels.push({x,y,w,h,bx,by,cx,cy,rows,alpha});used.push(best);
    }
    const fill='#edf9f4',edge='#47786d';
    for(const {bx,by,cx,cy,alpha} of labels){
      g.globalAlpha=alpha;
      g.beginPath();g.moveTo(bx-4,by);g.lineTo(cx,cy);g.lineTo(bx+5,by);g.fillStyle=fill;g.fill();g.strokeStyle=edge;g.lineWidth=1.1;g.stroke();
    }
    for(const {x,y,w,h,bx,by,rows,alpha} of labels){
      g.globalAlpha=alpha;
      this.box(x+1.5,y+2,w,h,9,'#13372f3d');
      this.box(x,y,w,h,9,fill,edge,1.2);
      this.line(bx-3.3,by,bx+4,by,fill,2);
      rows.forEach((row,i)=>this.txt(row,x+w/2,y+14+i*17,14,'#193f38','center',w-12,gameTypeface,600));
    }
    g.restore();
  }

  bubble(pa=false){
    const s=this.s;
    const id=s.caption?.id, line=this.lines?.find(q=>q.id===id);
    const live=line&&s.caption.round===s.round&&this.now<s.caption.until;
    let text=live?(GateSpaces.phrase(line,this.c.lang,this.c.edits,s.route,this.c.readNames?s.caption.guest?.name:'')):'';
    if(!text&&this.space.family&&!pa){
      const key=s.phase==='closed'?'depart':s.card&&this.now-s.card.at<2.8?(s.card.p.paid?'business':'economy'):'welcome';
      const entry=this.lines.find(q=>q.realm===this.space.id&&q.key===key);
      if(entry)text=GateSpaces.phrase(entry,this.c.lang,this.c.edits,s.route);
    }
    if(!text){
      if(pa)return;
      if(s.phase==='closed')text=this.l('This way to the aircraft.','Mời quý khách ra máy bay.');
      else if(s.card&&this.now-s.card.at<2.8)text=s.card.p.paid?this.l('Your business seat is ready.','Ghế thương gia của bạn đã sẵn sàng.'):this.l('Ticket checked. Welcome aboard!','Đã kiểm tra vé. Mời bạn lên máy bay!');
      else text=this.l('Welcome aboard!','Chào mừng quý khách!');
    }
    const pilot=this.space.id!=='classic'&&!pa;
    const g=this.g,maxWidth=pa?452:pilot?204:370,words=text.normalize('NFC').split(/\s+/);
    const size=text.length>115?15:17;
    g.font='700 '+size+'px '+gameTypeface;let row='',rows=[];
    for(const word of words){
      const candidate=row?row+' '+word:word;
      if(row&&g.measureText(candidate).width>maxWidth-30){rows.push(row);row=word;}else row=candidate;
    }
    if(row)rows.push(row);
    const count=Math.min(3,rows.length),offset=rows.length>3?Math.min(rows.length-3,Math.floor(Math.max(0,this.now-(s.caption?.at||0))*1.5)):0;
    const shown=rows.slice(offset,offset+count),bw=Math.min(maxWidth,Math.max(148,...shown.map(a=>g.measureText(a).width+30)));
    const stamping=pilot&&s.card&&this.now-s.card.at>=.77&&this.now-s.card.at<(s.card.gold?3.65:2.6);
    const h=12+count*21,cx=stamping?288:pilot?151:pa?288:s.phase==='closed'?Math.min(570-bw/2,284+bw/2):328,bottom=pa?(this.space.family&&s.phase!=='arrived'?85+h:119):stamping?507:pilot?553+h:473,x=cx-bw/2,y=bottom-h;
    this.chatObstacles.push({x,y,w:bw,h:h+4});
    this.box(x+2,y+3,bw,h,14,'#35454142');
    this.box(x,y,bw,h,14,'#fff8e9','#b49462',1.4);
    if(pilot&&!stamping)this.poly([[x+bw-3,y+7],[265,551],[x+bw-3,y+19]],'#fff8e9');
    else if(!pa){const tip=Math.max(x+11,Math.min(cx+bw/2-18,293));this.poly([[tip,bottom-2],[tip-6,bottom+10],[tip+17,bottom-2]],'#fff8e9');}
    shown.forEach((r,i)=>this.txt(r,cx,y+16+i*21,size,'#283b39','center',bw-19,gameTypeface));
  }

  samplePlace(p){
    const index=this.sideIndex.get(p.id)||0;
    if(index<3)return {x:(p.paid?[404,442,480]:[97,135,173])[index],y:530,z:.61,chair:true};
    const i=index-3,col=i%8,row=Math.floor(i/8),x=25+col*25+(row%2)*4;
    return {x:p.paid?576-x:x,y:547+row*10,z:.45};
  }

  sampleBelt(){
    const g=this.g,t=this.t,speed=65,cycle=736;
    this.box(0,964,576,60,0,'#464b48');
    this.grad(0,967,576,37,'#59615e','#333b3b');
    g.save();g.beginPath();g.rect(0,967,576,37);g.clip();
    for(let x=(t*speed)%23-35;x<600;x+=23){
      this.line(x,967,x-10,1004,'#252d2c',2);this.line(x+2,967,x-8,1004,'#818882',1);
    }
    g.restore();
    this.grad(0,1004,576,20,'#abaaa0','#666f6b');
    this.line(0,965,576,965,this.art?this.space.trim:'#efe0ae',3);this.line(0,1005,576,1005,'#ece6cd',2);
    for(let i=0;i<5;i++){
      const x=(t*speed+i*cycle/5)%cycle-80,y=985+(i%2)*6;
      const colors=['#538f84','#a76a4c','#976679','#506d8b','#b39961'];
      this.oval(x+1,y+2,20,3.5,'#10171860');this.box(x-18,y-20,36,20,4,colors[i],'#39423d',1.4);
      this.box(x-6,y-25,12,5,2,'#424943');this.box(x-3,y-24,6,2,1,'#d9ccb0');
      for(const off of [-11,8])this.box(x+off,y-20,2,19,1,'#ead5a6');
      this.box(x-14,y-1,5,3,1,'#303b37');this.box(x+9,y-1,5,3,1,'#303b37');
    }
  }

  sampleApron(closed){
    const g=this.g,s=this.s;
    this.staticLayer('sample-wall:'+s.route.theme,()=>{
      const ctx=this.g;
      if(this.space.family){
        const view=this.images[s.route.theme];ctx.drawImage(!this.art.customBackdrop&&view?.naturalWidth?view:this.art.cabin,0,208,576,305);
        this.grad(0,472,576,47,this.space.ink+'00',this.space.ink+'bd');
        this.line(0,510,576,510,this.space.trim,1.4);return;
      }
      this.grad(0,205,576,212,'#97c6dd','#e4ece9');
      ctx.drawImage(this.images.sampleHall,303,104,424,300,0,215,576,192);
      const view=this.images[s.route.theme];
      if(view?.naturalWidth){
        // The destination sits on the far horizon beyond the runway.
        const h=Math.min(view.naturalHeight,view.naturalWidth*.31);
        ctx.save();ctx.globalAlpha=.54;
        ctx.drawImage(view,0,(view.naturalHeight-h)*.48,view.naturalWidth,h,0,387,576,31);ctx.restore();
        this.grad(0,386,576,22,'#dae5e8','#dae5e800');
      }
      this.grad(0,365,576,50,'#d7e7ed00','#e2e5d670');
      // Terminal piers and tower give the apron a recognisable airport horizon.
      this.box(63,374,6,41,0,'#93a4a5');
      this.poly([[56,369],[76,369],[73,379],[59,379]],'#667f88');
      this.line(55,368,77,368,'#dae6e6',2);this.line(66,367,66,355,'#7f969c',1);
      this.box(4,403,107,11,0,'#a2b4b6');this.box(1,401,113,3,0,'#d4dede');
      for(let x=10;x<110;x+=9)this.box(x,405,7,3,0,'#7f979f');
      this.poly([[402,410],[418,399],[479,399],[494,410]],'#c3d2d5');
      this.box(404,409,95,6,0,'#91a5ac');
      this.grad(0,415,576,105,'#bec9c8','#99adb2');
      this.box(0,417,576,4,0,'#809494');this.line(0,421,576,421,'#ecf0e0',1.2);
      for(let x=9;x<576;x+=48)this.box(x,419,21,1,0,'#f5f1d8');
      for(const [y,gap] of [[436,13],[468,20],[497,24]]){
        this.line(0,y,576,y,'#879c9f',.9);
        for(let x=0;x<576;x+=gap*7)this.line(x,y-1,x+gap,y-1,'#d2dcd7',1);
      }
      for(let x=-460;x<1100;x+=155)this.line(290+(x-290)*.48,424,x,518,'#83979a',.9);
      ctx.beginPath();ctx.moveTo(557,516);ctx.bezierCurveTo(460,492,453,472,408,464);ctx.lineTo(366,458);
      ctx.strokeStyle='#efc86d';ctx.lineWidth=3;ctx.stroke();
    });
    const roll=closed?Math.max(0,(this.elapsed-9.25)/3.6):0;
    if(this.art)this.glassCraft(roll,closed);
    else {
    const dx=610*roll*roll,lift=30*roll*roll;
    g.save();g.translate(-dx,-lift);
    this.oval(389,476,123,4,'#596b7070');
    for(const x of [299,384,403]){
      this.line(x,461,x,474,'#50626a',2.2);this.oval(x,474,3.5,4,'#34454b');
    }
    this.plane(390,451,.88,s.route.color);
    this.box(306,442,9,15,2,'#3a5661','#e1ded0',1.3);
    this.oval(387,468,15,5,'#82969d');this.oval(376,468,4,4,'#3e545d');
    g.restore();
    }
    if(!closed||this.elapsed<9.25){
      const shift=closed?Math.max(0,this.elapsed-8.9)*50:0;
      if(this.space.family){
        for(let i=0;i<9;i++){const u=i/8;this.oval(279+31*u-shift,486-31*u,6-u*2,1.6,this.space.trim+'db');}
        return;
      }
      g.save();g.translate(-shift,0);
      this.poly([[274,487],[305,455],[316,455],[283,487]],'#73888e');
      for(let i=0;i<9;i++)this.line(275+i*3.8,485-i*3.65,284+i*3.8,485-i*3.65,'#eff2e8',1.2);
      this.line(275,478,305,448,'#48646e',1.5);this.line(275,478,275,485,'#546d73',1.4);
      this.line(305,448,305,455,'#546d73',1.4);g.restore();
    }
  }

  sampleGlazing(closed){
    const g=this.g,im=this.images.sampleHall;
    this.staticLayer('sample-glazing',()=>{
      const ctx=this.g;
      // Two openable leaves between the fixed glazed bays. Preserve the sightline to the aircraft door.
      for(const [x,w] of [[0,207],[278,298]]){
        this.grad(x,214,w,299,'#c6e5ed16','#9ad4df0e');
        ctx.save();ctx.beginPath();ctx.rect(x,215,w,298);ctx.clip();
        this.poly([[x+35,215],[x+51,215],[x-25,509],[x-42,509]],'#ffffff14');
        this.poly([[x+w-16,215],[x+w-11,215],[x+w-94,509],[x+w-99,509]],'#ffffff0f');
        ctx.restore();
        this.box(x,511,w,4,0,'#748d91');this.line(x,511,x+w,511,'#e3efef',1.4);
      }
      for(const x of [3,137,207,278,551,573]){
        this.box(x-1.5,213,3,299,0,this.art?this.space.ink:'#59757b');this.line(x+.6,213,x+.6,512,'#d9e6e2',1);
      }
      this.box(0,320,576,2,0,'#789095');this.line(0,322,576,322,'#ebf2edaa',1);
      // Reuse the approved floor, counter and seats, without any baked-in wall above the sill.
      if(this.art){
        ctx.drawImage(this.art.floor,0,514,576,452);
        this.line(0,515,576,515,this.space.trim,2);
      }else{
      ctx.save();ctx.translate(0,538);ctx.scale(1,-1);
      ctx.drawImage(im,0,672,1024,43,0,0,576,24);ctx.restore();
      ctx.drawImage(im,0,672,1024,368,0,538,576,207);
      ctx.drawImage(im,0,1040,1024,148,0,745,576,221);
      }
      for(const [x,mirrored] of [[67.5,false],[508.5,true]]){
        ctx.save();ctx.translate(x,468.25);ctx.scale(mirrored?-.5625:.5625,.5625);
        const silhouette=[[9,92],[10,58],[16,53],[25,51],[26,25],[30,20],[83,20],[88,24],[88,52],[91,51],[92,24],[96,20],[148,20],[153,24],[154,51],[157,49],[158,23],[162,20],[215,20],[220,24],[221,52],[226,55],[229,65],[228,93],[218,94],[218,125],[209,125],[206,97],[34,97],[30,125],[21,125],[23,95]];
        ctx.beginPath();silhouette.forEach(([px,py],i)=>i?ctx.lineTo(px,py):ctx.moveTo(px,py));ctx.closePath();ctx.clip();
        ctx.drawImage(im,120,548,244,136,0,0,244,136);ctx.restore();
      }
    });
    const open=closed?Math.min(1,this.elapsed/.55):0;
    g.save();g.beginPath();g.rect(207,412,71,102);g.clip();
    for(const side of [-1,1]){
      const edge=242.5+side*35.5*open,x=side<0?edge-35.5:edge;
      this.box(x,412,35.5,101,0,'#c5e9ec19');
      this.line(edge,412,edge,513,'#b8d2d4',1.4);
      this.line(x+4,481,x+31,481,'#eff7ee77',1.5);
    }
    g.restore();
    this.box(205,401,75,12,2,this.art?this.space.ink:'#365965');this.txt(this.l('GATE','CỬA')+' '+this.s.route.gate,242,407,9,'#f1f6ec','center',66);
  }

  sampleHall(closed){
    const g=this.g,s=this.s,im=this.images.sampleHall,sy=160,scale=.5625;
    this.sampleApron(closed);
    const outside=[],back=[],front=[],card=s.card;
    if(!closed&&card&&this.now-card.at<4.1&&card.at!==this.sampleLastAt){
      this.sampleLastAt=card.at;
      const p=card.p,side=p.paid?1:0,pos=this.cardOrigin;
      this.sampleTransfers.set(p.id,{at:card.at,upgrade:card.upgrade,from:card.upgrade?pos:{x:pos?.x??(side?552:24),y:pos?.y??925,z:1.35}});
    }
    for(const [i,p] of s.seats.entries()){
      const h=this.samplePlace(p),transfer=this.sampleTransfers.get(p.id);
      let pos=h,walking=false,chair=h.chair,alpha=1;
      if(closed){
        const local=this.elapsed-.20-(s.seats.length>1?i/(s.seats.length-1):0)*4.35;
        if(local>=4.35)continue;
        if(local>0){
          const lane=i%3*3-3;
          pos=this.travel([[h.x,h.y,h.z],[p.paid?318:201,537,.56],[242+lane,519,.53],[248+lane,500,.47],[279,485,.42],[310,455,.32]],local/4.35);
          walking=true;chair=false;alpha=Math.min(1,(4.35-local)/.19);
        }
      }else if(transfer){
        const age=Math.max(0,this.now-transfer.at),mx=x=>p.paid?576-x:x,near=[mx(194),755,1.32];
        const exit=[near,[mx(106),755,1.12],[mx(82),666,.9],[mx(102),593,.71],[h.x,h.y,h.z]];
        const src=transfer.from;
        if(age<.85){const pts=transfer.upgrade?[[src.x,src.y,src.z],[src.x<288?95:481,590,.71],[mx(82),605,.8],[mx(106),755,1.12],near]:[[src.x,src.y,src.z],[mx(104),Math.max(755,src.y-18),1.28],near];pos=this.travel(pts,age/.85);walking=true;chair=false;}
        else if(age<2.26){pos={x:near[0],y:near[1],z:near[2]};chair=false;}
        else if(age<4.1){pos=this.travel(exit,(age-2.26)/1.84);walking=true;chair=false;}
        else this.sampleTransfers.delete(p.id);
      }
      (pos.y<515?outside:pos.y<610?back:front).push({p,...pos,walking,chair,alpha});
    }
    if(!closed)for(const paid of [false,true]){
      s.wait.filter(p=>p.paid===paid).slice(0,5).forEach((p,i)=>{
        const laneX=87-i*7,tx=paid?576-laneX:laneX,ty=775+i*35;
        let pos=this.positions.get(p.id);
        if(!pos){pos={x:paid?607:-31,y:930};this.positions.set(p.id,pos);}
        const a=1-Math.exp(-this.dt*3.9);pos.x+=(tx-pos.x)*a;pos.y+=(ty-pos.y)*a;
        front.push({p,...pos,z:1.02+i*.07,walking:Math.hypot(tx-pos.x,ty-pos.y)>2,tag:true});
      });
    }
    const draw=o=>{
      if(!o.chair){this.person(o.p,o.x,o.y,o.z,o.walking,o.tag);return;}

      g.save();g.translate(o.x,o.y-5);g.scale(o.z,o.z);
      for(const sign of [-1,1]){g.lineCap='round';this.line(sign*7,-18,sign*12,-11,'#45545b',7);this.line(sign*12,-11,sign*12,6,'#45545b',6);this.box(sign*12-4,5,9,5,2,'#39413f');}
      this.paintBody(o.p,0,-2,1);this.nameplate(o.p,0,-70,54,10,o.p.id===s.first);g.restore();
    };
    outside.sort((a,b)=>a.y-b.y).forEach(o=>{g.save();g.globalAlpha=o.alpha;draw(o);g.restore();});
    this.sampleGlazing(closed);
    back.sort((a,b)=>a.y-b.y).forEach(draw);
    const agent=fore=>{g.save();g.translate(287,622);g.scale(.78,.78);g.translate(-288,-616);this.clerk(fore);g.restore();};
    agent(false);
    if(this.art){
      const desk=this.art.counter,width=343,height=Math.max(78,Math.min(112,width*desk.naturalHeight/desk.naturalWidth));
      const x=(576-width)/2,y=616;
      this.oval(288,y+height-2,width*.47,6,'#302d2952');
      g.drawImage(desk,x,y,width,height);
      agent(true);
      for(const [cx,label] of [[231,this.l('ECONOMY','PHỔ THÔNG')],[345,this.l('BUSINESS','THƯƠNG GIA')]]){
        const cy=y+height*.55;
        this.box(cx-47,cy-9,94,18,4,this.space.ink,this.space.trim,1);
        this.txt(label,cx,cy,11,this.cream,'center',85);
      }
    }else{
    g.save();g.translate(0,sy);g.scale(scale,scale);g.beginPath();g.moveTo(242,805);g.lineTo(775,805);g.quadraticCurveTo(785,805,788,814);g.lineTo(800,840);g.lineTo(794,1023);g.lineTo(229,1023);g.lineTo(220,840);g.lineTo(232,812);g.closePath();g.clip();g.drawImage(im,0,0);g.restore();
    agent(true);
    this.txt(this.l('ECONOMY','PHỔ THÔNG'),215,684,14,this.cream,'center',124);
    this.txt(this.l('BUSINESS','THƯƠNG GIA'),360,684,14,this.cream,'center',124);
    }
    front.sort((a,b)=>a.y-b.y).forEach(draw);
    this.sampleBelt();
  }

  standardHall(closed){
    const s=this.s,r=s.route,g=this.g,t=this.t;
    this.scenery();
    const roll=closed?Math.max(0,(this.elapsed-9.1)/3.85):0;
    const planeX=351-420*roll*roll;
    this.plane(planeX,452-18*roll,1.04,r.color);this.box(planeX-90,438-18*roll,9,14,2,'#465d60');
    if(closed&&this.elapsed<9.3){
      const shift=Math.max(0,this.elapsed-8.65)*40;
      g.save();g.translate(-shift,0);
      this.poly([[171,499],[254,452],[266,452],[186,499]],'#bbbbae');
      for(let i=0;i<12;i++){const x=176+i*6.7,y=495-i*3.85;this.line(x,y,x+11,y,'#f4ecd9',2);}
      this.line(176,484,254,439,'#d9dfd7',2);this.line(176,484,176,497,'#c6cdc4',2);this.line(254,439,254,452,'#c6cdc4',2);
      g.restore();
    }
    const tow=(s.tow&&this.now-s.tow.at<4?235-(this.now-s.tow.at)*24:(t*16)%670-41);
    this.box(tow,470,32,12,3,'#dda94e');this.box(tow+9,463,15,9,2,'#69989a');this.oval(tow+6,483,4,4,'#41464a');this.oval(tow+26,483,4,4,'#41464a');
    for(const x of (this.art?[1,148,428,572]:[1,143,287,432,572])){this.box(x,215,4,296,0,this.art?this.space.wood:'#60696a');this.box(x+3,215,1,296,0,'#e0d9c9');}
    this.terminalFloor();
    const signs=[[20,105,this.l('☕   C A F E','☕   CÀ PHÊ'),'#79583c'],[155,106,this.l('ECONOMY','PHỔ THÔNG'),'#476c64'],[315,108,this.l('BUSINESS','THƯƠNG GIA'),'#ac8a65'],[451,103,this.l('♜   L O U N G E','♜   PHÒNG CHỜ'),'#273c3e']];
    for(const [x,w,label,col] of signs)this.badge(x,533,w,label,col);
    this.badge(132,512,42,String(s.waiting),this.ink);
    this.box(417,573,3,46,1,'#9d845d');this.box(391,552,60,45,5,this.ink,'#d9bc83',2);this.txt(this.l('GATE','CỬA'),421,565,10,this.cream,'center');this.txt(r.gate,421,581,21,this.gold,'center');
    this.crowd(closed);
    this.clerk();
    if(this.art)g.drawImage(this.art.counter,140,607,291,129);else this.img('desk',140,607,291,145);
    this.clerk(true);
    if(this.art){this.box(158,656,124,28,5,this.ink,this.gold);this.box(294,656,124,28,5,this.ink,this.gold);}
    this.txt(this.l('ECONOMY','PHỔ THÔNG'),220,672,17,'#fff4ce','center',118);
    this.txt(this.l('BUSINESS','THƯƠNG GIA'),358,672,17,this.art?this.cream:'#513c26','center',119);
    for(let i=0;i<5;i++){const x=(i*134+t*20)%680-53;this.box(x+10,970,13,8,3,'#736a57');this.box(x,976,32,19,3,['#6c9385','#b596a3','#aaa271','#7398a4','#b98660'][i]);this.box(x+12,977,3,17,1,'#d8be89');}
    if(!closed)this.lineAtCounter();
  }

  room(){
    const s=this.s,closed=s.phase==='closed';
    if(this.space.duo)return DuoGate.hall(this,closed);
    if(this.space.id!=='classic')this.sampleHall(closed);
    else this.standardHall(closed);
    this.g.save();
    if(this.art&&!closed&&this.c.board)this.g.scale(1,.80);
    this.board();if(!closed&&this.c.board)this.gifts();this.ticket();if(!closed)this.info();
    this.g.restore();
    if(s.shown&&!closed)this.fx();
    const gold=!!s.card?.gold,age=s.card?this.now-s.card.at:99,customer=s.card?.p;
    if(!closed&&s.card?.balloons&&s.shown?.action!=='balloons'&&age<3.75)this.balloons(age);
    if(!closed&&customer&&age>=.77&&age<(gold?3.65:2.6))this.stampedPass(customer,age,gold);
    this.bubble();
  }

  loungePlace(p){
    const index=this.sideIndex.get(p.id)||0;
    const column=index%6,row=Math.floor(index/6);
    if(this.art){
      const kind=this.space.kind, mirror=x=>p.paid?576-x:x;
      if(kind==='balloon'||kind==='blimp'){
        const angle=(column/5-.5)*1.5;
        return {x:mirror(67+Math.sin(angle)*68+row%2*3),y:623+(1-Math.cos(angle))*41+row*15,z:.37};
      }
      if(kind==='float'||kind==='ski'){
        return {x:mirror(17+column*17+(row%2)*5),y:625+column*3+row*14,z:.36};
      }
      if(kind==='shuttle'){
        return {x:mirror(20+column%3*34+Math.floor(column/3)*7),y:619+Math.floor(column/3)*16+row*27,z:.35};
      }
    }
    return {x:(p.paid?459:16)+column*18+(row%2)*4,y:645+row*13,z:.35};
  }

  crowd(closed){
    const s=this.s,card=s.card,list=s.seats,departSpan=4.7;
    // The line converges on the bottom step, then follows the slope to the aircraft door.
    const entries=[];
    for(let i=0;i<list.length;i++){
      const p=list[i],home=this.loungePlace(p),active=card?.p.id===p.id&&this.now-card.at<3.05;
      if(!closed&&active)continue;
      if(!closed){entries.push({...home,p,v:false});continue;}
      const delay=.16+(list.length>1?i/(list.length-1):0)*departSpan;
      const local=this.elapsed-delay;
      if(local>=3.9)continue;
      let pos=home;
      if(local>0){
        const points=[[home.x,home.y,home.z],[home.x+(p.paid?-15:12),611,.35],[156,559,.31],[154,508,.27],[177,494,.235],[259,451,.175]];
        pos=this.travel(points,Math.min(1,local/3.9));
      }
      entries.push({...pos,p,v:local>0});
    }
    entries.sort((a,b)=>a.y-b.y);
    for(const o of entries){
      // Once behind the gate line, passengers should be in front of the glass and behind the desks.
      this.person(o.p,o.x,o.y,o.z,o.v);
    }
  }

  travel(points,u){
    const lens=[];let total=0;
    for(let i=1;i<points.length;i++){const a=points[i-1],b=points[i];total+=Math.hypot(a[0]-b[0],a[1]-b[1]);lens.push(total);}
    const d=Math.max(0,Math.min(.999999,u))*total;
    let i=lens.findIndex(n=>n>=d);if(i<0)i=lens.length-1;
    const a=points[i],b=points[i+1],r=(d-(lens[i-1]||0))/(lens[i]-(lens[i-1]||0)||1);
    return {x:a[0]+(b[0]-a[0])*r,y:a[1]+(b[1]-a[1])*r,z:a[2]+(b[2]-a[2])*r};
  }

  lineAtCounter(){
    const s=this.s,age=s.card?this.now-s.card.at:10,cur=s.card?.p;
    for(const paid of [false,true]){
      const group=s.wait.filter(p=>p.paid===paid).slice(0,5);
      for(let i=group.length-1;i>=0;i--){
        const p=group[i],x=paid?354+i*42:228-i*47,y=843+i*29;
        let pos=this.positions.get(p.id);
        if(!pos){pos={x:paid?616:-38,y:965};this.positions.set(p.id,pos);}
        const a=1-Math.exp(-this.dt*4.4);pos.x+=(x-pos.x)*a;pos.y+=(y-pos.y)*a;
        this.person(p,pos.x,pos.y,1.42-i*.058,Math.abs(pos.y-y)+Math.abs(pos.x-x)>2,paid);
      }
    }
    if(!cur||age>=3.05)return;
    const src=this.cardOrigin,home=this.loungePlace(cur),near=[cur.paid?353:230,742,1.43];
    let pos,moving=false;
    if(age<.85){
      const v=Math.min(1,age/.85);pos=this.travel([[src.x,src.y,src.z],near],v*v*(3-2*v));moving=true;
    }else if(age<2.26){pos={x:near[0],y:near[1],z:near[2]};}
    else{
      const u=Math.min(1,(age-2.26)/.79);
      pos=this.travel([near,[cur.paid?465:124,735,.86],[home.x,home.y,home.z]],u*u*(3-2*u));moving=true;
    }
    this.person(cur,pos.x,pos.y,pos.z,moving,true);
  }

  stampedPass(p,age,gold){
    const g=this.g,end=gold?3.65:2.6;
    const enter=Math.min(1,(age-.77)/.3),leave=Math.min(1,Math.max(0,(age-end+.27)/.27));
    const released=this.s.card?.struck?Math.max(0,this.now-this.s.card.stampedAt):0;
    const handoff=1-Math.min(1,Math.max(0,(released-.11)/.12));if(handoff===0)return;
    const pop=.84+.16*Math.sin(enter*Math.PI/2)-leave*.09;
    g.save();g.globalAlpha=enter*(1-leave)*handoff;g.translate(288,639+(1-enter)*40+leave*18);g.scale(pop,pop);g.rotate(-.013);
    this.box(-223,-91,450,184,12,'#263c3e55');this.box(-228,-97,456,185,10,gold?'#b18335':'#345852','#bc9c63',4);
    this.box(-212,-82,424,152,6,gold?'#f7d78e':'#fff8e9');
    TerminalFX.paper(this,-212,-82,424,152);
    this.box(-209,-54,419,118,3,'#fff6dfb3');
    this.box(-212,-82,424,26,4,gold?'#ac7a28':'#477367');
    this.txt(gold?this.l('GOLDEN BOARDING PASS','THẺ LÊN MÁY BAY VÀNG'):this.l('BOARDING PASS','THẺ LÊN MÁY BAY'),-198,-68,14);
    this.txt('✈',193,-68,16);this.head(p,-170,0,26);if(enter>.5&&leave<.5)this.chatAnchor(p,-170,-29,true);this.txt(this.l('PASSENGER','HÀNH KHÁCH'),-130,-37,9,'#796e59');this.txt(p.name,-130,-17,18,this.ink,'left',208);
    this.txt(this.cityName().toUpperCase(),-130,15,27,'#3a625b','left',216,gameTypeface);this.txt(this.s.route.flight+'   /   '+this.s.route.gate,-130,48,11,this.ink);
    for(let i=0;i<35;i++)this.box(-194+i*1.72,42,1+(i%3)*.4,16,0,'#41463d');
    for(let y=-52;y<65;y+=9)this.line(91,y,91,y+4,'#b9a984');
    this.txt(this.l('SEAT','GHẾ'),149,-37,10,this.ink,'center');this.txt(p.seat||this.s.route.code,149,-14,25,this.ink,'center');
    const hit=1.65;
    if(age>=hit&&this.s.card?.struck){
      g.save();g.translate(151,42);g.rotate(-.065);
      this.box(-48,-13,96,26,2,'#f4e5c8','#99634c',2);this.box(-44,-10,88,20,1,'#00000000','#99634c',.8);
      this.txt(this.l('BOARDED','ĐÃ XÁC NHẬN'),0,0,12,'#955842','center',82);g.restore();
    }
    if(age>=1.05&&age<2.17){
      const progress=age<1.45?(age-1.05)/.4:age<hit?1:Math.max(0,1-(age-1.78)/.39);
      const lift=age<1.45?31+10*(1-progress):age<hit?31*(1-Math.pow((age-1.45)/.20,2)):age<1.78?0:Math.min(51,(age-1.78)*135);
      const x=151+(1-Math.min(1,progress))*112,y=51-lift;
      g.save();g.translate(x,y);g.rotate(-.035+(1-progress)*.18);g.globalAlpha*=Math.min(1,Math.max(0,progress*3));
      if(this.art){const im=this.art.stamp,h=109,w=Math.min(180,h*im.naturalWidth/im.naturalHeight);g.drawImage(im,-w*.26,-h,w,h);}else this.img('stamp-hand',-49,-114,174,114);g.restore();
    }
    g.restore();
  }


 voteBoard(){
   const vi=this.c.lang==='vi',x=170,y=781,w=236,h=134,rows=this.s.voteLeaders||[];
   this.oval(288,y+h+6,99,5,'#13232c36');
   for(const foot of [x+24,x+w-29])this.box(foot,y+h-2,5,9,1,'#78684e');
   this.box(x,y,w,h,8,'#18343a','#d2ad72',2.5);
   this.txt(vi?'Chat điểm đến tiếp theo':'Vote for the next destination',288,y+18,17,'#fff4d7','center',w-16);
   this.txt(vi?'Mã tỉnh hoặc tên tỉnh':'Chat a province code or name',288,y+37,14,'#d2dfd9','center',w-18);
   for(let i=0;i<3;i++){
     const cy=y+64+i*24,row=rows[i];
     this.box(x+8,cy-11,w-16,22,4,i%2?'#26454a':'#304f54');
     this.txt(String(i+1)+'.',x+17,cy,14,'#f8cb75');
     const title=row?(vi?(row.cityVi==='Thành phố Hồ Chí Minh'?'TP.HCM':row.cityVi):row.city):'—';
     this.txt(title,x+38,cy,15,'#fff9e6','left',w-102);
     if(row)this.txt(String(row.votes),x+w-16,cy,16,'#ffda91','right',47);
   }
   this.chatObstacles.push({x,y,w,h});
 }
 ticket(){const s=this.s,tk=s.ticket;
 this.grad(0,0,576,76,'#2e4b4c','#728f86');for(let i=0;i<5;i++)this.box(28+i*110,52,80,10,5,'#ebe4ca');
 if(!tk||this.now-tk.at>5)return;
 const p=tk.p;this.box(20,4,536,58,9,this.cream,'#ae9e76',2);this.box(434,5,121,56,7,p.paid?this.gold:'#abd2c2');
 this.head(p,53,32,17);this.txt(this.l('YOUR TICKET','VÉ CỦA BẠN'),80,20,11,'#756953','left',123);this.txt(p.name,213,21,18,this.ink,'left',210);
 this.txt(p.seat?this.l('On board','Đã lên máy bay')+' · '+(p.paid?this.l('Business','Thương gia'):this.l('Economy','Phổ thông')):this.l('Waiting in line','Đang xếp hàng'),80,44,15,this.ink);
 this.txt(p.seat?this.l('SEAT','GHẾ'):this.l('POSITION','VỊ TRÍ'),495,20,10,this.ink,'center');this.txt(p.seat||'#'+Math.max(1,s.wait.findIndex(q=>q.id===p.id)+1),495,41,23,this.ink,'center');}
 board(){const s=this.s,r=s.route;this.box(0,77,576,138,0,'#efe6ce');this.box(16,83,542,127,12,this.ink,'#938c79',4);
 this.txt('✈   '+this.l('DEPARTURES','KHỞI HÀNH'),37,101,16);const phase={idle:this.l('GATE READY','CỬA SẴN SÀNG'),boarding:this.l('NOW BOARDING','ĐANG ĐÓN KHÁCH'),last:this.l('LAST CALL','GỌI LẦN CUỐI')+'  0:'+String(Math.max(0,15-Math.floor(s.elapsed))).padStart(2,'0'),final:this.l('FINAL CALL','SẮP ĐÓNG CỬA'),closed:this.l('GATE CLOSED','ĐÃ ĐÓNG CỬA')};
 this.badge(365,91,172,'●  '+(phase[s.phase]||''),s.phase==='last'||s.phase==='final'?'#6c5340':'#2c4b49','#e2e3c6');this.line(36,116,539,116,'#526768');
 const city=this.cityName().normalize('NFC').toUpperCase();for(let i=0;i<9;i++){const x=37+i*36;this.box(x,122,33,47,3,'#253f43');this.txt(city.length<=9?(city[i]||''):'',x+16.5,145,36,'#fff9e9','center',32);this.line(x,145,x+33,145,'#17303399');}
 if(city.length>9){this.box(37,122,321,47,4,'#253f43');this.txt(city,197,146,city.length>30?20:27,'#fff9e9','center',308);}
 this.txt(this.l('FLIGHT','CHUYẾN'),383,129,12,'#b3ccc6');this.txt(r.flight,383,151,24,this.gold);this.txt(this.l('GATE','CỬA'),483,129,12,'#b3ccc6');this.txt(r.gate,483,151,24);
 this.txt(this.l('BOARDED','ĐÃ LÊN'),38,188,12,'#c2d8d0');this.txt(s.seats.length+' / '+this.c.capacity,116,188,16);
 this.box(202,183,333,9,5,'#3b5052');const frac=Math.min(1,s.seats.length/this.c.capacity);if(frac)this.box(202,183,333*frac,9,4,'#e7c07c');this.txt('✈',203+Math.max(0,326*frac),187,16,'#fff5d4','center');}
 effectLabel(key){
   if(this.space.family){
     if(key==='motorcade'||key==='fireworks'){const offset=key==='motorcade'?0:2;return this.space.flightTerms[offset+(this.c.lang==='vi'?0:1)];}
     if(key==='jet')return this.c.lang==='vi'?this.space.craft:this.space.craftEn;
     if(key==='gold')return this.l('GOLDEN BOARDING PASS','VÉ VÀNG');
     if(key==='business'||key==='economy')return this.l(key.toUpperCase(),key);
   }
   const names={postcards:['Postcard shower','Mưa bưu thiếp'],business:['Business boarding','Lên hạng thương gia'],economy:['Economy','Phổ thông'],balloons:['Balloons','Bóng bay'],gold:['Golden Pass','Vé vàng'],motorcade:['VIP motorcade','Đoàn xe VIP'],jet:['Private jet','Chuyên cơ'],fireworks:['Fireworks','Pháo hoa'],paper:['Paper Planes','Máy bay giấy'],star:['Star Trail','Vệt sao'],confetti:['Confetti Burst','Pháo giấy'],club:['Flight club','CLB hàng không'],follow:['Follow','Theo dõi']};return this.l(...(names[key]||['','']));}
 gifts(){const rs=this.c.rules.filter(r=>r.enabled),coin=rs.filter(r=>r.type==='coins'),rose=rs.filter(r=>r.type==='roses'),s=this.s;
 this.box(21,220,534,121,7,'#213d40','#c6af85',2);this.box(254,221,300,43,5,'#e9c887');
 const chat=rs.find(r=>r.type==='chat'), any=rs.some(r=>r.type==='any'&&r.action==='business');
 this.txt(this.l('FREE ECONOMY','PHỔ THÔNG MIỄN PHÍ'),32,235,19,'#fff9e6','left',215);
 this.txt((chat?this.l('Seat? Type ','Giữ ghế? Gõ ')+chat.value.split('|').slice(0,2).join(' / '):this.l('Economy line','Hàng phổ thông')),32,254,12,'#d8e4d8','left',213);
 this.txt(any?this.l('1 GIFT → BUSINESS','1 QUÀ → THƯƠNG GIA'):this.l('GATE REWARDS','QUÀ TẠI CỬA'),266,235,20,this.ink,'left',278);
 this.txt(s.tow&&this.now-s.tow.at<3?s.tow.name+this.l(' tows the plane',' đang kéo máy bay'):this.l('Total coins per flight · Roses count at coin value','Cộng xu theo chuyến · Hoa hồng cũng tính xu'),266,254,12,'#534737','left',278);
 const custom=rs.filter(r=>['gift','like','roomLikes','share'].includes(r.type)),cards=[...coin,...custom],page=Math.floor(this.now/5)%Math.max(1,Math.ceil(cards.length/5)),list=cards.slice(page*5,page*5+5);
 list.forEach((r,i)=>{const x=29+i*104;this.line(x-3,270,x-3,309,'#40585a');let icon=['♧','▱','◆','✈','✷'][i],v=r.type==='coins'?r.value.toLocaleString('en-US')+this.l(' coins',' xu'):r.type==='gift'?'#'+r.value:r.type==='roomLikes'?r.value+this.l(' room ♥',' ♥ phòng'):r.type==='like'?'♥ '+r.value:this.l('Share','Chia sẻ');
 if(r.type==='gift'){const key='gift'+r.value;if(!this.images[key]){const im=new Image();im.src='gift-icons/'+r.value+'.webp';this.images[key]=im;}this.img(key,x,267,17,17);icon='   ';}
 this.txt(icon+' '+v,x+2,280,13,this.gold,'left',99);this.txt((this.c.lang==='vi'?r.labelVi:r.labelEn)||this.effectLabel(r.action),x+48,300,16,this.cream,'center',99);});
 this.box(27,315,522,20,4,'#2d494b');this.txt(this.l('ROSES','HOA HỒNG'),33,326,12,'#e6a99a','left',60);rose.slice(0,3).forEach((r,i)=>this.txt(r.value+' · '+((this.c.lang==='vi'?r.labelVi:r.labelEn)||this.effectLabel(r.action)),104+i*144,326,13,this.cream,'left',140));}
 info(){const s=this.s, y=this.c.board?345:225;
 if(s.shown){this.box(22,y,532,52+Math.min(2,s.deck.length)*15,5,this.ink,'#a19370',1.5);this.badge(28,y+5,102,this.l('NOW SHOWING','ĐANG DIỄN'),'#ddbd80',this.ink);
 this.txt(s.shown.name,140,y+15,17,this.cream,'left',208);this.txt(this.effectLabel(s.shown.action),544,y+15,16,this.gold,'right',194);
 this.line(28,y+30,548,y+30,'#526462');this.txt(this.l('UP NEXT','TIẾP THEO'),30,y+42,11,this.gold);
 s.deck.slice(0,2).forEach((p,i)=>this.txt((i+1)+'. '+p.name+'  ·  '+this.effectLabel(p.action),114,y+42+15*i,13,this.cream,'left',427));}
 else{this.box(22,y,250,25,4,this.ink,'#c3b187');this.txt(this.l('✈  FLIGHT CLUB','✈  CÂU LẠC BỘ BAY')+'   ·   '+s.route.code,32,y+13,13,this.cream);
 this.box(299,y,256,56,7,this.ink,'#d1b780',2);this.txt(this.l('ROUTE PREVIEW','ĐIỂM ĐẾN KẾ TIẾP'),311,y+12,10,this.gold);const more=this.c.lang==='vi'?(s.nextCityVi||s.nextCity):s.nextCity;this.txt(more||'',311,y+34,22,this.cream,'left',229);}}
 balloons(t){
   const colors=['#e9aa9f','#e5bd65','#88b8b1','#b6aac8','#d5e5d8'];
   for(let i=0;i<19;i++){
     const x=(i*137+83)%650-35+Math.sin(t+i)*24,y=1070-(t*183+i*97)%1170;
     this.line(x,y+13,x-3,y+39,'#766c6e');this.oval(x,y,11+i%6,15+i%8,colors[i%5]);this.oval(x-3,y-4,3,8,'#ffffff66');
   }
 }
 fx(){const s=this.s,e=s.shown;if(!e)return;const t=Math.max(0,this.now-e.start),k=e.action,g=this.g;if(k==='postcards')return;
 if(['gold','business','economy'].includes(k))return;
 if(['follow','club'].includes(k)){this.box(44,766,490,38,18,'#fae5cb');this.txt(e.name+'  '+(k==='follow'?this.l('Thanks for the follow!','Cảm ơn đã theo dõi!'):this.l('Welcome to the club!','Chào mừng đến câu lạc bộ!')),286,786,17,this.ink,'center',465);return;}
 if(this.space.family&&k==='motorcade')return RealmFlight.convoy(this,e,t);
 const palette=['#e9aa9f','#e5bd65','#88b8b1','#b6aac8','#d5e5d8'];
 if(k==='balloons')this.balloons(t);
 for(let i=0;i<36;i++){let x=(i*137+e.serial*37)%650-35,y=(i*97)%1050,f=i*.79;
 if(k==='paper'&&i<20){x=(x+t*(96+i%5*18))%690-45;y=180+((i*53)%690)+Math.sin(t*2+f)*27;g.save();g.translate(x,y);g.rotate(-.25+Math.sin(t+f)*.13);this.poly([[-17,-7],[18,0],[-7,12],[-3,2]],'#fff8dd');this.poly([[-17,-7],[-3,2],[18,0]],'#93b8b5');g.restore();}
 if(k==='star'){x=(x+t*155)%590;y=350+Math.sin(x*.012+t+f*.1)*140+f*4;this.txt('✦',x,y,8+i%17,palette[i%5],'center');}
 if(k==='confetti'){x+=Math.sin(t*3+f)*34;y=(y+t*184)%1110;g.save();g.translate(x,y);g.rotate(t*3+f);this.box(-3,-6,6,12,1,palette[i%5]);g.restore();}
 if(k==='fireworks'){const b=i%3,prog=(t*.85+b*.31)%1,rad=prog*103;const xx=105+b*177+Math.cos(f*2)*rad,yy=242+b%2*118+Math.sin(f*2)*rad+prog*prog*28;this.line(xx,yy,xx-Math.cos(f*2)*13,yy-Math.sin(f*2)*13,palette[b],3);}}
 if(k==='jet')this.plane(745-t*211,473-t*49,.86,'#ae8744');
 if(k==='motorcade'){
   this.box(0,842,576,63,0,'#424d52');this.line(0,845,576,845,'#e0bd77',2);
   for(let x=0;x<576;x+=74)this.line(x,893,x+42,893,'#c5cdc8',2);
   const ease=u=>1-(1-Math.min(1,Math.max(0,u)))**3;
   const lead=633-568*ease(t/2.05)-740*(Math.min(1,Math.max(0,(t-3.65)/2.15)))**2;
   for(const [n,gap] of [0,126,294].entries()){
     const x=lead+gap,w=n===1?153:104,y=872;
     this.oval(x+w*.5,y+17,w*.52,5,'#16212c77');
     this.poly([[x+6,y],[x+23,y-16],[x+w-30,y-17],[x+w-8,y]],'#263843');
     this.poly([[x+16,y-2],[x+28,y-13],[x+w-34,y-14],[x+w-19,y-3]],'#8aa8b3');
     this.line(x+w*.49,y-14,x+w*.49,y-1,'#30454d',3);
     this.box(x,y-3,w,17,5,n===1?'#23313e':'#364451','#15242b',1.5);
     this.line(x+6,y+3,x+w-5,y+3,n===1?'#d7b878':'#8fa7ad',1.7);
     this.box(x+1,y,8,4,2,'#fff0b1');this.box(x+w-7,y,6,4,2,'#d07c73');
     for(const at of [17,w-18]){this.oval(x+at,y+12,8,8,'#1c272e');this.oval(x+at,y+12,4,4,'#bac7c6');}
   }
 }
 if(t<.9&&k!=='gold'){const title=k==='balloons'?this.l('BALLOON FIESTA!','LỄ HỘI BÓNG BAY!'):this.effectLabel(k).toUpperCase()+'!';g.save();g.shadowBlur=5;g.shadowColor='#1f2828';g.shadowOffsetY=3;this.txt(title,288,515,41,'#fff2d6','center',532,gameTypeface);g.restore();}}
  vipHeading(label,name){
    this.box(0,0,576,101,0,'#142939');
    this.line(21,99,555,99,'#d5b27b',1.5);
    this.txt(label,288,29,13,'#efcf98','center',520,gameTypeface,700);
    this.txt(name,288,67,32,'#fff6e5','center',510,gameTypeface,700);
  }

  skyBursts(seconds){
    const g=this.g,rate=.56,colors=['#ffd37c','#7de8e2','#ff88aa','#baa6ff','#ffe9b0'];
    const recent=Math.floor(seconds/rate);
    g.save();g.globalCompositeOperation='lighter';
    for(let n=Math.max(0,recent-5);n<=recent;n++){
      const age=seconds-n*rate,delay=.57,seed=n*41+13;
      const x=65+(seed*73)%451,y=154+(seed*31)%202,color=colors[n%colors.length];
      if(age<delay){
        const u=age/delay,yy=480-(480-y)*u;
        this.line(x+(1-u)*18,yy+19,x+(1-u)*17,yy,color,1.8);
        this.oval(x+(1-u)*17,yy,2,3,'#fff7cb');continue;
      }
      const t=(age-delay)/1.52;if(t>=1)continue;
      const r=(53+n%4*14)*(1-Math.pow(1-t,2)),drop=t*t*(n%3===2?69:32);
      g.globalAlpha=(1-t)*.9;
      const glow=g.createRadialGradient(x,y,0,x,y,Math.max(4,r));
      glow.addColorStop(0,color+'42');glow.addColorStop(1,color+'00');this.oval(x,y,Math.max(4,r),Math.max(4,r),glow);
      for(let i=0;i<48;i++){
        const a=i*Math.PI/24+n*.32,len=r*(i%2?.7:1),dx=Math.cos(a)*len,dy=Math.sin(a)*len*(n%3===1?.7:1);
        const endY=y+dy+drop,ink=i%3?color:colors[(n+2)%colors.length];
        g.beginPath();g.moveTo(x+dx*.64,y+dy*.64+drop*.39);
        g.quadraticCurveTo(x+dx*.9,y+dy*.91+drop*.55,x+dx,endY);
        g.strokeStyle=ink;g.lineWidth=i%2?1.3:2.1;g.stroke();
        this.oval(x+dx,endY,1.4,1.4,'#fff4cf');
      }
      g.globalAlpha=1;
    }
    g.restore();
  }

  crewMember(x,feet,scale,beat,dance,index=0){
    const g=this.g,wave=Math.sin(beat),sway=dance?wave*4:wave*1.4;
    g.save();g.translate(x,feet);g.scale(scale,scale);
    this.oval(0,0,17,3,'#111b293f');
    for(const side of [-1,1]){
      const foot=side*7+(dance?side*3:side*7)*wave;
      this.line(side*7,-35,foot,-4,'#b9856e',4.5);
      this.box(foot-3,-5,10,5,2,'#29313c');
    }
    g.translate(sway,-Math.abs(wave)*(dance?2.3:1.4));g.rotate(wave*(dance?.052:.018));
    this.poly([[-11,-52],[11,-52],[15,-29],[-14,-29]],'#193b40');
    for(const side of [-1,1]){
      const a=dance?side*(.77+.55*Math.sin(beat+side*.8)):side*(.25+wave*.21);
      g.save();g.translate(side*9,-76);g.rotate(-a);
      this.img('clerk-sleeve',-2.9,-1.8,5.8,18);g.translate(0,15);
      g.rotate(dance?-side*(1.05+.6*Math.sin(beat+.7)):side*.26);
      this.img('clerk-forearm',-2.7,-1.2,5.4,19);g.restore();
    }
    this.img('clerk',-13,-106,26,65);
    this.poly([[-4,-75],[1,-69],[6,-76],[2,-66]],['#e4b667','#de85ae','#9bd9d0'][index%3]);
    g.restore();
  }

  privateAircraft(x,y,door){
    const g=this.g;g.save();g.translate(x,y);
    this.oval(4,40,158,6,'#20293233');
    for(const wx of [-105,34,51]){
      this.line(wx,8,wx,34,'#849098',3);this.oval(wx,34,5,6,'#202d36');
    }
    this.poly([[88,-4],[112,-65],[147,-71],[132,-4]],'#234958');
    this.poly([[111,-41],[142,-53],[139,-44],[109,-32]],'#e6c180');
    const coat=g.createLinearGradient(0,-20,0,19);
    coat.addColorStop(0,'#fffdf4');coat.addColorStop(.59,'#e6eef0');coat.addColorStop(1,'#9fb1bb');
    g.beginPath();g.moveTo(-163,8);g.quadraticCurveTo(-144,-17,-93,-20);g.quadraticCurveTo(13,-23,115,-13);
    g.lineTo(156,-9);g.quadraticCurveTo(116,11,43,15);g.lineTo(-114,18);g.quadraticCurveTo(-154,18,-163,8);g.fillStyle=coat;g.fill();
    this.poly([[-159,9],[146,-6],[112,2],[-120,15]],'#b98f4d');
    this.poly([[-145,0],[-128,-12],[-111,-14],[-121,-2]],'#334c59');
    for(let i=0;i<9;i++)this.box(-73+i*15,-12,8,7,3,'#466676','#a8bbc2',1);
    this.poly([[13,5],[-47,45],[-66,45],[-9,3]],'#b6c7cc');
    this.poly([[81,-4],[126,-20],[153,-20],[107,-3]],'#b0bfc4');
    this.box(49,-28,48,11,5,'#dae5e5','#96aab0');this.oval(52,-23,4,5,'#526671');
    this.box(-103,-15,12,20,3,door?'#304654':'#cbd9d9','#8fa2a5',1);
    g.restore();
  }

  vipDeparture(){
    if(this.space.family&&this.s.vip.kind==='fireworks')return RealmFlight.fireworks(this);
    const s=this.s,p=s.seats[0],g=this.g,party=s.vip.kind==='fireworks';
    if(!p)return;
    const t=this.elapsed,lead=party?4.8:0,stage=Math.max(0,t-lead);
    this.staticLayer('vip-apron:'+party+':'+s.route.theme,()=>{
      if(this.space.family){
        const view=this.images[s.route.theme];this.g.drawImage(!this.art.customBackdrop&&view?.naturalWidth?view:this.art.cabin,0,69,576,442);
        this.g.drawImage(this.art.floor,0,510,576,514);
        this.grad(0,440,576,90,'#00000000',this.space.ink+'55');return;
      }
      this.grad(0,90,576,370,party?'#10172f':'#75b1ce',party?'#565077':'#e6eade');
      const ctx=this.g,view=this.images[s.route.theme];
      if(view?.naturalWidth){ctx.save();ctx.globalAlpha=party?.24:.53;ctx.drawImage(view,0,view.naturalHeight*.29,view.naturalWidth,view.naturalHeight*.39,0,365,576,85);ctx.restore();}
      this.grad(0,448,576,576,party?'#46515f':'#98a9ac',party?'#182b38':'#596e76');
      for(let i=0;i<7;i++){
        const y=454+i*i*11;this.line(0,y,576,y,'#78878b',1);
        this.line(279+(i-3)*31,450,(i-3)*215+285,1024,'#76878b',1);
      }
      this.line(428,458,546,1024,'#c8a665',3);
      this.poly([[-69,925],[112,568],[142,568],[174,925]],party?'#743d58':'#835455');
      this.line(112,568,-69,925,'#dab986',2);this.line(142,568,174,925,'#dab986',2);
      for(let i=0;i<6;i++){
        const u=i/5,y=578+u*u*291;
        for(const x of [106-152*u*u,146+28*u*u]){
          this.oval(x,y,2+u*2,1+u,'#fddba3');this.oval(x,y,6+u*4,2+u,'#ffe2aa30');
        }
      }
      for(let i=0;i<19;i++)this.oval(i*31,450,1.6,1.4,'#ffeac3');
      this.box(479,384,5,62,1,'#687c86');this.poly([[472,379],[491,379],[487,390],[477,390]],'#566979');
      this.line(482,367,482,378,'#718997',1);
    });
    if(party)this.skyBursts(t);
    const taxi=Math.min(1,stage/2.4),depart=Math.min(1,Math.max(0,(stage-8.2)/3.55));
    const px=309+605*(1-taxi)**2-690*depart**1.8,py=496-169*depart**2;
    if(this.space.family){
      g.save();if(this.space.kind==='portal')g.globalAlpha=taxi;
      this.realmTransport(212+(this.space.kind==='portal'?0:605*(1-taxi)**2),499,depart,true,1.42,stage>8?[p]:[]);g.restore();
    }else this.privateAircraft(px,py,stage>=2.4&&stage<8.1);
    if(stage>=2&&stage<8.5){
      const shift=Math.max(0,2.4-stage)*40+Math.max(0,stage-8)*60;
      g.save();g.translate(-shift,0);
      this.poly([[145,557],[206,499],[219,499],[157,557]],'#6c7e85');
      for(let i=0;i<13;i++)this.line(146+i*4.9,555-i*4.6,157+i*4.9,555-i*4.6,'#e5ece6',2);
      this.line(146,542,207,485,'#b9cbd0',2);this.line(146,542,146,555,'#cbd6d9',2);this.line(207,485,207,498,'#cbd6d9',2);
      g.restore();
    }
    const path=[[94,804,1.65],[110,667,1.16],[125,587,.88],[151,554,.65],[212,499,.34]];
    const walk=Math.min(1,Math.max(0,(stage-2.5)/5.35));
    if(party&&walk<.98){
      const pos=this.travel(path,Math.min(.999,walk+.062));
      this.crewMember(pos.x+15*(1-walk),pos.y,pos.z*.7,t*6, false);
    }
    if(walk<1){
      const pos=this.travel(path,walk);g.save();g.globalAlpha=Math.min(1,(1-walk)*24);
      this.person(p,pos.x,pos.y,pos.z,walk>0,walk<.4);g.restore();
    }
    this.vipHeading(party?this.l('CELEBRATION FLIGHT','CHUYẾN BAY CHÚC MỪNG'):this.l('PRIVATE JET','CHUYÊN CƠ RIÊNG'),p.name);
    const msg=party&&t<lead?this.l('Congratulations, ','Chúc mừng ')+p.name+'!':stage<2.5?this.l('Your jet is arriving','Chuyên cơ đang đến'):stage<8.2?this.l('Boarding the private jet','Mời quý khách lên chuyên cơ'):this.l('Cleared for takeoff','Chuyên cơ cất cánh');
    this.box(52,910,472,59,14,'#162d39ee','#d5b686',1.5);this.txt(msg,288,940,21,'#fff3da','center',432);if(this.space.family)this.bubble(true);
  }

  vipCabin(){
    if(this.space.family)return this.s.vip.kind==='fireworks'?RealmFlight.fireworks(this):RealmFlight.deck(this);
    const s=this.s,p=s.seats[0],g=this.g,party=s.vip.kind==='fireworks';
    if(!p)return;
    const t=this.elapsed+(s.phase==='premium'?8:s.phase==='arrived'?16:0);
    const dim=party?Math.min(1,t/2.3):0;
    this.staticLayer('vip-club:'+party,()=>{
      this.grad(0,0,576,1024,'#705d51',party?'#202038':'#584539');
      if(this.space.family){this.g.drawImage(this.art.cabin,0,96,576,621);this.grad(0,480,576,235,this.space.ink+'00',this.space.ink);}else if(this.art?.club||this.duoArt?.club)this.g.drawImage(this.art?.club||this.duoArt.club,-73,96,722,621);else this.img('club-interior',-73,96,722,621);
      this.grad(0,715,576,309,party?'#50414d':'#9a785d',party?'#202034':'#493a35');
      this.poly([[249,714],[327,714],[430,1024],[146,1024]],party?'#3a3049':'#4a655f');
      for(const x of [-520,-200,75,288,501,776,1096])this.line(288+(x-288)*.18,715,x,1024,'#a48e8055',1.4);
      for(const y of [730,762,817,898,990])this.line(0,y,576,y,'#b49d8740',1.3);
      this.line(249,715,146,1024,'#b59764',2);this.line(327,715,430,1024,'#b59764',2);
    });
    if(dim){
      this.box(0,102,576,922,0,'rgba(14,17,44,'+dim*.64+')');
      const colors=['#b36bff','#5edcea','#ed83ab','#849cff'];
      g.save();g.globalCompositeOperation='screen';
      for(let i=0;i<4;i++){
        const x=62+i*149,end=96+i*125+65*Math.sin(t*.72+i*1.9),y=781+57*Math.cos(i+t*.6);
        const cone=g.createLinearGradient(x,134,end,y);
        cone.addColorStop(0,colors[i]+'72');cone.addColorStop(1,colors[i]+'08');
        this.poly([[x-4,134],[x+4,134],[end+64,y],[end-64,y]],cone);
        this.oval(end,y,62,10,colors[i]+'28');
      }
      g.restore();
    }
    this.person(p,119,535,1.72,false);

    if(party){
      const calm=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const beat=t*Math.PI*112/60;
      for(const [i,[x,y,z]] of [[251,559,.96],[342,559,.96],[159,726,1.30],[419,726,1.30],[98,870,1.65],[478,870,1.65]].entries()){
        this.crewMember(x,y,z,calm?.55:beat+i*.94,true,i);
      }
    }
    this.vipHeading(party?this.l('PRIVATE CABIN  ·  CELEBRATION','KHOANG RIÊNG  ·  TIỆC CHÚC MỪNG'):this.l('PRIVATE CABIN','KHOANG CHUYÊN CƠ'),p.name);
    this.box(71,909,434,62,12,'#182c38ee','#b89e72');this.txt(this.l('Destination','Điểm đến')+'  ·  '+this.cityName(),288,939,22,'#f5dfb6','center',398);
    if(s.phase==='arrived')this.arrival();
    this.bubble(true);
  }

  chair(x,y,size,kind){
    const g=this.g;g.save();g.translate(x,y);g.scale(size/52,size/52);
    const [light,dark,trim]=kind==='first'?['#f2d398','#98723d','#d8b77b']:kind==='premium'?['#e9bd66','#9f722f','#e2b976']:['#90b9b0','#517a78','#b2c6b5'];
    this.oval(0,52,24,5,'#464f4529');
    this.box(-24,5,48,50,9,dark,trim,1.5);
    this.grad(-20,9,40,30,light,dark);this.box(-19,4,38,25,7,light);
    this.box(-15,7,30,9,4,kind==='economy'?'#adcac1':'#f4dfab');
    this.line(-13,22,13,22,'#ffffff48',1);this.box(-18,31,36,18,6,light,dark);
    this.box(-26,24,6,24,3,trim,dark);this.box(20,24,6,24,3,trim,dark);
    this.line(-16,47,16,47,'#f8e5b678');g.restore();
  }

  cabin(){
    if(this.space.family)return RealmFlight.deck(this);
    const s=this.s,g=this.g,first=s.seats.filter(q=>q.id===s.first),premium=s.seats.filter(q=>q.paid&&q.id!==s.first),economy=s.seats.filter(q=>!q.paid);
    const pr=Math.max(2,Math.ceil(premium.length/6)),er=Math.max(3,Math.ceil(economy.length/6));
    const rowH=Math.min(84,680/(pr+er)),size=Math.min(49,rowH*.66),ey=283+pr*rowH+37;
    const slots=[];
    const add=(kind,group,total,xs,y,step,ss)=>{for(let i=0;i<total;i++)slots.push({kind,p:group[i],x:xs[i%xs.length],y:y+Math.floor(i/xs.length)*step,size:ss});};
    add('first',first,4,[154,219,357,422],196,1,48);
    const xs=[125,185,245,331,391,451];
    add('premium',premium,pr*6,xs,282,rowH,size);add('economy',economy,er*6,xs,ey,rowH,size);
    this.staticLayer('cabin:'+pr+':'+er+':'+this.c.lang+(this.space.duo?':'+s.route.code:''),()=>{const g=this.g;
      if(this.art)this.cabinShell();else{
      this.grad(0,0,576,1024,'#99c8d5','#eccca6');
      for(let i=0;i<10;i++){const x=(i*187)%661-40,y=123+i*94;this.oval(x,y,61,13,'#fff6debb');this.oval(x+12,y-9,27,17,'#fff6debb');}
      this.poly([[90,432],[7,600],[2,706],[95,622]],'#d4d8cf');this.poly([[486,432],[569,600],[574,706],[481,622]],'#d4d8cf');
      g.beginPath();g.moveTo(65,1025);g.lineTo(65,250);g.bezierCurveTo(65,-22,511,-22,511,250);g.lineTo(511,1025);g.closePath();g.fillStyle='#e7e8dc';g.fill();g.lineWidth=6;g.strokeStyle='#95a9a7';g.stroke();
      g.beginPath();g.arc(288,260,210,3.65,5.77);g.strokeStyle='#334854';g.lineWidth=9;g.stroke();
      this.box(231,75,114,17,6,'#2b484a');
      for(let i=0;i<6;i++)this.box(237+i*17,79,11,7,2,i%2?'#a5ccba':'#ead18d');
      for(const x of [248,295]){this.box(x,98,34,42,8,'#485b69');this.box(x+3,125,28,12,3,'#5c7180');}
      this.box(270,149,36,875,3,'#67857d');this.line(273,152,273,1024,'#d1d1ac');this.line(303,152,303,1024,'#d1d1ac');
      for(let i=0;i<12;i++){const y=244+i*65;for(const x of [72,494]){this.box(x,y,8,20,4,'#b3c7c2','#d8ded1');this.box(x+2,y+2,4,12,2,'#c8dcd7');}}
      }
      for(const [y,txt] of [[172,this.l('FIRST CLASS','HẠNG NHẤT')],[258,this.l('PREMIUM','CAO CẤP')],[ey-24,this.l('ECONOMY','PHỔ THÔNG')]]){
        this.line(94,y+8,483,y+8,'#c1ba9e',2);this.badge(232,y,112,txt,'#263e40','#f9e5b1');
      }
      for(const slot of slots)this.chair(slot.x,slot.y,slot.size,slot.kind);
    });
    const travelTime=s.phase==='cabin'?this.elapsed:12;
    let index=0;
    for(const q of slots){
      if(!q.p)continue;
      const p=q.p,delay=index++*.061;
      const u=Math.max(0,Math.min(1,(travelTime-delay)/3.6));
      if(u<=0)continue;
      const target=q.y+q.size*.86, z=q.size/82;
      if(u<1){
        const point=this.travel([[121,151,.32],[287,176,.41],[288,target,.48],[q.x,target,z]],u);
        this.person(p,point.x,point.y,point.z,true);continue;
      }
      this.person(p,q.x,target-2,z);
      this.box(q.x-q.size*.30,target-5,q.size*.18,5,2,'#364548');
      this.box(q.x+q.size*.08,target-5,q.size*.18,5,2,'#364548');

      this.box(q.x-q.size*.47,q.y-2,Math.max(24,q.size*.55),12,4,'#284343');
      this.txt(p.seat,q.x-q.size*.22,q.y+4,9,this.cream,'center',25);

    }
    this.box(19,6,538,38,7,this.ink,'#c5ae78',2);this.txt(s.route.flight+'   ·   '+this.cityName().toUpperCase()+'   ·   '+s.seats.length+' '+this.l('PASSENGERS','HÀNH KHÁCH'),288,25,16,this.gold,'center',500);
    if(s.phase==='premium')this.premium([...first,...premium]);
    if(s.phase==='arrived')this.arrival();
    this.bubble(true);
  }

  premium(guests){
    this.chatAnchors.clear();
    this.box(23,132,530,788,17,'#213a3b','#c5aa77',4);
    this.box(33,143,510,70,13,'#193638','#796d4c');this.txt(this.l('PREMIUM CABIN','KHOANG CAO CẤP'),288,178,30,this.cream,'center',465,gameTypeface);
    if(this.art)this.g.drawImage(this.art.cabin,34,222,508,306);else this.img('club-interior',34,222,508,306);
    const first=this.s.first?1:0;
    this.badge(175,229,226,first+' '+this.l('FIRST','HẠNG NHẤT')+'   ·   '+Math.max(0,guests.length-first)+' '+this.l('BUSINESS','THƯƠNG GIA'));
    for(let i=0;i<2;i++){
      const p=guests[i],x=i?411:161;if(p){const g=this.g;g.save();g.translate(x,397);
       this.poly([[-34,34],[-29,-3],[-14,-14],[14,-14],[29,-3],[34,34]],i?'#365c64':'#66523c');
       this.poly([[-10,-12],[0,-4],[10,-12],[0,10]],'#e5d3b1');this.head(p,0,-25,25);this.nameplate(p,0,-54,138,12,p.id===this.s.first);g.restore();}
      this.box(x-76,458,152,51,7,'#1d3534','#ceb687',1.5);
      this.txt(p?.name||'—',x,475,15,this.cream,'center',140);
      this.txt(p?p.seat+'   ·   '+(p.id===this.s.first?this.l('FIRST CLASS','HẠNG NHẤT'):this.l('BUSINESS','THƯƠNG GIA')):'',x,496,11,this.gold,'center',140);
    }
    const page=Math.floor(this.elapsed/4)%Math.max(1,Math.ceil(guests.length/24));
    guests.slice(page*24,page*24+24).forEach((p,i)=>{
      const x=42+i%3*165,y=544+Math.floor(i/3)*43;
      this.box(x,y,159,37,5,'#304b47','#49635a');this.head(p,x+16,y+18,11);if(!this.chatAnchors.has(p.id))this.chatAnchor(p,x+16,y+5);this.txt(p.name,x+32,y+18,12,this.cream,'left',90);this.txt(p.seat,x+151,y+18,12,this.gold,'right');
    });
  }


 arrival(){this.chatAnchors.clear();const g=this.g,s=this.s;this.box(0,0,576,1024,0,'#15252c70');g.save();g.translate(288,493);g.rotate(-.016);
 this.box(-239,-322,478,749,14,'#fffbee');const im=this.images[s.route.theme];if(im?.naturalWidth){const ih=Math.min(im.naturalHeight,im.naturalWidth*205/442);g.drawImage(im,0,(im.naturalHeight-ih)*.4,im.naturalWidth,ih,-221,-301,442,205);}this.badge(-210,-290,120,this.l('A R R I V E D','ĐÃ HẠ CÁNH'),'#2f536a');this.box(-214,-148,428,51,3,'#183f3c');this.txt(this.cityName().toUpperCase(),0,-120,38,this.cream,'center',407,gameTypeface);this.oval(167,-252,39,39,'#d6c8a0aa');this.txt(s.route.code,167,-250,21,'#935d4b','center');
 if(s.route.viewLabel)this.txt(this.c.lang==='vi'?s.route.viewLabel:s.route.viewLabelEn,0,-85,14,'#435d5b','center',404);
 this.txt(s.route.flight+'   ·   '+s.seats.length+' '+this.l('PASSENGERS','HÀNH KHÁCH')+'   ·   '+s.route.code,0,-65,14,this.ink,'center',420);
 this.txt('★   '+this.l('TOP PASSENGERS','HÀNH KHÁCH NỔI BẬT')+'   ★',0,-17,15,'#866b39','center');s.top.forEach((p,i)=>{const y=14+i*58;this.box(-214,y,428,47,17,i?'#eeeae2':'#faf0c8');this.txt(i+1,-188,y+24,19,'#826330','center');this.head(p,-144,y+23,17);this.chatAnchor(p,-144,y+4,true);this.txt(p.name,-112,y+25,16,this.ink,'left',240);this.txt(p.seat,196,y+24,18,this.ink,'right');});
 this.box(-215,216,430,183,8,'#e0e9dd','#aeb9aa',1.5);this.txt(this.l('PASSPORT  ·  DESTINATION STAMPS','HỘ CHIẾU  ·  DẤU ĐIỂM ĐẾN'),-201,239,14,this.ink);
 s.seats.slice(0,12).forEach((p,i)=>{const x=-196+i%2*206,y=266+Math.floor(i/2)*23;this.txt('✧  '+p.name,x,y,12,this.ink,'left',151);this.txt(p.seat,x+180,y,12,'#748773','right');});g.restore();}
 draw(){const g=this.g,c=this.canvas,s=this.s;if(!g)return;const w=c.width,h=c.height;
 this.loadSpace();
 const delta=s.phase==='idle'?0:Math.max(0,Math.min(.8,s.sampledAt?(Date.now()-s.sampledAt)/1000:this.t-this.clock));
 this.now=s.now+delta;this.elapsed=s.elapsed+delta;
 g.setTransform(1,0,0,1,0,0);g.fillStyle='#162d30';g.fillRect(0,0,w,h);const z=Math.min(w/576,h/1024);
 this.frame={scale:z,x:(w-576*z)/2,y:(h-1024*z)/2};this.chatAnchors.clear();this.chatObstacles.length=0;
 g.setTransform(z,0,0,z,this.frame.x,this.frame.y);g.save();g.beginPath();g.rect(0,0,576,1024);g.clip();
 const motion=FlightMotion.state(this);g.save();TerminalFX.impact(this);if(motion)FlightMotion.camera(this,motion);
 if(s.vip&&s.phase==='closed')this.vipDeparture();
 else if(s.vip&&['cabin','premium','arrived'].includes(s.phase))this.vipCabin();
 else if(['cabin','premium','arrived'].includes(s.phase)){if(this.space.duo)DuoGate.cabin(this);else this.cabin();}else this.room();
 if(this.c.destinationVoting&&['idle','boarding','last','final'].includes(s.phase))this.voteBoard();
 TerminalFX.overlay(this);g.restore();if(motion){FlightMotion.wind(this,motion);FlightMotion.alert(this,motion);}
 this.passengerBubbles();if(this.space.duo)DuoGate.transition(this);if(this.returnScene)DuoGate.revealHall(this);g.restore();}
}

