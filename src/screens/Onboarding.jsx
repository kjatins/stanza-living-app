import { useEffect, useRef, useState } from 'react';
import { useApp, Icon, LogoMark, TopBar } from '../lib/ui.jsx';
import { CITIES, LOCALITIES, HERO_PHOTOS, homesIn } from '../lib/data.js';
import { ILLUS_ONB, CityIcon } from '../lib/Illus.jsx';
import { startSession, RESIDENT_APP_URL, EXPLORE_APP_URL } from '../lib/session.js';

const LETTERS = { 2: 'ABC', 3: 'DEF', 4: 'GHI', 5: 'JKL', 6: 'MNO', 7: 'PQRS', 8: 'TUV', 9: 'WXYZ' };
const Arrow = () => <svg className="ic" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round"><path d="M5 12h14M13 6l6 6-6 6" /></svg>;

export function Keypad({ onKey, onDone }) {
  const cb = useRef(onKey); cb.current = onKey;
  useEffect(() => {
    const kd = e => {
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
      if (/^\d$/.test(e.key)) cb.current(e.key); else if (e.key === 'Backspace') cb.current('del'); else if (e.key === 'Enter') cb.current('enter');
    };
    document.addEventListener('keydown', kd);
    return () => document.removeEventListener('keydown', kd);
  }, []);
  return (
    <>
      {onDone && <button className="done-pill" style={{ bottom: 'calc(var(--kp) + 10px)' }} onClick={onDone}>Done</button>}
      <div className="keypad"><div className="grid">
        {[1, 2, 3, 4, 5, 6, 7, 8, 9].map(i => <button key={i} onClick={() => onKey(String(i))}>{i}<small>{LETTERS[i] || ''}</small></button>)}
        <button className="z" onClick={() => onKey('0')}>0</button>
        <button className="del" onClick={() => onKey('del')} aria-label="Delete">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round"><path d="M9 6h10a2 2 0 012 2v8a2 2 0 01-2 2H9l-6-6z" /><path d="M12 9.5l5 5M17 9.5l-5 5" /></svg>
        </button>
      </div></div>
    </>
  );
}

export function Welcome() {
  const { S, set, go, reset } = useApp();
  const residentApp = S.app === 'resident';
  // Explore app: choose a path. Resident app: straight to phone login.
  const [step, setStep] = useState(residentApp ? 'phone' : 'choose');
  const [otp, setOtp] = useState('');
  const [err, setErr] = useState('');
  const [timer, setTimer] = useState(59);
  const [kpHidden, setKpHidden] = useState(false);
  const [bg, setBg] = useState(0);
  const [banner, setBanner] = useState(false);

  useEffect(() => { const t = setInterval(() => setBg(b => (b + 1) % HERO_PHOTOS.length), 3800); return () => clearInterval(t); }, []);
  useEffect(() => {
    if (step !== 'otp') return;
    const t = setInterval(() => setTimer(x => Math.max(0, x - 1)), 1000);
    return () => clearInterval(t);
  }, [step]);
  const showBanner = () => { setTimeout(() => setBanner(true), 1400); setTimeout(() => setBanner(false), 5600); };

  const startOtp = () => { setStep('otp'); setOtp(''); setErr(''); setTimer(59); setKpHidden(false); showBanner(); };
  const submit = (code = otp) => {
    if (code.length < 4) return;
    if (timer <= 0) return setErr('Otp has expired');
    if (code !== S.otpCode) return setErr('Invalid OTP. Try ' + S.otpCode);
    startSession(S.phone);
    reset('resident');
  };
  const explore = () => (residentApp ? (location.href = EXPLORE_APP_URL) : go('city'));
  const toResidentApp = () => { location.href = RESIDENT_APP_URL; };

  const phoneKey = k => {
    if (k === 'enter') { if (S.phone.length === 10) startOtp(); return; }
    set(s => ({ phone: k === 'del' ? s.phone.slice(0, -1) : s.phone.length < 10 ? s.phone + k : s.phone }));
  };
  const otpKey = k => {
    if (k === 'enter') return submit();
    setErr('');
    setOtp(o => (k === 'del' ? o.slice(0, -1) : o.length < 4 ? o + k : o));
  };

  const fmtPhone = ph => (ph.length > 5 ? `${ph.slice(0, 5)} ${ph.slice(5)}` : ph);
  const Home = ILLUS_ONB.home, Explore = ILLUS_ONB.explore;

  return (
    <div className="screen onb fade">
      <div className="onb-hero">
        {HERO_PHOTOS.map((src, i) => <img key={src} src={src} alt="" className={i === bg ? 'on' : ''} />)}
        <div className="onb-shade" />
      </div>
      <div className="onb-logo"><LogoMark w={28} h={34} /><div>stanza<br />living</div></div>
      {step === 'choose' && <div className="onb-dots">{HERO_PHOTOS.map((_, i) => <i key={i} className={i === bg ? 'on' : ''} />)}</div>}
      {banner && step === 'otp' && (
        <div className="banner"><div className="ico"><Icon n="chat" /></div><div><b>STANZA-S</b>&lt;#&gt; {S.otpCode} is your OTP to sign in to the Stanza Living app.<span className="now">now</span></div></div>
      )}

      {step === 'choose' && (
        <div className="onb-sheet">
          <h1>Find your home<br /><span>away from home.</span></h1>
          <p className="onb-sub">Verified co-living homes, explored in 3D before you visit.</p>
          <button className="onb-opt" onClick={explore}>
            <span className="onb-art"><Explore /></span>
            <span className="t"><b>Explore residences</b><small>Browse homes, tour rooms in 3D and book a visit</small></span>
            <Icon n="chevR" s={20} />
          </button>
          <button className="onb-opt" onClick={toResidentApp}>
            <span className="onb-art"><Home /></span>
            <span className="t"><b>I'm a resident</b><small>Rent, meals, requests and more for your stay</small></span>
            <Icon n="chevR" s={20} />
          </button>
          <p className="onb-legal">By continuing you agree to our <u>Terms</u> and <u>Privacy Policy</u>.</p>
        </div>
      )}

      {step === 'phone' && (
        <>
          <div className="onb-sheet login2" style={{ bottom: 'var(--kp)' }}>
            <div className="l2-row">
              {residentApp ? <span className="rl-tag">Resident login</span> : <button className="rbtn flat" onClick={() => setStep('choose')} aria-label="Back"><Icon n="back" s={20} /></button>}
              <button className="tlink" onClick={explore}>{residentApp ? 'Explore residences' : 'Skip'}</button>
            </div>
            <h2>Enter your phone number</h2>
            <p className="onb-sub">We'll text you a 4-digit code to sign in.</p>
            <div className={`phonefield ${S.phone ? 'has' : ''}`}>
              <span className="cc"><i className="flag" />+91</span>
              <span className="num">{S.phone ? fmtPhone(S.phone) : <span className="ph">98765 43210</span>}<span className="caret" /></span>
              {S.phone && <button className="clr" onClick={() => set({ phone: '' })} aria-label="Clear"><Icon n="close" s={16} /></button>}
            </div>
            <button className={`btn ${S.phone.length === 10 ? '' : 'dis'}`} onClick={() => S.phone.length === 10 && startOtp()}>Get OTP</button>
          </div>
          <Keypad onKey={phoneKey} />
        </>
      )}

      {step === 'otp' && (
        <>
          <div className="onb-sheet login2" style={{ bottom: kpHidden ? 0 : 'var(--kp)' }}>
            <div className="l2-row"><button className="rbtn flat" onClick={() => { setStep('phone'); setErr(''); }} aria-label="Back"><Icon n="back" s={20} /></button></div>
            <h2>Enter the 4-digit code</h2>
            <p className="onb-sub">Sent to +91 {fmtPhone(S.phone)} · <button className="tlink inl" onClick={() => { setStep('phone'); setErr(''); }}>Edit</button></p>
            <div className={`otp2 ${err ? 'bad' : ''}`}>{[0, 1, 2, 3].map(i => <div key={i} className={`${otp[i] ? 'f' : ''} ${i === otp.length ? 'cur' : ''}`}>{otp[i] || ''}</div>)}</div>
            {err && <div className="err2"><Icon n="info" s={14} /> {err}</div>}
            <p className="resend">
              {timer <= 0
                ? <>Didn't get it? <button className="tlink inl" onClick={() => { setTimer(59); setOtp(''); setErr(''); showBanner(); }}>Resend code</button></>
                : <>Resend code in <b>0:{String(timer).padStart(2, '0')}</b></>}
            </p>
            <button className={`btn ${otp.length === 4 ? '' : 'dis'}`} onClick={() => submit()}>Verify &amp; continue</button>
          </div>
          {!kpHidden && <Keypad onKey={otpKey} onDone={() => setKpHidden(true)} />}
        </>
      )}
    </div>
  );
}
Welcome.sb = 'light';

export function City() {
  const { S, set, go, back, sheet } = useApp();
  const [q, setQ] = useState('');
  const list = CITIES.map(c => c[0]).filter(c => c.toLowerCase().includes(q.trim().toLowerCase()));
  const toLocality = () => go('locality');
  const pick = c => {
    set({ city: c, locs: [] });
    if (!S.asked) {
      set({ asked: true });
      sheet(close => (
        <div className="locask">
          <span className="hero-art"><ILLUS_ONB.explore /></span>
          <h3>See homes near you</h3>
          <p>Allow location access to find Stanza homes closest to you. You can also pick a locality yourself.</p>
          <button className="btn" onClick={toLocality}>Allow location access</button>
          <button className="tlink" onClick={toLocality}>Not now, I'll choose</button>
        </div>
      ));
    } else toLocality();
  };
  return (
    <div className="screen pick">
      <div className="pick-top">
        {!S.firstRun && <button className="rbtn" onClick={() => back()} aria-label="Back"><Icon n="back" s={20} /></button>}
        <div><small>Step 1 of 2</small><h1>Choose your city</h1></div>
      </div>
      <label className="pick-search"><Icon n="search" s={20} /><input value={q} onChange={e => setQ(e.target.value)} placeholder="Search city" /></label>
      <div className="scroll pick-body">
        <button className="nearme" onClick={() => pick('Gurgaon')}><span className="ti"><Icon n="dir" s={20} /></span><span><b>Use my current location</b><small>Gurgaon, Haryana</small></span><Icon n="chevR" s={18} /></button>
        <h4 className="pick-h">{q ? `${list.length} cities` : 'All cities'}</h4>
        <div className="cities">
          {list.map(c => (
            <button key={c} className={`citycard ${S.city === c ? 'on' : ''}`} onClick={() => pick(c)} aria-pressed={S.city === c}>
              {S.city === c && <span className="cc-check"><Icon n="check" s={14} /></span>}
              <span className="sky"><CityIcon name={c} /></span>
              <b>{c}</b><small>{homesIn(c)} homes</small>
            </button>
          ))}
        </div>
        {!list.length && <p className="pick-none">No city matches "{q}". We're in 15 cities and growing.</p>}
        <div style={{ height: 30 }} />
      </div>
    </div>
  );
}

export function Locality() {
  const { S, set, reset, back } = useApp();
  const all = LOCALITIES[S.city] || LOCALITIES._default;
  const [q, setQ] = useState('');
  const list = all.filter(l => l.toLowerCase().includes(q.trim().toLowerCase()));
  const toggle = l => set(s => ({ locs: s.locs.includes(l) ? s.locs.filter(x => x !== l) : [...s.locs, l] }));
  const n = S.locs.length;
  const go = () => { set(s => ({ firstRun: false, filt: { ...s.filt, Locality: [] } })); reset('home'); };
  return (
    <div className="screen pick">
      <div className="pick-top">
        <button className="rbtn" onClick={() => back()} aria-label="Back"><Icon n="back" s={20} /></button>
        <div><small>Step 2 of 2 · {S.city}</small><h1>Where do you want to live?</h1></div>
      </div>
      <label className="pick-search"><Icon n="search" s={20} /><input value={q} onChange={e => setQ(e.target.value)} placeholder={`Search localities in ${S.city}`} /></label>
      <div className="scroll pick-body">
        <h4 className="pick-h">{q ? `${list.length} localities` : 'Popular localities'} <small>Pick one or more</small></h4>
        <div className="locs">
          {list.map(l => {
            const on = S.locs.includes(l), k = homesIn(S.city, l);
            return (
              <button key={l} className={`locrow ${on ? 'on' : ''}`} onClick={() => toggle(l)} aria-pressed={on}>
                <span className="ti"><Icon n="pin" s={18} /></span>
                <span className="t"><b>{l}</b><small>{k ? `${k} home${k > 1 ? 's' : ''}` : 'Homes nearby'}</small></span>
                <i className={`cbox ${on ? 'on' : ''}`}>{on && <Icon n="check" s={16} />}</i>
              </button>
            );
          })}
        </div>
        {!list.length && <p className="pick-none">No locality matches "{q}".</p>}
        <div style={{ height: 110 }} />
      </div>
      <div className="bk-bar">
        <button className="tlink" onClick={() => { set({ locs: [] }); go(); }}>{n ? 'Clear & see all' : 'Skip'}</button>
        <button className="btn" onClick={go}>{n ? `Show homes in ${n} area${n > 1 ? 's' : ''}` : 'Show all homes'}</button>
      </div>
    </div>
  );
}
