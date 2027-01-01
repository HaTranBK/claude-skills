import React from 'react';
import {AbsoluteFill, Composition, Img, registerRoot, staticFile} from 'remotion';

// Vertical thumbnail: a video still with a title. Shorts crop landscape images, so keep it 9:16.
type Props = {bg: string; lines: string[]; badge: string};

const Thumb: React.FC<Props> = ({bg, lines, badge}) => (
  <AbsoluteFill style={{background: '#070a16', fontFamily: '"Noto Sans", sans-serif', fontWeight: 900, textAlign: 'center'}}>
    <Img src={staticFile(bg)} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
    <AbsoluteFill style={{background: 'linear-gradient(to bottom, rgba(5,7,15,.75), transparent 45%)'}} />
    <div style={{position: 'absolute', left: 30, right: 30, top: 220, fontSize: 124, lineHeight: 1.15, color: '#fff', WebkitTextStroke: '14px #05070f', paintOrder: 'stroke fill'}}>
      {lines.map((l, i) => <div key={l} style={{color: i === 1 ? '#ffd93b' : '#fff'}}>{l}</div>)}
    </div>
    <div style={{position: 'absolute', bottom: 260, left: 0, right: 0}}>
      <span style={{background: '#d92f2f', color: '#fff', fontSize: 54, padding: '12px 30px', borderRadius: 14}}>{badge}</span>
    </div>
  </AbsoluteFill>
);

registerRoot(() => <Composition id="Thumb" component={Thumb} width={1080} height={1920} fps={30} durationInFrames={1} defaultProps={{bg: '', lines: [], badge: ''}} />);
