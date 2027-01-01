import React from 'react';
import * as THREE from 'three';
import {makeVideo, P, V3, ramp, pop, Cam, Card, Actor, Box, Set, Table, Glow} from '../../kit';
import * as art from '../../art';
import * as c from './cards';
import voice from './voice.json';
import script from './script.json';

const Stage = ({f, d, floor, wall, sun = 1.9, amb = 1, zoom = 0.9, y = 1.75, children}: P & {floor: string; wall: string; sun?: number; amb?: number; zoom?: number; y?: number; children: React.ReactNode}) => (
  <Set floor={floor} wall={wall} sun={sun} amb={amb}>
    <Cam f={f} d={d} from={[-0.5, y + 1.2, 11.4]} to={[0.15, y + 0.7, 11.4 - zoom]} look={[0, y, 0]} />
    {children}
  </Set>
);

// Card placed by its bottom centre; spot() turns a canvas pixel into a world point on it.
const spot = (map: THREE.Texture, at: V3, h: number, px: number, py: number, z = 0.06): V3 => {
  const img = map.image as HTMLCanvasElement;
  return [at[0] + ((px - img.width / 2) * h) / img.height, at[1] + (1 - py / img.height) * h, at[2] + z];
};

const Ring = ({at, r = 0.2, f, color = '#ff4030', on = 1}: {at: V3; r?: number; f: number; color?: string; on?: number}) => (
  <mesh position={[at[0], at[1], at[2] + 0.04]} scale={on * (1 + 0.1 * Math.sin(f / 4))}>
    <torusGeometry args={[r, 0.04, 10, 48]} />
    <meshBasicMaterial color={color} />
  </mesh>
);

// Beads running along a path: air, water, sound.
const Flow = ({path, f, n = 8, color = '#bfefff', r = 0.06, speed = 40}: {path: V3[]; f: number; n?: number; color?: string; r?: number; speed?: number}) => (
  <>
    {Array.from({length: n}, (_, i) => {
      const t = (f / speed + i / n) % 1;
      const k = Math.min(path.length - 2, Math.floor(t * (path.length - 1)));
      const u = t * (path.length - 1) - k;
      return (
        <mesh key={i} position={path[k].map((v, j) => v + (path[k + 1][j] - v) * u) as V3}>
          <sphereGeometry args={[r, 12, 12]} />
          <meshBasicMaterial color={color} />
        </mesh>
      );
    })}
  </>
);

const Flat = ({map, at, h, rz = 0, s = 1}: {map: THREE.Texture; at: V3; h: number; rz?: number; s?: number}) => <Card map={map} at={at} h={h} rz={rz} s={s} glow={0.28} />;

const SCENES: Record<string, React.FC<P>> = {
  intro: ({f, d}) => {
    const items: [THREE.Texture, V3, number][] = [
      [c.cap(), [-1.05, 2.4, 0], 1.3], [c.porthole(), [0.05, 2.3, -0.3], 1.5], [c.padlock(), [1.1, 2.4, 0], 1.25],
      [c.teapot(), [-0.75, 0.85, 0.3], 1.05], [c.legoHead(), [0.85, 0.85, 0.3], 1.15],
    ];
    return (
      <Stage f={f} d={d} floor="#c9925e" wall="#33476b" sun={1.7}>
        {items.map(([map, at, h], i) => <Flat key={i} map={map} at={at} h={h} s={pop(f, 2 + i * d * 0.1)} rz={Math.sin(f / 18 + i) * 0.05} />)}
      </Stage>
    );
  },
  s02: ({f, d}) => {
    const map = c.cap(), at: V3 = [0.1, 0.8, 0], h = 3;
    return (
      <Stage f={f} d={d} floor="#b98a5a" wall="#d98f6a">
        <Flat map={map} at={at} h={h} />
        <Ring at={spot(map, at, h, 160, 84)} r={0.3} f={f} on={pop(f, d * 0.35)} />
        <Actor who="kid" mood={f > d * 0.5 ? 'think' : 'calm'} at={[-0.95, 0.75, 0.5]} h={1.7} f={f} />
      </Stage>
    );
  },
  s03: ({f, d}) => {
    const map = c.neck(), at: V3 = [0, 0.7, 0], h = 3.2;
    return (
      <Stage f={f} d={d} floor="#a8c0c4" wall="#4f7f8a">
        <Flat map={map} at={at} h={h} />
        <Flow f={f} path={[spot(map, at, h, 260, 630, 0.12), spot(map, at, h, 260, 262, 0.12)]} color="#7fe3ff" r={0.065} n={9} />
        <Ring at={spot(map, at, h, 260, 475)} r={0.34} f={f} on={pop(f, d * 0.3)} color="#ffd36b" />
      </Stage>
    );
  },
  s04: ({f, d}) => (
    <Stage f={f} d={d} floor="#c4ab84" wall="#5a6fa0">
      <Actor who="kid" mood="happy" at={[-0.85, 0.8, 0]} h={2} f={f} />
      <Flat map={c.cap()} at={[-0.15, 1.15, 0.4]} h={1.1} rz={-0.5} />
      <Flat map={c.shield()} at={[0.9, 1.5, 0.1]} h={1.7} s={pop(f, d * 0.35)} />
      <Flat map={c.num()} at={[0.8, 3.25, 0.1]} h={0.7} s={pop(f, d * 0.55)} />
    </Stage>
  ),
  s05: ({f, d}) => {
    const map = c.barrel(), at: V3 = [0, 0.75, 0], h = 3.2;
    const hole = spot(map, at, h, 178, 330);
    return (
      <Stage f={f} d={d} floor="#b98a5a" wall="#6f9a7a">
        <Flat map={map} at={at} h={h} />
        <Ring at={hole} r={0.17} f={f} on={pop(f, d * 0.15)} />
        <Flow f={f} path={[[1.5, hole[1] + 0.5, 0.2], [hole[0], hole[1], 0.15]]} n={5} color="#ffffff" />
        <Flow f={f} path={[[-1.5, hole[1] - 0.5, 0.2], [-0.25, hole[1] - 0.1, 0.15]]} n={5} color="#ffffff" />
      </Stage>
    );
  },
  s06: ({f, d}) => {
    const x = ramp(f, 0, d, -0.9, 0.4);
    return (
      <Stage f={f} d={d} floor="#6f8f5a" wall="#79b4e6" sun={2.2}>
        <Flat map={c.plane()} at={[x, 2.3 + Math.sin(f / 14) * 0.06, -0.6]} h={1.25} rz={0.08} />
        <Flat map={c.porthole()} at={[0.35, 0.7, 0.6]} h={1.9} s={pop(f, d * 0.4)} />
        <Ring at={spot(c.porthole(), [0.35, 0.7, 0.6], 1.9, 240, 510)} r={0.16} f={f} on={pop(f, d * 0.6)} />
        <Actor who="franklin" mood="think" at={[-0.9, 0.75, 0.7]} h={1.6} f={f} />
      </Stage>
    );
  },
  s07: ({f, d}) => {
    const k = ramp(f, d * 0.1, d * 0.55);
    return (
      <Stage f={f} d={d} floor="#8f8578" wall="#3a4a6b">
        {[2, 1, 0].map((i) => {
          const at: V3 = [(1 - i) * (0.15 + 0.95 * k), 1.15, (1 - i) * 0.35];
          return <Flat key={i} map={c.pane(i)} at={at} h={2} />;
        })}
        <Ring at={spot(c.pane(1), [0, 1.15, 0], 2, 210, 440)} r={0.17} f={f} on={pop(f, d * 0.6)} />
      </Stage>
    );
  },
  s08: ({f, d}) => (
    <Stage f={f} d={d} floor="#8f8578" wall="#2c3a5c">
      <Box at={[-0.4, 2.2, 0]} size={[0.16, 2.6, 1]} c="#8fd0f0" opacity={0.7} />
      <Box at={[0.55, 2.2, 0]} size={[0.28, 2.6, 1]} c="#3f7fc0" />
      <Box at={[-0.4, 1.35, 0.52]} size={[0.2, 0.22, 0.04]} c="#161214" />
      <Flow f={f} path={[[-1.6, 1.35, 0.6], [-0.4, 1.35, 0.6], [0.2, 1.8, 0.6], [0.2, 3.1, 0.6]]} color="#ffd36b" r={0.07} n={10} speed={55} />
      {[1.75, 2.35, 2.95].map((y, i) => <Flow key={y} f={f + i * 7} path={[[-0.15, y, 0.55], [0.35, y, 0.55]]} n={3} color="#ff6a55" r={0.08} speed={24} />)}
      <Actor who="anna" mood="calm" at={[-1.1, 0.7, 0.9]} h={1.4} f={f} />
    </Stage>
  ),
  s09: ({f, d}) => {
    const map = c.porthole(), at: V3 = [0, 0.75, 0], h = 3.1;
    const clear = ramp(f, d * 0.4, d * 0.85);
    return (
      <Stage f={f} d={d} floor="#8f8578" wall="#3a4a6b">
        <Flat map={map} at={at} h={h} />
        <group position={[0, 0, 0.02]}><Flat map={c.fog()} at={[0, 0.75 + clear * h, 0]} h={h} s={1 - clear} /></group>
        <Ring at={spot(map, at, h, 240, 510, 0.1)} r={0.18} f={f} />
        <Flow f={f} path={[spot(map, at, h, 240, 500, 0.15), [1.4, 0.9, 0.5]]} n={5} color="#ffffff" r={0.05} />
      </Stage>
    );
  },
  s10: ({f, d}) => {
    const map = c.padlock(), at: V3 = [0, 0.8, 0], h = 2.9;
    return (
      <Stage f={f} d={d} floor="#8a7a54" wall="#7a8f6a">
        <Flat map={map} at={at} h={h} rz={Math.sin(f / 20) * 0.02} />
        <Ring at={spot(map, at, h, 312, 548)} r={0.2} f={f} on={pop(f, d * 0.4)} />
      </Stage>
    );
  },
  s11: ({f, d}) => {
    const map = c.padlock(), at: V3 = [0, 1.45, 0], h = 2.3;
    const hole = spot(map, at, h, 312, 548, 0.15);
    return (
      <Stage f={f} d={d} floor="#55606b" wall="#46566e" sun={1.5}>
        {Array.from({length: 22}, (_, i) => {
          const y = 4.4 - ((f * 0.09 + i * 0.37) % 2.2);
          return <Box key={i} at={[((i * 37) % 31) / 10 - 1.5, y, -0.5 - (i % 3) * 0.3]} size={[0.025, 0.22, 0.025]} c="#bfe4f5" />;
        })}
        <Flat map={map} at={at} h={h} />
        <Ring at={hole} r={0.17} f={f} />
        {[0, 1, 2].map((i) => {
          const t = (f / 30 + i / 3) % 1;
          return <Flat key={i} map={c.drop()} at={[hole[0], hole[1] - 0.35 - t * 0.75, 0.25]} h={0.32} />;
        })}
      </Stage>
    );
  },
  s12: ({f, d}) => {
    const map = c.padlock(), at: V3 = [-0.45, 1.5, 0], h = 2.2;
    const hole = spot(map, at, h, 312, 548, 0.15);
    return (
      <Stage f={f} d={d} floor="#8a5a35" wall="#a8785a">
        <Flat map={map} at={at} h={h} />
        <Flat map={c.bottle()} at={[1.05, 0.55, 0.3]} h={1.6} rz={ramp(f, 0, d * 0.3, 0, 0.75)} />
        <Flow f={f} path={[[0.35, 1.75, 0.35], [hole[0] + 0.1, hole[1] - 0.35, 0.3], hole]} n={9} color="#33343c" r={0.045} />
        <Ring at={hole} r={0.17} f={f} />
      </Stage>
    );
  },
  s13: ({f, d}) => {
    const swing = Math.sin(f / 14) * 0.07 * (1 - ramp(f, 0, d, 0, 0.6));
    return (
      <Stage f={f} d={d} floor="#a9825c" wall="#e0c79a" sun={1.6}>
        <Box at={[0, 3.55, -0.3]} size={[3.4, 0.22, 0.15]} c="#6e4527" />
        <Box at={[0, 3.5, 0]} size={[0.09, 0.09, 0.6]} c="#6d757d" />
        <group position={[0, 3.5, 0.12]} rotation={[0, 0, swing]}>
          <Flat map={c.hangPot()} at={[0, -2.52, 0]} h={2.8} />
          <Ring at={spot(c.hangPot(), [0, -2.52, 0], 2.8, 230, 74)} r={0.2} f={f} />
        </group>
      </Stage>
    );
  },
  s14: ({f, d}) => {
    const map = c.pot(), at: V3 = [0, 0.95, 0], h = 1.75;
    const hole = spot(map, at, h, 690, 176);
    const k = ramp(f, d * 0.1, d * 0.4);
    return (
      <Stage f={f} d={d} floor="#6e4527" wall="#6f9fa8" y={1.85}>
        <Box at={[-0.6, 0.72, 0]} size={[1.8, 0.4, 1]} c="#33343c" />
        <Flat map={map} at={at} h={h} />
        <Flat map={c.spoon()} at={[hole[0], hole[1] - 0.12 + (1 - k) * 1.5, 0.1]} h={2.3} rz={1.1} />
        {f > d * 0.5 && <Flow f={f} path={[[-0.35, 2.7, 0.3], [-0.45, 2.2, 0.3]]} n={4} color="#c0362f" r={0.06} />}
      </Stage>
    );
  },
  s15: ({f, d}) => {
    const map = c.teapot(), at: V3 = [0, 0.88, 0], h = 2.1;
    const hole = spot(map, at, h, 402, 155);
    return (
      <Stage f={f} d={d} floor="#8a5a35" wall="#8d5a6a">
        <Table w={3} />
        <Flat map={map} at={at} h={h} />
        <Ring at={hole} r={0.14} f={f} />
        <Flow f={f} path={[[hole[0] + 0.5, 3.9, 0.3], [hole[0], hole[1], 0.12]]} n={6} color="#dff6ff" r={0.065} />
      </Stage>
    );
  },
  s16: ({f, d}) => {
    const map = c.teapot(), at: V3 = [-0.45, 2.0, 0], h = 1.6, tilt = ramp(f, 0, d * 0.25, 0, -0.35);
    return (
      <Stage f={f} d={d} floor="#8a5a35" wall="#6a4a6a">
        <Table w={3} />
        <Flat map={map} at={at} h={h} rz={tilt} />
        <Flat map={c.cup()} at={[0.85, 0.97, 0.2]} h={0.9} />
        {f > d * 0.25 && <Flow f={f} path={[[0.87, 2.74, 0.2], [0.93, 2.45, 0.2], [0.9, 2.0, 0.2], [0.85, 1.65, 0.2]]} n={26} color="#d9822b" r={0.055} speed={30} />}
      </Stage>
    );
  },
  s17: ({f, d}) => {
    const map = c.basin(), at: V3 = [0, 0.85, 0], h = 2.1;
    return (
      <Stage f={f} d={d} floor="#cfd6dc" wall="#6f9fa8">
        <Flat map={c.tap()} at={[0.35, 2.62, -0.15]} h={1.1} />
        <Flat map={map} at={at} h={h} />
        <Ring at={spot(map, at, h, 380, 228)} r={0.3} f={f} on={pop(f, d * 0.3)} />
      </Stage>
    );
  },
  s18: ({f, d}) => {
    const map = c.basin(), at: V3 = [0, 0.85, 0], h = 2.1;
    const hole = spot(map, at, h, 380, 228, 0.18);
    const rise = ramp(f, 0, d * 0.55, 0.05, 0.64);
    return (
      <Stage f={f} d={d} floor="#cfd6dc" wall="#4f7f8a">
        <Flat map={c.tap()} at={[0.35, 2.62, -0.15]} h={1.1} />
        <Flat map={map} at={at} h={h} />
        <Box at={[0, 1.28 + rise / 2, 0.06]} size={[1.9 + rise * 0.6, rise, 0.04]} c="#4fb7f0" opacity={0.65} />
        <Flow f={f} path={[[-0.06, 3.2, 0.1], [-0.06, 1.35, 0.1]]} n={14} color="#8fd8ff" speed={26} />
        <Ring at={hole} r={0.22} f={f} />
        {f > d * 0.55 && <Flow f={f} path={[hole, [0, 0.95, 0.2], [0, 0.1, 0.2]]} n={10} color="#1f8fd0" r={0.075} speed={28} />}
      </Stage>
    );
  },
  s19: ({f, d}) => {
    const map = c.basin(), at: V3 = [0, 0.95, 0], h = 2.1;
    return (
      <Stage f={f} d={d} floor="#cfd6dc" wall="#8d3f4a">
        <Flat map={c.tap()} at={[0.35, 2.72, -0.15]} h={1.1} />
        <Flat map={map} at={at} h={h} />
        <Box at={[0, 2.44, 0.06]} size={[2.75, 0.5, 0.05]} c="#4fb7f0" opacity={0.75} />
        {[-0.14, -0.06, 0.02].map((x, i) => <Flow key={x} f={f + i * 3} path={[[x, 3.35, 0.1], [x, 2.5, 0.1]]} n={10} color="#8fd8ff" speed={14} />)}
        {[-1, 1].map((s) => <Flow key={s} f={f} path={[[s * 0.9, 2.75, 0.2], [s * 1.4, 2.7, 0.3], [s * 1.55, 0.2, 0.4]]} n={14} color="#4fb7f0" r={0.085} speed={30} />)}
        <Flat map={art.label('!', '#ffd36b')} at={[-0.95, 2.9, 0.3]} h={1.5} s={pop(f, d * 0.4)} />
      </Stage>
    );
  },
  s20: ({f, d}) => {
    const map = c.hook(), h = 2.5;
    const y = ramp(f, d * 0.05, d * 0.35, 2.0, 1.25);
    const at: V3 = [0, y, 0];
    const nailAt: V3 = [0, 1.25 + h * (1 - 125 / 520) - 0.22, 0.12];
    return (
      <Stage f={f} d={d} floor="#6e4527" wall="#5d6470">
        <Box at={[0, 2.3, -0.4]} size={[3.2, 3.6, 0.3]} c="#c08a52" />
        <Flat map={map} at={at} h={h} />
        <Flat map={c.nail()} at={nailAt} h={0.44} />
        <Flat map={c.tape()} at={[1.0, 0.75, 0.25]} h={1.05} s={pop(f, d * 0.5)} />
        <Ring at={[nailAt[0], nailAt[1] + 0.22, 0.14]} r={0.36} f={f} on={pop(f, d * 0.4)} />
      </Stage>
    );
  },
  s21: ({f, d}) => {
    const map = c.phone(), at: V3 = [0.15, 0.75, 0], h = 3.1;
    return (
      <Stage f={f} d={d} floor="#4a4f6a" wall="#c98f62">
        <Flat map={map} at={at} h={h} />
        <Ring at={spot(map, at, h, 262, 139)} r={0.14} f={f} on={pop(f, d * 0.35)} />
        <Flat map={art.label('?', '#fbf4e6')} at={[1.25, 2.6, 0]} h={1} s={f < d * 0.6 ? pop(f, 4) : 0} />
        <Actor who="anna" mood={f > d * 0.6 ? 'shock' : 'think'} at={[-0.95, 0.8, 0.4]} h={1.7} f={f} />
      </Stage>
    );
  },
  s22: ({f, d}) => {
    const map = c.phone(), at: V3 = [-0.8, 1.0, 0.2], h = 2.4;
    const hole = spot(map, at, h, 262, 139, 0.12);
    return (
      <Stage f={f} d={d} floor="#7d9a62" wall="#8fb4cf" sun={2.2}>
        <Flat map={map} at={at} h={h} />
        <Flat map={c.dog()} at={[0.95, 0.75 + Math.abs(Math.sin(f / 9)) * 0.12, 0]} h={1.5} />
        <Flow f={f} path={[[0.8, 1.8, 0.4], [hole[0], hole[1], 0.4]]} n={7} color="#fff2a8" r={0.07} />
        <Ring at={hole} r={0.12} f={f} />
      </Stage>
    );
  },
  s23: ({f, d}) => (
    <Stage f={f} d={d} floor="#57534d" wall="#4b4a78">
      <group position={[0, 0.35, 0]}><Flat map={c.phoneFront()} at={[0, 0.8, 0]} h={2.7} /></group>
      <Flow f={f} path={[[-1.6, 1.45, 0.3], [-0.2, 1.45, 0.15]]} n={6} color="#8fffb8" r={0.07} />
      <Flow f={f} path={[[1.5, 4.05, 0.3], [0.08, 3.74, 0.15]]} n={8} color="#ff6a55" r={0.07} />
      {[0, 1, 2, 3, 4, 5].map((i) => <Box key={i} at={[1.0 + i * 0.12, 1.9, 0.2]} size={[0.07, 0.15 + Math.abs(Math.sin(f / 3 + i * 2)) * 0.7 * (1 - ramp(f, d * 0.4, d * 0.8, 0, 0.85)), 0.07]} c="#ff8a7a" />)}
      <Ring at={[0.0, 3.74, 0.06]} r={0.13} f={f} color="#ffd36b" />
    </Stage>
  ),
  s24: ({f, d}) => {
    const map = c.shoe(), at: V3 = [0, 1.2, 0], h = 2.0;
    return (
      <Stage f={f} d={d} floor="#b06a4a" wall="#5f8f7a" y={1.9}>
        <Flat map={map} at={at} h={h} rz={Math.sin(f / 22) * 0.02} />
        <Ring at={spot(map, at, h, 170, 140)} r={0.18} f={f} on={pop(f, d * 0.4)} color="#ffd36b" />
      </Stage>
    );
  },
  s25: ({f, d}) => {
    const map = c.shoe(), at: V3 = [ramp(f, d * 0.55, d, -0.1, 0.15), 1.2, 0], h = 2.0;
    return (
      <Stage f={f} d={d} floor="#b06a4a" wall="#3f6b6a" y={1.9}>
        <Flat map={map} at={at} h={h} />
        <Flat map={c.laces()} at={[at[0], at[1], 0.03]} h={h} s={pop(f, d * 0.2)} />
        <Ring at={spot(map, at, h, 170, 140)} r={0.2} f={f} color="#ffffff" on={pop(f, d * 0.45)} />
        {f > d * 0.55 && [0, 1, 2].map((i) => <Box key={i} at={[-1.45 - ((f / 20 + i / 3) % 1) * 0.3, 1.5 + i * 0.4, 0.2]} size={[0.45, 0.05, 0.05]} c="#fbf4e6" />)}
      </Stage>
    );
  },
  s26: ({f, d}) => {
    const map = c.legoHead(), at: V3 = [0, 0.95, 0], h = 2.5;
    return (
      <Stage f={f} d={d} floor="#3f7fc0" wall="#c9584a">
        <Flat map={map} at={at} h={h} rz={Math.sin(f / 16) * 0.04} />
        <Ring at={spot(map, at, h, 210, 66)} r={0.38} f={f} on={pop(f, d * 0.5)} color="#ffffff" />
      </Stage>
    );
  },
  s27: ({f, d}) => {
    const y = ramp(f, 0, d * 0.4, 2.8, 1.65);
    return (
      <Stage f={f} d={d} floor="#a8c0c4" wall="#4a5f73">
        <Flat map={c.pipe()} at={[0, 0.7, -0.1]} h={3.3} />
        <Flat map={c.legoHead()} at={[0, y, 0.05]} h={1.35} />
        <Flow f={f} path={[[0, 0.8, 0.2], [0, 3.95, 0.2]]} n={12} color="#bfefff" r={0.065} speed={45} />
      </Stage>
    );
  },
  outro: ({f, d}) => {
    const items: [THREE.Texture, V3, number, number, number][] = [
      [c.barrel(), [-1.3, 2.25, -0.2], 1.6, 178, 330], [c.padlock(), [1.15, 2.35, -0.2], 1.35, 312, 548], [c.phone(), [1.25, 0.8, 0.2], 1.35, 262, 139],
    ];
    return (
      <Stage f={f} d={d} floor="#c9925e" wall="#2c3a5c">
        <Actor who="kid" mood={f > d * 0.4 ? 'happy' : 'think'} at={[-0.15, 0.85, 0.5]} h={1.9} f={f} />
        {items.map(([map, at, h, px, py], i) => (
          <React.Fragment key={i}>
            <Flat map={map} at={at} h={h} />
            <Ring at={spot(map, at, h, px, py)} r={0.14} f={f + i * 5} on={pop(f, d * (0.2 + i * 0.18))} color="#ffd36b" />
          </React.Fragment>
        ))}
        <Glow at={[0, 2.6, -0.8]} color="#ffd36b" r={0.9} o={ramp(f, d * 0.5, d) * 0.1} />
      </Stage>
    );
  },
};

// makeVideo calls registerRoot(); the bundler looks for that name in the entry file.
makeVideo('lo-nho', SCENES, voice, script);
