import { useState } from 'react';
import { useApp, Icon } from '../lib/ui.jsx';
import { EARN_WAYS, REWARD_CATALOG } from '../lib/data.js';

export function RewardsTab() {
  const { S, set, sheet, toast } = useApp();
  const [tab, setTab] = useState('earn');
  const refer = () => sheet(close => (
    <div className="paysheet">
      <h3>Refer a friend</h3>
      <p className="small dim">Share your code. You get 500 points when your friend moves in; they get ₹1,000 off their first month.</p>
      <div className="refcode">JATIN-PISA-26</div>
      <button className="btn" onClick={() => { set(s => ({ referrals: [...s.referrals, { name: 'New invite', status: 'Invited', credited: false }] })); close(); toast('Invite link copied'); }}>Copy invite link</button>
    </div>
  ));
  const redeem = r => sheet(close => (
    <div className="paysheet">
      <h3>{r.title}</h3>
      <div className="prow"><span>Cost</span><b>{r.pts.toLocaleString('en-IN')} pts</b></div>
      <div className="prow"><span>Your balance after</span><b>{(S.points - r.pts).toLocaleString('en-IN')} pts</b></div>
      <p className="small dim"><b>Terms:</b> {r.terms}</p>
      <button className="btn" onClick={() => {
        set(s => ({ points: s.points - r.pts, redeemed: [...s.redeemed, r.id], history: [{ t: `Redeemed ${r.title}`, pts: -r.pts, d: 'Today' }, ...s.history] }));
        close(); toast('Redeemed! Check your email for details');
      }}>Redeem</button>
    </div>
  ));
  return (
    <div className="rw">
      <div className="wallet">
        <small>Your points</small>
        <b>{S.points.toLocaleString('en-IN')}</b>
        <span>≈ ₹{Math.round(S.points / 10).toLocaleString('en-IN')} in rewards · 10 pts = ₹1</span>
        <div className="exp"><Icon n="clock" s={12} /> 200 points expire on 31 Dec 2026</div>
      </div>
      <div className="c-tabs" style={{ margin: '6px 16px 0' }}>
        {[['earn', 'Earn'], ['redeem', 'Redeem'], ['history', 'History']].map(([k, l]) => <button key={k} className={tab === k ? 'on' : ''} onClick={() => setTab(k)}>{l}</button>)}
      </div>
      {tab === 'earn' && <>
        <div className="earn">{EARN_WAYS.map(e => (
          <button key={e.id} className="erow" onClick={() => (e.id === 'refer' ? refer() : toast(e.sub))}>
            <span className="ti"><Icon n={e.icon} s={18} /></span><span className="tt"><b>{e.title}</b><small>{e.sub}</small></span><span className="pts">+{e.pts}</span>
          </button>
        ))}</div>
        <h4 className="exh">Your referrals</h4>
        <div className="refs">{S.referrals.map((r, i) => (
          <div key={i} className="ref"><span className="rm-av sm">{r.name[0]}</span><span className="tt"><b>{r.name}</b><small>{r.status}</small></span><span className={`spill ${r.credited ? 's3' : 's1'}`}>{r.credited ? '+500 credited' : 'Pending'}</span></div>
        ))}</div>
      </>}
      {tab === 'redeem' && <div className="catalog">{REWARD_CATALOG.map(r => {
        const can = S.points >= r.pts;
        return (
          <div key={r.id} className="rcard"><span className="ti"><Icon n={r.icon} s={20} /></span><b>{r.title}</b><small>{r.terms}</small>
            <button className={`btn sm ${can ? '' : 'dis'}`} onClick={() => can && redeem(r)}>{r.pts.toLocaleString('en-IN')} pts</button>
            {!can && <em>Need {(r.pts - S.points).toLocaleString('en-IN')} more</em>}
          </div>
        );
      })}</div>}
      {tab === 'history' && <div className="hist">{S.history.map((h, i) => (
        <div key={i} className="hrow"><span><b>{h.t}</b><small>{h.d}</small></span><span className={h.pts > 0 ? 'plus' : 'minus'}>{h.pts > 0 ? '+' : ''}{h.pts}</span></div>
      ))}</div>}
      <p className="rules">Points are credited after verification (usually within 48 hours) and expire 12 months after they're earned. Feedback rewards require a genuine, complete response – one per month.</p>
    </div>
  );
}
