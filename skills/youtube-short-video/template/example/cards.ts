import {card} from '../../art';

type C = CanvasRenderingContext2D;
const rr = (g: C, x: number, y: number, w: number, h: number, r: number, c: string) => {
  g.fillStyle = c; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill();
};
const ell = (g: C, x: number, y: number, rx: number, ry: number, c: string) => {
  g.fillStyle = c; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 7); g.fill();
};
const poly = (g: C, p: number[][], c: string) => {
  g.fillStyle = c; g.beginPath(); p.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.fill();
};
const line = (g: C, p: number[][], c: string, w: number) => {
  g.strokeStyle = c; g.lineWidth = w; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath();
  p.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke();
};
const HOLE = '#161214';
const mk = (k: string, w: number, h: number, draw: (g: C) => void) => () => card(`lo-${k}`, w, h, draw);

export const cap = mk('cap', 320, 640, (g) => {
  rr(g, 80, 40, 160, 560, 70, '#2456b8');
  rr(g, 80, 520, 160, 80, 14, '#1b4290');
  rr(g, 218, 120, 44, 330, 20, '#1b4290');
  rr(g, 108, 110, 26, 380, 13, '#5b8ae0');
  ell(g, 160, 84, 40, 28, HOLE);
});

export const barrel = mk('barrel', 280, 760, (g) => {
  poly(g, [[100, 640], [180, 640], [150, 730], [130, 730]], '#c9a24a');
  rr(g, 80, 60, 120, 590, 12, '#dbeaf2');
  rr(g, 122, 100, 36, 540, 8, '#2456b8');
  line(g, [[104, 90], [104, 620]], '#ffffff', 10);
  rr(g, 76, 24, 128, 70, 20, '#2456b8');
  ell(g, 178, 330, 17, 22, HOLE);
});

export const neck = mk('neck', 520, 640, (g) => {
  ell(g, 260, 190, 165, 170, '#eebd94');
  rr(g, 170, 320, 180, 300, 50, '#eebd94');
  rr(g, 40, 560, 440, 70, 30, '#3f8f7a');
  ell(g, 200, 170, 20, 24, '#22181a'); ell(g, 320, 170, 20, 24, '#22181a');
  ell(g, 260, 262, 38, 26, '#6b2430');
  g.fillStyle = '#2b2320'; g.beginPath(); g.ellipse(260, 110, 175, 100, 0, Math.PI, 0); g.fill();
  rr(g, 220, 330, 80, 290, 30, '#e58f8a');
  rr(g, 222, 410, 76, 130, 22, '#2456b8');
  rr(g, 248, 400, 24, 150, 10, HOLE);
});

export const shield = mk('shield', 420, 480, (g) => {
  poly(g, [[40, 70], [210, 24], [380, 70], [360, 300], [210, 456], [60, 300]], '#2d8a63');
  poly(g, [[75, 96], [210, 60], [345, 96], [328, 288], [210, 410], [92, 288]], '#43b583');
  line(g, [[125, 230], [190, 300], [300, 160]], '#ffffff', 42);
});

export const plane = mk('plane', 760, 400, (g) => {
  poly(g, [[60, 190], [40, 60], [130, 60], [220, 180]], '#c9486a');
  rr(g, 60, 150, 650, 130, 65, '#eef1f3');
  poly(g, [[300, 240], [470, 240], [300, 380], [230, 380]], '#aab6c2');
  for (let x = 190; x < 600; x += 52) ell(g, x, 196, 15, 20, '#35607e');
  poly(g, [[618, 172], [668, 180], [694, 210], [626, 210]], '#35607e');
});

// One cabin window with its tiny hole near the bottom of the middle pane.
export const porthole = mk('porthole', 480, 640, (g) => {
  rr(g, 20, 20, 440, 600, 190, '#e4ded2');
  rr(g, 62, 62, 356, 516, 160, '#b9b2a4');
  g.save(); g.beginPath(); g.roundRect(82, 82, 316, 476, 142); g.clip();
  g.fillStyle = '#79c3ee'; g.fillRect(0, 0, 480, 640);
  for (const [x, y, r] of [[140, 360, 70], [220, 380, 90], [330, 350, 60], [120, 210, 34], [170, 200, 44]]) ell(g, x, y, r, r * 0.6, '#ffffff');
  poly(g, [[82, 470], [398, 380], [398, 420], [82, 540]], '#c6ced6');
  g.restore();
  ell(g, 240, 510, 15, 15, '#fff'); ell(g, 240, 510, 10, 10, HOLE);
});

export const pane = (kind: number) => card(`lo-pane-${kind}`, 420, 560, (g) => {
  rr(g, 24, 24, 372, 512, 160, ['#cfd8de', '#8fd0f0', '#3f7fc0'][kind]);
  rr(g, 60, 60, 300, 440, 130, ['#eef4f7', '#c4ebff', '#79b4e6'][kind]);
  line(g, [[120, 200], [200, 110]], '#ffffff', 20);
  if (kind === 1) { ell(g, 210, 440, 20, 20, HOLE); }
});

export const fog = mk('fog', 480, 640, (g) => {
  g.globalAlpha = 0.93;
  for (let i = 0; i < 46; i++) ell(g, 120 + ((i * 97) % 240), 130 + ((i * 61) % 370), 46, 40, '#eef3f6');
});

export const padlock = mk('padlock', 480, 640, (g) => {
  g.strokeStyle = '#aeb7bf'; g.lineWidth = 58; g.beginPath(); g.moveTo(130, 320); g.lineTo(130, 180); g.arc(240, 180, 110, Math.PI, 0); g.lineTo(350, 320); g.stroke();
  rr(g, 60, 290, 360, 320, 50, '#d7a640');
  rr(g, 85, 315, 40, 270, 20, '#efc766');
  // the underside, tipped toward the viewer
  rr(g, 80, 500, 320, 96, 40, '#9a7423');
  rr(g, 150, 532, 90, 32, 8, HOLE);
  ell(g, 312, 548, 22, 22, HOLE);
});

export const drop = mk('drop', 128, 160, (g) => {
  poly(g, [[64, 14], [104, 96], [24, 96]], '#4fb7f0'); ell(g, 64, 104, 41, 41, '#4fb7f0'); ell(g, 50, 100, 9, 16, '#d8f3ff');
});

export const bottle = mk('bottle', 300, 560, (g) => {
  poly(g, [[130, 20], [170, 20], [186, 150], [114, 150]], '#d8d2c0');
  rr(g, 60, 140, 180, 390, 36, '#3a3d46');
  rr(g, 60, 260, 180, 150, 0, '#f3e7c6');
  line(g, [[110, 365], [190, 300]], '#3a3d46', 30); poly(g, [[190, 300], [214, 278], [204, 322]], '#3a3d46');
});

export const pot = mk('pot', 760, 420, (g) => {
  rr(g, 380, 150, 360, 52, 26, '#2b2f38');
  ell(g, 690, 176, 22, 16, '#f3e7c6');
  poly(g, [[40, 110], [390, 110], [370, 370], [60, 370]], '#b9c1c8');
  rr(g, 24, 88, 382, 44, 20, '#8b949c');
  line(g, [[90, 160], [104, 330]], '#e7ecef', 20);
});

export const hangPot = mk('hangpot', 460, 760, (g) => {
  rr(g, 196, 20, 68, 380, 34, '#2b2f38');
  ell(g, 230, 74, 20, 26, '#f3e7c6');
  poly(g, [[60, 420], [400, 420], [370, 720], [90, 720]], '#b9c1c8');
  rr(g, 44, 392, 372, 48, 22, '#8b949c');
  line(g, [[110, 480], [126, 680]], '#e7ecef', 20);
});

export const spoon = mk('spoon', 200, 620, (g) => {
  line(g, [[100, 170], [100, 585]], '#a9713d', 34);
  ell(g, 100, 110, 66, 86, '#a9713d'); ell(g, 100, 100, 44, 62, '#c0362f');
});

export const teapot = mk('teapot', 720, 520, (g) => {
  line(g, [[500, 260], [610, 250], [680, 150]], '#c96a4a', 52);
  g.strokeStyle = '#a8553a'; g.lineWidth = 40; g.beginPath(); g.arc(160, 300, 90, 1.3, 5.0); g.stroke();
  ell(g, 340, 320, 200, 165, '#c96a4a');
  rr(g, 240, 450, 200, 40, 16, '#a8553a');
  ell(g, 340, 165, 130, 45, '#a8553a');
  ell(g, 340, 112, 44, 36, '#a8553a');
  ell(g, 402, 155, 17, 12, HOLE);
  line(g, [[190, 290], [230, 220]], '#f0a98a', 22);
});

export const cup = mk('cup', 360, 320, (g) => {
  g.strokeStyle = '#e9e2d0'; g.lineWidth = 30; g.beginPath(); g.arc(270, 160, 55, -1.4, 1.4); g.stroke();
  poly(g, [[50, 80], [280, 80], [245, 280], [85, 280]], '#f7f2e6');
  ell(g, 165, 82, 115, 26, '#b5651d');
  rr(g, 40, 272, 250, 30, 15, '#d8d2c0');
});

export const basin = mk('basin', 760, 520, (g) => {
  poly(g, [[30, 150], [730, 150], [640, 440], [120, 440]], '#f4f6f7');
  rr(g, 20, 120, 720, 54, 24, '#dfe5e8');
  rr(g, 315, 440, 130, 70, 10, '#aeb7bf');
  rr(g, 330, 208, 100, 40, 20, '#aeb7bf'); rr(g, 342, 217, 76, 22, 11, HOLE);
  ell(g, 380, 414, 46, 13, '#8b949c');
});

export const tap = mk('tap', 260, 360, (g) => {
  g.strokeStyle = '#aeb7bf'; g.lineWidth = 46; g.lineCap = 'round'; g.beginPath(); g.moveTo(190, 330); g.lineTo(190, 120); g.arc(130, 120, 60, 0, Math.PI, true); g.lineTo(70, 160); g.stroke();
  rr(g, 150, 306, 80, 46, 8, '#8b949c'); line(g, [[190, 65], [236, 30]], '#8b949c', 24);
});

export const tape = mk('tape', 560, 440, (g) => {
  rr(g, 220, 40, 320, 340, 80, '#f2b52c');
  ell(g, 390, 210, 100, 100, '#33343c'); ell(g, 390, 210, 38, 38, '#c9c2ae');
  rr(g, 30, 320, 260, 56, 4, '#f7e27a');
  for (let x = 52; x < 260; x += 24) line(g, [[x, 322], [x, x % 48 === 4 ? 352 : 340]], '#33343c', 6);
  rr(g, 12, 300, 34, 100, 4, '#aeb7bf');
});

// The metal end hook seen from the front, with its keyhole slot.
export const hook = mk('hook', 420, 520, (g) => {
  rr(g, 100, 300, 220, 200, 4, '#f7e27a');
  for (let y = 380; y < 500; y += 30) line(g, [[102, y], [y % 60 ? 150 : 180, y]], '#33343c', 8);
  rr(g, 50, 40, 320, 300, 28, '#b9c1c8');
  ell(g, 210, 230, 52, 52, HOLE); rr(g, 188, 100, 44, 130, 22, HOLE);
  for (const x of [120, 300]) ell(g, x, 315, 14, 14, '#6d757d');
});

export const nail = mk('nail', 160, 160, (g) => {
  ell(g, 80, 80, 62, 62, '#6d757d'); ell(g, 80, 80, 42, 42, '#aeb7bf'); ell(g, 66, 66, 13, 10, '#e7ecef');
});

export const phone = mk('phone', 360, 700, (g) => {
  rr(g, 40, 20, 280, 660, 56, '#3b5f9e');
  rr(g, 62, 44, 168, 190, 40, '#2d4a7e');
  for (const [x, y] of [[108, 94], [108, 184], [184, 139]]) { ell(g, x, y, 38, 38, '#12151c'); ell(g, x, y, 20, 20, '#2b3a55'); ell(g, x - 7, y - 7, 6, 6, '#bfe4f5'); }
  ell(g, 262, 139, 12, 12, HOLE);
});

export const phoneFront = mk('phonefront', 360, 700, (g) => {
  rr(g, 40, 20, 280, 660, 56, '#20242c');
  rr(g, 60, 44, 240, 606, 38, '#dfeaf2');
  ell(g, 180, 250, 58, 58, '#8a7a5c'); rr(g, 100, 320, 160, 150, 70, '#8a7a5c');
  ell(g, 180, 570, 42, 42, '#2d8a63');
  ell(g, 132, 668, 8, 8, '#aeb7bf'); ell(g, 180, 30, 8, 8, '#aeb7bf');
});

export const dog = mk('dog', 460, 440, (g) => {
  ell(g, 230, 300, 120, 100, '#c98a4b'); ell(g, 230, 170, 110, 105, '#d99b5c');
  ell(g, 112, 160, 42, 100, '#8b5a2b'); ell(g, 348, 160, 42, 100, '#8b5a2b');
  ell(g, 190, 150, 16, 20, HOLE); ell(g, 270, 150, 16, 20, HOLE); ell(g, 230, 205, 30, 20, HOLE);
  ell(g, 230, 258, 26, 38, '#d96a6a');
  for (const x of [165, 295]) ell(g, x, 392, 46, 26, '#d99b5c');
});

export const shoe = mk('shoe', 760, 460, (g) => {
  g.fillStyle = '#d9534a'; g.beginPath(); g.moveTo(60, 340); g.lineTo(80, 110); g.quadraticCurveTo(160, 60, 230, 120); g.lineTo(470, 220); g.quadraticCurveTo(720, 240, 715, 350); g.closePath(); g.fill();
  rr(g, 45, 325, 680, 80, 40, '#f7f2e6');
  line(g, [[70, 378], [700, 378]], '#33343c', 14);
  line(g, [[240, 140], [455, 232]], '#a8342f', 60);
  for (const [x, y] of [[170, 140], [250, 158], [310, 184], [370, 210], [430, 236]]) ell(g, x, y, 15, 15, HOLE);
  for (let i = 1; i < 4; i++) { line(g, [[250 + i * 60 - 60, 158 + i * 26 - 26], [280 + i * 60, 150 + i * 26 - 20]], '#fbf4e6', 13); }
});

export const laces = mk('laces', 760, 460, (g) => {
  line(g, [[170, 140], [215, 85], [250, 158]], '#ffd36b', 20);
  line(g, [[170, 140], [260, 190], [160, 230]], '#ffd36b', 20);
});

export const legoHead = mk('lego', 420, 520, (g) => {
  rr(g, 120, 40, 180, 100, 26, '#e5b514');
  rr(g, 50, 105, 320, 340, 90, '#f7cb23');
  rr(g, 120, 420, 180, 80, 18, '#e5b514');
  ell(g, 210, 66, 58, 22, HOLE);
  ell(g, 150, 250, 24, 30, HOLE); ell(g, 270, 250, 24, 30, HOLE);
  g.strokeStyle = HOLE; g.lineWidth = 16; g.beginPath(); g.arc(210, 300, 70, 0.4, 2.74); g.stroke();
});

export const pipe = mk('pipe', 520, 720, (g) => {
  rr(g, 60, 20, 400, 680, 100, '#e58f8a');
  rr(g, 120, 20, 280, 680, 40, '#7c2f3c');
});


export const num = mk('num', 520, 220, (g) => {
  rr(g, 20, 20, 480, 180, 30, '#2d4a5e');
  g.fillStyle = '#fbf4e6'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '900 130px "DejaVu Serif", serif';
  g.fillText('11540', 260, 116);
});
