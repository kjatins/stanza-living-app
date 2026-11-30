import { useEffect, useMemo, useRef, useState } from 'react';
import { useApp, Icon, rupee, Stars, FloatingNav, RoundBtn, Laurel } from '../lib/ui.jsx';
import {
  PROPERTIES, PROPERTY, AMENITY_ICONS, roomImg, roomsFor, sqft, reviewsFor, reviewCount, highlightsFor, NEARBY,
  ABOUT_PROPERTY, ABOUT_STUDIO,
} from '../lib/data.js';
import { SortSheet, FilterSheet, applyFilters } from './Sheets.jsx';
import { MapIllustration, ILLUS_FEAT } from '../lib/Illus.jsx';

/* ============================================================ shared bits */
function useTyping(words) {
  const [txt, setTxt] = useState('');
  useEffect(() => {
    let wi = 0, ci = 0, dir = 1, hold = 0;
    const t = setInterval(() => {
      if (hold > 0) { hold--; return; }
      ci += dir; setTxt(words[wi].slice(0, ci));
      if (ci >= words[wi].length) { dir = -1; hold = 8; } else if (ci <= 0) { dir = 1; wi = (wi + 1) % words.length; }
    }, 110);
    return () => clearInterval(t);
  }, []);
  return txt;
}

/** Swipeable photo carousel with dot indicators. `auto` advances every few seconds; the active dot fills as a progress bar. */
export function Photos({ pal, n = 5, onTap, height, auto = false, children }) {
  const [i, setI] = useState(0);
  const ref = useRef();
  const [paused, setPaused] = useState(false);
  useEffect(() => {
    if (!auto || paused) return;
    const t = setTimeout(() => {
      const el = ref.current; if (!el) return;
      el.scrollTo({ left: ((i + 1) % n) * el.clientWidth, behavior: 'smooth' });
    }, 4000);
    return () => clearTimeout(t);
  }, [auto, paused, i, n]);
  return (
    <div className="photos2" style={height ? { height } : undefined}>
      <div className="carousel" ref={ref} onScroll={e => setI(Math.round(e.target.scrollLeft / e.target.clientWidth))}
        onTouchStart={() => setPaused(true)} onTouchEnd={() => setTimeout(() => setPaused(false), 3000)}>
        {Array.from({ length: n }, (_, k) => <img key={k} src={roomImg(pal, k)} alt="" onClick={onTap} draggable={false} />)}
      </div>
      <div className={`pdots ${auto && !paused ? 'auto' : ''}`} aria-hidden="true">
        {Array.from({ length: n }, (_, k) => <i key={k === i ? `on-${i}` : k} className={k === i ? 'on' : ''} />)}
      </div>
      {children}
    </div>
  );
}

/** Dark, slightly translucent pill that opens the 3D room tour – shown on photos for discoverability. */
export function TourPill({ p, type, label = '3D room tour' }) {
  const { go } = useApp();
  return (
    <button className="tourpill" onClick={e => { e.stopPropagation(); go('explorer', { id: p.id, type: type || roomsFor(p)[0].type }); }}>
      <Icon n="cube" s={18} /> {label}
    </button>
  );
}

export function PropertyCard({ p }) {
  const { go } = useApp();
  const rating = p.rating || 4.2;
  return (
    <article className="pc" onClick={() => go('detail', { id: p.id })}>
      <Photos pal={p.pal} n={4}>
        <span className="pc-price">{rupee(p.price)}<small>/mo</small></span>
        {p.tag && <span className={`pc-tag ${p.tag === 'Hot' ? 'hot' : ''}`}>{p.tag === 'Hot' ? 'Hot selling' : 'Most popular'}</span>}
        {!p.studio && <TourPill p={p} />}
      </Photos>
      <div className="pc-body">
        <div className="pc-row"><h3>{p.name}</h3><span className="pc-rate"><Icon n="star" s={16} fill="currentColor" /> {rating.toFixed(1)} <small>({reviewCount(p)})</small></span></div>
        <p className="pc-loc"><Icon n="pin" s={16} /> {p.locality}, Gurgaon</p>
        <div className="pc-foot">
          <div className="pc-feats">
            <span><Icon n={p.studio ? 'key' : 'meal'} s={16} /> {p.studio ? 'Private studio' : 'Meals included'}</span>
            <span><Icon n="wifi" s={16} /> Wi-Fi &amp; housekeeping</span>
          </div>
          <button className="pill brand" onClick={e => { e.stopPropagation(); go('detail', { id: p.id }); }}>View rooms</button>
        </div>
      </div>
    </article>
  );
}

/* ============================================================ explore shell: Explore + Visits */
const XTABS = [['explore', 'Explore', 'compass'], ['visits', 'Visits', 'cal']];

export function ExploreHome() {
  const { S, set } = useApp();
  const tab = S.xtab === 'visits' ? 'visits' : 'explore';
  return (
    <div className="screen x-shell">
      {tab === 'explore' ? <ExploreTab /> : <VisitsTab />}
      <div className="edge-bottom" />
      <FloatingNav items={XTABS} active={tab} onChange={k => set({ xtab: k })} compact />
    </div>
  );
}
ExploreHome.sb = 'dark';

function ExploreTab() {
  const { S, set, go, sheet } = useApp();
  const word = useTyping(['locality', 'college', 'office', 'metro station']);
  const list = useMemo(() => applyFilters(PROPERTIES.filter(p => p.kind === S.mode), S), [S.mode, S.filt, S.sort]);
  const matched = S.locs.length ? list.filter(p => S.locs.includes(p.locality)) : [];
  const first = matched.length ? matched : list;
  const rest = matched.length ? list.filter(p => !S.locs.includes(p.locality)) : [];
  const nFilters = Object.values(S.filt).reduce((a, b) => a + b.length, 0);
  const sortLabel = { low: 'Price: low to high', high: 'Price: high to low', pop: 'Popularity' }[S.sort];

  const [scrolled, setScrolled] = useState(false);
  const count = first.length + rest.length;
  return (
    <>
    <div className={`edge-top ${scrolled ? 'on' : ''}`} />
    <div className="scroll x-scroll" onScroll={e => setScrolled(e.target.scrollTop > 160)}>
      <header className="xh">
        <div className="xh-top">
          <button className="xh-city" onClick={() => go('city')}><small>Your city</small><span><Icon n="pin" s={16} /> {S.city} <Icon n="chevD" s={16} /></span></button>
          <button className="xh-av" onClick={() => go('profile')} aria-label="Profile"><Icon n="user" s={22} /></button>
        </div>
        <h1>Homey comfort,<br /><span>conveniently yours.</span></h1>
        <div className="tgroup" role="radiogroup" aria-label="Type of stay">
          {[['PG', 'PG & shared', 'bed'], ['Studio', 'Studios', 'city']].map(([m, l, ic]) => (
            <button key={m} role="radio" aria-checked={S.mode === m} className={S.mode === m ? 'on' : ''} onClick={() => set({ mode: m })}>
              <Icon n={ic} s={20} /><span>{l}</span>
            </button>
          ))}
        </div>
        <div className="bh-search">
          <button className="bh-sbar" onClick={() => go('locality')}><Icon n="search" s={22} /><span>Search "<em>{word}</em>"</span></button>
          <button className="bh-filter" onClick={() => sheet(close => <FilterSheet close={close} />, 'full')} aria-label="Filters"><Icon n="filter" s={22} />{nFilters > 0 && <b>{nFilters}</b>}</button>
          <button className="bh-sort" onClick={() => sheet(close => <SortSheet close={close} />)} aria-label={`Sort: ${sortLabel}`}><Icon n="sort" s={22} />{S.sort !== 'pop' && <i />}</button>
        </div>
      </header>

      <div className="res-h">
        <div><b>{count} {count === 1 ? 'property' : 'properties'} found</b><small>{S.locs.length ? `Near ${S.locs.join(', ')} · ` : ''}Sorted by {sortLabel.toLowerCase()}{nFilters ? ` · ${nFilters} filter${nFilters > 1 ? 's' : ''}` : ''}</small></div>
      </div>
      {!list.length && <div className="empty2"><Icon n="search" s={32} /><b>No homes match these filters</b><button className="pill" onClick={() => set(s => ({ filt: Object.fromEntries(Object.keys(s.filt).map(k => [k, []])) }))}>Clear filters</button></div>}
      {first.map(p => <PropertyCard key={p.id} p={p} />)}
      {rest.length > 0 && <>
        <div className="xsec-h"><h2>Nearby</h2><span>{rest.length} {rest.length === 1 ? 'home' : 'homes'}</span></div>
        {rest.map(p => <PropertyCard key={p.id} p={p} />)}
      </>}
      <div style={{ height: 120 }} />
    </div>
    </>
  );
}

function VisitsTab() {
  const { S, set, go } = useApp();
  return (
    <div className="scroll x-scroll">
      <header className="xh visits-h">
        <div className="xh-top">
          <button className="xh-city" onClick={() => go('city')}><small>Your city</small><span><Icon n="pin" s={16} /> {S.city} <Icon n="chevD" s={16} /></span></button>
          <button className="xh-av" onClick={() => go('profile')} aria-label="Profile"><Icon n="user" s={22} /></button>
        </div>
        <h1>Your visits</h1>
        <p className="vh-sub">{S.visits.length ? `${S.visits.length} visit${S.visits.length > 1 ? 's' : ''} scheduled` : 'Scheduled property visits show up here.'}</p>
      </header>
      {S.visits.length ? S.visits.map((v, i) => (
        <div key={i} className="visit2">
          <img src={roomImg(v.p.pal, 0)} alt="" />
          <div><b>{v.p.name}</b><span>{v.room || v.p.locality}</span><span className="when"><Icon n="cal" s={16} /> {v.date} · {v.time}</span></div>
        </div>
      )) : (
        <div className="empty2 tall"><span className="hero-art"><ILLUS_FEAT.visit /></span><b>No visits scheduled</b><p>Book a visit from any property page and it'll show up here.</p><button className="pill brand" onClick={() => set({ xtab: 'explore' })}>Explore homes</button></div>
      )}
      <div style={{ height: 120 }} />
    </div>
  );
}

/** Opens the device's maps app (Google Maps app / Apple Maps handle this URL on phones). */
export function openMaps(p) {
  const q = encodeURIComponent(`${p.name}, ${p.locality}, Gurgaon, Haryana`);
  window.open(`https://www.google.com/maps/search/?api=1&query=${q}`, '_blank', 'noopener');
}

/* ============================================================ property detail (Stanza style) */
export function DetailV2({ id }) {
  const { go, back, sheet, toast } = useApp();
  const p = PROPERTY(id) || PROPERTIES[0];
  const rooms = roomsFor(p);
  const reviews = reviewsFor(p);
  const rating = p.rating || 4.2;
  const [solid, setSolid] = useState(false);
  const about = p.studio ? ABOUT_STUDIO(p.name) : ABOUT_PROPERTY(p.name);
  const bedsFree = rooms.reduce((a, r) => a + r.bedsFree, 0);

  const showAmenities = () => sheet(close => (
    <FullSheet title="Amenities & services" close={close}>
      {[['In your room', p.amen], ['Services', p.services], ['Not included', ['Electricity (metered)', 'Guest stay', 'Extra laundry']]].map(([h, items]) => (
        <div key={h} className="fs-sec"><h4>{h}</h4>{items.map(a => <div key={a} className={`fs-row ${h === 'Not included' ? 'no' : ''}`}><span className="ti"><Icon n={AMENITY_ICONS[a] || (h === 'Not included' ? 'close' : 'check')} s={20} /></span><span>{a}</span></div>)}</div>
      ))}
    </FullSheet>
  ), 'full');
  const showAbout = () => sheet(close => <FullSheet title={`About ${p.name}`} close={close}><p className="fs-text">{about}</p></FullSheet>, 'full');
  const showReviews = () => sheet(close => (
    <FullSheet title={`${reviewCount(p)} reviews`} close={close}>
      <div className="fs-rating"><b>{rating.toFixed(1)}</b><Stars value={Math.round(rating)} size={18} /></div>
      {reviews.map((r, i) => <Review key={i} r={r} full />)}
    </FullSheet>
  ), 'full');

  return (
    <div className="screen xd">
      <div className={`xd-top ${solid ? 'solid' : ''}`}>
        <RoundBtn n="back" label="Back" onClick={() => back()} />
        <b>{p.name}</b>
        <RoundBtn n="share" label="Share" onClick={() => toast('Link copied')} />
      </div>
      <div className="scroll" onScroll={e => setSolid(e.target.scrollTop > 250)}>
        <Photos pal={p.pal} n={6} height={340} auto onTap={() => go('gallery', { id: p.id })}>
          {!p.studio && <TourPill p={p} label="View in 3D" />}
        </Photos>
        <div className="xd-sheet">
          <div className="xd-title">
            <div><h1>{p.name}</h1><p>{p.studio ? 'Studio' : 'Co-living PG'}{p.unisex ? ' · Unisex' : ''} · {p.locality}, Gurgaon</p></div>
            <button className="dirbtn" onClick={() => openMaps(p)} aria-label="Directions"><Icon n="dir" s={20} /></button>
          </div>

          <div className="xd-stats">
            <button onClick={showReviews}><b>{rating.toFixed(1)} <Icon n="star" s={16} fill="currentColor" /></b><span>Rating</span></button>
            <div className="fav"><span className="wreath"><Laurel s={30} /><b>Top<br />rated</b><Laurel s={30} flip /></span><span>Resident favourite</span></div>
            <button onClick={showReviews}><b>{reviewCount(p)}</b><span>Reviews</span></button>
          </div>

          <div className="xd-hl">{highlightsFor(p).map(([ic, t, d]) => <div key={t}><span className="ti"><Icon n={ic} s={22} /></span><span><b>{t}</b><small>{d}</small></span></div>)}</div>

          <section className="xsec">
            <div className="xsec-row"><h2>Rooms &amp; pricing</h2><span className="ok-chip">{bedsFree} beds free</span></div>
            <div className="hscroll">
              {rooms.map((r, i) => (
                <button key={r.key} className="roomcard" onClick={() => go('explorer', { id: p.id, type: r.type })}>
                  <span className="rc-img"><img src={roomImg(p.pal, i + 1)} alt="" /><i><Icon n="cube" s={14} /> 3D</i></span>
                  <b>{r.title}</b>
                  <small>{sqft(r.T)} sq ft · {r.bathroom.split(' (')[0]} bath</small>
                  <span className="rc-p">{rupee(r.rent)}<small>/mo per bed</small></span>
                  <small className={r.bedsFree ? 'ok' : ''}>{r.bedsFree} bed{r.bedsFree > 1 ? 's' : ''} free now</small>
                </button>
              ))}
            </div>
            {rooms.length > 1 && <button className="pill wide outline" onClick={() => go('compare', { id: p.id })}><Icon n="compare" s={18} /> Compare rooms side by side</button>}
          </section>

          <section className="xsec">
            <div className="xsec-row"><h2>Amenities</h2><button className="tlink" onClick={showAmenities}>See all</button></div>
            <div className="amgrid">{[...p.amen, ...p.services].slice(0, 6).map(a => <div key={a}><span className="ti"><Icon n={AMENITY_ICONS[a] || 'check'} s={20} /></span><span>{a}</span></div>)}</div>
            <div className="elec2"><Icon n="bolt" s={20} /><span>Electricity is billed separately on actual usage.</span></div>
          </section>

          <section className="xsec">
            <h2>About this home</h2>
            <p className="clamp">{about}</p>
            <button className="tlink" onClick={showAbout}>Read more <Icon n="chevR" s={16} /></button>
          </section>

          <section className="xsec">
            <div className="xsec-row"><h2>Reviews</h2><button className="tlink" onClick={showReviews}>See all {reviewCount(p)}</button></div>
            <div className="rv-sum"><b>{rating.toFixed(1)}</b><span><Stars value={Math.round(rating)} size={14} /><small>Based on {reviewCount(p)} resident reviews</small></span></div>
            <div className="hscroll">{reviews.slice(0, 4).map((r, i) => <Review key={i} r={r} />)}</div>
          </section>

          <section className="xsec">
            <h2>Location</h2>
            <button className="mapcard" onClick={() => openMaps(p)} aria-label="Open in maps">
              <MapIllustration label={p.name} />
              <span className="mapx"><Icon n="external" s={16} /> Open in Maps</span>
            </button>
            {NEARBY.slice(1).map(([h, rows]) => <div key={h} className="near2"><h4>{h}</h4>{rows.map(([n, d]) => <div key={n}><span>{n}</span><b>{d}</b></div>)}</div>)}
          </section>

          <section className="xsec last">
            <h2>Good to know</h2>
            <div className="lcard">
              {!p.studio && <button className="lrow" onClick={() => go('food', { id: p.id })}><span className="li"><Icon n="meal" s={22} /></span><span className="lt">Food menu<small>Breakfast, lunch and dinner, every day</small></span><Icon n="chevR" s={18} className="lc" /></button>}
              {!p.studio && <button className="lrow" onClick={() => go('roommate', { id: p.id })}><span className="li"><Icon n="people" s={22} /></span><span className="lt">Roommate compatibility<small>See who you'd share with</small></span><Icon n="chevR" s={18} className="lc" /></button>}
              <button className="lrow" onClick={() => go('doc', { title: 'Policies & House rules', loading: true })}><span className="li"><Icon n="lock" s={22} /></span><span className="lt">House rules<small>Quiet hours 11 PM – 6 AM · visitors till 8 PM</small></span><Icon n="chevR" s={18} className="lc" /></button>
              <button className="lrow" onClick={() => go('doc', { title: 'Cancellation policy', text: 'Free cancellation up to 48 hours before move-in.\n\nAfter that, one month\'s rent is non-refundable. Your security deposit is always refunded in full if you cancel before moving in.' })}><span className="li"><Icon n="calCheck" s={22} /></span><span className="lt">Cancellation policy<small>Free up to 48 hours before move-in</small></span><Icon n="chevR" s={18} className="lc" /></button>
            </div>
          </section>
          <div style={{ height: 130 }} />
        </div>
      </div>
      <div className="xd-bar">
        <div className="xd-price"><b>{rupee(p.price)}<small> /month</small></b><span><Icon n="check" s={14} /> Free cancellation</span></div>
        <button className="pill outline" onClick={() => go('schedule', { id: p.id })}>Visit</button>
        <button className="pill brand" onClick={() => go('reserve', { id: p.id })}>Reserve</button>
      </div>
    </div>
  );
}
DetailV2.sb = 'light';

function Review({ r, full }) {
  return (
    <div className={`review ${full ? 'full' : ''}`}>
      <div className="rv-h"><span className="rv-av">{r.name[0]}</span><span><b>{r.name}</b><small>{r.since}</small></span></div>
      <div className="rv-s"><Stars value={r.stars} size={12} /> <small>· {r.when}</small></div>
      <p>{r.text}</p>
    </div>
  );
}

export function FullSheet({ title, close, children, footer }) {
  return (
    <div className="fsheet">
      <div className="fs-top"><button className="rbtn" onClick={close} aria-label="Close"><Icon n="close" s={20} /></button><b>{title}</b></div>
      <div className="fs-body">{children}</div>
      {footer}
    </div>
  );
}
