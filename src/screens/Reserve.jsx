import { useState } from 'react';
import { useApp, Icon, TopBar, rupee } from '../lib/ui.jsx';
import { PROPERTIES, PROPERTY, roomsFor, roomImg, sqft } from '../lib/data.js';
import { DatePicker } from './Explore.jsx';
import { saveBooking, startSession, RESIDENT_APP_URL } from '../lib/session.js';

/* Explore app: reserve a room. On success the booking is handed to the Resident app. */
export function Reserve({ id, type }) {
  const { S, go, sheet } = useApp();
  const p = PROPERTY(id) || PROPERTIES[0];
  const rooms = roomsFor(p);
  const [ri, setRi] = useState(Math.max(0, rooms.findIndex(r => r.type === type)));
  const [name, setName] = useState('');
  const [date, setDate] = useState('');
  const [agree, setAgree] = useState(false);
  const r = rooms[ri];
  const total = r.rent + r.deposit + r.maintenance;
  const ok = name.trim() && date && agree;

  const pay = () => {
    if (!ok) return;
    saveBooking({ propertyId: p.id, roomType: r.type, unit: r.unit, bed: r.T.occ > 1 ? 'Bed B' : 'Bed A', rent: r.rent, deposit: r.deposit, moveIn: date, name: name.trim().split(' ')[0] });
    startSession(S.phone || '7746845046');
    go('reserved', { id: p.id, type: r.type, date, name: name.trim() });
  };

  return (
    <div className="screen bg-light"><TopBar title="Reserve your room" />
      <div className="scroll">
        <div className="mini"><img src={roomImg(p.pal, 0)} alt="" /><div className="t"><b>{p.name}</b>{p.locality}</div></div>
        <div className="rsec"><h4>Room</h4>
          <div className="pickrooms">{rooms.map((x, i) => (
            <button key={x.key} className={`pickroom ${i === ri ? 'on' : ''}`} onClick={() => setRi(i)} disabled={!x.bedsFree}>
              <span className={`rad ${i === ri ? 'on' : ''}`} />
              <span className="t"><b>{x.title}</b><small>{x.unit} · {sqft(x.T)} sq ft · {x.bedsFree} bed{x.bedsFree > 1 ? 's' : ''} free</small></span>
              <b>{rupee(x.rent)}</b>
            </button>
          ))}</div>
        </div>
        <div className="rsec"><h4>Your details</h4>
          <div className="lbl" style={{ marginTop: 0 }}>Full name <i>*</i></div>
          <input className="inp" placeholder="As on your ID" value={name} onChange={e => setName(e.target.value)} style={{ color: '#111' }} />
          <div className="lbl">Move-in date <i>*</i></div>
          <button className={`inp ${date ? 'has' : ''}`} onClick={() => sheet(close => <DatePicker close={close} init={{ d: 1, m: 11, y: 2026 }} onPick={(_, s) => setDate(s)} />, 'raw')}><span>{date || 'Select date'}</span><Icon n="cal" /></button>
        </div>
        <div className="rsec"><h4>Pay now to reserve</h4>
          <div className="paybox flat">
            <div><span>First month's rent</span><b>{rupee(r.rent)}</b></div>
            <div><span>Security deposit <small>(refundable)</small></span><b>{rupee(r.deposit)}</b></div>
            <div><span>Maintenance (1 month)</span><b>{rupee(r.maintenance)}</b></div>
            <div className="tot"><span>Total</span><b>{rupee(total)}</b></div>
          </div>
          <p className="small dim" style={{ margin: '8px 0 0' }}>Free cancellation up to 48 hours before move-in. Electricity is billed separately on actual usage.</p>
        </div>
        <button className="agree" style={{ margin: '14px 16px 0' }} onClick={() => setAgree(a => !a)}><span className={`bx ${agree ? 'on' : ''}`}>{agree ? '✓' : ''}</span><span>I agree to the <u>resident agreement</u>, <u>house rules</u> and <u>cancellation policy</u></span></button>
        <div style={{ height: 20 }} />
      </div>
      <div className="footer-btn"><button className={`btn ${ok ? '' : 'dis'}`} onClick={pay}>Pay {rupee(total)} &amp; reserve</button><p className="proto-note">Prototype · no real payment is made</p></div>
    </div>
  );
}

export function Reserved({ id, type, date, name }) {
  const { reset } = useApp();
  const p = PROPERTY(id) || PROPERTIES[0];
  const r = roomsFor(p).find(x => x.type === type) || roomsFor(p)[0];
  return (
    <div className="screen reserved">
      <div className="scroll">
        <div className="rs-hero">
          <span className="rs-check"><Icon n="check" s={34} /></span>
          <h2>Welcome home, {name.split(' ')[0]}!</h2>
          <p>Your room at {p.name} is reserved.</p>
        </div>
        <div className="rs-card">
          <img src={roomImg(p.pal, 1)} alt="" />
          <div><b>{r.title} · {r.unit}</b><small>{p.name}, {p.locality}</small><small>Move-in {date}</small></div>
        </div>
        <div className="rs-next">
          <h4>What happens next</h4>
          <div><i>1</i><span><b>Complete KYC</b><small>Upload your ID in the resident app</small></span></div>
          <div><i>2</i><span><b>Move-in day · {date}</b><small>Room inspection with photos, keys and access card</small></span></div>
          <div><i>3</i><span><b>Settle in</b><small>Meals, requests, rewards and more – all in the resident app</small></span></div>
        </div>
      </div>
      <div className="footer-btn">
        <button className="btn" onClick={() => { location.href = RESIDENT_APP_URL; }}>Open resident app</button>
        <button className="lnk-btn" onClick={() => reset('home')}>Keep exploring</button>
      </div>
    </div>
  );
}
