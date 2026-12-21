'use strict';
const DuoGate=(()=>{
 const ink='#202635',paper='#fffae9',cream='#f0e5ca';
 const clamp=v=>Math.max(0,Math.min(1,v));
 const ease=v=>{const t=clamp(v);return t*t*(3-2*t);};
 const colors={
   TPE:['#283e2e','#5066c0','#627573','#ffd477'],JFK:['#222942','#edbd31','#556079','#f397a4'],
   HKG:['#213d45','#df398d','#5a6975','#ffb7c7'],CUN:['#66392e','#1ac0bf','#a67573','#76dfcc'],
   duodawn:['#28584b','#537fba','#687b78','#e8be71'],duometro:['#303457','#d6a746','#667181','#f6a0ae'],
   duolagoon:['#71483c','#23b7ac','#a97f70','#8de1d3']
 };
 function palette(sc){if(sc.space.seasonColors)return sc.space.seasonColors;
   const r=sc.s.route;if(colors[r.code])return colors[r.code];
   const base=colors[sc.space.id];return [r.color||base[0],base[1],base[2],base[3]];}
 function picture(sc,x,y,w,h){
   const im=sc.images[sc.s.route.theme];if(!im?.naturalWidth){sc.grad(x,y,w,h,'#92cfd8','#dce5bc');return;}
   const z=Math.max(w/im.naturalWidth,h/im.naturalHeight),sw=w/z,sh=h/z;
   sc.g.drawImage(im,(im.naturalWidth-sw)/2,(im.naturalHeight-sh)*.42,sw,sh,x,y,w,h);
 }
 function lane(sc,right,color){
   const g=sc.g;g.save();if(right){g.translate(576,0);g.scale(-1,1);}
   function trace(){g.beginPath();g.moveTo(223,669);g.lineTo(223,794);g.bezierCurveTo(223,841,220,849,172,877);g.lineTo(-48,980);}
   for(const [w,c] of [[91,'#baad94'],[85,color],[74,'#ece1bc'],[71,color]]){trace();g.lineWidth=w;g.strokeStyle=c;g.stroke();}
   if(sc.space.seasonColors){
     for(const [x,y,angle] of [[223,744,0],[223,801,0],[208,850,.48],[151,887,1.04],[66,927,1.12]]){
       g.save();g.translate(x,y);g.rotate(angle);g.globalAlpha=.76;
       sc.poly([[-11,4],[0,-5],[11,4],[11,8],[0,0],[-11,8]],'#ffebbd');g.restore();
     }
   }
   g.restore();
 }
 function chairs(sc,x,y,col){
   const g=sc.g;g.save();g.translate(x,y);
   for(let j=0;j<2;j++)for(let i=0;i<3;i++){
     const xx=i*43-12,yy=j*65;sc.box(xx+4,yy+13,39,37,6,'#312e29');sc.box(xx,yy,39,34,8,col,'#474a43',2);
     sc.box(xx-2,yy+29,43,14,4,col,'#474a43',2);sc.line(xx+3,yy+44,xx+2,yy+52,'#474139',3);sc.line(xx+34,yy+44,xx+35,yy+52,'#474139',3);
     if(sc.space.seasonColors){
       sc.box(xx+4,yy+2,31,15,3,sc.space.trim);
       sc.box(xx+4,yy+13,31,3,1,sc.space.ink);
       emblem(sc,xx+19,yy+24,4);
     }
   }g.restore();
 }
 function plant(sc,x,y){for(let j=-2;j<=2;j++){const g=sc.g;g.save();g.translate(x,y);g.rotate(j*.35);sc.oval(0,-23-Math.abs(j)*2,7,29,j%2?'#397951':'#459464');g.restore();}
   sc.poly([[x-12,y-8],[x+12,y-8],[x+8,y+17],[x-8,y+17]],'#b56f4e');}
 function replacement(sc,key,x,y,w,h){
   const image=sc.duoArt?.[key];if(!image)return false;
   sc.g.drawImage(image,x,y,w,h);return true;
 }
 function christmas(sc){return sc.space.id==='duopine'||sc.space.id==='duopolar';}
 function uniform(sc,i,p){return sc.space.seasonColors&&i?p[1]:p[0];}
 function emblem(sc,x,y,r){
   const id=sc.space.id;
   if(id==='duopine'){
     sc.poly([[x,y-r],[x+r*.7,y+r*.12],[x+r*.34,y+r*.12],[x+r,y+r*.72],[x-r,y+r*.72],[x-r*.34,y+r*.12],[x-r*.7,y+r*.12]],'#f5dfa6');
     sc.line(x,y+r*.6,x,y+r,'#e2b873',Math.max(1,r*.26));return;
   }
   if(id==='duopolar'){
     for(let i=0;i<3;i++){const a=i*Math.PI/3,dx=Math.cos(a)*r,dy=Math.sin(a)*r;sc.line(x-dx,y-dy,x+dx,y+dy,'#e3f3fa',Math.max(1,r*.19));}
     sc.oval(x,y,r*.25,r*.25,'#ffd782');return;
   }
   const col=id==='duopeach'?'#f6a4ae':'#ffda58';
   for(let i=0;i<5;i++){const a=i*2*Math.PI/5-Math.PI/2;sc.oval(x+Math.cos(a)*r*.56,y+Math.sin(a)*r*.56,r*.46,r*.46,col);}
   sc.oval(x,y,r*.27,r*.27,id==='duopeach'?'#ffe7a6':'#b26332');
 }
 function windowFestival(sc,p){
   const g=sc.g,id=sc.space.id;
   for(const flip of [false,true]){
     g.save();if(flip){g.translate(576,0);g.scale(-1,1);}
     if(christmas(sc)){
       const silver=id==='duopolar';
       sc.box(19,426,25,19,3,silver?'#667b90':'#9a6144');
       sc.box(29,399,6,28,1,'#835738');
       for(let n=0;n<3;n++){
         const w=33-n*7,y=421-n*22;
         sc.poly([[32-w,y],[32,y-44],[32+w,y]],silver?['#68869c','#82a6b4','#adc6cc'][n]:['#235a45','#326e50','#478561'][n]);
         sc.line(32-w*.68,y-6,32+w*.65,y-9,silver?'#d8e9e8':'#e6bc78',2);
       }
       emblem(sc,32,337,6);
       for(const [x,y] of [[22,403],[40,414],[38,380],[27,365]])sc.oval(x,y,3.3,3.3,silver?'#fff0bb':'#dc6556');
       if(!silver){sc.box(3,429,16,14,2,'#bf5452');sc.line(11,429,11,443,'#f6cb78',3);}
     }else{
       const branch='#735544';sc.box(12,420,31,23,5,id==='duopeach'?'#849aa6':'#337a72');
       for(const [x,y,a,b,w] of [[27,420,34,386,5],[34,386,26,351,3],[31,398,9,375,3],[33,389,55,365,3],[26,358,16,345,2],[43,378,49,350,2],[22,388,11,385,2]])sc.line(x,y,a,b,branch,w);
       for(const [x,y,r] of [[26,355,7],[16,345,5],[10,375,7],[21,389,6],[54,365,7],[47,351,5],[35,382,6],[30,370,4]])emblem(sc,x,y,r);
       sc.line(71,301,71,316,p[3],2);sc.oval(71,326,9,12,'#b94742');sc.box(66,313,10,3,1,'#d7a755');sc.line(71,337,71,346,'#f1bd61',2);
     }
     g.restore();
   }
 }
 function hallFloor(sc,p){
   const cool=sc.space.id==='duopolar';
   sc.grad(0,459,576,512,cool?'#edf1ee':'#f6f1df',cool?'#c1cfd6':'#d8d0bd');sc.box(0,458,576,8,0,'#655c55');
   if(sc.space.seasonColors){
     const g=sc.g;g.save();g.globalAlpha=.24;
     for(let x=-530;x<1140;x+=108)sc.line(288+(x-288)*.35,464,x,968,'#938778',1.2);
     for(const y of [514,562,620,691,774,870,963])sc.line(0,y,576,y,'#938778',1.2);
     g.globalAlpha=.66;
     for(const x of [44,532])for(const y of [740,839]){sc.poly([[x,y-15],[x+19,y],[x,y+15],[x-19,y]],p[2]);emblem(sc,x,y,8);}
     g.restore();
   }
   lane(sc,false,p[2]);lane(sc,true,p[1]);
   chairs(sc,0,537,sc.space.seasonColors?p[2]:'#947052');chairs(sc,472,537,sc.space.seasonColors?p[1]:'#53646a');plant(sc,10,518);plant(sc,565,517);
 }
 function seasonalFall(sc){
   if(!sc.space.seasonColors||sc.motionPreference?.matches)return;
   const g=sc.g,snow=christmas(sc),t=sc.s.phase==='idle'?sc.t:sc.now,seed=sc.hash(sc.space.id+sc.s.round)%997;
   g.save();g.beginPath();g.rect(0,292,576,644);g.clip();
   for(let i=0;i<23;i++){
     const speed=21+(seed+i*37)%24,progress=t*speed+(i*197+seed)%704,cycle=Math.floor(progress/704);
     const hash=sc.hash(seed+':'+i+':'+cycle),y=271+progress%704;
     const x=hash%568+Math.sin(y*.013+i)*14,r=2+(hash>>>10)%4;
     g.save();g.translate(x,y);g.rotate(Math.sin(t*.75+i)*1.1);g.globalAlpha=.57+(i%3)*.12;
     if(snow){sc.oval(0,0,r*.65,r*.65,'#fffdf1');if(r>=4)for(let j=0;j<3;j++){sc.line(-r,0,r,0,'#eaf8fc',1.2);g.rotate(Math.PI/3);}}
     else{sc.oval(0,0,Math.max(1,r*.64*Math.abs(Math.cos(t+i))),r,sc.space.id==='duomai'?'#f5c955':'#f3afb9');}
     g.restore();
   }g.restore();
 }
 function loungeSpot(business,index){
   if(index<6)return {x:(business?479:13)+(index%3)*42,y:580+Math.floor(index/3)*65,z:.55};
   const i=index-6,col=i%6,row=Math.floor(i/6);
   return {x:business?565-col*18:11+col*18,y:665+row*10,z:.40};
 }
 function apron(sc,p){
   picture(sc,0,159,576,245);sc.grad(0,389,576,72,'#a1a6b1','#858b97');
   sc.line(0,404,576,404,'#dae1df',2);sc.line(0,444,576,444,'#e6c968',2);
   for(let i=0;i<8;i++)sc.box(i*79,424,36,2,0,'#eaede7');
   if(sc.space.seasonColors)windowFestival(sc,p);
   if(!replacement(sc,'floor',0,458,576,513))hallFloor(sc,p);
   for(const [x,title] of [[19,'☕  CAFÉ'],[452,sc.l('✦  LOUNGE','✦  PHÒNG CHỜ')]]){
     sc.box(x,478,105,24,5,'#443326','#e0bd84',2);sc.txt(title,x+52,490,13,paper,'center',96);
   }

 }
 function aircraft(sc,p){
   const g=sc.g;g.save();g.translate(340,407);g.scale(-1.44,1.14);
   for(const xx of [-56,74]){sc.line(xx,4,xx,19,ink,2);sc.oval(xx,19,4,4,ink);}
   sc.poly([[-65,0],[-107,-58],[-127,-58],[-111,-1]],p[1]);sc.poly([[-117,-33],[-95,-33],[-91,-25],[-115,-24]],p[0]);
   if(sc.space.id==='duometro')sc.poly([[-132,-58],[-99,-58],[-91,-54],[-126,-53]],paper);
   g.beginPath();g.moveTo(-112,-8);g.lineTo(68,-12);g.bezierCurveTo(81,-13,88,-9,93,-4);g.quadraticCurveTo(115,4,108,9);g.quadraticCurveTo(80,19,-78,13);g.quadraticCurveTo(-105,11,-112,-8);g.fillStyle='#fffdf3';g.fill();g.strokeStyle='#73818b';g.lineWidth=1;g.stroke();
   sc.poly([[-107,0],[105,2],[103,5],[-94,5]],p[1]);sc.poly([[66,-9],[78,-9],[87,-3],[70,-3]],ink);
   for(let j=0;j<13;j++)sc.box(-75+j*9,-7,4.5,6,2,'#303b4b');
   sc.poly([[6,5],[-37,30],[-63,30],[-23,6]],'#c3cbd2');sc.box(-35,18,23,9,4,'#788aa2');sc.box(-33,18,19,5,2,p[1]);
   sc.box(57,-8,7,16,2,'#e6eaee','#697877');
   if(sc.space.seasonColors)emblem(sc,-110,-40,7);
   g.restore();
 }
 function plane(sc,p){
   if(!replacement(sc,'craft',175,335,365,112))aircraft(sc,p);
   sc.line(258,414,227,451,'#d6dcd8',6);for(let i=0;i<8;i++)sc.line(256-i*4,418+i*4,263-i*4,418+i*4,'#646b75',2);
   for(const xx of [2,144,288,432,573])sc.line(xx,163,xx,458,'#303244bd',3);
   sc.line(0,240,576,240,'#53606e99',2);
 }
 function agentKey(i,part){return (i?'right':'left')+part;}
 function clerkBody(sc,i,p){
   const g=sc.g,t=sc.t,skin=i?'#edba96':'#e9b28d',hair=i?'#49332e':'#332d2e',jacket=uniform(sc,i,p);
   sc.poly([[-23,-53],[-31,-39],[-26,4],[27,4],[30,-39],[19,-52]],jacket);
   sc.poly([[-12,-54],[0,-29],[13,-54]],'#fff8e9');sc.poly([[-4,-50],[4,-50],[2,-45],[5,-36],[1,-32],[-3,-37],[-1,-45]],i?'#dc897e':p[3]);
   for(const xx of [-9,10])for(const yy of [-28,-15])sc.oval(xx,yy,1.8,1.8,'#f2c267');
   sc.line(12,-39,21,-40,'#e9bf68',3);
   sc.box(-6,-64,12,15,3,skin);sc.oval(0,-77,23,24,hair);if(!i)sc.oval(-21,-67,8,11,hair);
   sc.oval(0,-75,21,21,skin);for(const side of [-1,1]){sc.oval(side*20,-73,4,5,skin);sc.oval(side*8,-77,2.4,(t+i)%4.3<.12?.7:3,hair);sc.oval(side*13,-70,4,2.2,'#da9381');}
   if(i){sc.poly([[-20,-89],[-12,-92],[17,-91],[17,-85],[7,-88],[-5,-84],[-3,-88],[-15,-82]],hair);sc.line(-11,-81,-6,-82,hair,1.5);}
   else{sc.oval(-19,-81,4,10,hair);sc.oval(19,-82,3,8,hair);sc.line(-10,-81,-6,-82,hair,1.3);}
   g.beginPath();g.moveTo(-5,-69);g.quadraticCurveTo(0,-62-(i?0:2),6,-69);g.closePath();g.fillStyle='#974c48';g.fill();
   sc.line(-2,-68,3,-68,'#fff7e9',1);
   if(!sc.space.seasonColors){
     sc.poly([[-23,-90],[-25,-99],[-13,-108],[4,-111],[24,-102],[22,-90]],jacket);sc.line(-21,-94,20,-94,p[1],3);sc.oval(1,-90,23,4.6,'#232731');sc.line(-9,-99,9,-99,'#cc9a53',1.5);sc.oval(1,-101,4.5,4.4,'#e8bd52');sc.oval(1,-102,1.4,1.5,paper);
   }
   if(sc.space.seasonColors){
     if(christmas(sc)){
       const cap=sc.space.id==='duopine'?'#ac4848':'#718798';
       sc.oval(0,-98,23,11,cap);sc.box(-23,-96,46,7,3,'#f7ead4');
       if(sc.space.id==='duopine')sc.oval(6,-110,4.5,4.5,'#fff1d9');
       else emblem(sc,-12,-101,4);
       sc.poly([[-11,-56],[14,-53],[9,-46],[0,-47],[-12,-39],[-15,-44],[-7,-49]],i?'#eac680':cap);
     }else{
       if(i){sc.box(-21,-107,42,18,6,jacket);sc.oval(0,-105,20,5,jacket);sc.line(-18,-99,17,-102,p[3],2);sc.line(-20,-92,19,-95,p[3],1.6);}
       else {sc.oval(-12,-94,10,8,hair);sc.poly([[-21,-85],[-16,-96],[1,-100],[14,-94],[18,-86],[6,-91],[-5,-88],[-13,-82]],hair);emblem(sc,-18,-90,6);}
       sc.poly([[-21,-51],[-6,-57],[0,-54],[9,-57],[23,-50],[22,-5],[-22,-5]],jacket);
       sc.line(-3,-55,12,-42,p[3],1.7);sc.line(12,-42,20,-39,p[3],1.5);
       if(sc.space.id==='duomai'&&i){sc.box(-13,-54,25,6,2,'#f6e8c4');for(let j=0;j<5;j++)sc.line(-11+j*5,-54,-11+j*5,-48,'#444d4b',2);}
       emblem(sc,-12,-18,5);
     }
   }

 }
 // The reference limb points down; its two joint centres are 24 units apart.
 function limb(sc,i,part,x,y,ex,ey){
   const image=sc.duoArt?.[agentKey(i,part)];if(!image)return false;
   const g=sc.g;g.save();g.translate(x,y);g.rotate(Math.atan2(y-ey,x-ex)+Math.PI/2);
   g.scale(1,Math.hypot(ex-x,ey-y)/24);g.drawImage(image,-10,-8,20,40);g.restore();return true;
 }
 function clerk(sc,x,i,card,p){
   const g=sc.g,t=sc.t,age=card?sc.now-card.at:8,beat=card===sc.s.partnerCard?1.9:1.65;
   const wave=card?ease((age-beat-.05)/.33)*(1-ease((age-beat-.71)/.48)):ease((Math.sin(t*1.23+i*2.8)-.08)/.65);
   const skin=i?'#edba96':'#e9b28d',jacket=uniform(sc,i,p);
   g.save();g.translate(x,576);g.scale(1.05,1.05);g.lineCap='round';g.translate(0,Math.sin(t*2+i)*.8);
   if(!replacement(sc,agentKey(i,'Body'),-34,-115,68,123))clerkBody(sc,i,p);
   function arm(side,ex,ey,wx,wy){
     if(!limb(sc,i,'Upper',side*21,-43,ex,ey))sc.line(side*21,-43,ex,ey,jacket,14);
     if(limb(sc,i,'Fore',ex,ey,wx,wy))return;
     sc.line(ex,ey,wx,wy,jacket,12);sc.line(wx+(ex-wx)*.14,wy+(ey-wy)*.14,wx,wy,'#f0d396',9);sc.oval(wx,wy,6.4,6.6,skin);
   }
   const serving=card&&serviceTime(sc,card).t<=1.09;
   arm(-1,-34,-33,-42,serving?-10:-15);
   if(!serving)arm(1,37+4*wave,-30-21*wave,46+Math.sin(t*9)*3*wave,-14-60*wave);
   g.restore();
 }
 // Each workstation uses the same paper coordinates for the page, ink and stamp foot.
 function serviceTime(sc,card){
   const age=card?Math.max(0,sc.now-card.at):Infinity;
   const beat=card===sc.s.partnerCard?1.90:1.65;
   // Hold just above the page until the engine emits the audible strike.
   const t=Number.isFinite(card?.stampedAt)?sc.now-card.stampedAt:card?.struck?age-beat:Math.min(-.035,age-beat);
   return {age,t};
 }
 function travelStamp(sc,x,card,i,p){
   const g=sc.g,{t}=serviceTime(sc,card);
   if(!card||t>1.09){
     if(replacement(sc,'stamp',x+35,545,28,32))return;
     sc.box(x+44,549,10,21,4,'#874332',ink,1.4);sc.oval(x+49,550,7,4,'#9d5744');
     sc.box(x+38,566,22,8,2,'#984b3e',ink,1.5);sc.box(x+37,573,24,4,1,'#382e37');return;
   }
   const reduced=sc.motionPreference?.matches;
   const poses=[[-2,49,577],[-1.34,49,577],[-1.06,47,548],[-.62,27,536],[-.18,22,533],[0,22,568],[.09,22,568],[.26,23,538],[.44,25,535],[.81,48,552],[.98,49,577]];
   let px=49,base=577;
   for(let k=1;k<poses.length;k++){
     const [end,ex,ey]=poses[k];if(t>end)continue;
     const [start,sx,sy]=poses[k-1];const f=ease((t-start)/(end-start));
     px=sx+(ex-sx)*f;base=sy+(ey-sy)*f;break;
   }
   if(reduced){px=22;base=t>=0&&t<.12?568:546;}
   const cx=x+px,skin=i?'#edba96':'#e9b28d',grip=base-24;
   const elbowX=x+43+(px-22)*.26,elbowY=539+(grip-531)*.36;
   g.save();g.lineCap='round';
   if(!limb(sc,i,'Upper',x+19,531,elbowX,elbowY))sc.line(x+19,531,elbowX,elbowY,uniform(sc,i,p),14);
   if(!sc.duoArt?.[agentKey(i,'Fore')]){
     sc.line(elbowX,elbowY,cx+4,grip,uniform(sc,i,p),13);sc.line(cx+9,grip-2,cx+4,grip,'#e6bf71',9);
   }
   if(!replacement(sc,'stamp',cx-14,base-32,28,32))stampBlock(sc,cx,base);
   if(!limb(sc,i,'Fore',elbowX,elbowY,cx+1,grip)){
     sc.oval(cx+1,grip,7.5,7,skin);sc.oval(cx-4,grip+3,3,4,skin);
   }
   g.restore();
 }
 function stampBlock(sc,cx,base){
   sc.box(cx-5,base-29,10,22,4,'#874332',ink,1.4);
   sc.box(cx-11,base-11,22,8,2,'#984b3e',ink,1.5);
   sc.box(cx-12,base-4,24,4,1,'#382e37');

 }
 function seal(sc,x,y,code,gold){
   const g=sc.g,col=gold?'#966421':'#b34753';g.save();g.translate(x,y);g.rotate(-.20);
   for(const r of [13,10.6]){g.beginPath();g.arc(0,0,r,0,Math.PI*2);g.lineWidth=r===13?1.7:.8;g.strokeStyle=col;g.stroke();}
   sc.txt('✦',0,-5.6,6,col,'center');sc.txt(code,0,1.3,9,col,'center',21);sc.line(-5,6.5,5,6.5,col,.9);g.restore();
 }
 function passport(sc,x,card){
   const {age,t}=serviceTime(sc,card),g=sc.g;
   // The desk has a physical ink pad even between guests.
   sc.box(x+37,575,24,6,2,ink);sc.box(x+39,574,20,4,1,'#9a4956');
   if(!card||t>1.49)return;
   const reduced=sc.motionPreference?.matches,show=ease(age/.23),leave=ease((t-.97)/.52),issued=ease((t-.47)/.27);
   g.save();g.globalAlpha=show*(1-leave);
   g.translate(x+(reduced?0:leave*13),572+(reduced?0:13*(1-show)-12*leave));
   if(issued<1){
     g.save();g.globalAlpha*=1-issued;
     sc.box(-45,-30,91,45,3,card.gold?'#cf9d43':'#443e40',ink,1.5);
     for(const side of [-1,1])sc.poly([[0,-25],[side*41,-29],[side*41,10],[0,13]],paper);
     sc.line(0,-24,0,12,'#ac9e8b',1);
     sc.head(card.p,-29,-9,9.5);sc.txt(card.p.name,-17,-12,7,ink,'left',15);
     sc.line(-17,-5,-4,-5,'#a09684',1);sc.line(-37,5,-6,5,'#c0b6a2',1);
     if(t>=0){seal(sc,22,-4,sc.s.route.code,card.gold);
       if(!reduced&&t<.23){g.globalAlpha*=1-t/.23;for(const a of [-2.6,-1.8,-.9,-.2])sc.line(22+Math.cos(a)*16,-4+Math.sin(a)*16,22+Math.cos(a)*(19+12*t),-4+Math.sin(a)*(19+12*t),'#cf9552',1.6);}}
     g.restore();
   }
   if(issued>0){
     g.save();g.globalAlpha*=issued;g.translate(0,reduced?0:4*(1-issued));
     sc.box(-45,-27,91,42,3,card.gold?'#ffebaf':'#faf9ef',ink,1);
     TerminalFX.paper(sc,-45,-27,91,42);sc.box(-44,-16,89,30,2,'#fffbefe0');
     sc.box(-45,-27,91,10,2,card.gold?'#ab7830':'#506da2');sc.txt(card.gold?sc.l('GOLD PASS','VÉ VÀNG'):sc.l('BOARDING PASS','THẺ LÊN TÀU'),-39,-22,7,paper,'left',78);
     sc.head(card.p,-32,-2,8);sc.txt(card.p.name,-20,-8,7,ink,'left',39);sc.txt(sc.cityName().toUpperCase(),-20,3,10,ink,'left',43);
     sc.txt(card.p.seat,34,-7,8,ink,'center',16);for(let j=0;j<8;j++)sc.box(23+j*2,-1,1+j%2,10,0,ink);g.restore();
   }g.restore();
 }

 function counter(sc,p){
   sc.oval(288,701,143,9,'#695d4f43');sc.box(150,577,276,122,8,'#3c3834','#2d3433',4);
   for(let n=0;n<2;n++){const x=156+135*n;sc.box(x,592,130,98,5,n?p[1]:p[2]);sc.box(x+2,595,126,32,3,'#2023294a');}
   sc.box(146,574,284,16,4,'#e4ca9f','#67594c',2);sc.box(149,575,278,4,2,'#fff4dc');
   if(sc.space.seasonColors)for(const x of [220,355]){
     sc.line(x-48,676,x+48,676,p[3],1.5);emblem(sc,x,649,10);
   }
 }
 function desk(sc,p,cards){
   if(!replacement(sc,'counter',143,570,290,143))counter(sc,p);
   if(sc.space.seasonColors&&!christmas(sc)&&!sc.c.customParts?.counter){
     const word=sc.space.id==='duopeach'?sc.l('HAPPY NEW YEAR','CHÚC MỪNG NĂM MỚI'):sc.l('BEST WISHES','VẠN SỰ NHƯ Ý');
     sc.box(223,666,131,20,4,'#743b36',p[3],1);sc.txt(word,288,676,11,'#fff2c2','center',123);
   }
   for(let i=0;i<2;i++){
     sc.txt(i?sc.l('BUSINESS','THƯƠNG GIA'):sc.l('ECONOMY','PHỔ THÔNG'),221+135*i,613,20,paper,'center',119);
     const x=i?352:223;passport(sc,x,cards[i]);travelStamp(sc,x,cards[i],i,p);
   }
 }
 function hallHeader(sc,p){
   const s=sc.s,r=s.route,city=sc.cityName().toUpperCase(),last=s.phase==='last'||s.phase==='final';
   sc.grad(0,0,576,168,p[3],cream);sc.box(12,16,552,145,13,ink,'#706b66',4);
   sc.txt(sc.l('D E P A R T U R E S','K H Ở I   H À N H'),32,38,13,'#d0d7e0');
   const status=last?sc.l('LAST CALL','GỌI LẦN CUỐI'):s.phase==='closed'?sc.l('GATE CLOSED','ĐÃ ĐÓNG CỬA'):s.phase==='idle'?sc.l('GATE READY','CỬA SẴN SÀNG'):sc.l('NOW BOARDING','ĐANG ĐÓN KHÁCH');
   sc.txt('●  '+status,540,38,13,last?'#ffd183':'#9edfb5','right',179);
   for(let i=0;i<10;i++){const x=32+33*i;sc.box(x,55,31,49,2,'#303546');if(city.length<=10)sc.txt(city[i]||'',x+16,81,34,paper,'center',30);sc.line(x,78,x+31,78,'#252a3977');}
   if(city.length>10)sc.txt(city,195,80,29,paper,'center',310);
   sc.txt(sc.l('FLIGHT','CHUYẾN'),376,59,12,'#c8c9ce');sc.txt(r.flight,376,87,24,'#f7d78c','left',91);
   sc.txt(sc.l('GATE','CỬA'),493,59,12,'#c8c9ce');sc.txt(r.gate,493,87,24,paper);
   sc.txt(sc.l('BOARDED','ĐÃ LÊN'),32,133,12,'#cfced0');sc.txt(s.seats.length+' / '+sc.c.capacity,115,133,19,paper);
   const length=335*Math.min(1,s.seats.length/sc.c.capacity);sc.box(195,128,339,9,4,'#353947');if(length)sc.box(195,128,length,9,4,p[1]);sc.txt('✈',198+length,132,19,paper,'center');
 }
 function caption(sc,closed,cards){
   const s=sc.s,r=s.route,last=s.shown?.action==='follow'?s.shown:s.ticket?.p||s.card?.p;
   const g=sc.g;
   g.save();if(sc.c.board&&!closed)g.translate(0,123);
   if(last&&!closed){sc.box(73,173,430,48,23,'#fffff0f5','#c3bbb0',1);sc.head(last,97,197,17);sc.txt(last.name,121,197,17,ink,'left',143);sc.txt(s.shown?.action==='follow'?sc.l('Thanks for the follow!','Cảm ơn đã theo dõi!'):sc.l('Welcome aboard!','Chào mừng lên chuyến!'),484,197,17,ink,'right',198);}
   const line=sc.lines?.find(l=>l.id===s.caption?.id),live=line&&s.caption.round===s.round&&sc.now<s.caption.until;
   if(live&&['welcome','depart','last'].includes(line.key)){
     const text=GateSpaces.phrase(line,sc.c.lang,sc.c.edits,r);sc.box(57,last&&!closed?224:177,462,24,11,'#202433df');sc.txt(text,288,last&&!closed?236:189,14,paper,'center',443);
   }
   g.restore();if(closed||s.phase==='idle')return;
   const named=live&&sc.c.readNames?s.caption.guest:null;
   if(named){
     const phrase=GateSpaces.phrase(line,sc.c.lang,sc.c.edits,r,named.name);
     const index=cards.findIndex(card=>card?.p.id===named.id),tip=index===1?352:223;
     const g=sc.g;g.font='700 16px '+gameTypeface;
     const rows=[];let row='';
     for(const word of phrase.split(/\s+/)){const next=row?row+' '+word:word;
       if(row&&g.measureText(next).width>427){rows.push(row);row=word;}else row=next;
     }
     if(row)rows.push(row);
     const start=Math.min(Math.max(0,rows.length-3),Math.floor(Math.max(0,sc.now-s.caption.at))),view=rows.slice(start,start+3);
     const width=Math.min(456,Math.max(145,...view.map(v=>g.measureText(v).width+24)));
     const x=Math.min(568-width,Math.max(8,tip-width/2)),h=view.length*19+12;
     sc.box(x,456-h,width,h,13,'#fffdf3','#aaa79d',1);sc.poly([[tip-7,454],[tip+7,454],[tip,464]],'#fffdf3');
     view.forEach((v,i)=>sc.txt(v,x+width/2,456-h+15+i*19,16,ink,'center',width-16));return;
   }
   const n=cards[1]&&(!cards[0]||Math.floor(sc.now)%4<2)?1:0,c=cards[n];
   const age=c?sc.now-c.at:9,short=live&&['economy','business'].includes(line.key)&&line.realm==='duo',word=short?GateSpaces.phrase(line,sc.c.lang,sc.c.edits,r):age<1.5?sc.l('Your ticket, please!','Cho tôi xem vé nhé!'):age<2.8?sc.l('Thank you!','Cảm ơn quý khách!'):sc.l('Next, please!','Mời khách tiếp theo!');
   const x=n?363:163,w=Math.max(146,Math.min(230,word.length*8.2+18));sc.box(x+29-w/2,422,w,35,17,'#fffdf3','#aaa79d',1);sc.poly([[x+13,455],[x+29,455],[x+18,464]],'#fffdf3');sc.txt(word,x+29,440,16,ink,'center',w-14);
 }
 function belt(sc,p){
   const t=sc.motionPreference?.matches?0:sc.t,base=t*65,idx=Math.floor(base/736),s=sc.s;
   sc.sampleBelt();
   const chat=sc.c.rules.find(r=>r.enabled&&r.type==='chat'),coin=sc.c.rules.filter(r=>r.enabled&&r.type==='coins');
   const signs=[[sc.l('FIRST CLASS','HẠNG NHẤT'),sc.l('★ VIP seating ★','★ Ghế VIP ★')],[sc.l('DESTINATION','ĐIỂM ĐẾN'),sc.cityName()],[sc.l('TOP USER · VIP','KHÁCH VIP'),s.top[0]?.name||s.route.flight]];
   if(sc.c.board){if(chat)signs.push([sc.l('BOARDING','THAM GIA'),sc.l('Comment ','Bình luận ')+String(chat.value).split('|')[0]]);for(const rule of coin)signs.push([rule.value+' '+sc.l('COINS','XU'),sc.effectLabel(rule.action)]);}
   const sign=signs[idx%signs.length],x=base%736-80;
   sc.box(x-68,924,136,55,3,'#d9aa4a','#977544',2);sc.box(x-60,928,120,45,2,paper);sc.txt(sign[0],x,942,15,ink,'center',112);sc.txt(sign[1],x,962,12,ink,'center',114);
 }
 function hall(sc,closed){
   const s=sc.s,p=palette(sc),g=sc.g,cards=[null,null];
   for(const c of [s.card,s.partnerCard])if(c)cards[Number(c.business??c.p.paid)]=c;
   const moving=new Set(cards.filter(c=>c&&sc.now-c.at<3.12).map(c=>c.p.id));
   const camera=closed&&!sc.motionPreference?.matches?ease((sc.elapsed-4.75)/1.30):0;
   g.save();g.translate(288,409);g.scale(1+.60*camera,1+.60*camera);g.translate(-288,-409);
   sc.staticLayer('duo-hall:'+sc.space.id+s.route.theme+sc.c.lang+Boolean(sc.images[s.route.theme]?.naturalWidth),()=>apron(sc,p));plane(sc,p);seasonalFall(sc);
   for(let i=0;i<s.seats.length;i++){
     const v=s.seats[i];if(!closed&&moving.has(v.id))continue;
     const side=v.ticketPaid??v.paid,home=loungeSpot(side,sc.sideIndex.get(v.id)||0);
     const f=closed?clamp((sc.elapsed-i*.035)/2.7):0;if(f===1)continue;
     const a=f?sc.travel([[home.x,home.y,home.z],[side?437:134,527,.50],[side?415:157,457,.43],[228,444,.34],[254,414,.23]],f):home;
     sc.person(v,a.x,a.y,a.z,f>0);
   }
   sc.line(427,530,427,577,ink,4);sc.box(396,506,64,46,6,ink,'#ccad6e',2);sc.txt(sc.l('GATE','CỬA'),428,517,10,'#f8dd99','center');sc.txt(s.route.gate,428,536,23,paper,'center');
   clerk(sc,223,0,cards[0],p);clerk(sc,352,1,cards[1],p);desk(sc,p,cards);
   if(!closed){
     const lanes=[[],[]];for(const v of s.wait)lanes[Number(v.paid)].push(v);
     for(let n=0;n<2;n++){const deskX=n?354:222;
       lanes[n].slice(0,3).forEach((v,i)=>{const shift=[11,86,169][i];sc.person(v,deskX+(n?shift:-shift),846+i*50,1.06+i*.035,false,i===0);});
       const c=cards[n];if(!c||!moving.has(c.p.id))continue;const a=sc.now-c.at;
       const home=loungeSpot(n,sc.sideIndex.get(c.p.id)||0);
       const from=c.upgrade?loungeSpot(c.previousClass,c.previousIndex):{x:deskX+(n?11:-11),y:846,z:1.06};
       const path=c.upgrade?[[from.x,from.y,from.z],[c.previousClass?448:128,725,.8],[deskX,762,1.04],[deskX,750,1.07]]:[[from.x,from.y,from.z],[deskX,779,1.1],[deskX,750,1.07]];
       const pos=a<.85?sc.travel(path,a/.85):a<2.15?{x:deskX,y:750,z:1.07}:sc.travel([[deskX,750,1.07],[n?446:131,722,.89],[home.x,home.y,home.z]],(a-2.15)/.97);
       sc.person(c.p,pos.x,pos.y,pos.z,a<.85||a>2.25,true);
     }
   }
   belt(sc,p);hallHeader(sc,p);
   if(sc.c.board&&!closed){g.save();g.translate(0,-52);sc.gifts();g.restore();}
   caption(sc,closed,cards);g.restore();
   if(!closed&&s.shown&&s.shown.action!=='follow')sc.fx();
   if(!closed&&cards.some(c=>c?.balloons&&sc.now-c.at<3.5)&&s.shown?.action!=='balloons')sc.balloons(sc.now-cards.find(c=>c?.balloons).at);
 }


 function cabinShell(sc,p){
   const g=sc.g;
     sc.grad(0,0,576,1024,'#879ab7','#b6bece');
     for(const side of [-1,1]){const x=side<0?27:549;sc.poly([[x,422],[x+side*100,577],[x+side*110,658],[x-side*35,555]],'#e4e6eb');sc.box(x-25,563,50,9,4,p[1]);}
     g.beginPath();g.moveTo(40,1024);g.lineTo(40,252);g.bezierCurveTo(40,-31,536,-31,536,252);g.lineTo(536,1024);g.closePath();g.fillStyle='#e3e4e5';g.fill();g.strokeStyle='#727d90';g.lineWidth=4;g.stroke();
     g.beginPath();g.moveTo(110,110);g.quadraticCurveTo(287,-12,466,110);g.quadraticCurveTo(288,34,110,110);g.fillStyle=ink;g.fill();
     sc.box(215,85,146,21,9,ink);for(let k=0;k<6;k++)sc.box(223+k*22,90,16,9,2,['#7bd1d2','#87bc82','#e7c565'][k%3]);
     for(const x of [227,349]){sc.box(x-42,126,84,96,19,'#262d41','#515b6c',3);sc.box(x-23,117,46,40,14,'#293144');sc.box(x-33,174,13,5,2,'#e5c982');sc.box(x+20,174,13,5,2,'#e5c982');}
     sc.box(266,292,44,732,4,'#627a77');sc.line(269,292,269,1024,'#decfae',2);sc.line(307,292,307,1024,'#decfae',2);
     for(let j=0;j<11;j++)for(const x of [45,520])sc.box(x,311+j*69,10,19,4,'#536470');
 }
 function cabin(sc,preview=false){
   const g=sc.g,s=sc.s,p=palette(sc),paid=s.seats.filter(v=>v.paid).sort((a,b)=>Number(b.id===s.first)-Number(a.id===s.first)),ordinary=s.seats.filter(v=>!v.paid);
   const premiumRows=Math.max(2,Math.ceil(paid.length/6)),standardRows=Math.max(3,Math.ceil(ordinary.length/6)),rowH=Math.min(81,688/(premiumRows+standardRows));
   const sx=[94,165,236,340,411,482],step=Math.min(55,rowH*.79),zone=308+rowH*premiumRows+19;
   sc.staticLayer('duo-cabin:'+s.route.theme+sc.space.id+sc.c.lang+premiumRows+'/'+standardRows,()=>{const g=sc.g;
     if(!replacement(sc,'cabin',0,0,576,1024))cabinShell(sc,p);
     for(const [y,label] of [[298,sc.l('P R E M I U M','T H Ư Ơ N G   G I A')],[zone-11,sc.l('E C O N O M Y','P H Ổ   T H Ô N G')]]){
       sc.line(57,y,520,y,'#b7a985',2);sc.box(228,y-8,120,16,6,'#49595b');sc.txt(label,288,y,10,paper,'center',113);
     }
     for(const [rows,ybase,biz] of [[premiumRows,310,true],[standardRows,zone+2,false]]){
       for(let i=0;i<rows*6;i++){const x=sx[i%6],y=ybase+Math.floor(i/6)*rowH;
         sc.box(x-step/2,y,step,step,8,biz?'#546ab0':'#657771','#a9aeae',2);sc.box(x-step*.40,y+step*.67,step*.8,step*.24,4,biz?'#748bc2':'#84948a');
         for(const sign of [-1,1])sc.box(x+sign*step*.48-2,y+step*.28,4,step*.55,2,'#c3bcb0');
       }
     }
   });
   if(!preview)for(const [guests,base] of [[paid,310],[ordinary,zone+2]])guests.forEach((v,i)=>{
     const visible=s.phase==='cabin'?ease((sc.elapsed-.022*i)/.35):1;
     if(visible<=0)return;g.save();g.globalAlpha=visible;
     const x=sx[i%6],y=base+Math.floor(i/6)*rowH,r=step*.32;
     if(v.id===s.first)sc.oval(x,y+step*.39,r+4,r+4,'#e6b944');
     sc.head(v,x,y+step*.39,r);sc.nameplate(v,x,y+1,67,9,v.id===s.first);
     sc.box(x-18,y+step*.73,36,12,4,'#fff4d8');sc.txt(v.seat,x,y+step*.73+6,10,ink,'center',31);g.restore();
   });
   sc.box(180,255,216,30,13,ink);sc.txt('⚠   '+sc.l('FASTEN SEAT BELT','THẮT DÂY AN TOÀN'),288,270,15,'#f8d675','center',200);
   const arriving=!preview&&s.phase==='arrived',msg=arriving?sc.l('Welcome to ','Chào mừng đến ')+sc.cityName()+'!':sc.l('Cleared for takeoff · Please fasten your seat belts','Đã được phép cất cánh · Xin thắt dây an toàn');
   sc.box(64,32,448,30,14,ink);sc.txt('◖   '+msg,288,47,15,paper,'center',428);
   if(!preview)approach(sc);
   if(arriving)postcard(sc);
 }
 function postcard(sc){
   const s=sc.s,g=sc.g,progress=ease(sc.elapsed/.64),reduced=sc.motionPreference?.matches;
   sc.chatAnchors.clear();g.save();g.globalAlpha=progress*.40;sc.box(0,0,576,1024,0,ink);g.restore();
   g.save();g.globalAlpha=reduced?progress:1;
   const settle=Math.sin(sc.elapsed*9)*Math.exp(-4*sc.elapsed);
   g.translate(288,550+(reduced?0:(1-progress)*774-20*settle));if(!reduced)g.rotate(-.045+.11*(1-progress)-.035*settle);g.translate(-288,-550);
   sc.box(54,295,476,525,12,'#44473d5e');sc.box(49,287,478,525,11,'#fffbef','#d8d2bf',3);
   picture(sc,65,306,446,219);sc.grad(65,449,446,76,'#19212800','#172032bb');
   sc.box(75,318,109,25,5,'#4e71a0');sc.txt(sc.l('A R R I V E D','ĐÃ HẠ CÁNH'),129,331,12,paper,'center',103);
   sc.txt(sc.cityName().toUpperCase(),79,491,53,'#152532','left',401);sc.txt(sc.cityName().toUpperCase(),77,488,53,paper,'left',401);
   g.save();g.translate(468,355);g.rotate(.24);sc.oval(0,0,32,32,'#fff8e6eb');
   for(const r of [27,22]){g.beginPath();g.arc(0,0,r,0,Math.PI*2);g.strokeStyle='#a95760';g.lineWidth=1.6;g.stroke();}sc.txt('✈',0,-7,14,'#984757','center');sc.txt(s.route.code,0,9,14,'#984757','center');g.restore();
   if(s.route.viewLabel)sc.txt(sc.c.lang==='vi'?s.route.viewLabel:s.route.viewLabelEn,288,535,13,ink,'center',421);
   sc.txt(s.route.flight+'   ·   '+s.seats.length+' '+sc.l('PASSENGERS','HÀNH KHÁCH')+'   ·   '+s.route.code,288,554,16,ink,'center',430);
   sc.txt('★   '+sc.l('TOP PASSENGERS','HÀNH KHÁCH NỔI BẬT')+'   ★',288,590,14,'#9e793b','center');
   s.top.forEach((v,i)=>{const fade=ease((sc.elapsed-.58-i*.12)/.28);if(!fade)return;g.save();g.globalAlpha*=fade;const y=630+i*59+(reduced?0:(1-fade)*8);
     sc.box(73,y-23,430,48,12,i?'#f0eae0':'#f8e7b9');sc.head(v,108,y,19);sc.chatAnchor(v,108,y-21,true);sc.txt((i+1)+'.  '+v.name,141,y,19,ink,'left',255);sc.txt(v.seat,474,y,16,'#766e65','right');g.restore();});
   g.restore();
 }
 function approach(sc){
   const arrived=sc.s.phase==='arrived';
   const t=arrived?.88+sc.elapsed:sc.s.phase==='premium'?sc.elapsed-2.22:-1;
   if(t<=0||t>1.64)return;
   const g=sc.g,light=.72*Math.sin(Math.PI*t/1.64)**2;
   g.save();g.globalAlpha=light;
   if(sc.motionPreference?.matches){sc.box(0,0,576,1024,0,'#fff9ee55');}
   else{
     for(const [base,y,sign] of [[-95,351,1],[670,472,-1],[-120,673,1]]){
       const x=base+sign*ease(t/1.64)*220;for(const [dx,dy,rx,ry] of [[0,0,74,21],[32,-12,41,28],[-38,-5,36,17]])sc.oval(x+dx,y+dy,rx,ry,'#fffdf5');
     }
   }g.restore();
 }
 function leave(sc,next){
   if(!sc.frame||!sc.canvas.width||!sc.canvas.height)return;
   const frame=document.createElement('canvas');
   frame.width=576;frame.height=1024;
   const f=sc.frame;frame.getContext('2d').drawImage(sc.canvas,f.x,f.y,576*f.scale,1024*f.scale,0,0,576,1024);
   sc.returnScene={frame,at:performance.now()/1000,round:next.round,phase:next.phase};
 }
 function revealHall(sc){
   const ret=sc.returnScene;if(!ret)return;
   const t=Math.max(0,sc.t-ret.at),reduced=sc.motionPreference?.matches;
   if(t>=2.35||sc.s.round!==ret.round||sc.s.phase!==ret.phase){sc.returnScene=null;return;}
   const g=sc.g;
   if(sc.space.duo&&!reduced){
     const reveal=ease((t-.30)/1.35),alpha=ease(t/.33)*(1-ease((t-1.55)/.62)),top=sc.c.board?297:168;
     g.save();g.beginPath();g.rect(0,top,576,455-top);g.clip();
     sc.box(0,top,576*(1-reveal),455-top,0,'#fffdf5');
     if(alpha>0){g.globalAlpha=alpha;sc.box(125,top+11,326,27,13,'#f1d88b');sc.txt(sc.l('NOW BOARDING','ĐANG ĐÓN KHÁCH')+'   ·   '+sc.c.capacity+' '+sc.l('SEATS','GHẾ'),288,top+24,14,ink,'center',302);
       const title=sc.cityName().toUpperCase();sc.txt(title,289,top+61,34,ink,'center',498);sc.txt(title,287,top+58,34,'#f9ecd1','center',498);}
     g.restore();
   }
   const wipe=ease(t/(reduced?.36:.68));if(wipe>=1)return;
   g.save();if(reduced){g.globalAlpha=1-wipe;g.drawImage(ret.frame,0,0);}else{
     const y=-1024*wipe;g.drawImage(ret.frame,0,y);sc.grad(0,y+1023,576,14,'#1a23384a','#1a233800');
   }g.restore();
 }

 function transition(sc){
   if(sc.s.vip||sc.s.phase!=='closed'||sc.elapsed<5.6)return;
   const g=sc.g,t=ease((sc.elapsed-5.6)/1.18),x=288,y=409+103*t,r=1+677*t;
   if(sc.motionPreference?.matches){
     g.save();g.globalAlpha=t;cabin(sc,true);g.restore();return;
   }
   g.save();g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.clip();
   const z=Math.min(1,Math.max(.21,r/280));g.translate(x,y);g.scale(z,z);g.translate(-288,-512);cabin(sc,true);g.restore();
   if(t<.96){g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.strokeStyle='#fff8e6';g.lineWidth=4;g.stroke();}
 }
 return {hall,cabin,transition,leave,revealHall};
})();
