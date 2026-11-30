import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useApp, Icon, TopBar, rupee } from '../lib/ui.jsx';
import { FOOD, RESIDENT, PROPERTY, TICKET_STEPS, NOTICE_DAYS } from '../lib/data.js';

const SUGGESTED = ['When is my rent due?', "What's for dinner today?", 'Is my laundry ready?', "My AC isn't cooling", 'What are the guest rules?', 'Status of my requests'];
const MEAL_TIMES = { B: 'Breakfast · 7:30 – 9:30 AM', L: 'Lunch · 12:30 – 2:30 PM', D: 'Dinner · 8:00 – 10:00 PM' };

/**
 * Grounded, rule-based answer engine (prototype stand-in for an LLM).
 * Every answer is built only from the resident's own data or approved property
 * information, carries its source, and falls back to a human when unsure.
 */
export function answer(text, S) {
  const t = text.toLowerCase();
  const p = PROPERTY(RESIDENT.propertyId);
  const day = new Date().getDay();
  const menu = FOOD[(day + 6) % 7];
  const has = re => re.test(t);

  if (has(/\b(human|person|captain|staff|manager|talk to|call someone)\b/)) return { escalate: true };
  if (has(/\b(status|my requests?|my tickets?|complaint status)\b/)) {
    const open = S.tickets.filter(k => k.status < 3);
    return {
      text: open.length ? `You have ${open.length} open request${open.length > 1 ? 's' : ''}:` : 'You have no open requests right now. 🎉',
      card: open.length ? { type: 'tickets', items: open } : null,
      actions: [['View all requests', 'tab:requests']], source: 'Service desk · live',
    };
  }
  if (has(/\b(ac|a\.c|cooling|not cool|leak|leaking|broken|not working|repair|fix|fan|light|tap|geyser|issue|problem)\b/)) {
    const ac = has(/\b(ac|a\.c|cooling|cool)\b/);
    return {
      text: ac
        ? 'Sorry about that! A few quick checks that solve most AC issues:\n1. Remote set to ❄️ Cool mode, 24°C\n2. Doors and window fully closed\n3. Give it 10 minutes after switching on\n\nStill not cooling? I can raise a request for the HVAC team right away.'
        : "Let's get this fixed. I can raise a request with the right team and you'll be able to track it.",
      actions: [['Raise a request', `report:${text}`]], source: `Maintenance guide · ${p.name}`,
    };
  }
  if (has(/\b(rent|due|pay|payment|bill|invoice)\b/)) {
    return {
      text: `Your December rent of ${rupee(RESIDENT.rent)} is due on ${RESIDENT.dueDate} (in ${RESIDENT.daysToDue} days). Pay before the due date to earn +50 reward points.`,
      card: { type: 'rent' }, actions: [['Pay now', 'pay'], ['View invoice', 'toast:Invoice INV-2611-204 opened']], source: 'Billing · updated 2 min ago',
    };
  }
  if (has(/\b(food|meal|dinner|lunch|breakfast|menu|eat|hungry)\b/)) {
    const which = has(/breakfast/) ? ['B'] : has(/lunch/) ? ['L'] : has(/dinner|tonight/) ? ['D'] : ['B', 'L', 'D'];
    return { text: "Here's today's menu at " + p.name + ':', card: { type: 'meal', items: which.map(k => [MEAL_TIMES[k], menu[k]]) }, actions: [['Open weekly menu', 'go:food']], source: 'Kitchen menu · this week' };
  }
  if (has(/\b(laundry|clothes|wash|washing)\b/)) {
    return { text: `Yes! Your laundry (${RESIDENT.laundry.bag}) is ready for pickup at the laundry room since ${RESIDENT.laundry.since}. You have 2 of 4 washes left this month.`, source: 'Laundry tracker · updated 4:10 PM' };
  }
  if (has(/\b(guest|visitor|friend over|rules?|policy|quiet|smok|alcohol|curfew)\b/)) {
    return { text: 'House rules at ' + p.name + ':\n• Visitors allowed in common areas, 10 AM – 8 PM\n• Overnight guests need prior approval (₹500/night)\n• Quiet hours: 11 PM – 6 AM\n• No smoking or alcohol on the premises', actions: [['Read all policies', 'go:doc']], source: 'House rules v3 · approved Oct 2026' };
  }
  if (has(/\b(wifi|wi-fi|internet|network|password)\b/)) {
    return { text: 'Network: Stanza-Pisa-5G. The password is printed on the card inside your room door. If the internet is slow, I can raise an IT request.', actions: [['Report Wi-Fi issue', 'report:Wi-Fi is slow']], source: `IT support · ${p.name}` };
  }
  if (has(/\b(deposit|move out|moving out|move-out|notice|checkout|check out|vacate|leave)\b/)) {
    return { text: `You need to give ${NOTICE_DAYS} days' notice. Your refundable deposit is ${rupee(RESIDENT.deposit)}; settlement happens within 15 working days of inspection, with an itemised list of any deductions.`, actions: [['Start move-out', 'go:moveout']], source: 'Resident agreement · clause 9' };
  }
  if (has(/\b(points?|rewards?|refer|referral|voucher)\b/)) {
    return { text: `You have ${S.points.toLocaleString('en-IN')} points. 200 of them expire on 31 Dec 2026.`, actions: [['Open rewards', 'tab:rewards']], source: 'Rewards wallet · live' };
  }
  if (has(/\b(roommate|room mate|flatmate|sharing)\b/)) {
    return { text: 'You can set your living preferences and see shared habits with potential roommates – only what you choose to share is visible.', actions: [['Roommate preferences', 'go:roommate']], source: 'Roommate match' };
  }
  if (has(/^(hi|hello|hey|good (morning|evening|afternoon))\b/)) {
    return { text: `Hi ${RESIDENT.name}! I can help with rent, meals, laundry, requests, house rules and more. What do you need?` };
  }
  return { unsure: true };
}

/**
 * Chat screen. Opened from the home ask bar: the input starts where the ask bar was and
 * glides down to the bottom while the conversation fades in (FLIP animation).
 */
export function Chat({ q, voice, fromTop }) {
  const { S, set, go, back, toast, sheet } = useApp();
  const [input, setInput] = useState('');
  const [typing, setTyping] = useState(false);
  const [listening, setListening] = useState(false);
  const end = useRef(), bar = useRef(), started = useRef(false);
  const msgs = S.chat;
  const push = m => set(s => ({ chat: [...s.chat, m] }));

  useLayoutEffect(() => {
    const el = bar.current, app = document.getElementById('app');
    if (!el || fromTop == null || !app) return;
    // Measure from the resting position (StrictMode may run this effect twice).
    el.style.transition = 'none'; el.style.transform = '';
    // Rects are in screen pixels; the UI is zoomed, so convert back to CSS pixels for the transform.
    const zoom = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--ui-zoom')) || 1;
    const delta = (app.getBoundingClientRect().top + Number(fromTop) - el.getBoundingClientRect().top) / zoom;
    el.style.transform = `translateY(${delta}px)`;
    el.getBoundingClientRect();
    const raf = requestAnimationFrame(() => requestAnimationFrame(() => { el.style.transition = 'transform .55s cubic-bezier(.2,.8,.2,1)'; el.style.transform = ''; }));
    return () => cancelAnimationFrame(raf);
  }, []);
  useEffect(() => { end.current?.scrollIntoView({ behavior: 'smooth' }); }, [msgs.length, typing]);

  const escalate = () => {
    push({ from: 'sys', text: "Connecting you to your Property Captain. Your conversation so far has been shared so you don't have to repeat yourself." });
    setTimeout(() => push({ from: 'staff', name: 'Ravi · Property Captain', text: `Hi ${RESIDENT.name}, I've read your messages. I'll look into this and get back to you within 30 minutes.` }), 1800);
  };
  const ask = text => {
    if (!text?.trim()) return;
    push({ from: 'user', text }); setInput(''); setTyping(true);
    setTimeout(() => {
      setTyping(false);
      const a = answer(text, S);
      if (a.escalate) return escalate();
      if (a.unsure) return push({ from: 'bot', text: "I don't have verified information about that, so I'd rather not guess. Want me to connect you with your property team?", actions: [['Talk to a human', 'human']] });
      push({ from: 'bot', ...a });
    }, 1400);
  };
  const act = a => {
    const [k, v] = a.split(/:(.*)/s);
    if (k === 'human') return escalate();
    if (k === 'tab') { if (v === 'rewards') return go('rewards'); set({ rtab: v }); return back(); }
    if (k === 'report') return go('report', { prefill: v });
    if (k === 'go') return v === 'doc' ? go('doc', { title: 'Policies & House rules', loading: true }) : go(v, { id: RESIDENT.propertyId });
    if (k === 'toast') return toast(v);
    if (k === 'pay') return payRent({ S, set, sheet, toast });
  };
  const mic = () => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SR) {
      try {
        const r = new SR(); r.lang = 'en-IN'; r.interimResults = false;
        r.onresult = e => ask(e.results[0][0].transcript);
        r.onend = () => setListening(false); r.onerror = () => setListening(false);
        setListening(true); r.start(); return;
      } catch { /* fall through to the simulated voice note */ }
    }
    setListening(true);
    setTimeout(() => { setListening(false); ask("My AC isn't cooling"); }, 1600);
  };
  useEffect(() => {
    if (started.current) return;
    started.current = true;
    if (q) ask(q); else if (voice) mic();
  }, []);

  const more = () => sheet(close => (
    <div className="chat-menu">
      <button onClick={() => { close(); escalate(); }}><Icon n="headset" s={22} /> Talk to a person</button>
      <button onClick={() => { set({ chat: [] }); close(); }}><Icon n="rotate" s={22} /> Start a new chat</button>
      <button onClick={() => { close(); go('report'); }}><Icon n="camera" s={22} /> Report an issue instead</button>
    </div>
  ));

  return (
    <div className="screen chat2">
      <div className="c2-top">
        <button className="rbtn" onClick={() => back()} aria-label="Close"><Icon n="close" s={20} /></button>
        <span className="c2-title"><Icon n="sparkle" s={16} /> Stanza Assistant</span>
        <button className="rbtn" onClick={more} aria-label="More options"><Icon n="more" s={20} /></button>
      </div>
      <div className={`c2-body ${typing ? 'thinking-on' : ''}`}>
        {msgs.length === 0 && !typing && (
          <div className="c2-empty"><span className="spark-big"><Icon n="sparkle" s={30} /></span><b>Hi {RESIDENT.name}, what do you need?</b><p>I answer from {PROPERTY(RESIDENT.propertyId).name}'s verified info and can open the right service for you.</p></div>
        )}
        {msgs.map((m, i) => (
          <div key={i} className={`c2-msg ${m.from}`}>
            {m.from === 'bot' && <span className="c2-mark"><Icon n="sparkle" s={16} /></span>}
            {m.from === 'staff' && <small className="who">{m.name}</small>}
            {m.text && <div className="c2-text">{m.text}</div>}
            {m.card?.type === 'rent' && <div className="c2-card"><small>Due {RESIDENT.dueDate}</small><b>{rupee(RESIDENT.rent)}</b><span>December rent · {RESIDENT.unit}</span></div>}
            {m.card?.type === 'meal' && <div className="c2-card">{m.card.items.map(([h, items]) => <div key={h} className="mrow"><small>{h}</small><span>{items.join(', ')}</span></div>)}</div>}
            {m.card?.type === 'tickets' && <div className="c2-card">{m.card.items.map(k => <div key={k.id} className="mrow"><small>{k.id} · {TICKET_STEPS[k.status]}</small><span>{k.title}</span></div>)}</div>}
            {m.actions && <div className="c2-chips">{m.actions.map(([l, a]) => <button key={l} onClick={() => act(a)}>{l}</button>)}</div>}
            {m.source && <small className="c2-src"><Icon n="verified" s={14} /> {m.source}</small>}
          </div>
        ))}
        {typing && <div className="c2-thinking"><span className="dots-bg" /><span className="spark-pulse"><Icon n="sparkle" s={28} /></span><b>Thinking</b></div>}
        <div ref={end} />
      </div>
      {!typing && msgs.length < 2 && <div className="c2-sugg">{SUGGESTED.map(x => <button key={x} onClick={() => ask(x)}>{x}</button>)}</div>}
      <div className="c2-compose" ref={bar}>
        <textarea rows={1} value={listening ? 'Listening…' : input} onChange={e => setInput(e.target.value)} onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); ask(input); } }} placeholder="Ask about rent, meals, laundry…" />
        <div className="c2-row">
          <button className="c2-ic" onClick={() => go('report')} aria-label="Report with a photo"><Icon n="camera" s={20} /></button>
          <button className={`c2-ic ${listening ? 'rec' : ''}`} onClick={mic} aria-label="Speak"><Icon n="mic" s={20} /></button>
          <button className={`c2-send ${input.trim() || typing ? 'on' : ''}`} onClick={() => ask(input)} aria-label={typing ? 'Thinking' : 'Send'}><Icon n={typing ? 'stop' : 'send'} s={20} fill={typing ? 'currentColor' : undefined} /></button>
        </div>
      </div>
      <p className="c2-foot">Answers use your residence's verified info. Check important details.</p>
    </div>
  );
}

export function payRent({ S, set, sheet, toast }) {
  sheet(close => (
    <div className="paysheet">
      <h3>Pay rent</h3>
      <div className="prow"><span>December rent · {RESIDENT.unit}</span><b>{rupee(RESIDENT.rent)}</b></div>
      <div className="prow"><span>Due date</span><b>{RESIDENT.dueDate}</b></div>
      <div className="prow"><span>On-time reward</span><b className="g">+50 pts</b></div>
      <p className="small dim">Prototype: no real payment is made.</p>
      <button className="btn" onClick={() => {
        set(s => ({ points: s.points + 50, history: [{ t: 'Paid December rent on time', pts: 50, d: 'Today' }, ...s.history], rentPaid: true }));
        close(); toast('Payment successful · +50 points');
      }}>Pay {rupee(RESIDENT.rent)}</button>
    </div>
  ));
}
