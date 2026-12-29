// worlds.js — the agile office, the Waterfall dimension (vertical tiers of paper-water), and the travel device: a portal
// opened by a planning-poker card. The portal is the only thing that glows (violet), nothing else uses its colour.
import { clamp, lerp, hash, vnoise, TAU } from '/core/lib.js';
import { INK, push, pop, translate, rotate, scale, shape, fillOnly, stroke, ell, arc, spline, rr, rect, noodle, dot, text, bands } from './toon.js';
import { eye } from './chars.js';

const X0 = -1600, X1 = 3200;

// —— the portal: lumpy violet rim, spiral arms, story-point numbers orbiting instead of sparks ——
export function portal(cx, cy, r, t, { open = 1, sx = .74, spin = 1 } = {}) {
  if (open <= .001) return;
  const R = r * open;
  push(); translate(cx, cy); scale(sx, 1);
  fillOnly(ell(0, 0, R * 1.55, R * 1.45, 48), 'rgba(170,110,255,.14)', { boil: .6 });
  fillOnly(ell(0, 0, R * 1.28, R * 1.22, 48), 'rgba(170,110,255,.18)', { boil: .6 });
  const rim = [], N = 22;
  for (let i = 0; i < N; i++) { const a = i / N * TAU, k = 1 + .09 * (vnoise(i * 1.7 + t * 3) - .5) * 2 + .05 * Math.sin(a * 5 + t * 6); rim.push([Math.cos(a) * R * k, Math.sin(a) * R * k]); }
  shape(spline(rim), {
    fill: '#8a3dff', lw: 8, shade: () => {
      fillOnly(ell(0, 0, R * .9, R * .9, 40), '#a970ff', { boil: .3 });
      for (let k = 0; k < 5; k++) {
        const pts = [], pts2 = [];
        for (let j = 0; j <= 22; j++) {
          const u = j / 22, rr_ = R * (1 - u) * .95, a = k / 5 * TAU + u * 3.6 + t * 2.6 * spin;
          pts.push([Math.cos(a) * rr_, Math.sin(a) * rr_]);
          const a2 = a + .55 * (1 - u * .7); pts2.push([Math.cos(a2) * rr_, Math.sin(a2) * rr_]);
        }
        fillOnly([...pts, ...pts2.reverse()], k % 2 ? '#d4b8ff' : '#5a1fd1', { boil: .4 });
      }
      fillOnly(ell(0, 0, R * .3, R * .3, 24), '#efe2ff', { boil: .5 });
      fillOnly(ell(0, 0, R * .14, R * .14, 16), '#ffffff', { boil: .5 });
    }
  });
  pop();
  // orbiting story points (drawn unscaled so the digits stay round)
  const nums = ['1', '2', '3', '5', '8', '13', '21', '?'];
  for (let i = 0; i < nums.length; i++) {
    const a = hash(i) * TAU + t * (1.2 + hash(i + 4) * 1.6), d = R * (1.08 + .22 * ((t * .7 + hash(i + 9)) % 1));
    text(nums[i], cx + Math.cos(a) * d * sx, cy + Math.sin(a) * d, { font: `400 ${Math.round(18 + R * .06)}px "Paytone One"`, fill: i % 3 ? '#e6d4ff' : '#ffffff', outlineW: 5 });
  }
}

// —— the agile office ——
// o: { violet: wash 0..1 when a portal is open }
export function office(t, { violet = 0, board = 1 } = {}) {
  fillOnly(rect(X0, -1600, X1 - X0, 2500), '#d6cfbd', { boil: 0 });
  for (let x = -1400; x < 3000; x += 240) stroke([[x, -1600], [x, 880]], 4, { line: '#c4bca8' });
  // fluorescent tubes
  for (const lx of [420, 1180]) { shape(rr(lx, -520, 460, 40, 10), { fill: '#f4f7f1', lw: 6 }); stroke([[lx + 50, -560], [lx + 50, -520]], 5); stroke([[lx + 410, -560], [lx + 410, -520]], 5); }
  // scrum board
  if (board) {
    shape(rr(300, -330, 1000, 520, 14), {
      fill: '#f7f4ec', lw: 8, shade: () => {
        fillOnly(rect(300, -330, 1000, 70), '#3a3550', { boil: .2 });
        for (const x of [633, 966]) stroke([[x, -260], [x, 190]], 5);
      }
    });
    const heads = [['YAPILACAK', 466], ['YAPILIYOR', 800], ['BİTTİ', 1133]];
    for (const [h, x] of heads) text(h, x, -294, { font: '400 44px VT323', fill: '#ffe14d' });
    const notes = [['#ffe14d', 360, -220], ['#ff9ecb', 480, -200], ['#7fe3f0', 380, -100], ['#ffe14d', 500, -80], ['#ff9ecb', 420, 30],
      ['#ffe14d', 680, -230], ['#7fe3f0', 760, -210], ['#ff9ecb', 850, -230], ['#ffe14d', 700, -130], ['#7fe3f0', 800, -120], ['#ffe14d', 880, -140],
      ['#ff9ecb', 690, -30], ['#ffe14d', 780, -20], ['#7fe3f0', 870, -40], ['#ffe14d', 720, 70], ['#ff9ecb', 820, 80]];
    notes.forEach(([c, x, y], i) => { push(); translate(x + 45, y + 45); rotate((hash(i * 2.3) - .5) * .25); shape(rect(-45, -45, 90, 90), { fill: c, lw: 5 }); stroke([[-28, -14], [26, -14]], 4); stroke([[-28, 6], [16, 6]], 4); pop(); });
    // the one lonely note in BİTTİ
    push(); translate(1130, 120); rotate(.3); shape(rect(-40, -40, 80, 80), { fill: '#7fe3f0', lw: 5 }); text('README', 0, 0, { font: '400 22px VT323', fill: INK }); pop();
  }
  // plant
  shape(rr(120, 760, 130, 120, 14), { fill: '#d9774a', lw: 7 });
  for (const [a, l] of [[-1.9, 180], [-1.4, 230], [-1.1, 170], [-2.3, 150]]) shape(noodle([185, 770], [185 + Math.cos(a) * l, 770 + Math.sin(a) * l], 20, 34, 10), { fill: '#5fae4a', lw: 6 });
  // floor
  shape(rect(X0, 900, X1 - X0, 1600), { fill: "#8b8577", lw: 6 });
  for (let k = 0; k < 4; k++) stroke([[X0, 940 + k * 60 + k * k * 12], [X1, 940 + k * 60 + k * k * 12]], 4, { line: '#77715f' });
  shape(rect(X0, 872, X1 - X0, 30), { fill: '#6f6a5c', lw: 6 });
  // desk + monitor + keyboard
  shape(rect(1160, 660, 700, 40), { fill: '#b08a5a', lw: 7 });
  for (const lx of [1190, 1800]) shape(rect(lx, 700, 34, 200), { fill: '#8c6c44', lw: 6 });
  shape(rr(1290, 400, 330, 220, 12), {
    fill: '#3a3550', lw: 8, shade: () => {
      fillOnly(rect(1306, 416, 298, 188), '#1d2435', { boil: 0 });
      const rows = [[0, 120, '#7fe3f0'], [20, 160, '#ffe14d'], [20, 90, '#ff9ecb'], [40, 140, '#b9f2c9'], [20, 70, '#7fe3f0'], [0, 40, '#ffe14d']];
      rows.forEach(([ind, w, c], i) => fillOnly(rect(1326 + ind, 434 + i * 26, w, 12), c, { boil: .2 }));
    }
  });
  shape(rect(1430, 620, 50, 40), { fill: '#3a3550', lw: 6 });
  shape(rr(1330, 640, 250, 24, 6), { fill: '#e9e4d6', lw: 6 });
  if (violet > 0) fillOnly(rect(X0, -1600, X1 - X0, 3600), `rgba(150,90,255,${.12 * violet})`, { boil: 0 });
}

// —— the Waterfall dimension ——
export const LEDGES = ['ANALİZ', 'TASARIM', 'KODLAMA', 'TEST', 'TESLİM'].map((name, k) => ({ name, y: 900 + 620 * k, xe: 980 + 150 * k }));
function paperFall(x0, x1, y0, y1, t, speed = 420) {
  fillOnly(rect(x0, y0, x1 - x0, y1 - y0), '#fff3dc', { boil: 0 });
  const off = (t * speed) % 30;
  for (let y = y0 - 30 + off; y < y1; y += 30) {
    const r = Math.floor((y - off) / 30);
    let x = x0 + 14;
    while (x < x1 - 20) { const w = 18 + hash(r * 13.7 + x * .37) * 60; if (x + w > x1 - 14) break; fillOnly(rect(x, Math.max(y0, y), w, 6), '#c9b79a', { boil: .2 }); x += w + 12; }
  }
  stroke([[x0, y0], [x0, y1]], 6, { boil: 1 }); stroke([[x1, y0], [x1, y1]], 6, { boil: 1 });
  // a few loose sheets tumbling down the fall
  for (let i = 0; i < 3; i++) {
    const u = (t * .45 + i / 3 + hash(x0 + i)) % 1, py = lerp(y0, y1, u), px = lerp(x0, x1, hash(i * 9 + x0)) + Math.sin(t * 3 + i) * 20;
    push(); translate(px, py); rotate(t * 3 + i); shape(rect(-22, -28, 44, 56), { fill: '#fffdf6', lw: 4 }); stroke([[-12, -10], [12, -10]], 3); stroke([[-12, 4], [8, 4]], 3); pop();
  }
}
function splash(x0, x1, y, t) {
  for (let i = 0; i < 6; i++) { const u = (t * 2.2 + i / 6) % 1, x = lerp(x0, x1, (i + .5) / 6) + Math.sin(i * 7) * 20; shape(ell(x, y - u * 30, 26 * (1 - u * .5), 16 * (1 - u * .5), 14), { fill: '#fff3dc', lw: 5, alpha: 1 - u * .6 }); }
}
export function falls(t, { violet = 0 } = {}) {
  bands(['#0b3d45', '#0e4a52', '#125761', '#17656e', '#1d747c'], -2600, 1200, X0, X1);
  bands(['#1d747c', '#23838a', '#2b9298'], 1200, 4600, X0, X1);
  // distant mesas
  shape(spline([[X0, 300], [-600, 80], [-200, 160], [200, -20], [700, 120], [1300, -40], [1900, 100], [2600, 20], [X1, 200], [X1, 900], [X0, 900]]), { fill: '#0f5c63', lw: 6 });
  // the sky fall (comes out of a cloud of paper)
  paperFall(760, 940, -900, 900, t);
  shape(spline([[640, -880], [720, -980], [860, -1010], [980, -960], [1060, -880], [960, -840], [760, -840]]), { fill: '#e9e2cf', lw: 7 });
  // back cliff behind ledge 0 (the portal opens on it)
  shape(spline([[X0, 220], [-200, 120], [200, 150], [560, 190], [720, 320], [740, 920], [X0, 920]]), { fill: '#0f5c63', lw: 7, shade: () => fillOnly(spline([[-300, 260], [200, 230], [560, 260], [700, 420], [700, 960], [-300, 960]]), '#0b4a50', { boil: .3 }) });
  // tiers, bottom first
  for (let k = LEDGES.length - 1; k >= 0; k--) {
    const L = LEDGES[k], yb = L.y + 620;
    if (k < LEDGES.length - 1) paperFall(L.xe - 4, L.xe + 196, L.y + 6, yb + 8, t + k * .37);
    shape([[X0, L.y], [L.xe, L.y], [L.xe + 30, L.y + 60], [L.xe - 10, yb], [X0, yb]], {
      fill: '#127a7f', lw: 7, shade: () => {
        fillOnly([[X0, L.y + 40], [L.xe - 80, L.y + 40], [L.xe - 120, yb], [X0, yb]], '#0f6a6f', { boil: .3 });
        for (let i = 0; i < 6; i++) stroke(spline([[L.xe - 60 - i * 170, L.y + 120 + (i % 3) * 90], [L.xe - 120 - i * 170, L.y + 200 + (i % 2) * 120], [L.xe - 90 - i * 170, L.y + 330]], false), 4, { line: '#0b4a50' });
      }
    });
    shape(rr(X0, L.y - 16, L.xe + 220 - X0, 36, 14), { fill: '#ffc94a', lw: 6, shade: () => fillOnly(rect(X0, L.y + 8, 5000, 14), '#e5a92e', { boil: .3 }) });
    // phase plaque
    push(); translate(L.xe - 250, L.y + 190);
    shape(rr(-150, -50, 300, 100, 14), { fill: '#e9e2cf', lw: 7 });
    text(L.name, 0, 4, { font: '400 54px VT323', fill: '#0b3d45' });
    if (L.name === 'TESLİM') text('tahmini: Q4 2029', 0, 70, { font: '400 30px VT323', fill: '#ffc94a', outlineW: 5 });
    pop();
    if (k > 0) splash(LEDGES[k - 1].xe - 4, LEDGES[k - 1].xe + 196, L.y - 4, t + k);
  }
  splash(760, 940, 896, t);
  // mist pool far below
  fillOnly(ell(1200, 4300, 1800, 260, 40), '#fff3dc', { boil: .4 });
  if (violet > 0) fillOnly(rect(X0, -2600, X1 - X0, 7400), `rgba(150,90,255,${.12 * violet})`, { boil: 0 });
}

// —— title world ——
export function titleBg() {
  fillOnly(rect(-200, -200, 1600, 2400), '#241339', { boil: 0 });
}
