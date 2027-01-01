// Kapsam Dışı · 10: %10'u %15 Yap — Sci-Fi Sitcom Toon, vertical 1080×1920
// An urgent call on day 8 of Sprint 23 (online; only the Scrum team, series rule 17; Kerem still on leave).
// Orders from above: the basket discount goes from 10 % to 15 % at midnight. The rate is hardcoded; code, test, deploy — next week.
// Orkun remembers the feature flag (08); Mira tells a flag from a business-rule parameter. Hikmet's "just give me a box" ends in a
// typo (150) and a possible future. The requirement gets who · range · approval · log; Ayşe tests 0, 50, 51. Start at 10 %, the
// parameter goes to the Product Backlog; not everything should be a parameter. Companion to "Terim #002 · Hardcode" (BABOK v3 10.9).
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
const mmss = m => '16:' + String(Math.floor(m)).padStart(2, '0');   // the wall clock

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
function cursor(x, y, press = 0) {
  push(); translate(x, y); scale(1 - press * .15);
  shape([[0, 0], [0, 44], [11, 33], [20, 52], [28, 48], [19, 30], [34, 30]], { fill: '#ffffff', lw: 4 });
  pop();
}
function windowFrame(url) {
  reset();
  shape(rr(PX, PY, PW, PH, 18), { fill: '#f4f1ea', lw: 6 });
  fillOnly(rr(PX + 6, PY + 6, PW - 12, 64, 14), '#ddd6c8', { boil: .1 });
  for (const [i, c] of [[0, '#e8463c'], [1, '#ffc94a'], [2, '#4fd06a']]) dot(PX + 40 + i * 30, PY + 38, 10, c);
  shape(rr(PX + 150, PY + 16, 560, 44, 22), { fill: '#ffffff', lw: 3 });
  text(url, PX + 176, PY + 39, { font: '800 26px "Baloo 2"', fill: '#7a6f8e', align: 'left' });
}
const pk = (t, t0, d = .25, o = 1.8) => back(seg(t, t0, t0 + d), o);   // pop-in 0 → 1 (overshoot)
function toggle(x, y, on, u) {   // u: knob position 0 (off) → 1 (on)
  shape(rr(x - 120, y - 50, 240, 100, 50), { fill: on ? '#2e9e4f' : '#b8b0a0', lw: 6 });
  shape(ell(lerp(x - 70, x + 70, u), y, 40, 40, 22), { fill: '#ffffff', lw: 5 });
  text(on ? 'AÇIK' : 'KAPALI', lerp(x + 40, x - 40, u), y + 2, { font: '800 30px "Baloo 2"', fill: '#fff' });
}
function calendar(x, y, s, label, sub, col = '#e8463c') {   // a tear-off calendar page
  push(); translate(x, y); scale(s);
  shape(rr(-150, -170, 300, 340, 20), { fill: '#ffffff', lw: 7 });
  fillOnly(rr(-144, -164, 288, 86, 14), col);
  for (const rx of [-80, 80]) shape(rr(rx - 10, -192, 20, 48, 8), { fill: '#3a3550', lw: 4 });
  text(label, 0, -118, { font: '400 44px "Paytone One"', fill: '#fff' });
  text(sub, 0, 30, { font: '400 120px "Paytone One"', fill: INK });
  text('en erken', 0, 124, { font: '800 30px "Baloo 2"', fill: '#7a6f8e' });
  pop();
}
function settingBox(x, y, val, t, { err = 0, limit = false, caret = true } = {}) {   // the one field a business rule needs
  shape(rr(x, y, 560, 200, 20), { fill: '#ffffff', lw: 6 });
  text('Sepet indirim oranı', x + 30, y + 44, { font: '800 32px "Baloo 2"', fill: '#3a3550', align: 'left' });
  const red = err > 0;
  shape(rr(x + 30, y + 80, 250, 86, 14), { fill: red ? '#ffe1dc' : '#f6f3ec', lw: 5, line: red ? '#e8463c' : INK });
  text(val, x + 60, y + 124, { font: '400 72px VT323', fill: red ? '#c0392b' : INK, align: 'left' });
  if (caret && Math.floor(t * 2.5) % 2 === 0) { g.setTransform(1, 0, 0, 1, 0, 0); g.font = '400 72px VT323'; const w = g.measureText(val).width; fillOnly(rect(x + 64 + w, y + 96, 6, 54), INK); }
  text('%', x + 300, y + 124, { font: '400 60px "Paytone One"', fill: INK, align: 'left' });
  if (limit) text('aralık: %0–50', x + 360, y + 124, { font: '800 28px "Baloo 2"', fill: '#2e9e4f', align: 'left' });
  if (err > 0) { push(); translate(x + 280, y + 250); scale(err); rotate(-.02); chip(-190, 0, '⚠ En fazla %50', '#e8463c', '#fff', 40); pop(); }
}

// ———————————————— shots ————————————————
const SH = {};
SH.open = t => { chrome(t); const P = people(t); gallery(t, TEAM5.map(k => P[k])); };

// Hikmet: orders from above · the tiny 0.10 · "one zero too many" · "so, tomorrow?"
SH.spkH = t => {
  const phase = t < VO.o1 ? 1 : t < VO.o2 ? 2 : t < VO.m2 ? 3 : 4;
  const over = (x, y, w, h) => {
    if (phase === 1) {
      const k = pk(t, T.order, .3); if (k <= 0) return;
      push(); translate(x + w * .79, y + h * .26); scale(k * .9); rotate(.04);
      shape(rr(-200, -120, 400, 240, 20), { fill: '#ffffff', lw: 6 });
      fillOnly(rr(-194, -114, 388, 56, 14), '#e8463c');
      text('✉ YUKARIDAN', 0, -85, { font: '400 32px "Paytone One"', fill: '#fff' });
      text('İndirim %15 olsun!', 0, -12, { font: '800 38px "Baloo 2"', fill: INK });
      text('yarın 00:00', 0, 50, { font: '400 52px VT323', fill: '#e8463c' });
      pop();
    } else if (phase === 2) {
      const k = pk(t, T.tiny, .3, 2.2); if (k <= 0) return;
      calendar(x + w * .84, y + h * .38, k * .78, 'PAZARTESİ', '4', '#e8463c');
      push(); translate(x + w * .17, y + h * .3); scale(k * 1.4); rotate(-.08);
      shape(rr(-64, -28, 128, 56, 12), { fill: '#1d1a2b', lw: 4 });
      text('0.10', 0, 2, { font: '400 40px VT323', fill: '#7cff8a' });
      text('tek sayı', 0, 58, { font: '800 30px "Baloo 2"', fill: '#fff', outlineW: 6 });
      pop();
    } else if (phase === 3) {
      for (let i = 0; i < 2; i++) { const u = ((t - VO.h4) * .9 + i * .5) % 1; sweat(x + w * (.38 + i * .2), y + h * (.2 + u * .12), 1.6); }
    } else {
      const k = pk(t, VO.h5 + .2, .3, 2.4); if (k <= 0) return;
      push(); translate(x + w * .76, y + h * .3); scale(k); rotate(.12 + Math.sin(t * 6) * .05);
      text('?', 0, 0, { font: '400 200px "Paytone One"', fill: '#7b3fe4', outlineW: 16 });
      pop();
    }
  };
  const o = phase === 1 ? {} : phase === 2 ? { hik: { smileEyes: 0, brow: 1, look: [.3, -.2], headTilt: .1 } } : phase === 3 ? { hik: { smileEyes: 0, brow: .9, look: [.1, -.3] } } : { hik: { smileEyes: .2, brow: .6, look: [.3, -.2] } };
  spk(t, 'HIK', o, { tile: { over } });
};

// Orkun shares his screen: the rate is in the code
SH.code = t => {
  chrome(t, { title: 'Orkun ekranını paylaşıyor', share: true });
  windowFrame('kod · sepet.js');
  const ck = pk(t, T.code, .3, 1.4);
  push(); translate(540, PY + 250); scale(Math.max(.01, ck));
  shape(rr(-496, -130, 992, 260, 18), { fill: '#1d1a2b', lw: 6 });
  [['if', ' (kampanya) {', '#e6d4ff'], ['', '   indirim = 0.10;', '#7cff8a'], ['}', '', '#e6d4ff']].forEach(([kw, rest, col], i) => {
    const y = -70 + i * 66;
    if (i === 1) fillOnly(rr(-480, y - 28, 960, 56, 10), 'rgba(232,70,60,.25)');
    g.setTransform(1, 0, 0, 1, 0, 0); g.font = '400 60px VT323'; const kwW = g.measureText(kw).width;
    text(kw, -450, y, { font: '400 60px VT323', fill: '#ff8ad8', align: 'left' });
    text(rest, -450 + kwW, y, { font: '400 60px VT323', fill: col, align: 'left' });
  });
  pop();
  stamp(PX + 760, PY + 190, ['HARDCODE'], T.hard, t, '#e8463c', 56, .1);
  // the pipeline: code → test → deploy
  const names = ['Kod', 'Test', 'Deploy'];
  names.forEach((s, i) => {
    const k = pk(t, T.steps[i], .25, 2.2); if (k <= 0) return;
    const x = LX + 20 + i * 250, y = PY + 470;
    push(); translate(x + 100, y); scale(k);
    shape(rr(-100, -46, 200, 92, 18), { fill: ['#2a62c9', '#f08a24', '#7b3fe4'][i], lw: 5 });
    text(s, 0, 2, { font: '400 40px "Paytone One"', fill: '#fff' });
    pop();
    if (i < 2 && t >= T.steps[i + 1]) shape([[x + 206, y - 16], [x + 236, y], [x + 206, y + 16]], { fill: INK, lw: 3 });
  });
  // the calendar flips
  const c = pk(t, T.week, .35, 2);
  if (c > 0) calendar(PX + 880, PY + 560, c * .8, 'PAZARTESİ', '4');
  const P = people(t);
  thumbRow(t, P);
};

// Orkun: the light bulb
SH.spkO = t => {
  const over = (x, y, w, h) => {
    const k = pk(t, T.bulb, .3, 2.4);
    if (k > 0) {
      push(); translate(x + w * .22, y + h * .2); scale(k); rotate(Math.sin(t * 5) * .06);
      for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; stroke([[Math.cos(a) * 92, Math.sin(a) * 92 - 10], [Math.cos(a) * 124, Math.sin(a) * 124 - 10]], 7, { line: '#ffc94a' }); }
      shape(spline([[0, -80], [56, -56], [62, 0], [30, 40], [-30, 40], [-62, 0], [-56, -56]]), { fill: '#fff3a8', lw: 6 });
      shape(rr(-30, 40, 60, 40, 8), { fill: '#b8b0a0', lw: 5 });
      pop();
    }
    const r = pk(t, T.ref08, .3);
    if (r > 0) { push(); translate(x + w * .22, y + h * .56); scale(r * .9); rotate(-.04); chip(-150, 0, '08 · feature flag', '#7b3fe4', '#fff', 36); pop(); }
  };
  spk(t, 'ORK', { ork: { lid: .1, brow: .7, look: [.2, -.3], mouth: { o: talk('ORKUN', t).o * .9 + .1, w: 1, sm: .8 } } }, { tile: { over } });
};

// feature flag vs business-rule parameter
SH.compare = t => {
  chrome(t, { title: 'Mira ekranını paylaşıyor', share: true });
  windowFrame('fark · flag ve parametre');
  const a = pk(t, T.ffCard, .3, 1.8), b = pk(t, T.ruleCard, .3, 1.8);
  if (a > 0) {
    push(); translate(LX + 236, PY + 400); scale(a); rotate(-.01);
    shape(rr(-226, -250, 452, 500, 22), { fill: '#ffffff', lw: 6 });
    fillOnly(rr(-220, -244, 440, 70, 16), '#7b3fe4');
    text('FEATURE FLAG', 0, -207, { font: '400 38px "Paytone One"', fill: '#fff' });
    text('bir özelliği', 0, -120, { font: '800 32px "Baloo 2"', fill: INK });
    text('açar / kapatır', 0, -76, { font: '800 32px "Baloo 2"', fill: INK });
    const u = (Math.floor(t * .8) % 2);
    toggle(0, 30, u === 1, u);
    text('kampanya_aktif', 0, 140, { font: '400 44px VT323', fill: '#7a6f8e' });
    text('(08)', 0, 196, { font: '800 28px "Baloo 2"', fill: '#7a6f8e' });
    pop();
  }
  if (b > 0) {
    push(); translate(LX + 762, PY + 400); scale(b); rotate(.01);
    shape(rr(-226, -250, 452, 500, 22), { fill: '#ffffff', lw: 6, line: '#2e9e4f' });
    fillOnly(rr(-220, -244, 440, 70, 16), '#2e9e4f');
    text('İŞ KURALI', 0, -207, { font: '400 38px "Paytone One"', fill: '#fff' });
    text('bir değeri', 0, -120, { font: '800 32px "Baloo 2"', fill: INK });
    text('tutar', 0, -76, { font: '800 32px "Baloo 2"', fill: INK });
    shape(rr(-170, -10, 340, 90, 14), { fill: '#f6f3ec', lw: 5 });
    text('10 %', 0, 36, { font: '400 64px "Paytone One"', fill: INK });
    text('indirim oranı', 0, 140, { font: '400 44px VT323', fill: '#7a6f8e' });
    text('parametre', 0, 196, { font: '800 28px "Baloo 2"', fill: '#1f7a3a' });
    pop();
  }
  const P = people(t, { mira: { mood: 'happy' } });
  thumbRow(t, P);
};

// the settings box: "I'll type 15!" · later "what if 150?"
SH.panel = t => {
  const second = t > 60;
  chrome(t, { title: 'Mira ekranını paylaşıyor', share: true });
  windowFrame(second ? 'ayar · sepet indirimi (parametre)' : 'ayar · taslak');
  const keys = second ? T.keys2 : T.keys, n = keys.filter(k => t >= k).length;
  const val = n === 0 ? (second ? '10' : '') : ['1', '15', '150'][n - 1];
  const err = second ? pk(t, T.err, .3, 2) : 0;
  const bx = pk(t, second ? 0 : T.box, .3, 1.8);
  push(); translate(540, PY + 300); scale(Math.max(.01, bx));
  settingBox(-280, -100, val, t, { err, limit: second });
  pop();
  if (!second && n === 3) { const k = pk(t, keys[2], .2, 2.6); push(); translate(PX + 820, PY + 160); scale(k); rotate(.12); text('!', 0, 0, { font: '400 150px "Paytone One"', fill: '#e8463c', outlineW: 14 }); pop(); }
  // typing cursor travels in
  if (t < keys[2] + .6) { const u = ss(seg(t, keys[0] - 1, keys[0] - .2)); cursor(lerp(900, 470, u), lerp(1040, PY + 330, u), t > keys[0] - .2 ? .5 + .5 * Math.sin(t * 30) : 0); }
  // the audit log
  if (second) {
    const l = pk(t, T.log, .3, 1.8);
    if (l > 0) {
      push(); translate(540, PY + 640); scale(l);
      shape(rr(-480, -86, 960, 172, 18), { fill: '#1d1a2b', lw: 6 });
      text('DEĞİŞİKLİK KAYDI', -450, -46, { font: '800 26px "Baloo 2"', fill: '#c9b8ff', align: 'left' });
      text('16:46  Hikmet   10 → 150', -450, 14, { font: '400 52px VT323', fill: '#e6d4ff', align: 'left' });
      push(); translate(300, 14); rotate(-.06); chip(-110, 0, 'REDDEDİLDİ', '#e8463c', '#fff', 30); pop();
      pop();
    }
  }
  const P = people(t, { hik: second ? { smileEyes: .7, look: [.3, -.2] } : { smileEyes: .6 } });
  thumbRow(t, P);
};

// a possible future: Thursday 00:01, 150 % off
const FUT_CARD = ['OLASI GELECEK', 'PERŞEMBE 00:01'];
SH.future = t => {
  reset(); screenRect('#141834');
  shape(rr(70, 430, 300, 330, 14), { fill: '#24305c', lw: 7 });
  dot(170, 520, 38, '#fff3a8'); dot(186, 508, 34, '#24305c');
  for (let i = 0; i < 6; i++) dot(110 + hash(i * 2.3) * 230, 450 + hash(i * 5.1) * 280, 3, '#ffffff');
  stroke([[220, 430], [220, 760]], 6, { line: '#141834' }); stroke([[70, 595], [370, 595]], 6, { line: '#141834' });
  shape(rr(-40, 1120, 620, 200, 30), { fill: '#3a4a7a', lw: 7, shade: () => fillOnly(rect(-40, 1120, 620, 50), '#e8e4f8', { boil: .2 }) });
  shape(rr(560, 1010, 520, 30, 10), { fill: '#6b4a2e', lw: 6 });
  // the laptop: the cart with 150 % off
  const al = Math.floor(t * 3) % 2;
  shape(rr(600, 640, 440, 360, 18), { fill: '#2b2638', lw: 7 });
  shape(rr(618, 658, 404, 324, 10), { fill: al ? '#5a1414' : '#3a0e0e', lw: 4 });
  text('⚠ ALARM', 820, 702, { font: '400 48px "Paytone One"', fill: '#ff6b5e' });
  text('Sepet: 500 TL', 820, 766, { font: '800 36px "Baloo 2"', fill: '#ffffff' });
  text('İndirim: %150', 820, 818, { font: '800 36px "Baloo 2"', fill: '#ffc94a' });
  stroke([[650, 850], [990, 850]], 4, { line: 'rgba(255,255,255,.5)' });
  text('Ödenecek:', 820, 888, { font: '800 32px "Baloo 2"', fill: '#ffffff' });
  text('−250 TL', 820, 946, { font: '400 64px "Paytone One"', fill: '#7cff8a' });
  shape([[640, 1000], [1000, 1000], [1040, 1020], [600, 1020]], { fill: '#3a3550', lw: 6 });
  // Orkun in pyjamas, phone at his face
  const v = talk('ORKUN', t), buzz = t < VO.o3;
  push(); scale(1.18);
  dev2({ x: 300 / 1.18, y: 1290 / 1.18, s: 1, face: 1, t, pj: true, phone: true, buzz, lid: .1, look: [.4, -.1], blink: false, brow: 1, headTilt: .14,
    mouth: { o: v.talking ? .2 + v.o * .8 : .2, w: v.w, sm: -.6 }, armR: { h: [74, -116], bend: 40 } });
  pop();
  if (buzz) for (let i = 0; i < 3; i++) stroke(arc(300 + 150 * 1.18, 1290 - 470 * 1.18, 50 + i * 18, 50 + i * 18, -.9, .3, 8), 5, { line: 'rgba(255,255,255,.7)' });
  // customers' cheers: money flying out
  for (let i = 0; i < 5; i++) { const u = ((t - T.portal) * .6 + i * .2) % 1; g.globalAlpha = 1 - u; text('TL', 700 + hash(i * 3.3) * 300, 620 - u * 200, { font: '400 46px "Paytone One"', fill: '#7cff8a', outlineW: 6 }); g.globalAlpha = 1; }
  for (let i = 0; i < 3; i++) { g.setTransform(1, 0, 0, 1, 0, 0); g.strokeStyle = `rgba(138,61,255,${.5 - i * .14})`; g.lineWidth = 26 - i * 6; g.strokeRect(12 + i * 18, 12 + i * 18, W - 24 - i * 36, 1360 - i * 36); }
  const k = pk(t, T.portal + .15, .3);
  if (k > 0) {
    reset(); push(); translate(540, 316); scale(k); rotate(-.02);
    shape(rr(-360, -78, 720, 156, 22), { fill: '#7b3fe4', lw: 7 });
    text(FUT_CARD[0], 0, -30, { font: '400 44px "Paytone One"', fill: '#ffc94a' });
    text(FUT_CARD[1], 0, 34, { font: '400 52px VT323', fill: '#ffffff' });
    pop();
  }
  const po = 1 - ss(seg(t, T.portal, T.portal + .7));
  if (po > 0) { reset(); portal(540, 820, 900, t, { open: po * 1.6 + .01, sx: .9 }); }
};

// the requirement card
const REQ = [['Yetki', 'Product Owner değiştirir'], ['Aralık', '%0 – %50'], ['Onay', 'ikinci kişi onaylar'], ['Kayıt', 'kim · ne zaman · eski → yeni']];
SH.req = t => {
  chrome(t, { title: 'Mira ekranını paylaşıyor', share: true });
  windowFrame('gereksinim · sepet indirimi');
  const k = pk(t, T.req, .3, 1.6);
  push(); translate(540, PY + 420); scale(Math.max(.01, k));
  shape(rr(-490, -330, 980, 660, 22), { fill: '#fff8e8', lw: 7 });
  fillOnly(rr(-484, -324, 968, 80, 16), '#3a3550');
  text('PARAMETRE: Sepet indirim oranı', 0, -283, { font: '400 38px "Paytone One"', fill: '#ffc94a' });
  REQ.forEach(([a, b], i) => {
    const y = -170 + i * 110, r = pk(t, T.reqRows[i], .25, 2);
    text(a, -450, y, { font: '800 40px "Baloo 2"', fill: '#7b3fe4', align: 'left' });
    shape(rr(-250, y - 36, 700, 72, 14), { fill: '#ffffff', lw: 4 });
    if (r > 0) { g.globalAlpha = clamp(r); text(b, -226, y + 1, { font: '800 36px "Baloo 2"', fill: INK, align: 'left' }); g.globalAlpha = 1; }
  });
  pop();
  stamp(PX + 820, PY + 740, ['GEREKSİNİM'], T.reqStamp, t, '#2e9e4f', 48, -.1);
  const P = people(t, { mira: { mood: 'neutral' } });
  thumbRow(t, P);
};

// Ayşe: the boundary tests
SH.spkA = t => {
  const over = (x, y, w, h) => {
    [['0', '✓', '#2e9e4f'], ['50', '✓', '#2e9e4f'], ['51', '✗', '#e8463c']].forEach(([v, m, col], i) => {
      const k = pk(t, T.tests[i], .25, 2.2); if (k <= 0) return;
      push(); translate(x + w * .8, y + h * (.2 + i * .22)); scale(k * .9); rotate((i - 1) * .04);
      shape(rr(-150, -54, 300, 108, 18), { fill: '#ffffff', lw: 6, line: col });
      text('%' + v, -50, 2, { font: '400 56px "Paytone One"', fill: INK });
      text(m, 80, 2, { font: '400 64px "Paytone One"', fill: col });
      pop();
    });
  };
  spk(t, 'AYSE', { ayse: { brow: .6 } }, { tile: { over } });
};

// the two options → A; the parameter goes to the backlog
const OPT = [['A', "Yarın %10'la başla", 'risk yok · %15 gecikir', '#2e9e4f'], ['B', 'Bu akşam kod + hedefli test', 'sabah deploy · risk: acele', '#f08a24']];
SH.options = t => {
  chrome(t, { title: 'Mira ekranını paylaşıyor', share: true });
  windowFrame('karar · yarın 00:00');
  [T.optA, T.optB].forEach((t0, i) => {
    const k = pk(t, t0, .3, 1.8); if (k <= 0) return;
    const [L, a, b, col] = OPT[i], picked = i === 0 && t >= T.pickA, dim = i === 1 && t >= T.pickA;
    push(); translate(540, PY + 190 + i * 190); scale(k);
    g.globalAlpha = dim ? .45 : 1;
    shape(rr(-480, -80, 960, 160, 20), { fill: picked ? '#d8f2dc' : '#ffffff', lw: picked ? 8 : 5, line: picked ? '#2e9e4f' : INK });
    shape(ell(-400, 0, 50, 50, 22), { fill: col, lw: 5 });
    text(L, -400, 3, { font: '400 52px "Paytone One"', fill: '#fff' });
    text(a, -320, -24, { font: '800 40px "Baloo 2"', fill: INK, align: 'left' });
    text(b, -320, 30, { font: '800 30px "Baloo 2"', fill: '#7a6f8e', align: 'left' });
    if (picked) { const c = pk(t, T.pickA, .25, 2.4); push(); translate(400, 0); scale(c); text('✓', 0, 0, { font: '400 100px "Paytone One"', fill: '#2e9e4f', outlineW: 10 }); pop(); }
    g.globalAlpha = 1;
    pop();
  });
  // the parameter card flies to the Product Backlog
  const bl = pk(t, T.toBacklog - .3, .3);
  if (bl > 0) {
    shape(rr(LX + 470, PY + 520, 522, 280, 18), { fill: '#f3ecff', lw: 5, line: '#7b3fe4' });
    text('PRODUCT BACKLOG', LX + 494, PY + 556, { font: '800 28px "Baloo 2"', fill: '#7b3fe4', align: 'left' });
  }
  const u = ss(seg(t, T.toBacklog, T.toBacklog + .7));
  if (t >= T.toBacklog - .3) {
    const x = lerp(LX + 20, LX + 490, u), y = lerp(PY + 560, PY + 590, u);
    push(); translate(x, y);
    shape(rr(0, 0, 482, 190, 16), { fill: '#ffffff', lw: 5 });
    text('Oran parametresi', 20, 38, { font: '800 34px "Baloo 2"', fill: INK, align: 'left' });
    text('Kabul kriterleri:', 20, 88, { font: '800 26px "Baloo 2"', fill: '#7b3fe4', align: 'left' });
    text('yetki · aralık · kayıt · test', 20, 128, { font: '800 28px "Baloo 2"', fill: '#3a3550', align: 'left' });
    if (u >= 1) { push(); translate(360, 168); chip(-80, 0, 'sıralandı', '#7b3fe4', '#fff', 22); pop(); }
    pop();
  }
  const P = people(t, { mira: { mood: 'happy' } });
  thumbRow(t, P);
};

// "let's make everything a parameter!" — and back to the one that matters
const FIELDS = ['Buton rengi', 'Başlık yazısı', 'Logo boyu', 'Yazı tipi', 'Kenar boşluğu', 'Gölge', 'Köşe yuvarlığı', 'Sepet ikonu', 'Arka plan', 'Satır aralığı', 'Emoji', 'Buton metni'];
SH.bloat = t => {
  chrome(t, { title: 'Mira ekranını paylaşıyor', share: true });
  windowFrame('ayar · her şey (?)');
  const grow = ss(seg(t, T.grow, T.grow + 2.2)), shrink = ss(seg(t, T.shrink, T.shrink + .6));
  const n = Math.floor(grow * 200);
  if (shrink < 1) {
    g.globalAlpha = 1 - shrink;
    const cols = 4, cw = 238, ch = 64;
    for (let i = 0; i < Math.min(n, 44); i++) {
      const c = i % cols, r = Math.floor(i / cols), x = LX + 10 + c * (cw + 8), y = PY + 96 + r * (ch + 6);
      if (y > PY + 800) break;
      const wob = Math.sin(t * 9 + i) * 2;
      shape(rr(x + wob, y, cw, ch, 10), { fill: i === 0 ? '#d8f2dc' : '#ffffff', lw: 3 });
      text(i === 0 ? 'İndirim oranı' : FIELDS[i % FIELDS.length], x + 14 + wob, y + 22, { font: '800 20px "Baloo 2"', fill: '#3a3550', align: 'left' });
      shape(rr(x + 14 + wob, y + 36, cw - 28, 20, 6), { fill: '#f6f3ec', lw: 2 });
    }
    if (n > 0) { push(); translate(PX + 820, PY + 110); rotate(.06); chip(-140, 0, `${n} ayar`, '#e8463c', '#fff', 40); pop(); }
    g.globalAlpha = 1;
  }
  if (shrink > 0) {
    const k = pk(t, T.shrink + .4, .35, 1.8);
    push(); translate(540, PY + 300); scale(Math.max(.01, k)); settingBox(-280, -100, '10', t, { caret: false }); pop();
    const r = pk(t, T.onlyRule, .3, 2.2);
    if (r > 0) { push(); translate(540, PY + 560); scale(r); rotate(-.02); chip(-300, 0, '✓ Değişmesi beklenen iş kuralı', '#2e9e4f', '#fff', 38); pop(); }
  }
  const P = people(t, { mira: { mood: t > T.shrink ? 'neutral' : 'happy' } });
  thumbRow(t, P);
};

// —— the lesson ——
const BUL = [['Sor: değişebilir mi?', 'gereksinimde: bu değer değişir mi, kim değiştirir?', '#2ec4b6'], ['Sınırla ve yetkilendir', 'aralık (%0–50) · değiştiren · onaylayan', '#e8463c'], ['Kaydet ve test et', 'kim, ne zaman, eski → yeni · sınır değerleri', PAL2.navy]];
const LESSON_TITLE = 'DEĞİŞEN KURAL NASIL PARAMETRE OLUR?';
const NOTE = 'Her şey parametre değil: yalnızca değişmesi beklenen kurallar';
const SRC = 'Kaynak: BABOK v3 · 10.9 İş Kuralları Analizi';
const PIP = ['Değişen kural:', 'koda değil,', 'parametreye.'];
SH.lesson = t => {
  chrome(t, { title: 'Mira ekranını paylaşıyor', share: true });
  const k = back(clamp((t - T.lesson - .05) / .3), 1.6);
  reset(); push(); translate(540, TOP + 410); scale(k);
  shape(rr(-516, -410, 1032, 820, 22), { fill: '#fff8e8', lw: 7 });
  fillOnly(rr(-516, -410, 1032, 130, 22), '#3a3550');
  text(LESSON_TITLE, 0, -342, { font: '400 42px "Paytone One"', fill: '#ffc94a' });
  BUL.forEach(([s, sub, col], i) => {
    const yy = -225 + i * 170, a = ss(seg(t, T.bullets[i], T.bullets[i] + .25)); if (a <= 0) return;
    g.globalAlpha = a;
    push(); translate(-440, yy + 18); scale(back(clamp((t - T.bullets[i]) / .25), 2));
    shape(ell(0, 0, 40, 40, 22), { fill: col, lw: 6 });
    text(String(i + 1), 0, 3, { font: '400 46px "Paytone One"', fill: '#fff' });
    pop();
    text(s, -376, yy, { font: '800 44px "Baloo 2"', fill: INK, align: 'left' });
    text(sub, -376, yy + 50, { font: '800 27px "Baloo 2"', fill: '#5a4f6e', align: 'left' });
    g.globalAlpha = 1;
  });
  const nk = ss(seg(t, T.note, T.note + .3));
  if (nk > 0) { g.globalAlpha = nk; shape(rr(-470, 250, 940, 64, 16), { fill: '#ffe9a8', lw: 4 }); text(NOTE, 0, 283, { font: '800 28px "Baloo 2"', fill: INK }); g.globalAlpha = 1; }
  text(SRC, -470, 362, { font: '800 26px "Baloo 2"', fill: '#7a6f8e', align: 'left' });
  pop();
  const P = people(t, { mira: { mood: 'happy', look: [.3, -.1] } });
  reset(); callTile(600, TOP + 832, 456, 236, { ...P.MIRA, zoom: .85 }, t);
  reset();
  PIP.forEach((s, i) => text(s, 300, TOP + 880 + i * 60, { font: '400 54px VT323', fill: i === 2 ? '#ffc94a' : '#c9b8ff' }));
};
// —— outro ——
const HANDLE = '@kapsamdisi.yazilim', XREF = 'Tanımı: Terim #002 · Hardcode';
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
  if (x > 0) { reset(); push(); translate(540, 1306); scale(x); chip(-230, 0, XREF, '#fff3a8', INK, 30); pop(); }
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
const COVER_LINES = ["%10'u %15 yap:", '1 hafta?!'], COVER_SUB = 'Hardcode neden pahalı? Doğrusu sonda';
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
    out.push({ id: 'evDesc', text: EVENT.desc, x0: 120, y0: EVENT.y + 110, x1: 960, y1: EVENT.y + 150, pass: true });   // the event card as in every episode
    out.push({ id: 'evSprint', text: EVENT.sprint, x0: 60, y0: EVENT.y + 5, x1: 600, y1: EVENT.y + 45, pass: true });
  }
  if (name === 'spkH' && t < VO.o1 && t >= T.order + .2) out.push({ id: 'order', text: 'YUKARIDAN İndirim %15 olsun! yarın 00:00', x0: 640, y0: 300, x1: 1050, y1: 560, pass: true });   // Hikmet says it
  if (name === 'code' && t >= T.hard + .2) out.push({ id: 'hard', text: 'HARDCODE', x0: 600, y0: 400, x1: 1000, y1: 520 });
  if (name === 'code' && t >= T.code + .2) out.push({ id: 'codecard', text: 'if (kampanya) { indirim = 0.10; }', x0: 40, y0: 390, x1: 1040, y1: 650, pass: true });   // Orkun: "oran kodda sabit"
  if (name === 'spkO' && t >= T.ref08 + .2) out.push({ id: 'ref08', text: '08 · feature flag', x0: 40, y0: 700, x1: 500, y1: 800, pass: true });   // said aloud
  if (name === 'compare' && t >= T.ffCard + .2) out.push({ id: 'ff', text: 'FEATURE FLAG bir özelliği açar / kapatır', x0: 40, y0: 420, x1: 520, y1: 1000, pass: true });   // Mira narrates
  if (name === 'compare' && t >= T.ruleCard + .2) out.push({ id: 'rule', text: 'İŞ KURALI bir değeri tutar 10 % indirim oranı parametre', x0: 560, y0: 420, x1: 1040, y1: 1000, pass: true });
  if (name === 'panel') out.push({ id: 'box', text: 'Sepet indirim oranı', x0: 260, y0: 470, x1: 820, y1: 670, pass: true });
  if (name === 'panel' && t > 60 && t >= T.err + .2) out.push({ id: 'err', text: '⚠ En fazla %50', x0: 330, y0: 770, x1: 760, y1: 840, pass: true });   // Ayşe says it
  if (name === 'panel' && t > 60 && t >= T.log + .2) out.push({ id: 'log', text: 'DEĞİŞİKLİK KAYDI 16:46 Hikmet 10 → 150 REDDEDİLDİ', x0: 60, y0: 820, x1: 1020, y1: 1000, pass: true });   // Orkun: "kayıtta adın yazardı"
  if (name === 'future' && t >= T.portal + .3) out.push({ id: 'fut', text: FUT_CARD.join(' '), x0: 180, y0: 240, x1: 900, y1: 400 });
  if (name === 'future') out.push({ id: 'cart', text: 'ALARM Sepet 500 TL İndirim %150 Ödenecek −250 TL', x0: 600, y0: 640, x1: 1040, y1: 1000, pass: true });   // the gag reads at a glance
  if (name === 'req' && t >= T.req + .2) out.push({ id: 'req', text: 'PARAMETRE: Sepet indirim oranı · Yetki Aralık Onay Kayıt', x0: 50, y0: 360, x1: 1030, y1: 1020, pass: true });   // Mira reads each row
  if (name === 'req' && t >= T.reqStamp + .2) out.push({ id: 'reqStamp', text: 'GEREKSİNİM', x0: 640, y0: 960, x1: 1000, y1: 1060, pass: true });
  if (name === 'spkA') out.push({ id: 'tests', text: '%0 %50 %51', x0: 700, y0: 330, x1: 1050, y1: 760, pass: true });
  if (name === 'options' && t >= T.optA + .2) out.push({ id: 'opts', text: OPT.map(o => o[1] + ' ' + o[2]).join(' · '), x0: 50, y0: 380, x1: 1030, y1: 760, pass: true });   // Mira reads them out
  if (name === 'options' && t >= T.toBacklog) out.push({ id: 'bl', text: 'PRODUCT BACKLOG Oran parametresi Kabul kriterleri: yetki · aralık · kayıt · test', x0: 60, y0: 790, x1: 1030, y1: 1080, pass: true });   // Hikmet: "parametre hazır olunca"
  if (name === 'bloat') out.push({ id: 'fields', text: 'ayar alanları', x0: 40, y0: 360, x1: 1040, y1: 1080, pass: true });
  if (name === 'bloat' && t >= T.onlyRule + .2) out.push({ id: 'only', text: '✓ Değişmesi beklenen iş kuralı', x0: 230, y0: 800, x1: 850, y1: 870, pass: true });   // Mira says it
  if (name === 'lesson') {
    if (t >= T.lesson + .3) out.push({ id: 'les0', text: LESSON_TITLE, x0: 30, y0: 270, x1: 1050, y1: 400 });
    T.bullets.forEach((a, i) => { if (t >= a + .15) out.push({ id: 'les' + (i + 1), text: BUL[i][0], x0: 40, y0: 450 + i * 130, x1: 1040, y1: 550 + i * 130 }); });
    if (t >= T.note + .2) out.push({ id: 'note', text: NOTE, x0: 70, y0: 920, x1: 1010, y1: 985, pass: true });   // Mira says the same words as it appears
    if (t >= T.lesson + .3) out.push({ id: 'src', text: SRC, x0: 60, y0: 1030, x1: 960, y1: 1065 });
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
  add('amb', 0, { w: 'office', d: T.portal });
  add('amb', VO.h4 - .3, { w: 'office', d: T.lesson - VO.h4 + .4 });
  add('popIn', .2, { v: .4 });
  for (const s of SHOTS.slice(1)) if (s[2] !== 'future') add('whoosh', s[0], { v: .2 });
  // orders from above
  add('popIn', T.order, { v: .5 }); add('docThud', T.order + .05, { v: .3 });
  // the hardcoded rate
  add('popIn', T.code, { v: .45 });
  add('slam', T.hard, { v: .6 }); add('thud', T.hard + .02, { v: .5 });
  T.steps.forEach(a => add('blip', a, { v: .35 }));
  add('flick', T.week, { v: .5 });
  add('popIn', T.tiny, { v: .45 }); add('boing', T.tiny + .1, { v: .3 });
  add('laugh', T.laugh0, { d: .9, v: 1.0, n: 26 });
  // the light bulb
  add('ding', T.bulb, { v: .5 }); add('popIn', T.ref08, { v: .4 });
  // flag vs parameter
  add('popIn', T.ffCard, { v: .45 }); add('rclick', T.ffCard + .8, { v: .3 }); add('rclick', T.ffCard + 2.05, { v: .3 }); add('rclick', T.ffCard + 3.3, { v: .3 });
  add('popIn', T.ruleCard, { v: .45 });
  // the box, the typo
  add('popIn', T.box, { v: .45 });
  T.keys.forEach(a => add('tick', a, { v: .5 }));
  add('panicSting', T.keys[2] + .1, { v: .4 });
  // the possible future
  add('portalOpen', T.portal, { v: .6 }); add('portalWhoosh', T.portal + .1, { v: .5 });
  add('buzz', T.portal + .6, { d: VO.o3 - T.portal - .6, v: .5 });
  add('ooh', T.ooh, { d: .5, v: .7, n: 22 });
  add('laugh', T.laugh1, { d: 1.2, v: 1.2, n: 30 });
  add('portalClose', VO.h4 - .4, { v: .5 });
  add('laugh', T.laugh2, { d: .9, v: 1.0, n: 26 });
  // the requirement, the tests
  add('popIn', T.req, { v: .5 });
  T.reqRows.forEach(a => add('tick', a, { v: .35 }));
  add('slam', T.reqStamp, { v: .5 });
  T.tests.forEach((a, i) => add(i === 2 ? 'buttonSlam' : 'ding', a, { v: .4 }));
  // the options
  add('popIn', T.optA, { v: .5 }); add('popIn', T.optB, { v: .5 });
  add('ding', T.pickA, { v: .5 });
  add('whoosh', T.toBacklog, { v: .35 }); add('pop', T.toBacklog + .7, { v: .4 });
  // the bloat
  for (let i = 0; i < 10; i++) add('pop', T.grow + i * .2, { v: .25 + i * .02 });
  add('laugh', T.laugh3, { d: 1.0, v: 1.1, n: 28 });
  add('suck', T.shrink, { v: .5 }); add('popIn', T.shrink + .4, { v: .45 });
  add('ding', T.onlyRule, { v: .4 });
  // "what if 150?"
  T.keys2.forEach(a => add('tick', a, { v: .5 }));
  add('buttonSlam', T.err, { v: .5 });
  add('popIn', T.log, { v: .5 });
  add('laugh', T.laugh4, { d: 1.3, v: 1.4, n: 32 }); add('applause', T.laugh4 + .2, { d: 1.0, v: 1.0 });
  add('whooshBig', T.lesson, { v: .55 }); add('popIn', T.lesson + .1);
  T.bullets.forEach(a => add('popIn', a, { v: .55 }));
  add('popIn', T.note, { v: .4 });
  add('whoosh', T.outro, { v: .35 }); add('slam', T.outro + .1, { v: .45 }); add('popIn', T.outro + .5, { v: .4 });
  add('applause', VO.m6 + 1.5, { d: DUR - VO.m6 - 1.5, v: 1.1 });
  return ev.sort((a, b) => a.t - b.t);
}

window.render = render; window.DUR = DUR; window.EV = events(); window.SUBS = SUBS; window.TEXTS = TEXTS;
for (const f of [SUB_FONT, '400 60px "Paytone One"', '400 40px VT323']) await document.fonts.load(f);
for (const f of ['800 30px "Baloo 2"', '400 60px "Paytone One"', '400 40px VT323']) await document.fonts.load(f, 'ğüşıöçİĞÜŞÖÇ→’✓★↑…·⏱');
render(parseFloat(new URLSearchParams(location.search).get('t') ?? '5.5'));
window.READY = true;
