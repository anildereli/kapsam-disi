// chars.js — the cast of "Kapsam Dışı": Ece (nervous analyst), Doruk (deadpan senior developer),
// the Gantt caterpillar, and props (requirements binder, planning-poker cards, phone, mug).
// Local coordinates: origin at the feet, y down; face = 1 looks right (3/4 view), -1 mirrors.
// Face/limb helpers adapted from the Sci-Fi Sitcom Toon demo (MIT).
import { clamp, lerp, hash, TAU } from '/core/lib.js';
import { paddle, badge, withPal } from './cast2.js';
import { INK, push, pop, translate, rotate, scale, shape, fillOnly, stroke, ell, arc, spline, rr, rect, noodle, quad, dot, text } from './toon.js';

export const PAL = {
  skinE: '#e9b892', skinEs: '#cf9873', hairE: '#4a2c2a', hairEs: '#331d1c', card: '#ff7a5c', cardS: '#e0553a', shirtE: '#fff6e6',
  pantsE: '#2e3a66', pantsEs: '#222b4d', shoe: '#f4f1ea', sole: '#ff7a5c', blush: '#f2927c',
  skinD: '#c98f66', skinDs: '#a8714d', stub: '#b3805b', hairD: '#2a2230', hood: '#2f6b55', hoodS: '#23523f', jog: '#6b7280', jogS: '#525866',
  phones: '#ff9f1c', phonesS: '#e07b00', shoeD: '#2b2b33',
  mouthIn: '#4a1a2a', tongue: '#e8637a', white: '#ffffff', mug: '#f1ecdf', mugS: '#d6cfbd',
  paper: '#fff8e8', paperS: '#e6dcc4', violet: '#7b3fe4', violetS: '#5a26b8',
};

// —— face parts ——
export function eye(cx, cy, rx, ry, { lid = 0, look = [0, 0], pupil = 4.5, skin = PAL.skinE, closed = false, lw = 6, jitter = 0, lower = 0, iris = null, irisR = .56 } = {}) {
  if (closed) { stroke(arc(cx, cy + ry * .15, rx * .8, ry * .45, Math.PI * .1, Math.PI * .9, 14), lw); return; }
  shape(ell(cx, cy, rx, ry, 36), {
    fill: PAL.white, lw, shade: () => {
      const px = cx + look[0] * rx * .55 + jitter, py = cy + look[1] * ry * .5;
      if (iris) {
        const ir = Math.min(rx, ry) * irisR;
        fillOnly(ell(px, py, ir, ir * 1.08, 20), iris, { boil: .3 });
        stroke(ell(px, py, ir, ir * 1.08, 20).concat([[px + ir, py]]), 3);
        dot(px, py, pupil * 1.35); dot(px + ir * .38, py - ir * .42, ir * .3, '#ffffff');
      } else dot(px, py, pupil);
      if (lid > 0) {
        const yl = cy - ry + lid * 2 * ry;
        fillOnly([[cx - rx * 1.3, cy - ry * 1.4], [cx + rx * 1.3, cy - ry * 1.4], [cx + rx * 1.3, yl], [cx - rx * 1.3, yl + ry * .08]], skin, { boil: .5 });
        stroke([[cx - rx * 1.2, yl + ry * .08], [cx + rx * 1.2, yl]], lw);
      }
      if (lower > 0) { const yb = cy + ry - lower * 2 * ry; fillOnly([[cx - rx * 1.3, yb], [cx + rx * 1.3, yb], [cx + rx * 1.3, cy + ry * 1.4], [cx - rx * 1.3, cy + ry * 1.4]], skin, { boil: .5 }); stroke([[cx - rx * 1.2, yb], [cx + rx * 1.2, yb]], lw * .8); }
    }
  });
}
export function mouth(cx, cy, mw, { o = 0, w = 1, sm = 0, skew = 0, lw = 6, teeth = true, tongue = true } = {}) {
  const hw = mw * w / 2, k = mw * .22, lc = [cx - hw, cy - sm * k + skew * k], rc = [cx + hw, cy - sm * k - skew * k];
  if (o < .07) { stroke(quad(lc, [cx, cy + sm * k * 1.2], rc, 12), lw); return; }
  const h = o * mw * .62;
  const P = [...quad(lc, [cx, cy - h * .25 + sm * k * .4], rc, 12), ...quad(rc, [cx, cy + h + sm * k * .6], lc, 14)];
  shape(P, {
    fill: PAL.mouthIn, lw, shade: () => {
      if (teeth && o > .22) fillOnly(rect(cx - hw * 1.2, cy - h, hw * 2.4, h * .32 + (cy - Math.min(lc[1], rc[1])) * .2 + 6), PAL.white, { boil: .3 });
      if (tongue) fillOnly(ell(cx + hw * .15, cy + h * .95, hw * .6, h * .45, 20), PAL.tongue, { boil: .3 });
    }
  });
}
export function hand(x, y, ang, r = 20, col = PAL.skinE, { fist = false, lw = 6 } = {}) {
  push(); translate(x, y); rotate(ang);
  const pts = fist ? spline([[-r * .6, -r * .8], [r * .7, -r * .9], [r * 1.1, -r * .1], [r * .8, r * .8], [-r * .5, r * .9], [-r * .9, 0]])
    : spline([[-r * .5, -r * .85], [r * .5, -r * 1.05], [r * 1.35, -r * .75], [r * 1.05, -r * .3], [r * 1.5, -r * .1], [r * 1.1, r * .3], [r * 1.35, r * .7], [r * .6, r * .95], [-r * .6, r * .8], [-r * .95, 0]]);
  shape(pts, { fill: col, lw });
  stroke([[r * .2, -r * .15], [r * .75, -r * .45]], lw * .6);
  pop();
}
export const sweat = (x, y, s = 1) => shape(spline([[x, y - 16 * s], [x + 9 * s, y + 4 * s], [x, y + 12 * s], [x - 9 * s, y + 4 * s]]), { fill: '#bfe9ff', lw: 5 });

// —— props ——
// Planning-poker card. label: '3', '5', '8', '13', '?', or 'coffee'
export function card(x, y, a = 0, label = '3', s = 1) {
  push(); translate(x, y); rotate(a); scale(s);
  shape(rr(-44, -62, 88, 124, 12), {
    fill: PAL.paper, lw: 6, shade: () => {
      fillOnly(rect(16, -70, 40, 140), PAL.paperS, { boil: .3 });
    }
  });
  shape(rr(-34, -52, 68, 104, 8), { fill: null, line: PAL.violet, lw: 4, boil: .5 });
  if (label === 'coffee') {
    shape(rr(-20, -14, 34, 34, 6), { fill: '#8a5431', lw: 4 });
    stroke(arc(16, 2, 10, 10, -Math.PI / 2, Math.PI / 2, 8), 4);
    for (const sx of [-10, 2]) stroke(spline([[sx, -22], [sx + 5, -30], [sx - 2, -38], [sx + 4, -46]], false), 3);
  } else {
    text(label, 0, 6, { font: `400 ${label.length > 1 ? 46 : 58}px "Paytone One"`, fill: PAL.violet });
    text(label, -26, -38, { font: '400 18px "Paytone One"', fill: PAL.violet });
  }
  pop();
}
// The requirements binder: a fat stack of paper with a cover sheet. h = stack height
export function binder(x, y, s = 1, { h = 150, title = 'MÜŞTERİ İSTERİ', sub = 'v1 · 900 sayfa', a = 0 } = {}) {
  push(); translate(x, y); rotate(a); scale(s);
  shape([[-170, -h], [170, -h], [180, 0], [-160, 0]], {
    fill: PAL.paper, lw: 7, shade: () => {
      for (let k = 1; k < h / 9; k++) stroke([[-200, -h + k * 9], [200, -h + k * 9]], 2.5, { line: PAL.paperS, boil: .4 });
      fillOnly(rect(110, -h - 10, 90, h + 20), PAL.paperS, { boil: .3 });
    }
  });
  // cover sheet (top face, seen at an angle)
  shape([[-176, -h], [-150, -h - 64], [190, -h - 64], [170, -h]], { fill: '#fffdf6', lw: 7 });
  text(title, 6, -h - 40, { font: '800 30px "Baloo 2"', fill: INK });
  text(sub, 6, -h - 12, { font: '400 30px VT323', fill: '#c0392b' });
  // binder clip
  shape(rr(-30, -h - 80, 60, 26, 6), { fill: '#3a3550', lw: 5 });
  pop();
}
export function mug(x, y, a = 0, s = 1) {
  push(); translate(x, y); rotate(a); scale(s);
  shape(spline([[30, -22], [58, -20], [60, 10], [30, 16]], false).concat([[30, 8], [48, 6], [48, -12], [30, -12]]), { fill: PAL.mug, lw: 6 });
  shape(rr(-34, -40, 68, 76, 10), { fill: PAL.mug, lw: 6, shade: () => fillOnly(rect(12, -42, 30, 84), PAL.mugS, { boil: .3 }) });
  text('BENDE', 0, -10, { font: '800 14px "Baloo 2"', fill: '#2f6b55' });
  text('ÇALIŞIYOR', 0, 8, { font: '800 12px "Baloo 2"', fill: '#2f6b55' });
  shape(ell(0, -40, 34, 8, 20), { fill: '#5a3a26', lw: 5 });
  pop();
}
// Phone held in a hand; msg appears with pop u (0..1)
export function phone(x, y, s = 1, { u = 1, buzz = 0, t = 0 } = {}) {
  push(); translate(x + (buzz ? (hash(Math.floor(t * 24)) - .5) * 10 : 0), y); scale(s);
  shape(rr(-170, -330, 340, 640, 40), { fill: '#2b2b33', lw: 8 });
  shape(rr(-148, -300, 296, 560, 22), {
    fill: '#f3f1ec', lw: 5, shade: () => {
      fillOnly(rect(-160, -310, 330, 84), '#3a3550', { boil: .2 });
      text('Müşteri', -60, -260, { font: '800 30px "Baloo 2"', fill: '#fff', align: 'left' });
      text('çevrimiçi', -60, -232, { font: '400 22px VT323', fill: '#b9f2c9', align: 'left' });
      dot(-100, -252, 26, '#ff9f1c');
      text('M', -100, -250, { font: '800 30px "Baloo 2"', fill: '#fff' });
      // earlier message (already in the thread)
      shape(rr(-130, -190, 230, 70, 16), { fill: '#ffffff', lw: 4 });
      text('Küçük bir şey ricam var', -118, -164, { font: '800 19px "Baloo 2"', fill: INK, align: 'left' });
      text('09:12', 80, -136, { font: '400 16px VT323', fill: '#888', align: 'right' });
    }
  });
  if (u > 0) {   // the new message
    push(); translate(-20, -40); scale(lerp(.3, 1, clamp(u * 1.4)));
    shape(rr(-110, -58, 250, 120, 18), { fill: '#ffffff', lw: 5 });
    text('Bir de mobil', -94, -22, { font: '800 30px "Baloo 2"', fill: INK, align: 'left' });
    text('uygulaması olsun.', -94, 14, { font: '800 30px "Baloo 2"', fill: INK, align: 'left' });
    text('17:58', 126, 46, { font: '400 18px VT323', fill: '#888', align: 'right' });
    pop();
  }
  pop();
}

// —— Mira (Bölüm 1–2: Ece): analyst + Scrum Master ——
// P: {x,y,s,face,lean,bob,sq,lid,look,brow,mouth,blink,armR,armL,holdR,holdL,legL,legR,headTilt,sweat,nerv,t,eyeS,cardR,cardL}
export function ece(P) {
  const f = P.face ?? 1, ner = P.nerv ?? 0;
  const jit = ner ? (hash(Math.floor((P.t || 0) * 12) * 3.3) - .5) * 6 * ner : 0;
  push(); translate(P.x + jit, P.y + (P.bob || 0)); scale((P.s ?? 1) * f, (P.s ?? 1) * (P.sq ?? 1));
  const legL = P.legL || [0, 0], legR = P.legR || [0, 0];
  for (const [sx, lg] of [[-1, legL], [1, legR]]) {
    const hip = [sx * 24, -150], ank = [sx * 26 + lg[0], -24 + lg[1]];
    shape(noodle(hip, ank, sx * -4, 38, 30), { fill: sx < 0 ? PAL.pantsEs : PAL.pantsE, lw: 7 });
    shape(spline([[ank[0] - 26, ank[1] + 22], [ank[0] - 22, ank[1] - 2], [ank[0] + 10, ank[1] - 6], [ank[0] + 42, ank[1] + 8], [ank[0] + 40, ank[1] + 24]]), { fill: PAL.shoe, lw: 6, shade: () => fillOnly(rect(ank[0] - 40, ank[1] + 14, 100, 20), PAL.sole, { boil: .3 }) });
  }
  push(); rotate(P.lean ?? 0);
  const shB = [-60, -372], shF = [54, -370];
  const armB = P.armL || { h: [-16, 178], bend: -16 }, armF = P.armR || { h: [16, 176], bend: 16 };
  const drawArm = (sh, arm, holding, lab) => {
    const hp = [sh[0] + arm.h[0], sh[1] + arm.h[1]];
    shape(noodle(sh, hp, arm.bend ?? 0, 36, 28), { fill: PAL.card, lw: 7 });
    const ang = Math.atan2(hp[1] - sh[1], hp[0] - sh[0]);
    shape(ell(hp[0] - Math.cos(ang) * 4, hp[1] - Math.sin(ang) * 4, 18, 18, 18), { fill: PAL.cardS, lw: 6 });
    if (holding === 'card') { card(hp[0] + 10, hp[1] - 52, (arm.ca || 0) - (P.lean || 0), lab || '3', .9); hand(hp[0], hp[1], ang, 18, PAL.skinE, { fist: true }); return; }
    if (holding === 'phone') { hand(hp[0], hp[1], ang, 18, PAL.skinE, { fist: true }); return; }
    if (holding === 'paddle') { paddle(hp[0], hp[1], (arm.pa || 0) - (P.lean || 0), .9); hand(hp[0], hp[1], ang, 18, PAL.skinE, { fist: true }); return; }
    hand(hp[0], hp[1], ang, 18, PAL.skinE, { fist: !!holding || arm.fist });
  };
  drawArm(shB, armB, P.holdL, P.cardL);
  // cardigan + shirt + sticky-note tie
  const body = spline([[-34, -400], [-82, -380], [-94, -280], [-98, -152], [0, -140], [96, -148], [92, -272], [78, -374], [34, -400]]);
  shape(body, {
    fill: PAL.card, lw: 7, shade: () => {
      fillOnly(spline([[-130, -400], [-56, -380], [-70, -270], [-64, -130], [-140, -130]]), PAL.cardS, { boil: .4 });
      fillOnly([[-20, -402], [30, -402], [12, -230], [2, -230]], PAL.shirtE, { boil: .4 });
    }
  });
  stroke([[-22, -400], [0, -232], [-6, -150]], 6); stroke([[30, -400], [12, -232]], 6);
  ['#ffe14d', '#ff9ecb', '#7fe3f0', '#ffe14d'].forEach((c, i) => {
    push(); translate(8, -384 + i * 34); rotate((i % 2 ? .12 : -.1) + Math.sin((P.t || 0) * 2 + i) * .02);
    shape(rect(-16, -14, 32, 30), { fill: c, lw: 4 }); pop();
  });
  for (const by of [-300, -240, -180]) dot(-12, by, 5);
  if (P.badge !== false) badge(-52, -250, typeof P.badge === 'object' ? P.badge : { line1: 'YAZILIM', line2: 'ANALİST', tape: P.tape ?? '+SM' });
  // neck
  shape(noodle([6, -394], [14, -432], 3, 28, 28), { fill: PAL.skinE, lw: 6 });
  push(); translate(26, -520); rotate(P.headTilt ?? 0);
  headEce(P, ner);
  pop();
  drawArm(shF, armF, P.holdR, P.cardR);
  pop();
  if (P.sweat != null) { const u = P.sweat % 1; sweat(-64, -640 + u * 40, 1); sweat(118, -610 + ((u + .5) % 1) * 40, .8); }
  pop();
}
// hair: 'bun' (Ece, Bölüm 1–2) | 'curly' (Mira) | 'straight' (ANALİST). mood: 'happy' | 'angry' | 'sad' (Mira's three modes)
const curlCloud = (cx, cy, rx, ry, n, amp, ph = 0) => { const p = []; for (let i = 0; i < n * 3; i++) { const a = i / (n * 3) * TAU + ph, k = 1 + amp * Math.abs(Math.sin(a * n / 2)); p.push([cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k]); } return p; };
const curlMark = (x, y, r, col) => stroke(arc(x, y, r, r, -.4, Math.PI * 1.5, 10), 4, { line: col });
function headEce(P, ner) {
  const hair = P.hair || 'bun', HC = P.hairCol || PAL.hairE, HS = P.hairColS || PAL.hairEs, mood = P.mood || null, t = P.t || 0;
  // —— back hair ——
  if (hair === 'bun') {
    shape(rr(-96, -150, 150, 16, 6), { fill: '#ffcf3a', lw: 5 });
    shape([[-96, -150], [-118, -142], [-96, -134]], { fill: '#f2d7a6', lw: 4 });
    shape(ell(-14, -132, 54, 44, 30), { fill: HC, lw: 7, shade: () => fillOnly(ell(-30, -118, 40, 28, 20), HS, { boil: .3 }) });
    stroke(arc(-14, -132, 30, 22, Math.PI * 1.1, Math.PI * 1.8, 10), 4);
    shape(spline([[-60, -86], [10, -110], [70, -90], [96, -40], [92, 10], [60, 30], [-40, 60], [-92, 40], [-100, -30]]), { fill: HC, lw: 7 });
  } else if (hair === 'curly') {
    // a big springy cloud of blonde curls down to the shoulders
    shape(curlCloud(-46, -4, 100, 112, 13, .14, .2), {
      fill: HC, lw: 7, shade: () => {
        fillOnly(curlCloud(-40, 40, 80, 100, 9, .12), HS, { boil: .3 });
        for (const [x, y, r] of [[-100, -40, 14], [-90, 40, 13], [-104, 96, 12], [-50, 110, 12], [-70, -100, 12]]) curlMark(x, y, r, HS);
      }
    });
  } else if (hair === 'straight') {
    // sleek black hair falling straight past the shoulders, with a sheen band
    shape(spline([[-60, -104], [20, -122], [88, -96], [98, -40], [70, 40], [30, 110], [-20, 156], [-116, 160], [-112, 60], [-100, -40]]), {
      fill: HC, lw: 7, shade: () => {
        fillOnly(spline([[-130, 20], [-70, 0], [-78, 170], [-140, 170]]), HS, { boil: .3 });
        for (const x of [-96, -70, -44]) stroke([[x, 40], [x + 2, 150]], 3, { line: HS });
      }
    });
  }
  // ear (hidden under straight hair)
  if (hair !== 'straight') { shape(ell(-62, 12, 14, 20, 16), { fill: PAL.skinE, lw: 6 }); dot(-62, 36, 6, hair === 'curly' ? '#7fe3f0' : '#ffcf3a'); }
  const HD = spline([[-6, -96], [50, -92], [80, -50], [86, 10], [78, 60], [48, 94], [4, 100], [-38, 84], [-66, 40], [-70, -24], [-50, -78]]);
  shape(HD, {
    fill: PAL.skinE, lw: 7, shade: () => {
      fillOnly(spline([[-90, -20], [-50, -70], [-60, 40], [-20, 110], [-100, 110]]), PAL.skinEs, { boil: .3 });
      if (mood === 'sad') for (let k = 0; k < 6; k++) stroke([[-30 + k * 20, -96], [-30 + k * 20, -40 + (k % 2) * 8]], 5, { line: 'rgba(70,110,210,.55)' });
      if (mood === 'angry') fillOnly(ell(20, 40, 92, 40, 20), 'rgba(235,70,60,.28)', { boil: .3 });
    }
  });
  // —— fringe ——
  if (hair === 'bun') shape(spline([[-66, -36], [-58, -92], [4, -112], [62, -100], [90, -52], [62, -60], [36, -46], [16, -70], [-16, -44]]), { fill: HC, lw: 6 });
  else if (hair === 'curly') {
    for (const [cx, cy, r] of [[-56, -62, 30], [-22, -92, 34], [20, -104, 34], [58, -90, 30], [86, -58, 24]]) shape(ell(cx, cy, r, r * .86, 16), { fill: HC, lw: 6, shade: () => curlMark(cx - 2, cy + 2, r * .42, HS) });
  } else if (hair === 'straight') {
    // blunt bangs, cut straight across the brow
    shape([...spline([[-72, -28], [-66, -92], [0, -120], [70, -104], [96, -52]], false), [98, -34], [-72, -30]], {
      fill: HC, lw: 6, shade: () => { for (const x of [-40, -8, 26, 60]) stroke([[x, -90], [x + 2, -38]], 3, { line: HS }); fillOnly(spline([[-30, -96], [30, -108], [60, -96], [20, -92]]), 'rgba(255,255,255,.16)', { boil: .2 }); }
    });
  }
  // pencil tucked behind the ear (Mira): drawn over the curls, then the ear over it
  if (P.pencil) {
    push(); translate(-70, -14); rotate(.42); shape(rr(-8, -86, 16, 104, 5), { fill: '#ffcf3a', lw: 5, shade: () => fillOnly(rect(-8, -86, 16, 18), '#ff9ecb', { boil: .2 }) }); shape([[-8, 18], [0, 40], [8, 18]], { fill: '#f2d7a6', lw: 4 }); dot(0, 36, 3.5); pop();
    shape(ell(-62, 12, 14, 20, 16), { fill: PAL.skinE, lw: 6 }); dot(-62, 36, 6, '#7fe3f0');
  }
  // —— eyes ——
  const look = P.look || [0, 0], eS = P.eyeS ?? 1;
  const lid = P.blink ? 1 : (P.lid ?? (mood === 'sad' ? .42 : mood === 'angry' ? .22 : 0));
  const lower = P.lower ?? (mood === 'happy' ? .16 : 0);
  const shake = ner ? (hash(Math.floor(t * 24) * 1.7) - .5) * 3 * ner : 0;
  const iris = P.iris || null;
  eye(10, -6, 30 * eS, 34 * eS, { lid, lower, look, pupil: P.pupil ?? 4.2, skin: PAL.skinE, jitter: shake, closed: !!P.closed, iris });
  eye(60, -8, 24 * eS, 30 * eS, { lid, lower, look, pupil: (P.pupil ?? 4.2) * .9, skin: PAL.skinE, jitter: shake, closed: !!P.closed, iris });
  if (P.lashes && !P.closed) for (const [ex, ey, rx, ry] of [[10, -6, 30 * eS, 34 * eS], [60, -8, 24 * eS, 30 * eS]]) {
    const yl = ey - ry + lid * 2 * ry;
    for (let k = 0; k < 2; k++) stroke([[ex + rx * (.55 + k * .3), yl + 4 + k * 6], [ex + rx * (.85 + k * .35), yl - 10 + k * 6]], 4);
  }
  // —— brows ——
  const br = P.brow ?? 1;
  if (mood === 'angry') { shape([[-20, -66], [26, -44], [24, -34], [-18, -54]], { fill: HC === PAL.hairE ? PAL.hairE : HS, lw: 5 }); shape([[44, -36], [84, -64], [86, -52], [46, -26]], { fill: HC === PAL.hairE ? PAL.hairE : HS, lw: 5 }); }
  else if (mood === 'happy') { stroke(arc(4, -50, 24, 12, Math.PI * 1.1, Math.PI * 1.9, 10), 7); stroke(arc(64, -54, 20, 10, Math.PI * 1.1, Math.PI * 1.9, 10), 7); }
  else if (mood === 'sad') { stroke([[-18, -48], [24, -66]], 7); stroke([[46, -68], [82, -50]], 7); }
  else { stroke([[-18, -54 + br * 2], [24, -62 - br * 8]], 7); stroke([[46, -64 - br * 8], [82, -56 + br * 2]], 7); }
  // blush, nose, mouth
  const bl = mood === 'angry' ? '#e8463c' : PAL.blush;
  fillOnly(ell(-12, 44, mood === 'happy' ? 20 : 16, mood === 'happy' ? 11 : 9, 12), bl, { boil: .3 }); fillOnly(ell(74, 40, 10, 7, 10), bl, { boil: .3 });
  if (mood === 'angry') for (const [x, y] of [[-24, 44], [-12, 44], [0, 44], [68, 40], [78, 40]]) stroke([[x - 3, y - 8], [x + 3, y + 8]], 3, { line: '#b8322a' });
  shape(spline([[38, 10], [46, 30], [42, 38], [32, 36]]), { fill: PAL.skinE, lw: 5 });
  const md = { happy: { o: .38, w: 1.1, sm: .9 }, angry: { o: .28, w: 1.05, sm: -.7 }, sad: { o: 0, w: .8, sm: -.9 } }[mood] || {};
  const m = P.mouth || md;
  mouth(40, 64 + ((P.mouthS ?? 1) - 1) * 10, 50 * (P.mouthS ?? 1), { o: m.o || 0, w: m.w ?? 1, sm: m.sm ?? -.2, skew: m.skew || 0, lw: 6, tongue: mood !== 'angry' });
  // —— mood props: anger mark + steam, gloom cloud ——
  if (mood === 'angry') {
    push(); translate(84, -118); rotate(.2);
    for (const a of [0, 1, 2, 3]) { push(); rotate(a * Math.PI / 2); stroke(quad([8, -26], [6, -8], [26, -8], 8), 7, { line: '#e8463c' }); pop(); }
    pop();
    for (let k = 0; k < 2; k++) { const u = (t * .9 + k * .5) % 1, sx = k ? 120 : -90; shape(curlCloud(sx + u * (k ? 20 : -20), -130 - u * 70, 22 + u * 14, 18 + u * 10, 5, .2), { fill: '#ffffff', lw: 4, alpha: 1 - u * .8 }); }
  }
  if (mood === 'sad') {
    const cy = -196 + Math.sin(t * 2) * 6;
    for (let k = 0; k < 5; k++) { const u = (t * 1.6 + k / 5) % 1; stroke([[-40 + k * 26, cy + 40 + u * 120], [-44 + k * 26, cy + 58 + u * 120]], 4, { line: `rgba(90,140,230,${1 - u})` }); }
    shape(curlCloud(8, cy, 92, 42, 7, .22), { fill: '#8d93a8', lw: 6, shade: () => fillOnly(ell(8, cy + 22, 90, 20, 16), '#737a90', { boil: .3 }) });
  }
}

// —— Mira (from now on): blonde curly hair, blue eyes, pencil behind the ear, "ANALİST +SM" badge ——
export const MIRA = { hair: 'curly', hairCol: '#f7d474', hairColS: '#dba940', iris: '#3d8ee6', pencil: true, lashes: true };
export const mira = P => ece({ ...MIRA, ...P, tape: P.tape ?? '+SM' });
// —— the second analyst: Mira's close friend, straight black hair with blunt bangs, blue cardigan ——
export const ANALYST2_PAL = { card: '#4f84d6', cardS: '#3a66b2', skinE: '#f1c9a5', skinEs: '#d9a986', pantsE: '#3b3248', pantsEs: '#2b2436', sole: '#4f84d6' };
export const analyst2 = P => withPal([[PAL, ANALYST2_PAL]], () => ece({ hair: 'straight', hairCol: '#1f1b27', hairColS: '#3b3550', iris: '#6b4026', lashes: true, ...P, tape: '' }));

// —— Doruk: deadpan senior developer ——
export function doruk(P) {
  const f = P.face ?? 1;
  push(); translate(P.x, P.y + (P.bob || 0)); scale((P.s ?? 1) * f, (P.s ?? 1) * (P.sq ?? 1));
  const legL = P.legL || [0, 0], legR = P.legR || [0, 0];
  for (const [sx, lg] of [[-1, legL], [1, legR]]) {
    const hip = [sx * 28, -136], ank = [sx * 30 + lg[0], -24 + lg[1]];
    shape(noodle(hip, ank, sx * -6, 44, 36), { fill: PAL.jog, lw: 7, shade: () => fillOnly(rect(-200, -60 + lg[1] * .5, 400, 14), PAL.jogS, { boil: .3 }) });
    shape(spline([[ank[0] - 30, ank[1] + 22], [ank[0] - 26, ank[1] - 2], [ank[0] + 10, ank[1] - 6], [ank[0] + 46, ank[1] + 10], [ank[0] + 44, ank[1] + 24]]), { fill: PAL.shoeD, lw: 6, shade: () => fillOnly(rect(ank[0] - 40, ank[1] + 16, 100, 20), '#f4f1ea', { boil: .3 }) });
  }
  push(); rotate(P.lean ?? 0);
  // hood bunched behind the neck
  shape(ell(-24, -352, 78, 34, 26), { fill: PAL.hoodS, lw: 7 });
  const shB = [-70, -334], shF = [62, -332];
  const armB = P.armL || { h: [-16, 168], bend: -16 }, armF = P.armR || { h: [20, 166], bend: 16 };
  const drawArm = (sh, arm, holding) => {
    const hp = [sh[0] + arm.h[0], sh[1] + arm.h[1]];
    shape(noodle(sh, hp, arm.bend ?? 0, 46, 38), { fill: PAL.hood, lw: 7 });
    const ang = Math.atan2(hp[1] - sh[1], hp[0] - sh[0]);
    shape(ell(hp[0] - Math.cos(ang) * 4, hp[1] - Math.sin(ang) * 4, 22, 20, 18), { fill: PAL.hoodS, lw: 6 });
    if (holding === 'mug') { hand(hp[0], hp[1], ang, 21, PAL.skinD, { fist: true }); mug(hp[0] - 36, hp[1] - 4, -(P.lean || 0) + (arm.ma || 0)); return; }
    if (holding === 'card') { card(hp[0] + 6, hp[1] - 56, (arm.ca || 0) - (P.lean || 0), P.cardLabel || 'coffee', .95); hand(hp[0], hp[1], ang, 21, PAL.skinD, { fist: true }); return; }
    hand(hp[0], hp[1], ang, 21, PAL.skinD, { fist: !!holding });
  };
  drawArm(shB, armB, P.holdL);
  const body = spline([[-36, -372], [-88, -350], [-102, -250], [-106, -124], [0, -114], [104, -120], [100, -240], [84, -344], [36, -372]]);
  shape(body, {
    fill: PAL.hood, lw: 7, shade: () => {
      fillOnly(spline([[-140, -380], [-62, -350], [-74, -240], [-66, -100], [-150, -100]]), PAL.hoodS, { boil: .4 });
      fillOnly(rect(-110, -150, 230, 18), PAL.hoodS, { boil: .3 });
    }
  });
  shape(spline([[-56, -230], [60, -232], [74, -160], [-66, -158]]), { fill: PAL.hood, lw: 6 });   // kangaroo pocket
  for (const dx of [-14, 18]) { stroke([[dx, -360], [dx + (dx < 0 ? -4 : 4), -284]], 4); dot(dx + (dx < 0 ? -4 : 4), -280, 6, '#f4f1ea'); }
  // neck + headphones around it
  shape(noodle([10, -364], [20, -400], 3, 34, 34), { fill: PAL.skinD, lw: 6 });
  stroke(arc(10, -372, 74, 30, Math.PI * .05, Math.PI * .95, 16), 12, { line: '#3a3550' });
  for (const [cx, rx] of [[-54, 26], [80, 24]]) shape(ell(cx, -366, rx, 32, 20), { fill: PAL.phones, lw: 6, shade: () => fillOnly(ell(cx + 10, -360, rx * .55, 24, 14), PAL.phonesS, { boil: .3 }) });
  push(); translate(36, -480); rotate(P.headTilt ?? .06);
  headDoruk(P);
  pop();
  drawArm(shF, armF, P.holdR);
  pop();
  pop();
}
function headDoruk(P) {
  shape(ell(-76, 10, 17, 24, 18), { fill: PAL.skinD, lw: 6, shade: () => fillOnly(ell(-72, 12, 7, 12, 12), PAL.skinDs, { boil: .3 }) });
  const HD = spline([[-14, -100], [60, -96], [94, -52], [98, 20], [86, 78], [50, 108], [-6, 110], [-52, 90], [-84, 40], [-88, -30], [-60, -82]]);
  shape(HD, {
    fill: PAL.skinD, lw: 7, shade: () => {
      fillOnly(spline([[-50, 36], [20, 54], [100, 36], [104, 130], [-70, 130]]), PAL.stub, { boil: .4 });
      for (let i = 0; i < 30; i++) dot(-34 + hash(i * 3.1) * 126, 64 + hash(i * 7.7) * 42, 1.8, '#7c5537');
      fillOnly(spline([[-96, -20], [-64, -100], [-104, -110]]), PAL.skinDs, { boil: .3 });
    }
  });
  // messy hair + one cowlick
  shape(spline([[-92, -26], [-84, -92], [-30, -128], [40, -126], [96, -84], [100, -50], [70, -66], [50, -54], [20, -78], [-10, -60], [-40, -80], [-60, -40]]), { fill: PAL.hairD, lw: 7 });
  stroke(spline([[10, -124], [4, -152], [22, -168], [34, -154], [22, -144]], false), 6);
  // eyes: heavy lids, bags
  const lid = P.blink ? 1 : clamp(P.lid ?? .5, 0, 1), look = P.look || [0, 0];
  eye(10, -6, 30, 32, { lid: P.closed ? 0 : lid, look, closed: P.closed, pupil: 4.4, skin: PAL.skinD });
  eye(62, -8, 24, 28, { lid: P.closed ? 0 : lid, look, closed: P.closed, pupil: 4, skin: PAL.skinD });
  for (const [ex, rx] of [[10, 24], [62, 19]]) stroke(arc(ex, 30, rx, 8, Math.PI * .15, Math.PI * .85, 10), 4);
  // thick flat brows (brow: + raises)
  const br = P.brow ?? 0;
  shape(rr(-22, -54 - br * 10, 52, 14, 6), { fill: PAL.hairD, lw: 4 });
  shape(rr(44, -56 - br * 10, 44, 14, 6), { fill: PAL.hairD, lw: 4 });
  shape(spline([[34, -10], [48, 22], [70, 36], [62, 52], [38, 48], [30, 34]]), { fill: PAL.skinD, lw: 6, shade: () => fillOnly(ell(60, 46, 12, 7, 12), PAL.skinDs, { boil: .3 }) });
  const m = P.mouth || {};
  mouth(42 + (m.skew || 0) * 6, 78, 56, { o: m.o || 0, w: m.w ?? 1, sm: m.sm ?? -.3, skew: m.skew || 0, lw: 6 });
}

// —— the Gantt caterpillar: a body made of gantt bars, eats estimates ——
export function gantt(x, y, s, t, { o = 0, look = [-.5, 0], blink = false, chew = 0 } = {}) {
  push(); translate(x, y); scale(s);
  const cols = ['#ffc94a', '#2ec4b6', '#ff7a5c', '#ffc94a', '#2ec4b6', '#ff7a5c'];
  const bars = [[40, -150, 150], [110, -118, 190], [200, -86, 160], [270, -54, 200], [360, -22, 150]];   // [x, y, w] staircase
  for (let i = bars.length - 1; i >= 0; i--) {
    const [bx, by, bw] = bars[i], wob = Math.sin(t * 6 - i * .9) * 4;
    for (const lx of [bx + 20, bx + bw - 30]) stroke([[lx, by + 28 + wob], [lx - 6, by + 52]], 5);
    shape(rr(bx, by + wob, bw, 34, 14), { fill: cols[i], lw: 6, shade: () => fillOnly(rect(bx, by + wob + 22, bw, 14), 'rgba(0,0,0,.14)', { boil: .2 }) });
    for (let k = 1; k < 4; k++) stroke([[bx + bw * k / 4, by + 6 + wob], [bx + bw * k / 4, by + 28 + wob]], 3, { line: 'rgba(30,20,40,.45)' });
  }
  // head
  const hy = -170 + Math.sin(t * 6 + .9) * 4;
  shape(ell(20, hy, 70, 62, 36), { fill: '#ffc94a', lw: 7, shade: () => fillOnly(ell(40, hy + 30, 60, 30, 20), '#e5a92e', { boil: .3 }) });
  stroke(spline([[0, hy - 58], [-14, hy - 96], [-30, hy - 104]], false), 5); dot(-30, hy - 104, 9, '#ff7a5c');
  stroke(spline([[36, hy - 58], [44, hy - 98], [62, hy - 108]], false), 5); dot(62, hy - 108, 9, '#ff7a5c');
  if (blink) { stroke([[-28, hy - 16], [8, hy - 16]], 6); stroke([[28, hy - 18], [60, hy - 18]], 6); }
  else { eye(-10, hy - 16, 22, 24, { look, pupil: 6, skin: '#ffc94a' }); eye(44, hy - 18, 18, 22, { look, pupil: 5, skin: '#ffc94a' }); }
  mouth(10, hy + 24, 44 + chew * 10, { o, sm: .4, lw: 6, teeth: true });
  pop();
}
