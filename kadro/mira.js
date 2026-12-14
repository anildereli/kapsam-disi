// mira.js — Mira, the series' lead: senior analyst + Scrum Master. A pretty young woman with long, springy blonde curls,
// big blue eyes, pink lips, a fitted coral cardigan, a pencil behind her ear and the "ANALİST +SM" badge.
// Same conventions as chars.js: origin at the feet, y down; face = 1 looks right (3/4 view), -1 mirrors.
// P: {x,y,s,face,lean,bob,sq,t,look,lid,lower,blink,closed,eyeS,pupil,brow,mouth,mouthS,headTilt,mood,armR,armL,holdR,holdL,cardR,cardL,legL,legR,nerv,sweat}
// mood: 'happy' (default) | 'angry' | 'sad' | 'neutral'
import { hash, TAU } from '/core/lib.js';
import { INK, push, pop, translate, rotate, scale, shape, fillOnly, stroke, ell, arc, spline, rr, rect, noodle, quad, dot } from './toon.js';
import { eye, hand, card, sweat, PAL } from './chars.js';
import { badge, paddle } from './cast2.js';

export const MP = {
  skin: '#f7d6bd', skinS: '#e6b597', hair: '#f8d36c', hairS: '#dda83c', hairL: '#fff0b8', brow: '#b9862f',
  iris: '#3a8ef0', irisD: '#1f5fb8', card: '#ff8270', cardS: '#e5604f', blouse: '#fffaf0', jeans: '#34477a', jeansS: '#26355e',
  lip: '#e85c7a', lipD: '#b83c5a', blush: 'rgba(250,128,140,.42)', gold: '#e8b830', shoe: '#fbf8f2', sole: '#ff8270',
};

// a closed outline with springy curls along its edge (scallops of length per, height amp)
function curly(pts, amp, per) {
  const P = [...pts, pts[0]]; let cx = 0, cy = 0; for (const [x, y] of pts) { cx += x; cy += y; } cx /= pts.length; cy /= pts.length;
  const out = []; let s = 0, sg = 0;
  for (let i = 0; i < P.length - 1; i++) {
    const [x0, y0] = P[i], [x1, y1] = P[i + 1], L = Math.hypot(x1 - x0, y1 - y0); if (L < 1e-6) continue;
    let nx = (y1 - y0) / L, ny = -(x1 - x0) / L;
    if (!sg) sg = ((x0 + x1) / 2 - cx) * nx + ((y0 + y1) / 2 - cy) * ny > 0 ? 1 : -1;
    nx *= sg; ny *= sg;
    const n = Math.max(1, Math.ceil(L / 3));
    for (let k = 0; k < n; k++) { const u = k / n, d = amp * Math.abs(Math.sin(Math.PI * (s + L * u) / per)); out.push([x0 + (x1 - x0) * u + nx * d, y0 + (y1 - y0) * u + ny * d]); }
    s += L;
  }
  return out;
}
const ringlet = (x, y, r, col, lw = 4) => stroke(arc(x, y, r, r * 1.1, -.3, Math.PI * 1.65, 12), lw, { line: col });
const wave = (x, y0, y1, a, col, lw = 4, ph = 0) => { const p = []; for (let k = 0; k <= 14; k++) { const u = k / 14; p.push([x + Math.sin(u * TAU * 1.5 + ph) * a, y0 + (y1 - y0) * u]); } stroke(p, lw, { line: col }); };

// —— long curly hair behind the head and shoulders (drawn before the body) ——
function backHair(t) {
  const sway = Math.sin(t * 1.6) * 3;
  const base = spline([[-34, -124], [34, -126], [84, -94], [98, -30], [90, 50], [72, 130], [58, 200], [30, 250], [-20, 264], [-80, 252], [-112 + sway, 190], [-122 + sway, 100], [-116, 10], [-98, -72]]);
  shape(curly(base, 9, 30), {
    fill: MP.hair, lw: 7, shade: () => {
      fillOnly(spline([[-160, -20], [-90, -10], [-74, 120], [-50, 280], [-170, 280]]), MP.hairS, { boil: .3 });
      for (const [x, ph] of [[-96, 0], [-60, 1.3], [40, .6], [70, 1.8]]) wave(x + sway * .5, 60, 240, 7, MP.hairS, 4, ph);
      for (const [x, ph] of [[-80, .7], [56, 2.1]]) wave(x, 20, 160, 6, MP.hairL, 4, ph);
      for (const [x, y] of [[-92, 230], [-52, 248], [-6, 252], [38, 232], [62, 180]]) ringlet(x, y, 9, MP.hairS);
    }
  });
}
// —— the lock that falls forward over the near shoulder (drawn after the body, before the face) ——
function frontLock(t) {
  const sw = Math.sin(t * 1.6 + .8) * 3;
  const base = spline([[-78, -6], [-48, 8], [-44, 90], [-50 + sw, 160], [-62 + sw, 204], [-88 + sw, 200], [-98, 130], [-96, 60], [-98, 10]]);
  shape(curly(base, 7, 24), {
    fill: MP.hair, lw: 6, shade: () => {
      wave(-72 + sw * .5, 40, 190, 6, MP.hairS, 4, .5); ringlet(-74 + sw, 188, 8, MP.hairS);
      fillOnly(spline([[-60, 0], [-46, 40], [-50, 120], [-62, 40]]), MP.hairL, { boil: .3 });
    }
  });
}

function head(P) {
  const mood = P.mood || 'happy', t = P.t || 0, ner = P.nerv ?? 0;
  // pencil tucked behind the ear: sits on the curls
  push(); translate(-70, -40); rotate(-.3);
  shape(rr(-7, -80, 14, 96, 5), { fill: '#ffcf3a', lw: 5, shade: () => fillOnly(rect(-7, -80, 14, 16), '#ff9ecb', { boil: .2 }) });
  shape([[-7, 16], [0, 36], [7, 16]], { fill: '#f2d7a6', lw: 4 }); dot(0, 32, 3.2);
  pop();
  // ear + gold hoop
  shape(ell(-63, 16, 12, 18, 16), { fill: MP.skin, lw: 6 });
  stroke(ell(-64, 44, 8, 10, 16).concat([[-56, 44]]), 4, { line: MP.gold });
  // face: soft oval, small pointed chin
  const HD = spline([[-4, -96], [46, -92], [76, -58], [82, -2], [76, 44], [54, 78], [24, 96], [-8, 92], [-38, 70], [-58, 30], [-62, -28], [-44, -78]]);
  shape(HD, {
    fill: MP.skin, lw: 7, shade: () => {
      fillOnly(spline([[-90, -20], [-48, -70], [-52, 40], [-14, 110], [-100, 110]]), MP.skinS, { boil: .3 });
      if (mood === 'sad') for (let k = 0; k < 6; k++) stroke([[-28 + k * 20, -96], [-28 + k * 20, -44 + (k % 2) * 8]], 5, { line: 'rgba(70,110,210,.5)' });
      if (mood === 'angry') fillOnly(ell(18, 34, 90, 40, 20), 'rgba(235,70,60,.26)', { boil: .3 });
    }
  });
  // fringe: soft side-swept curls
  const fr = spline([[-66, -18], [-62, -92], [-10, -128], [50, -122], [90, -84], [98, -40], [74, -62], [44, -60], [18, -80], [-12, -62], [-40, -74], [-54, -30]]);
  shape(curly(fr, 7, 26), {
    fill: MP.hair, lw: 6, shade: () => {
      fillOnly(spline([[-30, -110], [30, -122], [60, -110], [10, -102]]), MP.hairL, { boil: .2 });
      ringlet(30, -96, 9, MP.hairS);
    }
  });
  // eyes: big, blue, with liner and lashes
  const look = P.look || [0, 0], eS = P.eyeS ?? 1;
  const lid = P.blink ? 1 : (P.lid ?? (mood === 'sad' ? .4 : mood === 'angry' ? .2 : 0));
  const lower = P.lower ?? (mood === 'happy' ? .14 : 0);
  const shake = ner ? (hash(Math.floor(t * 24) * 1.7) - .5) * 3 * ner : 0;
  const E = [[8, -4, 26 * eS, 28 * eS, 1], [58, -6, 21 * eS, 25 * eS, .9]];
  for (const [ex, ey, rx, ry, k] of E) {
    eye(ex, ey, rx, ry, { lid, lower, look, pupil: (P.pupil ?? 4.4) * k, skin: MP.skin, jitter: shake, closed: !!P.closed, iris: MP.iris, irisR: .74, lw: 4 });
    if (P.closed || P.blink) { stroke([[ex + rx * .7, ey + 2], [ex + rx * 1.15, ey - 8]], 4); continue; }
    const yl = ey - ry + lid * 2 * ry;
    stroke(arc(ex, ey, rx, ry, Math.PI * 1.25 + lid * .3, Math.PI * 1.92, 10).map(([x, y]) => [x, Math.max(y, yl)]), 8);   // liner on the upper lid
    stroke([[ex + rx * .86, yl + ry * (lid < .08 ? .38 : .05)], [ex + rx * 1.32, yl - ry * .12]], 6);     // wing
    for (let j = 0; j < 3; j++) stroke([[ex + rx * (.2 + j * .3), yl + 2], [ex + rx * (.28 + j * .34), yl - 12 - j * 2]], 3.5);
  }
  // brows: thin, arched
  const BR = MP.brow;
  if (mood === 'angry') { shape([[-18, -64], [26, -46], [24, -38], [-16, -56]], { fill: BR, lw: 4 }); shape([[44, -40], [82, -62], [84, -54], [46, -32]], { fill: BR, lw: 4 }); }
  else if (mood === 'sad') { stroke([[-16, -50], [24, -64]], 6, { line: BR }); stroke([[46, -66], [80, -52]], 6, { line: BR }); }
  else { const br = (P.brow ?? .4) * 6; stroke(arc(4, -48 - br, 24, 11, Math.PI * 1.12, Math.PI * 1.92, 10), 6, { line: BR }); stroke(arc(62, -52 - br, 19, 10, Math.PI * 1.1, Math.PI * 1.9, 10), 6, { line: BR }); }
  // blush, small nose
  const bl = mood === 'angry' ? 'rgba(232,70,60,.7)' : MP.blush;
  fillOnly(ell(-14, 40, 18, 10, 14), bl, { boil: .3 }); fillOnly(ell(70, 36, 10, 7, 10), bl, { boil: .3 });
  if (mood === 'angry') for (const [x, y] of [[-26, 40], [-14, 40], [-2, 40], [66, 36], [76, 36]]) stroke([[x - 3, y - 8], [x + 3, y + 8]], 3, { line: '#b8322a' });
  stroke(spline([[40, 14], [46, 30], [38, 34]], false), 4.5, { line: MP.skinS === '#e6b597' ? '#c98b6a' : INK });
  // lips
  const md = { happy: { o: .3, w: 1, sm: .85 }, angry: { o: .26, w: 1.05, sm: -.7 }, sad: { o: 0, w: .8, sm: -.9 }, neutral: { o: 0, w: 1, sm: .2 } }[mood];
  lips(36, 60, 40 * (P.mouthS ?? 1), P.mouth || md, mood);
  // mood props
  if (mood === 'angry') {
    push(); translate(84, -118); rotate(.2);
    for (const a of [0, 1, 2, 3]) { push(); rotate(a * Math.PI / 2); stroke(quad([8, -26], [6, -8], [26, -8], 8), 7, { line: '#e8463c' }); pop(); }
    pop();
    for (let k = 0; k < 2; k++) { const u = (t * .9 + k * .5) % 1, sx = k ? 120 : -90; shape(curly(ell(sx + u * (k ? 20 : -20), -140 - u * 70, 22 + u * 14, 18 + u * 10, 18), 5, 16), { fill: '#ffffff', lw: 4, alpha: 1 - u * .8 }); }
  }
  if (mood === 'sad') {
    const cy = -200 + Math.sin(t * 2) * 6;
    for (let k = 0; k < 5; k++) { const u = (t * 1.6 + k / 5) % 1; stroke([[-40 + k * 26, cy + 40 + u * 120], [-44 + k * 26, cy + 58 + u * 120]], 4, { line: `rgba(90,140,230,${1 - u})` }); }
    shape(curly(ell(8, cy, 82, 36, 24), 12, 40), { fill: '#8d93a8', lw: 6, shade: () => fillOnly(ell(8, cy + 22, 90, 20, 16), '#737a90', { boil: .3 }) });
  }
}
// pink lips: closed = a soft smile line over a full lower lip; open = mouth with a lip rim
function lips(cx, cy, mw, m, mood) {
  const o = m.o || 0, w = m.w ?? 1, sm = m.sm ?? .2, skew = m.skew || 0;
  const hw = mw * w / 2, k = mw * .24, lc = [cx - hw, cy - sm * k + skew * k], rc = [cx + hw, cy - sm * k - skew * k];
  if (o < .07) {
    const mid = [cx, cy + sm * k * 1.1];
    shape([...quad(lc, mid, rc, 12), ...quad(rc, [cx, mid[1] + 14], lc, 12)], { fill: MP.lip, lw: 4 });
    shape([...quad(lc, [cx - hw * .3, mid[1] - 10], [cx, mid[1] - 4], 6), ...quad([cx, mid[1] - 4], [cx + hw * .3, mid[1] - 10], rc, 6), ...quad(rc, mid, lc, 12)], { fill: MP.lipD, lw: 4 });
    return;
  }
  const h = o * mw * .7;
  const top = quad(lc, [cx, cy - h * .25 + sm * k * .4], rc, 12), bot = quad(rc, [cx, cy + h + sm * k * .6], lc, 14);
  shape([...top, ...bot], {
    fill: '#5a1a30', lw: 4, shade: () => {
      if (o > .2) fillOnly(rect(cx - hw * 1.2, cy - h - 30, hw * 2.4, h * .3 + 30 + (cy - Math.min(lc[1], rc[1])) * .2), '#ffffff', { boil: .3 });
      if (mood !== 'angry') fillOnly(ell(cx + hw * .1, cy + h * .95, hw * .55, h * .4, 16), '#f07a90', { boil: .3 });
    }
  });
  stroke(top, 5, { line: MP.lipD }); stroke(bot, 7, { line: MP.lip });
}

export function mira(P) {
  const f = P.face ?? 1, ner = P.nerv ?? 0, t = P.t || 0;
  const jit = ner ? (hash(Math.floor(t * 12) * 3.3) - .5) * 6 * ner : 0;
  push(); translate(P.x + jit, P.y + (P.bob || 0)); scale((P.s ?? 1) * f, (P.s ?? 1) * (P.sq ?? 1));
  const legL = P.legL || [0, 0], legR = P.legR || [0, 0];
  for (const [sx, lg] of [[-1, legL], [1, legR]]) {
    const hip = [sx * 22, -152], ank = [sx * 22 + lg[0], -26 + lg[1]];
    shape(noodle(hip, ank, sx * -3, 32, 24), { fill: sx < 0 ? MP.jeansS : MP.jeans, lw: 7 });
    shape(spline([[ank[0] - 22, ank[1] + 22], [ank[0] - 18, ank[1] - 2], [ank[0] + 10, ank[1] - 4], [ank[0] + 38, ank[1] + 10], [ank[0] + 36, ank[1] + 24]]), { fill: MP.shoe, lw: 6, shade: () => fillOnly(rect(ank[0] - 40, ank[1] + 16, 100, 20), MP.sole, { boil: .3 }) });
  }
  push(); rotate(P.lean ?? 0);
  const HT = () => { translate(26, -520); rotate(P.headTilt ?? 0); };
  push(); HT(); backHair(t); pop();
  const shB = [-54, -378], shF = [46, -376];
  const armB = P.armL || { h: [-14, 176], bend: -14 }, armF = P.armR || { h: [14, 174], bend: 14 };
  const drawArm = (sh, arm, holding, lab) => {
    const hp = [sh[0] + arm.h[0], sh[1] + arm.h[1]];
    shape(noodle(sh, hp, arm.bend ?? 0, 30, 24), { fill: MP.card, lw: 7 });
    const ang = Math.atan2(hp[1] - sh[1], hp[0] - sh[0]);
    shape(ell(hp[0] - Math.cos(ang) * 4, hp[1] - Math.sin(ang) * 4, 15, 15, 16), { fill: MP.cardS, lw: 6 });
    if (holding === 'card') { card(hp[0] + 10, hp[1] - 52, (arm.ca || 0) - (P.lean || 0), lab || '3', .85); hand(hp[0], hp[1], ang, 16, MP.skin, { fist: true }); return; }
    if (holding === 'paddle') { paddle(hp[0], hp[1], (arm.pa || 0) - (P.lean || 0), .85); hand(hp[0], hp[1], ang, 16, MP.skin, { fist: true }); return; }
    hand(hp[0], hp[1], ang, 16, MP.skin, { fist: !!holding || arm.fist });
  };
  drawArm(shB, armB, P.holdL, P.cardL);
  // neck, then a fitted cardigan over a white blouse
  shape(noodle([4, -396], [12, -436], 2, 24, 22), { fill: MP.skin, lw: 6 });
  const body = spline([[-28, -404], [-64, -390], [-76, -330], [-62, -262], [-70, -200], [-82, -148], [0, -140], [82, -144], [72, -200], [62, -262], [70, -330], [62, -390], [28, -404]]);
  shape(body, {
    fill: MP.card, lw: 7, shade: () => {
      fillOnly(spline([[-120, -404], [-50, -386], [-58, -270], [-56, -130], [-130, -130]]), MP.cardS, { boil: .4 });
      fillOnly([[-16, -406], [26, -406], [6, -296]], MP.blouse, { boil: .4 });
      for (let k = -76; k < 84; k += 16) stroke([[k, -168], [k + 1, -146]], 3, { line: MP.cardS });
    }
  });
  stroke([[-16, -404], [6, -296], [0, -146]], 6); stroke([[26, -404], [6, -296]], 6);
  stroke(quad([-8, -404], [6, -370], [20, -404], 10), 3, { line: MP.gold }); shape(ell(6, -366, 5, 6, 10), { fill: MP.gold, lw: 3 });   // necklace
  for (const by of [-270, -220]) dot(-4, by, 4.5);
  if (P.badge !== false) badge(-40, -236, { line1: 'YAZILIM', line2: 'ANALİST', tape: P.tape ?? '+SM' });
  push(); HT(); frontLock(t); head(P); pop();
  drawArm(shF, armF, P.holdR, P.cardR);
  pop();
  if (P.sweat != null) { const u = P.sweat % 1; sweat(-60, -640 + u * 40, 1); sweat(118, -610 + ((u + .5) % 1) * 40, .8); }
  pop();
}
