import { useLayoutEffect, useRef } from 'react';
/* Mini isometric illustrations (brand mint + deep teal) and a street-map illustration. */
const C = { line: '#155e4c', dark: '#2a9a7c', mint: '#a8e0cc', mint2: '#e2f4ec', light: '#f4fbf8', white: '#ffffff', warm: '#f2b36b' };
const COS = Math.cos(Math.PI / 6), SIN = Math.sin(Math.PI / 6);

/** Projects iso coordinates (x right-down, y left-down, z up) to 2D. */
function P(x, y, z, o = [60, 52], s = 7) { return [o[0] + (x - y) * COS * s, o[1] + (x + y) * SIN * s - z * s]; }
const pts = arr => arr.map(p => p.map(n => n.toFixed(1)).join(',')).join(' ');

function Box({ x, y, z = 0, w, d, h, top = C.mint2, left = C.mint, right = C.dark, o, s }) {
  const p = (a, b, c) => P(a, b, c, o, s);
  return (
    <g stroke={C.line} strokeWidth="1" strokeLinejoin="round">
      <polygon points={pts([p(x, y + d, z), p(x + w, y + d, z), p(x + w, y + d, z + h), p(x, y + d, z + h)])} fill={left} />
      <polygon points={pts([p(x + w, y, z), p(x + w, y + d, z), p(x + w, y + d, z + h), p(x + w, y, z + h)])} fill={right} />
      <polygon points={pts([p(x, y, z + h), p(x + w, y, z + h), p(x + w, y + d, z + h), p(x, y + d, z + h)])} fill={top} />
    </g>
  );
}
/** Fits its own drawing: measures the artwork and sets the viewBox to it (plus a margin), so nothing is ever clipped. */
function Svg({ children, pad = 5 }) {
  const svg = useRef(), g = useRef();
  useLayoutEffect(() => {
    const b = g.current.getBBox();
    svg.current.setAttribute('viewBox', `${b.x - pad} ${b.y - pad} ${b.width + pad * 2} ${b.height + pad * 2}`);
  }, []);
  return <svg ref={svg} viewBox="0 0 120 100" width="100%" height="100%" preserveAspectRatio="xMidYMid meet" aria-hidden="true"><g ref={g}>{children}</g></svg>;
}

/* Planes for drawing details flat on a face: origin is a projected corner, units are px at scale s. */
const onLeft = ([X, Y]) => `matrix(${COS},${SIN},0,1,${X},${Y})`;          // front-left face: u → +x, v → down
const onRight = ([X, Y]) => `matrix(${-COS},${SIN},0,1,${X},${Y})`;        // front-right face: u → +y, v → down
const onTop = ([X, Y]) => `matrix(${COS},${SIN},${-COS},${SIN},${X},${Y})`; // top/ground: u → +x, v → +y
const Spark = ({ x, y, r = 4, fill = 'none' }) => <path d={`M${x} ${y - r}l${r * 0.3} ${r * 0.7} ${r * 0.7} ${r * 0.3}-${r * 0.7} ${r * 0.3}-${r * 0.3} ${r * 0.7}-${r * 0.3}-${r * 0.7}-${r * 0.7}-${r * 0.3} ${r * 0.7}-${r * 0.3}z`} fill={fill} stroke={C.line} strokeWidth=".9" strokeLinejoin="round" />;
const SW = { stroke: C.line, strokeWidth: 1, strokeLinejoin: 'round' };

export const ILLUS = {
  /* Report issue: toolbox with a carry handle and latch */
  report: () => {
    const o = [58, 60], s = 6.2;
    return (
      <Svg>
        <Box x={-4} y={-2} w={8} d={4} h={3.4} o={o} s={s} />
        <Box x={-4.2} y={-2.2} z={3.4} w={8.4} d={4.4} h={1.1} o={o} s={s} />
        <g transform={onLeft(P(-4, 2, 3.4, o, s))}><rect x={4 * s - 6} y="5" width="12" height="6" rx="2" fill={C.white} {...SW} /></g>
        <Box x={-1.8} y={-0.3} z={4.5} w={0.5} d={0.6} h={1.3} top={C.dark} o={o} s={s} />
        <Box x={1.3} y={-0.3} z={4.5} w={0.5} d={0.6} h={1.3} top={C.dark} o={o} s={s} />
        <Box x={-1.8} y={-0.3} z={5.8} w={3.6} d={0.6} h={0.5} top={C.mint} left={C.dark} right={C.dark} o={o} s={s} />
        <Spark x={98} y={22} r={5} fill={C.mint} /><Spark x={20} y={28} r={3.5} />
      </Svg>
    );
  },
  /* Food menu: a serving cloche on a plate, with steam */
  food: () => (
    <Svg>
      <ellipse cx="60" cy="70" rx="36" ry="12" fill={C.mint} {...SW} />
      <ellipse cx="60" cy="68" rx="28" ry="8.5" fill={C.mint2} {...SW} />
      <path d="M35 66C35 42 85 42 85 66Z" fill={C.dark} {...SW} />
      <path d="M35 66a25 5.5 0 0 0 50 0" fill={C.dark} {...SW} />
      <path d="M42 58c2-8 8-12 15-13" fill="none" stroke={C.white} strokeWidth="2.4" strokeLinecap="round" opacity=".85" />
      <rect x="57.5" y="40" width="5" height="5" fill={C.mint} {...SW} />
      <ellipse cx="60" cy="39" rx="6" ry="2.6" fill={C.mint2} {...SW} />
      <path d="M50 30c-3-4 3-6 0-10M60 27c-3-4 3-6 0-10M70 30c-3-4 3-6 0-10" fill="none" stroke={C.line} strokeWidth="1.3" strokeLinecap="round" />
      <Spark x={96} y={26} r={4.5} fill={C.mint} />
    </Svg>
  ),
  /* My room: cut-away room with window, bed and wardrobe */
  room: () => {
    const o = [60, 48], s = 5.4;
    return (
      <Svg>
        <Box x={-5} y={-5} w={10} d={10} h={0.6} top={C.mint2} left={C.mint} right={C.dark} o={o} s={s} />
        <Box x={-5} y={-5} z={0.6} w={10} d={0.5} h={6} top={C.dark} left={C.light} right={C.mint} o={o} s={s} />
        <Box x={-5} y={-5} z={0.6} w={0.5} d={10} h={6} top={C.dark} left={C.mint} right={C.light} o={o} s={s} />
        <g transform={onLeft(P(-1.6, -4.5, 5.4, o, s))}><rect x="0" y="0" width="17" height="14" rx="1.5" fill="#cfe8f5" {...SW} /><path d="M8.5 0v14M0 7h17" stroke={C.line} strokeWidth=".7" /></g>
        <Box x={-4.3} y={-2} z={0.6} w={4} d={6} h={1.3} top={C.white} left={C.dark} right={C.dark} o={o} s={s} />
        <Box x={-4.3} y={-2} z={1.9} w={4} d={1.4} h={0.6} top={C.white} left={C.light} right={C.mint2} o={o} s={s} />
        <Box x={-4.3} y={0.8} z={1.9} w={4} d={3.2} h={0.3} top={C.mint} left={C.mint} right={C.dark} o={o} s={s} />
        <Box x={1.8} y={-4.4} z={0.6} w={2.8} d={1.7} h={4} top={C.mint2} left={C.mint} right={C.dark} o={o} s={s} />
      </Svg>
    );
  },
  /* Rewards: stacks of coins and one standing coin */
  rewards: () => {
    const t = 4.2, rx = 13, ry = 5.6;
    const coin = (cx, y, key, top = false) => (
      <g key={key}>
        <path d={`M${cx - rx} ${y - t}v${t}a${rx} ${ry} 0 0 0 ${rx * 2} 0v${-t}`} fill={C.dark} {...SW} />
        <ellipse cx={cx} cy={y - t} rx={rx} ry={ry} fill={top ? C.mint : C.mint2} {...SW} />
        {top && <><ellipse cx={cx} cy={y - t} rx={rx - 4} ry={ry - 1.8} fill="none" stroke={C.line} strokeWidth=".8" /><text x={cx} y={y - t + 2.6} textAnchor="middle" fontSize="8" fontWeight="700" fill={C.line} transform={`translate(0 ${(y - t) * 0.45}) scale(1 .55)`} fontFamily="Outfit,sans-serif">₹</text></>}
      </g>
    );
    const stack = (cx, base, n, k) => Array.from({ length: n }, (_, i) => coin(cx, base - i * t, `${k}${i}`, i === n - 1));
    return (
      <Svg>
        {stack(46, 84, 4, 'a')}
        {stack(72, 92, 6, 'b')}
        <g transform="translate(98 70) rotate(-8)">
          <ellipse cx="2.5" cy="0" rx="10" ry="14" fill={C.dark} {...SW} />
          <ellipse cx="0" cy="0" rx="10" ry="14" fill={C.mint} {...SW} />
          <ellipse cx="0" cy="0" rx="6.8" ry="10" fill="none" stroke={C.line} strokeWidth=".8" />
          <text x="0" y="5" textAnchor="middle" fontSize="13" fontWeight="700" fill={C.line} fontFamily="Outfit,sans-serif">₹</text>
        </g>
        <Spark x={58} y={46} r={4.5} fill={C.mint} />
      </Svg>
    );
  },
  /* Laundry: washing machine with control strip and round door */
  laundry: () => {
    const o = [60, 60], s = 6;
    return (
      <Svg>
        <Box x={-3.5} y={-3} w={7} d={6} h={8.4} top={C.mint} left={C.mint2} right={C.dark} o={o} s={s} />
        <g transform={onLeft(P(-3.5, 3, 8.4, o, s))}>
          <path d={`M0 ${1.4 * s}H${7 * s}`} stroke={C.line} strokeWidth="1" />
          <rect x="4" y="2.5" width="12" height="4.5" rx="1.5" fill={C.white} {...SW} />
          <circle cx={7 * s - 9} cy={0.7 * s} r="2.4" fill={C.dark} {...SW} />
          <circle cx={7 * s - 16} cy={0.7 * s} r="2.4" fill={C.mint} {...SW} />
          <circle cx={3.5 * s} cy={5 * s} r="14.5" fill={C.white} {...SW} />
          <circle cx={3.5 * s} cy={5 * s} r="10" fill={C.mint} {...SW} />
          <path d={`M${3.5 * s - 10} ${5 * s + 1}q5 -4 10 0t10 0v4.5a10 10 0 0 1 -20 0z`} fill={C.dark} />
        </g>
        <circle cx="98" cy="28" r="4.5" fill={C.white} {...SW} /><circle cx="106" cy="40" r="2.6" fill={C.mint} {...SW} /><circle cx="20" cy="32" r="3" fill={C.white} {...SW} />
      </Svg>
    );
  },
  /* Move out: stacked moving boxes with tape and an arrow heading out */
  moveout: () => {
    const o = [58, 56], s = 6.1;
    const K = { top: C.mint2, left: C.mint, right: C.dark };
    const tape = (x, y, z, w, d) => <g transform={onTop(P(x, y, z, o, s))}><rect x={(w * s) / 2 - 3} y="0" width="6" height={d * s} fill={C.white} {...SW} /></g>;
    return (
      <Svg>
        <Box x={-5} y={-1.5} w={5} d={5} h={4} {...K} o={o} s={s} />
        <Box x={0.6} y={-2.6} w={4.6} d={4.6} h={3.4} {...K} o={o} s={s} />
        {tape(0.6, -2.6, 3.4, 4.6, 4.6)}
        <Box x={-3.6} y={-0.6} z={4} w={4.2} d={4} h={3.2} {...K} o={o} s={s} />
        {tape(-3.6, -0.6, 7.2, 4.2, 4)}
        <g transform={onLeft(P(-5, 3.5, 4, o, s))}><path d={`M${2.5 * s - 6} 8h12M${2.5 * s - 6} 12h8`} stroke={C.line} strokeWidth="1" strokeLinecap="round" /></g>
        <g transform={onTop(P(5.6, 0.2, 0, o, s))}><path d="M0 -3.2H15V-8.5L27 0L15 8.5V3.2H0Z" fill={C.dark} {...SW} /></g>
        <Spark x={98} y={22} r={4.5} fill={C.mint} />
      </Svg>
    );
  },
};


/* ---------------------------------------------------------------- onboarding illustrations */
export const ILLUS_ONB = {
  /* Resident: a house with a door and window */
  home: () => {
    const o = [60, 60], s = 6;
    return (
      <Svg>
        <Box x={-4} y={-3} w={8} d={6} h={5} top={C.mint2} left={C.mint2} right={C.dark} o={o} s={s} />
        <polygon points={pts([P(4, -3.4, 5, o, s), P(4, 3.4, 5, o, s), P(4, 0, 8.4, o, s)])} fill={C.mint2} {...SW} />
        <polygon points={pts([P(-4.5, 0, 8.4, o, s), P(4.5, 0, 8.4, o, s), P(4.5, 3.6, 4.6, o, s), P(-4.5, 3.6, 4.6, o, s)])} fill={C.dark} {...SW} />
        <polygon points={pts([P(4.5, 0, 8.4, o, s), P(4.5, -3.6, 4.6, o, s), P(4.2, -3.6, 4.6, o, s), P(4.2, 0, 8.4, o, s)])} fill={C.line} {...SW} />
        <g transform={onLeft(P(-4, 3, 5, o, s))}><rect x={1.2 * s} y={1.6 * s} width={2 * s} height={3.4 * s} rx="2" fill={C.white} {...SW} /><circle cx={2.7 * s} cy={3.4 * s} r="1.4" fill={C.line} /><rect x={4.6 * s} y={1.4 * s} width={2.4 * s} height={1.8 * s} rx="1.5" fill="#cfe8f5" {...SW} /></g>
        <g transform={onRight(P(4, -3, 5, o, s))}><rect x={2 * s} y={1.4 * s} width={2.2 * s} height={1.8 * s} rx="1.5" fill="#cfe8f5" {...SW} /></g>
        <Spark x={98} y={26} r={5} fill={C.mint} />
      </Svg>
    );
  },
  /* Explore: two buildings and a location pin */
  explore: () => {
    const o = [56, 64], s = 5.4;
    const win = (face, rows, cols, w, h) => Array.from({ length: rows * cols }, (_, i) => <rect key={i} x={(1 + (i % cols) * 2) * s * (w / (cols * 2 + 1)) * 1.0} y={(1.2 + Math.floor(i / cols) * 2) * s} width={s * 0.9} height={s * 1.1} rx=".8" fill={face} stroke={C.line} strokeWidth=".6" />);
    return (
      <Svg>
        <Box x={-4} y={-2} w={4} d={4} h={11} top={C.mint} left={C.mint2} right={C.dark} o={o} s={s} />
        <g transform={onLeft(P(-4, 2, 11, o, s))}>{win('#cfe8f5', 5, 2, 4, 11)}</g>
        <Box x={0.8} y={-1} w={4} d={3.6} h={6.5} top={C.mint} left={C.mint2} right={C.dark} o={o} s={s} />
        <g transform={onLeft(P(0.8, 2.6, 6.5, o, s))}>{win('#cfe8f5', 3, 2, 4, 6.5)}</g>
        <g transform="translate(96 34)"><path d="M0 16c-8-9-12-14-12-19a12 12 0 0124 0c0 5-4 10-12 19z" fill={C.dark} {...SW} /><circle cx="0" cy="-3" r="4.5" fill={C.white} {...SW} /></g>
        <Spark x={24} y={24} r={4.5} fill={C.mint} />
      </Svg>
    );
  },
};

/** A small skyline that's different for each city (deterministic from the name). */
export function CitySkyline({ name }) {
  let h = 0; for (const c of name) h = (h * 33 + c.charCodeAt(0)) % 1009;
  const r = n => { h = (h * 9301 + 49297) % 233280; return (h / 233280) * n; };
  const o = [60, 64], s = 5;
  // three towers side by side on the screen's horizontal line (x + y constant), different heights
  const blds = [[-3.3, 3.3], [0, 0], [3.3, -3.3]].map(([x, y], i) => ({ x: x - 1.3, y: y - 1.3, w: 2.6, d: 2.6, h: 4 + Math.round(r(5)) + (i === 1 ? 3 : 0) }));
  return (
    <Svg pad={3}>
      {blds.map((b, i) => (
        <g key={i}>
          <Box x={b.x} y={b.y} w={b.w} d={b.d} h={b.h} top={C.mint} left={i % 2 ? C.mint2 : C.white} right={C.dark} o={o} s={s} />
          <g transform={onLeft(P(b.x, b.y + b.d, b.h, o, s))}>{Array.from({ length: Math.max(1, Math.floor(b.h / 2)) }, (_, k) => <rect key={k} x={s * 0.6} y={(0.8 + k * 2) * s} width={s * 1.8} height={s * 0.9} rx=".6" fill="#cfe8f5" stroke={C.line} strokeWidth=".5" />)}</g>
        </g>
      ))}
    </Svg>
  );
}


/* ---------------------------------------------------------------- feature illustrations */
export const ILLUS_FEAT = {
  /* Roommate compatibility: two single beds side by side with a heart between them */
  roommates: () => {
    const o = [60, 56], s = 5.4;
    const bed = x => (
      <g key={x}>
        <Box x={x} y={-3} w={3.4} d={6} h={1.2} top={C.white} left={C.dark} right={C.dark} o={o} s={s} />
        <Box x={x} y={-3} z={1.2} w={3.4} d={1.4} h={0.6} top={C.white} left={C.light} right={C.mint2} o={o} s={s} />
        <Box x={x} y={-0.8} z={1.2} w={3.4} d={3.8} h={0.3} top={C.mint} left={C.mint} right={C.dark} o={o} s={s} />
        <Box x={x} y={-3.6} w={3.4} d={0.6} h={2.6} top={C.dark} left={C.mint} right={C.dark} o={o} s={s} />
      </g>
    );
    const [hx, hy] = P(3, -5, 6, o, s);
    return (
      <Svg>
        <Box x={-5.4} y={-4.2} w={10.8} d={8} h={0.5} top={C.mint2} left={C.mint} right={C.dark} o={o} s={s} />
        {bed(-4.6)}
        {bed(1.2)}
        <g transform={`translate(${hx} ${hy})`}>
          <circle r="11" fill={C.white} {...SW} />
          <path d="M0 5.2C-6 1-7.5-1.6-7.5-3.6a3.8 3.8 0 0 1 7.5-1 3.8 3.8 0 0 1 7.5 1C7.5-1.6 6 1 0 5.2z" fill={C.dark} stroke="none" />
        </g>
        <Spark x={hx - 26} y={hy - 2} r={4} fill={C.mint} />
      </Svg>
    );
  },
  /* Visits: a desk calendar with a highlighted date and a check */
  visit: () => {
    const o = [58, 60], s = 6;
    return (
      <Svg>
        <Box x={-4} y={-0.6} w={8} d={1.2} h={8} top={C.mint} left={C.white} right={C.dark} o={o} s={s} />
        <g transform={onLeft(P(-4, 0.6, 8, o, s))}>
          <rect x="0" y="0" width={8 * s} height={2 * s} fill={C.dark} {...SW} />
          {Array.from({ length: 9 }, (_, i) => {
            const cx = 7 + (i % 3) * 15, cy = 2 * s + 8 + Math.floor(i / 3) * 10;
            return <rect key={i} x={cx} y={cy} width="9" height="6" rx="1.5" fill={i === 4 ? C.dark : C.mint2} stroke={C.line} strokeWidth=".6" />;
          })}
        </g>
        {[-2, 2].map(x => { const [rx, ry] = P(x, 0, 8, o, s); return <rect key={x} x={rx - 1.6} y={ry - 6} width="3.2" height="8" rx="1.6" fill={C.white} {...SW} />; })}
        <g transform="translate(94 28)"><circle r="10" fill={C.dark} {...SW} /><path d="M-4.5 0l3 3 6-6" fill="none" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" /></g>
      </Svg>
    );
  },
};

/** Illustrated street map (blocks, roads, park, labelled places, home pin). */
export function MapIllustration({ label }) {
  const blocks = [];
  let seed = 7;
  const r = () => { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; };
  for (let gx = 0; gx < 9; gx++) for (let gy = 0; gy < 6; gy++) {
    const x = gx * 44 - 10, y = gy * 40 - 8;
    for (let k = 0; k < 2; k++) {
      const w = 12 + r() * 14, h = 10 + r() * 12;
      blocks.push(<rect key={`${gx}-${gy}-${k}`} x={x + 6 + k * 18 + r() * 4} y={y + 6 + r() * 8} width={w} height={h} rx="1.5" fill={r() > 0.5 ? '#e4e5e1' : '#dddeda'} />);
    }
  }
  const poi = (x, y, color, glyph, name) => (
    <g key={name}>
      <path d={`M${x} ${y + 9}c-6-7-9-10-9-14a9 9 0 0118 0c0 4-3 7-9 14z`} fill={color} stroke="#fff" strokeWidth="1.5" />
      <text x={x} y={y - 2} textAnchor="middle" fontSize="9" fontWeight="700" fill="#fff" fontFamily="Outfit,sans-serif">{glyph}</text>
      <text x={x + 13} y={y - 1} fontSize="9.5" fontWeight="600" fill={color} fontFamily="Outfit,sans-serif" stroke="#f1f1ee" strokeWidth="3" paintOrder="stroke">{name}</text>
    </g>
  );
  return (
    <svg className="mapill" viewBox="0 0 360 220" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <rect width="360" height="220" fill="#f1f1ee" />
      <g transform="rotate(-14 180 110)">
        {blocks}
        <path d="M-20 150 L380 150" stroke="#fff" strokeWidth="14" />
        <path d="M-20 70 L380 70" stroke="#fff" strokeWidth="7" />
        <path d="M120 -40 L120 260" stroke="#fff" strokeWidth="7" />
        <path d="M250 -40 L250 260" stroke="#fff" strokeWidth="18" />
        <path d="M250 -40 L250 260" stroke="#f6d77a" strokeWidth="2" strokeDasharray="10 8" />
        <path d="M30 -40 L30 260" stroke="#fff" strokeWidth="5" />
        <rect x="140" y="160" width="90" height="60" rx="8" fill="#cfe6c6" />
        <text x="185" y="194" textAnchor="middle" fontSize="9" fill="#5b8a52" fontFamily="Outfit,sans-serif">Leisure Valley Park</text>
        <text x="257" y="40" fontSize="9" fill="#9a9a94" fontFamily="Outfit,sans-serif" transform="rotate(90 257 40)">Golf Course Rd</text>
      </g>
      {poi(56, 42, '#3b6fd8', 'M', 'Metro')}
      {poi(292, 62, '#e07b39', '☕', 'Café')}
      {poi(300, 176, '#8b5cf6', '₹', 'Galleria')}
      <g transform="translate(180 104)">
        <circle r="24" fill="rgba(18,20,23,.12)" />
        <path d="M0 18c-10-11-16-17-16-24a16 16 0 0132 0c0 7-6 13-16 24z" fill="#1c2230" stroke="#fff" strokeWidth="2" />
        <path d="M-6-6l6-5 6 5v7h-4v-4h-4v4h-4z" fill="#fff" />
        {label && <text y="34" textAnchor="middle" fontSize="11" fontWeight="700" fill="#1c2230" fontFamily="Outfit,sans-serif" stroke="#f1f1ee" strokeWidth="3.5" paintOrder="stroke">{label}</text>}
      </g>
    </svg>
  );
}

/* ---------------------------------------------------------------- city landmarks (line art, 64×64) */
const G = <path d="M4 58h56" />; // ground line
const CITY_ICONS = {
  // Gateway of India
  Mumbai: <>{G}<path d="M8 58V30h48v28M8 30h48M10 30v-5h44v5M24 58V44a8 8 0 0 1 16 0v14M12 58v-8a3 3 0 0 1 6 0v8M46 58v-8a3 3 0 0 1 6 0v8M14 25v-7M50 25v-7M27 25v-5M37 25v-5M12 18a2 2 0 0 1 4 0M48 18a2 2 0 0 1 4 0M25 20a2 2 0 0 1 4 0M35 20a2 2 0 0 1 4 0M12 36h8M44 36h8" /></>,
  // India Gate
  Delhi: <>{G}<path d="M18 58V22h28v36M26 58V36a6 6 0 0 1 12 0v22M16 22h32M18 22v-4h28v4M22 18v-4h20v4M26 14v-3h12v3M30 11V8a2 2 0 0 1 4 0v3M18 28h28M14 58h36" /></>,
  // Vidhana Soudha
  Bengaluru: <>{G}<path d="M6 58V38h52v20M6 38h52M9 38v-4h46v4M22 34v-8h20v8M25 26a7 7 0 0 1 14 0M32 19v-4M12 42v12M18 42v12M24 42v12M40 42v12M46 42v12M52 42v12M28 58v-9h8v9" /></>,
  // Charminar
  Hyderabad: <>{G}<path d="M12 58V20h7v38M45 58V20h7v38M12 20h7M45 20h7M13 20v-6h5v6M46 20v-6h5v6M13.5 14a2.5 2.5 0 0 1 4 0M46.5 14a2.5 2.5 0 0 1 4 0M15.5 12V8M48.5 12V8M19 58V32h26v26M19 32h26M19 38h26M25 58V47a7 7 0 0 1 14 0v11M24 32v-5h16v5M12 30h7M45 30h7M12 44h7M45 44h7" /></>,
  // Jama Masjid / Sidi Saiyyed
  Ahmedabad: <>{G}<path d="M10 58V38h44v20M10 38h44M26 58V48a6 6 0 0 1 12 0v10M14 58v-6a3 3 0 0 1 6 0v6M44 58v-6a3 3 0 0 1 6 0v6M24 38a8 8 0 0 1 16 0M12 38a5 5 0 0 1 10 0M42 38a5 5 0 0 1 10 0M21 38V18h4v20M39 38V18h4v20M21 18l2-4 2 4M39 18l2-4 2 4M21 26h4M39 26h4" /></>,
  // Gopuram (temple tower)
  Chennai: <>{G}<path d="M14 58v-8h36v8M14 50h36M17 50l2-8h26l2 8M20 42l2-8h20l2 8M23 34l2-8h14l2 8M26 26l2-7h8l2 7M28 19h8M29 19v-4h6v4M32 15v-4M28 58v-6a4 4 0 0 1 8 0v6M22 46h20M25 38h14M28 30h8" /></>,
  // Hills of the Western Ghats with a hilltop temple
  Coimbatore: <>{G}<path d="M4 58l13-15 9 9 12-19 22 25M36 33v-7h8v7M36 26h8M37 26l3-6 3 6M40 20v-3M30 46l4-4M20 50l4-4" /></>,
  // Ghanta Ghar clock tower
  Dehradun: <>{G}<path d="M24 58V24h16v34M22 24h20M24 24l2-6h12l2 6M28 18v-6h8v6M30 12a2 2 0 0 1 4 0M32 10V7M28 58v-8a4 4 0 0 1 8 0v8M18 58v-3h28v3" /><circle cx="32" cy="32" r="5" /><path d="M32 29v3l2 2" /></>,
  // Modern residential towers and a tree
  'Greater Noida': <>{G}<path d="M10 58V26h14v32M30 58V34h14v24M10 26h14M30 34h14M14 32h6M14 38h6M14 44h6M14 50h6M34 40h6M34 46h6M34 52h6M53 58V46" /><circle cx="53" cy="40" r="6" /></>,
  // Cyber City glass towers
  Gurgaon: <>{G}<path d="M8 58V22l11-6v42M23 58V10l13 6v42M40 58V28h14v30M27 20h5M27 26h5M27 32h5M27 38h5M27 44h5M12 28h4M12 34h4M12 40h4M12 46h4M44 34h6M44 40h6M44 46h6" /></>,
  // Rajwada palace
  Indore: <>{G}<path d="M12 58V22h40v36M12 30h40M12 38h40M12 46h40M12 22v-4h6v4M22 22v-4h6v4M36 22v-4h6v4M46 22v-4h6v4M26 58V51a6 6 0 0 1 12 0v7M17 26v-1M22 26v-1M42 26v-1M47 26v-1M17 34v-1M22 34v-1M42 34v-1M47 34v-1M17 42v-1M47 42v-1" /></>,
  // Chinese fishing net over the backwaters, with a palm
  Kochi: <><path d="M4 57q4-3 8 0t8 0 8 0 8 0 8 0 8 0 8 0M26 51h12M28 51v5M36 51v5M32 51L45 16M45 16L27 37M45 16L59 33M27 37q16 13 32-4M33 42v5M40 44v5M47 44v5M53 40v5M45 16v-3" /><path d="M13 57c0-9 1-15 3-21M16 36c-4-4-10-3-12 1M16 36c4-4 9-3 10 1M16 36c-1-5 1-9 5-10M16 36c-3-3-4-8-1-11" /></>,
  // University building with a clock tower
  Manipal: <>{G}<path d="M8 58V36h48v22M8 36h48M26 36V20h12v16M25 20l7-7 7 7M12 40v14M18 40v14M46 40v14M52 40v14M29 58v-8h6v8" /><circle cx="32" cy="27" r="3" /></>,
  // Shaniwar Wada gate and bastions
  Pune: <>{G}<path d="M6 58V30h12v28M46 58V30h12v28M18 58V36h28v22M26 58V44a6 6 0 0 1 12 0v14M6 30v-3h3v3M10.5 30v-3h3v3M15 30v-3h3v3M46 30v-3h3v3M50.5 30v-3h3v3M55 30v-3h3v3M22 36v-6h20v6M23 30l9-5 9 5" /></>,
  // Laxmi Vilas Palace
  Vadodara: <>{G}<path d="M6 58V38h52v20M6 38h52M24 38V28h16v10M24 28a8 8 0 0 1 16 0M32 20v-4M8 38v-8h6v8M50 38v-8h6v8M8 30l3-4 3 4M50 30l3-4 3 4M14 58v-8a3 3 0 0 1 6 0v8M44 58v-8a3 3 0 0 1 6 0v8M28 58v-8a4 4 0 0 1 8 0v8" /></>,
};
export function CityIcon({ name }) {
  return (
    <svg className="cityicon" viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {CITY_ICONS[name] || CITY_ICONS.Gurgaon}
    </svg>
  );
}
