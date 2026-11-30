import { useState } from 'react';
import { useApp, Icon, rupee, RoundBtn } from '../lib/ui.jsx';
import { Calendar, fmtDate } from '../lib/Calendar.jsx';
import { PROPERTIES, PROPERTY, roomsFor, roomImg, sqft, reviewCount, TIME_SLOTS } from '../lib/data.js';
import { saveBooking, startSession } from '../lib/session.js';

const today = () => { const d = new Date(); d.setHours(0, 0, 0, 0); return d; };
const plus = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };

function Header({ title }) {
  const { back, toast } = useApp();
  return <div className="bk-top"><RoundBtn n="back" label="Back" onClick={() => back()} /><b>{title}</b><RoundBtn n="share" label="Share" onClick={() => toast('Link copied')} /></div>;
}

function Summary({ p, line }) {
  return (
    <div className="bk-sum">
      <img src={roomImg(p.pal, 0)} alt="" />
      <div><small>{line}</small><b>{p.name}</b><span><Icon n="pin" s={14} /> {p.locality}, Gurgaon</span><span className="r"><Icon n="star" s={14} fill="currentColor" /> {(p.rating || 4.2).toFixed(1)} ({reviewCount(p)} reviews)</span></div>
    </div>
  );
}

/* ------------------------------------------------------------ schedule a visit */
export function ScheduleV2({ id, room }) {
  const { S, set, back, sheet, toast } = useApp();
  const p = PROPERTY(id) || PROPERTIES[0];
  const [date, setDate] = useState(null);
  const [time, setTime] = useState('');
  const [mode, setMode] = useState('In person');
  const [name, setName] = useState('');
  const ok = date && time && name.trim();
  const expect = () => sheet(close => (
    <div className="exp2">
      <h3>What to expect</h3>
      {[['user', 'Meet our representative', 'They\'ll be at the property at your chosen time.'], ['eye', 'Tour the rooms', 'See the exact rooms, common areas and kitchen.'], ['chat', 'Ask anything', 'Clarify pricing, rules and move-in dates.'], ['key', 'Reserve on the spot', 'If you love it, lock your bed instantly in the app.']].map(([ic, t, d]) => (
        <div key={t} className="exp2-r"><span><Icon n={ic} s={22} /></span><div><b>{t}</b><small>{d}</small></div></div>
      ))}
      <button className="btn" onClick={close}>Got it</button>
    </div>
  ));
  return (
    <div className="screen bk">
      <Header title="Schedule a visit" />
      <div className="scroll">
        <Summary p={p} line={room || 'Property visit'} />
        <div className="bk-sec"><h4>Visit type</h4>
          <div className="seg3">{['In person', 'Video call'].map(m => <button key={m} className={mode === m ? 'on' : ''} onClick={() => setMode(m)}><Icon n={m === 'In person' ? 'pin' : 'camera'} s={18} /> {m}</button>)}</div>
        </div>
        <div className="bk-sec"><h4>Pick a date</h4><Calendar value={date} onChange={setDate} min={plus(today(), 1)} /></div>
        <div className="bk-sec"><h4>Pick a time</h4>
          <div className="slots">{TIME_SLOTS.map(t => <button key={t} className={time === t ? 'on' : ''} onClick={() => setTime(t)}>{t}</button>)}</div>
        </div>
        <div className="bk-sec"><h4>Your name</h4><input className="field2" placeholder="Enter your name" value={name} onChange={e => setName(e.target.value)} /></div>
        <button className="linkrow" onClick={expect}><Icon n="info" s={20} /> What to expect on the visit <Icon n="chevR" s={18} /></button>
        <div style={{ height: 130 }} />
      </div>
      <div className="bk-bar">
        <div><b>{date ? fmtDate(date) : 'Select a date'}</b><span>{time || 'and a time slot'} · free visit</span></div>
        <button className={`btn ${ok ? '' : 'dis'}`} onClick={() => { if (!ok) return; set({ visits: [...S.visits, { p, room, date: fmtDate(date), time, name, mode }] }); toast('Visit scheduled! We\'ll confirm shortly.'); setTimeout(() => back(), 600); }}>Confirm visit</button>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------ reserve (review booking) */
export function ReserveV2({ id, type }) {
  const { S, go, sheet } = useApp();
  const p = PROPERTY(id) || PROPERTIES[0];
  const rooms = roomsFor(p);
  const [ri, setRi] = useState(Math.max(0, rooms.findIndex(r => r.type === type)));
  const [date, setDate] = useState(plus(today(), 3));
  const [name, setName] = useState('');
  const [pay, setPay] = useState('upi');
  const [agree, setAgree] = useState(false);
  const r = rooms[ri];
  const total = r.rent + r.deposit + r.maintenance;
  const ok = name.trim() && date && agree;

  const editDate = () => sheet(close => <div><h3 className="sh-t">Move-in date</h3><Calendar value={date} onChange={d => { setDate(d); close(); }} min={plus(today(), 1)} /></div>);
  const editRoom = () => sheet(close => (
    <div><h3 className="sh-t">Choose your room</h3>
      {rooms.map((x, i) => (
        <button key={x.key} className={`pickroom2 ${i === ri ? 'on' : ''}`} disabled={!x.bedsFree} onClick={() => { setRi(i); close(); }}>
          <img src={roomImg(p.pal, i + 1)} alt="" /><span><b>{x.title}</b><small>{x.unit} · {sqft(x.T)} sq ft · {x.bedsFree} free</small></span><b>{rupee(x.rent)}</b>
        </button>
      ))}
    </div>
  ));
  const confirm = () => {
    if (!ok) return;
    saveBooking({ propertyId: p.id, roomType: r.type, unit: r.unit, bed: r.T.occ > 1 ? 'Bed B' : 'Bed A', rent: r.rent, deposit: r.deposit, moveIn: fmtDate(date), name: name.trim().split(' ')[0] });
    startSession(S.phone || '7746845046');
    go('reserved', { id: p.id, type: r.type, date: fmtDate(date), name: name.trim() });
  };

  return (
    <div className="screen bk">
      <Header title="Review booking" />
      <div className="scroll">
        <Summary p={p} line={`${r.title} · ${r.unit}`} />
        <h5 className="bk-lbl">Your booking</h5>
        <div className="bk-card">
          <div className="bk-row"><span><small>Room</small><b>{r.title}</b></span><button className="edit" onClick={editRoom}><Icon n="edit" s={14} /> Edit</button></div>
          <div className="bk-row"><span><small>Move-in</small><b>{fmtDate(date)}</b></span><button className="edit" onClick={editDate}><Icon n="edit" s={14} /> Edit</button></div>
          <div className="bk-row"><span><small>Stay</small><b>Monthly · 30 days' notice to leave</b></span></div>
        </div>
        <h5 className="bk-lbl">Resident details</h5>
        <div className="bk-card"><input className="field2" placeholder="Full name as on your ID" value={name} onChange={e => setName(e.target.value)} /></div>
        <h5 className="bk-lbl">Payment method</h5>
        <div className="bk-card">
          {[['upi', 'UPI', 'Pay with any UPI app', 'wallet'], ['card', 'Debit / credit card', 'Visa, Mastercard, RuPay', 'card']].map(([k, t, d, ic]) => (
            <button key={k} className="payopt" onClick={() => setPay(k)}><span className="po-ic"><Icon n={ic} s={22} /></span><span><b>{t}</b><small>{d}</small></span><i className={`radio ${pay === k ? 'on' : ''}`} /></button>
          ))}
        </div>
        <h5 className="bk-lbl">Price details</h5>
        <div className="bk-card">
          <div className="bk-line"><span>First month's rent</span><b>{rupee(r.rent)}</b></div>
          <div className="bk-line"><span>Security deposit (refundable)</span><b>{rupee(r.deposit)}</b></div>
          <div className="bk-line"><span>Maintenance</span><b>{rupee(r.maintenance)}</b></div>
          <div className="bk-line tot"><span>Total due now</span><b>{rupee(total)}</b></div>
        </div>
        <h5 className="bk-lbl">Cancellation policy</h5>
        <div className="bk-card"><p className="bk-p">Free cancellation up to 48 hours before move-in. Your security deposit is always refunded in full if you cancel before moving in.</p></div>
        <h5 className="bk-lbl">House rules</h5>
        <div className="bk-card">
          {[['No smoking', 'Smoking is not allowed anywhere on the premises.'], ['Quiet hours', 'Keep noise down between 11 PM and 6 AM.'], ['Visitors', 'Guests welcome in common areas till 8 PM.']].map(([t, d]) => <div key={t} className="rule"><i /><span><b>{t}</b> {d}</span></div>)}
        </div>
        <button className="agree2" onClick={() => setAgree(a => !a)}><i className={`cbox ${agree ? 'on' : ''}`}>{agree && <Icon n="check" s={16} />}</i><span>I agree to the resident agreement, house rules and cancellation policy</span></button>
        <div style={{ height: 130 }} />
      </div>
      <div className="bk-bar">
        <div><b>{rupee(total)}</b><span>Due now · includes deposit</span></div>
        <button className={`btn ${ok ? '' : 'dis'}`} onClick={confirm}>Pay &amp; reserve</button>
      </div>
      <p className="proto-tag">Prototype · no real payment</p>
    </div>
  );
}
