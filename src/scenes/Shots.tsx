import React from 'react';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import {Stage} from './common';
import {Cam} from '../lib/Cam';
import {Bird, DRAKE, DUCK, FANG_DUCK, MOA_DUCK, REEF_DIVER, BirdSpec, lerpSpec} from '../components/Bird';
import {Rock} from '../components/Env';
import {V3, lerp, path1, path3, prog, smooth} from '../lib/util';
import {
  Beach, Bubbles, Child, DayLight, DuskLight, Flock, FoodPile, ForestSet, Mussel, Rain, StormLight, Underwater, along, yawTo,
} from './world';
import {Aerial, beachPt} from './Aerial';
import {BrokenCrate, Ocean} from '../components/Env';

export type P = {from: number};
const useT = (from: number) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = f / fps;
  return {t, T: from + t};
};
const C: React.FC<{t: number; pos: [number, V3][]; tgt: [number, V3][]; fov?: number; shake?: number}> = ({t, pos, tgt, fov = 50, shake = 0}) => (
  <Cam t={t} pos={path3(t, pos)} target={path3(t, tgt)} fov={fov} shake={shake} />
);
const peck = (t: number, k = 6, ph = 0) => 0.55 + 0.55 * Math.max(0, Math.sin(t * k + ph));

/* ===== HOOK ===== */

/** 0 – 2.45  "One duck grows taller than a child." */
export const SA: React.FC<P> = ({from}) => {
  const {t} = useT(from);
  return (
    <Stage>
      <ForestSet />
      <Bird spec={MOA_DUCK} scale={1.1} position={[-0.95 + t * 0.2, 0, 0]} rotation={[0, 0, 0]} pose={{t, walk: 0.6, walkRate: 0.6, headPitch: Math.sin(t * 1.3) * 0.12, bob: Math.sin(t * 2) * 0.006}} />
      <Child position={[0.55, 0, 0.1]} rotY={Math.PI} />
      <C t={t} pos={[[0, [-0.35, 0.8, 5.1]], [2.45, [-0.15, 0.95, 4.8]]]} tgt={[[0, [-0.25, 1.05, 0]], [2.45, [-0.05, 1.05, 0]]]} />
    </Stage>
  );
};

const FLOOR = -2.4;
/** 2.45 – 4.55  "One dives for shellfish."  */
export const SB: React.FC<P> = ({from}) => {
  const {t, T} = useT(from);
  const x = lerp(-1.1, -0.1, smooth(t / 0.8));
  const y = lerp(FLOOR + 1.8, FLOOR, smooth(t / 0.8));
  const diving = 1 - smooth((t - 0.4) / 0.5);
  const crack = prog(T, 3.95, 4.4);
  const bite = T > 3.7 && T < 3.95 ? 0.9 : T < 3.7 ? 0.5 + 0.5 * Math.sin(t * 9) : 0;
  return (
    <Stage exposure={1.05}>
      <Underwater t={t} floorY={FLOOR} />
      <Mussel position={[0.45, FLOOR, 0.05]} rotY={0.4} crack={crack} />
      <Mussel position={[0.62, FLOOR, -0.18]} rotY={1.1} s={0.9} />
      <Mussel position={[0.3, FLOOR, -0.28]} rotY={2.0} s={0.8} />
      <Bird spec={REEF_DIVER} position={[x, y, 0]} pose={{t, flap: 0.3 + 0.7 * diving, flapRate: 1.6, bodyPitch: 0.5 + 0.4 * diving, legTrail: 1.2, headPitch: 0.25 + 0.2 * (1 - diving), beakOpen: bite, bob: 0}} />
      <Bubbles t={t} origin={[x - 0.2, y + 0.2, 0]} />
      <C t={t} pos={[[0, [0.1, FLOOR + 0.5, 3.6]], [2.1, [0.25, FLOOR + 0.45, 3.3]]]} tgt={[[0, [0, FLOOR + 0.95, 0]], [2.1, [0.2, FLOOR + 0.85, 0]]]} />
    </Stage>
  );
};

/** 4.55 – 6.28  "One hunts its own cousins." */
export const SC: React.FC<P> = ({from}) => {
  const {t} = useT(from);
  const fx = -1.5 + t * 1.8;
  const dx = -0.1 + t * 1.3;
  const lunge = prog(t, 1.2, 1.6) * (1 - prog(t, 1.65, 1.8));
  return (
    <Stage exposure={0.95}>
      <DuskLight dark={0.4} />
      <Beach t={t} crate={false} tint="#d8c8c4" />
      <Bird spec={DUCK} position={[dx, 0, 0.05]} rotation={[0, 0, 0]} pose={{t, walk: 1, walkRate: 4.5, flap: 0.8, flapRate: 6, headPitch: -0.15}} />
      <Bird spec={FANG_DUCK} position={[fx, 0, 0.05]} rotation={[0, 0, 0]} pose={{t, walk: 1, walkRate: 3.4, neckExtra: lunge * 0.5, headPitch: -lunge * 0.4, beakOpen: lunge, bodyPitch: -lunge * 0.15}} />
      <C t={t} pos={[[0, [0.1, 0.6, 4.4]], [1.73, [1.5, 0.6, 4.2]]]} tgt={[[0, [0.1, 0.55, 0]], [1.73, [1.4, 0.55, 0]]]} shake={0.01} />
    </Stage>
  );
};

/** 6.28 – 10.45  "All of them come from just two ducks. One drake. One hen." */
export const SD: React.FC<P> = ({from}) => {
  const {t, T} = useT(from);
  const drake = prog(T, 8.4, 8.6) * (1 - prog(T, 9.1, 9.3));
  const hen = prog(T, 9.45, 9.65) * (1 - prog(T, 10.15, 10.35));
  return (
    <Stage>
      <DayLight />
      <Beach t={t} />
      <Bird spec={DUCK} position={[-0.42, 0, 0.25]} rotation={[0, -0.1, 0]} pose={{t, headPitch: (1 - hen) * (0.3 + 0.2 * Math.sin(t * 2.2)) - hen * 0.25, beakOpen: hen * (0.5 + 0.5 * Math.sin(t * 24)), bob: Math.sin(t * 2) * 0.004}} />
      <Bird spec={DRAKE} position={[0.5, 0, 0.25]} rotation={[0, Math.PI + 0.1, 0]} pose={{t, headPitch: (1 - drake) * (0.2 + 0.2 * Math.sin(t * 1.7)) - drake * 0.3, beakOpen: drake * (0.5 + 0.5 * Math.sin(t * 24)), flap: drake > 0.4 ? 0.8 : 0, flapRate: 4.5, bodyPitch: -drake * 0.12}} />
      <C
        t={t}
        pos={[[0, [0.2, 0.9, 3.9]], [1.9, [0.1, 0.8, 3.3]], [2.0, [0.1, 0.8, 3.3]], [2.3, [0.5, 0.6, 2.4]], [3.0, [0.5, 0.6, 2.4]], [3.3, [-0.45, 0.6, 2.4]], [4.2, [-0.4, 0.65, 2.7]]]}
        tgt={[[0, [0, 0.3, 0]], [2.0, [0.05, 0.3, 0.15]], [2.3, [0.5, 0.25, 0.25]], [3.0, [0.5, 0.25, 0.25]], [3.3, [-0.45, 0.25, 0.25]], [4.2, [-0.4, 0.27, 0.25]]]}
      />
    </Stage>
  );
};

/** 10.45 – 12.36  "...on an island for 50 million years." */
export const SE: React.FC<P> = ({from}) => {
  const {t} = useT(from);
  return (
    <Aerial t={t} dur={1.9}>
      <Bird spec={DUCK} position={beachPt(-0.42, 0.25)} rotation={[0, -0.1, 0]} pose={{t, headPitch: 0.3 + 0.2 * Math.sin(t * 5)}} />
      <Bird spec={DRAKE} position={beachPt(0.5, 0.25)} rotation={[0, Math.PI + 0.1, 0]} pose={{t, headPitch: Math.sin(t * 1.7) * 0.08}} />
    </Aerial>
  );
};

/* ===== ARRIVAL ===== */

/** 12.36 – 14.40  "A storm drops them on an empty island." */
export const SF: React.FC<P> = ({from}) => {
  const {t, T} = useT(from);
  const flash = Math.max(0, 1 - Math.abs(T - 13.3) * 8) + Math.max(0, 1 - Math.abs(T - 13.75) * 12) * 0.7;
  const roll = Math.sin(t * 1.5) * 0.07;
  return (
    <Stage exposure={0.95}>
      <StormLight flash={flash} />
      <Ocean t={t * 4} y={-0.15} color="#27363f" repeat={80} size={400} />
      <Rain t={t} center={[0, 0, 0]} />
      <group position={[0, Math.sin(t * 1.9) * 0.1 - 0.02, 0]} rotation={[roll, 0, Math.sin(t * 1.2) * 0.06]}>
        <BrokenCrate position={[0, 0, 0]} rotation={[0, 0.25, 0]} />
        <Bird spec={DUCK} position={[-0.25, 0.06, -0.05]} rotation={[0, 0.5, 0]} pose={{t, headPitch: 0.1, bob: Math.sin(t * 3) * 0.005}} />
        <Bird spec={DRAKE} position={[0.2, 0.06, 0.05]} rotation={[0, Math.PI - 0.5, 0]} pose={{t, headPitch: 0.15, bob: Math.sin(t * 3 + 1) * 0.005}} />
      </group>
      <C t={t} pos={[[0, [1.9, 1.0, 3.4]], [2.04, [-1.2, 1.15, 3.2]]]} tgt={[[0, [0, 0.35, 0]], [2.04, [0, 0.4, 0]]]} shake={0.012} />
    </Stage>
  );
};

/** 14.40 – 18.30  "No hunters. Plenty of food." */
export const SG: React.FC<P> = ({from}) => {
  const {t} = useT(from);
  const a = along(t, [[0, [-0.25, 0, -0.9]], [2.4, [-0.75, 0, 0.55]], [3.9, [-0.75, 0, 0.55]]]);
  const b = along(t, [[0, [0.25, 0, -0.9]], [2.4, [0.35, 0, 0.7]], [3.9, [0.35, 0, 0.7]]]);
  const eat = prog(t, 2.2, 2.6);
  return (
    <Stage>
      <DayLight />
      <Beach t={t} />
      <FoodPile position={[0, 0, 0.62]} />
      <Bird spec={DUCK} position={a.p} rotation={[0, t < 2.4 ? a.yaw : yawTo(0.75, 0.07), 0]} pose={{t, walk: a.moving ? 0.8 : 0, walkRate: 2.4, headPitch: eat * peck(t, 6.5) + (1 - eat) * 0.1}} />
      <Bird spec={DRAKE} position={b.p} rotation={[0, t < 2.4 ? b.yaw : yawTo(-0.35, -0.08), 0]} pose={{t, walk: b.moving ? 0.8 : 0, walkRate: 2.4, headPitch: eat * peck(t, 5.6, 1) + (1 - eat) * 0.1}} />
      <C t={t} pos={[[0, [4.8, 3.8, 7.5]], [1.7, [0.6, 3.0, 7.0]], [2.9, [0.15, 0.9, 3.9]], [3.9, [0.1, 0.85, 3.7]]]} tgt={[[0, [-1, 0.3, -3]], [1.7, [0, 0.4, -1]], [2.9, [0, 0.45, 0.4]], [3.9, [0, 0.45, 0.5]]]} />
    </Stage>
  );
};

/** 18.30 – 22.15  "Thousands of ducks now fight for the same food. You see, the winner eats something different." */
export const SH: React.FC<P> = ({from}) => {
  const {t} = useT(from);
  const w = along(t, [[0, [-0.95, 0, 0.55]], [1.9, [-0.95, 0, 0.55]], [3.85, [-3.4, 0, 1.4]]]);
  return (
    <Stage>
      <DayLight />
      <Beach t={t} crate={false} />
      <FoodPile position={[0, 0, 0]} />
      <Flock t={t} n={26} center={[0, 0, 0]} inner={0.55} outer={2.3} feathered={8} />
      <Bird spec={DUCK} scale={1.04} position={w.p} rotation={[0, t < 1.9 ? yawTo(0.95, -0.55) : w.yaw, 0]} pose={{t, walk: w.moving ? 0.9 : 0, walkRate: 2.6, headPitch: t < 1.9 ? peck(t, 6, 2) : 0.0}} />
      <C t={t} pos={[[0, [0.9, 2.3, 4.6]], [1.8, [0.3, 1.7, 3.9]], [3.85, [-1.8, 1.2, 4.5]]]} tgt={[[0, [0, 0.2, 0]], [1.8, [-0.2, 0.2, 0]], [3.85, [-2.3, 0.3, 0.8]]]} />
    </Stage>
  );
};

/* ===== FOREST BRANCH ===== */

/** 22.15 – 25.10  "Some stay in the forest." */
export const SI1: React.FC<P> = ({from}) => {
  const {t} = useT(from);
  return (
    <Stage>
      <ForestSet />
      {[0, 1, 2, 3, 4].map((i) => (
        <Bird
          key={i}
          spec={i % 2 ? DRAKE : DUCK}
          position={[-1.4 + i * 0.75 + t * 0.22, 0, -0.5 + (i % 2) * 0.55 + (i === 3 ? 0.4 : 0)]}
          rotation={[0, i === 2 ? 0.5 : 0.1 * (i - 2), 0]}
          pose={{t: t + i, walk: 0.6, walkRate: 2.2, headPitch: peck(t, 5 + i * 0.4, i)}}
        />
      ))}
      <C t={t} pos={[[0, [-1.4, 0.6, 3.6]], [2.95, [0.5, 0.7, 3.6]]]} tgt={[[0, [-0.9, 0.3, 0]], [2.95, [0.9, 0.3, 0]]]} />
    </Stage>
  );
};

/** 25.10 – 28.90  "No hunters, so they stop flying. Legs grow." */
export const SI2: React.FC<P> = ({from}) => {
  const {t, T} = useT(from);
  const k = prog(T, 26.85, 28.75);
  const flapOn = T < 26.4 ? 1 - prog(T, 25.9, 26.4) : 0;
  const hop = flapOn > 0.3 ? Math.max(0, Math.sin(t * 9)) * 0.06 : 0;
  const spec: BirdSpec = {...lerpSpec(DUCK, MOA_DUCK, k), wing: k < 0.85 ? 'chicken' : 'stub'};
  return (
    <Stage>
      <ForestSet />
      <Bird spec={spec} scale={1 + 0.1 * k} position={[0, hop, 0]} rotation={[0, 0, 0]} pose={{t, flap: flapOn, flapRate: 5, headPitch: flapOn > 0 ? -0.1 : 0.15 + Math.sin(t * 1.4) * 0.12, bob: Math.sin(t * 2.2) * 0.004}} />
      <C t={t} pos={[[0, [0.3, 0.35, 1.8]], [1.7, [0.4, 0.4, 2.0]], [3.8, [0.9, 0.9, 5.2]]]} tgt={[[0, [0, 0.15, 0]], [1.7, [0, 0.15, 0]], [3.8, [0, 0.6, 0]]]} />
    </Stage>
  );
};

/** 28.90 – 33.20  "Meet the Moa Duck. Taller than a child. Real proof: Hawaii's giant flightless ducks." */
export const SI3: React.FC<P> = ({from}) => {
  const {t, T} = useT(from);
  const call = prog(T, 29.0, 29.2) * (1 - prog(T, 29.8, 30.0));
  const cx = lerp(3.2, 1.25, smooth((t - 0.9) / 1.0));
  return (
    <Stage>
      <ForestSet />
      <Bird spec={MOA_DUCK} scale={1.1} position={[-0.2, 0, 0]} rotation={[0, 0, 0]} pose={{t, walk: 0, headPitch: -call * 0.5 + Math.sin(t * 1.2) * 0.1, beakOpen: call * (0.6 + 0.4 * Math.sin(t * 22)), bodyPitch: -call * 0.06, bob: Math.sin(t * 2) * 0.006}} />
      <Child position={[cx, 0, 0.1]} rotY={Math.PI} wave={prog(T, 30.4, 30.7) * Math.sin(t * 9) * 0.5} />
      <C t={t} pos={[[0, [1.3, 0.9, 2.6]], [1.2, [1.5, 0.95, 3.0]], [2.3, [0.8, 0.85, 4.3]], [4.3, [0.9, 0.85, 4.6]]]} tgt={[[0, [0, 0.8, 0]], [1.2, [0.1, 0.8, 0]], [2.3, [0.5, 0.7, 0]], [4.3, [0.5, 0.7, 0]]]} />
    </Stage>
  );
};

/* ===== SEA BRANCH ===== */

const groundY = (z: number) => (z < -2.6 ? -(-2.6 - z) * 0.09 : 0);
const swimY = (z: number) => {
  if (z > -3.0) return groundY(z);
  return lerp(groundY(-3.0), -0.2, smooth((-3.0 - z) / 1.0));
};

/** 33.20 – 36.30  "Others take to the sea. Meet the Reef Diver." */
export const SJ1: React.FC<P> = ({from}) => {
  const {t} = useT(from);
  const zc = path1(t, [[0, -2.2], [3.1, -4.6]]);
  const swimmers: {x: number; z0: number; delay: number; spec: BirdSpec}[] = [
    {x: -0.8, z0: -1.0, delay: 0.0, spec: DUCK},
    {x: -0.2, z0: -0.7, delay: 0.25, spec: DRAKE},
    {x: 0.4, z0: -1.1, delay: 0.1, spec: DUCK},
  ];
  const reef = along(t, [[0, [0.9, 0, -0.9]], [3.1, [0.9, 0, -5.9]]]);
  const dive = prog(t, 2.35, 3.1);
  return (
    <Stage>
      <DayLight />
      <Beach t={t} crate={false} palms={false} />
      {swimmers.map((s, i) => {
        const z = s.z0 - Math.max(0, t - s.delay) * 1.45;
        return (
          <Bird key={i} spec={s.spec} position={[s.x, swimY(z), z]} rotation={[0, yawTo(0, -1), 0]} pose={{t: t + i, walk: z > -3.2 ? 0.8 : 0.2, walkRate: 2.4, headPitch: 0.1 + Math.sin(t * 2 + i) * 0.1}} />
        );
      })}
      {(() => {
        const z = reef.p[2];
        const y = swimY(z) - dive * 0.6;
        return <Bird spec={REEF_DIVER} position={[reef.p[0], y, z]} rotation={[0, yawTo(0, -1), 0]} pose={{t, walk: z > -3.2 ? 0.8 : 0.2, walkRate: 2.4, bodyPitch: dive * 1.1, headPitch: dive * 0.3 + 0.1}} />;
      })()}
      <C t={t} pos={[[0, [4.8, 0.7, zc]], [3.1, [4.8, 0.65, zc]]]} tgt={[[0, [0.1, 0.45, zc]], [3.1, [0.1, 0.3, zc]]]} />
    </Stage>
  );
};

/** 36.30 – 40.25  "Its bill crushes shellfish. Real proof: eider ducks." */
export const SJ2: React.FC<P> = ({from}) => {
  const {t, T} = useT(from);
  const x = lerp(-0.9, -0.1, smooth(t / 0.9)) + smooth((t - 1.4) / 0.9) * 0.45;
  const y = lerp(-0.8, FLOOR, smooth(t / 0.8));
  const dive = 1 - smooth((t - 0.5) / 0.4);
  const crack1 = prog(T, 37.0, 37.5);
  const crack2 = prog(T, 38.7, 39.2);
  const snap = (T > 36.85 && T < 37.05) || (T > 38.55 && T < 38.75) ? 0 : 0.6 + 0.4 * Math.sin(t * 10);
  return (
    <Stage exposure={1.05}>
      <Underwater t={t} floorY={FLOOR} />
      <Mussel position={[0.45, FLOOR, 0.05]} rotY={0.4} crack={crack1} />
      <Mussel position={[0.95, FLOOR, -0.05]} rotY={1.4} crack={crack2} />
      <Mussel position={[0.7, FLOOR, -0.3]} rotY={2.0} s={0.85} />
      <Mussel position={[1.2, FLOOR, 0.2]} rotY={0.8} s={0.9} />
      <Bird spec={REEF_DIVER} position={[x, y, 0]} pose={{t, flap: 0.25 + 0.75 * dive, flapRate: 1.6, bodyPitch: 0.5 + 0.5 * dive, legTrail: 1.2, headPitch: 0.3 + 0.2 * (1 - dive), beakOpen: snap, bob: 0}} />
      <Bubbles t={t} origin={[x - 0.2, y + 0.2, 0]} />
      <C t={t} pos={[[0, [0.0, FLOOR + 0.5, 3.8]], [3.95, [0.55, FLOOR + 0.45, 3.3]]]} tgt={[[0, [0, FLOOR + 0.95, 0]], [3.95, [0.5, FLOOR + 0.8, 0]]]} />
    </Stage>
  );
};

/* ===== HUNTER BRANCH ===== */

/** 40.25 – 43.30  "But here's the part nobody expects. One group turns hunter." */
export const SK1: React.FC<P> = ({from}) => {
  const {t} = useT(from);
  const f = along(t, [[0, [2.6, 0, -7]], [0.9, [2.6, 0, -7]], [2.5, [2.1, 0, -0.5]], [3.05, [2.1, 0, -0.5]]]);
  const alarm = prog(t, 1.9, 2.2);
  return (
    <Stage exposure={0.95}>
      <DuskLight dark={0.6} />
      <Beach t={t} crate={false} tint="#c4b4bc" />
      <Rock position={[3.0, 0.05, -1.4]} s={0.5} seed={44} />
      {[[-0.9, 0, 0.1, DUCK], [-0.1, 0, 0.0, DRAKE], [-0.5, 0, 0.75, DUCK], [0.5, 0, 0.5, DUCK]].map(([x, y, z, s], i) => (
        <Bird key={i} spec={s as BirdSpec} position={[x as number, 0, z as number]} rotation={[0, 0.2 * (i - 1) - alarm * 0.3 * (i + 1), 0]} pose={{t: t + i, headPitch: lerp(peck(t, 5.5, i), -0.25, alarm), bob: Math.sin(t * 2 + i) * 0.004}} />
      ))}
      <Bird spec={FANG_DUCK} position={f.p} rotation={[0, t < 0.9 ? yawTo(0, 1) : f.yaw, 0]} pose={{t, walk: f.moving ? 0.5 : 0, walkRate: 1.5, headPitch: 0.0, neckExtra: 0.1}} />
      <C t={t} pos={[[0, [0.5, 0.65, 3.6]], [1.2, [0.7, 0.62, 3.4]], [2.6, [1.6, 0.5, 2.9]], [3.05, [1.65, 0.5, 2.8]]]} tgt={[[0, [-0.3, 0.3, 0]], [1.2, [-0.1, 0.3, 0]], [2.6, [1.9, 0.3, -0.4]], [3.05, [2.0, 0.3, -0.5]]]} />
    </Stage>
  );
};

/** 43.30 – 46.40  "Meet the Fang Duck. It hunts its own cousins." */
export const SK2: React.FC<P> = ({from}) => {
  const {t} = useT(from);
  const fx = -1.3 + t * 1.95;
  const dx = 0.5 + t * 1.3;
  const lunge = prog(t, 1.7, 2.1) * (1 - prog(t, 2.5, 2.8));
  const fly = Math.max(0, t - 2.4);
  const cx = (fx + dx) / 2;
  return (
    <Stage exposure={0.92}>
      <DuskLight dark={0.8} />
      <Beach t={t} crate={false} tint="#b8a8b0" />
      <Bird spec={DUCK} position={[dx + fly * 1.6, fly * 1.3, 0.05]} rotation={[0, 0, 0]} pose={{t, walk: fly > 0 ? 0 : 1, walkRate: 4.5, flap: 0.9, flapRate: 6.5, headPitch: -0.15}} />
      <Bird spec={FANG_DUCK} position={[fx, 0, 0.05]} rotation={[0, 0, 0]} pose={{t, walk: 1, walkRate: 3.4, neckExtra: lunge * 0.55, headPitch: -lunge * 0.45, beakOpen: lunge, bodyPitch: -lunge * 0.15}} />
      <Cam t={t} pos={[cx + 0.4, 0.5, 3.0]} target={[cx + 0.1, 0.3, 0]} fov={50} shake={0.012} />
    </Stage>
  );
};

/* ===== ENDING ===== */

/** 46.40 – 52.20  "Three species. One family. None can breed with each other anymore." */
export const SL1: React.FC<P> = ({from}) => {
  const {t, T} = useT(from);
  const away = prog(T, 50.1, 50.9);
  const yawM = lerp(yawTo(0.9, 1), yawTo(-1, 0.3), away);
  const yawF = lerp(yawTo(0.9, 1), yawTo(1, 0.2), away);
  const yawR = lerp(yawTo(0.9, 1), yawTo(0.2, 1), away);
  return (
    <Stage>
      <DayLight />
      <Beach t={t} crate={false} palms={false} />
      <Rock position={[-3.2, 0.05, -0.8]} s={0.35} seed={7} />
      <Bird spec={MOA_DUCK} scale={1.1} position={[-1.0 - away * 0.25, 0, 0]} rotation={[0, yawM, 0]} pose={{t, headPitch: Math.sin(t * 1.1) * 0.1, bob: Math.sin(t * 2) * 0.005}} />
      <Bird spec={REEF_DIVER} position={[0.05, 0, 0.15]} rotation={[0, yawR, 0]} pose={{t, headPitch: Math.sin(t * 1.5 + 1) * 0.12, bob: Math.sin(t * 2.3) * 0.004}} />
      <Bird spec={FANG_DUCK} position={[1.0 + away * 0.25, 0, 0]} rotation={[0, yawF, 0]} pose={{t, headPitch: Math.sin(t * 1.3 + 2) * 0.08, bob: Math.sin(t * 2.6) * 0.004}} />
      <C t={t} pos={[[0, [-1.0, 0.85, 4.2]], [1.2, [-1.0, 0.85, 4.2]], [1.9, [0.1, 0.8, 3.7]], [3.1, [0.1, 0.8, 3.7]], [3.8, [1.0, 0.85, 4.2]], [4.2, [1.0, 0.85, 4.2]], [5.8, [0.1, 1.1, 7.0]]]} tgt={[[0, [-1.0, 0.9, 0]], [1.2, [-1.0, 0.9, 0]], [1.9, [0.1, 0.5, 0]], [3.1, [0.1, 0.5, 0]], [3.8, [1.0, 0.55, 0]], [4.2, [1.0, 0.55, 0]], [5.8, [0.1, 0.6, 0]]]} />
    </Stage>
  );
};

/** 52.20 – 54.40  "And most people haven't even noticed yet." + title */
export const SL2: React.FC<P> = ({from}) => {
  const {t} = useT(from);
  return (
    <Aerial t={t} dur={2.1} orbit0={0.9}>
      <Bird spec={MOA_DUCK} scale={1.1} position={beachPt(-1.0, 0.2)} rotation={[0, yawTo(0.6, 1), 0]} pose={{t, headPitch: 0.1}} />
      <Bird spec={REEF_DIVER} position={beachPt(0.05, 0.3)} rotation={[0, yawTo(0, 1), 0]} pose={{t, headPitch: 0.1}} />
      <Bird spec={FANG_DUCK} position={beachPt(1.0, 0.2)} rotation={[0, yawTo(-0.6, 1), 0]} pose={{t, headPitch: 0.1}} />
    </Aerial>
  );
};
