import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AppCtx } from './lib/ui.jsx';
import { INITIAL_TICKETS, INITIAL_HISTORY, INITIAL_REFERRALS } from './lib/data.js';
import { hasSession, getBooking } from './lib/session.js';
import VersionSwitch from './lib/VersionSwitch.jsx';
import { APP_VERSION } from './version.js';

const INITIAL_STATE = {
  phone: '', city: 'Gurgaon', locs: ['DLF Phase 4'], mode: 'PG', sort: 'pop',
  filt: { Locality: [], Budget: [], Gender: [], Occupancy: [], Amenities: [], Services: [], Collection: [] },
  visits: [], rating: 0, firstRun: true, asked: false, otpCode: '8571',
  resident: false,
  // resident features
  tickets: INITIAL_TICKETS, points: 1250, history: INITIAL_HISTORY, referrals: INITIAL_REFERRALS, redeemed: [],
  prefs: {}, prefsVisible: { sleep: true, clean: true, noise: true, guests: true, food: true, work: false }, intros: {},
  chat: [], moveout: null, compare: [],
  saved: [], xtab: 'explore', notif: true,
};

let keySeq = 1;
const loadPref = k => { try { return JSON.parse(localStorage.getItem('stanza.' + k) || 'null'); } catch { return null; } };
const savePref = (k, v) => { try { localStorage.setItem('stanza.' + k, JSON.stringify(v)); } catch { /* storage unavailable */ } };
/** 'system' follows the phone's setting; returns the theme to paint. */
function useTheme(pref) {
  const mq = typeof matchMedia !== 'undefined' ? matchMedia('(prefers-color-scheme: dark)') : null;
  const [sysDark, setSysDark] = useState(!!mq?.matches);
  useEffect(() => { if (!mq) return; const f = e => setSysDark(e.matches); mq.addEventListener('change', f); return () => mq.removeEventListener('change', f); }, []);
  return pref === 'system' ? (sysDark ? 'dark' : 'light') : pref;
}
/**
 * variant: 'explore' (main app: find & book a home) or 'resident' (opens once a room is taken).
 * Each variant gets its own screen registry, so the two apps stay separate.
 */
function initialStack(SCREENS, variant) {
  const q = new URLSearchParams(location.search);
  const scr = q.get('screen');
  const home = variant === 'resident' ? 'resident' : 'home';
  if (scr && SCREENS[scr]) {
    const params = Object.fromEntries(q.entries());
    return scr === home ? [{ key: keySeq++, name: scr, params }] : [{ key: keySeq++, name: home, params: {} }, { key: keySeq++, name: scr, params }];
  }
  if (variant === 'resident' && hasSession()) return [{ key: keySeq++, name: 'resident', params: {} }];
  return [{ key: keySeq++, name: 'welcome', params: {} }];
}

export default function App({ variant = 'explore', screens: SCREENS }) {
  const q = new URLSearchParams(location.search);
  const [S, setS] = useState(() => {
    const s = { ...INITIAL_STATE, app: variant, rtab: q.get('tab') || 'home', theme: loadPref('theme') || 'light', profile: loadPref('profile') };
    // A resident who just booked in the Explore app starts fresh (no demo tickets or referrals).
    if (variant === 'resident' && getBooking() && !q.get('screen')) {
      Object.assign(s, { tickets: [], points: 100, referrals: [], history: [{ t: 'Welcome bonus – new resident', pts: 100, d: 'Today' }] });
    }
    if (q.get('screen')) { s.firstRun = false; s.asked = true; s.phone = '7746845046'; }
    return s;
  });
  const [stack, setStack] = useState(() => initialStack(SCREENS, variant));
  const [leaving, setLeaving] = useState(null);
  const [overlay, setOverlay] = useState(null);
  const [toastMsg, setToastMsg] = useState('');
  const toastT = useRef();

  const set = useCallback(p => setS(s => ({ ...s, ...(typeof p === 'function' ? p(s) : p) })), []);
  const closeSheet = useCallback(() => setOverlay(null), []);
  const go = useCallback((name, params = {}) => { setOverlay(null); setStack(s => [...s, { key: keySeq++, name, params }]); }, []);
  const back = useCallback((n = 1) => {
    setOverlay(null);
    setStack(s => {
      const k = Math.min(typeof n === 'number' ? n : 1, s.length - 1);
      if (k < 1) return s;
      setLeaving(s[s.length - 1]);
      setTimeout(() => setLeaving(null), 240);
      return s.slice(0, -k);
    });
  }, []);
  const reset = useCallback((name, params = {}) => { setOverlay(null); setStack([{ key: keySeq++, name, params }]); }, []);
  /** content: JSX or (close) => JSX. cls: extra sheet class; 'raw' renders content without the sheet card. */
  const sheet = useCallback((content, cls = '') => setOverlay({ content, cls }), []);
  const toast = useCallback(msg => {
    setToastMsg(msg); clearTimeout(toastT.current);
    toastT.current = setTimeout(() => setToastMsg(''), 2000);
  }, []);

  const ctx = useMemo(() => ({ S, set, go, back, reset, sheet, closeSheet, toast }), [S, set, go, back, reset, sheet, closeSheet, toast]);
  const top = stack[stack.length - 1];
  const sb = SCREENS[top.name]?.sb || 'dark';
  const noanim = q.has('noanim');
  const theme = useTheme(S.theme);
  useEffect(() => { savePref('theme', S.theme); }, [S.theme]);
  useEffect(() => { if (S.profile) savePref('profile', S.profile); }, [S.profile]);
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    let m = document.querySelector('meta[name=theme-color]');
    if (!m) { m = document.createElement('meta'); m.name = 'theme-color'; document.head.appendChild(m); }
    m.content = theme === 'dark' ? '#0f1114' : '#f4f6f5';
  }, [theme]);

  useEffect(() => { document.title = `${variant === 'resident' ? 'Stanza Living · Resident' : 'Stanza Living'} · ${APP_VERSION}`; }, [variant]);

  const render = (e, active, extraCls = '') => {
    const C = SCREENS[e.name];
    return (
      <div key={e.key} className={`host ${extraCls}`} style={{ visibility: active || extraCls ? 'visible' : 'hidden' }}>
        <C {...e.params} params={e.params} active={active} />
      </div>
    );
  };

  return (
    <AppCtx.Provider value={ctx}>
      <div id="stage">
        <VersionSwitch />
        <div id="app" data-sb={sb} data-theme={theme} className={noanim ? 'noanim' : ''}>
          <div id="statusbar"><span className="time">6:04</span><span className="sb-right"><i className="sig" /><i className="bat">62</i></span></div>
          <div id="screens">
            {stack.map((e, i) => render(e, i === stack.length - 1))}
            {leaving && render(leaving, false, 'leaving')}
          </div>
          {overlay && (
            <div id="overlay" style={{ pointerEvents: 'none' }}>
              <div className="backdrop" onClick={closeSheet} />
              {overlay.cls === 'raw'
                ? (typeof overlay.content === 'function' ? overlay.content(closeSheet) : overlay.content)
                : (
                  <div className={`sheet ${overlay.cls}`}>
                    {!overlay.cls.includes('center') && !overlay.cls.includes('full') && <div className="grab" />}
                    {typeof overlay.content === 'function' ? overlay.content(closeSheet) : overlay.content}
                  </div>
                )}
            </div>
          )}
          <div className={`toast ${toastMsg ? 'on' : ''}`}>{toastMsg}</div>
        </div>
      </div>
    </AppCtx.Provider>
  );
}
