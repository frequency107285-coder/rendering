import React, {useEffect, useMemo, useState} from 'react';
import {useThree} from '@react-three/fiber';
import {continueRender, delayRender} from 'remotion';
import * as THREE from 'three';
import {Hdri, Sun, useTex} from '../lib/assets';
import {Bird, BirdSpec, DRAKE, DUCK} from '../components/Bird';
import {BrokenCrate, GrassTufts, Ground, Ocean, PalmTree, Rock, Sky, Bush, JungleTree} from '../components/Env';
import {V3, path3, prog, rng} from '../lib/util';
import {makeLabelTexture} from './common';

/** yaw that makes a bird (beak on +x) face the direction (dx, dz) on the ground */
export const yawTo = (dx: number, dz: number) => Math.atan2(-dz, dx);

/** position + heading of something walking along keyframed ground points */
export const along = (t: number, keys: [number, V3][]) => {
  const p = path3(t, keys);
  const a = path3(t - 0.05, keys);
  const b = path3(t + 0.05, keys);
  const moving = Math.hypot(b[0] - a[0], b[2] - a[2]) > 0.0008;
  return {p, yaw: yawTo(b[0] - a[0], b[2] - a[2]), moving};
};

/* ---------------- light + sky ---------------- */

export const DayLight: React.FC<{sunDir?: V3}> = () => (
  <>
    <Hdri file="textures/hdri/blouberg_sunrise_2_1k.hdr" background={false} intensity={0.9} rotation={3.6} />
    <Sky top="#4a86c8" horizon="#f6dcb8" sunDir={[-0.6, 0.25, -1]} sunColor="#ffd9a0" glow={0.8} />
    <fog attach="fog" args={['#e9d9c4', 40, 400]} />
    <Sun pos={[-10, 7, -14]} intensity={2.6} size={9} color="#ffd8a8" />
    <ambientLight intensity={0.12} />
  </>
);

export const DuskLight: React.FC<{dark?: number}> = ({dark = 0}) => (
  <>
    <Hdri file="textures/hdri/venice_sunset_1k.hdr" background={false} intensity={0.45 - 0.15 * dark} rotation={1.2} />
    <Sky top={dark > 0.5 ? '#1a1e3c' : '#2c3566'} horizon="#e8845a" sunDir={[-0.6, 0.12, -1]} sunColor="#ff9a58" glow={0.9} />
    <fog attach="fog" args={['#6b4a58', 14, 200]} />
    <Sun pos={[-9, 3.2, -12]} intensity={2.0 - dark * 0.5} size={9} color="#ff9a58" />
    <ambientLight intensity={0.1} color="#7a86c8" />
  </>
);

export const StormLight: React.FC<{flash: number}> = ({flash}) => (
  <>
    <Hdri file="textures/hdri/quarry_01_1k.hdr" background={false} intensity={0.35 + flash * 1.6} />
    <Sky top="#2b3138" horizon="#6b747c" sunDir={[0, 0.2, -1]} sunColor="#aab4bc" glow={0.1} />
    <fog attach="fog" args={['#59636b', 8, 90]} />
    <Sun pos={[-6, 9, -8]} intensity={0.9 + flash * 4} size={9} color="#c8d4dc" />
    <ambientLight intensity={0.1 + flash * 1.2} color="#bcd0e0" />
  </>
);

/* ---------------- sets ---------------- */

export const Beach: React.FC<{t: number; crate?: boolean; tint?: string; palms?: boolean}> = ({t, crate = true, tint = '#ffffff', palms = true}) => (
  <>
    <Ground tex="sand" size={140} flatR={6} amp={0.45} tint={tint} repeat={14} seed={3} beachZ={-2.6} />
    <Ocean t={t} y={-0.12} />
    {crate && <BrokenCrate position={[0.05, 0, -1.05]} rotation={[0, 0.25, 0]} />}
    {palms && (
      <>
        <PalmTree position={[-4.2, 0, -1.2]} h={6.5} lean={0.3} rotY={0.4} t={t} />
        <PalmTree position={[5.0, 0, -0.6]} h={7.2} lean={0.35} rotY={2.6} t={t} />
        <PalmTree position={[-7.5, 0, 3.0]} h={5.8} lean={0.2} rotY={-0.5} t={t} />
        <PalmTree position={[9, 0, 4]} h={6.2} lean={0.3} rotY={3.2} t={t} />
        <PalmTree position={[-2.2, 0, -4.5]} h={5.5} lean={0.3} rotY={1.4} t={t} />
      </>
    )}
    <Rock position={[2.3, 0.05, 0.9]} s={0.28} seed={41} />
    <Rock position={[-2.0, 0.05, -0.2]} s={0.2} seed={42} />
  </>
);

const FOREST_TREES = (() => {
  const r = rng(2);
  const count = 26;
  return Array.from({length: count}).map((_, i) => {
    const a = (i / count) * Math.PI * 2 + r() * 0.2;
    const d = 8 + r() * 16;
    return {p: [Math.cos(a) * d, 0, Math.sin(a) * d] as V3, h: 7 + r() * 6, s: i + 20};
  });
})();

export const ForestSet: React.FC = () => (
  <>
    <Hdri file="textures/hdri/spruit_sunrise_1k.hdr" intensity={0.8} blur={0.05} rotation={1.2} />
    <Sun pos={[-9, 14, 8]} intensity={2.6} size={14} />
    <Ground size={160} flatR={7} amp={1.6} tint="#cfe0b0" repeat={40} />
    <GrassTufts count={3000} area={26} clearR={0.4} h={0.14} />
    {FOREST_TREES.map((it, i) => (
      <JungleTree key={i} position={it.p} h={it.h} seed={it.s} />
    ))}
    <Bush position={[-3.5, 0, -2.5]} s={1.4} seed={3} />
    <Bush position={[4.2, 0, -3.2]} s={1.1} seed={5} />
    <Bush position={[-5.5, 0, 1.5]} s={1.2} seed={8} />
    <Rock position={[2.8, 0.1, -1.8]} s={0.5} seed={2} />
    <Rock position={[-2.4, 0.1, -1.2]} s={0.35} seed={6} />
  </>
);

/* ---------------- props ---------------- */

/** a 1.1 m child, for scale */
export const Child: React.FC<{position: V3; rotY?: number; wave?: number}> = ({position, rotY = 0, wave = 0}) => (
  <group position={position} rotation={[0, rotY, 0]}>
    {[-0.055, 0.055].map((z, i) => (
      <group key={i}>
        <mesh position={[0, 0.25, z]} castShadow>
          <cylinderGeometry args={[0.036, 0.04, 0.5, 10]} />
          <meshStandardMaterial color="#e2b48c" roughness={0.7} />
        </mesh>
        <mesh position={[0.03, 0.025, z]} castShadow>
          <boxGeometry args={[0.15, 0.05, 0.07]} />
          <meshStandardMaterial color="#f2f2f0" roughness={0.7} />
        </mesh>
      </group>
    ))}
    <mesh position={[0, 0.52, 0]} castShadow>
      <cylinderGeometry args={[0.1, 0.105, 0.14, 14]} />
      <meshStandardMaterial color="#2e4a86" roughness={0.85} />
    </mesh>
    <mesh position={[0, 0.74, 0]} castShadow>
      <cylinderGeometry args={[0.1, 0.11, 0.3, 14]} />
      <meshStandardMaterial color="#f2682a" roughness={0.85} />
    </mesh>
    {[-1, 1].map((s) => (
      <mesh key={s} position={[0, 0.76, s * 0.15]} rotation={[s * (0.12 + (s === 1 ? wave : 0)), 0, 0]} castShadow>
        <cylinderGeometry args={[0.028, 0.026, 0.34, 8]} />
        <meshStandardMaterial color="#e2b48c" roughness={0.7} />
      </mesh>
    ))}
    <mesh position={[0, 1.0, 0]} castShadow>
      <sphereGeometry args={[0.1, 20, 16]} />
      <meshStandardMaterial color="#e2b48c" roughness={0.7} />
    </mesh>
    <mesh position={[-0.015, 1.03, 0]} scale={[1, 0.8, 1]} castShadow>
      <sphereGeometry args={[0.105, 20, 12, 0, Math.PI * 2, 0, Math.PI * 0.55]} />
      <meshStandardMaterial color="#2a1a10" roughness={0.9} />
    </mesh>
  </group>
);

/** vertical gauge pole with a label on top */
export const Pole: React.FC<{position: V3; h: number; label: string; show: number; color?: string}> = ({position, h, label, show, color = '#ffd23a'}) => {
  const [handle] = useState(() => delayRender('pole font'));
  const [tex, setTex] = useState<THREE.Texture | null>(null);
  useEffect(() => {
    const done = () => {
      setTex(makeLabelTexture(label, color));
      continueRender(handle);
    };
    document.fonts.load("150px 'Lilita One'").then(done, done);
  }, [handle, label, color]);
  const hh = h * show;
  return (
    <group position={position}>
      <mesh position={[0, hh / 2, 0]} castShadow>
        <cylinderGeometry args={[0.012, 0.012, Math.max(0.001, hh), 8]} />
        <meshStandardMaterial color={color} emissive="#ffb400" emissiveIntensity={0.5} />
      </mesh>
      {[0.5, 1, 1.5].map((m) =>
        m <= hh + 0.001 ? (
          <mesh key={m} position={[0, m, 0]}>
            <boxGeometry args={[0.12, 0.012, 0.012]} />
            <meshStandardMaterial color={color} emissive="#ffb400" emissiveIntensity={0.5} />
          </mesh>
        ) : null,
      )}
      {show > 0.98 && tex && (
        <sprite position={[0, h + 0.17, 0]} scale={[0.5, 0.25, 1]}>
          <spriteMaterial map={tex} transparent depthTest={false} />
        </sprite>
      )}
    </group>
  );
};

export const Rain: React.FC<{t: number; center?: V3}> = ({t, center = [0, 0, 0]}) => {
  const N = 450;
  const mesh = useMemo(() => {
    const m = new THREE.InstancedMesh(new THREE.BoxGeometry(0.006, 0.4, 0.006), new THREE.MeshBasicMaterial({color: '#d4e6f2', transparent: true, opacity: 0.45}), N);
    m.frustumCulled = false;
    return m;
  }, []);
  const r = rng(5);
  const o = new THREE.Object3D();
  for (let i = 0; i < N; i++) {
    const x = (r() - 0.5) * 9, z = (r() - 0.5) * 8, ph = r(), sp = 9 + r() * 3;
    const y = 4.5 - ((ph * 4.5 + t * sp) % 4.5);
    o.position.set(center[0] + x - (4.5 - y) * 0.25, y, center[2] + z);
    o.rotation.set(0, 0, 0.25);
    o.updateMatrix();
    mesh.setMatrixAt(i, o.matrix);
  }
  mesh.instanceMatrix.needsUpdate = true;
  return <primitive object={mesh} />;
};

/* ---------------- underwater ---------------- */

export const Underwater: React.FC<{t: number; floorY: number}> = ({t, floorY}) => {
  const scene = useThree((s) => s.scene);
  scene.background = new THREE.Color('#2a8fc0');
  scene.fog = new THREE.FogExp2('#2a8fc0', 0.085);
  scene.environmentIntensity = 0.7;
  const n = useTex('textures/water/waternormals.jpg', 12, false);
  n.offset.set(t * 0.03, t * 0.02);
  const kelp = useMemo(() => {
    const r = rng(8);
    return Array.from({length: 16}).map(() => ({x: -4 + r() * 8, z: -3.5 - r() * 3, h: 1.4 + r() * 1.6, ph: r() * 6}));
  }, []);
  return (
    <>
      <Hdri file="textures/hdri/quarry_01_1k.hdr" background={false} intensity={0.8} />
      <directionalLight position={[2, 20, 4]} intensity={2.4} color="#bfefff" castShadow shadow-mapSize={[2048, 2048]} shadow-camera-left={-6} shadow-camera-right={6} shadow-camera-top={6} shadow-camera-bottom={-6} shadow-camera-far={60} />
      <ambientLight intensity={0.3} color="#7fc7ff" />
      <group position={[0, floorY, 0]}>
        <Ground tex="sand" size={60} flatR={9} amp={0.5} repeat={14} tint="#d8f0ee" seed={5} />
        <Rock position={[-3.2, 0, -1.5]} s={0.6} seed={11} />
        <Rock position={[3.4, 0, -2.2]} s={0.45} seed={12} />
        <Rock position={[0.6, 0, -3.6]} s={0.8} seed={13} />
        {kelp.map((k, i) => (
          <mesh key={i} position={[k.x + Math.sin(t * 0.8 + k.ph) * 0.12, k.h / 2, k.z]} rotation={[0, 0, Math.sin(t * 0.8 + k.ph) * 0.1]}>
            <cylinderGeometry args={[0.015, 0.035, k.h, 6]} />
            <meshStandardMaterial color="#3a7a3a" roughness={0.8} />
          </mesh>
        ))}
      </group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]}>
        <planeGeometry args={[200, 200]} />
        <meshStandardMaterial color="#9fe8ff" emissive="#5ccff5" emissiveIntensity={0.9} normalMap={n} roughness={0.1} side={THREE.DoubleSide} transparent opacity={0.9} />
      </mesh>
    </>
  );
};

export const Bubbles: React.FC<{t: number; origin: V3; n?: number; h?: number; rate?: number; spread?: number}> = ({t, origin, n = 40, h = 2.6, rate = 0.5, spread = 0.12}) => {
  const mesh = useMemo(() => {
    const m = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 10, 8), new THREE.MeshStandardMaterial({color: '#dff6ff', roughness: 0.05, transparent: true, opacity: 0.55}), n);
    m.frustumCulled = false;
    return m;
  }, [n]);
  const r = rng(13);
  const o = new THREE.Object3D();
  for (let i = 0; i < n; i++) {
    const age = (t * rate + r()) % 1;
    const s0 = 0.008 + r() * 0.022, ox = (r() - 0.5) * spread, oz = (r() - 0.5) * spread, wob = r() * 6;
    o.position.set(origin[0] + ox + Math.sin(age * 9 + wob) * 0.03, origin[1] + age * h, origin[2] + oz);
    o.scale.setScalar(s0 * (0.6 + age * 0.9));
    o.updateMatrix();
    mesh.setMatrixAt(i, o.matrix);
  }
  mesh.instanceMatrix.needsUpdate = true;
  return <primitive object={mesh} />;
};

/** a mussel that cracks open (crack 0 → 1) with flying shards */
export const Mussel: React.FC<{position: V3; rotY?: number; crack?: number; s?: number}> = ({position, rotY = 0, crack = 0, s = 1}) => {
  const shards = useMemo(() => {
    const r = rng(position[0] * 100 + 7);
    return Array.from({length: 7}).map(() => ({a: r() * Math.PI * 2, sp: 0.1 + r() * 0.16, up: 0.05 + r() * 0.12, sz: 0.012 + r() * 0.014}));
  }, [position[0]]);
  const open = crack > 0;
  return (
    <group position={position} rotation={[0, rotY, 0]} scale={s}>
      {!open && (
        <mesh position={[0, 0.03, 0]} scale={[0.085, 0.036, 0.052]} castShadow>
          <sphereGeometry args={[1, 18, 12]} />
          <meshStandardMaterial color="#1d2a44" roughness={0.35} metalness={0.1} />
        </mesh>
      )}
      {open && (
        <>
          <mesh position={[0, 0.03, 0]} scale={[0.04, 0.025, 0.03]}>
            <sphereGeometry args={[1, 12, 8]} />
            <meshStandardMaterial color="#f0a15a" roughness={0.6} emissive="#a05a20" emissiveIntensity={0.3} />
          </mesh>
          {[-1, 1].map((sd) => (
            <mesh key={sd} position={[0, 0.03 + crack * 0.02, sd * (0.02 + crack * 0.05)]} rotation={[sd * crack * 0.8, 0, 0]} scale={[0.085, 0.012, 0.03]} castShadow>
              <sphereGeometry args={[1, 14, 8]} />
              <meshStandardMaterial color="#1d2a44" roughness={0.35} />
            </mesh>
          ))}
          {shards.map((sh, i) => (
            <mesh key={i} position={[Math.cos(sh.a) * sh.sp * crack * 1.6, 0.04 + sh.up * crack - crack * crack * 0.04, Math.sin(sh.a) * sh.sp * crack * 1.6]} rotation={[sh.a * 3 * crack, sh.a, crack * 4]} scale={[sh.sz, sh.sz * 0.25, sh.sz * 0.7]}>
              <boxGeometry args={[1, 1, 1]} />
              <meshStandardMaterial color="#26385a" roughness={0.4} />
            </mesh>
          ))}
        </>
      )}
    </group>
  );
};

/* ---------------- crowd ---------------- */

export const FoodPile: React.FC<{position: V3}> = ({position}) => {
  const r = rng(31);
  return (
    <group position={position}>
      <mesh position={[0, 0.03, 0]} scale={[0.34, 0.09, 0.3]} castShadow receiveShadow>
        <sphereGeometry args={[1, 20, 12]} />
        <meshStandardMaterial color="#a8854a" roughness={1} />
      </mesh>
      {Array.from({length: 26}).map((_, i) => {
        const a = r() * 6.28, d = r() * 0.3;
        return (
          <mesh key={i} position={[Math.cos(a) * d, 0.075 + r() * 0.03, Math.sin(a) * d * 0.9]} castShadow>
            <sphereGeometry args={[0.018 + r() * 0.01, 8, 6]} />
            <meshStandardMaterial color={['#c8321e', '#e8b020', '#7a3a8a', '#6a9a2a'][i % 4]} roughness={0.5} />
          </mesh>
        );
      })}
    </group>
  );
};

export const Flock: React.FC<{t: number; n: number; center: V3; inner: number; outer: number; skip?: number; feathered?: number; scatter?: number}> = ({t, n, center, inner, outer, skip = -1, feathered = 9, scatter = 0}) => (
  <>
    {Array.from({length: n}).map((_, i) => {
      if (i === skip) return null;
      const h = (Math.sin(i * 12.9898) * 43758.5453) % 1;
      const a = i * 2.39996;
      const rr = inner + (outer - inner) * Math.sqrt((i + 0.5) / n);
      const jx = Math.sin(t * (1.3 + Math.abs(h)) + i) * 0.07, jz = Math.cos(t * (1.1 + Math.abs(h)) + i * 2) * 0.07;
      const x = center[0] + Math.cos(a) * rr * (1 + scatter) + jx;
      const z = center[2] + Math.sin(a) * rr * 0.85 * (1 + scatter) + jz;
      const base: BirdSpec = i % 2 ? DUCK : DRAKE;
      const spec: BirdSpec = base;
      const yaw = yawTo(center[0] - x, center[2] - z) + Math.sin(t * 2 + i) * 0.12;
      const squabble = Math.sin(t * 0.9 + i * 1.7) > 0.9;
      return (
        <Bird
          key={i}
          spec={spec}
          scale={0.92 + (Math.abs(h) % 0.2)}
          position={[x, 0, z]}
          rotation={[0, yaw, 0]}
          pose={{t: t + i * 0.37, headPitch: 0.5 + 0.55 * Math.sin(t * (5 + (i % 3)) + i), beakOpen: squabble ? 0.8 : 0, flap: squabble ? 1 : 0, flapRate: 6, bob: 0.01 * Math.sin(t * 7 + i)}}
        />
      );
    })}
  </>
);

export {prog};
