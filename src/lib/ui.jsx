import { createContext, useContext } from 'react';
import * as L from 'lucide-react';
import { ICON } from './data.js';

export const AppCtx = createContext(null);
/** { S, set, go, back, reset, sheet, closeSheet, toast } */
export const useApp = () => useContext(AppCtx);

export const rupee = n => '₹' + Math.round(n).toLocaleString('en-IN');

const EXTRA = {
  cube: '<path d="M12 3l8 4.5v9L12 21l-8-4.5v-9z"/><path d="M12 12l8-4.5M12 12v9M12 12L4 7.5"/>',
  plan: '<rect x="3" y="3" width="18" height="18" rx="1.5"/><path d="M3 12h7M10 3v13M14 21v-6h7"/>',
  compare: '<rect x="3" y="5" width="7" height="14" rx="1.5"/><rect x="14" y="5" width="7" height="14" rx="1.5"/>',
  mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0013 0M12 17.5V21"/>',
  camera: '<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>',
  send: '<path d="M4 12l16-8-6 16-2.5-6.5z"/>',
  home: '<path d="M4 11l8-7 8 7v9h-5v-6H9v6H4z"/>',
  ticket: '<path d="M4 7h16v3a2 2 0 000 4v3H4v-3a2 2 0 000-4z"/><path d="M14 7v10" stroke-dasharray="2 2"/>',
  gift: '<rect x="4" y="9" width="16" height="11" rx="1.5"/><path d="M3 9h18v-3H3zM12 6v14M12 6c-2-4-6-3-5 0M12 6c2-4 6-3 5 0"/>',
  sparkle: '<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8zM19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z"/>',
  box: '<path d="M3 7l9-4 9 4v10l-9 4-9-4z"/><path d="M3 7l9 4 9-4M12 11v10"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  expand: '<path d="M14 4h6v6M10 20H4v-6M20 4l-7 7M4 20l7-7"/>',
  collapse: '<path d="M20 10h-6V4M4 14h6v6M14 10l7-7M10 14l-7 7"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  moon: '<path d="M20 14.5A8 8 0 119.5 4a6.5 6.5 0 0010.5 10.5z"/>',
  sofa: '<path d="M4 11V8a2 2 0 012-2h12a2 2 0 012 2v3M3 11h18v6H3zM5 17v2M19 17v2"/>',
  ruler: '<path d="M3 17L17 3l4 4L7 21z"/><path d="M7 13l2 2M10 10l2 2M13 7l2 2"/>',
  people: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c0-3.6 2.9-6 6.5-6s6.5 2.4 6.5 6"/><circle cx="17" cy="9" r="2.5"/><path d="M16 14c3 0 5.5 2 5.5 5"/>',
  logout: '<path d="M15 4h4v16h-4M10 8l-4 4 4 4M6 12h11"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/>',
  pin: '<path d="M12 21s7-6.2 7-11.5A7 7 0 005 9.5C5 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  key: '<circle cx="8" cy="14" r="4"/><path d="M11 11l9-9M16 6l3 3M14 8l2 2"/>',
  eye: '<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  eyeOff: '<path d="M3 3l18 18M10.6 5.1A10 10 0 0112 5c6.4 0 10 7 10 7a17 17 0 01-3.2 4M6.6 6.6C3.9 8.4 2 12 2 12s3.6 7 10 7a9.8 9.8 0 005.4-1.6"/>',
  rotate: '<path d="M20 12a8 8 0 11-2.3-5.6M20 4v4h-4"/>',
};

/* v2: one consistent icon family (Lucide). Names used across the app map to Lucide icons. */
const LUCIDE = {
  back: L.ArrowLeft, share: L.Share, search: L.Search, chevR: L.ChevronRight, chevD: L.ChevronDown, filter: L.SlidersHorizontal,
  sort: L.ArrowUpDown, cal: L.CalendarDays, wifi: L.Wifi, shield: L.ShieldCheck, tv: L.Tv, washer: L.WashingMachine,
  fridge: L.Refrigerator, brush: L.Sparkle, ac: L.AirVent, bath: L.Bath, cupboard: L.Archive, balcony: L.Fence,
  meal: L.Utensils, laundry: L.Shirt, water: L.Droplets, bolt: L.Zap, star: L.Star, phone: L.Phone,
  chat: L.MessageCircle, dir: L.Navigation, user: L.User, close: L.X, up: L.ArrowUp, city: L.Building2,
  wa: L.MessageCircleMore, cube: L.Rotate3d, plan: L.LayoutPanelLeft, compare: L.Columns2, mic: L.Mic, camera: L.Camera,
  send: L.ArrowUp, home: L.House, ticket: L.Ticket, gift: L.Gift, sparkle: L.Sparkles, box: L.Package, check: L.Check,
  plus: L.Plus, sun: L.Sun, moon: L.Moon, sofa: L.Sofa, ruler: L.Ruler, people: L.Users, logout: L.LogOut, info: L.Info,
  pin: L.MapPin, clock: L.Clock, key: L.Key, eye: L.Eye, eyeOff: L.EyeOff, rotate: L.RotateCcw, expand: L.Maximize2,
  collapse: L.Minimize2, heart: L.Heart, bell: L.Bell, bed: L.BedDouble, map: L.Map, door: L.DoorOpen, stop: L.Square,
  more: L.Ellipsis, saved: L.Heart, award: L.Award, lock: L.Lock, grid: L.Grid2x2, flag: L.Flag, card: L.CreditCard,
  edit: L.Pencil, wallet: L.Wallet, trophy: L.Trophy, leaf: L.Leaf, wind: L.Wind, bug: L.Bug, chair: L.Armchair,
  calCheck: L.CalendarCheck, headset: L.Headset, verified: L.BadgeCheck, images: L.Images, arrowR: L.ArrowRight,
  minus: L.Minus, food: L.Utensils, pot: L.CookingPot,
  sunrise: L.Sunrise, coffee: L.Coffee, soup: L.Soup, egg: L.Egg, leaf2: L.Salad, beds: L.BedSingle, mapPin: L.MapPinned, external: L.SquareArrowOutUpRight, theme: L.SunMoon, bellRing: L.BellRing, help: L.CircleHelp, chevL: L.ChevronLeft, sliders: L.Settings2, layers: L.Layers, crown: L.Crown, compass: L.Compass, shieldOk: L.ShieldCheck,
};

export function Icon({ n, s = 22, className = '', style, fill }) {
  const C = LUCIDE[n];
  if (C) return <C className={`ic ${className}`} style={style} size={s} strokeWidth={1.75} absoluteStrokeWidth={false} fill={fill || 'none'} aria-hidden="true" />;
  const body = EXTRA[n] || ICON[n] || ICON.city;
  return <svg className={`ic ${className}`} style={style} width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" dangerouslySetInnerHTML={{ __html: body }} />;
}

export function TopBar({ title, right, onBack, transparent }) {
  const { back } = useApp();
  return (
    <div className="topbar" style={transparent ? { background: 'transparent', boxShadow: 'none' } : undefined}>
      <button aria-label="Back" onClick={onBack || back}><Icon n="back" s={22} /></button>
      <h1>{title}</h1>{right}
    </div>
  );
}

export const LogoMark = ({ w = 30, h = 36 }) => (
  <svg width={w} height={h} viewBox="0 0 30 36" fill="none" className="mark">
    <path d="M20 2l8 5-14 9 14 9-8 9-18-11v-4L16 7z" fill="#3fc0a0" />
    <path d="M10 34l-8-5 14-9-14-9 8-9 18 11v4L14 29z" fill="#2c9a85" opacity=".85" />
  </svg>
);

export function Amenity({ a, icon }) {
  return <span className="am"><span className="i"><Icon n={icon} s={14} /></span>{a}</span>;
}

export function Stars({ value, onChange, size = 22 }) {
  return (
    <div className="stars">
      {[1, 2, 3, 4, 5].map(i => (
        <button key={i} className={i <= value ? 'on' : ''} onClick={() => onChange?.(i)} aria-label={`${i} star`}><Icon n="star" s={size} /></button>
      ))}
    </div>
  );
}

/** iOS-style grouped list: one card, rows separated by hairlines (less visual noise than one card per row). */
export function Group({ title, rows }) {
  return (
    <div className="lgroup">
      {title && <h5>{title}</h5>}
      <div className="lcard">
        {rows.filter(Boolean).map(r => (
          <button key={r.t} className="lrow" onClick={r.fn}>
            <span className="li"><Icon n={r.ic} s={18} /></span>
            <span className="lt">{r.t}{r.sub && <small>{r.sub}</small>}</span>
            {r.right && <span className="lr">{r.right}</span>}
            <Icon n="chevR" s={16} className="lc" />
          </button>
        ))}
      </div>
    </div>
  );
}

/** Floating glass pill tab bar (active tab expands to show its label). Optional floating action button. */
export function FloatingNav({ items, active, onChange, fab, compact }) {
  return (
    <div className={`fnav-wrap ${compact ? 'compact' : ''}`}>
      <nav className="fnav">
        {items.map(([k, l, ic]) => (
          <button key={k} className={k === active ? 'on' : ''} onClick={() => onChange(k)} aria-label={l} aria-current={k === active ? 'page' : undefined}>
            <Icon n={ic} s={24} fill={k === active && ic === 'home' ? 'currentColor' : undefined} />{k === active && <span>{l}</span>}
          </button>
        ))}
      </nav>
      {fab && <button className="fab2" onClick={fab.onClick} aria-label={fab.label}><Icon n={fab.icon || 'plus'} s={28} /></button>}
    </div>
  );
}

/** 44px round icon button (used over photos and in headers). */
export const RoundBtn = ({ n, onClick, label, className = '', active }) => (
  <button className={`rbtn ${active ? 'on' : ''} ${className}`} onClick={onClick} aria-label={label}><Icon n={n} s={20} fill={active && n === 'heart' ? 'currentColor' : undefined} /></button>
);

/** Laurel wreath half (Lucide has none). Use two, the second mirrored. */
export function Laurel({ s = 22, flip, className = '' }) {
  return (
    <svg className={`ic laurel ${className}`} width={s * 0.62} height={s} viewBox="0 0 14 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" style={flip ? { transform: 'scaleX(-1)' } : undefined} aria-hidden="true">
      <path d="M10.5 22C5.5 19.5 3 15 3.5 8.5M5.5 4C5 5.5 4.3 7 3.5 8.5" />
      <path d="M4.2 13.5C2.4 13.3 1.2 12.2 1 10.6c1.7 0 3 .9 3.4 2.4ZM3.6 9.6C2 9 1.2 7.7 1.3 6.2c1.6.4 2.6 1.6 2.6 3.1ZM5 6C3.9 4.9 3.7 3.4 4.4 2c1.2.9 1.6 2.4 1 3.7ZM6 17.7c-1.6.6-3.2.2-4.1-1 1.5-.7 3.1-.5 4.1.6ZM8.6 20.9c-1.4 1-3.1 1-4.2.1 1.3-1.1 3-1.2 4.2-.4Z" fill="currentColor" stroke="none" />
    </svg>
  );
}
