// Kapsam Dışı · 08: Cuma 17:58 Deploy — Sci-Fi Sitcom Toon, vertical 1080×1920
// A Friday-evening go-live call (Sprint 23, day 5). Only the Scrum team is in the call (series rule 17); Kerem is on leave (07).
// The Product Owner brings "orders from above": the campaign code goes live tonight. Orkun, coat on, wants to press YAYINA AL at 17:58;
// Ayşe's regression is half run, the load test not started; nobody watches the weekend and there is no way back ("Plan… ileri!").
// A possible future: Saturday 03:12. Mira's Monday plan instead: tests, deploy with the feature flag off, flag on at noon,
// flag off if anything breaks; monitoring and on-call ready. Lesson (Agile Manifesto 8 · DORA · Hodgson, Feature Toggles).
// Smooth camera: offscreen buffers, eased keyframes, dissolves.
import { clamp, lerp, seg, ss, back, hash } from '/core/lib.js';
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
const mmss = m => '17:' + String(Math.floor(m)).padStart(2, '0');   // the wall clock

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
  const ay = talk('AYŞE', t), ot = talk('ORKUN', t).talking, ht = talk('HİKMET', t).talking, gone = t >= T.leave;
  return {
    MIRA: { label: 'MİRA · Analist / SM', short: 'MİRA', draw: mira, home: 'office', zoom: .9, talking: talk('MİRA', t).talking, muted: !talk('MİRA', t).talking, P: mP(t, o.mira) },
    HIK: { label: 'HİKMET · Product Owner', short: 'HİKMET', draw: hik, home: 'window', wall: '#f1dcc0', talking: ht, muted: !ht, P: kP('HİKMET', t, o.hik, { smileEyes: .5 }) },
    KER: { label: 'KEREM · Yazılımcı', short: 'KEREM', off: true, offCol: '#6f6888', offNote: 'İZİNDE', muted: true, talking: false },
    ORK: { label: 'ORKUN · Yazılımcı', short: 'ORKUN', draw: dev2, home: 'office', wall: '#d2cbb8', face: -1, cx: .56, talking: ot && !gone, muted: !ot || gone, off: gone, offNote: gone ? 'Ayrıldı' : '',
      P: dP('ORKUN', t, o.ork, { lid: .5, look: [.3, 0], blink: blinkEvery(t, 43, 7), coat: true }) },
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

// ———————————————— shots ————————————————
const SH = {};
SH.open = t => { chrome(t); const P = people(t); gallery(t, TEAM5.map(k => P[k])); };

// Hikmet: the order from above · "how do I tell them?" · "Feature flag ne demek?"
SH.spkH = t => {
  const phase = t < 30 ? 1 : t < 45 ? 2 : 3;
  const over = (x, y, w, h) => {
    if (phase === 1) {
      const k = pk(t, T.order, .3); if (k <= 0) return;
      push(); translate(x + w * .79, y + h * .26); scale(k * .9); rotate(.04);
      shape(rr(-200, -110, 400, 220, 20), { fill: '#ffffff', lw: 6 });
      fillOnly(rr(-194, -104, 388, 56, 14), '#e8463c');
      text('✉ YUKARIDAN', 0, -75, { font: '400 32px "Paytone One"', fill: '#fff' });
      text('Kod bu akşam', 0, -4, { font: '800 40px "Baloo 2"', fill: INK });
      text('canlıda olsun!', 0, 50, { font: '800 40px "Baloo 2"', fill: '#e8463c' });
      pop();
    } else if (phase === 2) {
      for (let i = 0; i < 2; i++) { const u = ((t - VO.h2) * .9 + i * .5) % 1; sweat(x + w * (.38 + i * .2), y + h * (.2 + u * .12), 1.6); }
    } else {
      const k = pk(t, T.qmark, .3, 2.4); if (k <= 0) return;
      push(); translate(x + w * .74, y + h * .3); scale(k); rotate(.12 + Math.sin(t * 6) * .05);
      text('?', 0, 0, { font: '400 220px "Paytone One"', fill: '#7b3fe4', outlineW: 16 });
      pop();
      push(); translate(x + w * .74, y + h * .58); scale(k * .9); rotate(-.04);
      chip(-150, 0, 'feature flag?', '#3a3550', '#fff', 40); pop();
    }
  };
  const o = phase === 1 ? {} : phase === 2 ? { hik: { smileEyes: 0, brow: .9, look: [.1, -.25] } } : { hik: { smileEyes: 0, brow: 1, look: [.3, -.3], headTilt: .12 } };
  spk(t, 'HIK', o, { tile: { over } });
};

// Orkun shares his screen: the big red button at 17:54
SH.deploy = t => {
  chrome(t, { title: 'Orkun ekranını paylaşıyor', share: true });
  windowFrame('deploy · kampanya paketi');
  text('Canlıya Çıkış', PX + 90, PY + 112, { font: '400 42px "Paytone One"', fill: INK, align: 'left' });
  chip(PX + 400, PY + 112, 'Servis: 18:00', '#f08a24', '#fff', 26);
  const rows = [['Paket', 'kampanya-v1.0', '#d8f2dc', '#1f7a3a'], ['Ortam', 'CANLI', '#ffd9d4', '#c0392b'], ['Testler', 'atlandı…', '#ece7dc', '#7a6f8e'], ['Geri dönüş', '—', '#ece7dc', '#7a6f8e']];
  rows.forEach(([a, b, bg, fg], i) => {
    const y = PY + 192 + i * 64;
    fillOnly(rect(LX, y - 28, 992, 56), i % 2 ? '#faf8f3' : '#ffffff', { boil: .05 });
    text(a, LX + 90, y + 1, { font: '800 30px "Baloo 2"', fill: '#3a3550', align: 'left' });
    shape(rr(LX + 320, y - 20, 320, 40, 14), { fill: bg, lw: 3 });
    text(b, LX + 480, y + 1, { font: '800 28px "Baloo 2"', fill: fg });
  });
  // the button
  const k = pk(t, T.btn, .3, 2.2), pulse = 1 + .03 * Math.sin(t * 7);
  if (k > 0) {
    push(); translate(540, PY + 600); scale(k * pulse);
    fillOnly(rr(-370, -110, 740, 220, 60), 'rgba(232,70,60,.22)', { boil: .3 });
    shape(rr(-330, -86, 660, 172, 48), { fill: '#e8463c', lw: 8, shade: () => fillOnly(rect(-340, 30, 680, 70), '#c0392b', { boil: .2 }) });
    text('YAYINA AL', 0, 6, { font: '400 92px "Paytone One"', fill: '#ffffff', outlineW: 10 });
    pop();
  }
  // the cursor creeps on to it
  if (t >= T.hover - .9) {
    const u = ss(seg(t, T.hover - .9, T.hover + .4)), jit = t > T.hover + .4 ? Math.sin(t * 23) * 4 : 0;
    cursor(lerp(900, 640, u) + jit, lerp(1060, PY + 640, u) + jit * .5);
  }
  const P = people(t);
  thumbRow(t, P);
};

// Ayşe: the test status · later, coffee up for Monday
SH.spkA = t => {
  const second = t > 50;
  const over = (x, y, w, h) => {
    if (second) return;
    const k = pk(t, T.regr - .25, .3); if (k <= 0) return;
    push(); translate(x + w * .78, y + h * .34); scale(k * .9); rotate(.03);
    shape(rr(-200, -150, 400, 300, 20), { fill: '#ffffff', lw: 6 });
    fillOnly(rr(-194, -144, 388, 56, 14), PAL2.zlan);
    text('TEST DURUMU', 0, -115, { font: '400 32px "Paytone One"', fill: '#fff' });
    text('Regresyon', -176, -50, { font: '800 30px "Baloo 2"', fill: INK, align: 'left' });
    const u = ss(seg(t, T.regr, T.regr + 1.2)) * .48;
    shape(rr(-176, -24, 352, 36, 12), { fill: '#ece7dc', lw: 4 });
    if (u > .01) shape(rr(-176, -24, 352 * u, 36, 12), { fill: '#f08a24', lw: 4 });
    text('%' + Math.round(u * 100), 120, -50, { font: '400 34px "Paytone One"', fill: '#f08a24' });
    const l = pk(t, T.load, .3, 2.2);
    if (l > 0) {
      text('Ödeme adımı yük testi', -176, 50, { font: '800 28px "Baloo 2"', fill: INK, align: 'left' });
      push(); translate(0, 102); scale(l); rotate(-.04); chip(-112, 0, 'BEKLİYOR', '#7a6f8e', '#fff', 32); pop();
    }
    pop();
  };
  const mugUp = second ? ss(seg(t, T.mug - .3, T.mug + .2)) : null;
  spk(t, 'AYSE', { ayse: second ? { mugUp: mugUp ?? 0, armR: { h: [lerp(16, 52, mugUp), lerp(170, -40, mugUp)], bend: 24 }, mouth: { o: talk('AYŞE', t).o, w: 1, sm: .8 } } : {} }, { tile: { over } });
};

// Mira: who watches over the weekend? what's the way back?
SH.spkM = t => {
  const over = (x, y, w, h) => {
    [[T.q1, 'Hafta sonu nöbet: ?'], [T.q2, 'Geri dönüş planı: ?']].forEach(([t0, s], i) => {
      const k = pk(t, t0, .3, 2); if (k <= 0) return;
      push(); translate(x + w * .76, y + h * (.24 + i * .2)); scale(k * .9); rotate(i ? .03 : -.03);
      chip(-196, 0, s, i ? '#e8463c' : '#3a3550', '#fff', 36); pop();
    });
  };
  spk(t, 'MIRA', { mira: { mood: 'neutral' } }, { tile: { over } });
};

// Orkun: "Kerem izinde… Plan… ileri!" · "Ya açınca sorun çıkarsa?" · "İyi hafta sonları!" (and he is gone)
SH.spkO = t => {
  const phase = t < 40 ? 1 : t < 60 ? 2 : 3;
  const over = (x, y, w, h) => {
    if (phase === 1) {
      const k = pk(t, VO.o2 + .1, .3);
      if (k > 0) { push(); translate(x + w * .2, y + h * .1); scale(k * .9); rotate(-.05); chip(-140, 0, 'KEREM · İZİNDE', '#6f6888', '#fff', 34); pop(); }
      const a = pk(t, T.scratch - .15, .3, 2.4);
      if (a > 0) {
        push(); translate(x + w * .19, y + h * .66); scale(a * .85); rotate(-.08);
        shape([[-150, -30], [60, -30], [60, -70], [160, 0], [60, 70], [60, 30], [-150, 30]], { fill: '#ffc94a', lw: 7 });
        text('İLERİ!', -30, 2, { font: '400 44px "Paytone One"', fill: INK });
        pop();
      }
    } else if (phase === 2) {
      sweat(x + w * .3, y + h * (.22 + ((t * .9) % 1) * .1), 1.6);
    } else if (t < T.leave) {
      const k = pk(t, VO.o5 + .9, .3);
      if (k > 0) { push(); translate(x + w * .22, y + h * .22); scale(k * .9); rotate(-.06); chip(-160, 0, 'İyi hafta sonları!', '#2e9e4f', '#fff', 36); pop(); }
    }
  };
  const o = phase === 1 ? { ork: { lid: .3, look: [.2, -.1] } } : phase === 2 ? { ork: { lid: .2, brow: .8, look: [0, -.2] } } : { ork: { lid: .1, mouth: { o: talk('ORKUN', t).o * .9 + .1, w: 1, sm: .8 }, armR: { h: [80, -60], bend: 30 } } };
  spk(t, 'ORK', o, { tile: { over } });
};

// a possible future: Saturday 03:12
const FUT_CARD = ['OLASI GELECEK', 'CUMARTESİ 03:12'];
SH.future = t => {
  reset(); screenRect('#141834');
  // the room: a window with the moon, a bed, a laptop on the desk
  shape(rr(70, 430, 300, 330, 14), { fill: '#24305c', lw: 7 });
  dot(170, 520, 38, '#fff3a8'); dot(186, 508, 34, '#24305c');
  for (let i = 0; i < 6; i++) dot(110 + hash(i * 2.3) * 230, 450 + hash(i * 5.1) * 280, 3, '#ffffff');
  stroke([[220, 430], [220, 760]], 6, { line: '#141834' }); stroke([[70, 595], [370, 595]], 6, { line: '#141834' });
  shape(rr(-40, 1120, 620, 200, 30), { fill: '#3a4a7a', lw: 7, shade: () => fillOnly(rect(-40, 1120, 620, 50), '#e8e4f8', { boil: .2 }) });
  shape(rr(560, 1010, 520, 30, 10), { fill: '#6b4a2e', lw: 6 });
  // the laptop: the alarm board
  const al = Math.floor(t * 3) % 2;
  shape(rr(600, 700, 440, 300, 18), { fill: '#2b2638', lw: 7 });
  shape(rr(618, 718, 404, 264, 10), { fill: al ? '#5a1414' : '#3a0e0e', lw: 4 });
  text('⚠ ALARM', 820, 768, { font: '400 52px "Paytone One"', fill: '#ff6b5e' });
  text('Ödeme hatası', 820, 840, { font: '800 40px "Baloo 2"', fill: '#ffffff' });
  text('%38', 820, 916, { font: '400 74px "Paytone One"', fill: '#ffc94a' });
  shape([[640, 1000], [1000, 1000], [1040, 1020], [600, 1020]], { fill: '#3a3550', lw: 6 });
  // Orkun in pyjamas, phone at his face
  const v = talk('ORKUN', t), buzz = t >= T.buzz && t < VO.o3;
  push(); scale(1.18);
  dev2({ x: 300 / 1.18, y: 1290 / 1.18, s: 1, face: 1, t, pj: true, phone: true, buzz, lid: .82, look: [.4, -.1], blink: false, brow: v.talking ? .6 : .2, headTilt: .14,
    mouth: { o: v.talking ? .08 + v.o * .8 : 0, w: v.w, sm: -.4 }, armR: { h: [74, -116], bend: 40 } });
  pop();
  if (buzz) for (let i = 0; i < 3; i++) stroke(arc(300 + 150 * 1.18 * 1, 1290 - 470 * 1.18, 50 + i * 18, 50 + i * 18, -.9, .3, 8), 5, { line: 'rgba(255,255,255,.7)' });
  // Kerem's auto-reply
  const r = pk(t, T.reply, .3);
  if (r > 0) {
    push(); translate(820, 560); scale(r * .95); rotate(.03);
    shape(rr(-240, -78, 480, 156, 22), { fill: '#ffffff', lw: 6 });
    shape([[-150, 76], [-180, 116], [-110, 76]], { fill: '#ffffff', lw: 6 });
    fillOnly(rr(-234, -72, 468, 44, 14), '#6f6888');
    text('KEREM · otomatik yanıt', 0, -50, { font: '800 26px "Baloo 2"', fill: '#fff' });
    text('Şu an izindeyim.', 0, 0, { font: '800 36px "Baloo 2"', fill: INK });
    text('Pistteyim!', 0, 44, { font: '800 32px "Baloo 2"', fill: '#2f6b55' });
    pop();
  }
  // the purple dream frame + the card
  for (let i = 0; i < 3; i++) { g.setTransform(1, 0, 0, 1, 0, 0); g.strokeStyle = `rgba(138,61,255,${.5 - i * .14})`; g.lineWidth = 26 - i * 6; g.strokeRect(12 + i * 18, 12 + i * 18, W - 24 - i * 36, 1360 - i * 36); }
  const k = pk(t, T.portal + .35, .3);
  if (k > 0) {
    reset(); push(); translate(540, 316); scale(k); rotate(-.02);
    shape(rr(-360, -78, 720, 156, 22), { fill: '#7b3fe4', lw: 7 });
    text(FUT_CARD[0], 0, -30, { font: '400 44px "Paytone One"', fill: '#ffc94a' });
    text(FUT_CARD[1], 0, 34, { font: '400 52px VT323', fill: '#ffffff' });
    pop();
  }
  // the portal in (it shrinks away)
  const po = 1 - ss(seg(t, T.portal, T.portal + .7));
  if (po > 0) { reset(); portal(540, 820, 900, t, { open: po * 1.6 + .01, sx: .9 }); }
};

// Mira's Monday plan
const STEPS = [
  ['08:30', 'Kalan regresyon + yük testi', 'test ortamında', '✓ yeşil', '#2e9e4f'],
  ['10:30', 'Deploy · ekip başında', 'kod canlıda, kampanya görünmez', 'flag: KAPALI', '#7a6f8e'],
  ['11:30', 'Canlıda kontrol', 'izleme panosu · loglar', '✓', '#2e9e4f'],
  ['12:00', 'Flag AÇIK · kampanya başlar', 'sorun olursa tek tıkla kapanır', 'flag: AÇIK', '#2e9e4f'],
];
SH.plan = t => {
  chrome(t, { title: 'Mira ekranını paylaşıyor', share: true });
  windowFrame('plan · canlıya çıkış');
  text('Canlıya Çıkış Planı', PX + 24, PY + 112, { font: '400 42px "Paytone One"', fill: INK, align: 'left' });
  chip(PX + 470, PY + 112, 'PAZARTESİ', '#7b3fe4', '#fff', 28);
  // Friday 17:58, struck out
  const sk = pk(t, T.strike, .3);
  if (sk > 0) {
    push(); translate(PX + 850, PY + 112); scale(sk); rotate(.05);
    chip(-100, 0, 'Cuma 17:58', '#e8463c', '#fff', 28);
    stroke([[-108, 4], [100, -4]], 7, { line: INK });
    pop();
  }
  stroke([[LX + 92, PY + 200], [LX + 92, PY + 200 + 3 * 148]], 8, { line: '#cfc6b4' });
  STEPS.forEach(([tm, a, b, st, col], i) => {
    const k = pk(t, T.steps[i], .3), y = PY + 210 + i * 148; if (k <= 0) return;
    g.globalAlpha = clamp(k * 1.5);
    push(); translate(LX + 92, y); scale(k);
    shape(ell(0, 0, 66, 42, 20), { fill: i === 3 ? '#2e9e4f' : '#3a3550', lw: 5 });
    text(tm, 0, 2, { font: '400 44px VT323', fill: '#fff' });
    pop();
    text(a, LX + 184, y - 18, { font: '800 36px "Baloo 2"', fill: INK, align: 'left' });
    text(b, LX + 184, y + 24, { font: '800 26px "Baloo 2"', fill: '#7a6f8e', align: 'left' });
    const showSt = i === 1 ? t >= T.flagOff : true;
    if (showSt) { const c = i === 1 ? pk(t, T.flagOff, .3, 2.2) : 1; push(); translate(PX + 820, y); scale(c); chip(-90, 0, st, col, '#fff', 28); pop(); }
    g.globalAlpha = 1;
  });
  const P = people(t, { mira: { mood: 'happy' } });
  thumbRow(t, P);
};

// the code card and the on/off parameter
const CODE = [['if', ' (kampanya_aktif) {'], ['', '   yeniKampanyaAkisi();'], ['}', ' else {'], ['', '   eskiAkis();'], ['}', '']];
function flagOn(t) {
  if (t < 55) return t >= T.on1 && t < T.off1;
  return t >= T.alarmOn - 1 && t < T.off2;   // the second shot opens with the flag on
}
function toggle(x, y, on, u) {   // u: knob position 0 (off) → 1 (on)
  shape(rr(x - 120, y - 50, 240, 100, 50), { fill: on ? '#2e9e4f' : '#b8b0a0', lw: 6 });
  shape(ell(lerp(x - 70, x + 70, u), y, 40, 40, 22), { fill: '#ffffff', lw: 5 });
  text(on ? 'AÇIK' : 'KAPALI', lerp(x + 40, x - 40, u), y + 2, { font: '800 30px "Baloo 2"', fill: '#fff' });
}
SH.flag = t => {
  chrome(t, { title: 'Mira ekranını paylaşıyor', share: true });
  windowFrame('kod · kampanya.js');
  const on = flagOn(t);
  // the knob eases between states
  const flips = [[T.on1, 1], [T.off1, 0], [T.alarmOn - 1, 1], [T.off2, 0]];
  let u = 0; for (const [ft, v] of flips) if (t >= ft) u = lerp(1 - v, v, ss(seg(t, ft, ft + .25)));
  // code card
  const ck = pk(t, T.code, .3, 1.4);
  push(); translate(540, PY + 250); scale(Math.max(ck, t > 55 ? 1 : 0));
  shape(rr(-496, -150, 992, 300, 18), { fill: '#1d1a2b', lw: 6 });
  CODE.forEach(([kw, rest], i) => {
    const y = -112 + i * 56, act = (i === 1 && on) || (i === 3 && !on);
    if (act) fillOnly(rr(-480, y - 24, 960, 48, 10), on ? 'rgba(79,208,106,.28)' : 'rgba(255,201,74,.22)');
    g.setTransform(1, 0, 0, 1, 0, 0); g.font = '400 52px VT323'; const kwW = g.measureText(kw).width;
    text(kw, -450, y, { font: '400 52px VT323', fill: '#ff8ad8', align: 'left' });
    text(rest, -450 + kwW, y, { font: '400 52px VT323', fill: i === 1 ? '#7cff8a' : i === 3 ? '#ffc94a' : '#e6d4ff', align: 'left' });
  });
  pop();
  // the parameter
  shape(rr(PX + 16, PY + 420, 600, 200, 18), { fill: '#ffffff', lw: 5 });
  text('PARAMETRE', PX + 44, PY + 462, { font: '800 26px "Baloo 2"', fill: '#7b3fe4', align: 'left' });
  text('kampanya_aktif', PX + 44, PY + 520, { font: '400 52px VT323', fill: INK, align: 'left' });
  text('feature flag', PX + 44, PY + 576, { font: '800 26px "Baloo 2"', fill: '#7a6f8e', align: 'left' });
  toggle(PX + 470, PY + 520, on, u);
  // monitoring
  const alarm = t > 55 && t < T.oldFlow, ok = !alarm;
  shape(rr(PX + 636, PY + 420, 380, 200, 18), { fill: alarm ? '#ffe1dc' : '#e3f6e6', lw: 5, line: alarm ? '#e8463c' : '#2e9e4f' });
  text('İZLEME PANOSU', PX + 826, PY + 458, { font: '800 26px "Baloo 2"', fill: '#3a3550' });
  const pts = []; for (let i = 0; i <= 16; i++) { const x = PX + 662 + i * 20, sp = alarm && i > 10 ? (i - 10) * 9 : 0; pts.push([x, PY + 520 + Math.sin(i * 1.3 + t * 2) * 8 - sp]); }
  stroke(pts, 6, { line: alarm ? '#e8463c' : '#2e9e4f' });
  text(alarm ? '⚠ Ödeme hatası' : t >= T.oldFlow ? '✓ Satış eski akışla' : '✓ Normal', PX + 826, PY + 586, { font: '800 30px "Baloo 2"', fill: alarm ? '#c0392b' : '#1f7a3a' });
  // "no re-deploy"
  const nd = pk(t, T.noDeploy, .3, 2.2);
  if (nd > 0 && t < 55) { push(); translate(PX + 316, PY + 690); scale(nd); rotate(-.03); chip(-200, 0, '✓ Yeniden deploy yok', '#7b3fe4', '#fff', 34); pop(); }
  // on-call list
  const w = pk(t, T.watch, .3);
  if (w > 0 && t > 55) {
    push(); translate(PX + 316, PY + 720); scale(w); rotate(-.02);
    shape(rr(-296, -66, 592, 132, 18), { fill: '#fff3a8', lw: 5 });
    text('NÖBET LİSTESİ · PAZARTESİ', 0, -30, { font: '800 28px "Baloo 2"', fill: '#c0392b' });
    text('09:00–18:00 · Orkun + Ayşe', 0, 18, { font: '800 32px "Baloo 2"', fill: INK });
    pop();
  }
  const P = people(t, { mira: { mood: 'happy' } });
  thumbRow(t, P);
};

// —— the lesson ——
const BUL = [['Küçük ve sık deploy', 'küçük paket · otomatik test · pipeline', '#2ec4b6'], ['Deploy ≠ Release', 'feature flag: deploy etmeden aç / kapat', '#e8463c'], ['Sahipli çıkış', 'geri dönüş planı · izleme · nöbet', PAL2.navy]];
const LESSON_TITLE = 'GÜVENLİ CANLIYA ÇIKIŞ';
const SRC = 'Kaynak: Agile Manifesto (8. ilke) · DORA · Hodgson, Feature Toggles';
const PIP = ['Sorun cuma', 'değil:', 'riskli deploy.'];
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
    text(sub, -376, yy + 52, { font: '800 32px "Baloo 2"', fill: '#5a4f6e', align: 'left' });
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
const HANDLE = '@kapsamdisi.yazilim';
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
  if (name === 'future') return { z: 1.04 - .04 * u, c: [540, 800], s: [540, 800] };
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
const WHO = { 'MİRA': ['MİRA', MP.card], 'HİKMET': ['HİKMET', PAL2.navy], KEREM: ['KEREM', '#2f6b55'], ORKUN: ['ORKUN', '#6b4fa8'], 'AYŞE': ['AYŞE', PAL2.zlan] };
const SUBS = [];
for (const [id, t0] of Object.entries(VO)) {
  const L = LINE[id], d = vdur(id), parts = L.subs || [[0, L.sub || L.text]];
  parts.forEach(([o, s], i) => {
    const a = t0 + o, end = i + 1 < parts.length ? t0 + parts[i + 1][0] - .02 : t0 + Math.max(d + .3, .8 + s.length / 18);
    SUBS.push({ id: id + (parts.length > 1 ? '_' + i : ''), t0: a, t1: end, who: WHO[L.who][0], role: L.who, text: s, burn: L.burn !== false });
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
const COVER_LINES = ['Cuma 17:58', 'deploy?!'], COVER_SUB = 'Canlıya ne zaman çıkılır? Doğrusu sonda';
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
  if (name === 'spkH' && t < 30 && t >= T.order + .2) out.push({ id: 'order', text: 'YUKARIDAN Kod bu akşam canlıda olsun!', x0: 640, y0: 300, x1: 1050, y1: 560 });
  if (name === 'spkH' && t > 45 && t >= T.qmark + .2) out.push({ id: 'qm', text: 'feature flag?', x0: 640, y0: 560, x1: 1050, y1: 650, pass: true });
  if (name === 'deploy') {
    out.push({ id: 'rows', text: 'Paket kampanya-v1.0 Ortam CANLI Testler atlandı Geri dönüş', x0: 40, y0: 430, x1: 1040, y1: 680, pass: true });   // background detail; Orkun narrates the plan
    if (t >= T.btn + .2) out.push({ id: 'btn', text: 'YAYINA AL', x0: 200, y0: 780, x1: 880, y1: 960 });
  }
  if (name === 'spkA' && t < 50 && t >= T.regr) out.push({ id: 'test', text: 'TEST DURUMU Regresyon %48 Ödeme adımı yük testi BEKLİYOR', x0: 640, y0: 330, x1: 1050, y1: 640, pass: true });   // Ayşe says it aloud
  if (name === 'spkM' && t >= T.q1 + .2) out.push({ id: 'q', text: 'Hafta sonu nöbet: ? Geri dönüş planı: ?', x0: 620, y0: 400, x1: 1050, y1: 640, pass: true });   // Mira asks both aloud
  if (name === 'spkO' && t < 40 && t >= T.scratch) out.push({ id: 'ileri', text: 'İLERİ!', x0: 60, y0: 640, x1: 400, y1: 780, pass: true });   // said aloud
  if (name === 'future') {
    if (t >= T.portal + .6) out.push({ id: 'fut', text: FUT_CARD.join(' '), x0: 180, y0: 240, x1: 900, y1: 395 });
    out.push({ id: 'alarm', text: 'ALARM Ödeme hatası %38', x0: 620, y0: 720, x1: 1020, y1: 980, pass: true });
    if (t >= T.reply + .2) { out.push({ id: 'replyH', text: 'KEREM · otomatik yanıt', x0: 580, y0: 480, x1: 1060, y1: 520, pass: true }); out.push({ id: 'reply', text: 'Şu an izindeyim. Pistteyim!', x0: 580, y0: 530, x1: 1060, y1: 640 }); }
  }
  if (name === 'plan') out.push({ id: 'steps', text: 'Canlıya çıkış planı: 08:30 testler, 10:30 deploy, 11:30 kontrol, 12:00 flag açık', x0: 40, y0: 360, x1: 1040, y1: 1060, pass: true });   // Mira narrates the plan
  if (name === 'flag') out.push({ id: 'code', text: 'if kampanya_aktif yeniKampanyaAkisi else eskiAkis · parametre · izleme', x0: 40, y0: 360, x1: 1040, y1: 1060, pass: true });   // Mira explains it aloud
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
  }
  return out;
}

function events() {
  const ev = [], add = (type, t, o = {}) => ev.push({ type, t: +t.toFixed(3), ...o });
  for (const [id, t0] of Object.entries(VO)) add('vo', t0, { id });
  for (const c of CUES) add('cue', c.t0, c);
  for (const [a, b] of SILENCE) add('silence', a, { d: b - a });
  add('amb', 0, { w: 'office', d: T.portal + .1 });
  add('amb', 35.2, { w: 'office', d: T.lesson - 35.2 + .1 });
  add('popIn', .2, { v: .4 });
  for (const s of SHOTS.slice(1)) if (s[2] !== 'future') add('whoosh', s[0], { v: .2 });
  // the order from above
  add('popIn', T.order, { v: .5 }); add('panicSting', T.order + .1, { v: .3 });
  add('ooh', VO.h1 + vdur('h1') + .02, { d: .5, v: .6, n: 20 });
  // the big red button
  add('popIn', T.btn, { v: .55 }); add('boing', T.btn + .05, { v: .25 });
  for (let i = 0; i < 12; i++) add('tick', T.hover - .6 + i * .2, { v: .22 });
  add('laugh', T.laughO, { d: .8, v: 1.0, n: 26 });
  // test status
  for (let i = 0; i < 6; i++) add('blip', T.regr + i * .2, { v: .22 });
  add('popIn', T.load, { v: .5 });
  add('ooh', T.ooh, { d: .5, v: .6, n: 20 });
  add('popIn', T.q1, { v: .45 }); add('popIn', T.q2, { v: .45 });
  // "Plan… ileri!"
  add('popIn', VO.o2 + .1, { v: .4 });
  add('recordScratch', T.scratch, { v: .55 });
  add('laugh', T.laugh1, { d: 1.1, v: 1.3, n: 30 });
  // a possible future
  add('portalWhoosh', T.portal, { v: .7 }); add('portalClose', T.portal + .35, { v: .4 });
  add('crickets', T.portal + .3, { d: 4.4, v: .8 });
  add('buzz', T.buzz, { d: VO.o3 - T.buzz - .05, v: .7 });
  add('panicSting', T.portal + .8, { v: .25 });
  add('popIn', T.reply, { v: .5 }); add('blip', T.reply + .05, { v: .35 });
  add('laugh', T.laugh2, { d: 1.0, v: 1.2, n: 30 });
  add('whooshBig', 35.4, { v: .4 });
  // Monday plan
  add('popIn', T.strike, { v: .45 }); add('recordScratch', T.strike + .2, { v: .25 });
  T.steps.forEach(a => add('popIn', a, { v: .5 }));
  add('pop', T.flagOff, { v: .4 }); add('ding', T.steps[3] + .1, { v: .45 });
  add('boing', T.qmark, { v: .45 });
  // the flag
  add('popIn', T.code, { v: .45 });
  add('ding', T.noDeploy, { v: .35 });
  add('rclick', T.on1, { v: .6 }); add('rclick', T.off1, { v: .6 });
  add('panicSting', T.alarmOn + .05, { v: .25 });
  add('rclick', T.off2, { v: .7 }); add('ding', T.oldFlow, { v: .45 });
  add('popIn', T.watch, { v: .5 });
  // Monday, coffee up · Orkun leaves
  add('pop', T.mug, { v: .4 }); add('laugh', VO.a2 + vdur('a2') + .02, { d: .5, v: .55, n: 16 });
  add('doorClose', T.leave, { v: .5 }); add('applause', T.leave + .1, { d: .9, v: 1.3 });
  add('whooshBig', T.lesson, { v: .55 }); add('popIn', T.lesson + .1);
  T.bullets.forEach(a => add('popIn', a, { v: .55 }));
  add('whoosh', T.outro, { v: .35 }); add('slam', T.outro + .1, { v: .45 });
  add('applause', VO.m6 + 1.5, { d: DUR - VO.m6 - 1.5, v: 1.1 });
  return ev.sort((a, b) => a.t - b.t);
}

window.render = render; window.DUR = DUR; window.EV = events(); window.SUBS = SUBS; window.TEXTS = TEXTS;
for (const f of [SUB_FONT, '400 60px "Paytone One"', '400 40px VT323']) await document.fonts.load(f);
for (const f of ['800 30px "Baloo 2"', '400 60px "Paytone One"', '400 40px VT323']) await document.fonts.load(f, 'ğüşıöçİĞÜŞÖÇ→’✓★↑…·⏱');
render(parseFloat(new URLSearchParams(location.search).get('t') ?? '5.5'));
window.READY = true;
