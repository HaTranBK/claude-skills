import React from 'react';
import {AbsoluteFill, Audio, Composition, Easing, getInputProps, interpolate, registerRoot, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import * as THREE from 'three';
import * as art from './art';

export type V3 = [number, number, number];
export type P = {f: number; d: number}; // local frame, scene length

export const ramp = (f: number, a: number, b: number, from = 0, to = 1) =>
  interpolate(f, [a, b], [from, to], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.inOut(Easing.cubic)});
export const pop = (f: number, at: number) => interpolate(f, [at, at + 7, at + 12], [0, 1.15, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});

export function Cam({f, d, from, to, look, look2 = look}: P & {from: V3; to: V3; look: V3; look2?: V3}) {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  const t = ramp(f, 0, d);
  camera.position.set(...(from.map((v, i) => v + (to[i] - v) * t) as V3));
  camera.fov = 34;
  camera.lookAt(...(look.map((v, i) => v + (look2[i] - v) * t) as V3));
  camera.updateProjectionMatrix();
  return null;
}

// Standing paper card; y is where its bottom edge sits.
export function Card({map, at, h, rz = 0, ry = 0, s = 1, glow = 0}: {map: THREE.Texture; at: V3; h: number; rz?: number; ry?: number; s?: number; glow?: number}) {
  const img = map.image as HTMLCanvasElement;
  const w = (h * img.width) / img.height;
  if (s <= 0.001) return null;
  return (
    <group position={at} rotation={[0, ry, rz]} scale={s}>
      <mesh position={[0, h / 2, 0]} castShadow receiveShadow={!glow}>
        <planeGeometry args={[w, h]} />
        <meshStandardMaterial map={map} alphaTest={0.5} side={THREE.DoubleSide} roughness={0.95} emissive="#ffffff" emissiveMap={map} emissiveIntensity={glow || 0.12} />
      </mesh>
    </group>
  );
}

export function Actor({who, mood, at, h = 2.2, f, s = 1}: {who: art.Who; mood: art.Mood; at: V3; h?: number; f: number; s?: number}) {
  const seed = at[0] * 3 + who.length;
  return (
    <group position={at}>
      <Card map={art.person(who, mood)} at={[0, Math.abs(Math.sin(f / 13 + seed)) * 0.03, 0]} h={h} rz={Math.sin(f / 21 + seed) * 0.025} s={s} />
    </group>
  );
}

export function Box({at, size, c, ry = 0, emissive = '#000000', ei = 0, opacity = 1}: {at: V3; size: V3; c: string; ry?: number; emissive?: string; ei?: number; opacity?: number}) {
  return (
    <mesh position={at} rotation={[0, ry, 0]} castShadow={opacity === 1} receiveShadow>
      <boxGeometry args={size} />
      <meshStandardMaterial color={c} roughness={0.85} emissive={emissive} emissiveIntensity={ei} transparent={opacity < 1} opacity={opacity} />
    </mesh>
  );
}

export function Set({floor, wall, sun = 2.4, amb = 1.1, tint = '#fff0d6', children}: {floor: string; wall: string; sun?: number; amb?: number; tint?: string; children: React.ReactNode}) {
  return (
    <>
      <color attach="background" args={[wall]} />
      <hemisphereLight args={['#dfe8ff', '#6b5038', amb]} />
      <directionalLight position={[-4, 8, 6]} color={tint} intensity={sun} castShadow shadow-mapSize={[2048, 2048]} shadow-camera-left={-8} shadow-camera-right={8} shadow-camera-top={8} shadow-camera-bottom={-8} shadow-bias={-0.0005} />
      <Box at={[0, -0.15, 0]} size={[9, 0.3, 9]} c={floor} />
      <Box at={[0, 3, -3.2]} size={[9, 6, 0.3]} c={wall} />
      {children}
    </>
  );
}

export const Table = ({at = [0, 0, 0] as V3, w = 2.6}) => (
  <group position={at}>
    <Box at={[0, 0.9, 0]} size={[w, 0.14, 1.1]} c="#8a5a35" />
    {[-1, 1].map((x) => [-1, 1].map((z) => <Box key={`${x}${z}`} at={[x * (w / 2 - 0.12), 0.43, z * 0.45]} size={[0.14, 0.86, 0.14]} c="#6e4527" />))}
  </group>
);

export const Shelf = ({at}: {at: V3}) => (
  <group position={at}>
    <Box at={[0, 0, 0]} size={[1.7, 0.09, 0.4]} c="#6e4527" />
    {['#4e8d7c', '#b3553f', '#c9a24a', '#5a6fa0', '#8d5a8a'].map((c, i) => <Box key={c} at={[-0.65 + i * 0.32, 0.22 + (i % 2) * 0.05, 0]} size={[0.18, 0.34 + (i % 2) * 0.1, 0.18]} c={c} />)}
  </group>
);

export function Tube({at, on, color = '#7dffb0', f}: {at: V3; on: number; color?: string; f: number}) {
  const flick = on * (0.85 + 0.15 * Math.sin(f * 2.3));
  return (
    <group position={at}>
      <mesh rotation={[0, 0, Math.PI / 2]}>
        <capsuleGeometry args={[0.2, 0.55, 8, 20]} />
        <meshStandardMaterial color="#cfe9ff" transparent opacity={0.45} emissive={color} emissiveIntensity={flick * 2.2} />
      </mesh>
      {[-0.55, 0.55].map((x) => <Box key={x} at={[x, 0, 0]} size={[0.14, 0.1, 0.1]} c="#b08d3c" />)}
      <Box at={[0, -0.27, 0]} size={[0.1, 0.22, 0.1]} c="#5b4330" />
      <pointLight color={color} intensity={flick * 5} distance={5} />
    </group>
  );
}

export const Glow = ({at, color, r, o}: {at: V3; color: string; r: number; o: number}) => (
  <sprite position={at} scale={[r * 3, r * 3, 1]}>
    <spriteMaterial map={art.halo()} color={color} transparent opacity={Math.min(1, o * 2.6)} blending={THREE.AdditiveBlending} depthWrite={false} />
  </sprite>
);

// Rings travelling from a to b: the invisible thing made visible.
export const Rays = ({a, b, f, color = '#9fffd0', o = 0.7}: {a: V3; b: V3; f: number; color?: string; o?: number}) => {
  const dir = new THREE.Vector3(...b).sub(new THREE.Vector3(...a)).normalize();
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), dir);
  return (
    <>
      {[0, 1, 2, 3, 4].map((i) => {
        const t = ((f / 26 + i / 5) % 1);
        return (
          <mesh key={i} position={a.map((v, k) => v + (b[k] - v) * t) as V3} quaternion={q}>
            <torusGeometry args={[0.12 + t * 0.3, 0.022, 8, 32]} />
            <meshBasicMaterial color={color} transparent opacity={o * (1 - t * 0.6)} />
          </mesh>
        );
      })}
    </>
  );
};

// Chunks of a few words, timed by their share of the line's characters.
const chunks = (text: string) => {
  const out: string[] = [];
  for (const clause of text.replace(/"/g, '').split(/(?<=[,.:!?])\s+/)) {
    const w = clause.split(' ');
    const n = Math.ceil(w.length / 6);
    for (let i = 0; i < n; i++) out.push(w.slice(Math.round((i * w.length) / n), Math.round(((i + 1) * w.length) / n)).join(' '));
  }
  return out;
};

function Caption({text, f, d}: {text: string; f: number; d: number}) {
  const parts = chunks(text);
  const total = parts.join('').length;
  const t = Math.max(0, Math.min(0.999, (f - 2) / (d - 8))) * total;
  let seen = 0;
  const current = parts.find((c) => (seen += c.length) > t) ?? parts[parts.length - 1];
  return (
    <div style={{position: 'absolute', left: 90, right: 90, top: '69%', textAlign: 'center', fontFamily: '"Noto Sans", sans-serif', fontWeight: 900, fontSize: 60, lineHeight: 1.3, color: '#fff', WebkitTextStroke: '12px #000', paintOrder: 'stroke fill'}}>
      {current}
    </div>
  );
}

type Voice = {fps: number; totalFrames: number; scenes: {id: string; startFrame: number; frames: number}[]};
type Script = {scenes: {id: string; text: string}[]};

const makeShort = (slug: string, SCENES: Record<string, React.FC<P>>, voice: Voice, script: Script): React.FC => () => {
  const frame = useCurrentFrame();
  const {width, height} = useVideoConfig();
  const sc = [...voice.scenes].reverse().find((s) => frame >= s.startFrame)!;
  const Scene = SCENES[sc.id];
  const soft = 'linear-gradient(to bottom, black 0%, transparent 24%, transparent 78%, black 100%)';
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <ThreeCanvas width={width} height={height} shadows camera={{fov: 30, position: [0, 4, 10]}}>
        <Scene key={sc.id} f={frame - sc.startFrame} d={sc.frames} />
      </ThreeCanvas>
      <AbsoluteFill style={{backdropFilter: 'blur(5px)', maskImage: soft, WebkitMaskImage: soft}} />
      <AbsoluteFill style={{background: 'radial-gradient(ellipse 75% 62% at 50% 50%, transparent 55%, rgba(12,6,20,.55))'}} />
      {!getInputProps().clean && <Caption text={script.scenes.find((x) => x.id === sc.id)!.text} f={frame - sc.startFrame} d={sc.frames} />}
      <Audio src={staticFile(`${slug}.wav`)} />
      <Audio src={staticFile(`${slug}-music.wav`)} volume={0.55} />
    </AbsoluteFill>
  );
};

export function makeVideo(slug: string, SCENES: Record<string, React.FC<P>>, voice: Voice, script: Script) {
  const Short = makeShort(slug, SCENES, voice, script);
  registerRoot(() => <Composition id="Video" component={Short} width={1080} height={1920} fps={voice.fps} durationInFrames={voice.totalFrames} />);
}
