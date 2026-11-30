import { useEffect, useState } from 'react';
import { useApp, Icon, TopBar } from '../lib/ui.jsx';
import { PREF_QUESTIONS, PREF_LABEL, ROOMMATES } from '../lib/data.js';
import { ILLUS_FEAT } from '../lib/Illus.jsx';

const ORDER = Object.fromEntries(PREF_QUESTIONS.map(q => [q.id, q.opts]));
/** Compare two answers: same → aligned, neighbouring option → minor, otherwise → discuss. No opaque score. */
function relation(k, a, b) {
  if (!a || !b) return null;
  if (a === b) return 'same';
  const o = ORDER[k]; const d = Math.abs(o.indexOf(a) - o.indexOf(b));
  return d === 1 && o.length > 2 ? 'near' : 'diff';
}

export function Roommate() {
  const { S } = useApp();
  const [mode, setMode] = useState(Object.keys(S.prefs).length ? 'matches' : 'intro');
  if (mode === 'intro') return <Intro onStart={() => setMode('quiz')} />;
  if (mode === 'quiz') return <Quiz onDone={() => setMode('privacy')} />;
  if (mode === 'privacy') return <Privacy onDone={() => setMode('matches')} />;
  return <Matches onEdit={() => setMode('quiz')} onPrivacy={() => setMode('privacy')} />;
}

function Intro({ onStart }) {
  return (
    <div className="screen"><TopBar title="Roommate compatibility" />
      <div className="scroll rm-intro">
        <div className="hero-art lg"><ILLUS_FEAT.roommates /></div>
        <h2>Find a compatible fit</h2>
        <p>A room choice is also a shared-living decision. Answer 6 quick, optional questions about your routine and see where you align with potential roommates – and what's worth discussing.</p>
        <ul>
          <li><Icon n="check" s={14} /> We compare practical habits only: sleep, tidiness, noise, guests, food and work hours.</li>
          <li><Icon n="check" s={14} /> No scores or rankings – just shared habits and differences.</li>
          <li><Icon n="eyeOff" s={14} /> You choose what is visible. Introductions are opt-in on both sides.</li>
        </ul>
      </div>
      <div className="footer-btn"><button className="btn" onClick={onStart}>Set my preferences</button></div>
    </div>
  );
}

function Quiz({ onDone }) {
  const { S, set } = useApp();
  const [i, setI] = useState(0);
  const LEN = PREF_QUESTIONS.length;
  const q = PREF_QUESTIONS[Math.min(i, LEN - 1)];
  const next = () => setI(x => Math.min(x + 1, LEN));
  useEffect(() => { if (i >= LEN) onDone(); }, [i]);
  const pick = o => { set(s => ({ prefs: { ...s.prefs, [q.id]: o } })); setTimeout(next, 180); };
  return (
    <div className="screen"><TopBar title="Your living preferences" onBack={i ? () => setI(i - 1) : undefined} />
      <div className="quiz">
        <div className="qprog"><i style={{ width: `${(Math.min(i + 1, LEN) / LEN) * 100}%` }} /></div>
        <small>Question {Math.min(i + 1, LEN)} of {LEN}</small>
        <h2>{q.q}</h2>
        <div className="qopts">{q.opts.map(o => <button key={o} className={S.prefs[q.id] === o ? 'on' : ''} onClick={() => pick(o)}><span className={`rad ${S.prefs[q.id] === o ? 'on' : ''}`} />{o}</button>)}</div>
        <button className="skipq" onClick={next}>Skip this question</button>
      </div>
    </div>
  );
}

function Privacy({ onDone }) {
  const { S, set } = useApp();
  return (
    <div className="screen"><TopBar title="What others can see" />
      <div className="scroll">
        <p className="pv-lead">Only the preferences you switch on are shown to potential roommates. You can change this any time.</p>
        <div className="pv">{PREF_QUESTIONS.map(q => (
          <button key={q.id} className="pvrow" onClick={() => set(s => ({ prefsVisible: { ...s.prefsVisible, [q.id]: !s.prefsVisible[q.id] } }))}>
            <span><b>{PREF_LABEL[q.id]}</b><small>{S.prefs[q.id] || 'Not answered'}</small></span>
            <span className={`sw ${S.prefsVisible[q.id] ? 'on' : ''}`}><i /></span>
          </button>
        ))}</div>
      </div>
      <div className="footer-btn"><button className="btn" onClick={onDone}>See compatibility</button></div>
    </div>
  );
}

function Matches({ onEdit, onPrivacy }) {
  const { S, set, toast } = useApp();
  return (
    <div className="screen bg-light"><TopBar title="Roommate compatibility" right={<button className="tlink" onClick={onEdit}>Edit</button>} />
      <div className="scroll">
        <div className="rm-me">
          <b>Your preferences</b>
          <div className="rm-tags">{PREF_QUESTIONS.filter(q => S.prefs[q.id]).map(q => <span key={q.id}>{S.prefsVisible[q.id] ? <Icon n="eye" s={11} /> : <Icon n="eyeOff" s={11} />}{S.prefs[q.id]}</span>)}</div>
          <button className="tlink" onClick={onPrivacy}>Manage visibility</button>
        </div>
        <p className="rm-note"><Icon n="info" s={13} /> Based only on what each person chose to share. This isn't a guarantee of a perfect match – use it to start a conversation.</p>
        {ROOMMATES.map(r => {
          const keys = PREF_QUESTIONS.map(q => q.id);
          const rel = keys.map(k => [k, relation(k, S.prefs[k], r.prefs[k])]).filter(([, v]) => v);
          const same = rel.filter(([, v]) => v === 'same'), near = rel.filter(([, v]) => v === 'near'), diff = rel.filter(([, v]) => v === 'diff');
          const intro = S.intros[r.id];
          return (
            <div key={r.id} className="rm-card">
              <div className="rm-top"><span className="rm-av">{r.name[0]}</span><div><b>{r.name}</b><small>{r.role} · {r.since}</small><small className="rm-room">{r.room}</small></div></div>
              {same.length > 0 && <div className="rm-grp ok"><h5>Shared habits</h5>{same.map(([k]) => <span key={k}><Icon n="check" s={12} />{PREF_LABEL[k]}: {r.prefs[k]}</span>)}</div>}
              {near.length > 0 && <div className="rm-grp mid"><h5>Close enough</h5>{near.map(([k]) => <span key={k}><Icon n="info" s={12} />{PREF_LABEL[k]}: you – {S.prefs[k]}, them – {r.prefs[k]}</span>)}</div>}
              {diff.length > 0 && <div className="rm-grp warn"><h5>Worth discussing</h5>{diff.map(([k]) => <span key={k}><Icon n="chat" s={12} />{PREF_LABEL[k]}: you – {S.prefs[k]}, them – {r.prefs[k]}</span>)}</div>}
              {!rel.length && <p className="small dim">Answer a few questions to see how your routines compare.</p>}
              <button className={`btn ${intro ? 'outline' : ''}`} disabled={!!intro} onClick={() => { set(s => ({ intros: { ...s.intros, [r.id]: true } })); toast('Intro requested – they decide whether to connect'); }}>
                {intro ? 'Intro requested · waiting for them' : 'Request an introduction'}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/** Profile field: living preferences that power roommate compatibility. */
export function PrefsCard() {
  const { S, go } = useApp();
  const answered = PREF_QUESTIONS.filter(q => S.prefs[q.id]);
  const n = answered.length, total = PREF_QUESTIONS.length;
  return (
    <button className="prefcard" onClick={() => go('roommate', { id: 'pisa' })}>
      <div className="ph">
        <span className="i"><Icon n="people" s={18} /></span>
        <span className="tt"><b>Living preferences</b><small>Used for roommate compatibility · {n ? `${n} of ${total} answered` : 'Not set yet'}</small></span>
        <span className="tlink">{n ? 'Edit' : 'Set up'}</span>
      </div>
      <div className="qprog"><i style={{ width: `${(n / total) * 100}%` }} /></div>
      {n > 0
        ? <div className="rm-tags">{answered.map(q => <span key={q.id} title={S.prefsVisible[q.id] ? 'Visible to roommates' : 'Hidden'}>{S.prefsVisible[q.id] ? <Icon n="eye" s={11} /> : <Icon n="eyeOff" s={11} />}{S.prefs[q.id]}</span>)}</div>
        : <p className="small dim" style={{ margin: '8px 0 0', textAlign: 'left' }}>Sleep, tidiness, noise, guests, food and work hours. Takes about a minute, and you control what others see.</p>}
    </button>
  );
}
