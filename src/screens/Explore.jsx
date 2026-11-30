import { useEffect, useMemo, useRef, useState } from 'react';
import { useApp, Icon, TopBar, Amenity, rupee } from '../lib/ui.jsx';
import { PROPERTIES, LOCALITIES, AMENITY_ICONS, FOOD, TIME_SLOTS, ABOUT_PROPERTY, ABOUT_STUDIO, roomImg, foodImg, roomsFor, PROPERTY } from '../lib/data.js';

export const BUDGETS = { 'Below ₹20,000': [0, 20000], '₹20,000 – ₹30,000': [20000, 30000], '₹30,000 – ₹40,000': [30000, 40000], 'Above ₹40,000': [40000, 1e9] };

function useTyping(words) {
  const [txt, setTxt] = useState('');
  useEffect(() => {
    let wi = 0, ci = 0, dir = 1, hold = 0;
    const t = setInterval(() => {
      if (hold > 0) { hold--; return; }
      ci += dir; setTxt(words[wi].slice(0, ci));
      if (ci >= words[wi].length) { dir = -1; hold = 6; } else if (ci <= 0) { dir = 1; wi = (wi + 1) % words.length; }
    }, 120);
    return () => clearInterval(t);
  }, []);
  return txt;
}

function Carousel({ pal, n = 4, onTap, auto }) {
  const ref = useRef();
  const [i, setI] = useState(0);
  useEffect(() => {
    if (!auto) return;
    let k = 0;
    const t = setInterval(() => { const el = ref.current; if (!el) return; k = (k + 1) % n; el.scrollTo({ left: k * el.clientWidth, behavior: 'smooth' }); }, 3200 + Math.random() * 1200);
    return () => clearInterval(t);
  }, [auto, n]);
  return (
    <>
      <div className="carousel" ref={ref} onScroll={e => setI(Math.round(e.target.scrollLeft / e.target.clientWidth))}>
        {Array.from({ length: n }, (_, k) => <img key={k} src={roomImg(pal, k)} alt="" onClick={onTap} />)}
      </div>
      <div className="dots">{Array.from({ length: n }, (_, k) => <i key={k} className={k === i ? 'on' : ''} />)}</div>
    </>
  );
}

function PropertyCard({ p }) {
  const { go } = useApp();
  const amen = p.studio ? ['Attached Washroom'] : p.amen.slice(0, 3);
  return (
    <div className="card" onClick={() => go('detail', { id: p.id })}>
      <div className="media">
        <Carousel pal={p.pal} auto />
        {p.tag === 'Hot' && <div className="tagc hot">Hot<small>Selling</small></div>}
        {p.tag === 'Popular' && <div className="tagc pop">Most<small>Popular</small></div>}
        {p.unisex && <div className="unisex"><Icon n="user" s={12} /> Unisex</div>}
        {!p.studio && <div className="badge3d"><Icon n="cube" s={12} /> 3D tour</div>}
        {p.ribbonText && !p.studio && (
          <div className="ribbon">{p.ribbon === 'google' ? <><b>G</b><span style={{ color: '#f5b400' }}>★</span></> : <Icon n="user" s={12} />}<span>{p.ribbonText}</span></div>
        )}
      </div>
      <div className="info"><div><h3>{p.name}</h3><div className="loc">{p.locality}</div></div><div className="price">Starts from<b>{rupee(p.price)}</b></div></div>
      <div className="amens">{amen.map(a => <Amenity key={a} a={a} icon={AMENITY_ICONS[a] || 'bath'} />)}</div>
    </div>
  );
}

export function Home() {
  const { S, set, go, sheet } = useApp();
  const word = useTyping(['location', 'landmark', 'college', 'office']);
  const [scrolled, setScrolled] = useState(false);
  const sc = useRef();

  const list = useMemo(() => {
    let l = PROPERTIES.filter(p => p.kind === S.mode);
    const f = S.filt;
    if (f.Gender.length && S.mode === 'PG') l = l.filter(p => f.Gender.includes(p.gender));
    if (f.Budget.length) l = l.filter(p => f.Budget.some(b => { const [lo, hi] = BUDGETS[b]; return p.price >= lo && p.price < hi; }));
    if (f.Amenities.length) l = l.filter(p => f.Amenities.every(a => p.amen.includes(a)));
    if (f.Services.length) l = l.filter(p => f.Services.every(a => (p.services || []).includes(a)));
    if (f.Collection.length) l = l.filter(p => f.Collection.some(c => (c === 'Hot Selling' && p.tag === 'Hot') || (c === 'Popular' && p.tag === 'Popular')));
    if (S.sort === 'low') l = [...l].sort((a, b) => a.price - b.price);
    if (S.sort === 'high') l = [...l].sort((a, b) => b.price - a.price);
    return l;
  }, [S.mode, S.filt, S.sort]);
  const matched = S.locs.length ? list.filter(p => S.locs.includes(p.locality)) : [];
  const first = matched.length ? matched : list;
  const rest = matched.length ? list.filter(p => !S.locs.includes(p.locality)) : [];
  const total = Object.values(S.filt).reduce((a, b) => a + b.length, 0) + S.locs.length;

  const openSort = () => sheet(close => <SortSheet close={close} />, 'sf');
  const openFilters = () => sheet(close => <FilterSheet close={close} />, 'sf');

  return (
    <div className={`screen home ${scrolled ? 'scrolled' : ''}`}>
      <div className="scroll" ref={sc} onScroll={e => setScrolled(e.target.scrollTop > 150)}>
        <div className="hhead">
          <svg className="bldg" viewBox="0 0 360 130" fill="#fff"><path d="M30 130V60l40-18 40 18v70zM120 130V30l50-20 50 20v100zM230 130V70l40-16 40 16v60z" opacity=".5" /><path d="M120 30l50 20 50-20M30 60l40 18 40-18M230 70l40 16 40-16" stroke="#fff" fill="none" opacity=".7" /></svg>
          <div className="hi">Hey there!</div>
          <button className="loc" onClick={() => go('city')}>{S.city} <Icon n="chevD" s={14} /></button>
          <button className="avatar" onClick={() => go('profile')} aria-label="Profile"><Icon n="user" s={28} /></button>
          <div className="tag-h">Homey Comfort<span>Conveniently Yours!</span></div>
        </div>
        <div className="stick">
          <div className="searchbox"><Icon n="search" s={20} /><span>Search for <em>{word}</em></span></div>
          <div className="toggle">
            {['PG', 'Studio'].map(m => <button key={m} className={S.mode === m ? 'on' : ''} onClick={() => { set({ mode: m }); sc.current.scrollTop = 0; }}>Looking for {m}</button>)}
          </div>
          <div className="loc-chips">{S.locs.map(l => <span key={l} className="c">{l}</span>)}</div>
        </div>
        <div className="list-h">Great! We've picked the best stays for you</div>
        {!list.length && <div className="empty" style={{ padding: '60px 0' }}>No properties match your filters</div>}
        {first.map(p => <PropertyCard key={p.id} p={p} />)}
        {rest.length > 0 && <>
          <div className="list-h" style={{ marginTop: 4 }}>Similar properties nearby</div>
          {rest.map(p => <PropertyCard key={p.id} p={p} />)}
          {S.mode === 'Studio' && <div className="collections"><h4>Explore our collections</h4><div className="row"><div className="cc"><span className="big">🔥</span>Hot Selling</div><div className="cc"><span className="big">👥</span>Popular</div></div></div>}
        </>}
      </div>
      <div className="bottombar">
        <button onClick={openSort}><Icon n="sort" s={22} />Sort By</button><div className="sep" />
        <button onClick={openFilters}><Icon n="filter" s={22} />Filters{total > 0 && <span className="badge">{total}</span>}</button>
      </div>
    </div>
  );
}
Home.sb = 'light';

export function SortSheet({ close }) {
  const { S, set } = useApp();
  const [cur, setCur] = useState(S.sort);
  const opts = [['low', 'Price: Low to High'], ['high', 'Price: High to Low'], ['pop', 'Sort By: Popularity']];
  return (
    <>
      <h3>Sort By</h3>
      <div className="body"><div className="tabs"><button className="on">Sort By</button></div>
        <div className="opts">{opts.map(([k, l]) => <button key={k} className="opt" onClick={() => setCur(k)}><span className={`rad ${cur === k ? 'on' : ''}`} />{l}</button>)}</div></div>
      <div className="foot"><button className="btn outline" onClick={() => setCur('pop')}>Clear All</button><button className="btn" onClick={() => { set({ sort: cur }); close(); }}>Apply</button></div>
    </>
  );
}

export function FilterSheet({ close }) {
  const { S, set } = useApp();
  const tabs = ['Locality', 'Budget', 'Gender', 'Occupancy', 'Amenities', 'Services', 'Collection'];
  const opts = {
    Locality: LOCALITIES[S.city] || LOCALITIES._default, Budget: Object.keys(BUDGETS), Gender: ['Unisex', 'Male', 'Female'], Occupancy: ['Single', 'Double', 'Triple'],
    Amenities: ['Attached Balcony', 'Air Conditioning', 'Attached Washroom', 'Spacious Cupboard'],
    Services: ['High-Speed WIFI', 'Professional Housekeeping', 'Spacious Refrigerator', 'Washing Machine', '24x7 Security Surveillance', 'Flat Screen Television'], Collection: ['Hot Selling', 'Popular'],
  };
  const [tab, setTab] = useState('Locality');
  const [d, setD] = useState(() => ({ ...S.filt, Locality: [...S.locs] }));
  const tog = o => setD(x => ({ ...x, [tab]: x[tab].includes(o) ? x[tab].filter(y => y !== o) : [...x[tab], o] }));
  return (
    <>
      <h3>Filters</h3>
      <div className="body">
        <div className="tabs">{tabs.map(t => <button key={t} className={t === tab ? 'on' : ''} onClick={() => setTab(t)}>{t}</button>)}</div>
        <div className="opts">{opts[tab].map(o => <button key={o} className="opt" onClick={() => tog(o)}><span className={`cbx ${d[tab].includes(o) ? 'on' : ''}`}>{d[tab].includes(o) ? '✓' : ''}</span>{o}</button>)}</div>
      </div>
      <div className="foot">
        <button className="btn outline" onClick={() => setD(Object.fromEntries(tabs.map(t => [t, []])))}>Clear All</button>
        <button className="btn" onClick={() => { set({ locs: d.Locality, filt: { ...d, Locality: [] } }); close(); }}>Apply</button>
      </div>
    </>
  );
}

/* ---------------------------------------------------------------- detail */
export function Detail({ id }) {
  const { go, toast } = useApp();
  const p = PROPERTY(id) || PROPERTIES[0];
  const rooms = roomsFor(p);
  const bedIc = <svg width="14" height="12" viewBox="0 0 24 20" fill="none" stroke="currentColor" strokeWidth="2"><path d="M2 17V4M2 12h20v5M22 12V9a3 3 0 00-3-3h-8v6" /></svg>;
  return (
    <div className="screen detail">
      <TopBar title={p.name} right={<button onClick={() => toast('Link copied to clipboard')} aria-label="Share"><Icon n="share" s={22} /></button>} />
      <div className="scroll">
        <div className="gallery">
          <Carousel pal={p.pal} n={5} onTap={() => go('gallery', { id: p.id })} />
          <div className="tags">{p.unisex && <span><Icon n="user" s={12} /> Unisex</span>}{p.rating && <span className="r">{p.rating} ★</span>}</div>
        </div>
        <div className="dname"><h2>{p.name}</h2><button className="dir" onClick={() => toast('Opening maps…')}><Icon n="dir" s={14} /> Directions</button></div>
        <div className="dloc">{p.locality}</div>
        <div className="daddr">{p.address}</div>

        <button className="explore3d" onClick={() => go('explorer', { id: p.id, type: rooms[0].type })}>
          <span className="cubewrap"><Icon n="cube" s={26} /></span>
          <span className="t"><b>Explore your room in 3D</b><small>Rotate, measure and see every detail before you visit</small></span>
          <Icon n="chevR" s={18} />
        </button>

        <div className="dsec"><h4>Pricing</h4>
          <div className="dbox">{p.pricing.map(([k, v]) => <div key={k} className="pr"><span className="k">{p.studio ? k : <>{bedIc} {k}</>}</span><span className="p">Starts from<b>{rupee(v)}</b></span></div>)}</div>

          <h4>Rooms available <span className="verified-chip"><Icon n="check" s={11} /> Verified</span></h4>
          <div className="roomlist">
            {rooms.map(r => (
              <button key={r.key} className="roomrow" onClick={() => go('explorer', { id: p.id, type: r.type })}>
                <img src={roomImg(p.pal, ['single', 'double', 'triple'].indexOf(r.type) + 1)} alt="" />
                <span className="t"><b>{r.title}</b><small>{r.T.W.toFixed(1)} × {r.T.D.toFixed(1)} m · {r.bathroom.split(' (')[0]} bath</small><small className={r.bedsFree ? 'ok' : ''}>{r.bedsFree} of {r.bedsTotal} beds free · {r.availableFrom}</small></span>
                <span className="r"><b>{rupee(r.rent)}</b><small>/bed/mo</small><span className="mini3d"><Icon n="cube" s={11} /> 3D</span></span>
              </button>
            ))}
          </div>
          {rooms.length > 1 && <button className="rowlink" style={{ marginTop: 10 }} onClick={() => go('compare', { id: p.id })}><span className="rl"><Icon n="compare" s={18} /> Compare rooms side by side</span><Icon n="chevR" s={18} /></button>}

          <h4>Amenities</h4><div className="dbox">{p.amen.map(a => <Amenity key={a} a={a} icon={AMENITY_ICONS[a] || 'bath'} />)}</div>
          <h4>Services</h4><div className="dbox">{p.services.map(a => <Amenity key={a} a={a} icon={AMENITY_ICONS[a] || 'bath'} />)}</div>
        </div>
        <div className="dsec" style={{ marginTop: 20 }}>
          <div className="elec"><span className="i"><Icon n="bolt" s={20} /></span><span>Electricity charges will be applied separately based on individual usage.</span></div>
          {!p.studio && <button className="rowlink" onClick={() => go('food', { id: p.id })}>Food Menu <Icon n="chevR" s={18} /></button>}
          {!p.studio && <button className="rowlink" onClick={() => go('roommate', { id: p.id })}><span className="rl"><Icon n="people" s={18} /> Check roommate compatibility</span><Icon n="chevR" s={18} /></button>}
          <button className="rowlink" onClick={() => go('doc', { title: 'About ' + p.name, text: p.studio ? ABOUT_STUDIO(p.name) : ABOUT_PROPERTY(p.name) })}>About {p.name} <Icon n="chevR" s={18} /></button>
          <button className="rowlink" style={{ marginBottom: 28 }} onClick={() => go('doc', { title: 'Policies & House rules', loading: true })}>Policies &amp; House rules <Icon n="chevR" s={18} /></button>
        </div>
      </div>
      <div className="actions"><button className="btn outline" onClick={() => go('reserve', { id: p.id })}>Reserve Now</button><button className="btn" onClick={() => go('schedule', { id: p.id })}>Schedule Visit</button></div>
    </div>
  );
}

export function Gallery({ id }) {
  const p = PROPERTY(id);
  return (
    <div className="screen"><TopBar title={p.name} /><div className="gal-tab">{p.studio ? '3 BHK (5)' : '1 Room (5)'}</div>
      <div className="scroll">{[0, 1, 2, 3, 4].map(i => <div key={i} className="gal-img"><img src={roomImg(p.pal, i)} alt="" /></div>)}</div></div>
  );
}

export function Doc({ title, text, loading }) {
  const [pct, setPct] = useState(loading ? 0 : 100);
  useEffect(() => {
    if (!loading) return;
    const t = setInterval(() => setPct(n => Math.min(100, n + 17)), 140);
    return () => clearInterval(t);
  }, [loading]);
  const rules = `House rules\n• Visitors are allowed only in common areas between 10 AM and 8 PM.\n• Quiet hours from 11 PM to 6 AM.\n• Smoking, alcohol and drugs are strictly prohibited on the premises.\n• Rent is payable in advance on or before the 5th of every month.\n• Notice period of 30 days is required before vacating.\n• Residents are responsible for damage to property caused by them.`;
  return (
    <div className="screen"><TopBar title={title} />
      {pct < 100 ? <div className="loading0">{pct.toFixed(2)}%</div> : <div className="scroll"><div className="doc">{loading ? rules : text}</div></div>}
    </div>
  );
}

export function Food() {
  const [day, setDay] = useState(0);
  const d = FOOD[day];
  return (
    <div className="screen"><TopBar title="Food Menu" />
      <div className="food">
        <div className="days">{FOOD.map((_, i) => <button key={i} className={i === day ? 'on' : ''} onClick={() => setDay(i)}>Day {i + 1}</button>)}</div>
        <div className="meals">{[['Breakfast', 'B'], ['Lunch', 'L'], ['Dinner', 'D']].map(([t, k]) => (
          <div key={k} className="meal"><h5>{t}</h5><div className="g">{d[k].map(n => <div key={n} className="fi"><img src={foodImg(n)} alt="" /><span>{n}</span></div>)}</div></div>
        ))}</div>
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------- schedule visit */
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
export function DatePicker({ onPick, close, init = { d: 29, m: 10, y: 2026 } }) {
  const [st, setSt] = useState(init);
  const cols = [
    ['d', Array.from({ length: 31 }, (_, i) => i + 1), st.d - 1, i => ({ d: i + 1 })],
    ['m', MONTHS, st.m, i => ({ m: i })],
    ['y', [2025, 2026, 2027, 2028], st.y - 2025, i => ({ y: 2025 + i })],
  ];
  return (
    <div className="dpwrap">
      <div className="dp"><div className="wheels"><div className="sel" />
        {cols.map(([k, arr, cur, mk]) => {
          const step = n => { const i = Math.min(arr.length - 1, Math.max(0, cur + n)); setSt(s => ({ ...s, ...mk(i) })); };
          return (
            <div key={k} className="col" onWheel={e => step(e.deltaY > 0 ? 1 : -1)}>
              {[-2, -1, 0, 1, 2].map(o => <div key={o} className={o === 0 ? 'c' : Math.abs(o) === 1 ? 'n1' : ''} onClick={() => step(o)}>{arr[cur + o] ?? ' '}</div>)}
            </div>
          );
        })}
      </div><button className="act" onClick={() => { onPick(st, `${st.d} ${MONTHS[st.m]} ${st.y}`); close(); }}>Confirm</button></div>
      <button className="cancel" onClick={close}>Cancel</button>
    </div>
  );
}

export function Schedule({ id, room }) {
  const { S, set, back, sheet, toast } = useApp();
  const p = PROPERTY(id) || PROPERTIES[0];
  const [f, setF] = useState({ name: '', date: '', time: '', agree: false });
  const ok = f.name.trim() && f.date && f.time && f.agree;
  const expect = () => sheet(close => {
    const items = ['Select a slot, schedule an in-person visit', 'Meet our representative at the scheduled time', 'Our representative gives you a live video tour', 'Clarify all your doubts & select your new home'];
    return <>{['What to expect in a live video call', 'What to expect in a in-person visit'].map(t => (
      <div key={t} className="exp"><h5>{t}</h5>{items.map((x, i) => <div key={x} className="it"><span className="i"><Icon n={['cal', 'user', 'tv', 'chat'][i]} s={13} /></span>{x}</div>)}</div>
    ))}<button className="btn" onClick={close}>Go Back</button></>;
  });
  return (
    <div className="screen"><TopBar title="Schedule Visit" />
      <div className="scroll">
        <div className="mini"><img src={roomImg(p.pal, 0)} alt="" /><div className="t"><b>{p.name}{room ? ` · ${room}` : ''}</b>{p.address}</div></div>
        <div className="form">
          <div className="lbl">Name <i>*</i></div><input className="inp" placeholder="Enter Name" value={f.name} onChange={e => setF({ ...f, name: e.target.value })} />
          <div className="lbl">Select Date <i>*</i></div>
          <button className={`inp ${f.date ? 'has' : ''}`} onClick={() => sheet(close => <DatePicker close={close} onPick={(_, s) => setF(x => ({ ...x, date: s }))} />, 'raw')}><span>{f.date || 'Select date'}</span><Icon n="cal" /></button>
          <div className="lbl">Select Time <i>*</i></div>
          <button className={`inp ${f.time ? 'has' : ''}`} onClick={() => sheet(close => TIME_SLOTS.map(t => <button key={t} className="slot" onClick={() => { setF(x => ({ ...x, time: t })); close(); }}>{t}</button>))}><span>{f.time || 'Select'}</span><Icon n="chevD" /></button>
          <button className="expect" onClick={expect}>Know what to expect?</button>
          <button className="agree" onClick={() => setF({ ...f, agree: !f.agree })}><span className={`bx ${f.agree ? 'on' : ''}`}>{f.agree ? '✓' : ''}</span><span>I have read and agreed to the <u>terms and conditions</u> and <u>privacy policy</u> and hereby confirm to proceed</span></button>
        </div>
      </div>
      <div className="footer-btn"><button className={`btn ${ok ? '' : 'dis'}`} onClick={() => { if (!ok) return; set({ visits: [...S.visits, { p, room, ...f }] }); toast('Visit scheduled! Our team will confirm shortly.'); setTimeout(back, 700); }}>Schedule Visit</button></div>
    </div>
  );
}
