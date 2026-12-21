'use strict';

// Numeric chat shortcuts use the provincial vehicle plate prefixes (TT 51/2025/TT-BCA).
// The middle column includes the pre-merger names covered by each destination.
const provinces = [
  ['Hà Nội', 'Hà Tây|HN|Hanoi', '29 30 31 32 33 40'],
  ['Hải Phòng', 'Hải Dương|HP', '15 16 34'],
  ['Huế', 'Thừa Thiên Huế|Huế', '75'],
  ['Đà Nẵng', 'Quảng Nam|ĐN', '43 92'],
  ['Thành phố Hồ Chí Minh', 'Hồ Chí Minh|HCM|TPHCM|Sài Gòn|SG|Bình Dương|Bà Rịa Vũng Tàu|Bà Rịa|Vũng Tàu|BRVT', '41 50 51 52 53 54 55 56 57 58 59 61 72'],
  ['Cần Thơ', 'Hậu Giang|Sóc Trăng|CT', '65 83 95'],
  ['Cao Bằng', '', '11'],
  ['Điện Biên', 'Điện Biên Phủ', '27'],
  ['Hà Tĩnh', '', '38'],
  ['Lai Châu', '', '25'],
  ['Lạng Sơn', '', '12'],
  ['Nghệ An', '', '37'],
  ['Quảng Ninh', 'Hạ Long', '14'],
  ['Thanh Hóa', '', '36'],
  ['Sơn La', '', '26'],
  ['Tuyên Quang', 'Hà Giang', '22 23'],
  ['Lào Cai', 'Yên Bái', '21 24'],
  ['Thái Nguyên', 'Bắc Kạn|Bắc Cạn', '20 97'],
  ['Phú Thọ', 'Hòa Bình|Vĩnh Phúc', '19 28 88'],
  ['Bắc Ninh', 'Bắc Giang', '98 99'],
  ['Hưng Yên', 'Thái Bình', '17 89'],
  ['Ninh Bình', 'Hà Nam|Nam Định', '18 35 90'],
  ['Quảng Trị', 'Quảng Bình', '73 74'],
  ['Quảng Ngãi', 'Kon Tum', '76 82'],
  ['Gia Lai', 'Bình Định|Quy Nhơn', '77 81'],
  ['Khánh Hòa', 'Ninh Thuận|Nha Trang', '79 85'],
  ['Lâm Đồng', 'Đắk Nông|Bình Thuận|Đà Lạt', '48 49 86'],
  ['Đắk Lắk', 'Phú Yên|Đắc Lắc|Đắk Lắc|Buôn Ma Thuột', '47 78'],
  ['Đồng Nai', 'Bình Phước', '39 60 93'],
  ['Tây Ninh', 'Long An', '62 70'],
  ['Vĩnh Long', 'Bến Tre|Trà Vinh', '64 71 84'],
  ['Đồng Tháp', 'Tiền Giang', '63 66'],
  ['Cà Mau', 'Bạc Liêu', '69 94'],
  ['An Giang', 'Kiên Giang|Phú Quốc', '67 68']
];

function normalize(text) {
  return String(text || '').slice(0, 350).toLowerCase().normalize('NFD')
    .replace(/\p{M}/gu, '').replace(/đ/g, 'd').replace(/[^a-z0-9]+/g, ' ').trim();
}

const names = new Map();
const numbers = new Map();
const initials = new Map();
for (const [province, aliases, plates] of provinces) {
  for (const name of [province, ...aliases.split('|').filter(Boolean)]) {
    const key = normalize(name);
    const words = key.split(' ');
    if (words.length > 1) {
      const short = words.map(w => w[0]).join('');
      if (!initials.has(short)) initials.set(short, province);
      else if (initials.get(short) !== province) initials.set(short, null);
    }
    names.set(key, province);
    names.set(key.replaceAll(' ', ''), province);
  }
  for (const plate of plates.split(' ')) numbers.set(plate, province);
}

function destinationFromChat(message) {
  const words = normalize(message);
  if (!words) return;
  // Codes are votes on their own or in a voting phrase. A gift count is ordinary chat.
  const numeric = words.match(/^(?:(?:vote|chon|binh chon|ma tinh|bien so|bay den|di|ve) )?(\d{2})(?: (?:nhe|nha|a|di))?$/);
  if (numeric) return numbers.get(numeric[1]);
  const query = words.replace(/^(?:binh chon|vote|chon|bay den|di|ve) /, '')
    .replace(/^(?:tp|thanh pho|tinh) ?/, '').replace(/ (?:nhe|nha|a|di)$/, '');
  const short = query.replaceAll(' ', '');
  const direct = names.get(short) || initials.get(short);
  if (direct) return direct;
  const found = new Set();
  const tokens = words.split(' ');
  for (let start = 0; start < tokens.length; start++) {
    for (let length = 1; length <= 5 && start + length <= tokens.length; length++) {
      const key = tokens.slice(start, start + length).join(' ');
      const city = names.get(key);
      if (city) found.add(city);
    }
  }
  if (found.size === 1) return found.values().next().value;
}

class DestinationPoll {
  constructor() { this.reset(); }
  reset() {
    this.counts = new Map();
    this.votesByViewer = new Map();
    this.top = [];
    this.closed = false;
  }
  vote(message, viewer, limit) {
    if (this.closed) return;
    const city = destinationFromChat(message);
    if (!city || !viewer) return;
    const used = this.votesByViewer.get(viewer) || 0;
    if (limit > 0 && used >= limit) return;
    this.votesByViewer.set(viewer, used + 1);
    this.counts.set(city, (this.counts.get(city) || 0) + 1);
    // Stable sort preserves the first vote for a province when tied.
    this.top = [...this.counts].sort((a, b) => b[1] - a[1]).slice(0, 3)
      .map(([city, votes]) => ({city, votes}));
    return city;
  }
}

module.exports = {DestinationPoll, destinationFromChat};
