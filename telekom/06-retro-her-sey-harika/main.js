// Kapsam Dışı · 06: Retro: Her Şey Harikaydı — Sci-Fi Sitcom Toon, vertical 1080×1920
// Sprint Retrospective on a Start / Stop / Continue board (an online retro tool, no brand). The delivery manager joins "just to listen";
// everyone writes "all great" under Continue, while one Stop card has been there for four sprints. Mira thanks him and explains the retro
// is the team's safe space; once he leaves the cards pour in; dot voting; the top Start item gets an owner and goes into Sprint 23.
// Lesson (Scrum Guide 2020 · Sprint Retrospective; N. Kerth, Prime Directive). Smooth camera: offscreen buffers, eased keyframes, dissolves.
import { clamp, lerp, seg, ss, back, hash } from '/core/lib.js';
import { W, H, INK, init, frame, g, push, pop, translate, rotate, scale, shape, fillOnly, stroke, ell, rr, rect, dot, text, screenRect, reset } from './toon.js';
import { doruk, PAL } from './chars.js';
import { mira, MP } from './mira.js';
import { ayse, hikmet, withPal, PAL2, callTile } from './cast2.js';
import { DUR, q, VO, SHOTS, shotAt, shotIndex, EVENT, T, CLOCK, CUES, SILENCE, MEETING, BOARD_CAM } from './story.js';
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
const mmss = m => String(Math.floor(m)).padStart(2, '0') + ':' + String(Math.floor((m % 1) * 60)).padStart(2, '0');

// —— cast ——
const hik = P => hikmet({ badge: { col: PAL2.xtel, line1: 'ÜRÜN', line2: 'PO' }, ...P });
const TARIK_PAL = { navy: '#4a4d57', navyS: '#393b44', lime: '#f6f3ea', limeS: '#d9d4c7', hairK: '#a7a4a0', skinK: '#e9bc98', skinKs: '#cf9d78', shoeK: '#2b2b33' };
const tarik = P => withPal([[PAL2, TARIK_PAL]], () => hikmet({ badge: { col: PAL2.ylan, line1: 'YAZILIM', line2: 'MÜDÜR' }, ...P }));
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
const tense = t => t >= T.tarik && t < T.leave;   // while the manager is in the call, the team freezes in polite smiles
function people(t, o = {}) {
  const ay = talk('AYŞE', t), kt = talk('KEREM', t).talking, fz = tense(t);
  const kerBase = { holdR: 'mug', armR: { h: [40, 100], bend: 44 }, ...(fz && !kt ? { lid: .15, mouth: { o: .04, w: 1.25, sm: .9 }, look: [.4, -.2] } : {}) };
  const ayFrozen = fz && !ay.talking ? { mouth: { o: .04, w: 1.2, sm: .8 }, brow: .9, sweat: (t * .8) % 1 } : {};
  return {
    MIRA: { label: 'MİRA · Analist / SM', short: 'MİRA', draw: mira, home: 'office', zoom: .9, talking: talk('MİRA', t).talking, muted: !talk('MİRA', t).talking, P: mP(t, o.mira) },
    HIK: { label: 'HİKMET · Product Owner', short: 'HİKMET', draw: hik, home: 'window', wall: '#f1dcc0', talking: false, muted: true, P: kP('HİKMET', t, o.hik, { smileEyes: fz ? .1 : .5, ...(fz ? { mouth: { o: .05, w: 1, sm: .2 } } : {}) }) },
    KER: { label: 'KEREM · Yazılımcı', short: 'KEREM', draw: doruk, home: 'office', wall: '#d6cfbd', talking: kt, muted: !kt, P: dP('KEREM', t, o.ker, kerBase) },
    AYSE: { label: 'AYŞE · Testçi', short: 'AYŞE', draw: ayse, home: 'shelf', wall: '#d8cfe8', talking: ay.talking, muted: !ay.talking, P: { look: [.2, -.1], mouth: { o: ay.o, w: ay.w, sm: ay.talking ? .1 : .2 }, brow: ay.talking ? .9 : 0, blink: blinkEvery(t, 37, 9), headTilt: ay.talking ? -.08 : 0, ...ayFrozen, ...(o.ayse || {}) } },
    TAR: { label: 'TARIK BEY · Delivery Müdürü', short: 'TARIK BEY', draw: tarik, home: 'window', wall: '#e4e6ee', talking: talk('TARIK', t).talking, muted: !talk('TARIK', t).talking, P: kP('TARIK', t, o.tar, { smileEyes: .6, brow: .2 }) },
  };
}
const team = t => t >= T.tarik && t < T.left ? ['MIRA', 'HIK', 'KER', 'AYSE', 'TAR'] : ['MIRA', 'HIK', 'KER', 'AYSE'];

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

// ———————————————— the retro board (an online retro tool: Start / Stop / Continue) ————————————————
const COLS = [['START', 'Başlayalım', '#2e9e4f'], ['STOP', 'Bırakalım', '#e8463c'], ['CONTINUE', 'Sürdürelim', '#2a62c9']];
const BX = [44, 380, 716], CW = 320, BY = TOP + 165;
// cards: column, text lines, time it lands (-1 = already there), votes at the dot vote
const CARDS = [
  { c: 2, l: ['Daily 15 dk’da', 'bitiyor'], t: -1, v: 1 },
  { c: 1, l: ['Test ortamı çökünce', 'yeniden başlatıp', 'geçmek'], t: -1, v: 2, old: true },
  { c: 2, l: ['Her şey harika'], t: T.cardK, v: 0 },
  { c: 2, l: ['Sorun yok,', 'aynen devam'], t: T.cardA, v: 0 },
  { c: 1, l: ['Akşam 6’da deploy'], t: T.rain[0], v: 1 },
  { c: 1, l: ['Code review’ı', '2 gün bekletmek'], t: T.rain[3], v: 2 },
  { c: 0, l: ['Test ortamına izleme', 've otomatik', 'yeniden başlatma'], t: T.rain[1], v: 5, win: true },
  { c: 0, l: ['Günlük code', 'review saati'], t: T.rain[2], v: 3 },
  { c: 0, l: ['Retro aksiyonuna', 'sahip atansın'], t: T.rain[4], v: 1 },
];
const cardH = cd => 44 + cd.l.length * 34 + (cd.old ? 46 : 0) + (cd.win ? 92 : 0) + 30;   // the winner keeps room for its owner stamp
function layout() {   // y of each card in its column (by landing order)
  const y = [BY + 170, BY + 170, BY + 170], out = [];
  for (const cd of [...CARDS].sort((a, b) => a.t - b.t)) { out.push([cd, y[cd.c]]); y[cd.c] += cardH(cd) + 14; }
  return out;
}
const LAYOUT = layout();
function card(cd, y0, t) {
  const x = BX[cd.c], col = COLS[cd.c][2];
  let k = 1, dy = 0, rot = 0;
  if (cd.t >= 0) { k = clamp((t - cd.t) / .35); if (k <= 0) return; const e = back(k, 1.6); dy = (1 - e) * -260; rot = (1 - k) * (hash(cd.t) - .5) * .5; }
  const h = cardH(cd), win = cd.win && t >= T.winner;
  push(); translate(x + CW / 2, y0 + h / 2 + dy); rotate(rot); translate(-CW / 2, -h / 2);
  if (win) shape(rr(-8, -8, CW + 16, h + 16, 20), { fill: 'rgba(46,158,79,.25)', lw: 0, stroke: false });
  shape(rr(0, 0, CW, h, 14), { fill: '#ffffff', lw: win ? 8 : 5, line: win ? '#2e9e4f' : INK });
  fillOnly(rr(4, 4, 12, h - 8, 6), col, { boil: .1 });
  cd.l.forEach((s, i) => text(s, 30, 40 + i * 34, { font: '800 28px "Baloo 2"', fill: INK, align: 'left' }));
  if (cd.old) ['S19', 'S20', 'S21', 'S22'].forEach((s, i) => { const a = back(seg(t, T.stamps[i], T.stamps[i] + .2), 2.4); if (a <= 0) return;
    push(); translate(62 + i * 66, 44 + cd.l.length * 34 + 14); rotate((i % 2 ? .12 : -.1)); scale(a);
    shape(rr(-30, -18, 60, 36, 8), { fill: '#fff3f0', lw: 4, line: '#c0392b' }); text(s, 0, 2, { font: '400 24px "Paytone One"', fill: '#c0392b' }); pop(); });
  // dot votes
  const nv = Math.min(cd.v, Math.max(0, Math.floor((t - T.vote0) / ((T.vote1 - T.vote0) / 5)) + 1)) * (t >= T.vote0 ? 1 : 0);
  for (let i = 0; i < nv; i++) dot(CW - 24 - i * 24, h - 20, 9, '#7b3fe4');
  pop();
}
function boardShot(t) {
  chrome(t, { title: 'Mira ekranını paylaşıyor', share: true });
  reset();
  const x = 24, y = TOP, w = 1032, h = 820;
  shape(rr(x, y, w, h, 18), { fill: '#f4f1ea', lw: 6 });
  fillOnly(rr(x + 6, y + 6, w - 12, 64, 14), '#ddd6c8', { boil: .1 });
  for (const [i, c] of [[0, '#e8463c'], [1, '#ffc94a'], [2, '#4fd06a']]) dot(x + 40 + i * 30, y + 38, 10, c);
  shape(rr(x + 150, y + 16, 560, 44, 22), { fill: '#ffffff', lw: 3 });
  text('retro panosu · Sprint 22', x + 176, y + 39, { font: '800 26px "Baloo 2"', fill: '#7a6f8e', align: 'left' });
  // board toolbar
  text('Sprint 22 Retro', x + 24, y + 112, { font: '400 40px "Paytone One"', fill: INK, align: 'left' });
  chip(x + 400, y + 112, 'Oy hakkı: 3', '#7b3fe4', '#fff', 26);
  const left = Math.max(0, 300 - (t - T.board) * 6);
  shape(rr(x + w - 200, y + 86, 176, 52, 14), { fill: '#3a3550', lw: 4 });
  text('⏱ ' + mmss(left / 60), x + w - 112, y + 113, { font: '400 44px VT323', fill: '#ffe14d' });
  COLS.forEach(([en, tr, col], i) => {
    const cx = BX[i];
    shape(rr(cx, BY, CW, 92, 16), { fill: col, lw: 5 });
    text(en, cx + CW / 2, BY + 36, { font: '400 40px "Paytone One"', fill: '#fff' });
    text(tr, cx + CW / 2, BY + 74, { font: '800 26px "Baloo 2"', fill: '#ffffffd0' });
    shape(rr(cx, BY + 104, CW, 50, 14), { fill: '#ece7dc', lw: 3, line: '#b8b0a0' });
    text('+ Kart ekle', cx + CW / 2, BY + 130, { font: '800 26px "Baloo 2"', fill: '#7a6f8e' });
  });
  for (const [cd, y0] of LAYOUT) card(cd, y0, t);
  // the owner stamp on the winning card
  const wl = LAYOUT.find(([cd]) => cd.win);
  reset(); stamp(BX[0] + CW / 2 - 12, wl[1] + 44 + wl[0].l.length * 34 + 44, ['SAHİP: KEREM', 'SPRINT 23'], T.owner, t, '#7b3fe4', 30, -.06);
  const P = people(t, { mira: { mood: t >= T.vote0 ? 'happy' : 'neutral' } });
  thumbRow(t, P);
}

// ———————————————— shots ————————————————
const SH = {};
SH.open = t => { chrome(t); const P = people(t); gallery(t, ['MIRA', 'HIK', 'KER', 'AYSE'].map(k => P[k])); };
SH.board = boardShot;
// the manager joins "just to listen" — with a notebook
function notebook(t) {
  return (x, y, w, h) => {
    const k = back(seg(t, T.book, T.book + .3), 1.8); if (k <= 0) return;
    push(); translate(x + w * .78, y + h * .62); rotate(-.1); scale(k);
    shape(rr(-150, -110, 300, 220, 12), { fill: '#6b3e1f', lw: 7 });
    shape(rr(-132, -94, 264, 188, 8), { fill: '#fdf8ea', lw: 4 });
    text('PERFORMANS', 0, -50, { font: '400 36px "Paytone One"', fill: '#c0392b' });
    text('NOTLARI', 0, -8, { font: '400 36px "Paytone One"', fill: '#c0392b' });
    for (let i = 0; i < 3; i++) { const u = clamp((t - T.book - .4 - i * .4) / .4); if (u > 0) stroke([[-100, 34 + i * 22], [-100 + 200 * u, 34 + i * 22 + Math.sin(i) * 3]], 4, { line: '#3a3550' }); }
    pop();
  };
}
SH.spkT = t => {
  chrome(t);
  const P = people(t);
  const main = { ...P.TAR, k: back(seg(t, T.tarik, T.tarik + .3), 1.4), over: notebook(t), cx: .36 };
  speaker(t, main, ['MIRA', 'HIK', 'KER', 'AYSE'].map(k => P[k]));
};
SH.spkM = t => spk(t, 'MIRA', { mira: { mood: 'neutral', look: [.45, -.05] }, tar: t > VO.m2 + 2.5 ? { smileEyes: 0, brow: .9, mouth: { o: .1, w: .9, sm: -.1 } } : {} });
SH.leave = t => {
  chrome(t);
  const P = people(t, { tar: t >= T.left ? {} : {} });
  const tar = t >= T.left ? { ...P.TAR, off: true, offCol: '#5a4f6e', label: 'TARIK BEY · ayrıldı', short: 'Ayrıldı', talking: false, muted: true } : P.TAR;
  const relief = t >= T.left + .3 ? { lid: 1, closed: true } : {};
  const P2 = t >= T.left + .3 ? people(t, { ker: { lid: .9, mouth: { o: .5, w: .7, sm: .2 } }, ayse: { closed: true, mouth: { o: .4, w: .7, sm: .4 } }, mira: { mood: 'happy', closed: true }, hik: { smileEyes: .8, ...relief } }) : P;
  gallery(t, [P2.MIRA, P2.HIK, P2.KER, P2.AYSE, tar]);
};

// —— the lesson ——
const BUL = [['Retro Scrum ekibinindir', '#2ec4b6'], ['Süreç, araçlar, DoD incelenir', '#e8463c'], ['Sahibi belli aksiyon → sprint', PAL2.navy]];
const LESSON_TITLE = 'RETRO EKİBİNDİR';
const SRC = 'Kaynak: Scrum Guide 2020 · N. Kerth (2001)';
const PIP = ['Herkes, bildiği', 've elindekiyle', 'en iyisini yaptı.'];
SH.lesson = t => {
  chrome(t, { title: 'Mira ekranını paylaşıyor', share: true });
  const k = back(clamp((t - T.lesson - .05) / .3), 1.6);
  reset(); push(); translate(540, TOP + 410); scale(k);
  shape(rr(-516, -410, 1032, 820, 22), { fill: '#fff8e8', lw: 7 });
  fillOnly(rr(-516, -410, 1032, 130, 22), '#3a3550');
  text(LESSON_TITLE, 0, -342, { font: '400 66px "Paytone One"', fill: '#ffc94a' });
  BUL.forEach(([s, col], i) => {
    const yy = -180 + i * 150, a = ss(seg(t, T.bullets[i], T.bullets[i] + .25)); if (a <= 0) return;
    g.globalAlpha = a;
    push(); translate(-440, yy); scale(back(clamp((t - T.bullets[i]) / .25), 2));
    shape(ell(0, 0, 40, 40, 22), { fill: col, lw: 6 });
    text(String(i + 1), 0, 3, { font: '400 46px "Paytone One"', fill: '#fff' });
    pop();
    text(s, -376, yy + 2, { font: '800 46px "Baloo 2"', fill: INK, align: 'left' });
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
  if (name === 'board') { const [, z, cx, cy] = keyed(BOARD_CAM, t); return { z, c: [cx, cy], s: [540, 700] }; }
  switch (name) {
    case 'lesson': return { z: 1 + .025 * u, c: [540, 600], s: [540, 600] };
    case 'outro': return { z: 1 + .04 * u, c: [540, 700], s: [540, 700] };
    case 'open': return { z: 1.05 - .05 * ss(seg(t, a, a + 2.5)), c: [540, 780], s: [540, 780] };
    case 'leave': return { z: 1 + .03 * u, c: [540, 780], s: [540, 780] };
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
const WHO = { 'MİRA': ['MİRA', MP.card], 'HİKMET': ['HİKMET', PAL2.navy], KEREM: ['KEREM', '#2f6b55'], 'AYŞE': ['AYŞE', PAL2.zlan], TARIK: ['TARIK BEY', TARIK_PAL.navy] };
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
const COVER_LINES = ['Her şey', 'harikaydı… (değildi)'], COVER_SUB = 'Retroda kim olmalı? Doğrusu sonda';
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
  out.push({ id: 'ui', text: 'arayüz: başlık, süre, kare adları', x0: 24, y0: 150, x1: 1056, y1: 1290, pass: true });
  if (t >= EVENT.t0 + .15 && t < EVENT.t1 - .1) {
    out.push({ id: 'evTitle', text: EVENT.title, x0: 60, y0: EVENT.y + 30, x1: 1020, y1: EVENT.y + 110 });
    out.push({ id: 'evDesc', text: EVENT.desc, x0: 120, y0: EVENT.y + 110, x1: 960, y1: EVENT.y + 150 });
    out.push({ id: 'evSprint', text: EVENT.sprint, x0: 60, y0: EVENT.y + 5, x1: 600, y1: EVENT.y + 45, pass: true });
  }
  if (name === 'board') {
    out.push({ id: 'cols', text: 'START Başlayalım STOP Bırakalım CONTINUE Sürdürelim', x0: 44, y0: 435, x1: 1036, y1: 530, pass: true });   // column heads: on screen for 25 s in total, named in Mira's first line
    for (const [cd, y0] of LAYOUT) {
      if (cd.t >= 0 && t < cd.t + .15) continue;
      const key = cd.win || (cd.old && t >= 8.7) || cd.t === T.cardK || cd.t === T.cardA;   // the old Stop card is read when the camera stops on it
      out.push({ id: 'card' + CARDS.indexOf(cd), text: cd.l.join(' '), x0: BX[cd.c], y0, x1: BX[cd.c] + CW, y1: y0 + cardH(cd), pass: !key });   // background cards are atmosphere; the story cards are timed
    }
    if (t >= T.owner + .15) out.push({ id: 'owner', text: 'SAHİP: KEREM SPRINT 23', x0: 200, y0: 700, x1: 600, y1: 830, pass: true });   // Kerem says it aloud (subtitle)
  }
  if (name === 'spkT' && t >= T.book + .15) out.push({ id: 'book', text: 'PERFORMANS NOTLARI', x0: 650, y0: 660, x1: 1000, y1: 880 });
  if (name === 'leave' && t >= T.left + .15) out.push({ id: 'left', text: 'TARIK BEY · ayrıldı', x0: 30, y0: 1230, x1: 520, y1: 1285, pass: true });
  if (name === 'lesson') {
    if (t >= T.lesson + .3) out.push({ id: 'les0', text: LESSON_TITLE, x0: 30, y0: 270, x1: 1050, y1: 400 });
    T.bullets.forEach((a, i) => { if (t >= a + .15) out.push({ id: 'les' + (i + 1), text: BUL[i][0], x0: 40, y0: 460 + i * 150, x1: 1040, y1: 560 + i * 150 }); });
    if (t >= T.lesson + .3) out.push({ id: 'src', text: SRC, x0: 60, y0: 1020, x1: 760, y1: 1055 });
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
  add('amb', 0, { w: 'office', d: T.lesson + .1 });
  add('popIn', .2, { v: .4 });
  for (const s of SHOTS.slice(1)) add('whoosh', s[0], { v: .2 });
  add('blip', T.tarik, { v: .6 }); add('popIn', T.book, { v: .5 });
  for (let i = 0; i < 5; i++) add('tick', T.book + .45 + i * .22, { v: .35 });   // pen scribbles
  add('ooh', VO.t1 + vdur('t1') + .05, { d: 1.2, v: .8, n: 26 });
  add('pop', T.cardK, { v: .45 }); add('pop', T.cardA, { v: .45 });
  T.stamps.forEach((s, i) => add('docThud', s, { v: .35 + i * .08 }));
  add('laugh', T.laugh1, { d: 1.4, v: 1.3, n: 30 });
  add('blip', T.left, { v: .5 }); add('sigh', T.left + .3, { v: .6 });
  add('laugh', T.left + .5, { d: 1.0, v: .7, n: 20 });
  T.rain.forEach((r, i) => { add('whoosh', r - .05, { v: .25 }); add('pop', r + .3, { v: .4 + i * .04 }); });
  add('laugh', T.laugh2, { d: 1.5, v: 1.3, n: 32 });
  for (let i = 0; i < 6; i++) add('blip', T.vote0 + i * (T.vote1 - T.vote0) / 6, { v: .3 });
  add('ding', T.winner, { v: .5 });
  add('docThud', T.owner, { v: .75 });
  add('applause', T.applause, { d: 1.4, v: 1.4 });
  add('whooshBig', T.lesson, { v: .55 }); add('popIn', T.lesson + .1);
  T.bullets.forEach(a => add('popIn', a, { v: .55 }));
  add('whoosh', T.outro, { v: .35 }); add('slam', T.outro + .1, { v: .45 });
  add('applause', VO.m5 + 1.5, { d: DUR - VO.m5 - 1.5, v: 1.1 });
  return ev.sort((a, b) => a.t - b.t);
}

window.render = render; window.DUR = DUR; window.EV = events(); window.SUBS = SUBS; window.TEXTS = TEXTS;
for (const f of [SUB_FONT, '400 60px "Paytone One"', '400 40px VT323']) await document.fonts.load(f);
for (const f of ['800 30px "Baloo 2"', '400 60px "Paytone One"', '400 40px VT323']) await document.fonts.load(f, 'ğüşıöçİĞÜŞÖÇ→’✓★↑…·⏱');
render(parseFloat(new URLSearchParams(location.search).get('t') ?? '5.5'));
window.READY = true;
