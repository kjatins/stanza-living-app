import { useState } from 'react';
import { useApp, Icon, RoundBtn, Stars } from '../lib/ui.jsx';
import { Calendar, fmtDate } from '../lib/Calendar.jsx';
import { PREF_QUESTIONS, RESIDENT, PROPERTY } from '../lib/data.js';
import { endSession, RESIDENT_APP_URL } from '../lib/session.js';
import { LogoMark } from '../lib/ui.jsx';

const THEMES = [['light', 'Light', 'sun'], ['dark', 'Dark', 'moon'], ['system', 'System', 'theme']];

function Section({ title, children }) {
  return <section className="pf-sec"><h3><i />{title}</h3><div className="pf-list">{children}</div></section>;
}
function Row({ icon, label, value, onClick, right, tone }) {
  return (
    <button className={`pf-row ${tone || ''}`} onClick={onClick}>
      <span className="pf-ic"><Icon n={icon} s={20} /></span>
      <span className="pf-l">{label}</span>
      {value && <span className="pf-v">{value}</span>}
      {right ?? <Icon n="chevR" s={18} className="pf-c" />}
    </button>
  );
}
const Switch = ({ on }) => <span className={`sw2 ${on ? 'on' : ''}`} aria-hidden="true"><i /></span>;

/** Profile – used as a screen in the Explore app and as the Profile tab in the Resident app. */
export function ProfileV2({ embedded }) {
  const { S, set, go, back, sheet, toast } = useApp();
  const resident = S.app === 'resident';
  const name = S.profile?.name || (resident ? RESIDENT.name : 'Guest');
  const p = resident ? PROPERTY(RESIDENT.propertyId) : null;
  const prefsN = PREF_QUESTIONS.filter(q => S.prefs[q.id]).length;
  const themeLabel = THEMES.find(t => t[0] === S.theme)?.[1] || 'Light';

  const chooseTheme = () => sheet(close => (
    <div className="sortsheet">
      <h3>Appearance</h3>
      <div className="themepick">
        {THEMES.map(([k, l, ic]) => (
          <button key={k} className={S.theme === k ? 'on' : ''} onClick={() => { set({ theme: k }); close(); }}>
            <span className={`tp-prev ${k}`}><i /><i /><i /></span>
            <span className="tp-l"><Icon n={ic} s={16} /> {l}</span>
          </button>
        ))}
      </div>
    </div>
  ));
  const rate = () => sheet(close => (
    <div className="ratesheet"><h3>Rate your experience</h3><p>How's Stanza Living working for you?</p>
      <div className="rate" style={{ border: 0, boxShadow: 'none' }}><Stars value={S.rating} onChange={r => { set({ rating: r }); toast(`Thanks for rating us ${r}★`); close(); }} size={32} /></div>
    </div>
  ));
  const logout = () => sheet(close => (
    <div className="dialog"><h4>Log out?</h4><p>You can log back in any time with your phone number.</p>
      <div className="r"><button className="btn outline" onClick={close}>Cancel</button>
        <button className="btn" onClick={() => { endSession(); set({ phone: '', firstRun: true, asked: false }); close(); location.href = resident ? 'resident.html' : './'; }}>Log out</button></div>
    </div>
  ), 'raw');

  return (
    <div className={`screen pf ${embedded ? 'embedded' : ''}`}>
      <div className="scroll pf-scroll">
        {!embedded && <div className="pf-top"><RoundBtn n="back" label="Back" onClick={() => back()} /></div>}
        {embedded && <div className="pf-top"><b className="pf-ttl">Profile</b></div>}

        <div className="pf-card">
          <div className="pf-me">
            <span className="pf-av">{name[0].toUpperCase()}</span>
            <div><b>{name}</b><button onClick={() => go('editprofile')}>Edit profile <Icon n="chevR" s={16} /></button></div>
          </div>
          <div className="pf-strip">
            <span className="pf-badge"><Icon n={resident ? 'home' : 'verified'} s={18} /></span>
            <span className="pf-st">{resident ? `Resident · ${p.name}` : 'Stanza explorer'}</span>
            <span className="pf-chip">{resident ? RESIDENT.unit : `${S.visits.length} visit${S.visits.length === 1 ? '' : 's'}`}</span>
          </div>
        </div>

        <div className="pf-tiles">
          {resident ? <>
            <button onClick={() => go('rewards')}><span className="pf-ic"><Icon n="gift" s={20} /></span><span><b>Rewards</b><small className="g">{S.points.toLocaleString('en-IN')} points</small></span></button>
            <button onClick={() => { set({ rtab: 'requests' }); back(); }}><span className="pf-ic"><Icon n="ticket" s={20} /></span><span><b>Requests</b><small className="y">{S.tickets.filter(t => t.status < 3).length} open</small></span></button>
          </> : <>
            <button onClick={() => { set({ xtab: 'visits' }); back(); }}><span className="pf-ic"><Icon n="cal" s={20} /></span><span><b>Visits</b><small className="g">{S.visits.length || 'None'} scheduled</small></span></button>
            <button onClick={() => go('roommate', { id: 'pisa' })}><span className="pf-ic"><Icon n="people" s={20} /></span><span><b>Roommate fit</b><small className={prefsN ? 'g' : 'y'}>{prefsN ? `${prefsN}/6 answered` : 'Set up now'}</small></span></button>
          </>}
        </div>

        <Section title="Your preferences">
          <Row icon="people" label="Living preferences" value={prefsN ? `${prefsN} of 6` : 'Not set'} onClick={() => go('roommate', { id: resident ? RESIDENT.propertyId : 'pisa' })} />
          <Row icon="theme" label="Appearance" value={themeLabel} onClick={chooseTheme} />
          <Row icon="bellRing" label="Notifications" onClick={() => set(s => ({ notif: !s.notif }))} right={<Switch on={S.notif} />} />
        </Section>

        {resident && (
          <Section title="My stay">
            <Row icon="cube" label="My room in 3D" onClick={() => go('explorer', { id: p.id, type: RESIDENT.roomType })} />
            <Row icon="meal" label="Food menu" onClick={() => go('food', { id: p.id })} />
            <Row icon="logout" label="Move-out assistant" value={S.moveout ? 'In progress' : null} onClick={() => go('moveout')} />
          </Section>
        )}

        <Section title="Help & info">
          <Row icon="info" label="About Stanza Living" onClick={() => go('aboutus')} />
          <Row icon="headset" label="Contact us" onClick={() => go('contact')} />
          <Row icon="star" label="Rate your experience" value={S.rating ? `${S.rating}★` : null} onClick={rate} />
          {!resident && <Row icon="home" label="I'm a Stanza resident" value="Open app" onClick={() => { location.href = RESIDENT_APP_URL; }} />}
        </Section>

        <button className="pf-logout" onClick={logout}><Icon n="logout" s={20} /> Log out</button>
        <div className="pf-brand"><LogoMark w={20} h={24} /><span>stanza living · v2.1</span></div>
        <div style={{ height: embedded ? 120 : 40 }} />
      </div>
    </div>
  );
}

/* ------------------------------------------------------------ edit profile */
export function EditProfile() {
  const { S, set, back, sheet, toast } = useApp();
  const init = S.profile || {};
  const [f, setF] = useState({ name: init.name || (S.app === 'resident' ? RESIDENT.name : ''), email: init.email || '', dob: init.dob || '', gender: init.gender || '' });
  const changed = JSON.stringify(f) !== JSON.stringify({ name: init.name || (S.app === 'resident' ? RESIDENT.name : ''), email: init.email || '', dob: init.dob || '', gender: init.gender || '' });
  const up = (k, v) => setF(x => ({ ...x, [k]: v }));
  const pickDob = () => sheet(close => <div><h3 className="sh-t">Date of birth</h3><Calendar value={f.dob ? new Date(f.dob) : new Date(2000, 0, 1)} onChange={d => { up('dob', d.toISOString()); close(); }} /></div>);
  const pickGender = () => sheet(close => (
    <div className="sortsheet"><h3>Gender</h3>
      {['Female', 'Male', 'Non-binary', 'Prefer not to say'].map(g => <button key={g} className={`sortopt ${f.gender === g ? 'on' : ''}`} onClick={() => { up('gender', g); close(); }}><span>{g}</span><i className={`radio ${f.gender === g ? 'on' : ''}`} /></button>)}
    </div>
  ));
  return (
    <div className="screen bk ep">
      <div className="bk-top"><RoundBtn n="back" label="Back" onClick={() => back()} /><b>Your profile</b><span style={{ width: 44 }} /></div>
      <div className="scroll">
        <div className="ep-card">
          <div className="ep-av"><span>{(f.name || 'G')[0].toUpperCase()}</span><button aria-label="Change photo" onClick={() => toast('Photo upload coming soon')}><Icon n="edit" s={16} /></button></div>
          <label className="fl"><span>Name</span><input value={f.name} onChange={e => up('name', e.target.value)} placeholder="Your full name" /></label>
          <label className="fl"><span>Mobile</span><input value={`+91 ${S.phone || '7746845046'}`} readOnly /><button className="fl-act" onClick={() => toast('Verify with OTP to change your number')}>Change</button></label>
          <label className="fl"><span>Email</span><input type="email" value={f.email} onChange={e => up('email', e.target.value)} placeholder="name@example.com" /></label>
          <button className="fl" onClick={pickDob}><span>Date of birth</span><em className={f.dob ? '' : 'ph'}>{f.dob ? fmtDate(new Date(f.dob)) : 'Select date'}</em><Icon n="cal" s={20} /></button>
          <button className="fl" onClick={pickGender}><span>Gender</span><em className={f.gender ? '' : 'ph'}>{f.gender || 'Select'}</em><Icon n="chevD" s={20} /></button>
        </div>
        <div style={{ height: 130 }} />
      </div>
      <div className="bk-bar"><button className={`btn ${changed && f.name.trim() ? '' : 'dis'}`} style={{ width: '100%' }} onClick={() => { if (!changed || !f.name.trim()) return; set({ profile: f }); toast('Profile updated'); back(); }}>Update profile</button></div>
    </div>
  );
}
