import { useEffect, useMemo, useState } from 'react';
import { useApp, Icon, TopBar, Stars, LogoMark, Group } from '../lib/ui.jsx';
import { endSession, RESIDENT_APP_URL } from '../lib/session.js';
import { roomImg } from '../lib/data.js';
import { PrefsCard } from './Roommate.jsx';

export function LogoutDialog({ close }) {
  const { set, reset } = useApp();
  return (
    <div className="dialog"><h4>Log out</h4><p>Are you sure you want to log out?</p>
      <div className="r"><button className="btn outline" onClick={close}>No</button>
        <button className="btn" onClick={() => { endSession(); set({ phone: '', firstRun: true, asked: false }); reset('welcome'); }}>Yes</button></div>
    </div>
  );
}

export function ProfileFooter() {
  const { sheet } = useApp();
  return (
    <>
      <button className="logout" onClick={() => sheet(close => <LogoutDialog close={close} />, 'raw')}>Log out</button>
      <div className="plogo"><div className="logo-s"><LogoMark w={18} h={22} /><span>stanza<br />living</span></div></div>
      <div className="ver">16.0.9(1) Production</div>
    </>
  );
}

export function Profile() {
  const { S, set, go, toast } = useApp();
  return (
    <div className="screen profile bg-light"><TopBar title="Profile" />
      <div className="scroll"><div className="pbody">
        <div className="phead"><span className="pic"><Icon n="user" s={26} /></span><span><b>Your Profile</b><small>+91{S.phone || '7746845046'}</small></span></div>
        <PrefsCard />
        <Group rows={[
          { ic: 'cal', t: 'Visits', sub: S.visits.length ? `${S.visits.length} scheduled` : null, fn: () => go('visits') },
          { ic: 'chat', t: 'About Us', fn: () => go('aboutus') },
          { ic: 'phone', t: 'Contact Us', fn: () => go('contact') },
        ]} />
        <button className="resident-cta" onClick={() => { location.href = RESIDENT_APP_URL; }}>
          <span className="i"><Icon n="home" s={20} /></span>
          <span className="tt"><b>Already a Stanza resident?</b><small>Open the resident app for requests, rewards and move-out.</small></span>
          <Icon n="chevR" s={18} />
        </button>
        <div className="rate">Rate your experience<Stars value={S.rating} onChange={r => { set({ rating: r }); toast(`Thanks for rating us ${r}★`); }} /></div>
        <ProfileFooter />
      </div></div>
    </div>
  );
}

export function Visits() {
  const { S, reset } = useApp();
  return (
    <div className="screen"><TopBar title="Visits" />
      {S.visits.length
        ? <div className="scroll">{S.visits.map((v, i) => <div key={i} className="visit"><img src={roomImg(v.p.pal, 0)} alt="" /><div className="t"><b>{v.p.name}</b>{v.room && <>{v.room}<br /></>}{v.date} · {v.time}<br />{v.name}</div></div>)}</div>
        : <div className="empty"><div className="cal"><Icon n="cal" s={28} /></div><h3>No visits Scheduled!</h3><p>You have not scheduled any visits. Please click below to explore and schedule a visit!</p><button className="btn sm" onClick={() => reset('home')}>Explore Residences</button></div>}
    </div>
  );
}

function LocationDialog({ close }) {
  return (
    <div className="dialog" style={{ textAlign: 'left' }}>
      <button style={{ position: 'absolute', right: 14, top: 12 }} onClick={close} aria-label="Close"><Icon n="close" s={18} /></button>
      <h4 style={{ textAlign: 'center', fontWeight: 500, margin: '6px 0 10px' }}>Grant Location Access</h4>
      <p style={{ textAlign: 'center', fontSize: 9.5 }}>Enable location services to connect with an on-ground expert near you.</p>
      <button className="btn" style={{ background: 'var(--teal)', marginTop: 8 }} onClick={close}>Continue</button>
    </div>
  );
}
function useLocationPrompt(ms) {
  const { sheet } = useApp();
  useEffect(() => { const t = setTimeout(() => sheet(close => <LocationDialog close={close} />, 'raw'), ms); return () => clearTimeout(t); }, []);
}
const Fabs = () => { const { toast } = useApp(); return <><button className="fab wa" onClick={() => toast('Opening WhatsApp…')}><Icon n="wa" s={24} /></button><button className="fab ph" onClick={() => toast('Calling Stanza Living…')}><Icon n="phone" s={22} /></button></>; };

function IndiaMap() {
  const svg = useMemo(() => {
    const pts = [[120, 10], [150, 22], [170, 12], [190, 30], [178, 52], [205, 62], [235, 58], [262, 82], [292, 92], [280, 112], [240, 112], [222, 130], [232, 160], [210, 170], [196, 200], [176, 212], [168, 250], [158, 290], [148, 322], [136, 330], [124, 300], [112, 262], [96, 226], [70, 196], [56, 178], [20, 165], [10, 150], [40, 138], [50, 112], [80, 96], [84, 60], [104, 42]];
    const C = 7, R = 8, dx = 300 / C, dy = 340 / R;
    const rnd = (i, j) => { const v = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return v - Math.floor(v); };
    const P = (i, j) => [i * dx + (i % C && i < C ? (rnd(i, j) - 0.5) * dx * 0.7 : 0), j * dy + (j % R && j < R ? (rnd(j, i) - 0.5) * dy * 0.7 : 0)];
    let tris = '';
    for (let i = 0; i < C; i++) for (let j = 0; j < R; j++) {
      const a = P(i, j), b = P(i + 1, j), c = P(i + 1, j + 1), d = P(i, j + 1);
      const shade = k => { const r = rnd(i * 3 + k, j * 5 + k); return r > 0.5 ? `rgba(255,255,255,${(r - 0.5) * 0.35})` : `rgba(0,30,40,${(0.5 - r) * 0.5})`; };
      tris += `<polygon points="${a} ${b} ${c}" fill="${shade(1)}"/><polygon points="${a} ${c} ${d}" fill="${shade(2)}"/>`;
    }
    return `<defs><clipPath id="in"><polygon points="${pts.map(p => p.join(',')).join(' ')}"/></clipPath><linearGradient id="ig" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2aa08c"/><stop offset="1" stop-color="#17606a"/></linearGradient></defs><g clip-path="url(#in)"><rect width="300" height="340" fill="url(#ig)"/>${tris}</g>`;
  }, []);
  return <svg className="map" viewBox="0 0 300 340" dangerouslySetInnerHTML={{ __html: svg }} />;
}

export function AboutUs() {
  const [tab, setTab] = useState(0);
  const [pact, setPact] = useState(0);
  useLocationPrompt(3500);
  const cards = ['Product', 'Amenities', 'Community', 'Technology'];
  const txt = ["The cushioning of the bed's mattress to the colour of the walls in the hallway and the availability of charging points at an arm's length. Every detail of the product is designed around you.", "We know you can't even differentiate between Toor and Chana Dal; forget about learning how to cook. That's why we're taking the chores off your plate.", 'From movie nights to festivals, we build a community of people who feel like family so you never feel alone in a new city.', 'Book a visit, pay rent and raise requests with a tap – everything about your stay lives in the app.'];
  return (
    <div className="screen gradpage"><TopBar title="About Us" />
      <div className="scroll">
        <h2 className="t" style={{ marginTop: 46 }}>About <span>Us</span></h2>
        <div className="tabs3">{['The Why', 'The What', 'The How'].map((l, i) => <button key={l} className={tab === i ? 'on' : ''} onClick={() => setTab(i)}>{l}</button>)}</div>
        {tab === 0 && <>
          <div className="wcardw"><h3>We didn't find it for us,<span>so we created it for you</span></h3><div className="phimg"><img src={roomImg(3, 1)} alt="" /></div><p>That's essentially our story in one sentence. Crammed up hostels or cooped up PGs - not much of a choice, is it? That's why we created Stanza Living - a place designed by people who've been in your shoes.</p></div>
          <div className="wcardw" style={{ marginTop: 14 }}><h3>You needed a place like home,<span>so we moved back home</span></h3><div className="phimg" style={{ height: 200 }}><img src={roomImg(1, 2)} alt="" /></div><p>It was 2015. Two erstwhile IIM-A hostel roomies, Anindya and Sandeep, met again. Reminiscing about the 'good old hostel days', they realised a lot of that 'good' could've been better. So to give youngsters that 'better', in 2017, they set up a base in New Delhi, and the rest, as we say, is the present.</p></div>
          <div className="mid-h">You moved to a new city,<span>so we moved there too</span></div>
          <p className="mid-p">Today, we've come a long way - from the two residences in Delhi to an impressive 450+ residences in more than 24+ cities across the country, and we promise we'll soon be ready to welcome you in many more.</p>
          <div className="tl"><div className="on"><b>100 Beds</b>In DU North Campus<br /><br />July 2017</div><div><b>2,000 Beds</b>In Delhi NCR<br /><br />July 2018</div><div><b>70k+ Beds</b>Across 24 cities<br /><br />Present</div></div>
          <IndiaMap />
        </>}
        {tab === 1 && <>
          <p className="mid-p" style={{ marginTop: 36, fontSize: 15, lineHeight: 1.6, color: '#222' }}>A place that feels like 'home' as soon as you enter it. A place where we steal away your chores and replace them with care. A place where you'll have technology in your pocket and your tribe by your side. And that is no wishful thinking, but our unwavering PACT with you.</p>
          <div className="pact">{'PACT'.split('').map((l, i) => <div key={l} className={i === pact ? 'on' : ''} onClick={() => setPact(i)}>{l}</div>)}</div>
          <div className="wcardw" style={{ marginTop: 0, paddingTop: 26 }}><div className="big-icon"><Icon n={['cupboard', 'brush', 'people', 'phone'][pact]} s={24} /></div><div className="pcol">{cards[pact]}</div>
            <div className="mosaic">{[0, 1, 2].map(i => <img key={i} src={roomImg(pact + i, i)} alt="" />)}</div><p>{txt[pact]}</p></div>
        </>}
        {tab === 2 && <>
          <div className="wcardw"><h3>We designed the<br />backdrop of <span style={{ display: 'inline' }}>your life</span></h3><div className="phimg" style={{ height: 210 }}><img src={roomImg(1, 3)} alt="" /></div><p>The sofa in the lounge will make you see your bestie and you arguing about whose day was more hectic. The bed in your room will make you feel at home, the first time you open the door.</p></div>
          <div className="wcardw"><h3>We built the<span>people around you</span></h3><div className="phimg"><img src={roomImg(0, 2)} alt="" /></div><p>Your friends, your housekeeping team, your community manager – a tribe that actually looks out for you.</p></div>
        </>}
      </div>
      <Fabs />
    </div>
  );
}

export function Contact() {
  const [tab, setTab] = useState(0);
  useLocationPrompt(3000);
  const phone = <div className="inp phone"><span className="flag" /><span>+91</span><span style={{ color: '#cfd3d8' }}>|</span><span>Mobile Number</span></div>;
  return (
    <div className="screen gradpage"><TopBar title="Contact Us" />
      <div className="scroll">
        <h2 className="t" style={{ margin: '44px 0 6px' }}>Contact <span className="hl">Us</span></h2>
        <div className="contact-card"><b>STANZA LIVING CORPORATE OFFICE</b><div className="r"><Icon n="city" s={18} /><span>14th Floor, Good Earth Trade Tower, Sector 62, Gurugram, 122098</span></div><div className="r"><Icon n="phone" s={18} /><span>080 4762 2222</span></div></div>
        <div className="mapc"><div className="pop">Stanza Living Corporate Office</div>
          <svg width="100%" height="100%" viewBox="0 0 320 98" preserveAspectRatio="xMidYMid slice"><rect width="320" height="98" fill="#eceae4" /><path d="M0 70L120 40 320 55M120 40L150 0M140 98L210 20M0 20l90 10M220 98l40-98" stroke="#fff" strokeWidth="5" fill="none" /><path d="M0 70L120 40 320 55" stroke="#f4d98a" strokeWidth="2" fill="none" /><rect x="236" y="60" width="26" height="22" fill="#cfd8ba" /><circle cx="160" cy="52" r="10" fill="#43b192" /><text x="160" y="56" fontSize="11" textAnchor="middle" fill="#fff" fontWeight="700">S</text></svg>
        </div>
        <div className="c-tabs">{['New User', 'Existing User', 'Partnership'].map((l, i) => <button key={l} className={tab === i ? 'on' : ''} onClick={() => setTab(i)}>{l}</button>)}</div>
        {tab === 0 && <div className="cform"><div className="inp">First Name</div><div className="inp">Last Name</div>{phone}<div className="inp"><span>Select City</span><Icon n="chevD" s={18} /></div><button className="btn">CONNECT</button></div>}
        {tab === 1 && <div className="exist">Well, then you don't need to be here. Just head over to the support section of your Stanza Living Resident App and raise a ticket for your issue.<br /><br />After that's done, our team will reach out to you ASAP. Promise.</div>}
        {tab === 2 && <div className="cform"><div className="inp">First Name</div><div className="inp">Last Name</div>{phone}<div className="inp"><span>Query Category</span><Icon n="chevD" s={18} /></div><textarea className="inp" placeholder="Message" style={{ color: '#222' }} /><div className="agree" style={{ marginBottom: 14 }}><span className="bx on">✓</span><span>By clicking on the button I agree to the <u style={{ color: 'var(--teal)' }}>Terms &amp; Conditions</u></span></div><button className="btn">CONNECT</button></div>}
        <div className="footer"><div className="lg"><LogoMark w={26} h={30} /><span>stanza<br />living</span></div>
          <div className="cols">{['About Us', 'Privacy Policy', 'Investor Relations', 'Contact Us', 'Media', 'Partner With Us', 'Blogs', 'Cookie Policy', 'FAQs', 'Sitemap', 'Refer and Earn', 'Rate Us', 'House Rules', '', 'T&C'].map((x, i) => <span key={i}>{x}</span>)}</div>
          <div className="soc">{['f', 'in', '◎', '▶'].map(x => <span key={x} style={{ fontSize: 16 }}>{x}</span>)}</div>
          <small>Copyright © 2026 | All Rights Reserved by Dtwelve Spaces Pvt. Ltd. | Sitemap</small></div>
      </div>
      <Fabs />
    </div>
  );
}
