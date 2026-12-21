'use strict';
const TerminalFX=(()=>{
 const clamp=v=>Math.max(0,Math.min(1,v));
 function age(sc,card){return card?.struck&&Number.isFinite(card.stampedAt)?sc.now-card.stampedAt:Infinity;}
 function impact(sc){
   if(sc.motionPreference.matches||!sc.c.stampShake)return;
   const t=Math.min(age(sc,sc.s.card),age(sc,sc.s.partnerCard));
   if(t<0||t>.32)return;
   const amp=7*(1-t/.32)**2,g=sc.g;
   g.translate(288+amp*Math.sin(95*t),512+amp*.8*Math.cos(82*t));g.scale(1+amp/225,1+amp/225);g.translate(-288,-512);
 }
 function paper(sc,x,y,w,h){
   const img=sc.ticketSkin;if(img)sc.g.drawImage(img,x,y,w,h);
 }
 function receipt(sc,card,t,cx,z){
   const g=sc.g,p=card.p,route=sc.s.route,reduced=sc.motionPreference.matches;
   if(!sc.space.duo)t-=.12;
   const life=card.gold?1.95:1.42,enter=clamp(t/.23),exit=clamp((t-life+.25)/.25);
   if(t<0||t>=life)return;
   const pop=reduced?1:1+.12*Math.sin(enter*Math.PI)-.13*(1-enter)-.09*exit;
   g.save();g.globalAlpha*=Math.min(1,t/.09)*(1-exit);
   g.translate(cx,409+(reduced?0:(sc.space.duo?104:230)*(1-enter)**2-17*exit));g.scale(z*pop,z*pop);
   sc.box(-205,-79,414,165,11,'#10232c58');sc.box(-208,-84,416,166,10,'#fcf9e9',card.gold?'#d09a39':sc.ink,3);
   g.save();g.beginPath();g.roundRect(-207,-83,414,164,9);g.clip();paper(sc,-207,-83,414,164);
   sc.box(-207,-83,414,30,0,card.gold?'#886020':sc.ink);
   sc.box(-194,-45,288,100,5,'#fff9e9d9');sc.box(121,-44,80,106,5,'#fff9e9cc');
   g.restore();
   const title=card.gold?sc.l('GOLDEN BOARDING PASS','VÉ VÀNG'):p.paid?(sc.space.family?sc.l('BUSINESS','THƯƠNG GIA'):sc.l('PREMIUM PASS','VÉ THƯƠNG GIA')):sc.l('BOARDING PASS','THẺ LÊN TÀU');
   sc.txt(title,-188,-67,17,'#fff7dc','left',278);sc.txt(route.flight,188,-67,14,'#fff7dc','right',94);
   sc.head(p,-159,7,28);sc.txt(p.name,-115,-20,17,'#233b40','left',215);
   sc.txt(sc.cityName().toUpperCase(),-115,10,28,'#17373a','left',217);
   sc.txt(sc.l('GATE','CỬA')+' '+route.gate,-115,38,13,'#46575b');
   sc.txt(sc.l('SEAT','GHẾ'),159,-30,11,'#46575b','center');sc.txt(p.seat||'—',159,-7,22,'#20353a','center',74);
   g.save();g.translate(159,36);g.rotate(-.16);const r=27+(reduced?0:9*(1-enter));
   for(const rr of [r,r-4]){g.beginPath();g.arc(0,0,rr,0,Math.PI*2);g.strokeStyle='#a74547';g.lineWidth=1.8;g.stroke();}
   sc.box(-35,-8,70,17,2,'#fff6ea','#a74547',1.8);sc.txt(route.code,0,1,16,'#993f41','center',63);g.restore();
   if(card.gold&&!reduced){const px=-185+360*clamp(t/.68);if(t<.7){sc.line(px,-77,px+13,-77,'#fff4b7',2);sc.oval(px+6,-77,2,4,'#fffce9');}}
   g.restore();
 }
 function banner(sc,words,small,t,y){
   const g=sc.g;g.save();g.globalAlpha*=clamp(t/.16)*clamp((3.4-t)/.28);
   g.translate(0,sc.motionPreference.matches?0:-12*(1-clamp(t/.24))**2);
   sc.box(46,y,484,54,10,'#182e35f0',sc.gold,2);sc.txt(words,288,y+18,19,'#fff4d2','center',450);
   sc.txt(small,288,y+39,13,'#f2e2be','center',445);g.restore();
 }
 function postcards(sc,e,t){
   const g=sc.g,im=sc.images[sc.s.route.theme],quiet=sc.motionPreference.matches;
   const count=quiet?4:23;
   for(let i=0;i<count;i++){
     const id=(e.serial*41+i*127)%577,dt=t-(i%8)*.12;if(dt<0)continue;
     const drift=Math.sin(dt*2.3+i)*28,x=quiet?76+i*143:id+drift,y=quiet?475: -52+dt*(142+(i*29)%113);
     g.save();g.translate(x,y);g.rotate(quiet?.09*(i-1):Math.sin(dt*1.8+i)*.58);g.globalAlpha*=clamp(dt*4)*clamp((e.duration-t)*3);
     sc.box(-29,-20,58,40,2,'#fff6e0','#b29366',1.4);
     if(i%3!==1&&im?.naturalWidth){g.drawImage(im,-26,-17,52,29);sc.txt(sc.s.route.code,0,16,6,sc.ink,'center',48);}
     else{sc.line(0,-14,0,15,'#b6a585',1);sc.box(16,-15,8,9,1,sc.gold,sc.ink,.7);for(let j=0;j<3;j++)sc.line(4,1+4*j,23,1+4*j,'#9b9b8d',.7);}
     g.restore();
   }
   if(t<2.2)banner(sc,sc.l('POSTCARD SHOWER','MƯA BƯU THIẾP'),(e.community?sc.l('Room likes','Tim cả phòng'):e.name)+' · '+sc.cityName(),t,323);
 }
 function overlay(sc){
   const s=sc.s;
   if(s.roomPostcards)postcards(sc,s.roomPostcards,sc.now-s.roomPostcards.start);
   if(!['boarding','last','final'].includes(s.phase))return;
   const cards=[s.card,s.partnerCard].filter(c=>age(sc,c)>=0&&age(sc,c)<(c?.gold?1.95:1.42));
   cards.forEach((c,i)=>receipt(sc,c,age(sc,c),cards.length===1?288:146+i*284,cards.length===1?1:.65));
   const e=s.shown;
   if(e?.action==='postcards'&&!s.roomPostcards)postcards(sc,e,sc.now-e.start);
   else if(sc.elapsed<3.4&&['last','final'].includes(s.phase))banner(sc,s.phase==='last'?sc.l('LAST CALL','GỌI KHÁCH LẦN CUỐI'):sc.l('GATE CLOSING','SẮP ĐÓNG CỬA'),s.route.flight+' · '+sc.cityName()+' · '+sc.l('GATE','CỬA')+' '+s.route.gate,sc.elapsed,310);
 }
 return {impact,overlay,paper};
})();
