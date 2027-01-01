import * as THREE from 'three';

// Paper-cutout art: every card is drawn on a canvas, then given a white cut margin.
type Ctx = CanvasRenderingContext2D;
const cache = new Map<string, THREE.CanvasTexture>();

export function card(key: string, w: number, h: number, draw: (g: Ctx) => void, margin = 12) {
  let t = cache.get(key);
  if (t) return t;
  const art = document.createElement('canvas');
  art.width = w; art.height = h;
  draw(art.getContext('2d')!);
  const out = document.createElement('canvas');
  out.width = w; out.height = h;
  const g = out.getContext('2d')!;
  if (margin) {
    const sil = document.createElement('canvas');
    sil.width = w; sil.height = h;
    const s = sil.getContext('2d')!;
    s.drawImage(art, 0, 0);
    s.globalCompositeOperation = 'source-in';
    s.fillStyle = '#fbf4e6'; s.fillRect(0, 0, w, h);
    for (let a = 0; a < 24; a++) g.drawImage(sil, Math.cos(a / 24 * 7) * margin, Math.sin(a / 24 * 7) * margin);
    for (let a = 0; a < 24; a++) g.drawImage(sil, Math.cos(a / 24 * 6.283) * margin, Math.sin(a / 24 * 6.283) * margin);
  }
  g.drawImage(art, 0, 0);
  t = new THREE.CanvasTexture(out);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  cache.set(key, t);
  return t;
}

const ell = (g: Ctx, x: number, y: number, rx: number, ry: number, c: string) => {
  g.fillStyle = c; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 7); g.fill();
};
const poly = (g: Ctx, pts: number[][], c: string) => {
  g.fillStyle = c; g.beginPath();
  pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
  g.closePath(); g.fill();
};
const line = (g: Ctx, pts: number[][], c: string, w: number) => {
  g.strokeStyle = c; g.lineWidth = w; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath();
  pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
  g.stroke();
};

export type Who = 'rontgen' | 'anna' | 'dally' | 'curie' | 'kid' | 'soldier' | 'edison' | 'coolidge' | 'franklin' | 'hounsfield';
export type Mood = 'calm' | 'shock' | 'happy' | 'think' | 'hurt';

const LOOK: Record<Who, {body: string; hair: string; skin: string; dress: boolean}> = {
  rontgen: {body: '#3d4a63', hair: '#3a2b22', skin: '#f1c7a0', dress: false},
  anna: {body: '#8e3b52', hair: '#6b3f26', skin: '#f6d2b3', dress: true},
  dally: {body: '#8a7a5c', hair: '#8b5a2b', skin: '#eebd94', dress: false},
  curie: {body: '#2f3d44', hair: '#9a8b7a', skin: '#f4cdad', dress: true},
  kid: {body: '#3f8f7a', hair: '#2b2320', skin: '#e9b78d', dress: false},
  edison: {body: '#33343c', hair: '#b9b4aa', skin: '#f0c5a0', dress: false},
  coolidge: {body: '#d8d2c0', hair: '#4b3526', skin: '#f2c8a2', dress: false},
  franklin: {body: '#4a6b8a', hair: '#2f221c', skin: '#f3cbab', dress: true},
  hounsfield: {body: '#6a5a4a', hair: '#a8a29a', skin: '#f0c4a0', dress: false},
  soldier: {body: '#5d6b3f', hair: '#4a3526', skin: '#eec19a', dress: false},
};

export function person(who: Who, mood: Mood) {
  const L = LOOK[who];
  return card(`p-${who}-${mood}`, 512, 768, (g) => {
    if (L.dress) {
      poly(g, [[190, 400], [322, 400], [420, 730], [92, 730]], L.body);
    } else {
      poly(g, [[180, 580], [240, 580], [232, 735], [176, 735]], '#2a2a33');
      poly(g, [[272, 580], [332, 580], [336, 735], [280, 735]], '#2a2a33');
      poly(g, [[182, 395], [330, 395], [368, 610], [144, 610]], L.body);
      poly(g, [[226, 398], [286, 398], [256, 480]], '#f3eee0');
    }
    const up = mood === 'shock';
    for (const s of [-1, 1]) {
      const hand = up ? [256 + s * 150, 340] : mood === 'think' && s > 0 ? [320, 370] : [256 + s * 128, 560];
      line(g, [[256 + s * 66, 430], [256 + s * 130, up ? 440 : 500], hand], L.body, 46);
      ell(g, hand[0], hand[1], 27, 27, L.skin);
    }
    if (who === 'anna' || who === 'curie') ell(g, 256, who === 'curie' ? 90 : 120, 66, 58, L.hair);
    ell(g, 256, 250, 140, 150, L.skin);
    // hair
    g.fillStyle = L.hair; g.beginPath(); g.ellipse(256, 215, 148, 128, 0, Math.PI, 0); g.fill();
    poly(g, [[108, 215], [146, 215], [122, 300]], L.hair);
    poly(g, [[404, 215], [366, 215], [390, 300]], L.hair);
    ell(g, 256, 196, 112, 62, L.skin);
    g.fillStyle = L.hair; g.beginPath(); g.ellipse(232, 150, 130, 56, -0.12, Math.PI, 0); g.fill();
    if (who === 'rontgen') {
      poly(g, [[140, 290], [372, 290], [340, 400], [256, 455], [172, 400]], L.hair);
      ell(g, 256, 318, 62, 30, L.skin);
    }
    if (who === 'dally') line(g, [[212, 318], [256, 306], [300, 318]], L.hair, 22);
    if (who === 'soldier') { ell(g, 256, 120, 158, 76, '#46532f'); line(g, [[104, 150], [408, 150]], '#46532f', 26); }
    const big = mood === 'shock';
    for (const x of [204, 308]) {
      if (mood === 'happy') line(g, [[x - 24, 248], [x, 230], [x + 24, 248]], '#22181a', 12);
      else {
        ell(g, x, 244, big ? 33 : 23, big ? 38 : 27, '#fff');
        ell(g, x + (mood === 'think' ? 8 : 0), 246 - (mood === 'think' ? 9 : 0), big ? 10 : 14, big ? 12 : 17, '#22181a');
      }
      const dir = x < 256 ? 1 : -1;
      const tilt = mood === 'hurt' || mood === 'shock' ? -14 * dir : mood === 'think' ? (x < 256 ? -10 : 4) : 0;
      line(g, [[x - 30, 196 + tilt], [x + 30, 196 - tilt]], '#2b1d18', 11);
    }
    if (who === 'rontgen' || who === 'kid' || who === 'coolidge') for (const x of [204, 308]) { g.strokeStyle = '#222'; g.lineWidth = 7; g.beginPath(); g.arc(x, 244, 46, 0, 7); g.stroke(); }
    const my = who === 'rontgen' ? 320 : 336;
    if (mood === 'shock') ell(g, 256, my + 6, 27, 36, '#6b2430');
    else if (mood === 'happy') { g.fillStyle = '#6b2430'; g.beginPath(); g.arc(256, my - 8, 40, 0, Math.PI); g.fill(); }
    else if (mood === 'hurt') line(g, [[222, my + 18], [256, my], [290, my + 18]], '#6b2430', 11);
    else line(g, [[230, my + 2], [256, my + 12], [282, my + 2]], '#6b2430', 10);
    ell(g, 160, 300, 26, 16, 'rgba(220,110,100,.35)');
    ell(g, 352, 300, 26, 16, 'rgba(220,110,100,.35)');
  });
}

function bones(g: Ctx, ring: number, reveal: number) {
  const c = '#e8f7ff';
  g.shadowColor = '#7fd4ff'; g.shadowBlur = 14;
  const fingers = [[[196, 500], [112, 418], [70, 350]], [[222, 470], [180, 300], [166, 190], [160, 120]],
    [[258, 462], [256, 280], [256, 160], [256, 78]], [[294, 470], [330, 300], [346, 196], [354, 124]],
    [[322, 492], [396, 370], [426, 290], [442, 236]]];
  fingers.forEach((f, i) => {
    if (reveal * 5 < i) return;
    for (let k = 0; k + 1 < f.length; k++) {
      const [a, b] = [f[k], f[k + 1]];
      const at = (t: number) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
      line(g, [at(0.09), at(0.91)], c, 17);
      for (const p of [at(0.11), at(0.89)]) ell(g, p[0], p[1], 14, 14, c);
    }
  });
  for (let i = 0; i < 8; i++) ell(g, 212 + (i % 4) * 34, 528 + Math.floor(i / 4) * 34, 17, 16, c);
  line(g, [[232, 600], [220, 700]], c, 32); line(g, [[292, 600], [308, 700]], c, 24);
  if (ring > 0) {
    g.shadowColor = '#fff';
    g.strokeStyle = '#fff'; g.lineWidth = 17; g.beginPath(); g.ellipse(338, 265, 34 * ring, 21 * ring, 0.2, 0, 7); g.stroke();
  }
  g.shadowBlur = 0;
}

export function xray(ringStep: number, revealStep: number) {
  return card(`x-${ringStep}-${revealStep}`, 512, 720, (g) => {
    g.fillStyle = '#0b1b2a'; g.fillRect(16, 16, 480, 688);
    g.globalAlpha = 0.18;
    line(g, [[260, 660], [260, 540]], '#9fd8ff', 190);
    for (const f of [[96, 370], [164, 140], [256, 96], [352, 144], [436, 254]]) line(g, [[260, 540], f], '#9fd8ff', 66);
    g.globalAlpha = 1;
    bones(g, ringStep / 10, revealStep / 10);
  }, 14);
}

export const hand = (red: number) => card(`h-${red}`, 512, 720, (g) => {
  const skin = red ? `rgb(${236},${180 - red * 22},${150 - red * 22})` : '#f4cba8';
  line(g, [[260, 700], [260, 520]], skin, 170);
  for (const f of [[96, 360], [164, 130], [256, 88], [352, 134], [440, 244]]) line(g, [[260, 520], f], skin, 70);
  ell(g, 260, 500, 118, 120, skin);
  if (red > 2) for (const [x, y] of [[210, 470], [300, 540], [256, 250], [345, 260], [170, 250]]) ell(g, x, y, 26, 18, '#a8424a');
});

export const house = (i: number) => card(`house-${i}`, 384, 512, (g) => {
  const wall = ['#e8d3a8', '#d99b74', '#c9d3c0', '#e6c27a'][i % 4];
  g.fillStyle = wall; g.fillRect(70, 190, 244, 300);
  poly(g, [[40, 200], [192, 34], [344, 200]], ['#8d4a3b', '#5b5f73'][i % 2]);
  for (const x of [108, 222]) for (const y of [236, 330]) { g.fillStyle = '#ffd879'; g.fillRect(x, y, 54, 62); line(g, [[x + 27, y], [x + 27, y + 62]], '#7a5130', 7); }
  g.fillStyle = '#7a5130'; g.fillRect(166, 418, 52, 72);
});

export const label = (text: string, color: string, bg?: string) => card(`t-${text}-${color}-${bg}`, 512, 320, (g) => {
  if (bg) { g.fillStyle = bg; g.fillRect(30, 30, 452, 260); }
  g.fillStyle = color; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.font = `900 ${text.length > 1 ? 160 : 260}px "DejaVu Serif", serif`;
  g.fillText(text, 256, 168);
});

export const paper = () => card('paper', 384, 480, (g) => {
  g.fillStyle = '#f3e7c6'; g.fillRect(30, 30, 324, 420);
  for (let y = 90; y < 330; y += 36) line(g, [[70, y], [y % 72 ? 290 : 320, y]], '#8c7b5c', 9);
  ell(g, 270, 390, 40, 40, '#a8342f');
});

export const medal = () => card('medal', 384, 512, (g) => {
  poly(g, [[100, 20], [170, 20], [220, 220], [160, 230]], '#2f5f9e');
  poly(g, [[284, 20], [214, 20], [164, 220], [224, 230]], '#e0c13a');
  ell(g, 192, 340, 150, 150, '#b8872a'); ell(g, 192, 340, 122, 122, '#f2c94c');
  ell(g, 192, 318, 46, 52, '#c89a33'); poly(g, [[120, 420], [150, 372], [234, 372], [264, 420]], '#c89a33');
});

export const truck = () => card('truck', 768, 480, (g) => {
  g.fillStyle = '#7b8560'; g.fillRect(40, 80, 450, 290);
  g.fillStyle = '#69734f'; g.beginPath(); g.moveTo(490, 160); g.lineTo(640, 160); g.lineTo(720, 280); g.lineTo(720, 370); g.lineTo(490, 370); g.fill();
  g.fillStyle = '#cfe8ee'; g.fillRect(520, 185, 100, 80);
  g.fillStyle = '#fbf4e6'; g.fillRect(200, 140, 130, 130);
  g.fillStyle = '#c0362f'; g.fillRect(245, 155, 40, 100); g.fillRect(215, 185, 100, 40);
  for (const x of [160, 600]) { ell(g, x, 385, 76, 76, '#222'); ell(g, x, 385, 30, 30, '#c9c2ae'); }
});

export const skeleton = () => card('skel', 384, 512, (g) => {
  g.fillStyle = '#0b1b2a'; g.fillRect(14, 14, 356, 484);
  const c = '#e8f7ff';
  ell(g, 192, 108, 62, 66, c); ell(g, 168, 108, 15, 18, '#0b1b2a'); ell(g, 216, 108, 15, 18, '#0b1b2a');
  line(g, [[192, 180], [192, 410]], c, 20);
  for (let i = 0; i < 5; i++) line(g, [[104, 250 + i * 30], [140, 220 + i * 30], [192, 214 + i * 30], [244, 220 + i * 30], [280, 250 + i * 30]], c, 12);
  ell(g, 192, 432, 66, 32, c);
});

export const coat = () => card('coat', 384, 512, (g) => {
  poly(g, [[110, 90], [274, 90], [320, 400], [64, 400]], '#8a7a5c');
  line(g, [[120, 110], [70, 330]], '#77684d', 46); line(g, [[264, 110], [314, 330]], '#77684d', 46);
  poly(g, [[150, 90], [234, 90], [192, 210]], '#f3eee0');
});

let haloTex: THREE.CanvasTexture | undefined;
export function halo() {
  if (haloTex) return haloTex;
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const g = c.getContext('2d')!;
  const r = g.createRadialGradient(128, 128, 0, 128, 128, 128);
  r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.4, 'rgba(255,255,255,.45)'); r.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = r; g.fillRect(0, 0, 256, 256);
  return (haloTex = new THREE.CanvasTexture(c));
}

export const shoe = () => card('shoe', 512, 384, (g) => {
  g.fillStyle = '#0d2417'; g.fillRect(16, 16, 480, 352);
  g.strokeStyle = '#4dff8a'; g.lineWidth = 12; g.beginPath(); g.moveTo(70, 120); g.bezierCurveTo(200, 90, 240, 190, 420, 200); g.bezierCurveTo(480, 215, 470, 290, 420, 290); g.lineTo(70, 290); g.closePath(); g.stroke();
  for (let i = 0; i < 4; i++) { const y = 200 + i * 20; line(g, [[140, 170 + i * 14], [260, y]], '#d8ffe6', 14); line(g, [[282, y + 2], [340 + i * 8, y + 8]], '#d8ffe6', 12); line(g, [[360 + i * 8, y + 10], [405 + i * 8, y + 14]], '#d8ffe6', 11); }
  ell(g, 120, 225, 40, 36, '#d8ffe6');
});

export const photo51 = () => card('p51', 480, 480, (g) => {
  ell(g, 240, 240, 215, 215, '#d9d2c3'); ell(g, 240, 240, 26, 26, '#2a2622');
  for (let i = 1; i <= 4; i++) for (const sx of [-1, 1]) for (const sy of [-1, 1]) {
    g.save(); g.translate(240 + sx * i * 30, 240 + sy * i * 34); g.rotate(-sx * sy * 0.2); ell(g, 0, 0, 16 + i * 5, 9, '#2a2622'); g.restore();
  }
  for (const y of [70, 410]) ell(g, 240, y, 75, 28, '#3b362f');
});

export const slice = (n: number) => card(`slice-${n}`, 480, 420, (g) => {
  ell(g, 240, 210, 220, 190, '#0b1b2a'); g.strokeStyle = '#e8f7ff'; g.lineWidth = 16; g.beginPath(); g.ellipse(240, 210, 180 - n * 6, 150 - n * 5, 0, 0, 7); g.stroke();
  ell(g, 185, 190, 62 - n * 3, 90 - n * 6, '#35607e'); ell(g, 295, 190, 62 - n * 3, 90 - n * 6, '#35607e');
  ell(g, 240, 300, 34, 30, '#e8f7ff'); ell(g, 240, 205, 26 + n * 4, 34, '#8fb8d0');
});

export const suitcase = () => card('case', 640, 440, (g) => {
  g.fillStyle = '#c9732f'; g.fillRect(30, 90, 580, 320); line(g, [[240, 90], [240, 40], [400, 40], [400, 90]], '#7a4520', 26);
  g.fillStyle = '#12302f'; g.fillRect(70, 130, 500, 240);
  line(g, [[120, 190], [260, 190]], '#7fe3ff', 26); ell(g, 140, 190, 36, 36, '#7fe3ff'); line(g, [[240, 190], [240, 230]], '#7fe3ff', 18);
  g.strokeStyle = '#ffd36b'; g.lineWidth = 16; g.strokeRect(330, 170, 100, 160); ell(g, 500, 290, 45, 45, '#ff8a7a'); line(g, [[120, 320], [280, 260]], '#b6f59a', 20);
});

export const weld = () => card('weld', 640, 360, (g) => {
  g.fillStyle = '#8b949c'; g.fillRect(30, 80, 580, 200);
  for (let x = 40; x < 600; x += 26) ell(g, x + 8, 180, 22, 40, '#b9c1c8');
  ell(g, 380, 180, 16, 12, '#20242a'); ell(g, 410, 192, 8, 7, '#20242a');
  g.strokeStyle = '#ff5040'; g.lineWidth = 12; g.beginPath(); g.arc(392, 185, 66, 0, 7); g.stroke();
});

export const screen = () => card('screen', 480, 420, (g) => {
  g.fillStyle = '#20242c'; g.fillRect(20, 20, 440, 320); g.fillRect(205, 340, 70, 40); g.fillRect(140, 375, 200, 26);
  g.fillStyle = '#0b1b2a'; g.fillRect(42, 42, 396, 276);
  line(g, [[240, 60], [240, 300]], '#e8f7ff', 14);
  for (let i = 0; i < 6; i++) for (const s of [-1, 1]) line(g, [[240, 80 + i * 36], [240 + s * 80, 92 + i * 36], [240 + s * 130, 130 + i * 30]], '#bfe4f5', 10);
  g.strokeStyle = '#ffd36b'; g.lineWidth = 8; g.strokeRect(280, 130, 90, 80);
});
