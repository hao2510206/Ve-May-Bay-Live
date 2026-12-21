'use strict';
const FlightMotion=(()=>{
  const tau=2*Math.PI;
  const decks={
    stars:{ink:'#aadfff',wake:'#66d9ff',hazards:[['Orbital debris ahead','Mảnh vỡ phía trước'],['Crossing an ion stream','Đang vượt dòng ion']]},
    immortals:{ink:'#fff2cb',wake:'#a9f1dd',hazards:[['Rock spire ahead','Đỉnh đá chắn đường'],['Crossing a spirit vortex','Đang vượt xoáy linh khí']]},
    earth:{ink:'#f0faff',wake:'#b7e6ff',hazards:[['Storm cell ahead','Vùng giông phía trước'],['Strong crosswind','Gió ngang mạnh']]}
  };
  const clamp=(v,lo=0,hi=1)=>Math.max(lo,Math.min(hi,v));
  function state(sc){
    const s=sc.s,early=s.phase==='closed'&&s.vip?.kind==='fireworks'&&sc.space.family&&sc.elapsed>8;
    if(!early&&!['cabin','premium'].includes(s.phase))return null;
    const trip=early?null:s.flightMotion,time=trip?Math.max(0,sc.now-trip.start):Math.max(0,sc.elapsed-(early?8:0));
    const age=trip?.incident?time-trip.incident.at:-1;
    return {time,seed:trip?.seed??s.round,palette:decks[sc.space.family]||decks.earth,
      reduced:!!sc.motionPreference?.matches,incident:age>=0&&age<4.5?age:-1,variant:trip?.incident?.variant||0};
  }
  function camera(sc,m){
    if(m.reduced)return;
    const t=m.time,extra=m.incident>=0&&m.incident<2.8?Math.sin(m.incident*Math.PI/2.8)*1.3:0;
    const amount=(1+extra)*clamp(t/.5);
    const x=(.80*Math.sin(t*10.1)+.35*Math.sin(t*21.3))*amount;
    const y=(.57*Math.sin(t*13.7)+.24*Math.cos(t*17.9))*amount;
    sc.g.translate(288+x,512+y);sc.g.scale(1.009,1.009);sc.g.translate(-288,-512);
  }
  function wind(sc,m){
    if(m.reduced)return;
    const g=sc.g,family=sc.space.family,seed=m.seed%101,t=m.time;
    const speed=family==='stars'?1.26:family==='immortals'?1.07:.94;
    const tint=family==='immortals'?sc.space.trim:m.palette.wake;
    g.save();g.lineCap='round';
    // Two depths sweep past the outside edges. Project away from the same vanishing point.
    for(let i=0;i<46;i++){
      const near=i%3===0,side=i%2?-1:1,phase=((seed*.17+i*.61803+t*speed*(near?.74:.39))%1);
      const depth=phase*phase,spread=168+(i*41+seed)%108;
      const x=288+side*(spread+depth*(near?144:90)),y=-120+1120*depth+i%3*22;
      const length=(near?53:28)*(1+depth*.72);
      g.globalAlpha=(near?.72:.43)*Math.sin(Math.PI*phase)*clamp(t*2);
      sc.line(x,y,x+side*length*.12,y+length,i%4?m.palette.ink:tint,near?2.3:1.3);
    }
    for(let i=0;i<6;i++){
      const side=i%2?1:-1,phase=(t*.32+i*.167+seed*.043)%1;
      const x=side>0?499+i%3*17:77-i%3*17,y=-129+phase*1245;
      g.globalAlpha=.52*Math.sin(phase*Math.PI);
      g.beginPath();g.moveTo(x,y);g.bezierCurveTo(x+side*8,y+48,x+side*25,y+78,x+side*56,y+136);
      g.lineWidth=family==='stars'?2.4:3;g.strokeStyle=tint;g.stroke();
    }
    g.restore();
  }
  function alert(sc,m){
    if(m.incident<0)return;
    const t=m.incident,cleared=t>=2.8,local=sc.c.lang==='vi',g=sc.g;
    const rgb=cleared?'115,227,190':'252,97,82',color=cleared?'#a2f1cc':'#ffba9f';
    g.save();g.globalAlpha=clamp(t/.22)*clamp((4.5-t)/.40);
    const pulse=m.reduced?.29:cleared?.22:.30+.23*Math.cos(t*tau/1.45);
    for(const sign of [-1,1]){
      const outer=sign===1?576:0,inner=outer-sign*78;
      const grad=g.createLinearGradient(outer,0,inner,0);grad.addColorStop(0,'rgba('+rgb+','+pulse+')');grad.addColorStop(1,'rgba('+rgb+',0)');
      g.fillStyle=grad;g.fillRect(Math.min(outer,inner),0,78,1024);
    }
    if(!cleared&&!m.reduced){
      const u=clamp((t-.15)/2.3),family=sc.space.family;
      g.save();g.translate(449+145*u*u,80+890*u*u);g.scale(.25+1.45*u,.25+1.45*u);g.rotate(u*.8);
      if(family==='stars'||family==='immortals'&&!m.variant){
        sc.poly([[-20,-8],[-9,-19],[12,-16],[20,2],[7,17],[-15,12]],family==='stars'?'#616579':'#718e7c');
        sc.poly([[-20,-8],[-9,-19],[12,-16],[4,-3]],family==='stars'?'#a5a2ae':'#b3c3a3');
        sc.line(4,-3,7,17,'#414951',1.4);
      }else{
        for(let n=0;n<3;n++){g.beginPath();g.ellipse(n*2,5*n,29-n*6,11-n*2,-.3,t*.9+n,t*.9+n+4.7);g.strokeStyle=n?'#e4f2f3ad':'#7f929dcb';g.lineWidth=3;g.stroke();}
      }
      g.restore();
    }
    const label=cleared?(local?'Đã vượt qua · Tiếp tục hành trình':'All clear · Continuing on course'):m.palette.hazards[m.variant][local?1:0];
    const x=84,y=862,w=408,h=38;
    sc.box(x,y,w,h,12,cleared?'#163a34f0':'#512c32f0',color,1.2);
    if(cleared){sc.line(x+16,y+19,x+20,y+23,color,2);sc.line(x+20,y+23,x+29,y+13,color,2);}
    else {sc.poly([[x+13,y+26],[x+22,y+10],[x+31,y+26]],color);sc.txt('!',x+22,y+21,12,'#542a28','center',9);}
    sc.txt(label,294,y+19,17,'#fff5e8','center',351);sc.chatObstacles.push({x,y,w,h});
    g.restore();
  }
  return {state,camera,wind,alert};
})();
