/* Mock data + illustration helpers (no real photos are bundled) */

const CITIES = [
  ['Ahmedabad', '#8a4b3a', '#d9a066'], ['Bengaluru', '#3b4fb8', '#e9b84a'], ['Chennai', '#b3322b', '#5b7fa8'], ['Coimbatore', '#3a8aa0', '#c46a3a'],
  ['Dehradun', '#4a8ac0', '#f2f2f2'], ['Delhi', '#2f7f93', '#b8553d'], ['Greater Noida', '#9a5a3d', '#d6a77a'], ['Gurgaon', '#1b2a4a', '#3f8fd0'],
  ['Hyderabad', '#2a54a8', '#c9b38a'], ['Indore', '#4f9a5a', '#c1573b'], ['Kochi', '#5a9a6a', '#c9a060'], ['Manipal', '#d9a45a', '#8a6a4a'],
  ['Mumbai', '#5a82b8', '#6a5a4a'], ['Pune', '#8a5a3a', '#4a4a4a'], ['Vadodara', '#4a7ac8', '#d9b060'],
];

const LOCALITIES = {
  Gurgaon: ['Badshahpur', 'DLF Phase 4', 'Golf Course Extension', 'Golf Course Road', 'HUDA City Center', 'Medanta', 'Old Gurgaon', 'Sohna Road', 'Udyog Vihar'],
  Delhi: ['Laxmi Nagar', 'North Campus', 'South Campus', 'Mukherjee Nagar', 'Karol Bagh', 'Saket'],
  _default: ['City Center', 'Railway Station Area', 'Main Market', 'Tech Park Road', 'University Area', 'Old Town'],
};

const AMENITY_ICONS = {
  'Attached Balcony': 'balcony', 'Air Conditioning': 'ac', 'Attached Washroom': 'bath', 'Spacious Cupboard': 'cupboard',
  'High-Speed WIFI': 'wifi', 'Professional Housekeeping': 'brush', 'Spacious Refrigerator': 'fridge', 'Washing Machine': 'washer',
  '24x7 Security Surveillance': 'shield', 'Flat Screen Television': 'tv', 'Hot and Delicious Meals': 'meal', 'Laundry Service': 'laundry',
  'Water Purifier': 'water',
};

const PRICE_PG = { 'Pisa House': [30299, 30299], 'Tortosa House': [29099] };

/* kind: PG | Studio */
const PROPERTIES = [
  { id: 'pisa', kind: 'PG', name: 'Pisa House', locality: 'HUDA City Center', price: 28799, tag: 'Hot', unisex: true, rating: 3.9, ribbon: 'google', ribbonText: '3.9 on Google', pal: 4,
    address: 'House No 139, RD City, Indira Colony Road, City, Sector 52, Gurugram, Haryana 122001', pricing: [['x1', 30299], ['x2', 30299]],
    amen: ['Attached Balcony', 'Air Conditioning', 'Attached Washroom', 'Spacious Cupboard'],
    services: ['Hot and Delicious Meals', 'High-Speed WIFI', 'Laundry Service', 'Professional Housekeeping', 'Spacious Refrigerator', 'Washing Machine', '24x7 Security Surveillance', 'Water Purifier', 'Flat Screen Television'], gender: 'Unisex', viewing: '10+Viewing Now' },
  { id: 'dunkirk', kind: 'PG', name: 'Dunkirk House', locality: 'Sohna Road', price: 11099, tag: 'Popular', unisex: true, rating: 4.1, ribbon: 'viewing', ribbonText: '20+Viewing Now', pal: 1,
    address: 'Plot 22, Sohna Road, Sector 48, Gurugram, Haryana 122018', pricing: [['x1', 11099], ['x2', 9499]],
    amen: ['Attached Balcony', 'Air Conditioning', 'Attached Washroom', 'Spacious Cupboard'],
    services: ['Hot and Delicious Meals', 'High-Speed WIFI', 'Laundry Service', 'Professional Housekeeping', '24x7 Security Surveillance', 'Flat Screen Television'], gender: 'Unisex', viewing: '20+Viewing Now' },
  { id: 'tortosa', kind: 'PG', name: 'Tortosa House', locality: 'Golf Course Extension', price: 27699, tag: 'Popular', unisex: true, rating: 4.3, ribbon: 'google', ribbonText: 'Rated 4.3 on Google', pal: 2,
    address: 'Oyo Collection Hongkong Bazar, G-15, Sushant Lok 2, Sector 57, Golf Course Extension, Gurgaon', pricing: [['x1', 29099]],
    amen: ['Attached Balcony', 'Air Conditioning', 'Attached Washroom', 'Spacious Cupboard'],
    services: ['Hot and Delicious Meals', 'High-Speed WIFI', 'Laundry Service', 'Professional Housekeeping', '24x7 Security Surveillance'], gender: 'Unisex', viewing: '24+Viewing Now' },
  { id: 'tatvam', kind: 'PG', name: 'Tatvam Villas Road', locality: 'Sohna Road', price: 44999, tag: 'Hot', unisex: true, rating: 4.0, ribbon: 'prof', ribbonText: 'Preferred by Professionals', pal: 0,
    address: 'Tatvam Villas, Sohna Road, Sector 49, Gurugram, Haryana 122018', pricing: [['x1', 44999]],
    amen: ['Attached Balcony', 'Air Conditioning', 'Attached Washroom'],
    services: ['High-Speed WIFI', 'Professional Housekeeping', '24x7 Security Surveillance', 'Flat Screen Television'], gender: 'Unisex', viewing: '8+Viewing Now' },
  /* Studios */
  { id: 's28', kind: 'Studio', name: 'Sector 28', locality: 'DLF Phase 4', price: 42699, tag: 'Popular', pal: 3, address: 'First Floor, Sector 28, Gurugram, Haryana – 122002', amen: ['Attached Washroom'], studio: true },
  { id: 's52', kind: 'Studio', name: 'Sector 52', locality: 'HUDA City Center', price: 34099, tag: 'Popular', pal: 0, address: 'First Floor, Gurugram, Haryana – 122022', amen: ['Attached Washroom'], studio: true },
  { id: 'jal', kind: 'Studio', name: 'Jal Vayu Vihar', locality: 'HUDA City Center', price: 35699, tag: 'Hot', pal: 1, address: 'Jal Vayu Vihar, Sector 56, Gurugram, Haryana – 122011', amen: ['Attached Washroom'], studio: true },
  { id: 's51', kind: 'Studio', name: 'Sector 51', locality: 'Golf Course Extension', price: 39699, tag: 'Popular', pal: 2, address: 'Second Floor, Sector 51, Gurugram, Haryana – 122003', amen: ['Attached Washroom'], studio: true },
  { id: 's56', kind: 'Studio', name: 'Sector 56', locality: 'Golf Course Road', price: 37199, tag: 'Hot', pal: 3, address: 'Ground Floor, Sector 56, Gurugram, Haryana – 122011', amen: ['Attached Washroom'], studio: true },
  { id: 's43', kind: 'Studio', name: 'Sector 43', locality: 'Golf Course Road', price: 53799, tag: 'Popular', pal: 4, address: 'Third Floor, Sector 43, Gurugram, Haryana – 122009', amen: ['Attached Washroom'], studio: true },
  { id: 's50', kind: 'Studio', name: 'Sector 50', locality: 'Golf Course Extension', price: 31799, tag: '', pal: 1, address: 'First Floor, Sector 50, Gurugram, Haryana – 122018', amen: ['Attached Washroom'], studio: true },
  { id: 's39', kind: 'Studio', name: 'Sector 39', locality: 'Medanta', price: 25399, tag: '', pal: -1, address: 'Ground Floor, Sector 39, Gurugram, Haryana – 122001', amen: ['Attached Washroom'], studio: true },
];

PROPERTIES.forEach(p => {
  if (p.studio) {
    p.pricing = [['1 ROOM', p.price], ['3 BHK', p.price * 3 + 20502 - 0]];
    p.pricing[1][1] = p.id === 's52' ? 123299 : Math.round(p.price * 3.6 / 100) * 100 - 1;
    p.amen = ['Air Conditioning', 'Attached Washroom', 'Spacious Cupboard'];
    p.services = ['High-Speed WIFI', 'Professional Housekeeping', 'Spacious Refrigerator', 'Washing Machine', '24x7 Security Surveillance', 'Flat Screen Television'];
  }
});

const TIME_SLOTS = ['9 AM - 12 PM', '12 PM - 3 PM', '3 PM - 6 PM', '6 PM - 9 PM'];

const FOOD = (() => {
  const pool = {
    B: ['Aloo Bhaji', 'Aloo Tikki (Mini)', 'Boiled Egg', 'Hot Milk', 'Live Tea - cardamom', 'Pickle', 'Tawa Paratha', 'Black Chana Masala', 'Plain Poori', 'Bread Butter Jam', 'Masala Omelete', 'Mini Cutlet', 'Rawa Upma with Vegetables', 'Amritsari Chole', 'Bhatura'],
    L: ['Cucumber Raita', 'Dal Makhani', 'Green Salad', 'Mix Veg Curry', 'Plain Rice', 'ROTI', 'Chole Masala', 'Aloo Tamatar Rasila', 'Dhaba Dal', 'Egg Curry', 'Boondi Raita', 'Matar Methi Malai'],
    D: ['Dal Tadka', 'Green Salad', 'Mix Veg Raita', 'Plain Rice', 'ROTI', 'Soya Mutter Masala', 'Kadai Paneer', 'Parsi Dal', 'Chicken-Tariwala', 'Gobhi Aloo Masala', 'Veg Kofta Curry', 'Mixed Dal Tadka', 'Phirni'],
  };
  const fixed = {
    0: { B: ['Aloo Bhaji', 'Aloo Tikki (Mini)', 'Boiled Egg', 'Hot Milk', 'Live Tea - cardamom', 'Pickle', 'Tawa Paratha'], L: ['Cucumber Raita', 'Dal Makhani', 'Green Salad', 'Mix Veg Curry', 'Plain Rice', 'ROTI'], D: ['Dal Tadka', 'Green Salad', 'Mix Veg Raita', 'Plain Rice', 'ROTI', 'Soya Mutter Masala'] },
    2: { B: ['Black Chana Masala', 'Hot Milk', 'Live Tea - Ginger', 'Pickle', 'Plain Poori'], L: ['Aloo Tamatar Rasila', 'Chole Masala', 'Green Salad', 'Mix Veg Raita', 'Plain Rice', 'ROTI'], D: ['Chicken-Tariwala', 'Green Salad', 'Kadai Paneer', 'Parsi Dal', 'Plain Rice', 'ROTI'] },
    4: { B: ['Amritsari Chole', 'Bhatura', 'Bread Butter Jam', 'Hot Milk', 'Live Tea - Masala', 'Pickle'], L: ['Dhaba Dal', 'Egg Curry', 'Green Salad', 'Plain Rice', 'ROTI', 'Soya Chaap Masala'], D: ['Black Chana Masala', 'Gobhi Aloo Masala', 'Green Salad', 'Mix Veg Raita', 'Plain Rice', 'ROTI'] },
    5: { B: ['Bread Butter Jam', 'Brinjal Sambar', 'Hot Milk', 'Live Tea - cardamom', 'Masala Omelete', 'Mini Cutlet', 'Onion & Tomato Chutney', 'Rawa Upma with Vegetables'], L: ['Black Masoor Dal', 'Boondi Raita', 'Green Salad', 'Matar Methi Malai', 'Plain Rice', 'ROTI'], D: ['Green Salad', 'Mixed Dal Tadka', 'Phirni', 'Plain Rice', 'ROTI', 'Veg Kofta Curry'] },
  };
  const days = [];
  for (let d = 0; d < 7; d++) {
    if (fixed[d]) { days.push(fixed[d]); continue; }
    const pick = (arr, n, s) => Array.from({ length: n }, (_, i) => arr[(s + i * 3) % arr.length]);
    days.push({ B: pick(pool.B, 6, d), L: ['Green Salad', ...pick(pool.L, 4, d + 1), 'ROTI'], D: ['Green Salad', ...pick(pool.D, 4, d + 2), 'ROTI'] });
  }
  return days;
})();

const ABOUT_PROPERTY = name => `${name} – PG in Golf Course Extension, Gurgaon\n${name} is a thoughtfully designed PG in Golf Course Extension, Gurgaon, offering comfortable and secure living for students and working professionals. For residents also exploring a PG in Gurgaon with coverage across the full city, Stanza Living's network spans all major zones. The location is well-known for its premium residential developments and proximity to corporate hubs. Situated along Golf Course Extension Road, residents benefit from excellent connectivity to Sohna Road, Cyber City, Udyog Vihar, and other key business districts. Daily essentials such as supermarkets, cafes, hospitals, banks, and public transport are easily accessible. The property features fully furnished rooms, high-speed Wi-Fi, freshly prepared daily meals, regular housekeeping, laundry support, and well-maintained common areas. With CCTV surveillance, secure entry systems, and dedicated support staff, ${name} ensures a safe and hassle-free living experience.\nElectricity Charges: Based on actual consumption.\nCharges will be applied separately as per the applicable State Electricity Board tariffs, along with any necessary convenience charges, wherever applicable. Additionally, applicable GST will be charged. Please always check whether electricity charges are included in the rent or billed separately.`;

const ABOUT_STUDIO = name => `Fully furnished rooms for rent in an independent building near Kavuri Hills, Hyderabad with amenities furniture, AC, storage cupboards, wardrobes, balcony, attached washroom and high-speed wifi - rooms and entire flats for rent`;

/* ---------- Illustrations (SVG data URIs) ---------- */
const PALETTES = [
  { wall: '#f3c9a8', wall2: '#e9a97d', floor: '#d9b28a', rug: '#26315f', sofa: '#9a4a2c', accent: '#f5a623' },
  { wall: '#e7e3d6', wall2: '#cfc7b0', floor: '#c9c3b8', rug: '#2f6f8f', sofa: '#d9a21b', accent: '#f2c500' },
  { wall: '#c9c6dc', wall2: '#a7a3c8', floor: '#bdb6b0', rug: '#243d8c', sofa: '#7a6a4a', accent: '#e8b100' },
  { wall: '#d9d6e8', wall2: '#b4afd0', floor: '#cfc8c0', rug: '#1f3a8f', sofa: '#8a7a4f', accent: '#f0b400' },
  { wall: '#3d6b4a', wall2: '#2f5a3c', floor: '#2b3036', rug: '#e8a21f', sofa: '#b9bfc6', accent: '#3fb59a' },
];

function roomSvg(pal, variant = 0, w = 600, h = 400) {
  if (pal < 0) {
    return `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 ${w} ${h}'><rect width='100%' height='100%' fill='#eceef6'/><text x='50%' y='42%' text-anchor='middle' font-family='Outfit,sans-serif' font-weight='700' font-size='58' fill='#6a7a8a' opacity='.8'>IMAGES</text><text x='50%' y='60%' text-anchor='middle' font-family='Outfit,sans-serif' font-weight='700' font-size='58' fill='#3fae8f'>COMING SOON</text></svg>`;
  }
  const P = PALETTES[pal % PALETTES.length];
  const v = variant % 4;
  const wall = v % 2 ? P.wall2 : P.wall;
  const sofaX = [90, 220, 60, 300][v];
  let s = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 ${w} ${h}'>`;
  s += `<defs><linearGradient id='g' x1='0' y1='0' x2='0' y2='1'><stop offset='0' stop-color='${wall}'/><stop offset='1' stop-color='${P.wall2}'/></linearGradient></defs>`;
  s += `<rect width='${w}' height='${h}' fill='url(#g)'/>`;
  s += `<rect y='${h * .62}' width='${w}' height='${h * .38}' fill='${P.floor}'/>`;
  s += `<rect y='${h * .62}' width='${w}' height='6' fill='rgba(0,0,0,.08)'/>`;
  // window
  s += `<rect x='${v % 2 ? 40 : 420}' y='60' width='120' height='150' rx='4' fill='#cfe6f3'/><rect x='${v % 2 ? 98 : 478}' y='60' width='4' height='150' fill='rgba(255,255,255,.8)'/>`;
  // frames
  s += `<g fill='${P.accent}'><rect x='${200 + v * 12}' y='70' width='52' height='60'/><rect x='${262 + v * 12}' y='70' width='52' height='60' fill='#3fae8f'/><rect x='${324 + v * 12}' y='70' width='52' height='60' fill='#e2573d'/></g>`;
  // rug
  s += `<polygon points='${sofaX - 20},330 ${sofaX + 330},330 ${sofaX + 380},385 ${sofaX - 70},385' fill='${P.rug}'/>`;
  // sofa
  s += `<rect x='${sofaX}' y='235' width='280' height='64' rx='14' fill='${P.sofa}'/><rect x='${sofaX - 14}' y='255' width='40' height='64' rx='14' fill='${P.sofa}'/><rect x='${sofaX + 254}' y='255' width='40' height='64' rx='14' fill='${P.sofa}'/>`;
  s += `<rect x='${sofaX + 30}' y='215' width='220' height='40' rx='12' fill='${P.sofa}' opacity='.9'/>`;
  // table + plant
  s += `<rect x='${sofaX + 70}' y='318' width='140' height='12' rx='3' fill='#4a3a2e'/>`;
  s += `<circle cx='${sofaX + 330}' cy='210' r='34' fill='#4c8a4a'/><rect x='${sofaX + 326}' y='235' width='8' height='60' fill='#6a4a2a'/>`;
  s += `</svg>`;
  return s;
}
function roomImg(pal, variant = 0) { return 'data:image/svg+xml;utf8,' + encodeURIComponent(roomSvg(pal, variant)); }

function cityImg(c, i) {
  const [name, a, b] = CITIES[i];
  const s = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 62'><defs><linearGradient id='g' x1='0' y1='0' x2='0' y2='1'><stop offset='0' stop-color='${a}'/><stop offset='1' stop-color='${b}'/></linearGradient></defs><rect width='100' height='62' fill='url(#g)'/><path d='M0 62V40l12-6 8 4 10-14 8 10 10-18 12 14 10-8 12 12 18-4v32z' fill='rgba(0,0,0,.28)'/></svg>`;
  return 'data:image/svg+xml;utf8,' + encodeURIComponent(s);
}

function foodImg(name) {
  let h = 0; for (const c of name) h = (h * 31 + c.charCodeAt(0)) % 360;
  const s = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 40 40'><rect width='40' height='40' fill='#2c2a28'/><circle cx='20' cy='20' r='16' fill='#e9e6e0'/><circle cx='20' cy='20' r='11' fill='hsl(${(h % 60) + 18} 70% 45%)'/><circle cx='17' cy='17' r='4' fill='hsl(${(h % 60) + 30} 75% 58%)'/></svg>`;
  return 'data:image/svg+xml;utf8,' + encodeURIComponent(s);
}

/* ---------- Icons ---------- */
const ICON = {
  back: '<path d="M19 12H5M11 5l-7 7 7 7"/>',
  share: '<circle cx="18" cy="5" r="2.4"/><circle cx="6" cy="12" r="2.4"/><circle cx="18" cy="19" r="2.4"/><path d="M8.2 10.8l7.6-4.4M8.2 13.2l7.6 4.4"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>',
  chevR: '<path d="M9 5l7 7-7 7"/>',
  chevD: '<path d="M6 9l6 6 6-6"/>',
  filter: '<path d="M4 5h16l-6.2 7.4V19l-3.6-2v-4.6z"/>',
  sort: '<circle cx="8" cy="7" r="2.3"/><path d="M13 7h7M4 7H5.7M16 17h-1M4 17h8"/><circle cx="16" cy="17" r="2.3"/>',
  cal: '<rect x="4" y="5" width="16" height="15" rx="2.5"/><path d="M4 10h16M8 3v4M16 3v4"/>',
  wifi: '<path d="M3 9c5.5-4.5 12.5-4.5 18 0M6 12.5c3.5-3 8.5-3 12 0M9 16c1.8-1.4 4.2-1.4 6 0"/><circle cx="12" cy="19" r=".8"/>',
  shield: '<path d="M12 3l7 3v5.5c0 4.3-3 7.7-7 9.5-4-1.8-7-5.2-7-9.5V6z"/><path d="M8.8 12l2.3 2.3 4-4.3"/>',
  tv: '<rect x="3" y="5" width="18" height="12" rx="2"/><path d="M9 20h6"/>',
  washer: '<rect x="4" y="3" width="16" height="18" rx="2.5"/><circle cx="12" cy="13.5" r="4.2"/><path d="M7 6.5h2"/>',
  fridge: '<rect x="6" y="3" width="12" height="18" rx="2.5"/><path d="M6 10h12M9 6v1.5M9 13v3"/>',
  brush: '<path d="M14 4l6 6-8 8H6l-1-1v-4z"/><path d="M5 19l5-5"/>',
  ac: '<rect x="3" y="5" width="18" height="8" rx="2.5"/><path d="M7 17c0 1.5-1 1.5-1 3M12 17c0 1.5-1 1.5-1 3M17 17c0 1.5-1 1.5-1 3"/>',
  bath: '<path d="M5 12h14v2.5a4 4 0 01-4 4H9a4 4 0 01-4-4zM7 12V6.5A2.5 2.5 0 0111.5 5M7 19l-1 2M17 19l1 2"/>',
  cupboard: '<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M12 3v18M9 11v2M15 11v2"/>',
  balcony: '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M5 12h14M9 12v9M15 12v9"/>',
  meal: '<path d="M7 3v7a2.5 2.5 0 005 0V3M9.5 3v18M17 3c-2 2-2.5 5-2.5 8h2.5v10"/>',
  laundry: '<rect x="4" y="3" width="16" height="18" rx="2.5"/><circle cx="12" cy="13.5" r="4.2"/>',
  water: '<path d="M12 3c3.5 4.4 6 7.4 6 10.5a6 6 0 01-12 0C6 10.4 8.5 7.4 12 3z"/>',
  bolt: '<path d="M13 2L5 14h6l-1 8 8-12h-6z"/>',
  star: '<path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8-5.2-2.8-5.2 2.8 1-5.8-4.3-4.1 5.9-.9z"/>',
  phone: '<path d="M6.5 3.5l3 .5 1 4-2 1.5a12 12 0 005.5 5.5L15.5 13l4 1 .5 3c0 1.5-1.5 3-3.5 3C10 20 4 14 4 7c0-2 1.5-3.5 2.5-3.5z"/>',
  chat: '<path d="M4 5h16v11H9l-5 4z"/>',
  dir: '<circle cx="12" cy="12" r="8"/><path d="M12 8l-2 6 6-2z"/>',
  user: '<circle cx="12" cy="8.5" r="4"/><path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7z"/>',
  close: '<path d="M6 6l12 12M18 6L6 18"/>',
  up: '<path d="M6 11l6-6 6 6M12 5v14"/>',
  city: '<path d="M4 21V9l6-3v15M10 21V4l8 3v14M3 21h18M7 12h.01M7 16h.01M14 10h.01M14 14h.01M14 18h.01"/>',
  wa: '<path d="M12 3a9 9 0 00-7.7 13.6L3 21l4.5-1.2A9 9 0 1012 3z"/><path d="M8.7 8.2c.3-.5.6-.5.9-.5l.7 1.6-.7 1c.6 1.2 1.7 2.2 3 2.8l1-.9 1.6.8c0 .6-.3 1.3-1.1 1.6-1.5.5-5.2-1.5-6.3-4.1-.2-.7.1-1.6.9-2.3z"/>',
};
function icon(n, size = 20, extra = '') {
  return `<svg class="ic ${extra}" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${ICON[n] || ICON.city}</svg>`;
}

export { CITIES, LOCALITIES, AMENITY_ICONS, PROPERTIES, TIME_SLOTS, FOOD, ABOUT_PROPERTY, ABOUT_STUDIO, PALETTES, roomImg, cityImg, foodImg, ICON };
