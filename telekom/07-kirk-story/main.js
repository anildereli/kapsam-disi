// Kapsam Dışı · 07: 2 Yazılımcıya 40 Story — Sci-Fi Sitcom Toon, vertical 1080×1920
// Sprint Planning on an open Product Backlog (an online backlog tool, no brand). Only the Scrum team is in the call (series rule 17).
// The Product Owner brings "orders from above": all forty items before New Year — "and AI writes the code now!". The developers
// separate what AI speeds up from what it doesn't; Kerem's leave was never in the capacity. Mira goes back to "why": the review items,
// the New Year campaign, one Sprint Goal; Orkun picks seven items within capacity (+AI). Commitment is the goal, not forty items.
// Lesson (Scrum Guide 2020 · Sprint Planning, Sprint Goal; DORA 2024–2025). Smooth camera: offscreen buffers, eased keyframes, dissolves.
import { clamp, lerp, seg, ss, back, hash } from '/core/lib.js';
import { W, H, INK, init, frame, g, push, pop, translate, rotate, scale, shape, fillOnly, stroke, ell, rr, rect, dot, text, screenRect, reset } from './toon.js';
import { doruk, PAL, sweat } from './chars.js';
import { mira, MP } from './mira.js';
import { ayse, hikmet, withPal, PAL2, callTile } from './cast2.js';
import { DUR, q, VO, SHOTS, shotAt, shotIndex, EVENT, T, CLOCK, CUES, SILENCE, MEETING, BACK_CAM } from './story.js';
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
const hik = P => hikmet({ badge: { col: PAL2.xtel, line1: 'PRODUCT', line2: 'OWNER' }, ...P });
const dev2 = P => withPal([[PAL, { hood: '#6b4fa8', hoodS: '#553c8a', skinD: '#e8b48e', skinDs: '#c99470', stub: '#d9a27c', hairD: '#5a3a26', phones: '#9ccf3c', phonesS: '#7eae27' }]], () => doruk(P));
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
  const ay = talk('AYŞE', t), kt = talk('KEREM', t).talking, ot = talk('ORKUN', t).talking, ht = talk('HİKMET', t).talking;
  return {
    MIRA: { label: 'MİRA · Analist / SM', short: 'MİRA', draw: mira, home: 'office', zoom: .9, talking: talk('MİRA', t).talking, muted: !talk('MİRA', t).talking, P: mP(t, o.mira) },
    HIK: { label: 'HİKMET · Product Owner', short: 'HİKMET', draw: hik, home: 'window', wall: '#f1dcc0', talking: ht, muted: !ht, P: kP('HİKMET', t, o.hik, { smileEyes: .5 }) },
    KER: { label: 'KEREM · Yazılımcı', short: 'KEREM', draw: doruk, home: 'office', wall: '#d6cfbd', talking: kt, muted: !kt, P: dP('KEREM', t, o.ker, { holdR: 'mug', armR: { h: [40, 100], bend: 44 } }) },
    ORK: { label: 'ORKUN · Yazılımcı', short: 'ORKUN', draw: dev2, home: 'office', wall: '#d2cbb8', face: -1, cx: .56, talking: ot, muted: !ot, P: dP('ORKUN', t, o.ork, { lid: .5, look: [.3, 0], blink: blinkEvery(t, 43, 7) }) },
    AYSE: { label: 'AYŞE · Testçi', short: 'AYŞE', draw: ayse, home: 'shelf', wall: '#d8cfe8', talking: ay.talking, muted: !ay.talking, P: { look: [.2, -.1], mouth: { o: ay.o, w: ay.w, sm: ay.talking ? .1 : .2 }, brow: ay.talking ? .9 : 0, blink: blinkEvery(t, 37, 9), headTilt: ay.talking ? -.08 : 0, ...(o.ayse || {}) } },
  };
}
const TEAM5 = ['MIRA', 'HIK', 'KER', 'ORK', 'AYSE'];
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

// ———————————————— the Product Backlog (an online backlog tool, no brand) ————————————————
// [title, points, status (H = Hazır, T = Taslak), tag (R = from the Sprint 22 review, X = retro action)]
const ITEMS = [
  ['Yılbaşı kampanya tanımı', 5, 'H', 'R'], ['Kampanyada sepet indirimi', 3, 'H', 'R'], ['Ödeme adımı yük testi', 3, 'H', 'R'],
  ['Tanım değişikliği kuralı', 2, 'H', 'X'], ['Kampanya açılış sayfası', 2, 'H', 'R'], ['Kampanya satış alarmı', 2, 'H', 'R'],
  ['Kampanya bitiş kapanışı', 2, 'H', 'R'], ['Profil sayfası tasarımı', 8, 'H'], ['Karanlık tema', 5, 'H'], ['Bildirim tercihleri', 5, 'H'],
  ['Sipariş geçmişi filtresi', 3, 'T'], ['Logo animasyonu', 3, 'T'], ['Raporlama ekranı', 13, 'T'], ['Çoklu dil desteği', 13, 'T'],
  ['Favori listesi', 5, 'T'], ['Yorum ve puanlama', 5, 'T'], ['Hediye paketi seçeneği', 3, 'T'], ['Canlı destek sohbeti', 13, 'T'],
  ['Fatura PDF tasarımı', 3, 'T'], ['Kampanya arşivi', 3, 'T'], ['Adres defteri', 3, 'T'], ['Sesli arama', 8, 'T'],
  ['Kupon kodu ekranı', 3, 'T'], ['Stok uyarısı', 3, 'T'], ['Sadakat puanları', 5, 'T'], ['Ürün karşılaştırma', 5, 'T'],
  ['Mobil menü yenileme', 3, 'T'], ['Erişilebilirlik iyileştirme', 5, 'T'], ['Toplu sipariş', 5, 'T'], ['Kargo takibi', 3, 'T'],
  ['Hesap silme akışı', 2, 'T'], ['Doğum günü kuponu', 2, 'T'], ['Paylaş butonu', 2, 'T'], ['Ana sayfa vitrini', 8, 'T'],
  ['Arama önerileri', 3, 'T'], ['İade talebi ekranı', 3, 'T'], ['Kullanım analitiği', 3, 'T'], ['Tema rengi seçimi', 2, 'T'],
  ['Eski raporları taşı', 3, 'T'], ['Tüm ekranları yeniden tasarla', 40, 'T'],
];
const TOTAL = ITEMS.reduce((a, it) => a + it[1], 0);   // 212
const PICK = 7, PICK_PTS = ITEMS.slice(0, PICK).reduce((a, it) => a + it[1], 0);   // 19
const PX = 24, PY = TOP, PW = 1032, PH = 820;
const LX = 40, LW = 652, HY = PY + 166, RY0 = PY + 204, RH = 62, LBOT = PY + PH - 14;
const SX = 712, SW = 330;
const GOAL = ['Yılbaşı kampanyası', 'satışa açık'];

const scrollRows = t => {   // how far the list has scrolled (rows)
  const down = ss(seg(t, T.selAll + .25, T.selAll + 2.2)) * (ITEMS.length - 9.4);
  return down * (1 - ss(seg(t, T.clear, T.clear + .8)));
};
const allOn = (i, t) => t >= T.selAll + i * .022 && t < T.clear;
const picked = (i, t) => i < PICK && t >= T.picks[i];
const ticked = (i, t) => allOn(i, t) || picked(i, t);
const load = t => {
  if (t >= T.selAll && t < T.clear) return ITEMS.reduce((a, it, i) => a + (allOn(i, t) ? it[1] : 0), 0);
  return ITEMS.reduce((a, it, i) => a + (picked(i, t) ? it[1] : 0), 0);
};
const capacity = t => t >= T.leave ? 17 : 34;
const aiPts = t => t >= T.ai ? 2 : 0;
function rowY(i, t) {   // the Product Owner swaps rows 8 and 10 when re-ordering the rest
  let r = i;
  const u = ss(seg(t, T.reorder, T.reorder + .6));
  if (i === 9) r = lerp(9, 7, u); else if (i === 7) r = lerp(7, 8, u); else if (i === 8) r = lerp(8, 9, u);
  return RY0 + (r - scrollRows(t)) * RH;
}
function checkbox(x, y, on, s = 1) {
  shape(rr(x - 15 * s, y - 15 * s, 30 * s, 30 * s, 7), { fill: on ? '#2e9e4f' : '#ffffff', lw: 4 });
  if (on) stroke([[x - 8 * s, y], [x - 2 * s, y + 7 * s], [x + 9 * s, y - 8 * s]], 5, { line: '#ffffff' });
}
function cursor(x, y, press = 0) {
  push(); translate(x, y); scale(1 - press * .15);
  shape([[0, 0], [0, 44], [11, 33], [20, 52], [28, 48], [19, 30], [34, 30]], { fill: '#ffffff', lw: 4 });
  pop();
}
function row(i, t) {
  const [title, pts, st, tag] = ITEMS[i], y = rowY(i, t);
  if (y < RY0 - RH || y > LBOT + 4) return;
  const on = ticked(i, t), hl = i < PICK && t >= T.hl && t < T.reorder, done = picked(i, t);
  const glow = tag === 'R' && t >= T.review && t < T.review + 3.6 ? .5 + .5 * Math.sin((t - T.review) * 9) : 0;
  const bg = done ? '#e3f6e6' : hl ? '#fff3a8' : on ? '#eef7ef' : (i % 2 ? '#faf8f3' : '#ffffff');
  fillOnly(rect(LX, y - RH / 2 + 2, LW, RH - 4), bg, { boil: .05 });
  if (glow > 0) shape(rr(LX + 2, y - RH / 2 + 3, LW - 4, RH - 6, 10), { fill: null, closed: true, lw: 6, line: `rgba(123,63,228,${.35 + glow * .6})` });
  checkbox(LX + 26, y, on);
  text(String(i + 1), LX + 70, y + 1, { font: '800 24px "Baloo 2"', fill: '#7a6f8e' });
  text(title, LX + 96, y + 1, { font: '800 24px "Baloo 2"', fill: INK, align: 'left' });
  if (tag) {
    const tc = tag === 'X' ? '#f08a24' : '#7b3fe4', tl = tag === 'X' ? 'Retro' : 'Review';
    shape(rr(LX + 390, y - 14, 80, 28, 10), { fill: tc, lw: 3 }); text(tl, LX + 430, y + 1, { font: '800 18px "Baloo 2"', fill: '#fff' });
  }
  shape(ell(LX + 512, y, 21, 19, 14), { fill: pts >= 13 ? '#e8463c' : '#ece7dc', lw: 3 });
  text(String(pts), LX + 512, y + 1, { font: '800 22px "Baloo 2"', fill: pts >= 13 ? '#fff' : INK });
  shape(rr(LX + 546, y - 15, 94, 30, 12), { fill: st === 'H' ? '#d8f2dc' : '#ece7dc', lw: 3, line: st === 'H' ? '#2e9e4f' : '#b8b0a0' });
  text(st === 'H' ? 'Hazır' : 'Taslak', LX + 593, y + 1, { font: '800 19px "Baloo 2"', fill: st === 'H' ? '#1f7a3a' : '#7a6f8e' });
}
function sprintPanel(t) {
  const x = SX, y = PY + 150;
  shape(rr(x, y, SW, PH - 164, 16), { fill: '#ffffff', lw: 5 });
  text('Sprint 23', x + 20, y + 40, { font: '400 36px "Paytone One"', fill: INK, align: 'left' });
  chip(x + 212, y + 40, '10 gün', '#3a3550', '#fff', 22);
  // the Sprint Goal
  text('SPRINT HEDEFİ', x + 20, y + 92, { font: '800 22px "Baloo 2"', fill: '#7b3fe4', align: 'left' });
  const typed = Math.floor(clamp((t - T.goal) / 1.6) * (GOAL[0].length + GOAL[1].length));
  if (typed > 0) {
    shape(rr(x + 14, y + 108, SW - 28, 104, 14), { fill: '#f3ecff', lw: 5, line: '#7b3fe4' });
    text(GOAL[0].slice(0, typed), x + 30, y + 142, { font: '800 30px "Baloo 2"', fill: INK, align: 'left' });
    if (typed > GOAL[0].length) text(GOAL[1].slice(0, typed - GOAL[0].length), x + 30, y + 182, { font: '800 30px "Baloo 2"', fill: INK, align: 'left' });
  } else {
    shape(rr(x + 14, y + 108, SW - 28, 104, 14), { fill: '#f7f4ee', lw: 3, line: '#c9c1b2' });
    text('henüz yok', x + SW / 2, y + 160, { font: '800 26px "Baloo 2"', fill: '#b8b0a0' });
  }
  // capacity (past velocity) and load
  const cap = capacity(t), ai = aiPts(t), ld = load(t), over = ld > cap + ai;
  text('KAPASİTE · geçmiş hız', x + 20, y + 248, { font: '800 22px "Baloo 2"', fill: '#3a3550', align: 'left' });
  const lk = back(seg(t, T.leave, T.leave + .3), 2);
  if (t >= T.leave) {
    text('2 yazılımcı · 34 puan', x + 20, y + 280, { font: '800 22px "Baloo 2"', fill: '#b8b0a0', align: 'left' });
    stroke([[x + 18, y + 281], [x + 230, y + 279]], 4, { line: '#e8463c' });
    push(); translate(x + 20, y + 312); scale(lk); text('1 yazılımcı · 17 puan', 0, 0, { font: '800 24px "Baloo 2"', fill: '#e8463c', align: 'left' }); pop();
  } else text('2 yazılımcı · 34 puan', x + 20, y + 280, { font: '800 24px "Baloo 2"', fill: '#1f7a3a', align: 'left' });
  const by = y + 340, bw = SW - 40, shake = over ? Math.sin(t * 60) * 3 : 0;
  shape(rr(x + 20, by, bw, 40, 12), { fill: '#ece7dc', lw: 4 });
  const capW = bw * cap / (cap + ai), full = t >= T.full;
  if (ai) { fillOnly(rr(x + 20 + capW, by + 4, bw - capW, 32, 8), '#cdb8ff', { boil: .1 }); }
  const lw_ = over ? bw + 150 : bw * ld / (cap + ai);
  if (lw_ > 2) shape(rr(x + 20 + shake, by, lw_, 40, 12), { fill: over ? '#e8463c' : full ? '#2e9e4f' : '#2a62c9', lw: 4 });
  if (ai) text('+2 AI', x + 20 + capW + (bw - capW) / 2, by - 18, { font: '800 22px "Baloo 2"', fill: '#7b3fe4' });
  text(`${ld} / ${cap + ai} puan`, x + 20, by + 70, { font: '400 34px "Paytone One"', fill: over ? '#e8463c' : full ? '#1f7a3a' : INK, align: 'left' });
  if (over) text('%' + Math.round(ld / (cap + ai) * 100), x + 20 + bw / 2 + shake, by + 21, { font: '400 30px "Paytone One"', fill: '#fff' });
  // the items in the sprint
  const ly = by + 116;
  const inSprint = ITEMS.map((it, i) => [it, i]).filter(([, i]) => ticked(i, t));
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.beginPath(); g.rect(x + 6, ly - 6, SW - 12, PY + PH - 20 - ly); g.clip();
  inSprint.forEach(([it, i], k) => {
    const t0 = picked(i, t) ? T.picks[i] : T.selAll + i * .022, u = back(clamp((t - t0) / .25), 1.6), yy = ly + 12 + k * 27 + (1 - u) * 30;
    g.globalAlpha = clamp(u * 2);
    shape(rr(x + 16, yy - 12, SW - 32, 25, 7), { fill: '#f4f1ea', lw: 3 });
    text(it[0], x + 28, yy + 1, { font: '800 16px "Baloo 2"', fill: INK, align: 'left' });
    text(String(it[1]), x + SW - 34, yy + 1, { font: '800 16px "Baloo 2"', fill: '#7a6f8e' });
    g.globalAlpha = 1;
  });
  g.restore();
  if (inSprint.length > 7) { push(); translate(x + SW / 2, PY + PH - 46); rotate(-.04); chip(-118, 0, `+${inSprint.length - 7} madde taşıyor!`, '#e8463c', '#fff', 24); pop(); }
}
function backlogShot(t) {
  chrome(t, { title: 'Mira ekranını paylaşıyor', share: true });
  reset();
  shape(rr(PX, PY, PW, PH, 18), { fill: '#f4f1ea', lw: 6 });
  fillOnly(rr(PX + 6, PY + 6, PW - 12, 64, 14), '#ddd6c8', { boil: .1 });
  for (const [i, c] of [[0, '#e8463c'], [1, '#ffc94a'], [2, '#4fd06a']]) dot(PX + 40 + i * 30, PY + 38, 10, c);
  shape(rr(PX + 150, PY + 16, 560, 44, 22), { fill: '#ffffff', lw: 3 });
  text('backlog · Sprint 23 planlama', PX + 176, PY + 39, { font: '800 26px "Baloo 2"', fill: '#7a6f8e', align: 'left' });
  text('Product Backlog', PX + 24, PY + 112, { font: '400 42px "Paytone One"', fill: INK, align: 'left' });
  const rest = t >= T.reorder;
  chip(PX + 392, PY + 112, rest ? 'Kalan: 33 madde · sıra: Product Owner' : `${ITEMS.length} madde · ${TOTAL} puan`, rest ? '#7b3fe4' : '#3a3550', '#fff', 24);
  // list header (its checkbox selects all)
  shape(rr(LX, HY - 26, LW, 52, 10), { fill: '#e6e0d3', lw: 3 });
  checkbox(LX + 26, HY, t >= T.selAll && t < T.clear);
  [['#', LX + 70, 'center'], ['Başlık', LX + 96, 'left'], ['Puan', LX + 512, 'center'], ['Durum', LX + 593, 'center']].forEach(([s, x, al]) => text(s, x, HY + 1, { font: '800 22px "Baloo 2"', fill: '#3a3550', align: al }));
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.beginPath(); g.rect(LX - 4, RY0 - RH / 2, LW + 8, LBOT - (RY0 - RH / 2)); g.clip();
  for (let i = 0; i < ITEMS.length; i++) row(i, t);
  g.restore();
  // scroll bar
  const sr = scrollRows(t) / (ITEMS.length - 9.4);
  shape(rr(LX + LW + 2, RY0 - 20 + sr * (LBOT - RY0 - 120), 10, 120, 5), { fill: '#b8b0a0', lw: 0, stroke: false });
  sprintPanel(t);
  // the over-capacity toast
  if (t >= T.over && t < T.clear) {
    const k = back(seg(t, T.over, T.over + .25), 2), sh = Math.sin(t * 40) * 2;
    push(); translate(LX + 330 + sh, RY0 + 96); scale(k); rotate(-.03);
    shape(rr(-190, -30, 380, 60, 16), { fill: '#e8463c', lw: 5 });
    text('⚠ Kapasite aşıldı!', 0, 2, { font: '800 32px "Baloo 2"', fill: '#fff' });
    pop();
  }
  // cursors: select all, then the Product Owner drags a row
  if (t >= T.selAll - .6 && t < T.selAll + .5) { const u = ss(seg(t, T.selAll - .6, T.selAll - .1)); cursor(lerp(420, LX + 30, u), lerp(760, HY + 6, u), t >= T.selAll && t < T.selAll + .15 ? 1 : 0); }
  if (t >= T.reorder - .4 && t < T.reorder + 1.2) { const u = ss(seg(t, T.reorder, T.reorder + .6)); cursor(LX + 300, rowY(9, t) + 6, t >= T.reorder && t < T.reorder + .6 ? 1 : 0); }
  const P = people(t, { mira: { mood: t >= T.full ? 'happy' : 'neutral' } });
  thumbRow(t, P);
}

// ———————————————— shots ————————————————
const SH = {};
SH.open = t => { chrome(t); const P = people(t); gallery(t, TEAM5.map(k => P[k])); };
SH.backlog = backlogShot;
// Orkun: "Kırk mı?" — and later "Yani… sadece ben." under a little rain cloud
SH.spkO = t => {
  const second = t >= VO.o2 - 1;
  const o = second ? { ork: { lid: .75, look: [0, .45], headTilt: -.08 } } : { ork: { lid: 0, look: [0, -.1], headTilt: .04 } };
  const over = (x, y, w, h) => {
    if (!second) {
      const k = back(seg(t, VO.o1 + .1, VO.o1 + .35), 2); if (k <= 0) return;
      push(); translate(x + w * .22, y + h * .2); scale(k); rotate(-.12);
      text('40?!', 0, 0, { font: '400 120px "Paytone One"', fill: '#e8463c', outlineW: 14 }); pop();
    } else {
      const k = back(seg(t, VO.o2 + .2, VO.o2 + .5), 1.8); if (k <= 0) return;
      push(); translate(x + w * .56, y + h * .1); scale(k);
      for (const [dx, dy, r] of [[-70, 10, 50], [-10, -12, 62], [60, 8, 48]]) shape(ell(dx, dy, r, r * .8, 18), { fill: '#9aa3b5', lw: 5 });
      for (let i = 0; i < 6; i++) { const u = ((t * 2.2 + i * .37) % 1); stroke([[-90 + i * 34, 50 + u * 130], [-96 + i * 34, 74 + u * 130]], 5, { line: '#7fc3ff' }); }
      pop();
    }
  };
  spk(t, 'ORK', o, { tile: { over } });
};
// Kerem: AI types fast — but review, test and release are the same gates
SH.spkK = t => {
  const over = (x, y, w, h) => {
    const k = back(seg(t, T.code - .2, T.code + .1), 1.6); if (k <= 0) return;
    push(); translate(x + w * .82, y + h * .26); scale(k * .92); rotate(.02);
    shape(rr(-190, -130, 380, 260, 18), { fill: '#1d1a2b', lw: 6 });
    fillOnly(rr(-184, -124, 368, 44, 12), '#3a3550');
    text('✨ AI asistan', -164, -101, { font: '800 26px "Baloo 2"', fill: '#ffe14d', align: 'left' });
    const n = Math.min(9, Math.floor((t - T.code) * 9));
    for (let i = 0; i < Math.max(0, n); i++) { const ww = 80 + hash(i * 3.1) * 230; fillOnly(rr(-160 + (i % 3) * 18, -58 + i * 19, ww, 10, 5), ['#7cff8a', '#7fc3ff', '#ffc94a'][i % 3], { boil: .1 }); }
    pop();
    ['Review', 'Test', 'Deploy'].forEach((s, i) => {
      const u = back(seg(t, T.gates[i], T.gates[i] + .25), 2); if (u <= 0) return;
      push(); translate(x + w * .83, y + h * .58 + i * 84); scale(u * .92);
      shape(rr(-150, -32, 300, 64, 16), { fill: '#fff8e8', lw: 5, line: '#7b3fe4' });
      shape(ell(-112, 0, 18, 18, 14), { fill: '#7b3fe4', lw: 3 });
      text(String(i + 1), -112, 2, { font: '800 22px "Baloo 2"', fill: '#fff' });
      text(s, 10, 2, { font: '400 36px "Paytone One"', fill: '#3a3550' });
      pop();
    });
  };
  spk(t, 'KER', {}, { tile: { over } });
};
// Ayşe: the defect counter, then Kerem's leave on the calendar
SH.spkA = t => {
  const over = (x, y, w, h) => {
    const k = back(seg(t, T.defect, T.defect + .25), 2);
    if (k > 0) {
      const n = Math.round(lerp(0, 47, ss(seg(t, T.defect, T.defect + 1.2)))), sh = t < T.defect + 1.3 ? Math.sin(t * 50) * 3 : 0;
      push(); translate(x + w * .83 + sh, y + h * .17); scale(k * .9); rotate(.05);
      shape(rr(-130, -62, 260, 124, 20), { fill: '#e8463c', lw: 6 });
      text('DEFECT', 0, -30, { font: '800 28px "Baloo 2"', fill: '#ffe1dc' });
      text(String(n), 0, 18, { font: '400 64px "Paytone One"', fill: '#fff' });
      pop();
    }
    const c = back(seg(t, T.cal, T.cal + .3), 1.8);
    if (c > 0) {
      push(); translate(x + w * .81, y + h * .6); scale(c * .9); rotate(-.03);
      shape(rr(-190, -140, 380, 280, 18), { fill: '#ffffff', lw: 6 });
      fillOnly(rr(-184, -134, 368, 56, 12), '#e8463c');
      text('ARALIK · OCAK', 0, -105, { font: '400 32px "Paytone One"', fill: '#fff' });
      const days = [21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 1, 2, 3];
      days.forEach((d, i) => {
        const cx = -150 + (i % 7) * 50, cy = -42 + Math.floor(i / 7) * 56, off = i >= 1 && i <= 12;
        if (off) fillOnly(rr(cx - 22, cy - 22, 44, 44, 10), '#ffd9a8', { boil: .1 });
        text(String(d), cx, cy + 1, { font: '800 24px "Baloo 2"', fill: off ? '#b8591a' : INK });
      });
      push(); translate(0, 102); rotate(-.05);
      shape(rr(-170, -28, 340, 56, 14), { fill: '#f08a24', lw: 5 });
      text('KEREM · İZİNLİ', 0, 2, { font: '400 30px "Paytone One"', fill: '#fff' }); pop();
      pop();
    }
  };
  spk(t, 'AYSE', {}, { tile: { over } });
};
// Hikmet: "what do I tell them upstairs?"
SH.spkH = t => {
  const over = (x, y, w, h) => { for (let i = 0; i < 2; i++) { const u = ((t - VO.h3) * .9 + i * .5) % 1; sweat(x + w * (.38 + i * .2), y + h * (.2 + u * .12), 1.6); } };
  spk(t, 'HIK', { hik: { smileEyes: 0, brow: .9, look: [.1, -.25] } }, { tile: { over } });
};

// —— the lesson ——
const BUL = [['Hedef = tek amaç', 'Product Owner önerir, ekip taahhüt eder', '#2ec4b6'], ['Kapsam = sıralı backlog', 'geçmiş hız · kapasite (izinler) · DoD', '#e8463c'], ['AI = hızlandırıcı', 'DoD, review, test ve sorumluluk ekipte', PAL2.navy]];
const LESSON_TITLE = 'SPRINT HEDEFİ NASIL KONUR?';
const SRC = 'Kaynak: Scrum Guide 2020 · DORA 2024–2025';
const PIP = ['Taahhüt:', '40 madde değil,', 'sprint hedefi.'];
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
  if (name === 'backlog') { const [, z, cx, cy] = keyed(BACK_CAM, t); return { z, c: [cx, cy], s: [540, 700] }; }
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
const COVER_LINES = ['Kırk story', 'mi?!'], COVER_SUB = 'Planlamada işi kim seçer? Doğrusu sonda';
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
  if (name === 'backlog') {
    out.push({ id: 'list', text: 'Product Backlog listesi: başlıklar, puanlar, durumlar', x0: 40, y0: 360, x1: 700, y1: 1080, pass: true });   // the rows are narrated; the camera reads them with the dialogue
    if (t >= T.over + .15 && t < T.clear) out.push({ id: 'toast', text: '⚠ Kapasite aşıldı!', x0: 200, y0: 370, x1: 580, y1: 430 });
    out.push({ id: 'cap', text: 'kapasite ve yük sayıları', x0: 712, y0: 600, x1: 1042, y1: 760, pass: true });   // said aloud: "on dokuz puan", "iki hafta"
    if (t >= T.goal + 1.7) out.push({ id: 'goal', text: GOAL.join(' '), x0: 726, y0: 528, x1: 1028, y1: 632 });
  }
  if (name === 'spkO' && t < VO.o2 - 1 && t >= VO.o1 + .25) out.push({ id: 'forty', text: '40?!', x0: 100, y0: 380, x1: 380, y1: 520, pass: true });
  if (name === 'spkK') out.push({ id: 'gates', text: 'AI asistan · Review Test Deploy', x0: 640, y0: 400, x1: 1050, y1: 1000, pass: true });   // Kerem says the three gates aloud
  if (name === 'spkA' && t >= T.cal + .15) out.push({ id: 'cal', text: 'ARALIK OCAK KEREM İZİNLİ', x0: 620, y0: 620, x1: 1030, y1: 900, pass: true });   // Ayşe asks about the leave aloud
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
  add('rclick', T.selAll, { v: .6 });
  for (let i = 0; i < 8; i++) add('tick', T.selAll + .05 + i * .11, { v: .25 });
  add('whooshBig', T.selAll + .3, { v: .35 });
  add('panicSting', T.over, { v: .45 });
  add('ooh', VO.h1 + vdur('h1') + .02, { d: 1.0, v: .75, n: 24 });
  for (let i = 0; i < 10; i++) add('tick', T.code + .05 + i * .09, { v: .18 });   // the AI types
  T.gates.forEach(g_ => add('blip', g_, { v: .4 }));
  for (let i = 0; i < 6; i++) add('blip', T.defect + i * .2, { v: .25 });
  add('laugh', T.laughA, { d: .9, v: .75, n: 20 });
  add('popIn', T.cal, { v: .5 });
  add('recordScratch', T.leave, { v: .55 });
  add('laugh', T.laugh1, { d: 1.5, v: 1.3, n: 30 });
  add('whoosh', T.clear, { v: .3 });
  add('blip', T.review, { v: .3 });
  add('popIn', T.hl, { v: .45 });
  for (let i = 0; i < 8; i++) add('tick', T.goal + i * .2, { v: .2 });
  add('popIn', T.ai, { v: .45 }); add('ding', T.ai + .1, { v: .3 });
  T.picks.forEach((p, i) => add('pop', p, { v: .35 + i * .03 }));
  add('ding', T.full, { v: .5 });
  add('applause', T.applause, { d: 1.2, v: 1.4 });
  add('whoosh', T.reorder, { v: .25 }); add('pop', T.reorder + .6, { v: .35 });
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
