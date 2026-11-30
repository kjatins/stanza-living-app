import { useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls, Html, Edges } from '@react-three/drei';
import * as THREE from 'three';

const TEAL = '#43b192';

/* --------------------------------------------------------- procedural textures */
function useFloorTexture(W, D) {
  return useMemo(() => {
    const c = document.createElement('canvas'); c.width = 512; c.height = 512;
    const g = c.getContext('2d');
    g.fillStyle = '#c79a6b'; g.fillRect(0, 0, 512, 512);
    const rows = 8;
    for (let r = 0; r < rows; r++) {
      const y = (r * 512) / rows, off = (r % 2) * 128;
      for (let x = -off; x < 512; x += 256) {
        const shade = 180 + ((r * 7 + x) % 5) * 9;
        g.fillStyle = `rgb(${shade + 20},${shade - 20},${shade - 70})`;
        g.fillRect(x + 2, y + 2, 252, 512 / rows - 4);
        g.strokeStyle = 'rgba(90,55,30,.18)';
        for (let k = 0; k < 6; k++) { g.beginPath(); g.moveTo(x + 6, y + 8 + k * 9); g.bezierCurveTo(x + 80, y + 4 + k * 9, x + 170, y + 14 + k * 9, x + 250, y + 8 + k * 9); g.stroke(); }
      }
    }
    const t = new THREE.CanvasTexture(c);
    t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(W / 1.6, D / 1.6);
    t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
    return t;
  }, [W, D]);
}

/* --------------------------------------------------------- walls with cutaway */
function Wall({ pos, size, normal, color = '#efe9df', children }) {
  const ref = useRef();
  const n = useMemo(() => new THREE.Vector3(...normal), [normal]);
  const c = useMemo(() => new THREE.Vector3(...pos), [pos]);
  const tmp = useMemo(() => new THREE.Vector3(), []);
  // Hide a wall when the camera is on its outer side, so the room reads like a doll's house.
  useFrame(({ camera }) => {
    if (!ref.current) return;
    ref.current.visible = tmp.copy(camera.position).sub(c).dot(n) > -0.05;
  });
  return (
    <group ref={ref}>
      <mesh position={pos} receiveShadow><boxGeometry args={size} /><meshStandardMaterial color={color} roughness={0.95} /></mesh>
      {children}
    </group>
  );
}

/* --------------------------------------------------------- furniture */
const Box = ({ p, s, c, r = 0.7, m = 0, ...rest }) => (
  <mesh position={p} castShadow receiveShadow {...rest}><boxGeometry args={s} /><meshStandardMaterial color={c} roughness={r} metalness={m} /></mesh>
);

function Bed({ w, h, d, color }) {
  return (
    <group>
      <Box p={[0, 0.14, 0]} s={[w, 0.28, d]} c={color} />
      <Box p={[0, 0.38, 0.02]} s={[w - 0.06, 0.2, d - 0.08]} c="#f4f1ea" r={0.95} />
      <Box p={[0, 0.49, 0.35]} s={[w - 0.04, 0.05, d * 0.6]} c="#2f8f86" r={0.95} />
      <Box p={[0, 0.52, -d / 2 + 0.25]} s={[w * 0.6, 0.11, 0.32]} c="#ffffff" r={1} />
      <Box p={[0, 0.55, -d / 2 + 0.03]} s={[w, 0.75, 0.06]} c={color} />
      <Box p={[w / 2 - 0.01, 0.12, 0.25]} s={[0.02, 0.16, 0.7]} c="#6b4430" />
    </group>
  );
}
function Wardrobe({ w, h, d, color }) {
  return (
    <group>
      <Box p={[0, h / 2, 0]} s={[w, h, d]} c={color} />
      <Box p={[0, h / 2, d / 2 + 0.005]} s={[0.012, h - 0.08, 0.01]} c="#5d3b28" />
      <Box p={[-0.06, h / 2, d / 2 + 0.03]} s={[0.02, 0.28, 0.03]} c="#d8d8d8" m={0.8} r={0.3} />
      <Box p={[0.06, h / 2, d / 2 + 0.03]} s={[0.02, 0.28, 0.03]} c="#d8d8d8" m={0.8} r={0.3} />
      <Box p={[0, h - 0.25, d / 2 + 0.005]} s={[w - 0.04, 0.01, 0.01]} c="#5d3b28" />
    </group>
  );
}
function Desk({ w, h, d, color, night }) {
  return (
    <group>
      <Box p={[0, h - 0.02, 0]} s={[w, 0.04, d]} c={color} />
      {[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b], i) => <Box key={i} p={[a * (w / 2 - 0.04), (h - 0.04) / 2, b * (d / 2 - 0.04)]} s={[0.04, h - 0.04, 0.04]} c="#3a3a3a" m={0.5} />)}
      <Box p={[w / 2 - 0.2, h + 0.12, -d / 2 + 0.12]} s={[0.03, 0.24, 0.03]} c="#333" />
      <mesh position={[w / 2 - 0.2, h + 0.26, -d / 2 + 0.17]} rotation={[0.5, 0, 0]}>
        <coneGeometry args={[0.08, 0.1, 20, 1, true]} /><meshStandardMaterial color="#f2c14e" emissive="#ffcf6b" emissiveIntensity={night ? 1.6 : 0.05} side={THREE.DoubleSide} />
      </mesh>
      {night && <pointLight position={[w / 2 - 0.2, h + 0.2, -d / 2 + 0.25]} intensity={1.2} distance={2.2} color="#ffcf8a" />}
      <Box p={[-0.15, h + 0.012, 0]} s={[0.34, 0.02, 0.24]} c="#22262d" m={0.3} r={0.4} />
    </group>
  );
}
function Chair({ w, h, d, color }) {
  return (
    <group>
      <Box p={[0, 0.45, 0]} s={[w, 0.06, d]} c={color} />
      <Box p={[0, 0.72, -d / 2 + 0.03]} s={[w, 0.48, 0.05]} c={color} />
      {[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b], i) => <Box key={i} p={[a * (w / 2 - 0.04), 0.21, b * (d / 2 - 0.04)]} s={[0.03, 0.42, 0.03]} c="#333" m={0.5} />)}
    </group>
  );
}
function SideTable({ w, h, d, color }) {
  return <group><Box p={[0, h / 2, 0]} s={[w, h, d]} c={color} /><Box p={[0, h - 0.12, d / 2 + 0.005]} s={[w - 0.08, 0.13, 0.01]} c="#a37a52" /></group>;
}
const KINDS = { bed: Bed, wardrobe: Wardrobe, desk: Desk, chair: Chair, side: SideTable };

function Furniture({ it, selected, onSelect, layout, night }) {
  const [w, h, d] = it.size;
  const C = KINDS[it.kind];
  const sel = selected === it.id;
  return (
    <group position={[it.pos[0], 0, it.pos[1]]} rotation={[0, it.rot || 0, 0]}
      onClick={e => { e.stopPropagation(); onSelect(sel ? null : it.id); }}
      onPointerOver={e => { e.stopPropagation(); document.body.style.cursor = 'pointer'; }}
      onPointerOut={() => { document.body.style.cursor = ''; }}>
      {layout
        ? <mesh position={[0, 0.012, 0]}><boxGeometry args={[w, 0.02, d]} /><meshBasicMaterial color={sel ? TEAL : '#b9cddc'} transparent opacity={0.85} /><Edges color={sel ? '#1f7f68' : '#5c7385'} /></mesh>
        : <C w={w} h={h} d={d} color={it.color} night={night} />}
      {sel && (
        <>
          {!layout && <mesh position={[0, h / 2, 0]}><boxGeometry args={[w + 0.05, h + 0.05, d + 0.05]} /><meshBasicMaterial color={TEAL} transparent opacity={0.1} depthWrite={false} /><Edges color={TEAL} /></mesh>}
          <Html position={[0, (layout ? 0.05 : h) + 0.25, 0]} center zIndexRange={[20, 0]}>
            <div className="tag3d"><b>{it.name}</b><span>{it.dims}</span></div>
          </Html>
        </>
      )}
      {layout && !sel && (
        <Html position={[0, 0.05, 0]} center zIndexRange={[19, 0]}><div className="lbl3d">{it.name}</div></Html>
      )}
    </group>
  );
}

/* --------------------------------------------------------- fixtures (attached to their walls) */
function WindowFix({ T, night }) {
  const { D, window: win } = T;
  const glass = night ? '#14203a' : '#bfe3f7';
  return (
    <group position={[win.x, 1.55, -D / 2 + 0.05]}>
      <Box p={[0, 0, 0]} s={[win.w + 0.1, 1.3, 0.06]} c="#f7f7f7" />
      <mesh position={[0, 0, 0.035]}><planeGeometry args={[win.w - 0.04, 1.18]} /><meshStandardMaterial color={glass} emissive={glass} emissiveIntensity={night ? 0.3 : 0.55} /></mesh>
      <Box p={[0, 0, 0.045]} s={[0.03, 1.18, 0.02]} c="#f7f7f7" />
      <Box p={[-win.w / 2 - 0.12, -0.05, 0.12]} s={[0.22, 1.6, 0.05]} c="#26315f" r={1} />
      <Box p={[win.w / 2 + 0.12, -0.05, 0.12]} s={[0.22, 1.6, 0.05]} c="#26315f" r={1} />
      <Box p={[0, 0.84, 0.12]} s={[win.w + 0.6, 0.03, 0.03]} c="#888" m={0.7} />
    </group>
  );
}
function AcFix({ T }) {
  return (
    <group position={[T.ac.x, T.H - 0.45, -T.D / 2 + 0.16]}>
      <Box p={[0, 0, 0]} s={[0.9, 0.29, 0.22]} c="#fbfbfb" r={0.4} />
      <Box p={[0, -0.1, 0.105]} s={[0.8, 0.03, 0.02]} c="#d9d9d9" />
    </group>
  );
}
function DoorFix({ T }) {
  const { D, door } = T;
  return (
    <group position={[door.x, 1.05, D / 2 - 0.05]}>
      <Box p={[0, 0, 0]} s={[door.w + 0.1, 2.15, 0.07]} c="#e9e4da" />
      <Box p={[0, -0.02, -0.03]} s={[door.w - 0.04, 2.06, 0.04]} c="#7a4e33" />
      <Box p={[door.w / 2 - 0.12, 0, -0.07]} s={[0.12, 0.03, 0.04]} c="#c9c9c9" m={0.8} />
    </group>
  );
}
function BathFix({ T }) {
  const { W, bath } = T;
  const left = bath.side === 'left';
  return (
    <group position={[left ? -W / 2 + 0.05 : W / 2 - 0.05, 1.02, bath.z]} rotation={[0, left ? Math.PI / 2 : -Math.PI / 2, 0]}>
      <Box p={[0, 0, 0]} s={[bath.w + 0.08, 2.1, 0.07]} c="#e9e4da" />
      <Box p={[0, -0.02, 0.03]} s={[bath.w - 0.04, 2.02, 0.04]} c="#f4f4f4" />
      <Box p={[bath.w / 2 - 0.1, 0, 0.07]} s={[0.1, 0.03, 0.04]} c="#c9c9c9" m={0.8} />
    </group>
  );
}

/* --------------------------------------------------------- camera presets */
export function presetsFor(T) {
  const { W, D, H } = T;
  return {
    overview: { pos: [W * 0.6, H * 2.45, D * 1.3], target: [0, 0.3, -0.15], label: 'Overview' },
    entrance: { pos: [T.door.x * 0.9, 1.6, D / 2 - 0.25], target: [T.window.x * 0.5, 0.9, -D / 2], label: 'Entrance' },
    window: { pos: [T.window.x, 1.55, -D / 2 + 0.35], target: [T.door.x * 0.4, 0.8, D / 2], label: 'From window' },
    top: { pos: [0, Math.max(W, D) * 2.0, 0.001], target: [0, 0, 0], label: 'Top-down' },
  };
}

function CameraRig({ T, view, nonce }) {
  const { camera, controls } = useThree();
  const anim = useRef(null);
  useEffect(() => {
    const p = presetsFor(T)[view];
    if (!p) return;
    anim.current = { from: camera.position.clone(), to: new THREE.Vector3(...p.pos), tFrom: controls ? controls.target.clone() : new THREE.Vector3(), tTo: new THREE.Vector3(...p.target), t: 0 };
  }, [view, T, nonce, controls]);
  useFrame((_, dt) => {
    const a = anim.current; if (!a) return;
    a.t = Math.min(1, a.t + dt / 0.85);
    const k = 1 - Math.pow(1 - a.t, 3);
    camera.position.lerpVectors(a.from, a.to, k);
    if (controls) { controls.target.lerpVectors(a.tFrom, a.tTo, k); controls.update(); }
    else camera.lookAt(a.tTo);
    if (a.t >= 1) anim.current = null;
  });
  return null;
}

function DimLabels({ T }) {
  const { W, D } = T;
  const ft = m => { const i = Math.round(m * 39.37); return `${Math.floor(i / 12)}'${i % 12}"`; };
  return (
    <>
      <Html position={[0, 0.03, D / 2 + 0.25]} center zIndexRange={[18, 0]}><div className="dim3d">↔ {W.toFixed(2)} m · {ft(W)}</div></Html>
      <Html position={[W / 2 + 0.3, 0.03, 0]} center zIndexRange={[18, 0]}><div className="dim3d">↕ {D.toFixed(2)} m · {ft(D)}</div></Html>
    </>
  );
}

/* --------------------------------------------------------- scale reference: an average person (1.70 m) */
export const PERSON = { id: 'person', name: 'Average person', dims: "1.70 m (5' 7\") tall · for scale", note: 'Shown so you can judge the size of the room. Most residents are between 1.55 m and 1.85 m.' };
const PERSON_SPOT = { single: [0.35, 0.75, -0.5], double: [0.2, 0.35, -0.3], triple: [-0.5, 0.45, 0.4] };
function Limb({ p, h, r, c, rot = [0, 0, 0] }) {
  return <mesh position={p} rotation={rot} castShadow><capsuleGeometry args={[r, h, 6, 12]} /><meshStandardMaterial color={c} roughness={0.8} /></mesh>;
}
function Person({ T, selected, onSelect }) {
  const [x, z, ry] = PERSON_SPOT[T.id] || [0, 0.3, 0];
  const sel = selected === 'person';
  const skin = '#c98f6b', shirt = '#2fa785', pants = '#26315f', shoe = '#1c2230';
  return (
    <group position={[x, 0, z]} rotation={[0, ry, 0]}
      onClick={e => { e.stopPropagation(); onSelect(sel ? null : 'person'); }}
      onPointerOver={e => { e.stopPropagation(); document.body.style.cursor = 'pointer'; }}
      onPointerOut={() => { document.body.style.cursor = ''; }}>
      {/* legs + shoes */}
      <Limb p={[-0.09, 0.44, 0]} h={0.66} r={0.065} c={pants} />
      <Limb p={[0.09, 0.44, 0]} h={0.66} r={0.065} c={pants} />
      <mesh position={[-0.09, 0.035, 0.04]} castShadow><boxGeometry args={[0.1, 0.07, 0.24]} /><meshStandardMaterial color={shoe} /></mesh>
      <mesh position={[0.09, 0.035, 0.04]} castShadow><boxGeometry args={[0.1, 0.07, 0.24]} /><meshStandardMaterial color={shoe} /></mesh>
      {/* torso + shoulders */}
      <mesh position={[0, 1.1, 0]} castShadow><capsuleGeometry args={[0.17, 0.36, 6, 16]} /><meshStandardMaterial color={shirt} roughness={0.85} /></mesh>
      {/* arms */}
      <Limb p={[-0.24, 1.08, 0]} h={0.5} r={0.05} c={shirt} rot={[0, 0, 0.08]} />
      <Limb p={[0.24, 1.08, 0]} h={0.5} r={0.05} c={shirt} rot={[0, 0, -0.08]} />
      <mesh position={[-0.265, 0.77, 0]}><sphereGeometry args={[0.045, 12, 12]} /><meshStandardMaterial color={skin} /></mesh>
      <mesh position={[0.265, 0.77, 0]}><sphereGeometry args={[0.045, 12, 12]} /><meshStandardMaterial color={skin} /></mesh>
      {/* neck + head + hair */}
      <mesh position={[0, 1.44, 0]}><cylinderGeometry args={[0.045, 0.05, 0.08, 12]} /><meshStandardMaterial color={skin} /></mesh>
      <mesh position={[0, 1.57, 0]} castShadow><sphereGeometry args={[0.115, 20, 20]} /><meshStandardMaterial color={skin} roughness={0.7} /></mesh>
      <mesh position={[0, 1.615, -0.015]} scale={[1, 0.7, 1]}><sphereGeometry args={[0.12, 20, 20, 0, Math.PI * 2, 0, Math.PI / 2]} /><meshStandardMaterial color="#2b211c" roughness={0.9} /></mesh>
      {sel && (
        <>
          <mesh position={[0, 0.85, 0]}><boxGeometry args={[0.62, 1.74, 0.4]} /><meshBasicMaterial color={TEAL} transparent opacity={0.08} depthWrite={false} /><Edges color={TEAL} /></mesh>
          <Html position={[0, 1.95, 0]} center zIndexRange={[20, 0]}><div className="tag3d"><b>{PERSON.name}</b><span>{PERSON.dims}</span></div></Html>
        </>
      )}
    </group>
  );
}

function Scene({ T, view, nonce, furnished, night, selected, onSelect, person }) {
  const { W, D, H } = T;
  const floor = useFloorTexture(W, D);
  const t = 0.08;
  return (
    <>
      <color attach="background" args={[night ? '#1a2130' : '#eef4f2']} />
      <hemisphereLight args={[night ? '#3a4766' : '#ffffff', night ? '#1a1410' : '#d9c7b0', night ? 0.35 : 0.75]} />
      <ambientLight intensity={night ? 0.22 : 0.35} />
      <directionalLight position={[T.window.x + 1.5, 4.5, -D * 1.6]} intensity={night ? 0.05 : 1.6} castShadow
        shadow-mapSize={[1024, 1024]} shadow-camera-left={-4} shadow-camera-right={4} shadow-camera-top={4} shadow-camera-bottom={-4} shadow-bias={-0.0005} />
      <directionalLight position={[3, 5, 4]} intensity={night ? 0.05 : 0.45} />
      {night && <pointLight position={[0, H - 0.2, 0]} intensity={5} distance={9} decay={1.4} color="#ffd9a0" castShadow />}
      {night && <mesh position={[0, H - 0.05, 0]}><cylinderGeometry args={[0.22, 0.22, 0.04, 32]} /><meshStandardMaterial color="#fff" emissive="#ffe2b0" emissiveIntensity={2} /></mesh>}

      {/* floor + rug */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow onClick={() => onSelect(null)}>
        <planeGeometry args={[W, D]} /><meshStandardMaterial map={floor} roughness={0.8} />
      </mesh>
      {furnished && <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0.1, 0.006, D * 0.12]} receiveShadow><planeGeometry args={[Math.min(1.6, W * 0.4), Math.min(1.1, D * 0.32)]} /><meshStandardMaterial color="#26315f" roughness={1} /></mesh>}
      {/* base under the floor so the doll's house has thickness */}
      <mesh position={[0, -0.06, 0]} receiveShadow><boxGeometry args={[W + 2 * t, 0.12, D + 2 * t]} /><meshStandardMaterial color="#d8d2c8" /></mesh>

      <Wall pos={[0, H / 2, -D / 2 - t / 2]} size={[W + 2 * t, H, t]} normal={[0, 0, 1]}>
        <WindowFix T={T} night={night} /><AcFix T={T} />
        <Box p={[0, 0.04, -D / 2 + 0.005]} s={[W, 0.08, 0.01]} c="#d6cfc2" />
      </Wall>
      <Wall pos={[0, H / 2, D / 2 + t / 2]} size={[W + 2 * t, H, t]} normal={[0, 0, -1]}><DoorFix T={T} /></Wall>
      <Wall pos={[-W / 2 - t / 2, H / 2, 0]} size={[t, H, D]} normal={[1, 0, 0]} color="#e7efe9">{T.bath.side === 'left' && <BathFix T={T} />}</Wall>
      <Wall pos={[W / 2 + t / 2, H / 2, 0]} size={[t, H, D]} normal={[-1, 0, 0]} color="#e7efe9">{T.bath.side !== 'left' && <BathFix T={T} />}</Wall>
      {T.furniture.map(it => <Furniture key={it.id} it={it} selected={selected} onSelect={onSelect} layout={!furnished} night={night} />)}
      {person && furnished && <Person T={T} selected={selected} onSelect={onSelect} />}
      {!furnished && <DimLabels T={T} />}

      <CameraRig T={T} view={view} nonce={nonce} />
      <OrbitControls makeDefault enableDamping dampingFactor={0.08} maxPolarAngle={Math.PI / 2.05} minDistance={0.6} maxDistance={14}
        target={presetsFor(T).overview.target} />
    </>
  );
}

export default function Room3D({ T, view, nonce, furnished, night, selected, onSelect, active, person = true }) {
  const p0 = presetsFor(T).overview;
  return (
    <Canvas shadows dpr={[1, 2]} frameloop={active ? 'always' : 'never'} camera={{ position: p0.pos, fov: 45, near: 0.05, far: 60 }}
      gl={{ antialias: true, preserveDrawingBuffer: true }} onPointerMissed={() => onSelect(null)}>
      <Scene T={T} view={view} nonce={nonce} furnished={furnished} night={night} selected={selected} onSelect={onSelect} person={person} />
    </Canvas>
  );
}
