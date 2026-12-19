import React from 'react';
import {AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import '@fontsource/lilita-one';
import words from '../words.json';

const FONT = "'Lilita One', 'Arial Black', sans-serif";
type W = {text: string; start: number; end: number};
const W: W[] = words as W[];

// caption chunks: break on sentence ends, max 5 words
const chunks: W[][] = (() => {
  const out: W[][] = [];
  let cur: W[] = [];
  W.forEach((w) => {
    cur.push(w);
    if (/[.,]$/.test(w.text) || cur.length >= 5) {
      out.push(cur);
      cur = [];
    }
  });
  if (cur.length) out.push(cur);
  return out;
})();

const thin = '0 0 0 #000, 2px 2px 0 #000, -2px -2px 0 #000, 2px -2px 0 #000, -2px 2px 0 #000, 0 3px 0 #000, 0 5px 10px rgba(0,0,0,0.5)';
const outline = '0 0 0 #000, 3px 3px 0 #000, -3px -3px 0 #000, 3px -3px 0 #000, -3px 3px 0 #000, 0 4px 0 #000, 0 7px 14px rgba(0,0,0,0.55)';

export const Captions: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const idx = chunks.findIndex((c, i) => t >= c[0].start - 0.05 && (i === chunks.length - 1 ? t <= c[c.length - 1].end + 0.6 : t < chunks[i + 1][0].start - 0.05));
  if (idx < 0) return null;
  const c = chunks[idx];
  const pop = spring({frame: frame - Math.round(c[0].start * fps), fps, config: {damping: 14, stiffness: 220}});
  return (
    <AbsoluteFill style={{justifyContent: 'flex-end', alignItems: 'center', paddingBottom: 90}}>
      <div style={{fontFamily: FONT, fontSize: 74, color: 'white', textShadow: outline, letterSpacing: 1, transform: `scale(${0.85 + 0.15 * pop})`, textAlign: 'center', maxWidth: 1500}}>
        {c.map((w, i) => {
          const on = t >= w.start && t < (c[i + 1]?.start ?? w.end + 0.6);
          return (
            <span key={i} style={{color: on ? '#ffd21a' : 'white', margin: '0 12px', display: 'inline-block', transform: on ? 'translateY(-4px) scale(1.06)' : 'none'}}>
              {w.text.replace(/[.,]$/, '').toUpperCase()}
            </span>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

const fmt = (n: number) => Math.round(n).toLocaleString('en-US');

export const YEARS: {from: number; to: number; top: string; sub: string}[] = [
  {from: 0, to: 12.36, top: '50,000,000', sub: 'YEARS LATER'},
  {from: 12.36, to: 18.3, top: 'DAY 1', sub: 'THE ARRIVAL'},
  {from: 18.3, to: 22.15, top: 'YEAR 1,000', sub: 'OVERCROWDING'},
  {from: 22.15, to: 33.2, top: 'YEAR 5,000,000', sub: 'THE FOREST BRANCH'},
  {from: 33.2, to: 40.25, top: 'YEAR 10,000,000', sub: 'THE SEA BRANCH'},
  {from: 40.25, to: 46.4, top: 'YEAR 30,000,000', sub: 'THE HUNTER BRANCH'},
  {from: 46.4, to: 52.2, top: 'YEAR 50,000,000', sub: 'TODAY'},
];

/** Top-left chip: the year + what is happening. Pops in whenever the period changes. */
export const YearCounter: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const y = YEARS.find((e) => t >= e.from && t < e.to);
  if (!y) return null;
  const appear = spring({frame: frame - Math.round(y.from * fps), fps, config: {damping: 16}});
  return (
    <AbsoluteFill style={{padding: 46}}>
      <div style={{alignSelf: 'flex-start', transform: `translateY(${(1 - appear) * -90}px)`, fontFamily: FONT, lineHeight: 0.92, whiteSpace: 'nowrap', textShadow: thin}}>
        <div style={{color: 'white', fontSize: 50}}>{y.top}</div>
        <div style={{color: '#ffb31a', fontSize: 34}}>{y.sub}</div>
      </div>
    </AbsoluteFill>
  );
};

/** Species name tag (top-right), slides in on its beat. */
export const SpeciesTag: React.FC<{name: string; color: string; from: number; to: number}> = ({name, color, from, to}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  if (t < from || t > to) return null;
  const inn = spring({frame: frame - Math.round(from * fps), fps, config: {damping: 15}});
  const out = interpolate(t, [to - 0.25, to], [1, 0], {extrapolateLeft: 'clamp'});
  return (
    <AbsoluteFill style={{padding: 46, justifyContent: 'flex-end', alignItems: 'flex-start'}}>
      <div style={{transform: `translateX(${(1 - inn) * -420}px)`, opacity: out, fontFamily: FONT, display: 'flex', alignItems: 'center', gap: 14, color: 'white', fontSize: 46, whiteSpace: 'nowrap', textShadow: thin}}>
        <div style={{width: 10, height: 46, borderRadius: 5, background: color, boxShadow: '0 0 0 2px #000'}} />
        {name}
      </div>
    </AbsoluteFill>
  );
};

/** "REAL PROOF" chip: the real animal that makes the change possible. */
export const ProofTag: React.FC<{text: string; from: number; to: number}> = ({text, from, to}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  if (t < from || t > to) return null;
  const inn = spring({frame: frame - Math.round(from * fps), fps, config: {damping: 15}});
  const out = interpolate(t, [to - 0.25, to], [1, 0], {extrapolateLeft: 'clamp'});
  return (
    <AbsoluteFill style={{padding: 46, paddingBottom: 150, justifyContent: 'flex-end', alignItems: 'flex-start'}}>
      <div style={{transform: `translateX(${(1 - inn) * -520}px)`, opacity: out, fontFamily: FONT, textShadow: thin, whiteSpace: 'nowrap'}}>
        <div style={{color: '#ffb31a', fontSize: 30}}>REAL PROOF</div>
        <div style={{color: 'white', fontSize: 42}}>{text}</div>
      </div>
    </AbsoluteFill>
  );
};

/** Depth gauge for the dive */
export const DepthMeter: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  if (t > 6.4) return null;
  const d = interpolate(t, [0.6, 5.6], [0, 500], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: (x) => x * x * (3 - 2 * x)});
  const fade = interpolate(t, [0.3, 0.7, 6.1, 6.4], [0, 1, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (
    <AbsoluteFill style={{justifyContent: 'center', alignItems: 'flex-end', paddingRight: 60, opacity: fade}}>
      <div style={{display: 'flex', alignItems: 'center', gap: 18}}>
        <div style={{fontFamily: FONT, color: 'white', fontSize: 44, textShadow: thin, textAlign: 'right', minWidth: 200}}>
          {fmt(d)} m
          <div style={{fontSize: 26, color: '#8ff3ff'}}>DEPTH</div>
        </div>
        <div style={{width: 14, height: 420, borderRadius: 7, background: 'rgba(255,255,255,0.18)', position: 'relative', overflow: 'hidden'}}>
          <div style={{position: 'absolute', top: 0, left: 0, right: 0, height: `${(d / 500) * 100}%`, background: 'linear-gradient(#5fe8ff, #1a4d8a)'}} />
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const END0 = 52.3;
/** Big title at the end, thumbnail style */
export const EndTitle: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps, width, height} = useVideoConfig();
  const k = Math.min(width, height) / 1080;
  const t = frame / fps;
  if (t < END0) return null;
  const s = spring({frame: frame - Math.round(END0 * fps), fps, config: {damping: 11, stiffness: 160}});
  return (
    <AbsoluteFill style={{justifyContent: 'center', alignItems: 'center', paddingBottom: 260}}>
      <div style={{transform: `scale(${s})`, textAlign: 'center', fontFamily: FONT, lineHeight: 0.95}}>
        <div style={{fontSize: 150 * k, color: 'white', textShadow: outline}}>
          {fmt(interpolate(t, [END0 + 0.1, END0 + 1.6], [0, 50_000_000], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: (x) => 1 - Math.pow(1 - x, 3)}))}
        </div>
        <div style={{fontSize: 112 * k, color: '#ffb31a', textShadow: outline}}>YEARS ALONE</div>
      </div>
    </AbsoluteFill>
  );
};
