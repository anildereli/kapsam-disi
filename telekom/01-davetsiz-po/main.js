// Sprint Portalı · Davetsiz PO (son kurallar) — Sci-Fi Sitcom Toon, vertical 1080×1920
// The Daily is an online meeting: one office shot (hybrid day), then everything happens inside the call.
// Camera, subtitle and pose helpers adapted from the style's demo (MIT) via the earlier episodes.
import { clamp, lerp, seg, ss, ei, back } from '/core/lib.js';
import { W, H, INK, init, frame, g, push, pop, translate, rotate, scale, shape, fillOnly, stroke, ell, arc, rr, rect, dot, text, screenRect, reset } from './toon.js';
import { doruk, analyst2, PAL } from './chars.js';
import { mira, MP } from './mira.js';
import { ayse, hikmet, withPal, PAL2, callTile } from './cast2.js';
import * as Wd from './worlds.js';
import { DUR, q, VO, shotAt, STAGE, TAGS, EVENT, T, CLOCK, DAILY_LEN, CUES, SILENCE, TEAM } from './story.js';

init(document.getElementById('c'));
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
function cam(cx, cy, z) { reset(); translate(W / 2, H / 2); scale(z); translate(-cx, -cy); }
const blinkEvery = (t, n, o = 0) => { const k = Math.floor(t * 12) + o; return k % n === 0 || k % n === 1; };
function meetMin(t) {
  for (let i = 1; i < CLOCK.length; i++) if (t < CLOCK[i][0]) { const [a, va] = CLOCK[i - 1], [b, vb] = CLOCK[i]; return lerp(va, vb, (t - a) / (b - a)); }
  return CLOCK[CLOCK.length - 1][1];
}
const mmss = m => String(Math.floor(m)).padStart(2, '0') + ':' + String(Math.floor((m % 1) * 60)).padStart(2, '0');

// —— cast ——
const F = STAGE.floor;
const dev2 = P => withPal([[PAL, { hood: '#6b4fa8', hoodS: '#553c8a', skinD: '#e8b48e', skinDs: '#c99470', stub: '#d9a27c', hairD: '#5a3a26', phones: '#9ccf3c', phonesS: '#7eae27' }]], () => doruk(P));
const test2 = P => withPal([[PAL2, { sweater: '#4caf7d', sweaterS: '#368a5f', hairS: '#b5452f', skinS: '#f0c8a8', skinSs: '#d6a888' }]], () => ayse(P));
const MOOD_SM = { happy: .6, angry: -.5, sad: -.7, neutral: .1 };
function mP(t, o = {}) {
  const m = talk('MİRA', t), tq = q(t), mood = o.mood || 'happy';
  return { t, mood, look: [.3, -.1], blink: blinkEvery(t, 31), mouth: m.talking ? { o: m.o * 1.1, w: m.w, sm: MOOD_SM[mood] } : undefined, headTilt: m.talking ? (m.o - .3) * .1 : Math.sin(tq * 1.7) * .03, ...o };
}
function dP(t, o = {}) {
  const m = talk('YAZILIMCI', t);
  return { lid: .55, look: [-.2, 0], holdR: 'mug', armR: { h: [40, 100], bend: 44 }, mouth: { o: m.o, w: m.w, sm: -.3 }, headTilt: .06 + (m.talking ? (m.o - .3) * .06 : 0), ...o };
}

// —— the call's participants (fixed names for the whole series: SERI.md) ——
function people(t, o = {}) {
  const ts = talk('TESTÇİ', t), kp = talk('PO', t), dv = talk('YAZILIMCI', t), mr = talk('MİRA', t), tq = q(t);
  const gest = kp.talking ? Math.sin(tq * 6) : 0;
  const P = {
    MIRA: { label: 'MİRA · Analist / SM', short: 'MİRA', draw: mira, home: 'office', talking: mr.talking, muted: !mr.talking, zoom: .9, P: mP(t, o.mira) },
    ANA: { label: 'SELİN · Analist', short: 'SELİN', draw: analyst2, home: 'office', muted: true, wall: '#dcd5c3', zoom: .9, P: { t, look: [.3, -.1], brow: 0, blink: blinkEvery(t, 37, 5), mouth: { o: 0, w: 1, sm: .5 }, ...(o.ana || {}) } },
    DEV: { label: 'KEREM · Yazılımcı', short: 'KEREM', draw: doruk, home: 'office', wall: '#d6cfbd', talking: dv.talking, muted: !dv.talking, P: dP(t, o.dev) },
    DEV2: { label: 'ORKUN · Yazılımcı', short: 'ORKUN', draw: dev2, home: 'office', wall: '#d2cbb8', muted: true, face: -1, cx: .56, P: { lid: .5, look: [.3, 0], blink: blinkEvery(t, 43, 7), mouth: { o: 0, w: 1, sm: -.1 }, ...(o.dev2 || {}) } },
    TEST: { label: 'AYŞE · Testçi', short: 'AYŞE', draw: ayse, wall: '#d8cfe8', home: 'shelf', talking: ts.talking, muted: !ts.talking, P: { look: [.2, -.1], mouth: { o: ts.o, w: ts.w, sm: ts.talking ? .1 : .2 }, brow: ts.talking ? .9 : 0, blink: blinkEvery(t, 37, 9), headTilt: ts.talking ? -.08 : 0, ...(o.test || {}) } },
    TEST2: { label: 'AHMET · Testçi', short: 'AHMET', draw: test2, wall: '#cfe3d8', home: 'window', muted: true, P: { look: [.3, 0], lid: .25, blink: blinkEvery(t, 41, 2), mouth: { o: 0, w: 1, sm: .1 }, ...(o.test2 || {}) } },
    PO: { label: 'HİKMET · PO', short: 'HİKMET', draw: hikmet, wall: '#f1dcc0', home: 'shelf', talking: kp.talking, muted: false, P: { look: [.2, -.1], mouth: { o: .2 + kp.o * .9, w: kp.w * 1.1, sm: .9 }, blink: blinkEvery(t, 29, 5), headTilt: .06 * gest, smileEyes: .4, ...(o.po || {}) } },
  };
  // the PO arrives through a little violet portal inside his tile (the series' signature)
  const op = t < T.tileIn[0] ? 0 : t < T.tileIn[1] + .5 ? back(clamp((t - T.tileIn[0]) / .3), 1.7) : 1 - ei(seg(t, T.tileIn[1] + .5, T.tileIn[1] + .9));
  P.PO.k = ss(seg(t, T.tileIn[0] + .15, T.tileIn[1] + .3)); P.PO.grow = ss(seg(t, T.tileIn[0], T.tileIn[1]));
  if (op > 0) P.PO.under = (cx, cy, r) => Wd.portal(cx, cy, r * .62, t, { open: op, sx: 1 });
  return P;
}

// —— meeting window (screen space) ——
const TOP = 270, BOT = 1290;
function chrome(t, { title = `${TEAM} · Daily Scrum`, share = false } = {}) {
  reset(); screenRect('#1a1626');
  shape(rr(24, 150, 1032, 100, 22), { fill: '#2b2638', lw: 6 });
  shape(rr(44, 172, 56, 56, 14), { fill: '#7b3fe4', lw: 4 });
  shape(rr(54, 188, 26, 24, 4), { fill: '#fff', lw: 2 }); shape([[80, 196], [92, 188], [92, 212], [80, 204]], { fill: '#fff', lw: 2 });
  text(title, 116, 200, { font: '800 36px "Baloo 2"', fill: '#efe6ff', align: 'left' });
  const m = meetMin(t), red = m >= DAILY_LEN;
  shape(rr(812, 168, 224, 64, 18), { fill: red ? '#5a1a22' : '#14301e', lw: 5 });
  dot(842, 200, 9, red ? (Math.floor(t * 4) % 2 ? '#ff5a4f' : '#ff9a90') : '#4fd06a');
  text(mmss(m), 944, 200, { font: '400 64px VT323', fill: red ? '#ff5a4f' : '#7cff8a' });
  const by = 1730;
  shape(rr(170, by - 46, 740, 92, 46), { fill: '#2b2638', lw: 6 });
  [['mic', '#3a3550'], ['cam', '#3a3550'], ['share', share ? '#7b3fe4' : '#3a3550'], ['chat', '#3a3550'], ['end', '#e8463c']].forEach(([k, c], i) => {
    push(); translate(260 + i * 140, by);
    shape(ell(0, 0, 34, 34, 20), { fill: c, lw: 4 });
    if (k === 'mic') shape(rr(-7, -16, 14, 24, 7), { fill: '#fff', lw: 2 });
    if (k === 'cam') { shape(rr(-16, -10, 24, 20, 4), { fill: '#fff', lw: 2 }); shape([[8, -4], [18, -10], [18, 10], [8, 4]], { fill: '#fff', lw: 2 }); }
    if (k === 'share') { shape(rr(-18, -12, 36, 24, 4), { fill: '#fff', lw: 2 }); stroke([[0, 6], [0, -6]], 4); stroke([[-6, 0], [0, -7], [6, 0]], 4); }
    if (k === 'chat') shape([[-16, -12], [16, -12], [16, 8], [-4, 8], [-12, 16], [-10, 8], [-16, 8]], { fill: '#fff', lw: 2 });
    if (k === 'end') { push(); rotate(2.3); shape(rr(-18, -6, 36, 12, 6), { fill: '#fff', lw: 2 }); pop(); }
    pop();
  });
}
// gallery: two columns; a tile's .grow (0..1) lets it slide in
function gallery(t, list) {
  const n = list.reduce((a, tl) => a + (tl.grow ?? 1), 0), rows = Math.max(1, Math.ceil(n / 2 - 1e-6));
  const gap = 16, rh = (BOT - TOP - gap * (rows - 1)) / rows, cw = (1032 - gap) / 2;
  list.forEach((tl, i) => {
    const r = Math.floor(i / 2), c = i % 2, last = i === list.length - 1 && list.length % 2 === 1;
    const k = tl.grow ?? 1; if (k < .02) return;
    const x = last ? 540 - cw / 2 : 24 + c * (cw + gap), y = TOP + r * (rh + gap);
    reset(); push(); translate(x + cw / 2, y + rh / 2); scale(k); translate(-cw / 2, -rh / 2);
    callTile(0, 0, cw, rh, tl, t);
    pop();
  });
}
// speaker view: one big tile + a strip of thumbnails
function speaker(t, main, thumbs) {
  reset(); callTile(24, TOP, 1032, 820, { ...main, zoom: (main.zoom ?? 1) * .82 }, t);
  const n = thumbs.length, gap = 12, tw = (1032 - gap * (n - 1)) / n;
  thumbs.forEach((tl, i) => { reset(); callTile(24 + i * (tw + gap), TOP + 836, tw, BOT - TOP - 836, { ...tl, talking: false }, t); });
}
function toast(t) {
  if (t < T.join || t >= 14.2) return;
  const k = back(clamp((t - T.join) / .22), 1.8) * (1 - ss(seg(t, 13.9, 14.2)));
  reset(); push(); translate(540, 300); scale(k);
  shape(rr(-340, -40, 680, 80, 34), { fill: '#fff8e8', lw: 6 });
  shape(ell(-292, 0, 26, 26, 18), { fill: PAL2.navy, lw: 4 });
  text('H', -292, 2, { font: '800 28px "Baloo 2"', fill: '#fff' });
  text('Hikmet toplantıya katıldı', 24, 2, { font: '800 42px "Baloo 2"', fill: INK });
  pop();
}

// —— the office (hybrid day): analysts side by side, developers at the facing desk; everyone joins the call from a laptop ——
function laptop(x, f) {
  push(); translate(x, STAGE.desk); scale(f, 1);
  shape(rr(-70, -12, 130, 14, 5), { fill: '#c9cdd6', lw: 5 });
  push(); translate(50, -8); rotate(-.22); shape(rr(-10, -150, 18, 150, 6), { fill: '#9aa1b0', lw: 5 }); dot(0, -84, 7, '#7b3fe4'); pop();
  pop();
}
function headset(x, s, f) {
  push(); translate(x, F); scale(s * f, s);
  stroke(arc(10, -576, 100, 84, Math.PI * 1.05, Math.PI * 1.95, 16), 10, { line: '#3a3550' });
  shape(ell(-80, -520, 18, 26, 14), { fill: '#3a3550', lw: 4 });
  stroke([[-78, -496], [-40, -466], [24, -452]], 5, { line: '#3a3550' }); dot(26, -452, 7, '#3a3550');
  pop();
}
const SH = {};
SH.office = (t, tq) => {
  cam(640, 430, lerp(.8, .83, seg(t, 0, 3.5)));
  Wd.office(t, { board: 1 });
  const m = talk('MİRA', t), wave = tq < 1.4;
  analyst2({ x: STAGE.ana, y: F, s: 1, face: 1, t, look: [.6, .2], brow: 0, mouth: { o: .15, w: 1, sm: .7 }, blink: blinkEvery(t, 37, 5) });
  mira({ x: STAGE.mira, y: F, s: 1, face: 1, t, mood: 'happy', look: [.6, .2], mouth: m.talking ? { o: m.o * 1.1, w: m.w, sm: .6 } : undefined, armR: wave ? { h: [80 + Math.sin(tq * 16) * 16, -120], bend: 40 } : { h: [14, 174], bend: 14 } });
  dev2({ x: STAGE.dev2, y: F, s: 1, face: -1, t, lid: .5, look: [.4, .3], mouth: { o: 0, w: 1, sm: -.1 } });
  doruk({ x: STAGE.dev, y: F, s: 1, face: -1, t, lid: .55, look: [.4, .3], holdR: 'mug', armR: { h: [40, 100], bend: 44 }, mouth: { o: 0, w: 1, sm: -.3 } });
  for (const [x, f] of [[STAGE.ana, 1], [STAGE.mira, 1], [STAGE.dev, -1], [STAGE.dev2, -1]]) headset(x + 26 * f, 1, f);
  // the facing desks
  shape(rect(40, STAGE.desk, 1200, 24), { fill: '#c89c64', lw: 7 });
  shape(rect(60, STAGE.desk + 24, 1160, 400), { fill: '#a87f4d', lw: 7, shade: () => stroke([[640, STAGE.desk + 24], [640, STAGE.desk + 424]], 6) });
  for (const [x, f] of [[STAGE.ana + 120, 1], [STAGE.mira + 130, 1], [STAGE.dev - 130, -1], [STAGE.dev2 - 120, -1]]) laptop(x, f);
  [['SELİN', STAGE.ana], ['MİRA', STAGE.mira], ['KEREM', STAGE.dev], ['ORKUN', STAGE.dev2]].forEach(([s, x], i) => {
    const k = back(clamp((t - .3 - i * .1) / .2), 2); if (k <= 0) return;
    push(); translate(x, STAGE.desk + 60); scale(k);
    g.font = '800 38px "Baloo 2"'; const w = g.measureText(s).width + 30;
    shape(rr(-w / 2, -32, w, 64, 20), { fill: s === 'MİRA' ? MP.card : '#fff8e8', lw: 6 });
    text(s, 0, 2, { font: '800 38px "Baloo 2"', fill: s === 'MİRA' ? '#fff' : INK });
    pop();
  });
};
const ORDER = ['MIRA', 'ANA', 'DEV', 'DEV2', 'TEST', 'TEST2'];
const pick = (P, ks) => ks.map(k => P[k]);
SH.gallery = t => { chrome(t); gallery(t, pick(people(t), ORDER)); };
SH.spkT = t => { chrome(t); const P = people(t); speaker(t, P.TEST, pick(P, ['MIRA', 'ANA', 'DEV', 'DEV2', 'TEST2'])); };
SH.spkD = (t, tq) => {
  chrome(t);
  const up = ss(seg(tq, T.sip[0] + .1, T.sip[0] + .3)), dn = ss(seg(tq, 10.3, 10.55)), k = up * (1 - dn);
  const P = people(t, { dev: { look: [-.3, 0], lid: .65, armR: { h: [lerp(40, 4, k), lerp(100, -46, k)], bend: lerp(44, 30, k) }, headTilt: .06 - k * .08, mouth: { o: talk('YAZILIMCI', t).o, w: k > .5 ? .5 : 1, sm: -.3 } } });
  speaker(t, P.DEV, pick(P, ['MIRA', 'ANA', 'DEV2', 'TEST', 'TEST2']));
};
SH.join = t => {
  chrome(t);
  const sh = t > T.join;
  const P = people(t, { mira: { eyeS: sh ? 1.12 : 1, mouth: sh ? { o: .25, w: .8, sm: .5 } : undefined }, dev: { lid: sh ? .35 : .55, brow: sh ? .4 : 0 }, ana: { mouth: { o: sh ? .3 : 0, w: .8, sm: 0 } }, test: { brow: sh ? .6 : 0 } });
  gallery(t, [...pick(P, ORDER), P.PO]);
  toast(t);
};
SH.spkM1 = (t, tq) => {
  chrome(t);
  const fz = tq >= T.freeze;
  const P = people(t, { mira: fz ? { mood: 'angry', look: [.5, -.2], nerv: .25, mouth: { o: .1, w: 1.1, sm: .5 }, lid: Math.floor(t * 12) % 7 === 0 ? .3 : .15 } : { look: [.5, -.2], mouth: { o: 0, w: 1, sm: .7 } } });
  speaker(t, P.MIRA, pick(P, ['ANA', 'DEV', 'DEV2', 'TEST', 'TEST2', 'PO']));
};
SH.spkD3 = t => { chrome(t); const P = people(t, { dev: { look: [-.3, -.1], lid: .72 } }); speaker(t, P.DEV, pick(P, ['MIRA', 'ANA', 'DEV2', 'TEST', 'TEST2', 'PO'])); };
SH.spkM2 = t => {
  chrome(t);
  const m = talk('MİRA', t);
  const P = people(t, { mira: { mood: 'angry', nerv: .3, look: [.4, -.2], lid: .1, mouth: { o: m.o * .9, w: m.w * 1.15, sm: .8 } } });   // anger behind a polite smile
  speaker(t, P.MIRA, pick(P, ['ANA', 'DEV', 'DEV2', 'TEST', 'TEST2', 'PO']));
};
SH.spkPO = t => { chrome(t); const P = people(t); speaker(t, P.PO, pick(P, ['MIRA', 'ANA', 'DEV', 'DEV2', 'TEST', 'TEST2'])); };
SH.lapse = (t, tq) => {
  chrome(t);
  const sad = tq >= T.sad, droop = seg(t, 22.3, 25.6);
  const P = people(t, {
    mira: sad ? { mood: 'sad', look: [0, .6] } : { mood: 'angry', look: [.3, -.2], nerv: .4 },
    ana: { look: [.5, 0], brow: 1, mouth: { o: 0, w: .8, sm: -.2 } },
    dev: { lid: lerp(.6, 1, droop), look: [0, .5], holdR: null, armR: { h: [16, 168], bend: 16 } },
    dev2: { lid: .8, closed: droop > .4, headTilt: .15 * droop },
  });
  const off = (k, i, ini) => t >= T.camOff[i] ? { ...P[k], off: true, initial: ini, offCol: [PAL.hood, '#6b4fa8', PAL2.zlan][i] } : P[k];
  speaker(t, { ...P.PO, label: 'HİKMET · konuşuyor' }, [P.MIRA, P.ANA, off('DEV', 0, 'K'), off('DEV2', 1, 'O'), { ...P.TEST, lost: t >= T.lost }, off('TEST2', 2, 'A')]);
  // a private chat from her friend
  const k = back(clamp((t - T.chat) / .25), 1.8);
  if (k > 0) {
    reset(); push(); translate(700, 960); scale(k);
    shape(rr(-320, -70, 640, 140, 24), { fill: '#fff8e8', lw: 6 });
    text('SELİN (özel)', -296, -32, { font: '800 30px "Baloo 2"', fill: '#5a4f6e', align: 'left' });
    text('Dayan kanka!', -296, 22, { font: '800 50px "Baloo 2"', fill: INK, align: 'left' });
    pop();
  }
};
SH.sad = t => {
  chrome(t);
  const P = people(t, { mira: { mood: 'sad', look: [.1, .5], sq: .97 } });
  speaker(t, { ...P.MIRA, zoom: .72 }, [P.ANA, { ...P.DEV, off: true, initial: 'K', offCol: PAL.hood }, { ...P.DEV2, off: true, initial: 'O', offCol: '#6b4fa8' }, { ...P.TEST, lost: true }, { ...P.TEST2, off: true, initial: 'A', offCol: PAL2.zlan }, P.PO]);
};
// the lesson: Mira shares a slide with the correct Daily Scrum (Scrum Guide 2020)
const BUL = [['Daily = geliştiricilerin 15 dk’sı', '#ff8270'], ['Amaç: sprint hedefi + günün planı', '#2ec4b6'], ['PO katılabilir, yeni iş açılmaz', PAL2.navy], ['Yeni istek → Product Backlog', PAL.hood]];
SH.lesson = t => {
  chrome(t, { title: 'Mira ekranını paylaşıyor', share: true });
  const k = back(clamp((t - 27.05) / .3), 1.6);
  reset(); push(); translate(540, TOP + 410); scale(k);
  shape(rr(-516, -410, 1032, 820, 22), { fill: '#fff8e8', lw: 7 });
  fillOnly(rr(-516, -410, 1032, 130, 22), '#3a3550');
  text('DAILY SCRUM · DOĞRUSU', 0, -342, { font: '400 66px "Paytone One"', fill: '#ffc94a' });
  BUL.forEach(([s, col], i) => {
    const y = -200 + i * 128, a = ss(seg(t, T.bullets[i], T.bullets[i] + .25)); if (a <= 0) return;
    g.globalAlpha = a;
    push(); translate(-440, y); scale(back(clamp((t - T.bullets[i]) / .25), 2));
    shape(ell(0, 0, 38, 38, 22), { fill: col, lw: 6 });
    text(String(i + 1), 0, 3, { font: '400 44px "Paytone One"', fill: '#fff' });
    pop();
    text(s, -380, y + 2, { font: '800 52px "Baloo 2"', fill: INK, align: 'left' });
    g.globalAlpha = 1;
  });
  text('Kaynak: Scrum Guide 2020 (scrumguides.org)', -470, 360, { font: '800 26px "Baloo 2"', fill: '#7a6f8e', align: 'left' });
  const ls = back(clamp((t - T.logo) / .3), 2.2);
  if (ls > 0) { push(); translate(292, 290); rotate(-.07); scale(ls); shape(rr(-210, -58, 420, 116, 18), { fill: '#7b3fe4', lw: 6 }); text('KAPSAM DIŞI', 0, -16, { font: '400 50px "Paytone One"', fill: '#ffc94a' }); text('Yazılım Mizahı', 0, 32, { font: '800 32px "Baloo 2"', fill: '#ffffff' }); pop(); }
  pop();
  // Mira's own tile, picture-in-picture, and a reminder beside it
  const P = people(t, { mira: { mood: 'happy', look: [.3, -.1] } });
  reset(); callTile(560, TOP + 846, 496, 360, { ...P.MIRA, zoom: .85 }, t);
  reset(); text('Daily Scrum', 290, TOP + 920, { font: '400 54px "Paytone One"', fill: '#efe6ff' });
  text('15 dk · her gün', 290, TOP + 990, { font: '400 46px VT323', fill: '#c9b8ff' });
  text('aynı saatte', 290, TOP + 1036, { font: '400 46px VT323', fill: '#c9b8ff' });
};

// ———————————————— screen layer ————————————————
// —— event card: which meeting this clip comes from (series rule 11) ——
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
function tag(t) {
  for (const [a, b, l1, l2, bg_, fg] of TAGS) {
    if (t < a || t >= b) continue;
    const n = Math.floor((t - a) * 40), s1 = l1.slice(0, n), s2 = l2.slice(0, Math.max(0, n - l1.length));
    reset();
    push(); translate(50, 170); scale(back(seg(t, a, a + .18), 2.2));
    g.font = '400 50px VT323'; const w1 = Math.max(g.measureText('▶ ' + l1).width, g.measureText(l2).width) + 50;
    shape(rr(0, 0, Math.max(300, w1), 116, 12), { fill: bg_, lw: 7 });
    text('▶ ' + s1 + (n < l1.length && Math.floor(t * 6) % 2 ? '█' : ''), 22, 38, { font: '400 50px VT323', fill: fg, align: 'left' });
    text(s2, 24, 86, { font: '400 44px VT323', fill: fg, align: 'left' });
    pop();
  }
}
const WHO = { 'MİRA': ['MİRA', MP.card], YAZILIMCI: ['KEREM', PAL.hood], 'TESTÇİ': ['AYŞE', PAL2.zlan], PO: ['HİKMET', PAL2.navy] };   // who = role key (voice/mix), shown by name
// subtitles: a line may be split into timed chunks ("subs": [[offset, text], …]); "burn": false keeps it out of the picture (the slide shows it)
const SUBS = [];
for (const [id, t0] of Object.entries(VO)) {
  const L = LINE[id], d = vdur(id), parts = L.subs || [[0, L.sub || L.text]];
  parts.forEach(([o, s], i) => {
    const a = t0 + o, end = i + 1 < parts.length ? t0 + parts[i + 1][0] - .02 : t0 + Math.max(d + .3, .8 + s.length / 18);
    SUBS.push({ id: id + (parts.length > 1 ? '_' + i : ''), t0: a, t1: end, who: L.who, text: s, burn: L.burn !== false });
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
    const lines = wrapSub(s.text), pop_ = back(seg(t, s.t0, s.t0 + .12), 2), [nm, col] = WHO[s.who];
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

const NOSUB = new URLSearchParams(location.search).has('nosub');
// cover mode (?cover=1): the title sits inside the 4:5 / 3:4 crops that Instagram and YouTube show
const COVER = new URLSearchParams(location.search).has('cover');
const COVER_LINES = ["PO Daily'ye", 'davetsiz gelirse…'], COVER_SUB = "Daily Scrum'ın doğrusu sonda";
function cover() {
  reset();
  fillOnly(rect(0, 1150, W, 420), 'rgba(20,14,28,.88)', { boil: 0 });
  COVER_LINES.forEach((l, i) => text(l, 540, 1250 + i * 112, { font: '400 98px "Paytone One"', fill: '#ffc94a', outlineW: 16 }));
  text(COVER_SUB, 540, 1490, { font: '800 46px "Baloo 2"', fill: '#ffffff', outlineW: 10 });
}
// the channel's name, always on screen (top, above the meeting window)
const BRAND = 'Kapsam Dışı · Yazılım Mizahı';
function brand() {
  reset(); g.font = '800 30px "Baloo 2"'; const w = g.measureText(BRAND).width + 44;
  shape(rr(540 - w / 2, 74, w, 50, 25), { fill: 'rgba(26,22,38,.82)', lw: 4, line: '#7b3fe4' });
  text(BRAND, 540, 100, { font: '800 30px "Baloo 2"', fill: '#efe6ff' });
}
function render(t) {
  frame(t);
  screenRect('#000');
  const [, , name] = shotAt(t), tq = q(t);
  SH[name](t, tq);
  tag(t);
  eventCard(t);
  brand();
  if (!NOSUB) subs(t);
  if (COVER) cover();
}

function TEXTS(t) {
  const out = [], name = shotAt(t)[2];
  out.push({ id: 'brand', text: BRAND, x0: 300, y0: 74, x1: 780, y1: 124, pass: true });
  for (const [a, b, l1, l2] of TAGS) if (t >= a && t < b) out.push({ id: 'tag' + a, text: l1 + ' ' + l2, x0: 50, y0: 170, x1: 620, y1: 286 });
  if (t >= EVENT.t0 + .15 && t < EVENT.t1 - .1) {
    out.push({ id: 'evTitle', text: EVENT.title, x0: 60, y0: EVENT.y + 30, x1: 1020, y1: EVENT.y + 110 });
    out.push({ id: 'evDesc', text: EVENT.desc, x0: 120, y0: EVENT.y + 110, x1: 960, y1: EVENT.y + 150 });
    out.push({ id: 'evSprint', text: EVENT.sprint, x0: 60, y0: EVENT.y + 5, x1: 600, y1: EVENT.y + 45, pass: true });
  }
  if (name === 'office') ['SELİN', 'MİRA', 'KEREM', 'ORKUN'].forEach((s, i) => { if (t >= .3 + i * .1) out.push({ id: 'role' + i, text: s, x0: 60 + i * 240, y0: 1010, x1: 280 + i * 240, y1: 1090 }); });
  if (name !== 'office') out.push({ id: 'ui', text: 'toplantı arayüzü: başlık, süre, kare adları', x0: 24, y0: 150, x1: 1056, y1: 1290, pass: true });
  if (t >= T.join && t < 14.05) out.push({ id: 'toast', text: 'Hikmet toplantıya katıldı', x0: 200, y0: 260, x1: 880, y1: 340 });
  if (name === 'lapse' && t >= T.chat + .1) out.push({ id: 'chat', text: 'SELİN (özel) Dayan kanka!', x0: 380, y0: 890, x1: 1020, y1: 1030 });
  if ((name === 'lapse' || name === 'sad') && t >= T.lost) out.push({ id: 'lost', text: 'Bağlantı koptu…', x0: 600, y0: 1110, x1: 800, y1: 1330, pass: true });
  if (name === 'lesson') {
    if (t >= 27.3) out.push({ id: 'les0', text: 'DAILY SCRUM · DOĞRUSU', x0: 30, y0: 270, x1: 1050, y1: 400 });
    T.bullets.forEach((a, i) => { if (t >= a + .15) out.push({ id: 'les' + (i + 1), text: BUL[i][0], x0: 40, y0: 420 + i * 128, x1: 1040, y1: 520 + i * 128 }); });
    if (t >= 27.3) out.push({ id: 'src', text: 'Kaynak: Scrum Guide 2020 (scrumguides.org)', x0: 60, y0: 1020, x1: 610, y1: 1055 });
    if (t >= 27.3) out.push({ id: 'pip', text: 'Daily Scrum 15 dk · her gün aynı saatte', x0: 60, y0: 1150, x1: 540, y1: 1330 });
    if (t >= T.logo + .2) out.push({ id: 'logo', text: 'KAPSAM DIŞI Yazılım Mizahı', x0: 620, y0: 880, x1: 1060, y1: 1030 });
  }
  return out;
}

function events() {
  const ev = [], add = (type, t, o = {}) => ev.push({ type, t: +t.toFixed(3), ...o });
  for (const [id, t0] of Object.entries(VO)) add('vo', t0, { id });
  for (const c of CUES) add('cue', c.t0, c);
  for (const [a, b] of SILENCE) add('silence', a, { d: b - a });
  add('amb', 0, { w: 'office', d: 27.1 });
  add('popIn', .15, { v: .6 }); [0, 1, 2, 3].forEach(i => add('popIn', .3 + i * .1, { v: .35 }));
  add('whoosh', 3.5, { v: .35 });
  add('slurp', T.sip[0] + .1, { d: .55 });
  add('recordScratch', T.scratch); add('ding', T.join, { v: .7 });
  add('portalOpen', T.tileIn[0], { v: .55 }); add('portalClose', T.tileIn[1] + .5, { v: .4 });
  add('clockRace', 22.35, { d: 3.2, v: .8 });
  add('blip', T.chat, { v: .6 }); T.camOff.forEach(a => add('blip', a, { v: .45 })); add('blip', T.lost, { v: .4 });
  add('sigh', T.sigh, { v: .8 });
  add('whoosh', 27.0, { v: .5 }); add('popIn', 27.1);
  T.bullets.forEach(a => add('popIn', a, { v: .6 }));
  add('slam', T.logo, { v: .45 });
  return ev.sort((a, b) => a.t - b.t);
}

window.render = render; window.DUR = DUR; window.EV = events(); window.SUBS = SUBS; window.TEXTS = TEXTS;
for (const f of [SUB_FONT, '400 60px "Paytone One"', '400 40px VT323']) await document.fonts.load(f);
for (const f of ['800 30px "Baloo 2"', '400 60px "Paytone One"', '400 40px VT323']) await document.fonts.load(f, 'ğüşıöçİĞÜŞÖÇ→’');
render(parseFloat(new URLSearchParams(location.search).get('t') ?? '5.5'));
window.READY = true;
