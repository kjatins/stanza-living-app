export * from './base-data.js';
import { PROPERTIES } from './base-data.js';
import { getBooking } from './session.js';

/* ------------------------------------------------------------------
 * 3D room explorer: room configs (metres). Room centred on the origin:
 * x = width (left/right walls), z = depth (back wall z = -D/2 has the window,
 * front wall z = +D/2 has the entrance door), y = up.
 * Every piece of furniture has real dimensions so the 3D model, the 2D floor
 * plan and the spec sheet all come from the same source of truth.
 * ------------------------------------------------------------------ */
const WOOD = '#8a5a3c', WOOD_L = '#c89b6d', LINEN = '#f3efe6', TEAL = '#43b192', NAVY = '#26315f';

function bed(id, x, z, rot = 0, label = 'Single bed') {
  return { id, kind: 'bed', name: label, pos: [x, z], size: [0.95, 0.45, 2.0], rot, color: WOOD, dims: '190 × 90 cm mattress · 6" foam', note: 'Under-bed storage drawers on one side.' };
}
function wardrobe(id, x, z, rot = 0) {
  return { id, kind: 'wardrobe', name: 'Wardrobe', pos: [x, z], size: [1.0, 2.1, 0.58], rot, color: WOOD_L, dims: '100 W × 58 D × 210 H cm', note: 'Two hanging sections, 4 shelves, lockable.' };
}
function desk(id, x, z, rot = 0) {
  return { id, kind: 'desk', name: 'Study desk', pos: [x, z], size: [1.05, 0.75, 0.55], rot, color: WOOD_L, dims: '105 × 55 cm · 75 cm high', note: 'Two charging points and a reading lamp at arm\'s length.' };
}
function chair(id, x, z, rot = 0) {
  return { id, kind: 'chair', name: 'Chair', pos: [x, z], size: [0.46, 0.9, 0.46], rot, color: NAVY, dims: '46 × 46 cm · 90 cm high', note: 'Cushioned seat.' };
}
function side(id, x, z) {
  return { id, kind: 'side', name: 'Bedside table', pos: [x, z], size: [0.42, 0.5, 0.4], rot: 0, color: WOOD_L, dims: '42 × 40 cm · 50 cm high', note: 'One drawer.' };
}

export const ROOM_TYPES = {
  single: {
    id: 'single', label: 'Single', occ: 1, W: 3.4, D: 3.0, H: 2.9,
    furniture: [bed('bed1', -1.22, -0.45), side('side1', -0.48, -1.28), wardrobe('wd1', 1.41, -0.75, -Math.PI / 2), desk('desk1', 0.45, -1.22), chair('ch1', 0.45, -0.7, Math.PI)],
    window: { x: 0.45, w: 1.2 }, door: { x: -1.05, w: 0.9 }, bath: { side: 'right', z: 0.85, w: 0.75 }, ac: { x: -1.0 },
    storage: '1 wardrobe (100 cm) + under-bed drawers', furnitureList: ['Single bed with mattress', 'Wardrobe', 'Study desk & chair', 'Bedside table', 'Split AC', 'Curtains'],
  },
  double: {
    id: 'double', label: 'Double sharing', occ: 2, W: 4.3, D: 3.7, H: 2.9,
    furniture: [bed('bed1', -1.67, -0.82), bed('bed2', 1.67, -0.82), side('side1', -0.95, -1.62), side('side2', 0.95, -1.62), wardrobe('wd1', -1.45, 1.55, Math.PI), wardrobe('wd2', 1.45, 1.55, Math.PI), desk('desk1', 0, -1.57), chair('ch1', 0, -1.05, Math.PI)],
    window: { x: 0, w: 1.4 }, door: { x: 0, w: 0.9 }, bath: { side: 'right', z: 0.75, w: 0.75 }, ac: { x: -1.0 },
    storage: '2 wardrobes (100 cm each) + under-bed drawers', furnitureList: ['2 single beds with mattresses', '2 wardrobes', 'Shared study desk & chair', '2 bedside tables', 'Split AC', 'Curtains'],
  },
  triple: {
    id: 'triple', label: 'Triple sharing', occ: 3, W: 4.9, D: 4.0, H: 2.9,
    furniture: [bed('bed1', -1.97, -0.75), bed('bed2', 1.97, -0.75), bed('bed3', -0.4, -1.5, Math.PI / 2), wardrobe('wd1', -1.85, 1.7, Math.PI), wardrobe('wd2', 0.1, 1.7, Math.PI), wardrobe('wd3', 1.95, 1.7, Math.PI), desk('desk1', 2.175, 0.83, -Math.PI / 2), chair('ch1', 1.7, 0.83, Math.PI / 2)],
    window: { x: 0.5, w: 1.5 }, door: { x: -0.9, w: 0.9 }, bath: { side: 'left', z: 0.83, w: 0.75 }, ac: { x: -1.0 },
    storage: '3 wardrobes (100 cm each) + under-bed drawers', furnitureList: ['3 single beds with mattresses', '3 wardrobes', 'Study desk & chair', 'Split AC', 'Curtains'],
  },
};

export const sqft = t => Math.round(t.W * t.D * 10.764);
export const ftIn = m => { const inches = Math.round(m * 39.37); return `${Math.floor(inches / 12)}' ${inches % 12}"`; };

const VERIFY = ['18 Nov 2026', '12 Nov 2026', '4 Nov 2026'];
const NOTES = [
  'The model shows a standard desk lamp; the actual room has a wall-mounted shelf above the desk.',
  'Curtain colour in the room is navy, not grey as rendered.',
  'Actual wardrobe handles differ slightly from the model.',
];

/* Room options shown upfront for a property (rent per bed). */
export function roomsFor(p) {
  const base = p.price;
  const types = p.studio ? ['single'] : ['single', 'double', 'triple'];
  return types.map((t, i) => {
    const T = ROOM_TYPES[t];
    // Keep room rents consistent with the property's published pricing chips (x1 / x2).
    const rent = p.studio ? base : t === 'single' ? (p.pricing[0]?.[1] ?? base + 1500) : t === 'double' ? (p.pricing[1]?.[1] ?? base) : base - 3200;
    const avail = [[1, 1], [1, 2], [2, 3]][i];
    return {
      key: `${p.id}-${t}`, type: t, T, property: p,
      title: p.studio ? 'Studio · 1 Room' : `${T.label} room`,
      unit: `Room ${[204, 311, 108][i]}`, floor: ['2nd floor', '3rd floor', '1st floor'][i], facing: ['East · morning sun', 'North · soft light', 'West · evening sun'][i],
      rent, deposit: rent, maintenance: 1200, electricity: 'Metered · ~₹800–1,400/mo',
      bedsFree: avail[0], bedsTotal: avail[1], availableFrom: ['Immediately', '1 Dec 2026', '15 Dec 2026'][i],
      bathroom: t === 'triple' ? 'Attached (shared by 3)' : t === 'double' ? 'Attached (shared by 2)' : 'Attached (private)',
      lastVerified: VERIFY[i], verifiedBy: 'Stanza property team', modelNote: NOTES[i],
      included: ['Meals (3/day)', 'Housekeeping', 'Wi-Fi', 'Laundry (4/month)', 'Power backup', 'Maintenance'],
      excluded: ['Electricity (metered)', 'Extra laundry', 'Guest stay charges'],
      distances: [['Nearest metro', '1.2 km · 4 min'], ['Cyber City', '6.8 km · 22 min'], ['Golf Course Road', '3.1 km · 10 min']],
    };
  });
}

export const COMPARE_PLACES = ['Cyber City', 'Udyog Vihar', 'DLF Phase 4', 'Sohna Road'];
export function distanceTo(p, place) {
  let h = 0; for (const c of p.id + place) h = (h * 31 + c.charCodeAt(0)) % 997;
  return (2 + (h % 90) / 10).toFixed(1);
}

/* ------------------------------------------------------------------ resident */
const DEFAULT_RESIDENT = {
  name: 'Jatin', propertyId: 'pisa', unit: 'Room 204', bed: 'Bed B', roomType: 'double',
  rent: 30299, dueDate: '5 Dec 2026', daysToDue: 6, deposit: 30299, moveIn: '12 Jul 2026',
  laundry: { status: 'Ready for pickup', bag: 'Bag #17', since: '4:10 PM' },
};
/* A room reserved in the Explore app becomes the resident's home in the Resident app. */
const BOOKED = getBooking();
export const RESIDENT = BOOKED
  ? { ...DEFAULT_RESIDENT, name: BOOKED.name || DEFAULT_RESIDENT.name, propertyId: BOOKED.propertyId, unit: BOOKED.unit, roomType: BOOKED.roomType, bed: BOOKED.bed || 'Bed A', rent: BOOKED.rent, deposit: BOOKED.deposit, moveIn: BOOKED.moveIn }
  : DEFAULT_RESIDENT;

export const ISSUE_CATEGORIES = [
  { id: 'ac', label: 'AC', icon: 'ac', team: 'Maintenance · HVAC', words: ['ac', 'cool', 'cooling', 'air', 'temperature', 'hot'] },
  { id: 'electrical', label: 'Electrical', icon: 'bolt', team: 'Maintenance · Electrical', words: ['light', 'fan', 'switch', 'socket', 'power', 'bulb', 'electric', 'plug'] },
  { id: 'plumbing', label: 'Plumbing', icon: 'water', team: 'Maintenance · Plumbing', words: ['tap', 'leak', 'water', 'drain', 'flush', 'geyser', 'shower', 'pipe'] },
  { id: 'wifi', label: 'Wi-Fi', icon: 'wifi', team: 'IT Support', words: ['wifi', 'wi-fi', 'internet', 'network', 'router', 'slow', 'connection'] },
  { id: 'housekeeping', label: 'Housekeeping', icon: 'brush', team: 'Housekeeping', words: ['clean', 'dust', 'garbage', 'trash', 'sweep', 'mop', 'dirty'] },
  { id: 'furniture', label: 'Furniture', icon: 'cupboard', team: 'Maintenance · Carpentry', words: ['bed', 'wardrobe', 'chair', 'desk', 'door', 'lock', 'hinge', 'drawer'] },
  { id: 'pest', label: 'Pest control', icon: 'bug', team: 'Pest control', words: ['pest', 'cockroach', 'insect', 'mosquito', 'rat', 'ants', 'bug'] },
  { id: 'food', label: 'Food', icon: 'meal', team: 'Kitchen', words: ['food', 'meal', 'dinner', 'lunch', 'breakfast', 'taste', 'menu'] },
];
export function guessCategory(text) {
  const t = text.toLowerCase();
  let best = null, score = 0;
  for (const c of ISSUE_CATEGORIES) {
    const s = c.words.filter(w => new RegExp(`\\b${w.replace('-', '\\-')}`).test(t)).length;
    if (s > score) { best = c; score = s; }
  }
  return best;
}

export const INITIAL_TICKETS = [
  { id: 'SL-24806', title: 'Bathroom tap leaking', desc: 'The wash basin tap keeps dripping even when fully closed.', category: 'plumbing', location: 'Room 204 · Bathroom', team: 'Maintenance · Plumbing', owner: 'Suresh K.', status: 1, created: '28 Nov, 7:40 PM', nextUpdate: 'Today, 6:30 PM', delayed: false, comments: [], rating: 0, photo: null },
  { id: 'SL-24790', title: 'Wi-Fi drops in the evening', desc: 'Internet disconnects every evening between 9 and 11 PM.', category: 'wifi', location: 'Room 204', team: 'IT Support', owner: 'Ankit S.', status: 3, created: '21 Nov, 9:12 PM', nextUpdate: '—', delayed: false, comments: [], rating: 4, photo: null },
];
export const TICKET_STEPS = ['Raised', 'Assigned', 'In progress', 'Resolved'];

/* ------------------------------------------------------------------ rewards */
export const EARN_WAYS = [
  { id: 'refer', title: 'Refer a friend', pts: 500, sub: 'Credited when your friend moves in', icon: 'user' },
  { id: 'rent', title: 'Pay rent on time', pts: 50, sub: 'Every month, before the due date', icon: 'cal' },
  { id: 'feedback', title: 'Monthly feedback', pts: 25, sub: 'One verified survey per month', icon: 'chat' },
  { id: 'event', title: 'Attend a community event', pts: 30, sub: 'Check in with the event QR', icon: 'star' },
];
export const REWARD_CATALOG = [
  { id: 'r1', title: '₹100 food delivery voucher', pts: 1000, terms: 'Valid 30 days from redemption. Min order ₹199.', icon: 'meal' },
  { id: 'r2', title: '4 extra laundry washes', pts: 600, terms: 'Added to your laundry quota for the current month.', icon: 'laundry' },
  { id: 'r3', title: '₹250 off next month\'s rent', pts: 2500, terms: 'Applied to the next rent invoice. One per month.', icon: 'cal' },
  { id: 'r4', title: 'Café coupon – 1 free coffee', pts: 300, terms: 'Partner cafés near your residence. Valid 14 days.', icon: 'meal' },
];
export const INITIAL_HISTORY = [
  { t: 'Paid November rent on time', pts: 50, d: '3 Nov 2026' },
  { t: 'Referral: Aman moved in', pts: 500, d: '22 Oct 2026' },
  { t: 'Diwali night – event check-in', pts: 30, d: '20 Oct 2026' },
  { t: 'Redeemed café coupon', pts: -300, d: '9 Oct 2026' },
  { t: 'October feedback survey', pts: 25, d: '2 Oct 2026' },
];
export const INITIAL_REFERRALS = [
  { name: 'Aman', status: 'Moved in', credited: true },
  { name: 'Priya', status: 'Visit scheduled · 2 Dec', credited: false },
  { name: 'Kabir', status: 'Invited', credited: false },
];

/* ------------------------------------------------------------------ roommate */
export const PREF_QUESTIONS = [
  { id: 'sleep', q: 'When do you usually sleep?', opts: ['Before 11 PM', '11 PM – 1 AM', 'After 1 AM'] },
  { id: 'clean', q: 'How tidy do you keep your space?', opts: ['Very tidy', 'Tidy most days', 'Relaxed'] },
  { id: 'noise', q: 'What noise level do you prefer at home?', opts: ['Quiet', 'Some music/calls', 'Lively'] },
  { id: 'guests', q: 'How often do you have guests over?', opts: ['Rarely', 'Sometimes', 'Often'] },
  { id: 'food', q: 'Food preference in the room?', opts: ['Vegetarian only', 'No preference'] },
  { id: 'work', q: 'Your usual work / study hours?', opts: ['Day', 'Night shift', 'Hybrid / varies'] },
];
export const PREF_LABEL = { sleep: 'Sleep schedule', clean: 'Cleanliness', noise: 'Noise', guests: 'Guests', food: 'Food in room', work: 'Work hours' };
export const ROOMMATES = [
  { id: 'rohan', name: 'Rohan M.', role: 'Working professional', since: 'Living here since Aug 2026', room: 'Room 311 · Double', prefs: { sleep: '11 PM – 1 AM', clean: 'Tidy most days', noise: 'Quiet', guests: 'Rarely', food: 'No preference', work: 'Day' } },
  { id: 'dev', name: 'Dev P.', role: 'Student · MBA', since: 'Moving in 1 Dec 2026', room: 'Room 311 · Double', prefs: { sleep: 'After 1 AM', clean: 'Relaxed', noise: 'Some music/calls', guests: 'Often', food: 'No preference', work: 'Hybrid / varies' } },
  { id: 'arjun', name: 'Arjun S.', role: 'Working professional', since: 'Living here since Mar 2026', room: 'Room 108 · Triple', prefs: { sleep: 'Before 11 PM', clean: 'Very tidy', noise: 'Quiet', guests: 'Rarely', food: 'Vegetarian only', work: 'Day' } },
];

/* ------------------------------------------------------------------ move-out */
export const NOTICE_DAYS = 30;
export const MOVEOUT_DUES = [
  { t: 'Electricity – November (metered)', amt: 1140, status: 'pending' },
  { t: 'Extra laundry (2 washes)', amt: 200, status: 'pending' },
];
export const DEDUCTIONS = [
  { t: 'Final electricity reading (till checkout)', amt: 650, kind: 'estimated', why: 'Average daily usage × days remaining. Confirmed after the meter is read at inspection.' },
  { t: 'Room cleaning', amt: 0, kind: 'confirmed', why: 'Included in your plan – no charge.' },
  { t: 'Damages', amt: 0, kind: 'estimated', why: 'None reported so far. Only items documented with photos at inspection can be charged.' },
  { t: 'Access card / keys', amt: 0, kind: 'confirmed', why: '₹500 only if not returned.' },
];

export const PROPERTY = id => PROPERTIES.find(p => p.id === id);

/* ------------------------------------------------------------------ v2: reviews & highlights */
const REVIEWERS = [['Arshan', '1 year at Stanza'], ['Priya', '8 months at Stanza'], ['Rohit', '2 years at Stanza'], ['Neha', '5 months at Stanza'], ['Kabir', '1 year at Stanza'], ['Ishita', '3 months at Stanza']];
const REVIEW_TEXT = [
  'Rooms are exactly like the 3D tour – clean, well maintained and the food is genuinely good. Housekeeping is on time every day.',
  'Great location, 5 minutes to the metro. The community events on weekends made it easy to make friends in a new city.',
  'Maintenance requests get picked up quickly. Wi-Fi is fast enough for work calls. Would happily recommend.',
  'Loved the common areas. Meals can get repetitive but the weekly menu changes help. Staff are friendly and helpful.',
  'Safe and secure, CCTV everywhere and a 24x7 guard. The room had more storage than I expected.',
  'Moved in smoothly – the room matched the photos and floor plan. Laundry service is a big plus.',
];
export function reviewsFor(p) {
  const base = p.rating || 4.2;
  return REVIEWER_LIST(p).map(([name, since], i) => ({ name, since, stars: Math.min(5, Math.round(base + (i % 3 === 0 ? 1 : 0))), when: ['2 weeks ago', '1 month ago', '3 weeks ago', '2 months ago', '1 week ago', '5 days ago'][i], text: REVIEW_TEXT[(i + p.name.length) % REVIEW_TEXT.length] }));
}
const REVIEWER_LIST = p => REVIEWERS.map((r, i) => REVIEWERS[(i + p.name.length) % REVIEWERS.length]);
export const reviewCount = p => 40 + ((p.name.length * 37) % 160);
export const MENTIONS = [['Food', 'meal', 18], ['Cleanliness', 'brush', 14], ['Location', 'pin', 12], ['Wi-Fi', 'wifi', 9], ['Staff', 'people', 8]];
export function highlightsFor(p) {
  return [
    ['pin', `In ${p.locality}`, `${p.locality} is close to offices, colleges, cafés and the metro – most residents commute in under 20 minutes.`],
    p.studio ? ['key', 'Private studio living', 'Your own fully furnished space with a kitchenette, attached washroom and housekeeping.'] : ['meal', 'Three fresh meals a day', 'Breakfast, lunch and dinner cooked on site, with a weekly menu you can see in advance.'],
    ['verified', 'Verified rooms, no surprises', 'Every room has a 3D model, measured floor plan and recently verified photos.'],
  ];
}
export const NEARBY = [['Attractions', [['Kingdom of Dreams', '3.1 km'], ['Leisure Valley Park', '1.4 km']]], ['Transit', [['HUDA City Centre Metro', '1.2 km'], ['IFFCO Chowk', '3.8 km']]], ['Food & shopping', [['Galleria Market', '900 m'], ['Ambience Mall', '6.2 km']]]];

/* ------------------------------------------------------------------ v2: real photos
 * Photos from Unsplash (https://unsplash.com/license – free to use, hot-linking is how
 * Unsplash asks images to be served). Picked to match the Stanza look: daylight, warm
 * wood, plants and teal/green accents. A light brand grade is applied in CSS.
 * Each gallery is ordered: 0 hero/common area, 1 single room, 2 shared room,
 * 3 third room, 4 lounge/dining, 5 building – so room-type thumbnails line up.
 */
import { roomImg as svgRoomImg } from './base-data.js';
const U = id => `https://images.unsplash.com/photo-${id}?w=900&h=640&fit=crop&q=70&auto=format`;
const PH = {
  bed: ['1615874959474-d609969a20ed', '1616486029423-aaa4789e8c9a', '1566665797739-1674de7a421a', '1768487422639-7ba3900d0f02', '1774578342100-f779e988c83d', '1595526114035-0d45ed16cfbf', '1778731525620-ae459167c176'],
  shared: ['1787784543094-38d1ad52db3a', '1781415980730-bfcf192e38bc', '1623625434462-e5e42318ae49', '1709805619372-40de3f158e83'],
  studio: ['1522708323590-d24dbb6b0267', '1786564026100-7ad7ae7654b2', '1702014862053-946a122b920d', '1702014859878-5d4743176d28', '1619989652700-9984844cb0ea', '1502672260266-1c1ef2d93688', '1585128792103-0b591f96512e'],
  lounge: ['1763827513396-5917fc6c84f3', '1631679706909-1844bbd07221', '1772797583328-f83bc3f94f80', '1616047006789-b7af5afb8c20', '1583847268964-b28dc8f51f92', '1784790601988-7915393bc5a1', '1773578978637-c9771e7a9913', '1618221195710-dd6b41faaea6', '1774199679021-db3b421867c3'],
  ext: ['1638973140785-3b918e290682', '1542309175-9b88d743f89f', '1775733924031-521cd86c69cc', '1515263487990-61b07816b324', '1516501312919-d0cb0b7b60b8'],
};
const pick = (arr, n) => arr[((n % arr.length) + arr.length) % arr.length];
function gallery(pal) {
  if (pal >= 10) { const i = pal - 10; return [pick(PH.studio, i), pick(PH.studio, i + 2), pick(PH.bed, i + 3), pick(PH.studio, i + 4), pick(PH.lounge, i + 5), pick(PH.ext, i + 1)]; }
  return [pick(PH.lounge, pal), pick(PH.bed, pal), pick(PH.shared, pal), pick(PH.shared, pal + 1), pick(PH.lounge, pal + 4), pick(PH.ext, pal)];
}
/** Overrides base-data's illustrated roomImg: real photos for v2 (pal -1 keeps "images coming soon"). */
export function roomImg(pal, k = 0) {
  if (pal < 0) return svgRoomImg(pal, k);
  return U(pick(gallery(pal), k));
}
// Studios get their own photo sets.
PROPERTIES.forEach(p => { if (p.studio && p.pal >= 0 && p.pal < 10) p.pal += 10; });

/* Onboarding hero: tall crops of the brand-matched lounge and room photos. */
const UT = id => `https://images.unsplash.com/photo-${id}?w=900&h=1400&fit=crop&q=70&auto=format`;
export const HERO_PHOTOS = [PH.lounge[0], PH.bed[1], PH.lounge[3], PH.shared[1]].map(UT);
/** Homes per city/locality – drives the counts shown while picking. */
export const homesIn = (city, locality) => {
  if (city === 'Gurgaon') return locality ? PROPERTIES.filter(p => p.locality === locality).length : PROPERTIES.length;
  let h = 0; for (const c of city + (locality || '')) h = (h * 31 + c.charCodeAt(0)) % 97;
  return locality ? 1 + (h % 6) : 8 + (h % 40);
};
