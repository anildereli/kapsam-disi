// cast2.js — testçi (Ayşe; Ahmet aynı çizimin paletle değişmiş hali), PO (Hikmet), the "P" park paddle,
// lanyard badges, thought bubbles with icons, and the daily timer box.
// Same conventions as chars.js: origin at the feet, y down; face = 1 looks right, -1 mirrors.
import { clamp, lerp, hash, TAU } from '/core/lib.js';
import { INK, g, tx, push, pop, translate, rotate, scale, shape, fillOnly, stroke, ell, arc, spline, rr, rect, noodle, dot, text } from './toon.js';
import { eye, mouth, hand, sweat, PAL } from './chars.js';

export const PAL2 = {
  skinS: '#a86a45', skinSs: '#8a5236', hairS: '#24171a', sweater: '#e2a93b', sweaterS: '#c48b22', cord: '#6b4a3a', cordS: '#563a2d', lens: '#dff3ff',
  skinK: '#f0c3a0', skinKs: '#d9a07c', hairK: '#3b2a22', navy: '#2c3a63', navyS: '#212c4d', lime: '#9ccf3c', limeS: '#7eae27', shirtK: '#f6f3ea', shoeK: '#5a3a26',
  sign: '#2a62c9', signS: '#1f4ea3', xtel: '#9ccf3c', ylan: '#ff9f1c', zlan: '#8a7fb0',
};

// —— lanyard badge (drawn in body space) ——
export function badge(x, y, { col = PAL2.ylan, line1 = 'YAZILIM', line2 = '', tape = '' } = {}) {
  stroke([[x - 26, y - 120], [x - 8, y - 30]], 4, { line: col }); stroke([[x + 26, y - 120], [x + 8, y - 30]], 4, { line: col });
  shape(rr(x - 30, y - 34, 60, 76, 8), { fill: '#fffdf6', lw: 5, shade: () => fillOnly(rect(x - 34, y - 38, 68, 22), col, { boil: .2 }) });
  text(line1, x, y - 24, { font: '800 15px "Baloo 2"', fill: '#fff' });
  if (line2) text(line2, x, y + 8, { font: '800 13px "Baloo 2"', fill: INK });
  if (tape) {
    push(); translate(x + 6, y + 28); rotate(-.18);
    shape(rect(-30, -11, 60, 22), { fill: '#fff3a8', lw: 3 });
    text(tape, 0, 1, { font: '800 16px "Baloo 2"', fill: '#c0392b' });
    pop();
  }
}

// —— the park paddle: blue road sign with a white P on a stick (held at the grip, sign above) ——
export function paddle(x, y, a = 0, s = 1) {
  push(); translate(x, y); rotate(a); scale(s);
  shape(rr(-9, -170, 18, 190, 6), { fill: '#d9d2c2', lw: 5 });
  shape(rr(-78, -320, 156, 156, 22), { fill: '#ffffff', lw: 7 });
  fillOnly(rr(-64, -306, 128, 128, 16), PAL2.sign, { boil: .3 });
  text('P', 0, -238, { font: '400 104px "Paytone One"', fill: '#ffffff' });
  pop();
}

// —— Ayşe: tester (Z) ——
export function ayse(P) {
  const f = P.face ?? 1;
  push(); translate(P.x, P.y + (P.bob || 0)); scale((P.s ?? 1) * f, (P.s ?? 1) * (P.sq ?? 1));
  const legL = P.legL || [0, 0], legR = P.legR || [0, 0];
  for (const [sx, lg] of [[-1, legL], [1, legR]]) {
    const hip = [sx * 26, -146], ank = [sx * 28 + lg[0], -24 + lg[1]];
    shape(noodle(hip, ank, sx * -4, 42, 32), { fill: sx < 0 ? PAL2.cordS : PAL2.cord, lw: 7 });
    shape(spline([[ank[0] - 26, ank[1] + 22], [ank[0] - 22, ank[1] - 4], [ank[0] + 12, ank[1] - 8], [ank[0] + 42, ank[1] + 6], [ank[0] + 40, ank[1] + 24]]), { fill: '#3a3550', lw: 6 });
  }
  push(); rotate(P.lean ?? 0);
  const shB = [-64, -360], shF = [58, -358];
  const armB = P.armL || { h: [-16, 172], bend: -16 }, armF = P.armR || { h: [16, 170], bend: 16 };
  const drawArm = (sh, arm, holding) => {
    const hp = [sh[0] + arm.h[0], sh[1] + arm.h[1]];
    shape(noodle(sh, hp, arm.bend ?? 0, 40, 32), { fill: PAL2.sweater, lw: 7 });
    const ang = Math.atan2(hp[1] - sh[1], hp[0] - sh[0]);
    shape(ell(hp[0] - Math.cos(ang) * 4, hp[1] - Math.sin(ang) * 4, 20, 18, 16), { fill: PAL2.sweaterS, lw: 6 });
    if (holding === 'lens') {   // magnifying glass
      push(); translate(hp[0], hp[1]); rotate(ang - Math.PI / 2 + (arm.la || 0));
      shape(rr(-8, -10, 16, 70, 6), { fill: '#8a5431', lw: 5 });
      shape(ell(0, 96, 40, 40, 28), { fill: PAL2.lens, lw: 7, shade: () => stroke(arc(-8, 88, 22, 22, Math.PI * 1.1, Math.PI * 1.5, 8), 5, { line: '#fff' }) });
      pop();
    }
    hand(hp[0], hp[1], ang, 19, PAL2.skinS, { fist: !!holding });
  };
  drawArm(shB, armB, P.holdL);
  // chunky sweater with ribbed hem
  const body = spline([[-36, -392], [-90, -368], [-102, -260], [-108, -140], [0, -128], [106, -136], [98, -258], [86, -364], [36, -392]]);
  shape(body, {
    fill: PAL2.sweater, lw: 7, shade: () => {
      fillOnly(spline([[-140, -390], [-62, -366], [-76, -250], [-70, -120], [-150, -120]]), PAL2.sweaterS, { boil: .4 });
      for (let k = -100; k < 110; k += 22) stroke([[k, -170], [k + 2, -134]], 3, { line: PAL2.sweaterS });
      for (let k = 0; k < 3; k++) stroke(spline([[-60, -300 + k * 40], [-20, -310 + k * 40], [20, -300 + k * 40], [60, -310 + k * 40]], false), 3, { line: PAL2.sweaterS });
    }
  });
  shape(spline([[-32, -396], [0, -372], [34, -396], [0, -406]]), { fill: PAL2.sweaterS, lw: 6 });   // roll neck
  badge(-40, -250, { col: PAL2.zlan, line1: 'TEST', line2: 'TESTÇİ' });
  shape(noodle([4, -398], [12, -432], 3, 28, 28), { fill: PAL2.skinS, lw: 6 });
  push(); translate(24, -522); rotate(P.headTilt ?? 0);
  headAyse(P);
  pop();
  drawArm(shF, armF, P.holdR);
  pop();
  if (P.sweat != null) { const u = P.sweat % 1; sweat(-70, -640 + u * 40, 1); }
  pop();
}
function headAyse(P) {
  // curly hair cloud behind
  const curls = [];
  for (let i = 0; i < 26; i++) { const a = i / 26 * TAU, r = (i % 2 ? 128 : 112); curls.push([-4 + Math.cos(a) * r, -18 + Math.sin(a) * r * .92]); }
  shape(spline(curls), { fill: PAL2.hairS, lw: 7 });
  shape(ell(-64, 14, 14, 20, 16), { fill: PAL2.skinS, lw: 6 });
  const HD = spline([[-4, -92], [50, -88], [80, -46], [84, 14], [74, 62], [44, 94], [2, 100], [-40, 82], [-66, 36], [-68, -26], [-48, -76]]);
  shape(HD, { fill: PAL2.skinS, lw: 7, shade: () => fillOnly(spline([[-90, -20], [-50, -70], [-58, 40], [-20, 110], [-100, 110]]), PAL2.skinSs, { boil: .3 }) });
  // fringe of curls
  for (const [cx, cy, r] of [[-40, -78, 30], [-6, -96, 32], [30, -92, 30], [62, -70, 26]]) shape(ell(cx, cy, r, r * .85, 16), { fill: PAL2.hairS, lw: 6 });
  // eyes behind big round glasses
  const look = P.look || [0, 0], lid = P.blink ? 1 : (P.lid ?? .15);
  eye(12, -4, 24, 26, { lid, look, pupil: 4.6, skin: PAL2.skinS, closed: !!P.closed });
  eye(60, -6, 20, 24, { lid, look, pupil: 4.2, skin: PAL2.skinS, closed: !!P.closed });
  for (const [gx, gr] of [[12, 40], [62, 34]]) shape(ell(gx, -4, gr, gr, 28), { fill: 'rgba(223,243,255,.28)', lw: 6 });
  stroke([[50, -6], [30, -6]], 5);
  const br = P.brow ?? 0;
  stroke([[-14, -52 - br * 8], [30, -56 - br * 10]], 6); stroke([[48, -56 - br * 10], [84, -50 - br * 6]], 6);
  shape(spline([[36, 14], [44, 34], [38, 40], [28, 38]]), { fill: PAL2.skinS, lw: 5 });
  const m = P.mouth || {};
  mouth(40, 66, 46, { o: m.o || 0, w: m.w ?? 1, sm: m.sm ?? .2, skew: m.skew || 0, lw: 6 });
}

// —— Hikmet: PO from the telecom client ——
export function hikmet(P) {
  const f = P.face ?? 1;
  push(); translate(P.x, P.y + (P.bob || 0)); scale((P.s ?? 1) * f, (P.s ?? 1) * (P.sq ?? 1));
  const legL = P.legL || [0, 0], legR = P.legR || [0, 0];
  for (const [sx, lg] of [[-1, legL], [1, legR]]) {
    const hip = [sx * 28, -142], ank = [sx * 30 + lg[0], -24 + lg[1]];
    shape(noodle(hip, ank, sx * -3, 42, 34), { fill: sx < 0 ? PAL2.navyS : PAL2.navy, lw: 7 });
    shape(spline([[ank[0] - 28, ank[1] + 22], [ank[0] - 24, ank[1] - 4], [ank[0] + 12, ank[1] - 6], [ank[0] + 50, ank[1] + 10], [ank[0] + 48, ank[1] + 24]]), { fill: PAL2.shoeK, lw: 6 });
  }
  push(); rotate(P.lean ?? 0);
  const shB = [-74, -380], shF = [70, -378];
  const armB = P.armL || { h: [-16, 186], bend: -14 }, armF = P.armR || { h: [16, 184], bend: 14 };
  const drawArm = (sh, arm, holding) => {
    const hp = [sh[0] + arm.h[0], sh[1] + arm.h[1]];
    shape(noodle(sh, hp, arm.bend ?? 0, 44, 36), { fill: PAL2.navy, lw: 7 });
    const ang = Math.atan2(hp[1] - sh[1], hp[0] - sh[0]);
    shape(ell(hp[0] - Math.cos(ang) * 6, hp[1] - Math.sin(ang) * 6, 20, 18, 16), { fill: PAL2.shirtK, lw: 5 });
    if (holding === 'tablet') {
      push(); translate(hp[0] + 10, hp[1] - 40); rotate((arm.ta || 0) - (P.lean || 0));
      shape(rr(-70, -96, 140, 190, 14), { fill: '#2b2b33', lw: 6 });
      shape(rr(-58, -82, 116, 160, 8), { fill: '#e9f6d6', lw: 4, shade: () => {
        fillOnly(rect(-70, -90, 150, 34), PAL2.xtel, { boil: .2 });
        for (let k = 0; k < 4; k++) fillOnly(rr(-44, -36 + k * 26, 60 + hash(k) * 30, 12, 6), '#b8c9a0', { boil: .2 });
      } });
      text('X', -38, -66, { font: '400 26px "Paytone One"', fill: '#fff' });
      pop();
    }
    hand(hp[0], hp[1], ang, 21, PAL2.skinK, { fist: !!holding || arm.fist });
  };
  drawArm(shB, armB, P.holdL);
  // blazer over a lime polo, a bit of a belly
  const body = spline([[-40, -404], [-96, -384], [-112, -270], [-116, -136], [0, -122], [118, -132], [116, -262], [96, -380], [40, -404]]);
  shape(body, {
    fill: PAL2.navy, lw: 7, shade: () => {
      fillOnly([[-32, -404], [32, -404], [20, -250], [-20, -250]], PAL2.lime, { boil: .3 });
      fillOnly(spline([[-150, -400], [-70, -380], [-84, -250], [-76, -110], [-160, -110]]), PAL2.navyS, { boil: .4 });
    }
  });
  // lapels + collar
  shape([[-32, -402], [-62, -380], [-22, -250], [-12, -250]], { fill: PAL2.navyS, lw: 5 });
  shape([[32, -402], [62, -380], [22, -250], [12, -250]], { fill: PAL2.navyS, lw: 5 });
  shape([[-30, -404], [0, -384], [30, -404], [0, -414]], { fill: PAL2.limeS, lw: 5 });
  if (P.tie) shape([[0, -398], [-13, -384], [-9, -282], [0, -262], [9, -282], [13, -384]], { fill: P.tie, lw: 5 });
  for (const by of [-220, -170]) dot(0, by, 6, '#f6f3ea');
  badge(-58, -250, P.badge ?? { col: PAL2.xtel, line1: 'TELEKOM', line2: 'PO' });
  shape(noodle([6, -404], [14, -440], 3, 30, 30), { fill: PAL2.skinK, lw: 6 });
  push(); translate(28, -532); rotate(P.headTilt ?? 0);
  headHikmet(P);
  pop();
  drawArm(shF, armF, P.holdR);
  pop();
  pop();
}
function headHikmet(P) {
  shape(ell(-70, 12, 15, 22, 16), { fill: PAL2.skinK, lw: 6 });
  const HD = spline([[-6, -100], [56, -96], [88, -52], [92, 16], [82, 70], [48, 102], [0, 108], [-44, 90], [-74, 40], [-78, -30], [-56, -82]]);
  shape(HD, { fill: PAL2.skinK, lw: 7, shade: () => fillOnly(spline([[-96, -20], [-56, -70], [-64, 40], [-24, 120], [-110, 120]]), PAL2.skinKs, { boil: .3 }) });
  // slicked hair with a side part and a shine
  if (P.bald) {   // bald crown with a shine, hair only around the back and the ear
    shape(spline([[-82, 30], [-90, -20], [-80, -62], [-60, -74], [-62, -40], [-66, 0], [-62, 30]]), { fill: PAL2.hairK, lw: 6 });
    stroke(arc(10, -78, 30, 12, Math.PI * 1.15, Math.PI * 1.75, 8), 6, { line: '#ffffff' });
  } else shape(spline([[-80, -20], [-76, -84], [-20, -124], [50, -120], [94, -80], [96, -46], [40, -70], [-10, -74], [-50, -52]]), { fill: PAL2.hairK, lw: 7, shade: () => stroke(spline([[-30, -100], [10, -108], [50, -100]], false), 5, { line: '#6b5144' }) });
  const look = P.look || [0, 0], lid = P.blink ? 1 : (P.lid ?? .2);
  eye(12, -10, 24, 24, { lid, look, pupil: 4.4, skin: PAL2.skinK, closed: !!P.closed, lower: P.smileEyes ?? .25 });
  eye(62, -12, 20, 22, { lid, look, pupil: 4, skin: PAL2.skinK, closed: !!P.closed, lower: P.smileEyes ?? .25 });
  const br = P.brow ?? .4;
  stroke(arc(14, -46 - br * 8, 24, 10, Math.PI * 1.1, Math.PI * 1.9, 10), 7); stroke(arc(64, -48 - br * 8, 20, 9, Math.PI * 1.1, Math.PI * 1.9, 10), 7);
  shape(spline([[40, 4], [52, 30], [46, 38], [34, 36]]), { fill: PAL2.skinK, lw: 5 });
  if (P.beard) shape(spline([[-62, 30], [-50, 84], [-6, 116], [46, 112], [84, 74], [90, 30], [72, 58], [44, 88], [8, 90], [-26, 74]]), { fill: PAL2.hairK, lw: 6 });
  const m = P.mouth || {};
  mouth(42, 72, 60, { o: m.o ?? .25, w: m.w ?? 1.1, sm: m.sm ?? .9, skew: m.skew || 0, lw: 6 });
  // moustache
  if (P.stache !== false) shape(spline([[8, 52], [26, 42], [42, 48], [58, 42], [78, 52], [60, 60], [42, 56], [24, 60]]), { fill: PAL2.hairK, lw: 5 });
}

// —— thought bubble with an icon. tail points to (tx, ty) in the same space ——
export function bubble(x, y, s, kind, t, { tail = null, a = 0 } = {}) {
  if (s <= .01) return;
  if (tail) for (let i = 0; i < 3; i++) { const u = (i + 1) / 4; shape(ell(lerp(x, tail[0], u), lerp(y + 90 * s, tail[1], u), (16 - i * 4) * s, (14 - i * 3) * s, 12), { fill: '#fff', lw: 5 }); }
  push(); translate(x, y); rotate(a); scale(s);
  const pts = [];
  for (let i = 0; i < 44; i++) { const an = i / 44 * TAU, k = .9 + .12 * Math.abs(Math.sin(an * 5 + .4)); pts.push([Math.cos(an) * 170 * k, Math.sin(an) * 118 * k]); }
  shape(pts, { fill: '#ffffff', lw: 7 });
  icon(kind, t);
  pop();
}
function icon(kind, t) {
  if (kind === 'test') {   // a smoking test server with a bug on it
    shape(rr(-62, -66, 124, 132, 10), { fill: '#5b6175', lw: 6 });
    for (let k = 0; k < 3; k++) { shape(rr(-50, -54 + k * 40, 100, 30, 6), { fill: '#3a3f50', lw: 4 }); dot(36, -39 + k * 40, 6, k === 1 ? '#ff5a4f' : '#7be07b'); }
    for (let k = 0; k < 3; k++) { const u = (t * .8 + k / 3) % 1; fillOnly(ell(-20 + k * 24 + u * 20, -80 - u * 50, 14 + u * 10, 12 + u * 8, 12), `rgba(120,120,130,${.7 * (1 - u)})`, { boil: .4 }); }
    push(); translate(64, 40); rotate(.4);
    shape(ell(0, 0, 26, 20, 16), { fill: '#e8463c', lw: 5 }); stroke([[0, -20], [0, 20]], 4);
    for (const s of [-1, 1]) for (let k = -1; k <= 1; k++) stroke([[s * 20, k * 10], [s * 34, k * 14]], 3);
    fillOnly(ell(28, 0, 10, 10, 10), INK);
    pop();
  } else if (kind === 'kampanya') {   // phone screen with a campaign banner
    shape(rr(-50, -86, 100, 172, 14), { fill: '#2b2b33', lw: 6 });
    shape(rr(-40, -72, 80, 144, 6), { fill: '#fff', lw: 3, shade: () => fillOnly(rect(-44, -40, 90, 46), '#e8463c', { boil: .2 }) });
    text('%50', 0, -16, { font: '400 32px "Paytone One"', fill: '#fff' });
    for (let k = 0; k < 3; k++) fillOnly(rr(-28, 20 + k * 16, 56 - k * 10, 8, 4), '#c9c3b5', { boil: .2 });
    for (const [sx, sy] of [[-90, -50], [86, -60], [92, 40]]) { push(); translate(sx, sy); rotate(t * 2); stroke([[-14, 0], [14, 0]], 5, { line: '#ffc94a' }); stroke([[0, -14], [0, 14]], 5, { line: '#ffc94a' }); pop(); }
  } else if (kind === 'fatura') {   // invoice with a lira sign
    shape([[-60, -80], [40, -80], [62, -58], [62, 82], [-60, 82]], { fill: '#fffdf6', lw: 6 });
    for (let k = 0; k < 4; k++) stroke([[-40, -40 + k * 22], [30 - (k % 2) * 20, -40 + k * 22]], 4, { line: '#b9b2a2' });
    text('₺', 20, 50, { font: '800 64px "Baloo 2"', fill: '#c0392b' });
  } else if (kind === 'cagri') {   // headset
    stroke(arc(0, 10, 66, 70, Math.PI * 1.05, Math.PI * 1.95, 18), 14, { line: '#3a3550' });
    for (const sx of [-1, 1]) shape(rr(sx * 66 - 20, 0, 40, 62, 14), { fill: '#ff9f1c', lw: 6 });
    stroke(spline([[-62, 50], [-50, 86], [-10, 96]], false), 6); fillOnly(ell(0, 96, 14, 10, 10), INK);
    for (let k = 0; k < 3; k++) { const u = (t * 2 + k / 3) % 1; stroke(arc(78, -10, 30 + u * 30, 30 + u * 30, -.6, .6, 8), 4, { line: `rgba(232,70,60,${1 - u})` }); }
  }
}

// —— the daily timer box (wall-mounted), drawn around (0, 0); sec = elapsed seconds shown ——
export function timerBox(sec, t, { state = 'run', glow = 0 } = {}) {
  shape(rr(-420, -250, 840, 520, 40), { fill: '#3a3550', lw: 9, shade: () => fillOnly(rect(-420, 150, 840, 130), '#2e2a42', { boil: .2 }) });
  text('DAILY', 0, -196, { font: '400 64px VT323', fill: '#ffe14d' });
  shape(rr(-360, -150, 720, 250, 20), { fill: '#120e1c', lw: 7 });
  const s = Math.max(0, Math.floor(sec)), mm = String(Math.floor(s / 60)).padStart(2, '0'), ss_ = String(s % 60).padStart(2, '0');
  const col = state === 'stop' ? (Math.floor(t * 6) % 2 ? '#7cff8a' : '#ffe14d') : state === 'race' ? '#ff5a4f' : '#7cff8a';
  text('88:88', 0, -22, { font: '400 230px VT323', fill: 'rgba(255,255,255,.05)' });
  text(`${mm}:${ss_}`, 0, -22, { font: '400 230px VT323', fill: col });
  text('HEDEF 15:00', 0, 136, { font: '400 52px VT323', fill: '#e6d4ff' });
  // the big button
  shape(ell(0, 250, 150, 52, 28), { fill: '#6e1f22', lw: 8 });
  shape(ell(0, 228 + glow * 18, 140, 48, 28), { fill: state === 'stop' ? '#ff5a4f' : '#4fd06a', lw: 8 });
  text(state === 'idle' ? 'BAŞLAT' : 'DURDUR', 0, 228 + glow * 18, { font: '400 52px VT323', fill: '#fff' });
}

// —— palette swap: draw a character with some colours replaced (for the second analyst/developer/tester) ——
export function withPal(objs, fn) {
  const saved = objs.map(([o, over]) => { const b = {}; for (const k in over) { b[k] = o[k]; o[k] = over[k]; } return [o, b]; });
  try { fn(); } finally { for (const [o, b] of saved) Object.assign(o, b); }
}

// —— remote video call: a wall monitor with one tile per remote person (testers, PO) ——
// tiles: [{ draw: P => …, label: 'TESTÇİ', wall: '#…', talking: bool, muted: bool, P: {…} }]; drawn around (0,0) centre.
function clipQuad(x, y, w, h) {
  const c = [tx(x, y), tx(x + w, y), tx(x + w, y + h), tx(x, y + h)];
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.beginPath(); g.moveTo(...c[0]); for (const p of c.slice(1)) g.lineTo(...p); g.closePath(); g.clip();
}
export function callTile(x, y, w, h, tile, t) {
  shape(rr(x, y, w, h, 18), { fill: tile.off ? '#2a2438' : (tile.wall || '#d8cfe8'), lw: 6 });
  clipQuad(x + 4, y + 4, w - 8, h - 8);
  if (tile.off) {   // camera off: a plain person badge
    const r = Math.min(w, h) * .22;
    push(); translate(x + w / 2, y + h * .44);
    shape(ell(0, 0, r, r, 24), { fill: tile.offCol || '#5a4f6e', lw: 5 });
    fillOnly(ell(0, -r * .22, r * .3, r * .3, 16), '#ffffff', { boil: .2 });
    fillOnly([...arc(0, r * .62, r * .55, r * .42, Math.PI, TAU, 12)], '#ffffff', { boil: .2 });
    pop();
    if (tile.offNote) text(tile.offNote, x + w / 2, y + h * .8, { font: `800 ${Math.round(Math.max(16, Math.min(38, w * .06)))}px "Baloo 2"`, fill: '#cfc4e8' });
  } else {
    // a hint of each person's room
    push(); translate(x, y);
    if (tile.home === 'window') { fillOnly(rr(w * .6, h * .1, w * .32, h * .38, 6), '#bfe4ff', { boil: .2 }); stroke([[w * .76, h * .1], [w * .76, h * .48]], 4, { line: '#ffffff' }); }
    else if (tile.home === 'office') {
      for (let k = 1; k < 4; k++) stroke([[w * k / 4, 0], [w * k / 4, h]], 3, { line: 'rgba(0,0,0,.07)' });
      fillOnly(rr(w * .66, h * .08, w * .3, h * .3, 6), '#f7f4ec', { boil: .2 });
      ['#ffe14d', '#ff9ecb', '#7fe3f0', '#ffe14d'].forEach((c, k) => fillOnly(rect(w * (.69 + (k % 2) * .13), h * (.12 + Math.floor(k / 2) * .12), w * .09, h * .09), c, { boil: .2 }));
    }
    else { fillOnly(rect(w * .06, h * .3, w * .3, 8), '#8a6a4a', { boil: .2 }); for (let k = 0; k < 3; k++) fillOnly(rect(w * .08 + k * 18, h * .3 - 34 + k * 4, 14, 34 - k * 4), ['#e8463c', '#2ec4b6', '#ffc94a'][k], { boil: .2 }); }
    pop();
    if (tile.under) tile.under(x + w / 2, y + h / 2, Math.min(w, h));
    const k = tile.k ?? 1, z = tile.zoom ?? 1, sc = h / 380 * z;
    if (k > .01) { push(); translate(x + w * (tile.cx ?? .44), y + h * .46 + 540 * sc + (1 - k) * h * .9); scale(sc); tile.draw({ x: 0, y: 0, s: 1, face: tile.face ?? 1, t, ...(tile.P || {}) }); pop(); }
    if (tile.over) tile.over(x, y, w, h);
  }
  if (tile.lost) {   // frozen frame + "bağlantı koptu"
    fillOnly(rect(x, y, w, h), 'rgba(20,14,28,.55)', { boil: 0 });
    text('Bağlantı koptu…', x + w / 2, y + h * .45, { font: `800 ${Math.round(Math.max(18, w * .07))}px "Baloo 2"`, fill: '#fff' });
  }
  g.restore();
  // speaking ring, name bar, mic
  if (tile.talking) shape(rr(x - 2, y - 2, w + 4, h + 4, 20), { fill: null, stroke: true, lw: 9, line: '#4fd06a', closed: true });
  const fs = Math.round(Math.max(15, Math.min(30, w * .07)));
  g.setTransform(1, 0, 0, 1, 0, 0); g.font = `800 ${fs}px "Baloo 2"`;
  const label = tile.short && g.measureText(tile.label).width + fs * 1.4 > w - 60 ? tile.short : tile.label;   // narrow thumbnails show the name only
  const bw = Math.min(w - 60, g.measureText(label).width + fs * 1.4);
  shape(rr(x + 10, y + h - fs * 1.7, bw, fs * 1.4, 10), { fill: 'rgba(20,14,28,.82)', lw: 0, stroke: false });
  text(label, x + 10 + bw / 2, y + h - fs, { font: `800 ${fs}px "Baloo 2"`, fill: '#ffffff' });
  push(); translate(x + w - fs * 1.2, y + h - fs);
  const mr = fs * .62;
  shape(ell(0, 0, mr, mr, 16), { fill: tile.muted ? '#e8463c' : '#3a3550', lw: 4 });
  shape(rr(-mr * .28, -mr * .6, mr * .56, mr * .85, mr * .28), { fill: '#ffffff', lw: 2 });
  if (tile.muted) stroke([[-mr * .55, mr * .55], [mr * .55, -mr * .65]], 4, { line: '#ffffff' });
  pop();
}
export function callScreen(tiles, t, { w = 900, h = 520, title = 'DAILY · Görüntülü görüşme', badgeText = 'REMOTE', stand = true } = {}) {
  // monitor body on a stand
  if (stand) { shape(rr(-60, h / 2 + 20, 120, 80, 10), { fill: '#3a3550', lw: 7 }); shape(rr(-170, h / 2 + 90, 340, 30, 12), { fill: '#3a3550', lw: 7 }); }
  shape(rr(-w / 2 - 26, -h / 2 - 26, w + 52, h + 52, 30), { fill: '#2b2638', lw: 9 });
  shape(rr(-w / 2, -h / 2, w, h, 16), { fill: '#141020', lw: 5 });
  // call header
  text(title, -w / 2 + 24, -h / 2 + 34, { font: '800 30px "Baloo 2"', fill: '#e6d4ff', align: 'left' });
  dot(w / 2 - 210, -h / 2 + 34, 9, Math.floor(t * 2) % 2 ? '#e8463c' : '#ff8a80');
  shape(rr(w / 2 - 190, -h / 2 + 14, 166, 40, 12), { fill: '#7b3fe4', lw: 4 });
  text(badgeText, w / 2 - 107, -h / 2 + 35, { font: '800 26px "Baloo 2"', fill: '#ffffff' });
  // tiles in one row
  // tiles share the row by weight (wgt 0..1 lets a tile slide in)
  const ws = tiles.map(tl => tl.wgt ?? 1), sw = ws.reduce((a, b) => a + b, 0), gap = 18, th = h - 140;
  const free = w - 40 - gap * (tiles.length - 1) * Math.min(1, sw); let xx = -w / 2 + 20;
  tiles.forEach((tl, i) => { const tw = free * ws[i] / sw; if (tw > 12) callTile(xx, -h / 2 + 70, tw, th, tl, t); xx += tw + gap * Math.min(1, ws[i]); });
  // control bar
  const by = h / 2 - 36;
  [['#3a3550', 'mic'], ['#3a3550', 'cam'], ['#e8463c', 'end']].forEach(([c, k], i) => {
    push(); translate((i - 1) * 90, by);
    shape(ell(0, 0, 30, 30, 18), { fill: c, lw: 4 });
    if (k === 'mic') shape(rr(-6, -14, 12, 20, 6), { fill: '#fff', lw: 2 });
    if (k === 'cam') shape(rr(-14, -9, 22, 18, 4), { fill: '#fff', lw: 2 });
    if (k === 'end') { push(); rotate(2.3); shape(rr(-16, -5, 32, 10, 5), { fill: '#fff', lw: 2 }); pop(); }
    pop();
  });
}
