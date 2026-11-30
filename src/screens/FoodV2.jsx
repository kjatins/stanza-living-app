import { useState } from 'react';
import { useApp, Icon } from '../lib/ui.jsx';
import { FOOD, PROPERTY, PROPERTIES } from '../lib/data.js';

const DOW = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MEALS = [
  ['B', 'Breakfast', '7:30 – 9:30 AM', 'sunrise', 7.5, 9.5],
  ['L', 'Lunch', '12:30 – 2:30 PM', 'sun', 12.5, 14.5],
  ['D', 'Dinner', '8:00 – 10:00 PM', 'moon', 20, 22],
];
const NONVEG = /egg|omelete|omelette|chicken|mutton|fish|keema/i;

/* Weekly food menu: a horizontal day strip (real dates, "Today" first) and one card per meal. */
export function FoodV2({ id }) {
  const { back } = useApp();
  const p = PROPERTY(id) || PROPERTIES[0];
  const today = new Date();
  const days = Array.from({ length: 7 }, (_, i) => { const d = new Date(today); d.setDate(today.getDate() + i); return d; });
  const [sel, setSel] = useState(0);
  const menu = FOOD[(days[sel].getDay() + 6) % 7];
  const hour = today.getHours() + today.getMinutes() / 60;
  const upcoming = MEALS.findIndex(m => hour < m[4]);
  const serving = MEALS.findIndex(m => hour >= m[4] && hour < m[5]);
  // Only today's current meal ("Serving now") or, between meals, the next one ("Up next") gets a badge.
  const status = i => {
    if (sel !== 0) return null;
    if (i === serving) return ['Serving now', 'live'];
    if (serving < 0 && i === upcoming) return ['Up next', 'next'];
    return null;
  };

  return (
    <div className="screen food2">
      <div className="f2-top">
        <button className="rbtn" onClick={() => back()} aria-label="Back"><Icon n="back" s={20} /></button>
        <div><b>Food menu</b><small>{p.name}</small></div>
      </div>
      <div className="daystrip" role="tablist">
        {days.map((d, i) => (
          <button key={i} role="tab" aria-selected={sel === i} className={sel === i ? 'on' : ''} onClick={() => setSel(i)}>
            <small>{i === 0 ? 'Today' : DOW[d.getDay()]}</small><b>{d.getDate()}</b>
          </button>
        ))}
      </div>
      <div className="scroll f2-body">
        {MEALS.map(([k, name, time, ic], i) => {
          const st = status(i);
          const items = menu[k];
          return (
            <section key={k} className={`mealcard ${st?.[1] === 'live' ? 'live' : ''}`}>
              <header>
                <span className="mc-ic"><Icon n={ic} s={22} /></span>
                <span className="mc-t"><b>{name}</b><small>{time}</small></span>
                {st && <span className={`mc-st ${st[1]}`}>{st[0]}</span>}
              </header>
              <ul>
                {items.map(n => {
                  const nv = NONVEG.test(n);
                  return <li key={n}><i className={`vmark ${nv ? 'nv' : 'v'}`} aria-label={nv ? 'Non-veg' : 'Veg'} /><span>{n}</span></li>;
                })}
              </ul>
            </section>
          );
        })}
        <p className="f2-note"><i className="vmark v" /> Veg <i className="vmark nv" style={{ marginLeft: 12 }} /> Contains egg / non-veg · Menu may change based on availability.</p>
        <div style={{ height: 24 }} />
      </div>
    </div>
  );
}
