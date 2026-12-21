'use strict';
(() => {
 const labels={ticketSkin:'Phôi vé lên tàu',torso:'Thân nhân viên',upper:'Bắp tay',fore:'Cẳng tay và bàn tay',stamp:'Tay cầm mộc',counter:'Quầy làm thủ tục',floor:'Sàn sảnh chờ',craft:'Phương tiện',cabin:'Khoang cao cấp',club:'Phòng khách VIP',deck:'Sàn di chuyển',riders:'Trang phục người chơi',escort:'Đội hộ tống',festival:'Phông lễ hội'};
 const hints={
  ticketSkin:'Thiết kế phôi vé ngang, dành vùng sáng bên trái cho avatar, tên và điểm đến. Chừa cuống vé bên phải cho số ghế và dấu mực. Game sẽ in chữ theo ngôn ngữ đang chọn.',
  torso:'Giữ nguyên vị trí hai vai và eo. Vẽ đầu, cổ và thân áo tới eo, kết thúc ở hai khớp vai để game tự nối tay.',
  upper:'Vẽ một bắp tay duỗi dọc. Khớp vai ở giữa ngang, cách mép trên 12% chiều cao. Giữ đầu nối khuỷu ở cuối ống tay.',
  fore:'Vẽ một cẳng tay liền bàn tay hướng xuống. Tâm khuỷu nằm giữa ngang, cách mép trên 10% chiều cao.',
  stamp:'Giữ góc cổ tay, hướng các ngón và vị trí mặt mộc chạm vé như ảnh gốc.',
  counter:'Giữ mép mặt bàn, chiều cao và hai ô biển phía trước. Để trống các ô để game đặt chữ.',
  floor:'Giữ đường phối cảnh, hai lối đi và khoảng trống giữa sàn. Nhân vật, quầy và băng tải do game ghép riêng.',
  craft:'Giữ hướng đầu phương tiện, tỉ lệ và cửa lên xuống đúng vị trí trong ảnh gốc để khách bước lên đúng chỗ.',
  cabin:'Giữ góc máy, đường chân trời và chiều sâu khoang. Chừa khoảng trống cho lớp nhân vật và chữ của game.',
  club:'Giữ góc nhìn phòng khách trên chuyến riêng và chừa vùng giữa cho khách cùng tiếp viên.',
  deck:'Giữ góc nhìn từ trên xuống, hướng di chuyển và vùng đứng của khách trên sàn.',
  riders:'Giữ đủ bốn bộ trang phục xếp ngang, cùng thứ tự, cùng đường chân và tâm cổ từng ô để game ghép avatar.',
  escort:'Vẽ đúng một đơn vị hộ tống cùng góc nhìn và hướng chuyển động. Game nhân bản đơn vị này thành đội hình.',
  festival:'Giữ nền lễ hội toàn khung, chừa vùng trung tâm cho khách và đội hộ tống chuyển động.'
 };
 for(const [prefix,side] of [['left','trái'],['right','phải']]){
   for(const [suffix,title,note] of [
     ['Body','Thân nhân viên','Giữ đầu, mũ và thân tới eo. Chừa hai tay rời. Tâm vai trái/phải ở 19% và 81% chiều ngang, cùng cao độ 59% từ mép trên.'],
     ['Upper','Bắp tay','Giữ đoạn bắp tay thẳng đứng, tâm vai tại (50%, 20%), tâm khuỷu tại (50%, 80%).'],
     ['Fore','Cẳng tay và bàn tay','Giữ cẳng tay thẳng đứng, tâm khuỷu tại (50%, 20%), tâm bàn tay tại (50%, 80%). Chừa mộc thành lớp riêng.']
   ]){
     labels[prefix+suffix]=title+' · quầy '+side;hints[prefix+suffix]=note;
   }
 }
 const sprites=new Set(['torso','upper','fore','stamp','counter','craft','riders','escort','leftBody','leftUpper','leftFore','rightBody','rightUpper','rightFore']);
 const kits=GateSpaces.kits.filter(k=>GateSpaces.parts(k).length);
 const root=$('templateTools');
 root.innerHTML=`<div class="card templateLibrary"><div><h2>Mẫu tùy chỉnh</h2><p>Chọn một mẫu gốc để tạo phiên bản riêng.</p></div><button type="button" class="primary" id="newTemplate">Tạo mẫu tùy chọn</button></div>`;
 const dialog=document.createElement('dialog');
 dialog.id='templateDialog';
 dialog.setAttribute('aria-labelledby','templateTitle');
 dialog.innerHTML=`<div class="teHeader"><h2 id="templateTitle">Tạo mẫu tùy chọn</h2><button type="button" id="closeTemplate" aria-label="Đóng trình chỉnh sửa">Đóng</button></div>
 <div class="teBody"><div class="teFields"><label>Mẫu gốc<select id="templateBase"></select></label><label>Tên mẫu của bạn<input id="templateName" maxlength="64" placeholder="Ví dụ: Chuyến bay đêm Noel"></label><label class="sharedStyle">Phong cách chung cho mọi bộ phận<textarea id="sharedStyle" maxlength="1200" rows="2" placeholder="Ví dụ: Giáng sinh Bắc Âu, xanh thông và đỏ rượu, viền vàng mờ, ánh sáng ấm."></textarea></label></div>
 <div class="teStage"><div class="tePreview"><canvas id="templatePreview" aria-label="Xem trước khung hình chuyến bay"></canvas><label>Xem cảnh<select id="templatePhase"></select></label></div>
 <div class="teDetail"><h3 id="partTitle"></h3><div class="teReference"><img id="partReference" alt="Ảnh tham chiếu của bộ phận gốc"></div><p id="partSize"></p>
 <label>Chi tiết riêng của bộ phận (tùy chọn)<input id="partStyle" maxlength="450" placeholder="Ví dụ: nhung đỏ, viền lông trắng, thêu bông tuyết vàng"></label>
 <details><summary>Xem prompt và cách dùng với ChatGPT</summary><p>Dán ảnh gốc vào ChatGPT trước. Điền phong cách chung một lần cho cả mẫu. Thêm chi tiết riêng nếu cần, rồi sao chép prompt và dán cùng ảnh. Tải ảnh mới về máy và chọn Thay ảnh.</p><textarea id="partPrompt" readonly rows="5" aria-label="Prompt tạo bộ phận"></textarea></details>
 <div class="teActions"><button type="button" id="copyReference">1. Sao chép ảnh gốc</button><button type="button" id="copyPartPrompt">2. Sao chép prompt</button><button type="button" class="primary" id="replacePart">3. Thay ảnh…</button><button type="button" id="resetPart">Khôi phục bộ phận</button></div>
 <input type="file" id="partFile" accept="image/png,image/webp,image/jpeg" hidden><p id="teStatus" role="status"></p></div></div>
 <h3>Các bộ phận có thể thay</h3><div id="partGrid"></div></div>
 <div class="teFooter"><button type="button" id="saveTemplate">Lưu mẫu</button><button type="button" class="primary" id="applyTemplate">Lưu và áp dụng</button></div>`;
 document.body.append(dialog);
 const base=$('templateBase'), name=$('templateName'), ref=$('partReference'), phase=$('templatePhase');
 options(base,kits.map(k=>[k.id,k.name]));
 let draft,part,revision=0,board,dirty=false,busy=false,selection=0,styles={},readyImage;
 const kit=()=>kits.find(k=>k.id===draft.base);
 const label=key=>kit().duo&&key==='stamp'?'Con mộc hai quầy':kit().duo&&key==='cabin'?'Nền khoang hành khách':key==='cabin'&&kit().family?'Phông sau bến':labels[key];
 const hint=key=>kit().duo&&key==='stamp'?'Vẽ riêng con mộc theo chiều dọc, tâm mặt tiếp xúc ở giữa mép dưới. Tay nhân viên được ghép riêng.':kit().duo&&key==='cabin'?'Giữ góc nhìn từ trên xuống và lối đi giữa. Game ghép ghế, hành khách và biển thông báo.':key==='cabin'&&kit().family?'Giữ phối cảnh phía sau bến. Chừa vùng trung tâm cho phương tiện và hành khách đi qua. Khi thay lớp này, game dùng phông mới ở bến.':hints[key];
 const say=text=>{$('teStatus').textContent=text;};
 const deletion=document.createElement('dialog');
 deletion.className='deleteTemplateDialog';
 deletion.setAttribute('aria-labelledby','deleteQuestion');
 deletion.innerHTML=`<form method="dialog"><h2 id="deleteQuestion"></h2><p id="deleteDetail"></p><div><button value="cancel" autofocus>Giữ lại</button><button id="confirmDelete" value="delete">Xóa mẫu</button></div></form>`;
 document.body.append(deletion);
 let pendingDelete=null,refreshIndex=0;
 function requestDelete(row,original){
   pendingDelete=row;deletion.returnValue='';
   $('deleteQuestion').textContent='Xóa mẫu “'+row.name+'”?';
   $('deleteDetail').textContent=c.customId===row.id?'Chuyến bay đang dùng mẫu này và sẽ chuyển về “'+original.name+'”.':'Mẫu sẽ được gỡ khỏi thư viện trên máy này.';
   deletion.showModal();
 }
 deletion.addEventListener('close',async()=>{
   const row=pendingDelete;pendingDelete=null;
   if(deletion.returnValue!=='delete'||!row)return;
   try{applied(await call('deleteTemplate',{id:row.id,rev:row.rev}));notify('Đã xóa '+row.name);}
   finally{await refresh();}
 });
 function templateCard(row){
   const original=GateSpaces.get(row.base),card=mk('article',null,'spaceCard customSpace');
   card.dataset.templateId=row.id;card.dataset.space=row.base;card.dataset.family=spaceFamily(original);
   const pick=mk('button',null,'templatePick');pick.type='button';
   pick.setAttribute('aria-label','Dùng mẫu '+row.name);
   const cover=mk('img');cover.alt='';cover.src=GateSpaces.asset(original,'cover');
   const body=mk('span',null,'spaceCopy');
   body.append(mk('strong',row.name),mk('span','Tùy chỉnh từ '+original.name));
   const parts=Object.keys(row.parts);
   if(parts.length){
     const strip=mk('span',null,'changedParts');
     for(const key of parts.slice(0,4)){
       const img=mk('img');img.alt=labels[key];img.title=labels[key];
       img.src=GateSpaces.partURL(original,key,row.parts);strip.append(img);
     }
     body.append(strip);
   }
   pick.append(cover,body);
   pick.onclick=async()=>{applied(await call('useTemplate',row.id));notify('Đã áp dụng '+row.name);};
   const actions=mk('div',null,'templateCardActions'),edit=mk('button','Chỉnh sửa'),remove=mk('button','Xóa');
   edit.type=remove.type='button';edit.setAttribute('aria-label','Chỉnh sửa '+row.name);remove.setAttribute('aria-label','Xóa '+row.name);
   edit.onclick=()=>open(row);remove.onclick=()=>requestDelete(row,original);
   actions.append(edit,remove);card.append(pick,actions);return card;
 }
 async function refresh(reveal){
   const seq=++refreshIndex,rows=await call('templates');if(seq!==refreshIndex)return;
   const grid=$('spaceGrid'),select=$('spaceFamily'),old=select.value;
   const bases=[...new Set(rows.map(r=>r.base))].map(id=>GateSpaces.get(id)).sort((a,b)=>a.name.localeCompare(b.name,'vi'));
   $('templateGroups').replaceChildren(...bases.map(k=>new Option(k.name,'base:'+k.id)));
   select.value=old;
   if(select.selectedIndex<0)select.value='custom';
   for(const node of grid.querySelectorAll('[data-template-id]'))node.remove();
   const cards=rows.slice().reverse().map(templateCard);
   grid.prepend(...cards);filterSpaceGrid();
   const saved=reveal&&cards.find(card=>card.dataset.templateId===reveal);
   if(saved?.hidden){select.value='custom';filterSpaceGrid();}
   markedSpace='';markSpace();
 }
 function setBusy(value){
   busy=value;
   for(const id of ['templateBase','templateName','sharedStyle','partStyle','replacePart','resetPart','saveTemplate','applyTemplate','closeTemplate'])$(id).disabled=value;
   base.disabled=value||!!draft.id;
   $('resetPart').disabled=value||!draft.parts[part];
 }
 function updatePrompt(){
   const img=readyImage;if(!img)return;
   const shared=$('sharedStyle').value.trim(),detail=$('partStyle').value.trim();
   const style=[shared&&'Phong cách chung cho toàn bộ mẫu: '+shared,detail&&'Chi tiết riêng của bộ phận: '+detail].filter(Boolean).join('\n')||'Phong cách mới: [ĐIỀN PHONG CÁCH CỦA BẠN Ở ĐÂY]';
   const spec=sprites.has(part)?'Xuất PNG RGBA nền trong suốt thật, kể cả khoảng trống quanh vật thể. Tránh nền caro vẽ sẵn, viền trắng và bóng đổ ra ngoài.':'Xuất PNG nền cảnh đầy đủ, kín khung.';
   const rig=kit().rig, socket=part==='torso'&&rig?' Hai tâm vai lần lượt ở '+Math.round(rig[0]*100)+'% và '+Math.round(rig[1]*100)+'% chiều rộng, cùng cao độ '+Math.round(rig[2]*100)+'% tính từ mép trên.':'';
   $('partPrompt').value='Dùng ảnh đính kèm làm khuôn cho lớp “'+label(part)+'” của mẫu “'+kit().name+'”.\n'+style+'\nGiữ nguyên khung '+img.naturalWidth+' × '+img.naturalHeight+' px, tỉ lệ, góc nhìn, hướng sáng, đường bao, điểm tiếp xúc và lề trống của ảnh gốc. '+hint(part)+socket+'\n'+spec+' Chỉ xuất một ảnh của lớp này. Giữ chữ, tên khách, avatar và giao diện cho game ghép sau.';
 }
 function drawParts(){
   const grid=$('partGrid');grid.replaceChildren();
   for(const key of GateSpaces.parts(kit())){
     const btn=mk('button');btn.type='button';btn.dataset.part=key;btn.setAttribute('aria-pressed',String(key===part));
     const img=mk('img');img.src=GateSpaces.partURL(kit(),key,draft.parts);img.alt='';
     btn.append(img,mk('strong',label(key)),mk('small',draft.parts[key]?'Đã thay':'Ảnh gốc'));btn.onclick=()=>{if(!busy)selectPart(key);};grid.append(btn);
   }
 }
 async function selectPart(key){
   const token=++selection;part=key;if(key==='ticketSkin'){phase.value='stamp';preview();}readyImage=null;
   $('partTitle').textContent=label(key);$('partStyle').value=styles[key]||'';$('partSize').textContent='Đang nạp ảnh gốc…';$('partPrompt').value='';
   $('copyReference').disabled=$('copyPartPrompt').disabled=$('replacePart').disabled=true;
   $('resetPart').disabled=!draft.parts[key];ref.src=GateSpaces.asset(kit(),key);
   say('');drawParts();
   try{
     await ref.decode();if(selection!==token)return;
     readyImage=ref;
     $('partSize').textContent='Ảnh gốc · '+ref.naturalWidth+' × '+ref.naturalHeight+' px · '+(sprites.has(key)?'nền trong suốt':'phông kín khung');
     $('copyReference').disabled=$('copyPartPrompt').disabled=$('replacePart').disabled=false;
     updatePrompt();
   }catch{if(selection===token)say('Không đọc được ảnh gốc của bộ phận.');}
 }
 function preview(changeArt=false){
   if(changeArt)revision++;
   board.c={...c,space:draft.base,customId:'editor',customRev:revision,customParts:{...draft.parts}};
   const mode=phase.value,p={id:'preview',name:'Minh Anh',seat:'1A',paid:true,coins:10,roses:0,flights:1,stamps:[],at:0};
   const cabin=['cabin','vip','festival'].includes(mode);
   const state={...s,phase:mode==='stamp'?'boarding':cabin?(mode==='cabin'&&!kit().family?'premium':'cabin'):'idle',flightMotion:null,elapsed:6,now:10,sampledAt:Date.now()+86400000,
     seats:[p],top:[p],first:p.id,wait:[],waiting:0,card:mode==='stamp'?{at:8.05,p,gold:true,struck:true,stampedAt:9.68}:null,
     shown:mode==='escort'?{start:7.5,id:p.id,name:p.name,action:'motorcade'}:null,partnerCard:null,ticket:null,caption:null,vip:mode==='vip'||mode==='festival'?{kind:mode==='vip'?'jet':'fireworks',id:p.id}:null,chats:[],tow:null,deck:[]};
   if(kit().duo&&mode==='stamp'){
     const other={...p,id:'preview-left',name:'Hải An',paid:false,seat:'2B'};
     state.seats.push(other);
     state.partnerCard={at:7.95,p:other,struck:true,stampedAt:9.91};
   }
   board.update(state);
 }
 function baseChanged(parts={},notes={}){
   draft.base=base.value;draft.parts=parts;styles={...notes};
   options(phase,[['hall','Sảnh đón khách'],['stamp','Đóng mộc'],['cabin','Khoang / sàn di chuyển'],...(kit().family?[['escort','Đội hộ tống'],['festival','Lễ hội']]:[['vip','Phòng khách VIP']])]);
   selectPart(GateSpaces.parts(kit())[0]);preview(true);
 }
 async function open(row){
   if(!c||!s)return;
   const filter=$('spaceFamily').value;
   const preferred=filter.startsWith('base:')?filter.slice(5):GateSpaces.get(c.space,s.route.code).id;
   const candidates=kits.filter(k=>spaceFamily(k)===filter);
   const choices=candidates.length?candidates:kits;
   const initialBase=choices.find(k=>k.id===preferred)||choices.find(k=>k.id==='noel')||choices[0];
   draft=row?structuredClone(row):{base:initialBase.id,name:'',parts:{}};
   const initial={...draft.parts};
   $('templateTitle').textContent=row?'Chỉnh sửa mẫu tùy chọn':'Tạo mẫu tùy chọn';base.value=draft.base;name.value=draft.name;$('sharedStyle').value=draft.style||'';
   dirty=false;dialog.showModal();if(!board){board=new GateScene($('templatePreview'));board.previewOnly=true;}board.lines=lines;
   baseChanged(initial,draft.partStyles);setBusy(false);dialog.querySelector('.teBody').scrollTop=0;
 }
 function close(){if(!busy&&(!dirty||confirm('Đóng và bỏ thay đổi chưa lưu?')))dialog.close();}
 dialog.addEventListener('cancel',e=>{e.preventDefault();close();});
 $('closeTemplate').onclick=close;
 $('newTemplate').onclick=()=>open(null);
 base.onchange=()=>{
   if(Object.keys(draft.parts).length&&!confirm('Đổi mẫu gốc sẽ bỏ các ảnh vừa thay trong bản nháp.')){base.value=draft.base;return;}
   dirty=true;baseChanged();
 };
 name.oninput=()=>{dirty=true;};phase.onchange=()=>preview();
 $('sharedStyle').oninput=()=>{dirty=true;updatePrompt();};
 $('partStyle').oninput=()=>{dirty=true;styles[part]=$('partStyle').value;updatePrompt();};
 function canvasOf(img){
   const cv=document.createElement('canvas');cv.width=img.naturalWidth;cv.height=img.naturalHeight;
   cv.getContext('2d').drawImage(img,0,0);return cv;
 }
 $('copyReference').onclick=async()=>{try{const image=new Image();image.src=await call('partReference',{base:draft.base,key:part});await image.decode();const png=await new Promise(resolve=>canvasOf(image).toBlob(resolve,'image/png'));await navigator.clipboard.write([new ClipboardItem({'image/png':png})]);say('Đã sao chép ảnh gốc. Dán ảnh vào ChatGPT, sau đó sao chép prompt.');}catch(e){say(e.message);}};
 $('copyPartPrompt').onclick=async()=>{try{await call('copyPrompt',$('partPrompt').value);say('Đã sao chép prompt. Dán cùng ảnh gốc và điền phong cách nếu còn ô giữ chỗ.');}catch(e){say(e.message);}};
 $('replacePart').onclick=()=>{$('partFile').value='';$('partFile').click();};
 $('partFile').onchange=async e=>{
   const file=e.target.files[0];if(!file||!readyImage)return;
   const key=part;let bitmap;setBusy(true);
   try{
     if(!['image/png','image/webp','image/jpeg'].includes(file.type)||file.size>24*1024*1024)throw Error('Chọn ảnh PNG, WebP hoặc JPEG dưới 24 MB.');
     bitmap=await createImageBitmap(file);
     const w=ref.naturalWidth,h=ref.naturalHeight,cv=document.createElement('canvas');cv.width=w;cv.height=h;
     const ctx=cv.getContext('2d',{willReadFrequently:true});
     const sprite=sprites.has(key),scale=(sprite?Math.min:Math.max)(w/bitmap.width,h/bitmap.height);
     const dw=bitmap.width*scale,dh=bitmap.height*scale;
     if(sprite){
       const probe=document.createElement('canvas');probe.width=Math.min(w,bitmap.width);probe.height=Math.min(h,bitmap.height);
       const gg=probe.getContext('2d',{willReadFrequently:true});gg.drawImage(bitmap,0,0,probe.width,probe.height);
       const bytes=gg.getImageData(0,0,probe.width,probe.height).data;
       let clear=false,visible=false;for(let i=3;i<bytes.length&&!(clear&&visible);i+=4){if(bytes[i]<16)clear=true;if(bytes[i]>127)visible=true;}
       if(!clear||!visible)throw Error('Bộ phận này cần PNG hoặc WebP có vật thể và nền trong suốt thật. Hãy xuất lại ảnh.');
     }
     ctx.drawImage(bitmap,(w-dw)/2,(h-dh)/2,dw,dh);
     const data=cv.toDataURL('image/png');if(data.length>8*1024*1024*4/3+22)throw Error('Ảnh sau xử lý lớn hơn 8 MB.');
     draft.parts[key]=data;dirty=true;drawParts();preview(true);
     say('Đã thay '+label(key).toLocaleLowerCase('vi')+'. '+(Math.abs(dw-w)>1||Math.abs(dh-h)>1?(sprite?'Ảnh đã căn giữa, giữ tỉ lệ và chừa lề trong suốt. ':'Ảnh đã cắt giữa để phủ kín khung. '):'')+'Kiểm tra khung xem trước rồi lưu mẫu.');
   }catch(err){say(err.message);}finally{bitmap?.close();setBusy(false);}
 };
 $('resetPart').onclick=()=>{delete draft.parts[part];dirty=true;drawParts();preview(true);$('resetPart').disabled=true;say('Đã khôi phục '+label(part).toLocaleLowerCase('vi')+' về ảnh gốc.');};
 async function commit(use){
   if(busy)return;
   draft.style=$('sharedStyle').value.trim();draft.partStyles=styles;draft.name=name.value.trim();if(!draft.name){name.focus();say('Nhập tên để lưu mẫu.');return;}
   setBusy(true);
   try{
     draft=await call('saveTemplate',draft);dirty=false;
     if(use)applied(await call('useTemplate',draft.id));
     await refresh(draft.id);dialog.close();notify(use?'Đã lưu và áp dụng '+draft.name:'Đã lưu '+draft.name);
   }catch(e){say(e.message.replace(/^Error invoking remote method.*?Error: /,''));}finally{setBusy(false);}
 }
 $('saveTemplate').onclick=()=>commit(false);$('applyTemplate').onclick=()=>commit(true);
 document.querySelector('[data-page="spaces"]').addEventListener('click',()=>refresh());
 refresh();
})();

