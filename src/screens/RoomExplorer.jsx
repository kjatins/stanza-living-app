import { lazy, Suspense, useEffect, useMemo, useState } from 'react';
import { useApp, Icon, rupee, RoundBtn } from '../lib/ui.jsx';
import { PROPERTIES, PROPERTY, roomsFor, roomImg, sqft, ftIn } from '../lib/data.js';

const Room3D = lazy(() => import('./Room3D.jsx'));
// Mirrors Room3D's PERSON (kept here so the info card works before the 3D chunk loads).
const PERSON_INFO = { id: 'person', kind: 'person', name: 'Average person', dims: "1.70 m (5' 7\") tall · for scale", note: 'Shown so you can judge the size of the room. Most residents are between 1.55 m and 1.85 m.' };
const VIEWS = [['overview', 'Overview'], ['entrance', 'Entrance'], ['window', 'From window'], ['top', 'Top-down']];

/* ------------------------------------------------------------- 2D floor plan */
const SHORT = { bed: 'Bed', side: 'Side', desk: 'Desk', chair: 'Chair', wardrobe: 'Wardrobe' };
export function FloorPlan({ T, selected, onSelect }) {
  const pad = 34, S = Math.min(300 / T.W, 250 / T.D);
  const w = T.W * S, d = T.D * S;
  const X = x => pad + (x + T.W / 2) * S, Y = z => pad + (z + T.D / 2) * S;
  const ft = m => ftIn(m);
  const bathOnLeft = T.bath.side === 'left';
  return (
    <svg className="plan" viewBox={`0 0 ${w + pad * 2} ${d + pad * 2 + 16}`} onClick={() => onSelect(null)}>
      <defs><pattern id="walk" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="8" stroke="#cfe9df" strokeWidth="3" /></pattern></defs>
      <rect x={pad} y={pad} width={w} height={d} fill="url(#walk)" />
      <rect x={pad} y={pad} width={w} height={d} fill="none" stroke="#2c3342" strokeWidth="5" />
      {/* window */}
      <line x1={X(T.window.x - T.window.w / 2)} x2={X(T.window.x + T.window.w / 2)} y1={pad} y2={pad} stroke="#fff" strokeWidth="5" />
      <line x1={X(T.window.x - T.window.w / 2)} x2={X(T.window.x + T.window.w / 2)} y1={pad - 2} y2={pad - 2} stroke="#5aa9d6" strokeWidth="1.5" />
      <line x1={X(T.window.x - T.window.w / 2)} x2={X(T.window.x + T.window.w / 2)} y1={pad + 2} y2={pad + 2} stroke="#5aa9d6" strokeWidth="1.5" />
      <text x={X(T.window.x)} y={pad - 8} className="pl-s" textAnchor="middle">Window</text>
      {/* entrance door + swing */}
      {(() => { const x0 = X(T.door.x - T.door.w / 2), x1 = X(T.door.x + T.door.w / 2), y = pad + d, r = x1 - x0; return (
        <g><line x1={x0} x2={x1} y1={y} y2={y} stroke="#fff" strokeWidth="6" /><line x1={x0} y1={y} x2={x0} y2={y - r} stroke="#7a4e33" strokeWidth="2" /><path d={`M ${x0} ${y - r} A ${r} ${r} 0 0 1 ${x1} ${y}`} fill="none" stroke="#7a4e33" strokeDasharray="3 3" /><text x={(x0 + x1) / 2} y={y + 13} className="pl-s" textAnchor="middle">Entrance</text></g>
      ); })()}
      {/* bathroom door */}
      {(() => { const z0 = Y(T.bath.z - T.bath.w / 2), z1 = Y(T.bath.z + T.bath.w / 2), x = bathOnLeft ? pad : pad + w; return (
        <g><line x1={x} x2={x} y1={z0} y2={z1} stroke="#fff" strokeWidth="6" /><text x={bathOnLeft ? x - 6 : x + 6} y={(z0 + z1) / 2} className="pl-s" textAnchor="middle" transform={`rotate(${bathOnLeft ? -90 : 90} ${bathOnLeft ? x - 6 : x + 6} ${(z0 + z1) / 2})`}>Bathroom</text></g>
      ); })()}
      {/* furniture */}
      {T.furniture.map(it => {
        const [fw, , fd] = it.size; const cx = X(it.pos[0]), cy = Y(it.pos[1]); const sel = selected === it.id;
        const deg = -((it.rot || 0) * 180) / Math.PI;
        return (
          <g key={it.id} transform={`rotate(${deg} ${cx} ${cy})`} onClick={e => { e.stopPropagation(); onSelect(sel ? null : it.id); }} style={{ cursor: 'pointer' }}>
            <rect x={cx - (fw * S) / 2} y={cy - (fd * S) / 2} width={fw * S} height={fd * S} rx="2" fill={sel ? '#43b192' : '#e8dccb'} stroke={sel ? '#1f7f68' : '#a3896b'} strokeWidth="1.2" />
            {it.kind === 'bed' && <rect x={cx - (fw * S) / 2 + 3} y={cy - (fd * S) / 2 + 3} width={fw * S - 6} height={fd * S * 0.18} rx="2" fill="#fff" opacity=".8" />}
            <text x={cx} y={cy + 3} className="pl-f" textAnchor="middle" transform={`rotate(${-deg} ${cx} ${cy})`} fill={sel ? '#fff' : '#5d4632'}>{SHORT[it.kind]}</text>
          </g>
        );
      })}
      {/* dimensions */}
      <line x1={pad} x2={pad + w} y1={pad + d + 22} y2={pad + d + 22} stroke="#9aa1ab" strokeDasharray="2 2" />
      <text x={pad + w / 2} y={pad + d + 36} className="pl-d" textAnchor="middle">{T.W.toFixed(2)} m · {ft(T.W)}</text>
      <text x={pad - 12} y={pad + d / 2} className="pl-d" textAnchor="middle" transform={`rotate(-90 ${pad - 12} ${pad + d / 2})`}>{T.D.toFixed(2)} m · {ft(T.D)}</text>
    </svg>
  );
}

/* ------------------------------------------------------------- explorer screen (immersive) */
/**
 * Full-screen 3D view. Everything else floats over the model and stays out of the way:
 * view options fold into one button, and room details + CTAs live in a bottom sheet that
 * peeks with the essentials and expands on tap.
 */
export function RoomExplorer({ id, type, active }) {
  const { S, go, back, toast } = useApp();
  const residentApp = S.app === 'resident';
  const p = PROPERTY(id) || PROPERTIES[0];
  const rooms = roomsFor(p);
  const [ri, setRi] = useState(Math.max(0, rooms.findIndex(r => r.type === type)));
  const room = rooms[ri], T = room.T;
  const [mode, setMode] = useState('3d');
  const [view, setView] = useState('overview');
  const [nonce, setNonce] = useState(0);
  const [furnished, setFurnished] = useState(true);
  const [night, setNight] = useState(false);
  const [sel, setSel] = useState(null);
  const [tools, setTools] = useState(false);
  const [open, setOpen] = useState(false);
  const [hint, setHint] = useState(true);
  const [person, setPerson] = useState(true);
  const [pick, setPick] = useState(false);
  const item = sel === 'person' ? PERSON_INFO : T.furniture.find(f => f.id === sel);
  const payable = room.rent + room.deposit + room.maintenance;
  const pickView = v => { setView(v); setNonce(n => n + 1); };
  const switchRoom = i => { setRi(i); setSel(null); setView('overview'); setNonce(n => n + 1); };
  useEffect(() => { const t = setTimeout(() => setHint(false), 4500); return () => clearTimeout(t); }, []);
  useEffect(() => { if (sel) { setOpen(false); setHint(false); } }, [sel]);

  const tool = (k, label, icon, on, fn) => (
    <button key={k} className={`imx-tool ${on ? 'on' : ''}`} onClick={fn}><span>{label}</span><i><Icon n={icon} s={20} /></i></button>
  );

  return (
    <div className="screen imx">
      <div className="imx-stage">
        {mode === '3d'
          ? <Suspense fallback={<div className="v-load">Loading 3D model…</div>}><Room3D T={T} view={view} nonce={nonce} furnished={furnished} night={night} selected={sel} onSelect={setSel} active={active} person={person} /></Suspense>
          : <div className="plan-wrap imx-plan"><FloorPlan T={T} selected={sel} onSelect={setSel} /></div>}
      </div>

      <div className="imx-top">
        <RoundBtn n="back" label="Back" onClick={() => back()} />
        {!residentApp && rooms.length > 1
          ? <button className={`imx-pick ${pick ? 'open' : ''}`} onClick={() => { setPick(v => !v); setTools(false); }} aria-haspopup="listbox" aria-expanded={pick}>
              <b>{p.name}</b><small>{room.title} · {room.unit} <Icon n="chevD" s={14} /></small>
            </button>
          : <div className="imx-pick static"><b>{p.name}</b><small>{room.title} · {room.unit}</small></div>}
        <RoundBtn n="share" label="Share" onClick={() => toast('Room link copied')} />
      </div>

      {pick && <>
        <div className="imx-pick-scrim" onClick={() => setPick(false)} />
        <div className="imx-menu" role="listbox" aria-label="Room type">
          {rooms.map((r, i) => (
            <button key={r.key} role="option" aria-selected={i === ri} className={i === ri ? 'on' : ''} onClick={() => { switchRoom(i); setPick(false); }}>
              <span className="mi"><Icon n="bed" s={18} /></span>
              <span className="mt"><b>{r.title}</b><small>{sqft(r.T)} sq ft · {r.bedsFree} free</small></span>
              <span className="mp">{rupee(r.rent)}</span>
              {i === ri && <Icon n="check" s={18} className="mc" />}
            </button>
          ))}
        </div>
      </>}

      <div className={`imx-tools ${tools ? 'open' : ''}`} style={pick ? { visibility: 'hidden' } : undefined}>
        {tools && <>
          {tool('mode', mode === '3d' ? 'Floor plan' : '3D view', mode === '3d' ? 'plan' : 'cube', false, () => setMode(m => (m === '3d' ? '2d' : '3d')))}
          {mode === '3d' && tool('furn', furnished ? 'Layout only' : 'Furnished', furnished ? 'ruler' : 'sofa', !furnished, () => setFurnished(f => !f))}
          {mode === '3d' && tool('night', night ? 'Day light' : 'Night light', night ? 'sun' : 'moon', night, () => setNight(n => !n))}
          {mode === '3d' && furnished && tool('person', person ? 'Hide person' : 'Show person (1.70 m)', 'user', person, () => { setPerson(v => !v); if (sel === 'person') setSel(null); })}
          {mode === '3d' && tool('reset', 'Reset view', 'rotate', false, () => pickView('overview'))}
        </>}
        <button className="imx-toggle" onClick={() => { setTools(t => !t); setPick(false); }} aria-label={tools ? 'Close view options' : 'View options'} aria-expanded={tools}><Icon n={tools ? 'close' : 'layers'} s={22} /></button>
      </div>

      {hint && mode === '3d' && <div className="imx-hint"><Icon n="cube" s={16} /> Drag to rotate · pinch to zoom · tap furniture</div>}

      {mode === '3d' && !open && (
        <div className="imx-views">{VIEWS.map(([k, l]) => <button key={k} className={view === k ? 'on' : ''} onClick={() => pickView(k)}>{l}</button>)}</div>
      )}

      {item && !open && (
        <div className="imx-obj">
          <span className="ti"><Icon n={item.kind === 'person' ? 'user' : item.kind === 'wardrobe' ? 'cupboard' : item.kind === 'bed' ? 'bed' : 'ruler'} s={20} /></span>
          <div><b>{item.name}</b><span>{item.dims}</span><small>{item.note}</small></div>
          <button onClick={() => setSel(null)} aria-label="Close"><Icon n="close" s={18} /></button>
        </div>
      )}

      {open && <div className="imx-scrim" onClick={() => setOpen(false)} />}
      <div className={`imx-sheet ${open ? 'open' : ''}`}>
        <button className="imx-peek" onClick={() => setOpen(o => !o)} aria-expanded={open}>
          <i className="grab" />
          <span className="pk-t"><small><Icon n="verified" s={14} /> Verified {room.lastVerified}</small><b>{room.title}</b><span>{sqft(T)} sq ft · {room.bedsFree} bed{room.bedsFree > 1 ? 's' : ''} free · {room.availableFrom}</span></span>
          <span className="pk-p"><b>{rupee(room.rent)}</b><small>/month</small></span>
          <Icon n={open ? 'chevD' : 'up'} s={20} className="pk-c" />
        </button>
        {open && (
          <>
            <div className="imx-body">
              <div className="vdiff"><b>Differences from the model</b>{room.modelNote}</div>
              <h4 className="exh">Actual photos <small>{room.unit} · {room.floor}</small></h4>
              <div className="photos">{[0, 1, 2, 3].map(k => <div key={k} className="ph"><img src={roomImg(p.pal, k + ri)} alt="" /><span>Actual · {room.lastVerified.replace(' 2026', '')}</span></div>)}</div>
              <h4 className="exh">Room details</h4>
              <div className="specs">
                <div><small>Room size</small><b>{ftIn(T.W)} × {ftIn(T.D)}</b><span>{sqft(T)} sq ft</span></div>
                <div><small>Occupancy</small><b>{T.occ === 1 ? 'Private' : `${T.occ} sharing`}</b><span>{room.bedsFree} of {room.bedsTotal} free</span></div>
                <div><small>Bathroom</small><b>{room.bathroom.split(' (')[0]}</b><span>{room.bathroom.match(/\((.*)\)/)?.[1]}</span></div>
                <div><small>Storage</small><b>{T.occ} wardrobe{T.occ > 1 ? 's' : ''}</b><span>+ under-bed drawers</span></div>
                <div><small>Ceiling</small><b>{T.H.toFixed(1)} m</b><span>{ftIn(T.H)}</span></div>
                <div><small>Window</small><b>{room.facing.split(' · ')[0]}</b><span>{room.facing.split(' · ')[1]}</span></div>
              </div>
              <h4 className="exh">Furniture</h4>
              <div className="flist">{T.furnitureList.map(f => <span key={f}><Icon n="check" s={14} />{f}</span>)}</div>
              <h4 className="exh">What you'll pay</h4>
              <div className="paybox">
                <div><span>Rent per bed / month</span><b>{rupee(room.rent)}</b></div>
                <div><span>Security deposit <small>(refundable)</small></span><b>{rupee(room.deposit)}</b></div>
                <div><span>Maintenance / month</span><b>{rupee(room.maintenance)}</b></div>
                <div><span>Electricity</span><b className="soft">{room.electricity}</b></div>
                <div className="tot"><span>Due at move-in</span><b>{rupee(payable)}</b></div>
              </div>
              <div className="inex">
                <div><h5>Included</h5>{room.included.map(x => <span key={x} className="y"><Icon n="check" s={14} />{x}</span>)}</div>
                <div><h5>Not included</h5>{room.excluded.map(x => <span key={x} className="n"><Icon n="close" s={14} />{x}</span>)}</div>
              </div>
              <div style={{ height: 16 }} />
            </div>
            <div className="imx-ctas">
              {residentApp
                ? <button className="btn" onClick={() => go('report', { prefill: '' })}><Icon n="camera" s={18} />&nbsp; Report an issue in this room</button>
                : <>
                  <button className="pill outline" onClick={() => go('compare', { id: p.id })}><Icon n="compare" s={18} /> Compare</button>
                  <button className="pill brand" onClick={() => go('schedule', { id: p.id, room: `${room.title} · ${room.unit}` })}>Schedule visit</button>
                </>}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
RoomExplorer.sb = 'dark';

/* ------------------------------------------------------------- compare rooms */
export function Compare({ id }) {
  const { go, back, sheet } = useApp();
  const p = PROPERTY(id) || PROPERTIES[0];
  const [cols, setCols] = useState(() => roomsFor(p));
  const best = useMemo(() => {
    const pick = (vals, f) => (new Set(vals).size > 1 ? f(...vals) : null);
    return {
      rent: pick(cols.map(c => c.rent), Math.min),
      due: pick(cols.map(c => c.rent + c.deposit + c.maintenance), Math.min),
      space: pick(cols.map(c => Math.round(sqft(c.T) / c.T.occ)), Math.max),
      size: pick(cols.map(c => sqft(c.T)), Math.max),
    };
  }, [cols]);
  const addRoom = () => sheet(close => (
    <div className="addroom"><h3>Add a room to compare</h3>
      {PROPERTIES.filter(x => x.kind === 'PG').flatMap(x => roomsFor(x)).filter(r => !cols.some(c => c.key === r.key)).map(r => (
        <button key={r.key} className="pickroom2" onClick={() => { setCols(c => [...c, r]); close(); }}>
          <img src={roomImg(r.property.pal, 1)} alt="" /><span><b>{r.property.name}</b><small>{r.title} · {sqft(r.T)} sq ft</small></span><b>{rupee(r.rent)}</b>
        </button>
      ))}
    </div>
  ));
  const groups = [
    ['Price', [
      ['Rent per bed', c => rupee(c.rent), c => c.rent === best.rent && 'Lowest'],
      ['Security deposit', c => rupee(c.deposit)],
      ['Due at move-in', c => rupee(c.rent + c.deposit + c.maintenance), c => c.rent + c.deposit + c.maintenance === best.due && 'Lowest'],
    ]],
    ['Space', [
      ['Room size', c => `${sqft(c.T)} sq ft`, c => sqft(c.T) === best.size && 'Largest'],
      ['Space per person', c => `${Math.round(sqft(c.T) / c.T.occ)} sq ft`, c => Math.round(sqft(c.T) / c.T.occ) === best.space && 'Most'],
      ['Storage', c => `${c.T.occ} × wardrobe`],
    ]],
    ['Living', [
      ['Occupancy', c => (c.T.occ === 1 ? 'Private' : `${c.T.occ} sharing`)],
      ['Bathroom', c => { const m = c.bathroom.match(/\((.*)\)/)?.[1] || c.bathroom; return m[0].toUpperCase() + m.slice(1); }],
      ['Services', c => `${c.included.length} included`],
    ]],
    ['Availability', [
      ['Beds free', c => `${c.bedsFree} of ${c.bedsTotal}`],
      ['Move in', c => c.availableFrom],
      ['Verified', c => c.lastVerified],
    ]],
  ];
  const n = cols.length;
  const grid = { gridTemplateColumns: `repeat(${n}, 152px) 152px` };
  return (
    <div className="screen bk cmp2-screen">
      <div className="bk-top"><RoundBtn n="back" label="Back" onClick={() => back()} /><b>Compare rooms</b><span style={{ width: 44 }} /></div>
      <div className="scroll cmp2">
        <div className="cmp2-in">
          <div className="cmp2-row heads" style={grid}>
            {cols.map(c => (
              <div key={c.key} className="cmp2-h">
                <span className="img"><img src={roomImg(c.property.pal, ['single', 'double', 'triple'].indexOf(c.type) + 1)} alt="" />
                  {n > 1 && <button className="x" onClick={() => setCols(cs => cs.filter(y => y.key !== c.key))} aria-label="Remove"><Icon n="close" s={14} /></button>}</span>
                <b>{c.title.replace(' room', '')}</b>
                <small>{c.property.name}</small>
                <span className="cprice">{rupee(c.rent)}<small>/mo</small></span>
              </div>
            ))}
            <button className="cmp2-add" onClick={addRoom}><Icon n="plus" s={24} /><span>Add a room</span></button>
          </div>
          {groups.map(([g, rows]) => (
            <div key={g} className="cmp2-group">
              <h4><span>{g}</span></h4>
              {rows.map(([label, val, flag]) => (
                <div key={label} className="cmp2-r">
                  <div className="cap"><span>{label}</span></div>
                  <div className="cmp2-row" style={grid}>
                    {cols.map(c => { const f = flag?.(c); return <div key={c.key} className={`cell ${f ? 'best' : ''}`}>{val(c)}{f && <em><Icon n="check" s={12} /> {f}</em>}</div>; })}
                    <div />
                  </div>
                </div>
              ))}
            </div>
          ))}
          <div className="cmp2-row ctas" style={grid}>
            {cols.map(c => (
              <div key={c.key} className="cell">
                <button className="pill outline sm" onClick={() => go('explorer', { id: c.property.id, type: c.type })}><Icon n="cube" s={16} /> 3D</button>
                <button className="pill brand sm" onClick={() => go('schedule', { id: c.property.id, room: `${c.title} · ${c.unit}` })}>Visit</button>
              </div>
            ))}
            <div />
          </div>
        </div>
        <p className="cmp-foot">Prices are per bed per month. Tap a room's 3D to explore it.</p>
      </div>
    </div>
  );
}
