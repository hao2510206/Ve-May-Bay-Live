function username(value){
 let v=String(value||'').trim();
 if(v.startsWith('https://')){const u=new URL(v);if(!['www.tiktok.com','tiktok.com'].includes(u.hostname))throw Error('Đường dẫn phòng không hợp lệ');v=u.pathname.match(/^\/@([\w.]+)\/live\/?$/)?.[1]||''}
 v=v.replace(/^@/,'');if(!/^[\w.]{1,32}$/.test(v))throw Error('Nhập @tài_khoản hoặc đường dẫn TikTok LIVE');return v;
}
function avatarOf(data){
 const user=data.user||{};
 for(const picture of [user.avatarMedium,user.avatarThumb,user.avatarLarge,user.profilePictureUrl,data.profilePictureUrl]){
   const urls=typeof picture==='string'?[picture]:Array.isArray(picture)?picture:picture?.urlList;
   if(Array.isArray(urls)){const url=urls.find(u=>typeof u==='string'&&/^https:\/\//i.test(u));if(url)return url;}
 }
 return '';
}
const eventTypes=['gift','chat','like','member','follow','share'];
function receiver(report,event){
 let epoch=0,conn=null,timer=null,account='',room='',attempt=0;
 const seen=new Map(),combos=new Map(),follows=new Set();
 const clear=()=>{seen.clear();combos.clear();follows.clear()};
 async function stop(){epoch++;clearTimeout(timer);const old=conn;conn=null;account='';room='';clear();if(old)await old.disconnect().catch(()=>{});report('Đã ngắt kết nối')}
 async function open(id){
  const {TikTokLiveConnection}=await import('tiktok-live-connector');if(id!==epoch)return;
  const c=new TikTokLiveConnection(account,{processInitialData:false});conn=c;let confirmed=false,ended=false;
  const valid=()=>id===epoch&&conn===c&&!ended;
  function retry(reason){if(!valid())return;ended=true;report(reason+' · đang kết nối lại');c.disconnect().catch(()=>{});timer=setTimeout(()=>{if(id===epoch)open(id).catch(()=>report('Không mở được bộ kết nối'))},Math.min(60000,2000*2**Math.min(attempt++,5)))}
  c.on('error',()=>{});c.on('disconnected',()=>retry('Kênh sự kiện bị ngắt'));
  c.on('streamEnd',()=>{if(valid()){ended=true;epoch++;report('Phòng đã kết thúc LIVE');c.disconnect().catch(()=>{})}});
  for(const type of eventTypes)c.on(type,d=>{
   if(!valid())return;
   const actual=String(c.state?.roomId||d.common?.roomId||'');if(!actual||actual==='0')return;
   if(d.common?.roomId&&String(d.common.roomId)!=='0'&&String(d.common.roomId)!==actual)return;
   if(room!==actual){clear();room=actual}
   if(!confirmed){confirmed=true;attempt=0;report('Đang LIVE · @'+account)}
   const uid=String(d.user?.userId||d.user?.id||d.user?.uniqueId||'');if(!uid||uid==='0')return;
   const mid=String(d.common?.msgId||d.msgId||'');if(mid&&mid!=='0'){const key=type+':'+mid;if(seen.has(key))return;seen.set(key,true);if(seen.size>20000)seen.delete(seen.keys().next().value)}
   const giftId=Number(d.giftId),name=String(d.user?.nickname||d.user?.uniqueId||'Khách').slice(0,24);
   let count=type==='like'?Number(d.count??d.likeCount):1;
   if(type==='gift'){if(!giftId)return;count=Number(d.repeatCount||1);const group=String(d.groupId||'');
    if(group&&group!=='0'){const k=[uid,giftId,group].join('/'),old=combos.get(k)||0;combos.set(k,Math.max(old,count));count-=old;if(combos.size>10000)combos.delete(combos.keys().next().value)}
    else if((d.giftDetails?.giftType??d.gift?.type)===1&&!d.repeatEnd)return;
   }
   if(type==='follow'){if(follows.has(uid))return;follows.add(uid)}
   if(!Number.isSafeInteger(count)||count<1)return;
   event({avatar:avatarOf(d),room,type,id:'live:'+uid,name,count,giftId,giftName:d.giftDetails?.giftName||d.gift?.name||'',coins:d.giftDetails?.diamondCount??d.gift?.diamondCount??d.extendedGiftInfo?.diamond_count??null,text:type==='chat'?String(d.content||d.comment||'').slice(0,350):'',test:false});
  });
  try{const result=await c.connect();if(!valid()){await c.disconnect().catch(()=>{});return}
   if(!confirmed)report('Đã vào phòng · chờ bản tin xác nhận');if(room!==String(result.roomId)){clear();room=String(result.roomId)}
  }catch(e){if(!valid())return;if(/offline/i.test(e.name)){ended=true;report('TikTok báo phòng chưa phát LIVE')}else retry('Không kết nối được phòng ('+String(e.name||'lỗi mạng')+')')}
 }
 return {stop,async start(v){const user=username(v);await stop();account=user;attempt=0;report('Đang tìm phòng @'+user);open(epoch).catch(()=>report('Không tải được bộ nhận LIVE'))}};
}
module.exports={receiver,username};
