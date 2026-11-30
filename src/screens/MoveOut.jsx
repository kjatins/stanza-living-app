import { useApp, Icon, TopBar, rupee } from '../lib/ui.jsx';
import { DatePicker } from './Explore.jsx';
import { RESIDENT, NOTICE_DAYS, MOVEOUT_DUES, DEDUCTIONS } from '../lib/data.js';
import { ILLUS } from '../lib/Illus.jsx';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const fmt = d => `${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`;
const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
const addWorkDays = (d, n) => { const x = new Date(d); while (n > 0) { x.setDate(x.getDate() + 1); if (x.getDay() % 6) n--; } return x; };
const SLOTS = ['10:00 AM – 12:00 PM', '2:00 PM – 4:00 PM', '5:00 PM – 7:00 PM'];

export function MoveOut() {
  const { S, set, sheet, toast, go } = useApp();
  const mo = S.moveout;
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const earliest = addDays(today, NOTICE_DAYS);

  const pickDate = () => sheet(close => (
    <DatePicker close={close} init={{ d: earliest.getDate(), m: earliest.getMonth(), y: earliest.getFullYear() }}
      onPick={st => set(s => ({ moveDraft: new Date(st.y, st.m, Math.min(st.d, 28 + 3)).toISOString() }))} />
  ), 'raw');

  if (!mo) {
    const draft = S.moveDraft ? new Date(S.moveDraft) : null;
    const short = draft ? Math.ceil((earliest - draft) / 864e5) : 0;
    return (
      <div className="screen bg-light"><TopBar title="Move-out assistant" />
        <div className="scroll">
          <div className="mo-hero"><span className="hero-art"><ILLUS.moveout /></span><h2>Leave without surprises</h2><p>One checklist for notice, dues, inspection, keys and your deposit – with every deduction explained.</p></div>
          <div className="rsec"><h4>Planned checkout date</h4>
            <button className={`inp ${draft ? 'has' : ''}`} onClick={pickDate}><span>{draft ? fmt(draft) : 'Select date'}</span><Icon n="cal" /></button>
            <p className="small dim" style={{ marginTop: 8 }}>{NOTICE_DAYS} days' notice is required. Earliest checkout without extra charges: <b>{fmt(earliest)}</b>.</p>
            {draft && short > 0 && <div className="delay"><Icon n="info" s={14} /> This gives {NOTICE_DAYS - short} days' notice. Rent for the {short} remaining notice days (≈ {rupee((RESIDENT.rent / 30) * short)}) may be charged.</div>}
          </div>
          <div className="rsec"><h4>What you'll need</h4>
            <ul className="need"><li>Pending dues cleared</li><li>Room inspection with the property team</li><li>Room keys & access card</li><li>Refund to the account you pay rent from</li></ul>
          </div>
        </div>
        <div className="footer-btn"><button className={`btn ${draft ? '' : 'dis'}`} onClick={() => draft && set({ moveout: { date: draft.toISOString(), notice: true, duesPaid: false, slot: null, inspected: false, keys: false, refund: false, feedback: false } })}>Give notice &amp; start</button></div>
      </div>
    );
  }

  const date = new Date(mo.date);
  const up = patch => set(s => ({ moveout: { ...s.moveout, ...patch } }));
  const dues = MOVEOUT_DUES.reduce((a, d) => a + d.amt, 0);
  const est = DEDUCTIONS.filter(d => d.kind === 'estimated').reduce((a, d) => a + d.amt, 0);
  const conf = DEDUCTIONS.filter(d => d.kind === 'confirmed').reduce((a, d) => a + d.amt, 0) + (mo.duesPaid ? 0 : dues);
  const refund = RESIDENT.deposit - est - conf;
  const items = [
    { k: 'notice', t: 'Give notice', d: `Submitted · checkout ${fmt(date)}`, done: true },
    { k: 'dues', t: 'Clear pending dues', d: mo.duesPaid ? 'All dues cleared' : `${rupee(dues)} pending`, done: mo.duesPaid, act: mo.duesPaid ? null : ['Pay now', () => sheet(close => (
      <div className="paysheet"><h3>Pending dues</h3>{MOVEOUT_DUES.map(x => <div key={x.t} className="prow"><span>{x.t}</span><b>{rupee(x.amt)}</b></div>)}<div className="prow tot"><span>Total</span><b>{rupee(dues)}</b></div><p className="small dim">Prototype: no real payment is made.</p>
        <button className="btn" onClick={() => { up({ duesPaid: true }); close(); toast('Dues cleared'); }}>Pay {rupee(dues)}</button></div>
    ))] },
    { k: 'insp', t: 'Room inspection', d: mo.inspected ? 'Done · no damages documented' : mo.slot ? `Booked: ${fmt(addDays(date, -1))}, ${mo.slot}` : 'Book a slot the day before checkout', done: mo.inspected,
      act: mo.inspected ? null : mo.slot ? ['Mark done (demo)', () => { up({ inspected: true }); toast('Inspection completed – 6 photos documented'); }] : ['Book slot', () => sheet(close => (
        <div><h3 className="sh-t">Inspection on {fmt(addDays(date, -1))}</h3>{SLOTS.map(s => <button key={s} className="slot" onClick={() => { up({ slot: s }); close(); }}>{s}</button>)}</div>
      ))] },
    { k: 'keys', t: 'Return keys & access card', d: mo.keys ? 'Handed to Ravi (Property Captain)' : 'Hand over at checkout', done: mo.keys, act: mo.keys ? null : ['Mark returned', () => up({ keys: true })] },
    { k: 'refund', t: 'Confirm refund account', d: mo.refund ? 'Refund to the account you pay rent from' : 'Where should we send your deposit?', done: mo.refund, act: mo.refund ? null : ['Confirm', () => up({ refund: true })] },
    { k: 'fb', t: 'Share move-out feedback', d: mo.feedback ? 'Thank you! +25 points' : 'Optional · 2 minutes · +25 points', done: mo.feedback, act: mo.feedback ? null : ['Give feedback', () => { up({ feedback: true }); set(s => ({ points: s.points + 25, history: [{ t: 'Move-out feedback', pts: 25, d: 'Today' }, ...s.history] })); toast('+25 points'); }] },
  ];
  const doneN = items.filter(i => i.done).length;
  // Refund is only processed after checkout, so the tracker never claims "Refunded" in advance.
  const stage = mo.inspected ? 2 : 1;
  const settle = ['Notice given', 'Inspection', 'Processing', 'Refunded'];

  return (
    <div className="screen bg-light"><TopBar title="Move-out assistant" />
      <div className="scroll">
        <div className="mo-dates">
          <div><small>Notice given</small><b>{fmt(today)}</b></div>
          <div><small>Inspection</small><b>{fmt(addDays(date, -1))}</b></div>
          <div><small>Checkout</small><b>{fmt(date)}</b></div>
          <div><small>Refund by</small><b>{fmt(addWorkDays(date, 15))}</b></div>
        </div>
        <div className="rsec"><h4>Checklist <small>{doneN} of {items.length} done</small></h4>
          <div className="qprog"><i style={{ width: `${(doneN / items.length) * 100}%` }} /></div>
          {items.map(i => (
            <div key={i.k} className={`chk ${i.done ? 'done' : ''}`}>
              <span className="cb">{i.done && <Icon n="check" s={13} />}</span>
              <span className="tt"><b>{i.t}</b><small>{i.d}</small></span>
              {i.act && <button className="mini-btn dark" onClick={i.act[1]}>{i.act[0]}</button>}
            </div>
          ))}
        </div>
        <div className="rsec"><h4>Deposit settlement</h4>
          <div className="steps">{settle.map((s, i) => <div key={s} className={`st ${i <= stage ? 'done' : ''} ${i === stage ? 'cur' : ''}`}><i>{i < stage ? <Icon n="check" s={11} /> : ''}</i><span>{s}</span></div>)}</div>
          <div className="ded">
            <div className="drow head"><span>Security deposit</span><b>{rupee(RESIDENT.deposit)}</b></div>
            {!mo.duesPaid && <div className="drow"><span>Pending dues <em className="c">confirmed</em></span><b>– {rupee(dues)}</b></div>}
            {DEDUCTIONS.map(d => (
              <div key={d.t} className="drow"><span>{d.t} <em className={d.kind === 'estimated' ? 'e' : 'c'}>{d.kind}</em><small>{d.why}</small></span><b>{d.amt ? `– ${rupee(d.amt)}` : '₹0'}</b></div>
            ))}
            <div className="drow tot"><span>{est ? 'Estimated refund' : 'Refund'}</span><b>{rupee(refund)}</b></div>
          </div>
          <p className="small dim" style={{ marginTop: 8 }}>Estimated items are confirmed after the inspection. You'll get an itemised statement before anything is deducted.</p>
          <button className="rowlink" style={{ margin: '10px 0 0', width: '100%' }} onClick={() => go('report', { prefill: 'I want to dispute a move-out deduction' })}><span className="rl"><Icon n="chat" s={18} /> Question or dispute a deduction</span><Icon n="chevR" s={18} /></button>
        </div>
        <button className="demo-adv" onClick={() => { set({ moveout: null, moveDraft: null }); toast('Move-out cancelled'); }}>Cancel move-out</button>
        <div style={{ height: 24 }} />
      </div>
    </div>
  );
}
