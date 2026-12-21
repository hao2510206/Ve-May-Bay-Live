const {app,BrowserWindow,ipcMain,screen,dialog,shell,protocol}=require('electron');
const path=require('node:path'),fs=require('node:fs');
const {Flight,settings,effects,routes}=require('./engine.cjs');
const catalog=require('./gifts.json'),lines=require('./dialogue.json');
const {receiver}=require('./live.cjs'),speech=require('./piper.cjs').createSpeech();
// The display name can change independently of existing settings, passports and window positions.
const profileDir=app.commandLine.getSwitchValue('user-data-dir')||path.join(app.getPath('appData'),'Gate Live Studio');
fs.mkdirSync(profileDir,{recursive:true});
app.setPath('userData',path.resolve(profileDir));
app.setName('Vé Máy Bay Live');
app.commandLine.appendSwitch('autoplay-policy','no-user-gesture-required');
app.commandLine.appendSwitch('disable-renderer-backgrounding');
protocol.registerSchemesAsPrivileged([{scheme:'gate-art',privileges:{standard:true,secure:true}}]);
const templates=require('./templates.cjs')(profileDir);
function resolvedSettings(value){
 const next=settings(value), row=templates.find(value.customId);
 if(row && row.base===next.space)Object.assign(next,{customId:row.id,customRev:row.rev,customName:row.name,customParts:row.parts});
 return next;
}
const file=k=>path.join(app.getPath('userData'),k+'.json');
function read(k,d){try{return JSON.parse(fs.readFileSync(file(k),'utf8'));}catch{return d;}}
function save(k,data){fs.mkdirSync(app.getPath('userData'),{recursive:true});fs.writeFileSync(file(k)+'.tmp',JSON.stringify(data));fs.renameSync(file(k)+'.tmp',file(k));}
let config=resolvedSettings(read('settings',{})),panel,output,status='Chưa kết nối',liveMode=false,demo=false,session=0;
const loadedHistory=read('passports',{});let actualHistory=new Map(Object.entries(loadedHistory));
const money=new Map(catalog.map(g=>[g.id,g.coins]));
const send=(w,k,v)=>{if(w&&!w.isDestroyed())w.webContents.send(k,v)};
const emit=(k,v)=>{send(panel,k,v);send(output,k,v)};
let lastTickTime=Date.now(),caption=null,spoken=null,autoRandom=false,randomDue=0,serial=0;
const GateSpaces=require('./spaces.js');
const voiceIndex=new Map();
function cueFor(key,player){
 const route=engine.route,kit=GateSpaces.get(config.space,route.code);
 const arrival=key===route.code;
 const actualKey=key;
 const choices=arrival?[GateSpaces.arrivalLine(lines,route,kit)].filter(Boolean):lines.filter(q=>q.key===actualKey);
 const variants=[choices.filter(q=>q.realm===kit.id),choices.filter(q=>kit.duo&&q.realm==='duo'),choices.filter(q=>kit.family&&q.realm===kit.family),choices.filter(q=>!kit.family&&['welcome','last','depart','advisory'].includes(key)&&q.realm==='duo'),choices.filter(q=>!q.realm),choices.filter(q=>q.key==='advisory'),arrival?choices:[]].find(group=>group.length);
 if(!variants)return;
 const slot=kit.id+'/'+actualKey,i=voiceIndex.get(slot)||0,line=variants[i%variants.length];voiceIndex.set(slot,i+1);
 const name=config.readNames&&player?GateSpaces.speechName(player.name):'';
 const guest=name?{id:player.id,name}:null;
 if(line.arrival)spoken=null;
 caption={id:line.id,guest,at:engine.now,until:engine.now+(line.arrival?12:4),round:engine.round};
 send(panel,'cue',{key:line.key,id:line.id,guest,round:engine.round,route:{city:route.city,cityVi:route.cityVi,flight:route.flight,gate:route.gate,alternateView:route.alternateView,viewLabel:route.viewLabel,viewLabelEn:route.viewLabelEn},duo:!!kit.duo});
}
const engine=new Flight(config,(k,v,player)=>{if(k==='cue'){cueFor(v,player);return;}if(k==='reset'){caption=null;spoken=null;}if(k==='saveHistory'){if(liveMode)save('passports',Object.fromEntries(actualHistory));}else send(panel,k,v);});
const live=receiver(v=>{status=v;send(panel,'status',v)},e=>{if(!liveMode)return;
 if(e.coins==null)e.coins=money.get(e.giftId)??null;
 engine.receive(e);});
const prefs={preload:path.join(__dirname,'bridge.cjs'),sandbox:true,nodeIntegration:false,contextIsolation:true,backgroundThrottling:false};
function protect(w){w.removeMenu();w.webContents.setWindowOpenHandler(()=>({action:'deny'}));w.webContents.on('will-navigate',e=>e.preventDefault());}
function state(){return {...engine.snapshot(),sampledAt:lastTickTime,caption:spoken&&config.voice&&spoken.lang===config.lang&&spoken.round===engine.round&&engine.now<spoken.until?spoken:caption,autoRandom};}
function sync(){emit('state',state());}
function mode(real){autoRandom=false;engine.stop();demo=false;liveMode=real;session++;engine.history=real?actualHistory:new Map();engine.test=!real;engine.logs=[];sync();}
function applyConfig(value){
 const next=resolvedSettings(value),oldRoute=engine.route,oldSpace=config.space;
 if(next.readNames!==config.readNames||next.lang!==config.lang){spoken=null;caption=null;}
 save('settings',next);
 config=next;engine.applySettings(next);emit('config',config);
 if(oldRoute!==engine.route||oldSpace!==config.space){
   caption=null;spoken=null;emit('reset');
   if(engine.phase!=='idle'&&GateSpaces.get(config.space,engine.route.code).family)
     cueFor(engine.phase==='arrived'?engine.route.code:engine.phase==='closed'?'depart':['cabin','premium'].includes(engine.phase)?'cruise':'welcome');
 }
 sync();
 return config;
}
async function openOutput(){
 const position=read('position',{}),display=screen.getAllDisplays().find(d=>d.id===position.display)||screen.getDisplayMatching(panel.getBounds());
 if(!output){const a=display.workArea;
 output=new BrowserWindow({title:'Vé Máy Bay Live – Cửa sổ phát',show:false,useContentSize:true,resizable:false,maximizable:false,fullscreenable:false,enableLargerThanScreen:true,
 x:Math.max(a.x-20,Math.min(position.x??a.x+30,a.x+a.width-100)),y:Math.max(a.y,Math.min(position.y??a.y+28,a.y+a.height-45)),icon:path.join(__dirname,'assets/gate.ico'),webPreferences:prefs});protect(output);
 output.on('close',()=>{const [x,y]=output.getPosition();save('position',{x,y,display:screen.getDisplayMatching(output.getBounds()).id});});output.on('closed',()=>{output=null;send(panel,'window',false)});
 await output.loadFile('out.html');}
 const w=output,s=screen.getDisplayMatching(w.getBounds()).scaleFactor;w.setContentSize(Math.round(config.w/s),Math.round(config.h/s));w.show();emit('config',config);sync();send(panel,'window',true);
 await new Promise(r=>setTimeout(r,220));if(w.isDestroyed())return 'Cửa sổ đã đóng';
 const measured=await w.webContents.executeJavaScript('JSON.stringify([document.querySelector("canvas").width,document.querySelector("canvas").height])');
 const canvas=JSON.parse(measured),actual=w.getContentSize().map(n=>Math.round(n*s));
 return (actual[0]===config.w&&actual[1]===config.h&&canvas[0]===config.w&&canvas[1]===config.h?'Đã mở':'Kích thước thực tế khác cấu hình')+' · '+actual.join(' × ')+' px · canvas '+canvas.join(' × ');}
let demoIndex=0;
const names=['Minh Anh','Luna','Noah','An Nhiên','Sky','Mia','Khánh Linh','Leo','Mai','Oliver','Jade','Hải Đăng','Sora','Hana','Milo','Alex','Bảo An','Kim','Iris','Nắng'];
function demoEvent(){const i=demoIndex++,name=names[i%names.length]+(i>=names.length?' '+(1+Math.floor(i/names.length)):'');
 const e={type:'comment',id:'demo:'+i,name,count:1};engine.receive({...e,type:'chat',text:'me'});
 if(i%3===1)engine.receive({...e,type:'gift',giftId:5655,coins:1,count:[3,5,10,1][Math.floor(i/3)%4]});}
const sample=a=>a[Math.floor(Math.random()*a.length)];
const surnames=['Nguyễn','Trần','Phạm','Lê','Đỗ','Đặng','Võ','Trịnh','Bùi','Hoàng'];
function testRoom(){
 if(liveMode)throw Error('Hãy ngắt LIVE trước khi thử hành khách.');
 if(engine.vip)throw Error('Chuyến riêng đang diễn ra. Khách sẽ trở lại quầy sau khi hạ cánh.');
 if(engine.phase==='idle')engine.start();
 if(!['boarding','last','final'].includes(engine.phase))throw Error('Chờ chuyến kế tiếp để thử tại quầy.');
}
function randomGuest(paid=Math.random()<.32,useRules=false){
 const id='trial:'+ ++serial;
 const name=Math.random()<.62?sample(surnames)+' '+sample(['Minh Anh','An Nhiên','Khánh Linh','Hải Đăng','Bảo An','Mai Anh','Gia Huy','Ngọc Hà','Tuấn Kiệt','Thanh Vy']):
 sample(['Luna','Oliver','Mia','Isabel','Alex','Hana','Noah','Zoe','Ethan','Theo'])+' '+sample(['Lee','Park','Cruz','Reyes','Lane','Rossi','Brooks','Tan']);
 const guest={id,name,count:1,type:'member'};
 // Bulk loading tests the boarding animation even when the operator disabled the member rule.
 if(useRules){const join=sample(['member','chat']);engine.receive({...guest,type:join,text:'ME'});}else engine.ensure(guest);
 if(paid)engine.receive({...guest,type:'gift',giftId:5655,count:sample([1,1,3,5,10]),coins:1});
 return guest;
}
function fillFlight(){
 testRoom();autoRandom=false;
 const remaining=Math.max(0,config.capacity-engine.seats.length);
 const toAdd=Math.max(0,remaining-engine.wait.length);
 for(let n=0;n<toAdd;n++){
   const guest=randomGuest(false),p=engine.find(guest.id);
   if(n%3===0){p.paid=true;p.coins=n===0?10:1+Math.floor(Math.random()*6);p.roses=p.coins;}
 }
 // Seed the waiting room with checked tickets. Keep the last two customers at the counter for the full check-in animation.
 const seed=Math.max(0,remaining-2);
 for(let n=0;n<seed;n++)engine.board(true);
 if(engine.phase!=='boarding'&&remaining>0){engine.phase='boarding';engine.elapsed=0;}
 engine.nextBoard=Math.max(engine.now+.25,engine.card?engine.card.at+3.12:0);
 engine.log('Thử đủ khách · '+seed+' khách bố trí sẵn, còn '+(remaining-seed)+' vé tại quầy');sync();
 return 'Đã chuẩn bị '+config.capacity+' khách · còn '+(remaining-seed)+' vé qua quầy';
}
function simulate(v){if(liveMode)throw Error('Hãy ngắt LIVE trước khi gửi sự kiện thử.');if(engine.phase==='idle')engine.start();
 const name=String(v.name||'Minh Anh').trim().slice(0,26)||'Minh Anh',type=String(v.type),giftId=Number(v.giftId);
 const typedId='test:'+name, matches=[...engine.wait,...engine.seats].filter(p=>p.name===name);
 const id=engine.find(typedId)||matches.length!==1?typedId:matches[0].id;
 engine.receive({type,giftId,name,id,text:String(v.text||''),coins:money.get(giftId)??null,count:Number(v.count)||1});sync();}
ipcMain.handle('gate',async(e,k,v)=>{
 const admin=e.sender===panel?.webContents;
 if(k==='init')return {config,state:state(),lines,...(admin?{catalog,effects,routes,status,liveMode,demo,window:!!output}:{})};
 if(!admin)throw Error('Thao tác chỉ dành cho bảng điều khiển');
 if(k==='templates')return templates.list();
 if(k==='deleteTemplate'){
   const row=templates.find(v?.id);
   if(!row||row.rev!==v.rev)throw Error('Mẫu đã thay đổi. Hãy mở lại thư viện.');
   if(config.customId===row.id)applyConfig({...config,space:row.base,customId:null});
   templates.remove(row);
   return config;
 }
 if(k==='saveTemplate'){
   const row=templates.save(v);
   if(config.customId===row.id)applyConfig(config);
   return row;
 }
 if(k==='useTemplate'){
   const row=templates.find(v);if(!row)throw Error('Không tìm thấy mẫu đã lưu.');
   return applyConfig({...config,space:row.base,customId:row.id});
 }
 if(k==='partReference'){
   const kit=GateSpaces.kits.find(kit=>kit.id===v?.base);
   if(!kit||!GateSpaces.parts(kit).includes(v.key))throw Error('Bộ phận không hợp lệ.');
   const bytes=await fs.promises.readFile(path.join(__dirname,GateSpaces.asset(kit,v.key)));
   return 'data:image/webp;base64,'+bytes.toString('base64');
 }
 if(k==='copyPrompt')return templates.copyPrompt(v);
 if(k==='openArtLibrary')return shell.openPath(path.join(__dirname,'Thu-vien-anh-Viet-Nam.html'));
 switch(k){
 case 'apply':return applyConfig(v);
 case 'start':engine.start();sync();return;
 case 'next':engine.advance();sync();return;
 case 'stop':autoRandom=false;demo=false;engine.stop();sync();return;
 case 'demo':if(liveMode)throw Error('Hãy ngắt LIVE trước khi chạy thử.');mode(false);demo=true;demoIndex=0;engine.start();for(let i=0;i<6;i++)demoEvent();engine.board();autoRandom=true;randomDue=engine.now+2;sync();return;
 case 'connect':require('./live.cjs').username(v);mode(true);engine.start();await live.start(v);sync();return;
 case 'disconnect':await live.stop();mode(false);return;
 case 'simulate':simulate(v);return;
 case 'random':if(!v){autoRandom=false;}else{testRoom();autoRandom=true;randomDue=0;}sync();return autoRandom;
 case 'batch':{testRoom();const n=Number.isInteger(v)&&v>=5&&v<=20?v:5+Math.floor(Math.random()*16);for(let i=0;i<n;i++)randomGuest();engine.log('Đã thêm '+n+' hành khách thử');sync();return n;}
 case 'fill':return fillFlight();
 case 'subtitle':{const line=lines.find(l=>l.id===v?.id);if(line&&v.round===engine.round&&v.lang===config.lang&&engine.phase!=='idle'){
 spoken={id:line.id,guest:config.readNames?v.guest:null,lang:v.lang,at:engine.now,until:engine.now+Math.min(12,Math.max(1.8,Number(v.duration)||3)),round:engine.round};sync();}return;}
 case 'effect':{if(liveMode)throw Error('Hãy ngắt LIVE trước khi thử hiệu ứng.');if(!Object.hasOwn(effects,v))throw Error('Hiệu ứng không hợp lệ');
 if(engine.vip)throw Error('Chờ chuyến riêng hạ cánh để thử hiệu ứng ở quầy.');
 if(engine.phase==='idle')engine.start();if(!['boarding','last','final'].includes(engine.phase))throw Error('Hãy thử tại quầy trong giai đoạn đón khách.');
 const p=engine.ensure({id:v==='economy'?'test:crew:'+engine.fxId+':'+engine.now:'test:crew',name:'Minh Anh'});if(v==='business')p.paid=false;
 if(v==='economy'){engine.nextBoard=engine.now;engine.board();}else engine.action(v,p);sync();return;}
 case 'output':return openOutput();
 case 'speak':{
   const en=v.lang==='en',requested=v.speaker;
   const who=Number.isInteger(requested)&&requested>=0&&requested<=(en?903:4)?requested:en?(config.englishVoice<0?301:config.englishVoice):config.speaker;
   return speech.synthesize({text:v.text,lang:en?'en':'vi',voice:'piper:'+who});
 }
 case 'backup':{const res=await dialog.showSaveDialog(panel,{defaultPath:'Vé Máy Bay Live.gate',filters:[{name:'Vé Máy Bay Live',extensions:['gate']}]});if(!res.canceled){fs.writeFileSync(res.filePath,JSON.stringify({kind:'GateLive',config,template:config.customId?templates.exportOne(templates.find(config.customId)):undefined,passports:Object.fromEntries(actualHistory)}));return 'Đã xuất sao lưu';}return 'Đã hủy';}
 case 'restore':{const r=await dialog.showOpenDialog(panel,{filters:[{name:'Vé Máy Bay Live',extensions:['gate']}]});if(r.canceled)return null;
 if(fs.statSync(r.filePaths[0]).size>180e6)throw Error('Bản sao lưu quá lớn');const x=JSON.parse(fs.readFileSync(r.filePaths[0],'utf8'));
 if(x.kind!=='GateLive'||!x.config)throw Error('Sai định dạng sao lưu');
 let restoredId=x.config.customId;
 if(x.template){
   const t=x.template, old=templates.find(t.id);
   const matches=old && old.base===t.base && old.name===t.name && (old.style||'')===(t.style||'') && JSON.stringify(old.partStyles||{})===JSON.stringify(t.partStyles||{}) && JSON.stringify(templates.exportOne(old).parts)===JSON.stringify(t.parts);
   if(!matches){
     let name=String(t.name||'Mẫu nhập').slice(0,50), suffix=1;
     const start=name;
     while(templates.list().some(r=>r.name.toLocaleLowerCase('vi')===name.toLocaleLowerCase('vi')))name=start+' ('+(++suffix)+')';
     restoredId=templates.save({base:t.base,name,parts:t.parts,style:t.style,partStyles:t.partStyles}).id;
   }
 }
 applyConfig({...config,...x.config,customId:restoredId});
 for(const [id,h] of Object.entries(x.passports||{})){if(Array.isArray(h?.stamps)&&Number.isInteger(h.flights))actualHistory.set(id,{flights:h.flights,stamps:h.stamps.filter(s=>routes.some(r=>r.code===s))});}
 save('passports',Object.fromEntries(actualHistory));return config;}
 }});
let interval;
app.whenReady().then(async()=>{
 protocol.handle('gate-art',request=>templates.image(request.url));
 panel=new BrowserWindow({title:'Vé Máy Bay Live',width:1240,height:840,icon:path.join(__dirname,'assets/gate.ico'),minWidth:820,minHeight:590,backgroundColor:'#101f22',webPreferences:prefs});protect(panel);engine.test=true;await panel.loadFile('panel.html');
 if(app.commandLine.hasSwitch('preview-sample01')){
   config=settings({...config,space:'sample01',lang:'vi',destination:'VN06',w:405,h:720,board:true,voice:false,music:0,boarding:900});
   engine.applySettings(config);emit('config',config);testRoom();
   for(let i=0;i<8;i++)randomGuest(i%2===1);
   await openOutput();autoRandom=true;randomDue=engine.now+5;
 }
 let previous=performance.now();interval=setInterval(()=>{const n=performance.now(),dt=Math.min(1,(n-previous)/1000);previous=n;lastTickTime=Date.now();
 engine.tick(dt);
 if(autoRandom&&!engine.vip&&['boarding','last','final'].includes(engine.phase)&&engine.now>=randomDue){if(engine.seats.length&&Math.random()<.24){
   const p=sample(engine.seats);engine.receive({id:p.id,name:p.name,type:'gift',giftId:5655,coins:1,count:sample([1,3,5,10])});
 }else randomGuest(Math.random()<.58,true);
 const riders=[...engine.wait,...engine.seats];if(riders.length&&Math.random()<.48){const rider=sample(riders);engine.receive({type:'chat',id:rider.id,name:rider.name,text:sample(config.lang==='vi'?['Mình muốn ngồi cạnh cửa sổ!','Xin chào cả chuyến bay 👋','Đến nơi nhớ chụp ảnh nhé!','Sẵn sàng cất cánh ✈️']:['Window seat please!','Hello everyone 👋','Ready for takeoff ✈️','See you there!'])});}
 randomDue=engine.now+1.4+Math.random()*2.4;}

 sync();},200);
 panel.on('closed',()=>{panel=null;app.quit()});
});
app.on('before-quit',()=>{clearInterval(interval);live.stop();speech.stop();});
app.on('window-all-closed',()=>app.quit());
