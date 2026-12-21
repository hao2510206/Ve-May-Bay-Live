const fs = require('fs');
const path = require('path');
const {spawn} = require('child_process');
const names = ['Ngọc Lan · nữ miền Bắc', 'Minh Anh · nữ miền Bắc', 'Quang Huy · nam miền Bắc', 'Thu Hà · nữ miền Bắc', 'Yến Nhi · nữ miền Nam'];
function normalizeWav(input) {
  function valid(b) {
    if (b.length < 44 || b.toString('ascii',0,4) !== 'RIFF' || b.toString('ascii',8,12) !== 'WAVE' || b.readUInt32LE(4)+8 !== b.length) return false;
    let format = false, data = false, align = 0;
    for (let p=12;p+8<=b.length;) {
      const id=b.toString('ascii',p,p+4), n=b.readUInt32LE(p+4); p+=8;
      if (p+n>b.length) return false;
      if (id==='fmt ') {if(n<16 || b.readUInt16LE(p)!==1 || b.readUInt16LE(p+14)!==16) return false; align=b.readUInt16LE(p+12); format=align===b.readUInt16LE(p+2)*2 && b.readUInt32LE(p+4)>0;}
      if (id==='data') data=n>0 && align>0 && n%align===0;
      p+=n+(n%2);
    }
    return format && data;
  }
  if (valid(input)) return input;
  // This Piper Windows build expands LF to CRLF on stdout, including PCM bytes.
  // Repair only an invalid stream; never modify valid binary WAV samples.
  const repaired=Buffer.from(input.toString('latin1').replace(/\r\n/g,'\n'),'latin1');
  if (!valid(repaired)) throw Error('Invalid Piper WAV');
  return repaired;
}
function createSpeech(root = path.join(__dirname, 'tts')) {
  let active = null;
  function stop() { if (active) active.cancel(); }
  function info() {
    const ready = fs.existsSync(path.join(root, 'piper/piper.exe')) && fs.existsSync(path.join(root, 'vi_VN-csa-voice-piper-v3-medium.onnx'));
    return {ok: ready, platform: 'Windows', voices: ready ? names.map((name, i) => ({id: 'piper:' + i, name, model: 'piper'})) : [], message: ready ? '' : 'Thiếu bộ giọng Piper trong bản cài đặt.'};
  }
  function synthesize(data = {}) {
    stop();
    const text = String(data.text || '').replace(/[\r\n\0]/g, ' ').trim().slice(0, 800);
    const english=data.lang==='en';
    const speaker = Number(String(data.voice || 'piper:2').split(':')[1]);
    if (!text || !Number.isInteger(speaker) || speaker < 0 || speaker > (english?903:4)) return Promise.resolve({ok: false, message: 'Nội dung hoặc giọng đọc không hợp lệ.'});
    return new Promise(resolve => {
      let child, timer, done = false;
      const chunks = [];
      const task = {cancel: () => { child?.kill(); finish({ok: false, cancelled: true}); }};
      function finish(result) {
        if (done) return;
        done = true; clearTimeout(timer);
        if (active === task) active = null;
        resolve(result);
      }
      try {
        // Piper/espeak narrow paths fail on accented Windows directories.
        // Resolve assets relative to cwd and stream WAV, avoiding temp-file paths.
        child = spawn(path.join(root, 'piper/piper.exe'), ['--model', english?'en-libritts.onnx':'vi_VN-csa-voice-piper-v3-medium.onnx', '--espeak_data', 'piper/espeak-ng-data', '--speaker',String(speaker), '--output_file', '-'], {cwd: root, windowsHide: true, stdio: ['pipe', 'pipe', 'pipe']});
        active = task;
        child.stdout.on('data', chunk => chunks.push(chunk));
        child.stderr.resume(); child.stdin.on('error', () => {});
        child.on('error', () => finish({ok: false, message: 'Không khởi động được giọng Piper. Hãy kiểm tra bộ cài.'}));
        child.on('close', code => {
          if (done) return;
          try {
            if (code !== 0) throw Error('piper');
            const bytes = normalizeWav(Buffer.concat(chunks));
            finish({ok: true, audio: 'data:audio/wav;base64,' + bytes.toString('base64')});
          } catch { finish({ok: false, message: 'Không tạo được âm thanh. Hãy thử lại giọng đọc.'}); }
        });
        timer = setTimeout(() => {child.kill(); finish({ok: false, message: 'Tạo giọng quá thời gian chờ.'});}, 45000);
        child.stdin.end(text + '\n', 'utf8');
      } catch { finish({ok: false, message: 'Không mở được bộ giọng đọc.'}); }
    });
  }
  return {info, synthesize, stop};
}
function install(ipcMain, app) {
  const speech = createSpeech();
  ipcMain.handle('desktop:speech-info', () => speech.info());
  ipcMain.handle('desktop:speech-synthesize', (_, data) => speech.synthesize(data));
  ipcMain.handle('desktop:speech-stop', () => {speech.stop(); return {ok: true};});
  app.on('before-quit', () => speech.stop());
}
module.exports = {createSpeech, install, normalizeWav};
