import { useRef, useState } from 'react';
import { useApp, Icon, TopBar, rupee, FloatingNav, RoundBtn } from '../lib/ui.jsx';
import { RESIDENT, FOOD, PROPERTY, TICKET_STEPS } from '../lib/data.js';
import { payRent } from './Assistant.jsx';
import { RequestsTab } from './Issues.jsx';
import { RewardsTab } from './Rewards.jsx';
import { ILLUS } from '../lib/Illus.jsx';

/* Resident app shell: Home + Requests. Profile opens from the avatar; reporting lives in quick actions. */
const TABS = [['home', 'Home', 'home'], ['requests', 'Requests', 'ticket']];

export function Resident() {
  const { S, set } = useApp();
  const tab = S.rtab === 'requests' ? 'requests' : 'home';
  return (
    <div className="screen resident r2">
      <div className="rbody">
        {tab === 'home' ? <Dashboard /> : <div className="scroll r2-scroll"><RequestsTab /><div style={{ height: 120 }} /></div>}
      </div>
      <div className="edge-bottom" />
      <FloatingNav items={TABS} active={tab} onChange={k => set({ rtab: k })} compact />
    </div>
  );
}
Resident.sb = 'dark';

const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const MEALS = [['B', 'Breakfast', '7:30 – 9:30 AM', 7.5, 9.5, 'sunrise'], ['L', 'Lunch', '12:30 – 2:30 PM', 12.5, 14.5, 'sun'], ['D', 'Dinner', '8:00 – 10:00 PM', 20, 22, 'moon']];

function AskBar() {
  const { go } = useApp();
  const [v, setV] = useState('');
  const ref = useRef();
  const fromTop = () => {
    const app = document.getElementById('app');
    return ref.current.getBoundingClientRect().top - (app ? app.getBoundingClientRect().top : 0);
  };
  const submit = () => { if (!v.trim()) return; go('chat', { q: v.trim(), fromTop: fromTop() }); setV(''); };
  return (
    <form className="askbar" ref={ref} onSubmit={e => { e.preventDefault(); submit(); }} role="search">
      <Icon n="sparkle" s={20} />
      <input value={v} onChange={e => setV(e.target.value)} placeholder="Ask about rent, meals, laundry…" enterKeyHint="send" aria-label="Ask the Stanza assistant" />
      {v.trim()
        ? <button type="submit" className="ab-send" aria-label="Ask"><Icon n="send" s={18} /></button>
        : <button type="button" className="ab-mic" onClick={() => go('chat', { voice: true, fromTop: fromTop() })} aria-label="Speak"><Icon n="mic" s={20} /></button>}
    </form>
  );
}

function Dashboard() {
  const { S, set, go, sheet, toast } = useApp();
  const p = PROPERTY(RESIDENT.propertyId);
  const d = new Date(), h = d.getHours() + d.getMinutes() / 60;
  const menu = FOOD[(d.getDay() + 6) % 7];
  const meal = MEALS.find(m => h < m[4]) || MEALS[0];
  const serving = h >= meal[3] && h < meal[4];
  const open = S.tickets.filter(t => t.status < 3);

  const events = [
    <button key="meal" className="ev" onClick={() => go('food', { id: p.id })}>
      <span className="ev-ic t-orange"><Icon n={meal[5]} s={22} /></span>
      <span className="ev-t"><b>{meal[1]} {serving ? <em className="live">Serving now</em> : <em>{meal[2].split(' – ')[0]}</em>}</b><small>{menu[meal[0]].slice(0, 3).join(', ')}</small></span>
      <Icon n="chevR" s={18} className="ev-c" />
    </button>,
    !S.rentPaid && (
      <div key="rent" className="ev">
        <span className="ev-ic t-amber"><Icon n="wallet" s={22} /></span>
        <span className="ev-t"><b>Rent {rupee(RESIDENT.rent)}</b><small>Due {RESIDENT.dueDate} · +50 pts if on time</small></span>
        <button className="pill brand sm" onClick={() => payRent({ S, set, sheet, toast })}>Pay</button>
      </div>
    ),
    ...open.slice(0, 1).map(t => (
      <button key={t.id} className="ev" onClick={() => go('ticket', { tid: t.id })}>
        <span className="ev-ic t-violet"><Icon n="ticket" s={22} /></span>
        <span className="ev-t"><b>{t.title}</b><small>{TICKET_STEPS[t.status]} · next update {t.nextUpdate}</small></span>
        <Icon n="chevR" s={18} className="ev-c" />
      </button>
    )),
    h >= 15 && h < 20 && (
      <button key="laundry" className="ev" onClick={() => toast(`${RESIDENT.laundry.bag} marked as collected`)}>
        <span className="ev-ic t-blue"><Icon n="laundry" s={22} /></span>
        <span className="ev-t"><b>Laundry is ready</b><small>{RESIDENT.laundry.bag} · laundry room</small></span>
        <Icon n="check" s={18} className="ev-c" />
      </button>
    ),
  ].filter(Boolean);

  const actions = [
    ['Report issue', 'report', () => go('report')],
    ['Food menu', 'food', () => go('food', { id: p.id })],
    ['My room', 'room', () => go('explorer', { id: p.id, type: RESIDENT.roomType })],
    ['Rewards', 'rewards', () => go('rewards')],
    ['Laundry', 'laundry', () => toast(`${RESIDENT.laundry.bag}: ${RESIDENT.laundry.status.toLowerCase()}`)],
    ['Move out', 'moveout', () => go('moveout')],
  ];

  return (
    <div className="scroll dash2">
      <header className="rh-top">
        <div><small>{DAYS[d.getDay()]}, {d.getDate()} {MONTHS[d.getMonth()]}</small><h1>Welcome back,<br />{S.profile?.name || RESIDENT.name}!</h1></div>
        <div className="rh-icons">
          <RoundBtn n="bell" label="Notifications" onClick={() => toast('No new notifications')} />
          <button className="rh-av" onClick={() => go('profile')} aria-label="Profile">{(S.profile?.name || RESIDENT.name)[0]}</button>
        </div>
      </header>
      <p className="rh-prop"><Icon n="pin" s={16} /> {p.name} · {RESIDENT.unit} · {RESIDENT.bed}</p>
      <AskBar />

      <div className="sec2-h"><h2>Right now</h2><span>{events.length} update{events.length === 1 ? '' : 's'}</span></div>
      <div className="evlist">{events}</div>

      <div className="sec2-h"><h2>Quick actions</h2></div>
      <div className="qa-grid">
        {actions.map(([l, il, fn]) => { const I = ILLUS[il]; return <button key={l} className="qa" onClick={fn}><span className="qa-art"><I /></span><span>{l}</span></button>; })}
      </div>
      <div style={{ height: 120 }} />
    </div>
  );
}

export function RewardsScreen() {
  return <div className="screen bg-light"><TopBar title="Rewards" /><div className="scroll"><RewardsTab /></div></div>;
}
