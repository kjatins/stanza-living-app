import { useEffect, useRef, useState } from 'react';
import { useApp, Icon, TopBar, Stars } from '../lib/ui.jsx';
import { ILLUS, ILLUS_FEAT } from '../lib/Illus.jsx';
import { ISSUE_CATEGORIES, guessCategory, TICKET_STEPS, RESIDENT, PROPERTY } from '../lib/data.js';

const LOCATIONS = [`${RESIDENT.unit}`, `${RESIDENT.unit} · Bathroom`, 'Common area', 'Dining area', 'Laundry room'];
const cat = id => ISSUE_CATEGORIES.find(c => c.id === id) || ISSUE_CATEGORIES[1];

export function RequestsTab() {
  const { S, go } = useApp();
  const [tab, setTab] = useState('open');
  const count = k => S.tickets.filter(t => (k === 'open' ? t.status < 3 : t.status >= 3)).length;
  const list = S.tickets.filter(t => (tab === 'open' ? t.status < 3 : t.status >= 3));
  const Report = ILLUS.report;
  return (
    <div className="rtab2">
      <header className="xh visits-h rq-hdr">
        <div className="xh-top">
          <span className="xh-city"><small>Your home</small><span><Icon n="pin" s={16} /> {PROPERTY(RESIDENT.propertyId).name} · {RESIDENT.unit}</span></span>
          <button className="xh-av" onClick={() => go('profile')} aria-label="Profile">{(S.profile?.name || RESIDENT.name)[0]}</button>
        </div>
        <h1>Requests</h1>
        <p className="vh-sub">Report a problem and follow it until it's fixed.</p>
      </header>
      <button className="rq-new" onClick={() => go('report')}>
        <span className="qa-art sm"><Report /></span>
        <span className="t"><b>Report an issue</b><small>Text, voice or photo · we'll route it</small></span>
        <Icon n="plus" s={22} />
      </button>
      <div className="tgroup rq-tabs" role="tablist">
        {[['open', 'Open', 'clock'], ['done', 'Resolved', 'check']].map(([k, l, ic]) => (
          <button key={k} role="tab" aria-selected={tab === k} className={tab === k ? 'on' : ''} onClick={() => setTab(k)}><Icon n={ic} s={18} /><span>{l} · {count(k)}</span></button>
        ))}
      </div>
      {list.length
        ? <div className="rq-list">{list.map(t => <TicketRow key={t.id} t={t} onClick={() => go('ticket', { tid: t.id })} />)}</div>
        : <div className="rq-empty"><span className="hero-art sm">{tab === 'open' ? <ILLUS.report /> : <ILLUS_FEAT.visit />}</span><b>{tab === 'open' ? "Everything's working" : 'Nothing resolved yet'}</b><p>{tab === 'open' ? 'No open requests right now.' : 'Fixed requests will show up here.'}</p></div>}
    </div>
  );
}

export function TicketRow({ t, onClick }) {
  const c = cat(t.category);
  return (
    <button className="trow" onClick={onClick}>
      <span className="ti"><Icon n={c.icon} s={18} /></span>
      <span className="tt"><b>{t.title}</b><small>{t.id} · {t.location}</small>
        {t.status < 3 && <small className={t.delayed ? 'late' : ''}>{t.delayed ? 'Running late · ' : 'Next update: '}{t.nextUpdate}</small>}</span>
      <span className={`spill s${t.status}`}>{TICKET_STEPS[t.status]}</span>
    </button>
  );
}

/* --------------------------------------------------------------- report flow */
export function ReportIssue({ prefill = '' }) {
  const { S, set, go, toast } = useApp();
  const [step, setStep] = useState('describe');
  const [text, setText] = useState(prefill);
  const [catId, setCatId] = useState(() => guessCategory(prefill)?.id || null);
  const [manual, setManual] = useState(false);
  const [loc, setLoc] = useState(LOCATIONS[0]);
  const [photo, setPhoto] = useState(null);
  const [rec, setRec] = useState(null); // {secs, recording}
  const fileRef = useRef();
  const guess = guessCategory(text);

  useEffect(() => { if (!manual && guess) setCatId(guess.id); }, [guess?.id, manual]);
  useEffect(() => {
    if (!rec?.recording) return;
    const t = setInterval(() => setRec(r => ({ ...r, secs: r.secs + 1 })), 1000);
    return () => clearInterval(t);
  }, [rec?.recording]);

  const stopRec = () => {
    setRec(r => ({ ...r, recording: false }));
    if (!text.trim()) setText('The AC in my room is not cooling even on the lowest temperature.');
  };
  const c = catId ? cat(catId) : null;
  const title = c ? `${c.label}: ${(text.split(/[.!?\n]/)[0] || '').slice(0, 48)}` : '';
  const canNext = (text.trim().length > 3 || rec || photo) && c;

  const submit = () => {
    const id = `SL-${24807 + S.tickets.length}`;
    const tk = { id, title: (text.split(/[.!?\n]/)[0] || c.label).slice(0, 60), desc: text, category: c.id, location: loc, team: c.team, owner: null, status: 0, created: 'Just now', nextUpdate: 'Within 2 hours', delayed: false, comments: [], rating: 0, photo, voice: rec ? rec.secs : 0 };
    set(s => ({ tickets: [tk, ...s.tickets] }));
    // Simulated operations team picking the ticket up.
    setTimeout(() => set(s => ({ tickets: s.tickets.map(x => x.id === id && x.status === 0 ? { ...x, status: 1, owner: 'Suresh K.', nextUpdate: 'Today, 7:30 PM' } : x) })), 4000);
    toast(`Request ${id} created`);
    go('ticket', { tid: id, fromReport: true });
  };

  if (step === 'confirm') return (
    <div className="screen bg-light"><TopBar title="Confirm request" onBack={() => setStep('describe')} />
      <div className="scroll">
        <div className="confirm">
          <span className="ti big"><Icon n={c.icon} s={22} /></span>
          <h3>{title}</h3>
          <div className="crow"><small>Category</small><b>{c.label}</b></div>
          <div className="crow"><small>Location</small><b>{loc}</b></div>
          <div className="crow"><small>Goes to</small><b>{c.team}</b></div>
          <div className="crow col"><small>Description</small><span>{text || '—'}</span></div>
          {(photo || rec) && <div className="attach">{photo && <img src={photo} alt="" />}{rec && <span className="vn"><Icon n="mic" s={14} /> Voice note · 0:{String(rec.secs).padStart(2, '0')}</span>}</div>}
        </div>
        <p className="note"><Icon n="info" s={13} /> You'll get a ticket ID and can track the owner, status and next update. We'll let you know honestly if something is delayed.</p>
      </div>
      <div className="footer-btn two"><button className="btn outline" onClick={() => setStep('describe')}>Edit</button><button className="btn" onClick={submit}>Submit request</button></div>
    </div>
  );

  return (
    <div className="screen bg-light"><TopBar title="Report an issue" />
      <div className="scroll">
        <div className="rsec"><h4>What's the problem?</h4>
          <textarea className="inp rtext" placeholder="Describe the issue, e.g. 'The bathroom tap keeps leaking'" value={text} onChange={e => setText(e.target.value)} />
          <div className="rtools">
            <button className={`rtool ${rec?.recording ? 'rec' : ''}`} onClick={() => (rec?.recording ? stopRec() : setRec({ secs: 0, recording: true }))}>
              <Icon n="mic" s={16} />{rec?.recording ? `Stop · 0:${String(rec.secs).padStart(2, '0')}` : rec ? `Voice note 0:${String(rec.secs).padStart(2, '0')}` : 'Voice note'}
            </button>
            <button className="rtool" onClick={() => fileRef.current.click()}><Icon n="camera" s={16} />{photo ? 'Change photo' : 'Add photo'}</button>
            <input ref={fileRef} type="file" accept="image/*" capture="environment" hidden onChange={e => { const f = e.target.files[0]; if (f) setPhoto(URL.createObjectURL(f)); }} />
          </div>
          {photo && <div className="attach"><img src={photo} alt="" /><button onClick={() => setPhoto(null)}>Remove</button></div>}
          {guess && !manual && <div className="autocat"><Icon n="sparkle" s={14} /><span>Goes to <b>{guess.team}</b></span></div>}
        </div>
        <div className="rsec"><h4>Category {manual || !guess ? '' : <small>(auto-selected)</small>}</h4>
          <div className="catgrid">{ISSUE_CATEGORIES.map(x => (
            <button key={x.id} className={catId === x.id ? 'on' : ''} onClick={() => { setCatId(x.id); setManual(true); }}><Icon n={x.icon} s={20} /><span>{x.label}</span></button>
          ))}</div>
        </div>
        <div className="rsec"><h4>Where?</h4>
          <div className="chips" style={{ padding: 0 }}>{LOCATIONS.map(l => <button key={l} className={`chip ${loc === l ? 'on' : ''}`} onClick={() => setLoc(l)}><span className="dot" />{l}</button>)}</div>
        </div>
      </div>
      <div className="footer-btn"><button className={`btn ${canNext ? '' : 'dis'}`} onClick={() => canNext && setStep('confirm')}>Review &amp; submit</button></div>
    </div>
  );
}

/* --------------------------------------------------------------- ticket detail */
export function TicketDetail({ tid, fromReport }) {
  const { S, set, back, toast } = useApp();
  const t = S.tickets.find(x => x.id === tid);
  const [msg, setMsg] = useState('');
  if (!t) return <div className="screen"><TopBar title="Request" /></div>;
  const c = cat(t.category);
  const upd = patch => set(s => ({ tickets: s.tickets.map(x => (x.id === tid ? { ...x, ...patch } : x)) }));
  const addComment = () => { if (!msg.trim()) return; upd({ comments: [...t.comments, { who: 'You', text: msg, at: 'Just now' }] }); setMsg(''); };
  const advance = () => {
    const next = Math.min(3, t.status + 1);
    upd({ status: next, owner: t.owner || 'Suresh K.', nextUpdate: next === 2 ? 'Today, 8:00 PM' : t.nextUpdate, comments: next === 2 ? [...t.comments, { who: t.owner || 'Suresh K.', text: 'On my way to your room with the parts.', at: 'Just now' }] : t.comments });
  };
  return (
    <div className="screen bg-light"><TopBar title={t.id} onBack={() => back(fromReport ? 2 : 1)} />
      <div className="scroll">
        <div className="tk-head"><span className="ti"><Icon n={c.icon} s={20} /></span><div><h3>{t.title}</h3><small>{t.location} · Raised {t.created}</small></div></div>
        <div className="tk-card">
          <div className="steps">{TICKET_STEPS.map((s, i) => (
            <div key={s} className={`st ${i <= t.status ? 'done' : ''} ${i === t.status ? 'cur' : ''}`}><i>{i < t.status || t.status === 3 ? <Icon n="check" s={11} /> : ''}</i><span>{s}</span></div>
          ))}</div>
          <div className="tk-meta">
            <div><small>Assigned team</small><b>{t.team}</b></div>
            <div><small>Owner</small><b>{t.owner || 'Assigning…'}</b></div>
            <div><small>{t.status >= 3 ? 'Resolved' : 'Next update'}</small><b className={t.delayed ? 'late' : ''}>{t.status >= 3 ? 'Done' : t.nextUpdate}</b></div>
          </div>
          {t.delayed && t.status < 3 && <div className="delay"><Icon n="clock" s={14} /> This is taking longer than planned – parts are on order. We'll update you by {t.nextUpdate}.</div>}
        </div>
        <div className="tk-sec"><h4>Details</h4><p>{t.desc}</p>
          {(t.photo || t.voice > 0) && <div className="attach">{t.photo && <img src={t.photo} alt="" />}{t.voice > 0 && <span className="vn"><Icon n="mic" s={14} /> Voice note · 0:{String(t.voice).padStart(2, '0')}</span>}</div>}
        </div>
        <div className="tk-sec"><h4>Updates</h4>
          <div className="thread">
            <div className="tc sys">Request raised · {t.created}</div>
            {t.status >= 1 && <div className="tc sys">Assigned to {t.owner || 'Suresh K.'} ({t.team})</div>}
            {t.comments.map((m, i) => <div key={i} className={`tc ${m.who === 'You' ? 'me' : ''}`}><small>{m.who} · {m.at}</small>{m.text}</div>)}
            {t.status >= 3 && <div className="tc sys">Marked resolved by {t.owner || 'the team'}</div>}
          </div>
          {t.status < 3 && <div className="addc"><input className="inp" placeholder="Add more context…" value={msg} onChange={e => setMsg(e.target.value)} onKeyDown={e => e.key === 'Enter' && addComment()} /><button className="send" onClick={addComment} aria-label="Send"><Icon n="send" s={18} /></button></div>}
        </div>
        {t.status >= 3 && (
          <div className="tk-sec resolved"><h4>Is it fixed?</h4>
            <div className="rate" style={{ border: 0, padding: '4px 0' }}>Rate the resolution<Stars value={t.rating} onChange={r => { upd({ rating: r }); toast('Thanks for the feedback!'); }} /></div>
            <button className="btn outline" onClick={() => { upd({ status: 2, nextUpdate: 'Within 2 hours', comments: [...t.comments, { who: 'You', text: 'Reopened: the issue is still there.', at: 'Just now' }] }); toast('Request reopened'); }}>Not fixed – reopen</button>
          </div>
        )}
        {t.status < 3 && <button className="demo-adv" onClick={advance}>Prototype: simulate next status update</button>}
        <div style={{ height: 30 }} />
      </div>
    </div>
  );
}
