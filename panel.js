'use strict';
const $=id=>document.getElementById(id),call=(k,v)=>gate.call(k,v);
const notify=msg=>{if(!msg)return;const node=$('toast');node.textContent=msg;node.className='show';clearTimeout(notify.timer);notify.timer=setTimeout(()=>node.className='',3800);};
window.addEventListener('unhandledrejection',e=>{notify(String(e.reason?.message||e.reason).replace(/^Error invoking remote method.*?Error: /,''));});
const scene=new GateScene($('preview')),sound=new GateAudio(notify);
let c,s,catalog=[],lines=[],effects={},which=0,live=false,demo=false,edit=null;
const types={member:'Vào LIVE',chat:'Bình luận',any:'Mọi quà',coins:'Tổng xu trong chuyến',roses:'Tổng Hoa hồng trong chuyến',gift:'Quà theo ID',like:'Số tim mỗi người',roomLikes:'Tổng tim cả phòng trong chuyến',share:'Chia sẻ',follow:'Theo dõi'};
const ico={member:'♙',chat:'…',any:'◇',coins:'◉',roses:'✿',gift:'◇',like:'♥',roomLikes:'♥',share:'↗',follow:'＋'};
const phases={idle:'Sẵn sàng',boarding:'Đón khách',last:'Gọi lần cuối',final:'Sắp đóng cửa',closed:'Đóng cửa',cabin:'Đang bay',premium:'Khoang cao cấp',arrived:'Hạ cánh'};
const cueNames={welcome:'Đón khách',depart:'Dẫn khách ra bến',...Object.fromEntries(Object.keys(types).map(k=>[k,types[k]])),economy:'Lên ghế phổ thông',business:'Lên hạng thương gia',return:'Khách quay lại',last:'Gọi lần cuối',takeoff:'Cất cánh',cruise:'Trong chuyến',SIN:'Hạ cánh Singapore',NAS:'Hạ cánh Bahamas',DXB:'Hạ cánh Dubai',HND:'Hạ cánh Tokyo',CDG:'Hạ cánh Paris',VDO:'Hạ cánh Hạ Long'};
function mk(tag,text,cls){const n=document.createElement(tag);if(text!=null)n.textContent=text;if(cls)n.className=cls;return n;}
function options(n,items,value){n.replaceChildren();items.forEach(([val,title])=>{const o=mk('option',title);o.value=val;n.append(o);});if(value!=null)n.value=String(value);}
function status(value){$('connection').lastElementChild.textContent=value;$('liveStatus').textContent=value;$('connection').firstElementChild.style.background=value.startsWith('Đang LIVE')?'#a7d79d':'#c5a76e';}
let markedSpace='';
function markSpace(){
 if(!c||!s||!$('spaceGrid').children.length)return;
 const kit=GateSpaces.get(c.space,s.route.code),state=c.space+'|'+(c.customId||'')+'|'+(c.customRev||0)+'|'+s.route.code;
 if(state===markedSpace)return;
 markedSpace=state;
 $('autoSpace').setAttribute('aria-pressed',String(c.space==='auto'));
 $('activeSpace').textContent=(s.route.cityVi||s.route.city)+' · '+(c.customName||kit.name)+' · '+kit.craft;
 for(const item of $('spaceGrid').children){
   const custom=item.dataset.templateId;
   const selected=custom?custom===c.customId:!c.customId&&item.dataset.space===c.space;
   const control=custom?item.querySelector('.templatePick'):item;
   control.setAttribute('aria-pressed',String(selected));
   item.classList.toggle('in-use',custom?selected:!c.customId&&item.dataset.space===kit.id);
 }
}
function spaceFamily(kit){return kit.duo?'duo':kit.family||'earth';}
function filterSpaceGrid(){
 const filter=$('spaceFamily').value;
 let visible=0;
 for(const card of $('spaceGrid').children){
   const custom=!!card.dataset.templateId;
   const matches=!filter||card.dataset.family===filter||(custom&&(filter==='custom'||filter==='base:'+card.dataset.space));
   card.hidden=!matches;
   if(matches)visible++;
 }
 $('emptySpaces').hidden=visible>0;
}
function buildSpacePicker(){
 const grid=$('spaceGrid');
 for(const k of [...GateSpaces.kits.filter(k=>k.duo),...GateSpaces.kits.slice(1).filter(k=>!k.duo),GateSpaces.kits[0]]){
   const button=mk('button');button.type='button';button.className='spaceCard';button.dataset.space=k.id;button.dataset.family=spaceFamily(k);
   const cover=mk('img');cover.loading='lazy';cover.src='assets/spaces/'+k.id+'/cover.webp';cover.alt='';
   const body=mk('span');body.className='spaceCopy';body.append(mk('strong',k.name),mk('span',k.detail),mk('small',k.outfit+' · '+k.craft));
   button.append(cover,body);button.onclick=()=>save({...c,customId:null,space:k.id},'Đã chọn '+k.name);grid.append(button);
 }
 $('spaceFamily').onchange=filterSpaceGrid;
 $('autoSpace').onclick=()=>save({...c,customId:null,space:'auto'},'Tự chọn không gian theo điểm đến');
 markedSpace='';markSpace();filterSpaceGrid();
}

let routeList=[],draftPlace='',previewCode='',previewIndex=0;
function placeKey(text){return String(text||'').normalize('NFD').replace(/\p{M}/gu,'').replace(/đ/gi,'d').toLowerCase().trim();}
function fillPlaces(wanted=draftPlace,searching=false){
 const select=$('destination'),term=placeKey($('placeSearch').value);
 select.replaceChildren();
 if(!term)for(const [value,label] of [['rotate','Luân phiên toàn bộ thư viện'],['rotate-duo','Luân phiên 4 sân bay · quầy đôi'],['rotate-stars','Luân phiên liên hành tinh'],['rotate-immortals','Luân phiên cảnh giới tu tiên'],['rotate-vn','Luân phiên 63 điểm Việt Nam'],['rotate-world','Luân phiên 195 quốc gia']])select.add(new Option(label,value));
 const ordered=routeList.slice().sort((a,b)=>a.cityVi.localeCompare(b.cityVi,'vi'));
 const groupOrder=['Liên hành tinh','Tu tiên','Việt Nam · 34 tỉnh thành','Việt Nam · Địa danh trước sắp xếp','Châu Á','Châu Âu','Châu Phi','Bắc Mỹ và Caribe','Nam Mỹ','Châu Đại Dương','Điểm đến quen thuộc'];
 for(const group of groupOrder){
   const block=document.createElement('optgroup');block.label=group;
   for(const r of ordered){
     if(r.group!==group||!placeKey([r.cityVi,r.city,r.code,r.iso,r.detailVi,r.detailEn].join(' ')).includes(term))continue;
     block.append(new Option(r.cityVi,r.code));
   }
   if(block.children.length)select.append(block);
 }
 if(searching&&term&&select.options.length){
   const matches=Array.from(select.options);
   const exact=routeList.filter(r=>[r.cityVi,r.city,r.code,r.iso].some(name=>name&&placeKey(name)===term));
   if(exact.length===1)select.value=exact[0].code;
   else if(matches.length>1){const prompt=new Option('Chọn một trong '+matches.length+' điểm tìm được','');prompt.disabled=true;select.prepend(prompt);select.value='';}
 }else if([...select.options].some(o=>o.value===wanted))select.value=wanted;
 if(!select.options.length){const empty=new Option('Không tìm thấy điểm đến','');empty.disabled=true;select.add(empty);select.value='';}
 previewPlace();
}
function previewPlace(){
 const r=routeList.find(r=>r.code===$('destination').value),wrap=$('routePreview');
 wrap.hidden=!r;if(!r)return;
 const lang=$('lang').value,line=GateSpaces.arrivalLine(lines,r,GateSpaces.get(c?.space,r.code)),img=$('placeArt');
 if(previewCode!==r.code){previewCode=r.code;previewIndex=0;}
 const view=previewIndex?r.views?.[previewIndex-1]:null;
 const src='assets/'+(view?.theme||r.theme)+'.webp';if(img.getAttribute('src')!==src)img.src=src;
 img.alt=view?.label||r.detailVi||r.cityVi;$('placeName').textContent=r.cityVi;
 const count=1+(r.views?.length||0);
 $('nextPlaceView').hidden=count===1;
 $('placeDetail').textContent=[r.group,view?.label||r.detailVi,count>1?'Ảnh '+(previewIndex+1)+'/'+count+' · Chọn ngẫu nhiên khi mở chuyến':''].filter(Boolean).join(' · ');
 $('placeLine').textContent=line?GateSpaces.phrase(line,lang,c?.edits,view?{...r,alternateView:true,viewLabel:view.label,viewLabelEn:view.labelEn}:r):'';
}
$('artLibrary').onclick=async()=>{const error=await call('openArtLibrary');if(error)notify(error);};
$('nextPlaceView').onclick=()=>{
 const r=routeList.find(r=>r.code===previewCode);
 previewIndex=(previewIndex+1)%(1+(r?.views?.length||0));
 previewPlace();
};
$('placeSearch').oninput=()=>fillPlaces(draftPlace,true);
$('destination').onchange=()=>{draftPlace=$('destination').value;previewPlace();};$('lang').onchange=previewPlace;
$('hearArrival').onclick=()=>{
 const r=routeList.find(r=>r.code===$('destination').value),line=r&&GateSpaces.arrivalLine(lines,r,GateSpaces.get(c?.space,r.code));
 if(line)sound.play(line,$('lang').value,$('placeLine').textContent);
};

let logKey='';
function display(st){s=st;scene.update(s);markSpace();$('dest').textContent=s.route.cityVi||s.route.city;$('flightno').textContent=s.route.flight+'   /   CỬA '+s.route.gate;
 $('seats').textContent=s.seats.length+' / '+c.capacity;$('waiting').textContent=s.waiting+(s.reserved?'  + '+s.reserved:'');$('phase').textContent=(s.vip?(s.vip.kind==='fireworks'?'Tiệc pháo hoa · ':'Chuyên cơ · '):'')+phases[s.phase];$('mode').textContent=live?'Phòng LIVE':demo?'Đang trình diễn':'Phòng thử';
 const key=s.logs.join('\n');if(logKey!==key){logKey=key;$('logs').replaceChildren(...s.logs.map(v=>mk('div',v)));}
 $('random').checked=!!s.autoRandom;for(const id of ['random','batch','fill'])$(id).disabled=live||!!s.vip;$('start').disabled=s.phase!=='idle';$('next').disabled=s.phase==='idle';$('stop').disabled=s.phase==='idle';$('simulate').disabled=live;$('demo').disabled=live;sound.active(s.phase!=='idle');sound.vipAmbience(s);sound.terminalEvents(s);}
function applied(v){c=v;scene.c=c;previewPlace();markSpace();sound.settings(c);$('previewlang').textContent=c.lang==='en'?'EN · ENGLISH':'VI · TIẾNG VIỆT';}
async function save(v,msg){applied(await call('apply',v));notify(msg||'Đã lưu');}
function outFields(){draftPlace=c.destination;$('placeSearch').value='';fillPlaces(c.destination);for(const [id,k] of [['width','w'],['height','h'],['cap','capacity'],['duration','boarding'],['firstMin','firstMin'],['lang','lang'],['destination','destination']])$(id).value=c[k];
 $('ratio').value=Array.from($('ratio').options).map(o=>o.value).find(r=>{const [a,b]=r.split(':');return Math.round(c.w*b/a)===c.h;})||'custom';$('auto').checked=c.auto;$('board').checked=c.board;$('voteLimit').value=c.voteLimit;$('destinationVoting').checked=c.destinationVoting;$('readNames').checked=c.readNames;pixels();previewPlace();}
function pixels(){$('pixels').textContent='Vùng nội dung '+$('width').value+' × '+$('height').value+' px';}
function calc(){if($('ratio').value!=='custom'){const [a,b]=$('ratio').value.split(':').map(Number);$('height').value=Math.round(Number($('width').value)*b/a);}pixels();}
$('ratio').onchange=calc;$('width').oninput=calc;$('height').oninput=()=>{$('ratio').value='custom';pixels();};
async function saveOutput(){if(!$('voteLimit').reportValidity())return false;
 const fields=['width','height','cap','duration','firstMin'];for(const id of fields)if(!$(id).reportValidity()||!$(id).value){notify('Kiểm tra kích thước, số ghế và thời gian đón khách.');return false;}
 if(!$('destination').value){$('destination').focus();notify('Hãy chọn một điểm đến trong danh sách trước khi áp dụng.');return false;}
 const choice=$('destination').selectedOptions[0],changed=choice.value!==c.destination;
 await save({...c,w:+$('width').value,h:+$('height').value,capacity:+$('cap').value,boarding:+$('duration').value,firstMin:+$('firstMin').value,lang:$('lang').value,destination:$('destination').value,auto:$('auto').checked,board:$('board').checked,voteLimit:+$('voteLimit').value,destinationVoting:$('destinationVoting').checked,readNames:$('readNames').checked},changed?(s.phase==='arrived'?'Điểm đến chuyến kế tiếp · ':'Đã áp dụng điểm đến · ')+choice.textContent:'Đã áp dụng cấu hình đầu ra');draftPlace=c.destination;return true;}
$('saveout').onclick=saveOutput;$('applyopen').onclick=async()=>{if(await saveOutput())notify(await call('output'));};$('open').onclick=async()=>notify(await call('output'));
function formatRule(r){if(r.type==='gift'){const gift=catalog.find(g=>g.id===r.value);return gift?gift.name+' · '+gift.coins+' xu':'Quà #'+r.value;}
 return types[r.type]+(['chat','roses','coins','like','roomLikes'].includes(r.type)?' · '+r.value:'');}
function labelField(parent,caption,el){const label=mk('label',caption);label.append(el);parent.append(label);}
function giftPicker(host,id,value){
 const row=mk('div',null,'giftrow'),img=mk('img',null,'giftpic'),div=mk('div'),input=mk('input'),sel=mk('select');input.placeholder='Tìm theo tên quà, ID hoặc số xu';input.setAttribute('aria-label','Tìm quà');sel.id=id;sel.setAttribute('aria-label','Chọn quà');div.append(input,sel);row.append(img,div);host.append(row);
 const norm=s=>String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/đ/g,'d');
 const refresh=(initial)=>{const filter=norm(input.value),list=catalog.filter(g=>!filter||norm(g.name).includes(filter)||String(g.id).includes(filter)||String(g.coins)===filter);
 options(sel,list.map(g=>[g.id,g.name+' · '+g.coins+' xu · #'+g.id+(g.current?'':' · lưu trữ')]),list.some(g=>g.id===initial)?initial:undefined);sel.disabled=!list.length;
 img.hidden=!sel.value;if(sel.value)img.src='gift-icons/'+sel.value+'.webp';};input.oninput=()=>refresh(Number(sel.value));sel.onchange=()=>{img.src='gift-icons/'+sel.value+'.webp';};refresh(value||5655);}
function showRuleValue(type,val){const host=$('rulevalue');host.replaceChildren();if(type==='gift'){host.append(mk('label','Thư viện quà · 894 ID'));giftPicker(host,'rvalue',Number(val));}
 else if(['chat','coins','roses','like','roomLikes'].includes(type)){const n=mk('input');n.id='rvalue';n.type=type==='chat'?'text':'number';if(n.type==='number'){n.min=1;n.max=9999999;}n.value=val??(type==='chat'?'ME|MOI':1);labelField(host,type==='chat'?'Từ khóa (ngăn bằng |)':type==='coins'?'Mốc xu / người / chuyến':type==='roses'?'Mốc Hoa hồng / người / chuyến':type==='roomLikes'?'Mỗi bao nhiêu tim của cả phòng':'Mỗi bao nhiêu tim',n);}}
function rulesList(){const host=$('rulelist');host.replaceChildren();c.rules.forEach((r,i)=>{const b=mk('button',null,'rrow'+(i===which?' selected':''));let icon;if(r.type==='gift'){icon=mk('img');icon.src='gift-icons/'+r.value+'.webp';}else icon=mk('b',ico[r.type]);
 const a=mk('span',formatRule(r));a.append(mk('small',effects[r.action][0]));b.append(icon,a,mk('em',r.enabled?'Bật':'Tắt'));b.onclick=()=>editRule(i);host.append(b);});}
function editRule(i,seed){which=i;edit=structuredClone(seed||c.rules[i]||{type:'gift',value:5655,action:'business',enabled:true});rulesList();$('editorTitle').textContent=i<0?'Thêm luật mới':'Chỉnh luật '+(i+1);$('rtype').value=edit.type;showRuleValue(edit.type,edit.value);$('action').value=edit.action;$('enabled').checked=edit.enabled;$('labelVi').value=edit.labelVi||'';$('labelEn').value=edit.labelEn||'';$('delrule').disabled=i<0;$('copyrule').disabled=i<0;}
$('rtype').onchange=()=>showRuleValue($('rtype').value);$('add').onclick=()=>editRule(-1);$('copyrule').onclick=()=>editRule(-1,c.rules[which]);
$('saverule').onclick=async()=>{const type=$('rtype').value,n=$('rvalue');if(n&&!n.value.trim())return notify('Hãy chọn quà hoặc nhập điều kiện.');if(n?.type==='number'&&!n.reportValidity())return;
 const r={type,value:n?(type==='chat'?n.value:Number(n.value)):1,action:$('action').value,labelVi:$('labelVi').value,labelEn:$('labelEn').value,enabled:$('enabled').checked};const rules=[...c.rules],i=which<0?rules.length:which;rules[i]=r;await save({...c,rules},'Đã lưu luật sự kiện');editRule(i);};
$('delrule').onclick=async()=>{if(which<0||!confirm('Xóa luật này khỏi cấu hình?'))return;const rules=c.rules.filter((r,i)=>i!==which);await save({...c,rules});editRule(rules.length?0:-1);};
function testFields(){const host=$('testfields'),k=$('event').value;host.replaceChildren();
 if(k==='gift')giftPicker(host,'testgift',5655);
 if(['like','gift','chat'].includes(k)){const n=mk('input');n.id='testvalue';n.type=k==='chat'?'text':'number';if(k!=='chat'){n.min=1;n.max=999999;}n.value=k==='chat'?'ME':k==='like'?100:1;labelField(host,k==='chat'?'Nội dung bình luận':k==='like'?'Số tim':'Số lượng quà',n);}}
$('event').onchange=testFields;$('simulate').onclick=async()=>{const type=$('event').value,n=$('testvalue');if(n&&!n.reportValidity())return;await call('simulate',{type,name:$('sender').value,giftId:Number($('testgift')?.value||5655),count:n?.type==='number'?Number(n.value):1,text:n?.value||''});notify('Đã gửi sự kiện thử');};
$('random').onchange=async()=>{try{await call('random',$('random').checked);}catch(e){$('random').checked=false;notify(e.message);}};
$('batch').onclick=async()=>notify('Đã thêm '+await call('batch',Number($('batchSize').value))+' hành khách vào hàng chờ.');
$('fill').onclick=async()=>notify(await call('fill'));
$('start').onclick=()=>call('start');$('demo').onclick=async()=>{if(s.phase!=='idle'&&!confirm('Bắt đầu một phòng trình diễn mới?'))return;demo=true;await call('demo');};
$('stop').onclick=async()=>{if(confirm('Dừng chuyến và dọn hàng chờ hiện tại?')){demo=false;await call('stop');}};$('next').onclick=()=>call('next');
$('connect').onclick=async()=>{if(s.phase!=='idle'&&!confirm('Đóng phòng hiện tại và mở chuyến mới cho kênh này?'))return;await call('connect',$('channel').value);live=true;demo=false;display(s);};$('disconnect').onclick=async()=>{if(!live)return;if(!confirm('Ngắt kênh LIVE và dọn phòng hiện tại?'))return;await call('disconnect');live=false;display(s);};
function audioFields(){$('rotatePA').checked=c.rotatePA;$('stampShake').checked=c.stampShake;for(const k of ['volume','music','sfx'])$(k).value=c[k];$('voice').checked=c.voice;$('speaker').selectedIndex=c.speaker;$('englishVoice').value=c.englishVoice;}
$('saveaudio').onclick=async()=>{for(const k of ['volume','music','sfx'])if(!$(k).reportValidity())return;await save({...c,volume:+$('volume').value,music:+$('music').value,sfx:+$('sfx').value,speaker:$('speaker').selectedIndex,englishVoice:+$('englishVoice').value,voice:$('voice').checked,rotatePA:$('rotatePA').checked,stampShake:$('stampShake').checked});};
function selectCue(){const l=$('editlang').value,line=lines.find(q=>q.id===$('cue').value);if(!line)return;$('phrase').value=c.edits[l][line.id]||line[l];
 $('origin').textContent=line.start!=null?'Mốc video '+Math.floor(line.start/60)+':'+String(Math.floor(line.start)%60).padStart(2,'0')+' · '+(l==='en'?'Bản ghi tiếng Anh':'Bản dịch tiếng Việt, giọng Piper'):'Câu biên soạn cho hành động này';}
$('cue').onchange=selectCue;$('editlang').onchange=selectCue;
async function setPhrase(reset){const lang=$('editlang').value,edits=structuredClone(c.edits),id=$('cue').value;if(reset)delete edits[lang][id];else{const text=$('phrase').value.trim();if(!text)return notify('Hãy nhập nội dung câu.');edits[lang][id]=text;}await save({...c,edits});selectCue();}
$('savephrase').onclick=()=>setPhrase(false);$('original').onclick=()=>setPhrase(true);$('listen').onclick=()=>{
 const lang=$('editlang').value,line=lines.find(q=>q.id===$('cue').value),draft=$('phrase').value.trim();
 const edits={[lang]:{[line.id]:draft===line[lang]&&!c.edits[lang][line.id]?'':draft}};
 const name=c.readNames&&GateSpaces.playerCue(line.key)?GateSpaces.speechName($('sender').value):'';
 sound.play(line,lang,GateSpaces.phrase(line,lang,edits,s.route,name));
};
$('backup').onclick=async()=>notify(await call('backup'));$('restore').onclick=async()=>{if(!confirm('Nhập cấu hình từ bản sao lưu và hợp nhất hộ chiếu?'))return;const v=await call('restore');if(v){applied(v);outFields();audioFields();editRule(0);selectCue();notify('Đã nhập bản sao lưu');}};
document.querySelectorAll('nav button').forEach(b=>b.onclick=()=>{document.querySelectorAll('nav button,.page').forEach(n=>n.classList.remove('active','current'));b.classList.add('active');$(b.dataset.page).classList.add('current');document.querySelector('main').scrollTop=0;});
(async()=>{const v=await call('init');catalog=v.catalog;lines=v.lines;scene.lines=lines;routeList=v.routes;sound.lines=lines;effects=v.effects;live=v.liveMode;demo=v.demo;applied(v.config);status(v.status);display(v.state);
 options($('batchSize'),[['0','Ngẫu nhiên từ 5 đến 20'],...Array.from({length:16},(_,i)=>[i+5,(i+5)+' khách ngẫu nhiên'])]);$('batchSize').onchange=()=>$('batch').textContent=$('batchSize').value==='0'?'Thêm 5–20 khách':'Thêm '+$('batchSize').value+' khách';
 options($('rtype'),Object.entries(types));options($('action'),Object.entries(effects).map(([k,n])=>[k,n[0]]));
 options($('cue'),lines.map((line,i)=>[line.id,(i+1)+'. '+(line.realm?((GateSpaces.kits.find(k=>k.id===line.realm)?.name)||(line.realm==='stars'?'Liên hành tinh':'Tu tiên'))+' · ':'')+(line.arrival?'Hạ cánh · '+routeList.find(r=>r.code===line.key).cityVi:(cueNames[line.key]||effects[line.key]?.[0]||line.key))+' · '+line.en.slice(0,31)]));
 outFields();audioFields();testFields();editRule(0);selectCue();buildSpacePicker();
 const descriptions={postcards:'Bưu thiếp mang hình điểm đến xoay và rơi qua sảnh để chúc mừng người gửi.',economy:'Xếp hành khách vào hàng phổ thông và phát vé khi tới lượt.',business:'Ưu tiên hàng thương gia, đổi vé của khách đã có ghế.',balloons:'Thả đoàn bóng bay màu pastel từ sàn lên bảng khởi hành.',gold:'In vé vàng mang tên người gửi tại quầy.',motorcade:'Đoàn xe VIP tiến vào thảm đỏ phía đường băng.',jet:'Chuyên cơ lướt qua sân đỗ rồi cất cánh.',fireworks:'Pháo hoa nhiều màu nở trên nhà ga.',paper:'Phi đội máy bay giấy bay ngang qua hai hàng khách.',star:'Vệt sao chuyển động phía trên quầy.',confetti:'Mưa pháo giấy rơi xuống nhà ga.',follow:'Hiện lời cảm ơn người vừa theo dõi.',club:'Giới thiệu hành khách trong câu lạc bộ bay.'};
 for(const [k,n] of Object.entries(effects)){const card=mk('div',null,'card');card.append(mk('h2',n[0]),mk('p',descriptions[k]));const btn=mk('button','▷ Thử tại quầy');btn.onclick=async()=>{await call('effect',k);document.querySelector('[data-page=flight]').click();notify('Đã đưa hành động vào chuyến thử');};card.append(btn);$('fxlist').append(card);}
 scene.previewOnly=v.window;gate.on('window',open=>scene.previewOnly=open);gate.on('config',applied);gate.on('state',display);gate.on('status',status);gate.on('cue',k=>sound.cue(k));gate.on('stamp',event=>sound.stamp(event));gate.on('reset',()=>sound.stop());
})().catch(e=>notify(e.message));
