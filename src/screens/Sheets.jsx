import { useMemo, useState } from 'react';
import { useApp, Icon } from '../lib/ui.jsx';
import { PROPERTIES, LOCALITIES, AMENITY_ICONS } from '../lib/data.js';

export const BUDGETS = { 'Under ₹20k': [0, 20000], '₹20k – 30k': [20000, 30000], '₹30k – 40k': [30000, 40000], '₹40k +': [40000, 1e9] };

/** Filters + sort applied to a property list (shared by the listing and the filter sheet's live count). */
export function applyFilters(list, S, filt = S.filt) {
  let l = list;
  const f = filt;
  if (f.Gender?.length && S.mode === 'PG') l = l.filter(p => f.Gender.includes(p.gender));
  if (f.Budget?.length) l = l.filter(p => f.Budget.some(b => { const [lo, hi] = BUDGETS[b] || [0, 1e9]; return p.price >= lo && p.price < hi; }));
  if (f.Amenities?.length) l = l.filter(p => f.Amenities.every(a => p.amen.includes(a)));
  if (f.Services?.length) l = l.filter(p => f.Services.every(a => (p.services || []).includes(a)));
  if (f.Collection?.length) l = l.filter(p => f.Collection.some(c => (c === 'Hot selling' && p.tag === 'Hot') || (c === 'Most popular' && p.tag === 'Popular')));
  if (S.sort === 'low') l = [...l].sort((a, b) => a.price - b.price);
  if (S.sort === 'high') l = [...l].sort((a, b) => b.price - a.price);
  return l;
}

/* Sort: a short list – tapping an option applies it straight away. */
export function SortSheet({ close }) {
  const { S, set } = useApp();
  const opts = [['pop', 'Popularity', 'star'], ['low', 'Price: low to high', 'sort'], ['high', 'Price: high to low', 'sort']];
  return (
    <div className="sortsheet">
      <h3>Sort by</h3>
      {opts.map(([k, l, ic]) => (
        <button key={k} className={`sortopt ${S.sort === k ? 'on' : ''}`} onClick={() => { set({ sort: k }); close(); }}>
          <Icon n={ic} s={20} /><span>{l}</span><i className={`radio ${S.sort === k ? 'on' : ''}`} />
        </button>
      ))}
    </div>
  );
}

/* Filters: one scrolling page of chip groups with a live result count. */
export function FilterSheet({ close }) {
  const { S, set } = useApp();
  const [d, setD] = useState(() => ({ Locality: [...S.locs], Budget: [], Gender: [], Occupancy: [], Amenities: [], Services: [], Collection: [], ...S.filt, Locality: [...S.locs] }));
  const groups = [
    ['Budget', 'Monthly rent per bed', Object.keys(BUDGETS)],
    ...(S.mode === 'PG' ? [['Gender', 'Who lives here', ['Unisex', 'Male', 'Female']], ['Occupancy', 'Room type', ['Single', 'Double', 'Triple']]] : []),
    ['Locality', S.city, LOCALITIES[S.city] || LOCALITIES._default],
    ['Amenities', 'In your room', ['Attached Balcony', 'Air Conditioning', 'Attached Washroom', 'Spacious Cupboard']],
    ['Services', 'Included in rent', ['High-Speed WIFI', 'Professional Housekeeping', 'Washing Machine', '24x7 Security Surveillance']],
    ['Collection', 'Curated by Stanza', ['Hot selling', 'Most popular']],
  ];
  const tog = (g, o) => setD(x => ({ ...x, [g]: x[g].includes(o) ? x[g].filter(y => y !== o) : [...x[g], o] }));
  const count = useMemo(() => {
    // Locality only orders results (matches first, then nearby), so it doesn't reduce the count.
    return applyFilters(PROPERTIES.filter(p => p.kind === S.mode), S, d).length;
  }, [d, S]);
  const total = Object.values(d).reduce((a, b) => a + b.length, 0);
  const iconFor = (g, o) => (g === 'Amenities' || g === 'Services' ? AMENITY_ICONS[o] : null);

  return (
    <div className="fsheet filters">
      <div className="fs-top">
        <button className="rbtn" onClick={close} aria-label="Close"><Icon n="close" s={20} /></button>
        <b>Filters</b>
        <button className="tlink" style={{ marginLeft: 'auto' }} onClick={() => setD(Object.fromEntries(Object.keys(d).map(k => [k, []])))} disabled={!total}>Clear all</button>
      </div>
      <div className="fs-body">
        {groups.map(([g, sub, opts]) => (
          <div key={g} className="fgroup">
            <h4>{g === 'Collection' ? 'Collections' : g}<small>{sub}</small></h4>
            <div className="fchips">
              {opts.map(o => {
                const on = d[g].includes(o), ic = iconFor(g, o);
                return <button key={o} className={on ? 'on' : ''} onClick={() => tog(g, o)} aria-pressed={on}>{ic && <Icon n={ic} s={18} />}{o}{on && <Icon n="check" s={16} />}</button>;
              })}
            </div>
          </div>
        ))}
      </div>
      <div className="fs-foot">
        <button className={`btn ${count ? '' : 'dis'}`} onClick={() => { set({ locs: d.Locality, filt: { ...d, Locality: [] } }); close(); }}>
          {count ? `Show ${count} ${count === 1 ? 'home' : 'homes'}` : 'No homes match'}
        </button>
      </div>
    </div>
  );
}
