import React from 'react';
import {AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {ProofTag, SpeciesTag, YearCounter, EndTitle} from './overlay/Overlays';
import {FPS} from './config';
import * as S from './scenes/Shots';

// Scene boundaries (seconds), cut on the gaps between the voice-over sentences.
type Sc = {from: number; to: number; C: React.FC<S.P>};
export const SCENES: Sc[] = [
  {from: 0, to: 2.45, C: S.SA}, // taller than a child
  {from: 2.45, to: 4.55, C: S.SB}, // dives for shellfish
  {from: 4.55, to: 6.28, C: S.SC}, // hunts its own cousins
  {from: 6.28, to: 10.45, C: S.SD}, // two ducks, drake, hen
  {from: 10.45, to: 12.36, C: S.SE}, // 50 million years
  {from: 12.36, to: 14.4, C: S.SF}, // storm
  {from: 14.4, to: 18.3, C: S.SG}, // no hunters, plenty of food
  {from: 18.3, to: 22.15, C: S.SH}, // overcrowding
  {from: 22.15, to: 25.1, C: S.SI1}, // forest
  {from: 25.1, to: 28.9, C: S.SI2}, // stop flying, legs grow
  {from: 28.9, to: 33.2, C: S.SI3}, // Moa Duck
  {from: 33.2, to: 36.3, C: S.SJ1}, // to the sea
  {from: 36.3, to: 40.25, C: S.SJ2}, // Reef Diver
  {from: 40.25, to: 43.3, C: S.SK1}, // hunter appears
  {from: 43.3, to: 46.4, C: S.SK2}, // Fang Duck
  {from: 46.4, to: 52.2, C: S.SL1}, // three species
  {from: 52.2, to: 54.4, C: S.SL2}, // end
];
export const TOTAL = Math.round(54.4 * FPS);

/** Fast whip with motion blur; the hard cut hides inside the blur. */
const Whip: React.FC<{children: React.ReactNode; dur: number; first: boolean; last: boolean; dir: number}> = ({children, dur, first, last, dir}) => {
  const f = useCurrentFrame();
  const W = 6;
  const inK = first ? 0 : interpolate(f, [0, W], [1, 0], {extrapolateRight: 'clamp'});
  const outK = last ? 0 : interpolate(f, [dur - W, dur], [0, 1], {extrapolateLeft: 'clamp'});
  const blur = (inK * inK + outK * outK) * 26;
  const x = (inK * inK * 9 - outK * outK * 9) * dir;
  return (
    <AbsoluteFill style={{filter: blur > 0.2 ? `blur(${blur}px)` : undefined, transform: `translateX(${x}%) scale(${1 + (inK + outK) * 0.06})`}}>
      {children}
    </AbsoluteFill>
  );
};

export const Hook: React.FC = () => {
  const {fps} = useVideoConfig();
  return (
    <AbsoluteFill style={{backgroundColor: '#000'}}>
      {SCENES.map((s, i) => {
        const from = Math.round(s.from * fps);
        const dur = Math.round(s.to * fps) - from;
        return (
          <Sequence key={i} from={from} durationInFrames={dur} premountFor={10}>
            <Whip dur={dur} first={i === 0} last={i === SCENES.length - 1} dir={i % 2 ? -1 : 1}>
              <s.C from={s.from} />
            </Whip>
          </Sequence>
        );
      })}
      <SpeciesTag name="MOA DUCK" color="#c8955a" from={29.0} to={33.15} />
      <ProofTag text="MOA-NALO · HAWAII" from={31.75} to={33.15} />
      <SpeciesTag name="REEF DIVER" color="#8fd8e8" from={34.75} to={40.2} />
      <ProofTag text="EIDER DUCKS" from={37.85} to={40.2} />
      <SpeciesTag name="FANG DUCK" color="#ff3a1a" from={43.5} to={46.35} />
      <SpeciesTag name="MOA DUCK" color="#c8955a" from={46.5} to={47.7} />
      <SpeciesTag name="REEF DIVER" color="#8fd8e8" from={47.7} to={48.9} />
      <SpeciesTag name="FANG DUCK" color="#ff3a1a" from={48.9} to={50.1} />
      <YearCounter />
      <EndTitle />
      <Audio src={staticFile('audio/voiceover.mp3')} />
    </AbsoluteFill>
  );
};
