'use strict';
const fs = require('node:fs');
const path = require('node:path');
const {createHash, randomUUID} = require('node:crypto');
const {nativeImage, clipboard} = require('electron');
const spaces = require('./spaces.js');
const hashPattern = /^[a-f0-9]{64}$/;
const maxBytes = 8 * 1024 * 1024;

module.exports = function templateStore(profile) {
  const folder = path.join(profile, 'space-templates');
  const index = path.join(folder, 'templates.json');
  fs.mkdirSync(folder, {recursive:true});
  let rows = fs.existsSync(index) ? JSON.parse(fs.readFileSync(index, 'utf8')) : [];
  function persist(next) {
    fs.writeFileSync(index+'.tmp', JSON.stringify(next));
    fs.renameSync(index+'.tmp', index);
    rows = next;
  }
  function png(data) {
    if (typeof data !== 'string' || !data.startsWith('data:image/png;base64,') || data.length > maxBytes*1.4)
      throw Error('Ảnh PNG vượt giới hạn 8 MB hoặc sai định dạng.');
    const buf = Buffer.from(data.slice(22), 'base64');
    if (buf.length < 24 || buf.length > maxBytes || !buf.subarray(0,8).equals(Buffer.from('89504e470d0a1a0a','hex')))
      throw Error('Ảnh PNG không hợp lệ.');
    const pixels = buf.readUInt32BE(16) * buf.readUInt32BE(20);
    if (!pixels || pixels > 12582912 || nativeImage.createFromBuffer(buf).isEmpty()) throw Error('Không đọc được ảnh.');
    return buf;
  }
  function save(input) {
    const old = rows.find(r=>r.id === input.id);
    if (input.id && (!old || old.rev !== input.rev)) throw Error('Mẫu đã thay đổi. Hãy mở lại bản đã lưu.');
    const kit = spaces.kits.find(k=>k.id===input.base);
    if (!kit || !spaces.parts(kit).length || (old && old.base !== kit.id)) throw Error('Mẫu gốc không hợp lệ.');
    const name = String(input.name || '').trim();
    if (!name || name.length > 64) throw Error('Tên mẫu cần từ 1 đến 64 ký tự.');
    if (rows.some(r=>r.id!==input.id && r.name.toLocaleLowerCase('vi')===name.toLocaleLowerCase('vi'))) throw Error('Tên mẫu đã được sử dụng.');
    const parts = {}, pending = new Map();
    for (const [key,value] of Object.entries(input.parts || {})) {
      if (!spaces.parts(kit).includes(key)) throw Error('Bộ phận không thuộc mẫu gốc.');
      if (hashPattern.test(value) && fs.existsSync(path.join(folder,value+'.png'))) parts[key]=value;
      else {
        const bytes=png(value), id=createHash('sha256').update(bytes).digest('hex');
        pending.set(id,bytes); parts[key]=id;
      }
    }
    for (const [id,bytes] of pending) {
      const target=path.join(folder,id+'.png');
      if (!fs.existsSync(target)) {
        fs.writeFileSync(target+'.tmp',bytes); fs.renameSync(target+'.tmp',target);
      }
    }
    const style=String(input.style||'').trim().slice(0,1200);
    const partStyles={};
    for(const key of spaces.parts(kit)){
      const note=input.partStyles?.[key];
      if(typeof note==='string'&&note.trim())partStyles[key]=note.trim().slice(0,450);
    }
    const row={style,partStyles,id:old?.id || randomUUID(), rev:(old?.rev || 0)+1, base:kit.id, name, parts};
    persist(old ? rows.map(r=>r===old?row:r) : [...rows,row]);
    return row;
  }
  return {
    list:()=>rows, find:id=>rows.find(r=>r.id===id), save,
    remove(row){
      persist(rows.filter(r=>r.id!==row.id));
      const retained=new Set(rows.flatMap(r=>Object.values(r.parts)));
      for(const hash of new Set(Object.values(row.parts))){
        if(hashPattern.test(hash)&&!retained.has(hash)){
          try{fs.unlinkSync(path.join(folder,hash+'.png'));}
          catch(error){if(error.code!=='ENOENT')console.warn('Không thể dọn ảnh của mẫu đã xóa',error.code);}
        }
      }
    },
    exportOne(row) {return {...row,parts:Object.fromEntries(Object.entries(row.parts).map(([k,h])=>[k,'data:image/png;base64,'+fs.readFileSync(path.join(folder,h+'.png')).toString('base64')]))};},
    async image(url) {
      const u=new URL(url),match=/^\/([a-f0-9]{64})\.png$/.exec(u.pathname);
      if(u.hostname!=='images'||!match)return new Response(null,{status:404});
      try{return new Response(await fs.promises.readFile(path.join(folder,match[1]+'.png')),{headers:{'Content-Type':'image/png','Cache-Control':'public, max-age=31536000, immutable'}});}
      catch{return new Response(null,{status:404});}
    },
    copyPrompt(text){clipboard.writeText(String(text).slice(0,10000));}
  };
};

