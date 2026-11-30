import { useState } from 'react';
import { Icon } from './ui.jsx';

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
export const fmtDate = d => (d ? `${d.getDate()} ${SHORT[d.getMonth()]} ${d.getFullYear()}` : '');
const same = (a, b) => a && b && a.toDateString() === b.toDateString();

/** Inline month calendar with large 44px day cells. Days before `min` are disabled. */
export function Calendar({ value, onChange, min }) {
  const start = value || min || new Date();
  const [view, setView] = useState(new Date(start.getFullYear(), start.getMonth(), 1));
  const y = view.getFullYear(), m = view.getMonth();
  const first = new Date(y, m, 1).getDay();
  const days = new Date(y, m + 1, 0).getDate();
  const minDay = min ? new Date(min.getFullYear(), min.getMonth(), min.getDate()) : null;
  const cells = [...Array(first).fill(null), ...Array.from({ length: days }, (_, i) => new Date(y, m, i + 1))];
  const canPrev = !minDay || new Date(y, m, 1) > new Date(minDay.getFullYear(), minDay.getMonth(), 1);
  return (
    <div className="cal2">
      <div className="cal2-h">
        <button onClick={() => canPrev && setView(new Date(y, m - 1, 1))} disabled={!canPrev} aria-label="Previous month"><Icon n="back" s={18} /></button>
        <b>{MONTHS[m]} {y}</b>
        <button onClick={() => setView(new Date(y, m + 1, 1))} aria-label="Next month"><Icon n="arrowR" s={18} /></button>
      </div>
      <div className="cal2-g">
        {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((d, i) => <span key={i} className="dow">{d}</span>)}
        {cells.map((d, i) => {
          if (!d) return <span key={i} />;
          const off = minDay && d < minDay;
          return <button key={i} disabled={off} className={`${same(d, value) ? 'on' : ''} ${same(d, new Date()) ? 'today' : ''}`} onClick={() => onChange(d)}>{d.getDate()}</button>;
        })}
      </div>
    </div>
  );
}
