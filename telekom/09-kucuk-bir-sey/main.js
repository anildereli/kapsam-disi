// Kapsam Dışı · 09: Küçük Bir Şey — Sci-Fi Sitcom Toon, vertical 1080×1920
// Backlog Refinement on day 7 of Sprint 23 (online; only the Scrum team, series rule 17; Kerem still on leave).
// "Küçük bir şey": the Product Owner's small asks pile up in chat — a balloon on his tile swells with each one, the sprint
// board's live counter climbs from the approved 7 items / 19 points to 12 items with unknown points. Mira makes the scope visible:
// the goal filter keeps one item (swapped against another), the rest go to the Product Backlog, the uncontracted report gets a
// Change Request. Companion to "Terim #001 · Scope Creep". Lesson: Scrum Guide 2020 · BABOK v3 · PMBOK (change control).
import { clamp, lerp, seg, ss, back, hash, TAU } from '/core/lib.js';
import { W, H, INK, init, frame, g, push, pop, translate, rotate, scale, shape, fillOnly, stroke, ell, arc, spline, rr, rect, dot, text, screenRect, reset } from './toon.js';
import { doruk, PAL, sweat, mug } from './chars.js';
import { portal } from './worlds.js';
import { mira, MP } from './mira.js';
import { ayse, hikmet, withPal, PAL2, callTile } from './cast2.js';
import { DUR, q, VO, SHOTS, shotAt, shotIndex, EVENT, T, CLOCK, CUES, SILENCE, MEETING, CAMS } from './story.js';
const CANVAS = document.getElementById('c');
init(CANVAS);
const J = async f => { try { const r = await fetch(f); if (r.ok) return await r.json(); } catch (e) { } return null; };
const LINES = await J('lines.json'), DURS = (await J('voices/dur.json')) || {}, LIPS = (await J('voices/lips.json')) || {};
const LINE = Object.fromEntries(LINES.map(l => [l.id, l]));
const vdur = id => DURS[id] ?? LINE[id].text.length * .07;

function talk(who, t) {
  const tq = q(t);
  for (const [id, t0] of Object.entries(VO)) {
    const L = LINE[id]; if (L.who !== who) continue;
    if (tq >= t0 && tq < t0 + vdur(id)) {
      const k = Math.floor((tq - t0) * 24), lp = LIPS[id];
      const o = lp ? (lp.o[k] ?? 0) : .5, b = lp ? (lp.b[k] ?? .5) : .5;
      return { o, w: .8 + .45 * b - .2 * o, talking: true };
    }
  }
  return { o: 0, w: 1, talking: false };
}
const blinkEvery = (t, n, o = 0) => { const k = Math.floor(t * 12) + o; return k % n === 0 || k % n === 1; };
function meetMin(t) {
  for (let i = 1; i < CLOCK.length; i++) if (t < CLOCK[i][0]) { const [a, va] = CLOCK[i - 1], [b, vb] = CLOCK[i]; return lerp(va, vb, (t - a) / (b - a)); }
  return CLOCK[CLOCK.length - 1][1];
}
const mmss = m => '10:' + String(Math.floor(m)).padStart(2, '0');   // the wall clock

// —— cast ——
const hik = P => hikmet({ badge: { col: PAL2.xtel, line1: 'PRODUCT', line2: 'OWNER' }, ...P });
const ORK_PAL = { hood: '#6b4fa8', hoodS: '#553c8a', skinD: '#e8b48e', skinDs: '#c99470', stub: '#d9a27c', hairD: '#5a3a26', phones: '#9ccf3c', phonesS: '#7eae27' };
const COAT = { hood: '#2f5d8a', hoodS: '#244a70' }, PJ = { hood: '#9cc4ec', hoodS: '#7aa6d4', jog: '#9cc4ec', jogS: '#7aa6d4', phones: '#6b6488', phonesS: '#55506e' };
function hat(P, col, colS, pom) {   // a beanie (coat) or a nightcap (pyjamas), in Orkun's head space
  push(); translate(P.x, P.y + (P.bob || 0)); scale((P.s ?? 1) * (P.face ?? 1), (P.s ?? 1) * (P.sq ?? 1)); rotate(P.lean ?? 0);
  translate(36, -480); rotate(P.headTilt ?? .06);
  shape(spline([[-102, -40], [-98, -104], [-44, -146], [36, -148], [98, -108], [108, -42]]), { fill: col, lw: 7, shade: () => { for (let k = -80; k < 100; k += 26) stroke([[k, -60], [k + 6, -136]], 4, { line: colS }); } });
  shape(rr(-110, -66, 226, 42, 18), { fill: colS, lw: 6 });
  shape(ell(4, -156, 28, 26, 16), { fill: pom, lw: 6 });
  pop();
}
function dev2(P) {   // Orkun: purple hoodie; P.coat → winter coat + beanie, P.pj → pyjamas + nightcap; P.phone → a phone at his face
  const pal = P.pj ? { ...ORK_PAL, ...PJ } : P.coat ? { ...ORK_PAL, ...COAT } : ORK_PAL;
  withPal([[PAL, pal]], () => {
    doruk(P);
    if (P.coat) hat(P, '#d94a3d', '#b8382d', '#ffffff');
    if (P.pj) hat(P, '#bfe0ff', '#9cc4ec', '#ffffff');
    if (P.phone) {
      push(); translate(P.x, P.y); scale((P.s ?? 1) * (P.face ?? 1), P.s ?? 1);
      push(); translate(150, -470); rotate(.25 + (P.buzz ? Math.sin(P.t * 70) * .08 : 0));
      shape(rr(-26, -52, 52, 104, 10), { fill: '#2b2b33', lw: 6 }); fillOnly(rr(-19, -44, 38, 82, 6), P.buzz ? '#ff8a80' : '#7fc3ff');
      pop(); pop();
    }
  });
}
function ayseMug(P) {   // Ayşe, optionally raising her coffee
  ayse(P);
  if (P.mugUp != null) {
    const f = P.face ?? 1, sc = P.s ?? 1, u = P.mugUp;
    push(); translate(P.x, P.y); scale(sc * f, sc); mug(118, lerp(-250, -470, u), -.1 * u, 1.5); pop();
  }
}
const MOOD_SM = { happy: .6, angry: -.5, sad: -.7, neutral: .1 };
function mP(t, o = {}) {
  const m = talk('MİRA', t), tq = q(t), mood = o.mood || 'happy';
  return { t, mood, look: [.3, -.1], blink: blinkEvery(t, 31), mouth: m.talking ? { o: m.o * 1.1, w: m.w, sm: MOOD_SM[mood] } : undefined, headTilt: m.talking ? (m.o - .3) * .1 : Math.sin(tq * 1.7) * .03, ...o };
}
const dP = (who, t, o = {}, base = {}) => {
  const v = talk(who, t), tq = q(t);
  return { lid: .5, look: [-.2, 0], mouth: { o: v.talking ? .08 + v.o * .8 : 0, w: v.w, sm: -.3 }, blink: blinkEvery(t, 37, 4), headTilt: v.talking ? .05 * Math.sin(tq * 5) : .06, ...base, ...o };
};
const kP = (who, t, o = {}, base = {}) => {
  const v = talk(who, t), tq = q(t);
  return { look: [.3, -.1], mouth: { o: v.talking ? .1 + v.o * .85 : .1, w: v.w, sm: .7 }, blink: blinkEvery(t, 37, 4), headTilt: v.talking ? .05 * Math.sin(tq * 5) : 0, smileEyes: .4, ...base, ...o };
};
function people(t, o = {}) {
  const ay = talk('AYŞE', t), ot = talk('ORKUN', t).talking, ht = talk('HİKMET', t).talking, gone = false;
  return {
    MIRA: { label: 'MİRA · Analist / SM', short: 'MİRA', draw: mira, home: 'office', zoom: .9, talking: talk('MİRA', t).talking, muted: !talk('MİRA', t).talking, P: mP(t, o.mira) },
    HIK: { label: 'HİKMET · Product Owner', short: 'HİKMET', draw: hik, home: 'window', wall: '#f1dcc0', talking: ht, muted: !ht, P: kP('HİKMET', t, o.hik, { smileEyes: .5 }) },
    KER: { label: 'KEREM · Yazılımcı', short: 'KEREM', off: true, offCol: '#6f6888', offNote: 'İZİNDE', muted: true, talking: false },
    ORK: { label: 'ORKUN · Yazılımcı', short: 'ORKUN', draw: dev2, home: 'office', wall: '#d2cbb8', face: -1, cx: .56, talking: ot && !gone, muted: !ot || gone, off: gone, offNote: gone ? 'Ayrıldı' : '',
      P: dP('ORKUN', t, o.ork, { lid: .5, look: [.3, 0], blink: blinkEvery(t, 43, 7) }) },
    AYSE: { label: 'AYŞE · Testçi', short: 'AYŞE', draw: ayseMug, home: 'shelf', wall: '#d8cfe8', talking: ay.talking, muted: !ay.talking, P: { look: [.2, -.1], mouth: { o: ay.o, w: ay.w, sm: ay.talking ? .1 : .2 }, brow: ay.talking ? .9 : 0, blink: blinkEvery(t, 37, 9), headTilt: ay.talking ? -.08 : 0, ...(o.ayse || {}) } },
  };
}
const TEAM5 = ['MIRA', 'HIK', 'ORK', 'AYSE', 'KER'];
const team = () => TEAM5;

// —— window chrome (screen space) ——
const TOP = 270, BOT = 1290;
function bar(title, { clock = false, t = 0, col = '#e8463c' } = {}) {
  shape(rr(24, 150, 1032, 100, 22), { fill: '#2b2638', lw: 6 });
  shape(rr(44, 172, 56, 56, 14), { fill: col, lw: 4 });
  text(title, 116, 200, { font: '800 36px "Baloo 2"', fill: '#efe6ff', align: 'left' });
  if (clock) {
    shape(rr(812, 168, 224, 64, 18), { fill: '#14301e', lw: 5 });
    dot(842, 200, 9, '#4fd06a');
    text(mmss(meetMin(t)), 944, 200, { font: '400 64px VT323', fill: '#7cff8a' });
  }
}
function chrome(t, { title = MEETING, share = false } = {}) {
  reset(); screenRect('#1a1626');
  bar(title, { clock: true, t });
  shape(rr(54, 188, 26, 24, 4), { fill: '#fff', lw: 2 }); shape([[80, 196], [92, 188], [92, 212], [80, 204]], { fill: '#fff', lw: 2 });
  const by = 1730;
  shape(rr(170, by - 46, 740, 92, 46), { fill: '#2b2638', lw: 6 });
  [['mic', '#3a3550'], ['cam', '#3a3550'], ['share', share ? '#7b3fe4' : '#3a3550'], ['chat', '#3a3550'], ['end', '#e8463c']].forEach(([k, c], i) => {
    push(); translate(260 + i * 140, by);
    if (k === 'share' && share) shape(ell(0, 0, 44, 44, 20), { fill: 'rgba(123,63,228,.35)', lw: 0, stroke: false });
    shape(ell(0, 0, 34, 34, 20), { fill: c, lw: 4 });
    if (k === 'mic') shape(rr(-7, -16, 14, 24, 7), { fill: '#fff', lw: 2 });
    if (k === 'cam') { shape(rr(-16, -10, 24, 20, 4), { fill: '#fff', lw: 2 }); shape([[8, -4], [18, -10], [18, 10], [8, 4]], { fill: '#fff', lw: 2 }); }
    if (k === 'share') { shape(rr(-18, -12, 36, 24, 4), { fill: '#fff', lw: 2 }); stroke([[0, 6], [0, -6]], 4); stroke([[-6, 0], [0, -7], [6, 0]], 4); }
    if (k === 'chat') shape([[-16, -12], [16, -12], [16, 8], [-4, 8], [-12, 16], [-10, 8], [-16, 8]], { fill: '#fff', lw: 2 });
    if (k === 'end') { push(); rotate(2.3); shape(rr(-18, -6, 36, 12, 6), { fill: '#fff', lw: 2 }); pop(); }
    pop();
  });
}
function gallery(t, list) {
  const rows = Math.ceil(list.length / 2), gap = 16, rh = (BOT - TOP - gap * (rows - 1)) / rows, cw = (1032 - gap) / 2;
  list.forEach((tl, i) => { const r = Math.floor(i / 2), c = i % 2, wide = list.length % 2 === 1 && i === list.length - 1;
    reset(); callTile(24 + (wide ? 0 : c * (cw + gap)), TOP + r * (rh + gap), wide ? 1032 : cw, rh, wide ? { ...tl, cx: .47 } : tl, t); });
}
function speaker(t, main, thumbs) {
  reset(); callTile(24, TOP, 1032, 820, { ...main, zoom: (main.zoom ?? 1) * .82 }, t);
  const n = thumbs.length, gap = 12, tw = (1032 - gap * (n - 1)) / n;
  thumbs.forEach((tl, i) => { reset(); callTile(24 + i * (tw + gap), TOP + 836, tw, BOT - TOP - 836, { ...tl, talking: false }, t); });
}
function spk(t, key, o, extra = {}) { chrome(t, extra.chrome); const P = people(t, o); speaker(t, { ...P[key], ...extra.tile }, team(t).filter(x => x !== key).map(x => P[x])); }
function thumbRow(t, P) {
  const list = team(t).map(k => P[k]), n = list.length, gap = 12, tw = (1032 - gap * (n - 1)) / n;
  list.forEach((tl, i) => { reset(); callTile(24 + i * (tw + gap), TOP + 836, tw, BOT - TOP - 836, tl, t); });
}
function chip(x, y, s, bg, fg = '#fff', fs = 34) {
  g.setTransform(1, 0, 0, 1, 0, 0); g.font = `800 ${fs}px "Baloo 2"`; const w = g.measureText(s).width + fs * 1.1;
  shape(rr(x, y - fs * .75, w, fs * 1.5, fs * .5), { fill: bg, lw: 4 });
  text(s, x + w / 2, y + 2, { font: `800 ${fs}px "Baloo 2"`, fill: fg });
  return w;
}
function stamp(x, y, lines, t0, t, col = '#2e9e4f', fs = 50, a = -.12) {
  if (t < t0) return;
  const k = back(seg(t, t0, t0 + .22), 2.4), sc = lerp(2.2, 1, k);
  g.setTransform(1, 0, 0, 1, 0, 0); g.font = `400 ${fs}px "Paytone One"`; const w = Math.max(...lines.map(s => g.measureText(s).width)) + fs * 1.2, h = fs * (1.7 + (lines.length - 1) * 1.15);
  push(); translate(x, y); rotate(a); scale(sc); g.globalAlpha = clamp(k * 1.4);
  shape(rr(-w / 2, -h / 2, w, h, 14), { fill: 'rgba(255,255,255,.94)', lw: 8, line: col });
  lines.forEach((s, i) => text(s, 0, 4 + (i - (lines.length - 1) / 2) * fs * 1.15, { font: `400 ${fs}px "Paytone One"`, fill: col }));
  g.globalAlpha = 1; pop();
}

// ———————————————— shared: a shared-screen window ————————————————
const PX = 24, PY = TOP, PW = 1032, PH = 820, LX = 40;
function windowFrame(url) {
  reset();
  shape(rr(PX, PY, PW, PH, 18), { fill: '#f4f1ea', lw: 6 });
  fillOnly(rr(PX + 6, PY + 6, PW - 12, 64, 14), '#ddd6c8', { boil: .1 });
  for (const [i, c] of [[0, '#e8463c'], [1, '#ffc94a'], [2, '#4fd06a']]) dot(PX + 40 + i * 30, PY + 38, 10, c);
  shape(rr(PX + 150, PY + 16, 560, 44, 22), { fill: '#ffffff', lw: 3 });
  text(url, PX + 176, PY + 39, { font: '800 26px "Baloo 2"', fill: '#7a6f8e', align: 'left' });
}
const pk = (t, t0, d = .25, o = 1.8) => back(seg(t, t0, t0 + d), o);   // pop-in 0 → 1 (overshoot)

// —— the balloon: one more "küçük bir şey" each time ——
const asks = t => (t >= T.balloon ? 1 : 0) + T.adds.filter(a => t >= a).length;
function balloon(x, y, r, t, label = 'küçük bir şey') {
  const sway = Math.sin(t * 2.1) * .06;
  push(); translate(x, y); rotate(sway);
  stroke([[0, r * 1.05], [-r * .15, r * 1.6], [r * .1, r * 2.2], [-r * .05, r * 2.9]], 4, { line: '#5a4f6e' });
  shape(spline([[0, -r], [r * .82, -r * .62], [r * .95, r * .1], [r * .55, r * .82], [0, r * 1.02], [-r * .55, r * .82], [-r * .95, r * .1], [-r * .82, -r * .62]]), { fill: '#e8463c', lw: 6 });
  shape([[-r * .12, r * 1.0], [r * .12, r * 1.0], [0, r * 1.12]], { fill: '#c0392b', lw: 4 });
  fillOnly(ell(-r * .38, -r * .42, r * .16, r * .26, 12), 'rgba(255,255,255,.55)');
  if (r > 46) text(label, 0, 4, { font: `800 ${Math.round(Math.min(46, r * .27))}px "Baloo 2"`, fill: '#ffffff' });
  pop();
}
function confetti(x, y, t, t0) {   // the pop: question marks fly out
  const u = clamp((t - t0) / 1.4); if (u >= 1 || u <= 0) return;
  g.globalAlpha = 1 - u;
  for (let i = 0; i < 12; i++) {
    const a = i / 12 * TAU + .3, d = 60 + u * (200 + hash(i * 4.1) * 160);
    text('?', x + Math.cos(a) * d, y + Math.sin(a) * d + u * u * 120, { font: `400 ${50 + Math.round(hash(i) * 30)}px "Paytone One"`, fill: ['#ffc94a', '#7b3fe4', '#e8463c'][i % 3], outlineW: 6 });
  }
  g.globalAlpha = 1;
}

// ———————————————— shots ————————————————
const SH = {};
SH.open = t => { chrome(t); const P = people(t); gallery(t, TEAM5.map(k => P[k])); };

// Hikmet: the balloon grows · pops on "umut" · a new one on "küçük bir şey daha"
SH.spkH = t => {
  const phase = t < 30 ? 1 : t < 60 ? 2 : 3;
  const over = (x, y, w, h) => {
    const bx = x + w * .79, by = y + h * .3;
    if (phase === 1) {
      const k = pk(t, T.balloon, .4, 2.2); if (k > 0) balloon(bx, by, 72 * k, t);
    } else if (phase === 2) {
      if (t < T.pop) { const r = lerp(34 + 22 * 5, 175, ss(seg(t, VO.h2, VO.h2 + 1.4))), wob = t > VO.h2 + 1.4 ? Math.sin(t * 30) * 4 : 0; balloon(bx + wob, by + 20, r, t); }
      else {
        confetti(bx, by + 20, t, T.pop);
        const k = pk(t, T.pop, .2, 2.4);
        if (t < T.pop + 1.2) { push(); translate(bx, by + 20); scale(k); rotate(-.1); text('PAT!', 0, 0, { font: '400 110px "Paytone One"', fill: '#ffc94a', outlineW: 14 }); pop(); }
        if (t >= VO.h3) for (let i = 0; i < 2; i++) { const u = ((t - VO.h3) * .9 + i * .5) % 1; sweat(x + w * (.38 + i * .2), y + h * (.2 + u * .12), 1.6); }
      }
    } else {
      const k = pk(t, T.balloon2, .4, 2.2); if (k > 0) balloon(bx, by, 60 * k, t);
    }
  };
  const popped = phase === 2 && t >= T.pop;
  const o = phase === 1 ? {} : phase === 2 ? (popped ? { hik: { smileEyes: 0, brow: 1, look: [.3, -.3], headTilt: .1 } } : { hik: { smileEyes: .7 } }) : { hik: { smileEyes: .8, headTilt: -.06, look: [.4, -.2] } };
  spk(t, 'HIK', o, { tile: { over } });
};

// Orkun: "Küçükse… olur." · "twelve items, one developer"
SH.spkO = t => {
  const second = t > 20;
  const over = (x, y, w, h) => {
    if (!second) { const k = pk(t, VO.o1 + .3, .3); if (k > 0) { push(); translate(x + w * .2, y + h * .14); scale(k * .9); rotate(-.05); chip(-110, 0, '¯\\_(._.)_/¯', '#3a3550', '#fff', 40); pop(); } return; }
    const k = pk(t, VO.o2 + 1.6, .3); if (k <= 0) return;
    push(); translate(x + w * .2, y + h * .16); scale(k * .9); rotate(-.04);
    shape(rr(-170, -70, 340, 140, 18), { fill: '#ffffff', lw: 6 });
    text('12 madde', 0, -24, { font: '400 46px "Paytone One"', fill: '#e8463c' });
    text('1 yazılımcı', 0, 32, { font: '800 36px "Baloo 2"', fill: INK });
    pop();
  };
  const o = second ? { ork: { lid: .75, look: [0, .4], headTilt: -.08 } } : { ork: { lid: .6, look: [.3, 0] } };
  spk(t, 'ORK', o, { tile: { over } });
};

// Ayşe: no test plan, no acceptance criteria
SH.spkA = t => {
  const over = (x, y, w, h) => {
    const k = pk(t, VO.a1 + .2, .3); if (k <= 0) return;
    push(); translate(x + w * .78, y + h * .34); scale(k * .9); rotate(.03);
    shape(rr(-200, -150, 400, 300, 20), { fill: '#ffffff', lw: 6 });
    fillOnly(rr(-194, -144, 388, 56, 14), PAL2.zlan);
    text('TEST PLANI', 0, -115, { font: '400 32px "Paytone One"', fill: '#fff' });
    ['Geri sayım', 'Mobil görünüm', 'Kupon kodu', 'SMS', 'Excel raporu'].forEach((s, i) => {
      const yy = -64 + i * 46, a = pk(t, VO.a1 + .5 + i * .18, .2);
      if (a <= 0) return;
      text(s, -176, yy, { font: '800 26px "Baloo 2"', fill: INK, align: 'left' });
      push(); translate(118, yy); scale(a); chip(-62, 0, 'kriter yok', '#e8463c', '#fff', 20); pop();
    });
    pop();
  };
  spk(t, 'AYSE', { ayse: { brow: .9 } }, { tile: { over } });
};

// —— the sprint board ——
const BASE = [['Yılbaşı kampanya tanımı', 5], ['Kampanyada sepet indirimi', 3], ['Ödeme adımı yük testi', 3], ['Tanım değişikliği kuralı', 2],
  ['Kampanya açılış sayfası', 2], ['Kampanya satış alarmı', 2], ['Kampanya bitiş kapanışı', 2]];
const EXTRA = [   // [title, added at, fate, fate time]
  ['Ana sayfa geri sayım', T.add0, 'bl', T.toBacklog[0]], ['Kampanya mobil görünüm', T.adds[0], 'keep'], ['Kupon kodu alanı', T.adds[1], 'bl', T.toBacklog[1]],
  ['Satın alana SMS', T.adds[2], 'bl', T.toBacklog[2]], ['Satış raporu Excel', T.adds[3], 'cr', T.cr],
];
const CHAT = [['Pzt 14:05', 'Kampanya mobilde de', 'düzgün görünsün.'], ['Sal 09:10', 'Kupon kodu alanı.', ''], ['Sal 11:40', 'Satın alana SMS', 'gitsin.'], ['Sal 16:20', 'Satış raporu Excel\'e', 'aktarılsın.']];
function rowsAt(t) {   // [{ title, pts|null, kind, leave (0→1), w (slot weight) }]
  const out = [];
  BASE.forEach(([s, p], i) => {
    const lv = i === 5 ? ss(seg(t, T.swap, T.swap + .4)) : 0, w = i === 5 ? 1 - ss(seg(t, T.swap + .3, T.swap + .6)) : 1;
    if (w > 0) out.push({ title: s, pts: p, kind: 'base', leave: lv, w, alarm: i === 5 });
  });
  EXTRA.forEach(([s, at, fate, ft], i) => {
    if (t < at) return;
    const lv = fate === 'bl' ? ss(seg(t, ft, ft + .4)) : 0, w = fate === 'bl' ? 1 - ss(seg(t, ft + .3, ft + .6)) : 1;
    if (w <= 0) return;
    out.push({ title: s, pts: fate === 'keep' && t >= T.pts ? 2 : null, kind: 'extra', fate, leave: lv, w, appear: at, cr: fate === 'cr' && t >= T.cr });
  });
  return out;
}
function counts(t) {
  const r = rowsAt(t).filter(x => x.leave < .5 && !x.cr);
  const known = r.reduce((a, x) => a + (x.pts || 0), 0), unk = r.filter(x => x.pts == null).length;
  return { n: r.length, known, unk };
}
function counter(x, y, w, title, n, pts, col) {
  shape(rr(x, y, w, 96, 16), { fill: '#ffffff', lw: 5, line: col });
  text(title, x + 22, y + 28, { font: '800 24px "Baloo 2"', fill: col, align: 'left' });
  text(`${n} madde · ${pts}`, x + 22, y + 66, { font: '400 36px "Paytone One"', fill: INK, align: 'left' });
}
SH.board = t => {
  chrome(t, { title: 'Mira ekranını paylaşıyor', share: true });
  windowFrame('pano · Sprint 23');
  text('Sprint 23', PX + 24, PY + 112, { font: '400 42px "Paytone One"', fill: INK, align: 'left' });
  chip(PX + 240, PY + 112, 'Hedef: Yılbaşı kampanyası satışa açık', '#7b3fe4', '#fff', 26);
  // counters: approved vs now
  const c = counts(t), same = c.n === 7 && c.unk === 0 && c.known === 19;
  counter(LX, PY + 160, 480, 'ONAYLI KAPSAM', 7, '19 puan', '#2e9e4f');
  const ncol = same ? '#2e9e4f' : c.n > 9 ? '#e8463c' : '#f08a24', shake = !same && t < 40 && t - (T.adds.filter(a => t >= a).pop() || 0) < .4 ? Math.sin(t * 60) * 3 : 0;
  push(); translate(shake, 0); counter(LX + 500, PY + 160, 492, 'ŞU AN' + (same && t > T.full ? '  ✓' : ''), c.n, `${c.known}${c.unk ? ' + ?' : ''} puan`, ncol); pop();
  // the sprint list
  const rows = rowsAt(t), y0 = PY + 300, RH = 44;
  text('SPRINT BACKLOG', LX + 4, y0 - 26, { font: '800 22px "Baloo 2"', fill: '#3a3550', align: 'left' });
  let acc = 0;
  const filterOn = t >= T.filter && t < T.swap + 1;
  rows.forEach(r => {
    const y = y0 + acc * RH + RH / 2; acc += r.w;
    const a = r.appear ? pk(t, r.appear, .3, 2) : 1;
    g.globalAlpha = clamp((1 - r.leave) * 1.2) * clamp(a * 2);
    push(); translate(LX + r.leave * 380, y); scale(r.appear ? Math.max(.01, a) : 1, 1);
    const keep = r.fate === 'keep', dim = filterOn && r.kind === 'extra' && !keep;
    fillOnly(rr(0, -RH / 2 + 3, 600, RH - 6, 10), r.cr ? '#ece7dc' : filterOn && keep ? '#d8f2dc' : r.kind === 'extra' ? '#fff3dc' : '#ffffff', { boil: .05 });
    if (filterOn && keep) shape(rr(2, -RH / 2 + 4, 596, RH - 8, 10), { fill: null, closed: true, lw: 5, line: '#2e9e4f' });
    text(r.title, 18, 1, { font: '800 24px "Baloo 2"', fill: dim || r.cr ? '#a49a8a' : INK, align: 'left' });
    if (r.kind === 'extra') {
      const lab = r.cr ? 'CR-014 bekliyor' : t >= T.noContract && r.fate === 'cr' ? 'sözleşmede yok' : filterOn ? (keep ? 'hedefe hizmet ✓' : 'hedef dışı') : 'küçük bir şey';
      const bg = r.cr ? '#7a6f8e' : lab === 'sözleşmede yok' ? '#e8463c' : filterOn ? (keep ? '#2e9e4f' : '#b8b0a0') : '#f08a24';
      shape(rr(330, -14, 190, 28, 10), { fill: bg, lw: 3 }); text(lab, 425, 1, { font: '800 18px "Baloo 2"', fill: '#fff' });
    }
    shape(ell(560, 0, 20, 18, 14), { fill: r.pts == null ? '#ffd9a8' : '#ece7dc', lw: 3 });
    text(r.pts == null ? '?' : String(r.pts), 560, 1, { font: '800 22px "Baloo 2"', fill: r.pts == null ? '#b8591a' : INK });
    pop(); g.globalAlpha = 1;
  });
  // right column
  const RX = 680, RW = 360;
  if (t < 40) {
    const u = ss(seg(t, T.chat, T.chat + .5));
    if (u < 1) {
      shape(rr(RX, y0 - 10, RW, 200, 16), { fill: '#ffffff', lw: 5 });
      text('EKİP', RX + 20, y0 + 26, { font: '800 22px "Baloo 2"', fill: '#7b3fe4', align: 'left' });
      text('Yazılımcı: 1', RX + 20, y0 + 72, { font: '800 30px "Baloo 2"', fill: INK, align: 'left' });
      text('(Kerem izinde)', RX + 20, y0 + 110, { font: '800 24px "Baloo 2"', fill: '#7a6f8e', align: 'left' });
      text('Kapasite: 19 puan', RX + 20, y0 + 154, { font: '800 28px "Baloo 2"', fill: '#1f7a3a', align: 'left' });
    }
    if (u > 0) {
      push(); translate((1 - u) * 420, 0);
      shape(rr(RX, y0 - 10, RW, 520, 16), { fill: '#ffffff', lw: 5 });
      fillOnly(rr(RX + 6, y0 - 4, RW - 12, 50, 12), '#3a3550');
      text('Sohbet · Hikmet', RX + 24, y0 + 21, { font: '800 26px "Baloo 2"', fill: '#fff', align: 'left' });
      CHAT.forEach(([tm, l1, l2], i) => {
        const k = pk(t, T.adds[i] - .05, .3, 2); if (k <= 0) return;
        const yy = y0 + 66 + i * 112;
        push(); translate(RX + 20, yy); scale(k);
        shape(rr(0, 0, RW - 40, 100, 16), { fill: '#f3ecff', lw: 4 });
        text(tm, RW - 56, 18, { font: '400 24px VT323', fill: '#7a6f8e', align: 'right' });
        text('Küçük bir şey:', 14, 22, { font: '800 22px "Baloo 2"', fill: '#f08a24', align: 'left' });
        text(l1, 14, 52, { font: '800 24px "Baloo 2"', fill: INK, align: 'left' });
        if (l2) text(l2, 14, 80, { font: '800 24px "Baloo 2"', fill: INK, align: 'left' });
        pop();
      });
      pop();
    }
  } else {
    // capacity
    const load = rows.filter(r => r.leave < .5 && !r.cr).reduce((a, r) => a + (r.pts || 0), 0), over_ = load > 19, ok = t >= T.full;
    shape(rr(RX, y0 - 10, RW, 170, 16), { fill: '#ffffff', lw: 5 });
    text('KAPASİTE · 1 yazılımcı', RX + 20, y0 + 24, { font: '800 22px "Baloo 2"', fill: '#3a3550', align: 'left' });
    const bw = RW - 40, sh = over_ ? Math.sin(t * 50) * 3 : 0;
    shape(rr(RX + 20, y0 + 50, bw, 40, 12), { fill: '#ece7dc', lw: 4 });
    shape(rr(RX + 20 + sh, y0 + 50, Math.min(bw + 40, bw * load / 19), 40, 12), { fill: over_ ? '#e8463c' : ok ? '#2e9e4f' : '#2a62c9', lw: 4 });
    text(`${load} / 19 puan`, RX + 20, y0 + 124, { font: '400 36px "Paytone One"', fill: over_ ? '#e8463c' : ok ? '#1f7a3a' : INK, align: 'left' });
    // the Product Backlog bin
    shape(rr(RX, y0 + 176, RW, 334, 16), { fill: '#f3ecff', lw: 5, line: '#7b3fe4' });
    text('PRODUCT BACKLOG', RX + 20, y0 + 210, { font: '800 24px "Baloo 2"', fill: '#7b3fe4', align: 'left' });
    const landed = [['Kampanya satış alarmı', T.swap + .35, 'sıradaki sprint'], ['Ana sayfa geri sayım', T.toBacklog[0] + .35, 'tahmin bekliyor'], ['Kupon kodu alanı', T.toBacklog[1] + .35, 'tahmin bekliyor'], ['Satın alana SMS', T.toBacklog[2] + .35, 'tahmin bekliyor']];
    landed.forEach(([s, at, tag], i) => {
      const k = pk(t, at, .3, 2); if (k <= 0) return;
      const yy = y0 + 236 + i * 66;
      push(); translate(RX + 16, yy + (1 - k) * -30); g.globalAlpha = clamp(k * 2);
      shape(rr(0, 0, RW - 32, 56, 12), { fill: '#ffffff', lw: 3 });
      text(s, 14, 18, { font: '800 21px "Baloo 2"', fill: INK, align: 'left' });
      text(tag, 14, 41, { font: '800 18px "Baloo 2"', fill: i ? '#b8591a' : '#7a6f8e', align: 'left' });
      g.globalAlpha = 1; pop();
    });
    // the Change Request form
    const f = pk(t, T.cr, .3, 1.8);
    if (f > 0) {
      push(); translate(540, PY + 560); scale(f); rotate(-.015);
      shape(rr(-330, -200, 660, 400, 22), { fill: '#fff8e8', lw: 7 });
      fillOnly(rr(-324, -194, 648, 66, 16), '#3a3550');
      text('CHANGE REQUEST · CR-014', 0, -160, { font: '400 36px "Paytone One"', fill: '#ffc94a' });
      text("Talep: Satış raporu Excel'e aktarılsın", -300, -96, { font: '800 26px "Baloo 2"', fill: INK, align: 'left' });
      [['Etki', 'rapor servisi + test'], ['Süre', 'tahmin ediliyor'], ['Maliyet', 'teklif hazırlanıyor'], ['Onay', 'Hikmet · Product Owner']].forEach(([a, b], i) => {
        const yy = -36 + i * 56, k = pk(t, T.crFields[i], .25, 2);
        text(a, -300, yy, { font: '800 28px "Baloo 2"', fill: '#7b3fe4', align: 'left' });
        shape(rr(-150, yy - 20, 450, 40, 12), { fill: '#ffffff', lw: 3 });
        if (k > 0) { g.globalAlpha = clamp(k); text(b, -134, yy + 1, { font: '800 26px "Baloo 2"', fill: INK, align: 'left' }); g.globalAlpha = 1; }
      });
      pop();
    }
  }
  const P = people(t, { mira: { mood: t >= 40 ? 'happy' : 'neutral' } });
  thumbRow(t, P);
};

// everyone: "Product Backlog'a!"
SH.all = t => { chrome(t); const P = people(t, { hik: { smileEyes: 0, brow: 1, look: [.2, -.3] } }); gallery(t, TEAM5.map(k => P[k])); };

// —— the lesson ——
const BUL = [['Görünür kapsam', "her istek Product Backlog'a · küçük de tahmin edilir", '#2ec4b6'], ['Sprint içinde al-ver', 'hedef korunur · kapsam Product Owner ile', '#e8463c'], ['Sözleşmede yoksa: CR', 'etki · süre · maliyet · onay', PAL2.navy]];
const LESSON_TITLE = 'KAPSAM NASIL KORUNUR?';
const SRC = 'Kaynak: Scrum Guide 2020 · BABOK v3 · PMBOK (değişiklik kontrolü)';
const PIP = ['Küçük bir şey', 'de olsa:', 'önce backlog.'];
SH.lesson = t => {
  chrome(t, { title: 'Mira ekranını paylaşıyor', share: true });
  const k = back(clamp((t - T.lesson - .05) / .3), 1.6);
  reset(); push(); translate(540, TOP + 410); scale(k);
  shape(rr(-516, -410, 1032, 820, 22), { fill: '#fff8e8', lw: 7 });
  fillOnly(rr(-516, -410, 1032, 130, 22), '#3a3550');
  text(LESSON_TITLE, 0, -342, { font: '400 58px "Paytone One"', fill: '#ffc94a' });
  BUL.forEach(([s, sub, col], i) => {
    const yy = -215 + i * 195, a = ss(seg(t, T.bullets[i], T.bullets[i] + .25)); if (a <= 0) return;
    g.globalAlpha = a;
    push(); translate(-440, yy + 18); scale(back(clamp((t - T.bullets[i]) / .25), 2));
    shape(ell(0, 0, 40, 40, 22), { fill: col, lw: 6 });
    text(String(i + 1), 0, 3, { font: '400 46px "Paytone One"', fill: '#fff' });
    pop();
    text(s, -376, yy, { font: '800 46px "Baloo 2"', fill: INK, align: 'left' });
    text(sub, -376, yy + 52, { font: '800 30px "Baloo 2"', fill: '#5a4f6e', align: 'left' });
    g.globalAlpha = 1;
  });
  text(SRC, -470, 360, { font: '800 26px "Baloo 2"', fill: '#7a6f8e', align: 'left' });
  pop();
  const P = people(t, { mira: { mood: 'happy', look: [.3, -.1] } });
  reset(); callTile(600, TOP + 832, 456, 236, { ...P.MIRA, zoom: .85 }, t);
  reset();
  PIP.forEach((s, i) => text(s, 300, TOP + 880 + i * 60, { font: '400 54px VT323', fill: i === 2 ? '#ffc94a' : '#c9b8ff' }));
};
// —— outro ——
const HANDLE = '@kapsamdisi.yazilim', XREF = 'Tanımı: Terim #001 · Scope Creep';
SH.outro = t => {
  chrome(t);
  const P = people(t, { mira: { mood: 'happy', look: [.2, -.1] } });
  reset(); callTile(24, TOP, 1032, 760, { ...P.MIRA, zoom: .78 }, t);
  const k = back(seg(t, T.outro + .05, T.outro + .35), 1.8);
  reset(); push(); translate(540, 1150); scale(k); rotate(-.02);
  shape(rr(-470, -110, 940, 220, 26), { fill: '#7b3fe4', lw: 8 });
  text('KAPSAM DIŞI', 0, -52, { font: '400 52px "Paytone One"', fill: '#ffc94a' });
  text(HANDLE, 0, 18, { font: '400 64px "Paytone One"', fill: '#ffffff' });
  text('Takipte kal!', 0, 76, { font: '800 34px "Baloo 2"', fill: '#fff3a8' });
  pop();
  const x = pk(t, T.outro + .5, .3);
  if (x > 0) { reset(); push(); translate(540, 1306); scale(x); chip(-250, 0, XREF, '#fff3a8', INK, 30); pop(); }
};

// ———————————————— camera: offscreen buffers, eased keyframes, dissolves ————————————————
const mk = () => { const c = document.createElement('canvas'); c.width = W; c.height = H; return c; };
const BUF = [mk(), mk()];
const XF = .32;
function keyed(keys, t) {   // [[t, z, cx, cy], …] eased between keys
  if (t <= keys[0][0]) return keys[0];
  for (let i = 1; i < keys.length; i++) if (t < keys[i][0]) { const a = keys[i - 1], b = keys[i], u = ss((t - a[0]) / (b[0] - a[0])); return [t, lerp(a[1], b[1], u), lerp(a[2], b[2], u), lerp(a[3], b[3], u)]; }
  return keys[keys.length - 1];
}
function cam(name, t, a, b) {   // { z, c: content point, s: where it sits on screen }
  const u = ss(seg(t, a, b));
  if (CAMS[name]) { const [, z, cx, cy] = keyed(CAMS[name], t); return { z, c: [cx, cy], s: [540, 700] }; }
  switch (name) {
    case 'lesson': return { z: 1 + .025 * u, c: [540, 600], s: [540, 600] };
    case 'outro': return { z: 1 + .04 * u, c: [540, 700], s: [540, 700] };
    case 'open': return { z: 1.05 - .05 * ss(seg(t, a, a + 2.5)), c: [540, 780], s: [540, 780] };
    default: return { z: 1 + .045 * u, c: [540, 640], s: [540, 640] };
  }
}
function shotInto(i, t, buf) {
  const [a, b, name] = SHOTS[i];
  frame(t); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; reset(); screenRect('#000');
  SH[name](t, q(t));
  const c = cam(name, t, a, b), bc = buf.getContext('2d');
  const tx = clamp(c.s[0] - c.c[0] * c.z, W - W * c.z, 0), ty = clamp(c.s[1] - c.c[1] * c.z, H - H * c.z, 0);   // never show past the frame
  bc.setTransform(1, 0, 0, 1, 0, 0); bc.globalAlpha = 1; bc.fillStyle = '#000'; bc.fillRect(0, 0, W, H);
  bc.setTransform(c.z, 0, 0, c.z, tx, ty);
  bc.drawImage(CANVAS, 0, 0);
  bc.setTransform(1, 0, 0, 1, 0, 0);
}
function compose(t) {
  const i = shotIndex(t), [a] = SHOTS[i];
  shotInto(i, t, BUF[0]);
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1;
  if (i > 0 && t < a + XF) {
    shotInto(i - 1, t, BUF[1]);
    const k = ss((t - a) / XF);
    g.drawImage(BUF[1], 0, 0); g.globalAlpha = k; g.drawImage(BUF[0], 0, 0); g.globalAlpha = 1;
  } else g.drawImage(BUF[0], 0, 0);
  frame(t);
}

// ———————————————— screen layer ————————————————
function eventCard(t) {
  const E = EVENT; if (COVER || t < E.t0 || t >= E.t1) return;
  const k = back(seg(t, E.t0, E.t0 + .25), 1.8), out = ss(seg(t, E.t1 - .25, E.t1));
  reset(); push(); translate(540, E.y + 85 - out * 40); scale(k * (1 - out * .1)); g.globalAlpha = 1 - out;
  shape(rr(-500, -85, 1000, 170, 18), { fill: '#fff3a8', lw: 7 });
  text('▶ ' + E.sprint, -470, -58, { font: '400 36px VT323', fill: '#c0392b', align: 'left' });
  text(E.title, 0, -8, { font: '400 56px "Paytone One"', fill: INK });
  text(E.desc, 0, 46, { font: '800 32px "Baloo 2"', fill: '#3a3550' });
  g.globalAlpha = 1; pop();
}
const WHO = { 'MİRA': ['MİRA', MP.card], 'HİKMET': ['HİKMET', PAL2.navy], KEREM: ['KEREM', '#2f6b55'], ORKUN: ['ORKUN', '#6b4fa8'], 'ORKUN + AYŞE': ['ORKUN + AYŞE', '#6b4fa8'], 'AYŞE': ['AYŞE', PAL2.zlan] };
const SUBS = [];
for (const [id, t0] of Object.entries(VO)) {
  const L = LINE[id], d = vdur(id), parts = L.subs || [[0, L.sub || L.text]];
  if (L.burn === false) continue;   // a second voice on the same words: one subtitle carries both names
  parts.forEach(([o, s], i) => {
    const a = t0 + o, end = i + 1 < parts.length ? t0 + parts[i + 1][0] - .02 : t0 + Math.max(d + .3, .8 + s.length / 18);
    SUBS.push({ id: id + (parts.length > 1 ? '_' + i : ''), t0: a, t1: end, who: WHO[L.subRole || L.who][0], role: L.subRole || L.who, text: s, burn: L.burn !== false });
  });
}
const SUB_FONT = '800 62px "Baloo 2"', SUB_Y = 1510;
function wrapSub(str) {
  g.setTransform(1, 0, 0, 1, 0, 0); g.font = SUB_FONT;
  if (g.measureText(str).width < 900) return [str];
  const words = str.split(' '), lines = [''];
  for (const w of words) { const c = lines[lines.length - 1]; if (g.measureText(c + ' ' + w).width > 930 && c) lines.push(w); else lines[lines.length - 1] = c ? c + ' ' + w : w; }
  return lines;
}
function subs(t) {
  const act = SUBS.filter(s => s.burn && t >= s.t0 && t < s.t1).sort((a, b) => a.t0 - b.t0).slice(-1);
  for (const s of act) {
    const lines = wrapSub(s.text), pop_ = back(seg(t, s.t0, s.t0 + .12), 2), [nm, col] = WHO[s.role];
    const y0 = SUB_Y - (lines.length - 1) * 78;
    reset();
    g.font = '800 30px "Baloo 2"'; const nw = g.measureText(nm).width + 36;
    push(); translate(540, y0 - 78); scale(pop_); translate(-nw / 2, 0);
    shape(rr(0, -24, nw, 48, 16), { fill: col, lw: 5 });
    text(nm, nw / 2, 2, { font: '800 30px "Baloo 2"', fill: '#fff' });
    pop();
    g.wordSpacing = '14px';
    lines.forEach((l, k) => text(l, 540, y0 + k * 78, { font: SUB_FONT, fill: '#fff', outlineW: 12 }));
    g.wordSpacing = '0px';
  }
}
const BRAND = 'Kapsam Dışı · @kapsamdisi.yazilim';
function brand() {
  reset(); g.font = '800 32px "Baloo 2"'; const w = g.measureText(BRAND).width + 48;
  shape(rr(540 - w / 2, 72, w, 54, 27), { fill: 'rgba(26,22,38,.85)', lw: 4, line: '#7b3fe4' });
  text(BRAND, 540, 100, { font: '800 32px "Baloo 2"', fill: '#efe6ff' });
}
const QS = new URLSearchParams(location.search), NOSUB = QS.has('nosub'), COVER = QS.has('cover');
const COVER_LINES = ['Küçük bir şey', 'daha?!'], COVER_SUB = 'Kapsam nasıl korunur? Doğrusu sonda';
function cover() {
  reset();
  fillOnly(rect(0, 1150, W, 420), 'rgba(20,14,28,.88)', { boil: 0 });
  COVER_LINES.forEach((l, i) => text(l, 540, 1250 + i * 112, { font: '400 84px "Paytone One"', fill: '#ffc94a', outlineW: 16 }));
  text(COVER_SUB, 540, 1490, { font: '800 44px "Baloo 2"', fill: '#ffffff', outlineW: 10 });
}

function render(t) {
  compose(t);
  eventCard(t);
  brand();
  if (!NOSUB) subs(t);
  if (COVER) cover();
}

function TEXTS(t) {
  const out = [], name = shotAt(t)[2];
  out.push({ id: 'brand', text: BRAND, x0: 220, y0: 72, x1: 860, y1: 126, pass: true });
  out.push({ id: 'ui', text: 'arayüz: başlık, saat, kare adları', x0: 24, y0: 150, x1: 1056, y1: 1290, pass: true });
  if (t >= EVENT.t0 + .15 && t < EVENT.t1 - .1) {
    out.push({ id: 'evTitle', text: EVENT.title, x0: 60, y0: EVENT.y + 30, x1: 1020, y1: EVENT.y + 110 });
    out.push({ id: 'evDesc', text: EVENT.desc, x0: 120, y0: EVENT.y + 110, x1: 960, y1: EVENT.y + 150 });
    out.push({ id: 'evSprint', text: EVENT.sprint, x0: 60, y0: EVENT.y + 5, x1: 600, y1: EVENT.y + 45, pass: true });
  }
  if (name === 'spkH') out.push({ id: 'balloon', text: 'küçük bir şey', x0: 640, y0: 300, x1: 1050, y1: 640, pass: true });   // said aloud
  if (name === 'spkO' && t > 20 && t >= VO.o2 + 1.8) out.push({ id: 'twelve', text: '12 madde 1 yazılımcı', x0: 40, y0: 330, x1: 420, y1: 480, pass: true });
  if (name === 'spkA') out.push({ id: 'plan', text: 'TEST PLANI kriter yok', x0: 640, y0: 330, x1: 1050, y1: 640, pass: true });
  if (name === 'board') {
    out.push({ id: 'counters', text: 'ONAYLI KAPSAM 7 madde 19 puan · ŞU AN', x0: 40, y0: 430, x1: 1040, y1: 530, pass: true });   // Mira and Orkun say the numbers
    out.push({ id: 'list', text: 'sprint backlog maddeleri', x0: 40, y0: 560, x1: 660, y1: 1080, pass: true });
    if (t < 40 && t >= T.chat) out.push({ id: 'chat', text: 'Sohbet · Hikmet: küçük bir şey…', x0: 680, y0: 560, x1: 1040, y1: 1080, pass: true });   // Hikmet reads them aloud
    if (t >= T.cr + .2) out.push({ id: 'cr', text: "CHANGE REQUEST CR-014 Talep: Satış raporu Excel'e aktarılsın Etki Süre Maliyet Onay", x0: 210, y0: 630, x1: 870, y1: 1030, pass: true });   // Mira narrates the form
  }
  if (name === 'lesson') {
    if (t >= T.lesson + .3) out.push({ id: 'les0', text: LESSON_TITLE, x0: 30, y0: 270, x1: 1050, y1: 400 });
    T.bullets.forEach((a, i) => { if (t >= a + .15) out.push({ id: 'les' + (i + 1), text: BUL[i][0], x0: 40, y0: 460 + i * 150, x1: 1040, y1: 560 + i * 150 }); });
    if (t >= T.lesson + .3) out.push({ id: 'src', text: SRC, x0: 60, y0: 1020, x1: 960, y1: 1055 });
    if (t >= T.lesson + .3) out.push({ id: 'pip', text: PIP.join(' '), x0: 60, y0: 1120, x1: 560, y1: 1290 });
  }
  if (name === 'outro' && t >= T.outro + .3) {
    out.push({ id: 'oBrand', text: 'KAPSAM DIŞI', x0: 300, y0: 1070, x1: 780, y1: 1130, pass: true });
    out.push({ id: 'handle', text: HANDLE, x0: 120, y0: 1130, x1: 960, y1: 1205, pass: true });
    out.push({ id: 'follow', text: 'Takipte kal!', x0: 400, y0: 1205, x1: 680, y1: 1250 });
    if (t >= T.outro + .7) out.push({ id: 'xref', text: XREF, x0: 270, y0: 1280, x1: 810, y1: 1330 });
  }
  return out;
}

function events() {
  const ev = [], add = (type, t, o = {}) => ev.push({ type, t: +t.toFixed(3), ...o });
  for (const [id, t0] of Object.entries(VO)) add('vo', t0, { id });
  for (const c of CUES) add('cue', c.t0, c);
  for (const [a, b] of SILENCE) add('silence', a, { d: b - a });
  add('amb', 0, { w: 'office', d: T.lesson + .1 });
  add('popIn', .2, { v: .4 });
  for (const s of SHOTS.slice(1)) add('whoosh', s[0], { v: .2 });
  // the balloon
  add('popIn', T.balloon, { v: .5 }); add('boing', T.balloon + .05, { v: .3 });
  add('pop', T.add0, { v: .4 }); add('laugh', T.laugh0, { d: .7, v: .9, n: 22 });
  // the chat history
  add('whoosh', T.chat, { v: .35 });
  T.adds.forEach(a => { add('pop', a, { v: .5 }); add('blip', a + .1, { v: .3 }); });
  add('ooh', T.ooh, { d: .5, v: .6, n: 20 });
  add('laugh', T.laugh1, { d: .9, v: 1.0, n: 26 });
  // the giant balloon pops
  add('creak', VO.h2 + .3, { d: 1.2, v: .6 });
  add('slam', T.pop, { v: .7 }); add('pop', T.pop, { v: 1.0 });
  add('laugh', T.laugh2, { d: 1.3, v: 1.3, n: 30 });
  // filter, swap, backlog, CR
  add('blip', T.filter, { v: .35 }); add('ding', T.filter + .15, { v: .3 });
  add('pop', T.pts, { v: .4 }); add('panicSting', T.over, { v: .3 });
  add('whoosh', T.swap, { v: .35 }); add('ding', T.full, { v: .5 });
  T.toBacklog.forEach(a => add('whoosh', a, { v: .3 }));
  add('popIn', T.noContract, { v: .45 });
  add('popIn', T.cr, { v: .55 }); add('docThud', T.cr + .05, { v: .4 });
  T.crFields.forEach(a => add('tick', a, { v: .35 }));
  // "küçük bir şey daha…"
  add('popIn', T.balloon2, { v: .5 });
  add('recordScratch', T.scratch, { v: .6 });
  add('laugh', T.laugh3, { d: 1.2, v: 1.4, n: 32 }); add('applause', T.laugh3 + .2, { d: .9, v: 1.0 });
  add('whooshBig', T.lesson, { v: .55 }); add('popIn', T.lesson + .1);
  T.bullets.forEach(a => add('popIn', a, { v: .55 }));
  add('whoosh', T.outro, { v: .35 }); add('slam', T.outro + .1, { v: .45 }); add('popIn', T.outro + .5, { v: .4 });
  add('applause', VO.m7 + 1.5, { d: DUR - VO.m7 - 1.5, v: 1.1 });
  return ev.sort((a, b) => a.t - b.t);
}

window.render = render; window.DUR = DUR; window.EV = events(); window.SUBS = SUBS; window.TEXTS = TEXTS;
for (const f of [SUB_FONT, '400 60px "Paytone One"', '400 40px VT323']) await document.fonts.load(f);
for (const f of ['800 30px "Baloo 2"', '400 60px "Paytone One"', '400 40px VT323']) await document.fonts.load(f, 'ğüşıöçİĞÜŞÖÇ→’✓★↑…·⏱');
render(parseFloat(new URLSearchParams(location.search).get('t') ?? '5.5'));
window.READY = true;
