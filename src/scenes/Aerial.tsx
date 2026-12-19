import React from 'react';
import {Stage} from './common';
import {Hdri, Sun} from '../lib/assets';
import {Cam} from '../lib/Cam';
import {BrokenCrate, Ocean, PalmTree, Sky} from '../components/Env';
import {V3, path3} from '../lib/util';
import {BEACH, IslandForest, Lagoon, Smoke, Terrain, islandH} from './S6Island';

/** Pull-out from the beach to the whole island. Children are birds placed relative to the beach spot. */
export const Aerial: React.FC<{t: number; dur: number; children?: React.ReactNode; orbit0?: number}> = ({t, dur, children, orbit0 = 0.35}) => {
  const B: V3 = [BEACH.x, BEACH.y, BEACH.z];
  const orbit = orbit0 + t * 0.05;
  const far: V3 = [Math.sin(orbit) * 230, 125, Math.cos(orbit) * 230];
  const pos = path3(t, [
    [0, [B[0] + 0.8, B[1] + 1.2, B[2] + 3.6]],
    [dur * 0.25, [B[0] + 2.4, B[1] + 5, B[2] + 15]],
    [dur, far],
  ]);
  const target = path3(t, [
    [0, [B[0], B[1] + 0.35, B[2]]],
    [dur * 0.25, [B[0], B[1] + 0.8, B[2] - 1]],
    [dur, [0, 10, 0]],
  ]);
  const pt = (x: number, z: number): V3 => [B[0] + x, islandH(B[0] + x, B[2] + z), B[2] + z];
  return (
    <Stage exposure={1.0}>
      <Hdri file="textures/hdri/quarry_01_1k.hdr" background={false} intensity={0.85} />
      <Sky top="#3f80c4" horizon="#cfe6f3" sunDir={[0.6, 0.7, 0.45]} glow={0.4} />
      <fog attach="fog" args={['#b9dcf2', 250, 700]} />
      <Sun pos={[120, 160, 90]} intensity={2.6} size={160} />
      <Terrain />
      <Lagoon />
      <Ocean t={t} size={4000} y={0} repeat={260} color="#167f9e" />
      <IslandForest />
      <Smoke t={t} />
      <BrokenCrate position={[B[0] + 0.05, Math.max(B[1], islandH(B[0], B[2] - 1.05)) + 0.02, B[2] - 1.05]} rotation={[0, 0.25, 0]} />
      {[[-4.2, -1.5, 6.5, 0.3, 0.4], [5, -1.2, 7.2, 0.35, 2.6], [-10, -6, 7, 0.3, 1.0], [12, -5, 6.5, 0.35, 2.2], [-16, -3, 6, 0.25, 0.3], [18, -8, 7.5, 0.3, 2.9], [4, -9, 6.8, 0.2, 1.7], [-6, -12, 7.2, 0.3, 0.8]].map(([x, z, h, l, r], i) => (
        <PalmTree key={i} position={pt(x, z)} h={h} lean={l} rotY={r} t={t} />
      ))}
      {children}
      <Cam t={t} pos={pos} target={target} fov={50} />
    </Stage>
  );
};

export const beachPt = (x: number, z: number): V3 => [BEACH.x + x, BEACH.y, BEACH.z + z];
