'use strict';
const RealmFlight=(()=>{
  // Half-widths are measured on each painted deck at the forward, middle and aft standing rows.
  const decks={
    rocket:{ends:[185,756],widths:[71,75,71],cols:4,color:'#ffb45c',mark:'engine'},
    starship:{ends:[249,742],widths:[83,122,88],cols:5,color:'#64f8ec',mark:'circuit'},
    saucer:{ends:[166,844],widths:[82,177,92],cols:6,color:'#f3aef7',mark:'pearl'},
    ion:{ends:[193,750],widths:[77,89,82],cols:4,color:'#a0e8ff',mark:'ice'},
    portal:{ends:[320,666],widths:[91,178,102],cols:7,color:'#94ffce',mark:'seal'},
    sword:{ends:[198,740],widths:[49,106,162],cols:6,color:'#bdeaff',mark:'blade'},
    cloud:{ends:[216,804],widths:[83,148,97],cols:6,color:'#ffd5ae',mark:'silk'},
    crane:{ends:[277,770],widths:[78,95,84],cols:4,color:'#a1f2bf',mark:'feather'}
  };
  const tau=Math.PI*2;
  const clamp=(v,lo=0,hi=1)=>Math.min(hi,Math.max(lo,v));
  const ease=v=>{v=clamp(v);return v*v*(3-2*v);};
  function rank(s,p){return s.first===p.id?3:p.gold?2:p.paid?1:0;}
  function layout(kind,seats,first){
    if(!seats.length)return [];
    const cfg=decks[kind],state={first};
    const sorted=seats.map((p,index)=>({p,index,level:rank(state,p)})).sort((a,b)=>b.level-a.level||a.index-b.index);
    const n=sorted.length,front=Math.max(252,cfg.ends[0]),span=cfg.ends[1]-front,dense=n>24;
    const limit=n<=3?2:n<10?3:cfg.cols;
    const gap=dense?32:46;
    const half=u=>{const a=cfg.widths,i=u<.5?0:1;return a[i]+(a[i+1]-a[i])*(u*2-i);};
    const start=n<9?.27:0,end=n<9?.72:1;
    let rows=Math.max(1,Math.ceil(n/limit)),slots;
    do{
      slots=Array.from({length:rows},(_,i)=>{
        const u=rows===1?.48:start+(end-start)*i/(rows-1);
        const width=half(u);
        const cap=i===0&&sorted[0].level===3?1:Math.min(limit,Math.max(1,Math.floor(2*width/gap)));
        return {y:front+u*span,cap,width};
      });
      if(slots.reduce((sum,r)=>sum+r.cap,0)>=n)break;
      rows++;
    }while(rows<=n);
    const result=[];let at=0;
    for(const row of slots){
      const count=Math.min(row.cap,n-at);if(!count)break;
      const step=Math.min(dense?51:82,2*row.width/Math.max(1,count));
      const z=Math.min(n<7?1.50:n<16?1.12:.90,step/43,rows===1?2:(span*(end-start)/(rows-1)-14)/47);
      const columns=Array.from({length:count},(_,i)=>i-(count-1)/2).sort((a,b)=>Math.abs(a)-Math.abs(b)||a-b);
      for(const column of columns){result.push({...sorted[at++],x:288+column*step,y:row.y,z,step});}
    }
    return result;
  }
  function aura(sc,x,y,r,level,phase){
    if(!level)return;
    const g=sc.g,style=decks[sc.space.kind],c=level===3?'#ffe59a':level===2?style.color:sc.space.trim;
    g.save();g.translate(x,y);g.scale(r,r);
    sc.oval(0,0,1.16,.87,c+(level===3?'65':level===2?'46':'28'));
    g.lineWidth=level===3?.10:.065;g.strokeStyle=c;g.beginPath();
    g.ellipse(0,0,.99,.73,0,0,tau);g.stroke();
    if(level>=2){
      // Rising sword qi, ion plumes or silk streamers frame the standing body.
      const glow=g.createLinearGradient(0,.5,0,-2.6);glow.addColorStop(0,c+'78');glow.addColorStop(.56,c+'44');glow.addColorStop(1,c+'00');
      for(const side of [-1,1]){
        g.beginPath();g.moveTo(side*.48,.52);
        const sway=.16*Math.sin(phase*1.65+side);
        g.bezierCurveTo(side*1.5,-.16,side*(.63+sway),-1.15,side*(.86+sway),level===3?-2.7:-2.05);
        g.bezierCurveTo(side*.45,-1.24,side*.99,-.29,side*.48,.52);
        g.fillStyle=glow;g.fill();
      }
      if(level===3){g.beginPath();g.ellipse(0,.03,1.30,.87,0,phase*.60,phase*.60+4.4);g.lineWidth=.07;g.strokeStyle='#fff5c8';g.stroke();}

      for(let i=0;i<(level===3?6:3);i++){
        const a=phase*.6+i*tau/(level===3?6:3),px=Math.cos(a)*1.11,py=Math.sin(a)*.84;
        g.save();g.translate(px,py);g.rotate(a);
        switch(style.mark){
          case 'blade':sc.poly([[-.11,0],[.24,-.058],[.43,0],[.24,.058]],c);break;
          case 'feather':case 'silk':g.rotate(.5);sc.oval(.12,0,.22,.055,c);break;
          case 'seal':case 'circuit':sc.line(-.12,-.12,.13,-.12,c,.06);sc.line(.13,-.12,.13,.1,c,.06);break;
          case 'ice':sc.poly([[0,-.16],[.09,0],[0,.16],[-.09,0]],c);break;
          case 'engine':sc.poly([[-.08,-.08],[.31,0],[-.08,.08]],c);break;
          default:sc.oval(0,0,.11,.11,c);
        }
        g.restore();
      }
    }
    g.restore();
  }
  const necks={
  "rocket": [
    0.53,
    0.143,
    0.216
  ],
  "starship": [
    0.508,
    0.137,
    0.217
  ],
  "saucer": [
    0.524,
    0.145,
    0.224
  ],
  "ion": [
    0.5,
    0.146,
    0.217
  ],
  "portal": [
    0.559,
    0.18,
    0.22
  ],
  "sword": [
    0.607,
    0.187,
    0.22
  ],
  "cloud": [
    0.599,
    0.181,
    0.219
  ],
  "crane": [
    0.58,
    0.18,
    0.218
  ]
};
  function rider(sc,p,x,y,z,level,phase,tagWidth=110,tagSize=12){
    const g=sc.g,k=sc.space,hash=sc.hash(p.id),im=sc.art.riders;
    const h=43*z,w=h*(im.naturalWidth/4)/im.naturalHeight;
    const angle=Math.sin(phase*.9)*.014;
    aura(sc,x,y+6*z,19*z,level,phase);
    g.save();g.translate(x,y);g.rotate(angle);
    sc.oval(2*z,7*z,12*z,3.8*z,'#151f2966');
    g.save();if(hash%2)g.scale(-1,1);
    const sw=im.naturalWidth/4,variant=(hash%4)*sw;
    const [u,v,radius]=necks[k.kind];
    // Exclude the painted crown above the avatar socket on all four costume variants.
    const crop=v*.72;
    g.drawImage(im,variant,im.naturalHeight*crop,sw,im.naturalHeight*(1-crop),-w/2,9*z-h+h*crop,w,h*(1-crop));g.restore();
    const hx=((hash%2?1-u:u)-.5)*w,hy=9*z-h+h*v;
    sc.head(p,hx,hy,h*radius);

    g.restore();sc.nameplate(p,x,y+hy-h*radius-3,tagWidth,tagSize,level===3);
  }
  function fit(ctx,img,x,y,w,h){
    const r=Math.max(w/img.naturalWidth,h/img.naturalHeight),sw=w/r,sh=h/r;
    ctx.drawImage(img,(img.naturalWidth-sw)/2,(img.naturalHeight-sh)/2,sw,sh,x,y,w,h);
  }
  function header(sc,title,sub){
    sc.grad(0,0,576,127,'#071420ec','#07142000');
    sc.txt(sub.toUpperCase(),28,27,13,sc.space.trim,'left',517,gameTypeface,700);
    sc.txt(title,27,61,29,'#fff6df','left',517,gameTypeface,700);
  }
  function ribbon(sc,p,title,detail){
    sc.grad(0,900,576,124,'#09162200','#091622eb');
    if(p){sc.head(p,48,965,19);sc.txt(title,81,955,19,'#fff6dc','left',463);sc.txt(detail,81,982,14,sc.space.trim,'left',462);}
    else sc.txt(detail,288,971,17,'#ffedc7','center',520);
  }
  function deck(sc){
    const s=sc.s,k=sc.space,g=sc.g,local=sc.c.lang==='vi',vip=!!s.vip,t=sc.t;
    const entry=s.phase==='cabin'?sc.elapsed:5;
    const camera=1+.12*ease(entry/2.5);
    g.save();g.translate(288,512);if(!sc.motionPreference?.matches)g.rotate(.004*Math.sin(t*.41));g.scale(camera,camera);g.translate(-288,-512);
    g.drawImage(sc.art.deck,0,0,576,1024);
    const seats=layout(k.kind,s.seats,s.first);
    const focus=s.phase==='premium'?seats.filter(o=>o.level>0):seats;
    const current=focus.length?focus[Math.floor(sc.elapsed/2.9)%focus.length]:null;
    for(const o of seats){
      const entrance=ease((entry*1.6-o.index*.012)/.95);
      const y=o.y+(1-entrance)*22;
      g.save();g.globalAlpha=.45+.55*entrance;
      const tagWidth=seats.length===1?130:Math.min(seats.length<=8?98:78,o.step-2);
      rider(sc,o.p,o.x,y,o.z,o.level,t+o.index*.7,tagWidth,seats.length>24?9:11);
      g.restore();
    }
    g.restore();
    header(sc,local?k.craft:k.craftEn,sc.cityName()+'  ·  '+s.seats.length+' '+sc.l('PASSENGERS','HÀNH KHÁCH'));
    if(current){
      const label=current.level===3?k.flightTerms[local?4:5]:current.level===2?sc.l('GOLDEN BOARDING PASS','Vé vàng'):current.level===1?sc.l('BUSINESS','Thương gia'):sc.l('ECONOMY','Phổ thông');
      ribbon(sc,current.p,current.p.name,label+'   ·   '+current.p.seat+(vip?'   ·   '+sc.l('PRIVATE JET','Chuyến riêng'):''));
    }
    if(s.phase==='arrived')sc.arrival();
    sc.bubble(true);
  }
  function unit(sc,x,y,size,tilt,opacity=1,facing=1){
    const g=sc.g,im=sc.art.escort,ratio=im.naturalWidth/im.naturalHeight;
    const w=ratio>1?size:size*ratio,h=ratio>1?size/ratio:size;
    g.save();g.translate(x,y);g.rotate(tilt);g.scale(facing,1);g.globalAlpha*=opacity;
    g.drawImage(im,-w/2,-h/2,w,h);g.restore();
  }
  function trail(sc,x,y,width,t,phase){
    const g=sc.g;g.save();g.lineCap='round';
    for(let j=0;j<2;j++){g.beginPath();g.moveTo(x,y+j*3);
      g.quadraticCurveTo(x+width*.45,y+11*Math.sin(t*1.8+phase+j),x+width,y+12+j*4);
      g.lineWidth=j?1.2:3.3;g.strokeStyle=sc.space.trim+(j?'a0':'74');g.stroke();}
    g.restore();
  }
  function convoy(sc,event,t){
    const k=sc.space,g=sc.g,terms=k.flightTerms,local=sc.c.lang==='vi';
    const arrive=ease(t/1.55),leave=ease((t-3.65)/2.05);
    const dx=(1-arrive)*660-leave*745;
    const curved=k.kind==='portal'||k.kind==='cloud'||k.kind==='saucer';
    g.save();g.beginPath();g.rect(0,723,576,229);g.clip();
    sc.grad(0,752,576,178,k.ink+'00',k.ink+'b5');
    for(const [i,[cx,cy,size]] of [[84,823,91],[193,790,66],[302,844,132],[411,787,73],[495,843,87]].entries()){
      const x=cx+dx,y=cy+Math.sin(t*2+i)*6+(curved?12*Math.sin(i*1.34+t*.65):0);
      trail(sc,x+size*.13,y+size*.10,size*.67,t,i);
      if(i===2&&k.kind==='sword'){
        const hero=sc.s.seats.find(p=>p.id===event.id)||{id:event.id||'guest',name:event.name};
        const im=sc.art.craft,w=163,h=w*im.naturalHeight/im.naturalWidth;
        g.drawImage(im,x-w/2,y-h*.34,w,h);rider(sc,hero,x,y-7,1.13,2,t);
      }else unit(sc,x,y,size,.035*Math.sin(t+i));
    }
    g.restore();
    sc.box(50,911,476,34,10,k.ink+'eb',k.trim,1.1);
    sc.txt(terms[local?0:1]+'   ·   '+event.name,288,928,16,sc.cream,'center',452);
  }
  function fireworks(sc){
    const s=sc.s,p=s.seats[0];if(!p)return;
    const k=sc.space,g=sc.g,local=sc.c.lang==='vi',depart=s.phase==='closed';
    const t=sc.elapsed+(depart?0:s.phase==='cabin'?17:s.phase==='premium'?25:33);
    const joined=ease((t-1)/4),travel=ease((t-7)/6),heroX=288+Math.sin(t*.48)*12*travel,heroY=582-66*travel;
    fit(g,sc.art.festival,-8+6*Math.sin(t*.22),-20+10*Math.sin(t*.18),592,1060);
    sc.grad(0,270,576,754,'#0c192200',k.ink+'66');
    const band=k.kind==='rocket'||k.kind==='ion',num=k.kind==='portal'?8:k.kind==='sword'?10:7;
    const members=[];
    for(let i=0;i<num;i++){
      const a=t*(band?.13:.29)+i*tau/num;
      const px=band?heroX+(i%2?1:-1)*(85+Math.floor(i/2)*34):heroX+(180+25*Math.sin(t*.33))*Math.cos(a);
      const py=band?heroY-230+Math.floor(i/2)*118+Math.sin(t+i)*15:heroY-10+216*Math.sin(a);
      const z=clamp((py-heroY+240)/470);
      members.push({x:px+(1-joined)*(px<288?-375:375),y:py+(1-joined)*(i%2?80:-160),size:62+57*z,tilt:.08*Math.sin(a),facing:band?(px>heroX?-1:1):Math.cos(a)>0?-1:1});
    }
    function escort(o){trail(sc,o.x+o.size*.12,o.y+o.size*.15,o.size*.59,t,o.y);unit(sc,o.x,o.y,o.size,o.tilt,1,o.facing);}
    members.filter(o=>o.y<heroY).forEach(escort);
    const im=sc.art.craft,w=Math.min(300,211*im.naturalWidth/im.naturalHeight),h=w*im.naturalHeight/im.naturalWidth;
    const platformY=heroY+13, cy=platformY-h*(k.kind==='portal'?.68:k.kind==='rocket'?.30:.39);
    g.drawImage(im,heroX-w/2,cy,w,h);
    if(k.family==='stars'){
      // In the open command hatch the guest stays inside their vehicle.
      const hatchY=cy+h*(k.kind==='rocket'?.47:.44);
      aura(sc,heroX,hatchY,32,3,t);sc.oval(heroX,hatchY,26,24,k.ink);
      sc.head(p,heroX,hatchY,20);sc.nameplate(p,heroX,hatchY-24,150,14,true);
    }else rider(sc,p,heroX,platformY-4,1.88,3,t);

    members.filter(o=>o.y>=heroY).sort((a,b)=>a.y-b.y).forEach(escort);
    for(let i=0;i<4;i++){
      const age=(t*.39+i*.29)%1,ox=61+(i*147)%455,oy=143+i%2*96;
      g.save();g.globalAlpha=(1-age)*.8;
      for(let j=0;j<12;j++){const a=j*tau/12+i,rad=(1-(1-age)**2)*(34+i*5);
        const x=ox+Math.cos(a)*rad,y=oy+Math.sin(a)*rad+age*age*19;
        if(k.kind==='sword'||k.kind==='ion')sc.line(x,y,x-Math.cos(a)*9,y-Math.sin(a)*9,k.trim,2);
        else sc.oval(x,y,2.1,2.1,j%3?k.trim:'#fff3cb');
      }g.restore();
    }
    if(depart&&t<1.0){g.save();g.globalAlpha=1-ease(t);sc.box(0,0,576,1024,0,k.ink);g.restore();}
    header(sc,k.flightTerms[local?2:3],sc.cityName());
    ribbon(sc,p,p.name,k.flightTerms[local?0:1]);
    if(s.phase==='arrived')sc.arrival();
    sc.bubble(true);
  }
  return {deck,layout,convoy,fireworks};
})();
