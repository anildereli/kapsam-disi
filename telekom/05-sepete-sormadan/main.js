// Kapsam Dışı · 05: Sepete Sormadan Koyma — Sci-Fi Sitcom Toon, vertical 1080×1920
// Refinement: the sales team wants two paid extras added to every basket automatically. Mira asks for the business goal first; the team looks
// through the customer's eyes (a portal into the checkout); the options go on the table with their impact; the PO decides; the item is ready.
// Lesson (Scrum Guide 2020 · Jeffries 3C): ask for the business goal behind a request, present alternatives with an impact analysis, the PO orders.
// Smooth camera: every shot is rendered into an offscreen buffer and placed with a slow eased camera; shots cross-dissolve; the portal is an iris.
import { clamp, lerp, seg, ss, back, hash } from '/core/lib.js';
import { W, H, INK, init, frame, g, push, pop, translate, rotate, scale, shape, fillOnly, stroke, ell, rr, rect, dot, text, screenRect, reset } from './toon.js';
import { doruk, PAL } from './chars.js';
import { mira, MP } from './mira.js';
import { ayse, hikmet, withPal, PAL2, callTile } from './cast2.js';
import { portal } from './worlds.js';
import { DUR, q, VO, SHOTS, shotAt, shotIndex, EVENT, T, CLOCK, CUES, SILENCE, MEETING } from './story.js';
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

// —— cast: Hikmet (PO) with a neutral badge; the customer is a palette variant of the hoodie body ——
const hik = P => hikmet({ badge: { col: PAL2.xtel, line1: 'ÜRÜN', line2: 'PO' }, ...P });
const CUST_PAL = { hood: '#3f8f5a', hoodS: '#2f6e44', hairD: '#2a1c16', skinD: '#d39a72', skinDs: '#b47c58', stub: '#c48d68', phones: '#3f8f5a', phonesS: '#2f6e44', jog: '#3b3f4a', jogS: '#2c2f37' };
const customer = P => withPal([[PAL, CUST_PAL]], () => doruk(P));
const MOOD_SM = { happy: .6, angry: -.5, sad: -.7, neutral: .1 };
function mP(t, o = {}) {
  const m = talk('MİRA', t), tq = q(t), mood = o.mood || 'happy';
  return { t, mood, look: [.3, -.1], blink: blinkEvery(t, 31), mouth: m.talking ? { o: m.o * 1.1, w: m.w, sm: MOOD_SM[mood] } : undefined, headTilt: m.talking ? (m.o - .3) * .1 : Math.sin(tq * 1.7) * .03, ...o };
}
const dP = (who, t, o = {}, base = {}) => {   // hoodie body (Kerem, the customer) driven by a voice
  const v = talk(who, t), tq = q(t);
  return { lid: .5, look: [-.2, 0], mouth: { o: v.talking ? .08 + v.o * .8 : 0, w: v.w, sm: -.3 }, blink: blinkEvery(t, 37, 4), headTilt: v.talking ? .05 * Math.sin(tq * 5) : .06, ...base, ...o };
};
const kP = (who, t, o = {}, base = {}) => {   // suit body (Hikmet) driven by a voice
  const v = talk(who, t), tq = q(t);
  return { look: [.3, -.1], mouth: { o: v.talking ? .1 + v.o * .85 : .1, w: v.w, sm: .7 }, blink: blinkEvery(t, 37, 4), headTilt: v.talking ? .05 * Math.sin(tq * 5) : 0, smileEyes: .4, ...base, ...o };
};
function people(t, o = {}) {
  const ay = talk('AYŞE', t);
  return {
    MIRA: { label: 'MİRA · Analist / SM', short: 'MİRA', draw: mira, home: 'office', zoom: .9, talking: talk('MİRA', t).talking, muted: !talk('MİRA', t).talking, P: mP(t, o.mira) },
    HIK: { label: 'HİKMET · PO', short: 'HİKMET', draw: hik, home: 'window', wall: '#f1dcc0', talking: talk('HİKMET', t).talking, muted: !talk('HİKMET', t).talking, P: kP('HİKMET', t, o.hik, { smileEyes: .5 }) },
    KER: { label: 'KEREM · Yazılımcı', short: 'KEREM', draw: doruk, home: 'office', wall: '#d6cfbd', talking: talk('KEREM', t).talking, muted: !talk('KEREM', t).talking, P: dP('KEREM', t, o.ker, { holdR: 'mug', armR: { h: [40, 100], bend: 44 } }) },
    AYSE: { label: 'AYŞE · Testçi', short: 'AYŞE', draw: ayse, home: 'shelf', wall: '#d8cfe8', talking: ay.talking, muted: !ay.talking, P: { look: [.2, -.1], mouth: { o: ay.o, w: ay.w, sm: ay.talking ? .1 : .2 }, brow: ay.talking ? .9 : 0, blink: blinkEvery(t, 37, 9), headTilt: ay.talking ? -.08 : 0, ...(o.ayse || {}) } },
  };
}
const ALL = ['MIRA', 'HIK', 'KER', 'AYSE'];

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
  list.forEach((tl, i) => { const r = Math.floor(i / 2), c = i % 2; reset(); callTile(24 + c * (cw + gap), TOP + r * (rh + gap), cw, rh, tl, t); });
}
function speaker(t, main, thumbs) {
  reset(); callTile(24, TOP, 1032, 820, { ...main, zoom: (main.zoom ?? 1) * .82 }, t);
  const n = thumbs.length, gap = 12, tw = (1032 - gap * (n - 1)) / n;
  thumbs.forEach((tl, i) => { reset(); callTile(24 + i * (tw + gap), TOP + 836, tw, BOT - TOP - 836, { ...tl, talking: false }, t); });
}
const others = (P, k) => ALL.filter(x => x !== k).map(x => P[x]);
function spk(t, key, o, extra = {}) { chrome(t, extra.chrome); const P = people(t, o); speaker(t, { ...P[key], ...extra.tile }, others(P, key)); }
function thumbRow(t, P) {
  const list = ALL.map(k => P[k]), n = list.length, gap = 12, tw = (1032 - gap * (n - 1)) / n;
  list.forEach((tl, i) => { reset(); callTile(24 + i * (tw + gap), TOP + 836, tw, BOT - TOP - 836, tl, t); });
}
function cursor(x, y, down = false) {
  push(); translate(x, y); if (down) scale(.88);
  shape([[0, 0], [0, 58], [14, 44], [26, 70], [38, 64], [26, 40], [46, 40]], { fill: '#ffffff', lw: 5 });
  pop();
}
function chip(x, y, s, bg, fg = '#fff', fs = 34) {
  g.setTransform(1, 0, 0, 1, 0, 0); g.font = `800 ${fs}px "Baloo 2"`; const w = g.measureText(s).width + fs * 1.1;
  shape(rr(x, y - fs * .75, w, fs * 1.5, fs * .5), { fill: bg, lw: 4 });
  text(s, x + w / 2, y + 2, { font: `800 ${fs}px "Baloo 2"`, fill: fg });
  return w;
}
function stamp(x, y, s, t0, t, col = '#2e9e4f', fs = 50, a = -.12) {
  if (t < t0) return;
  const k = back(seg(t, t0, t0 + .22), 2.4), sc = lerp(2.2, 1, k);
  g.setTransform(1, 0, 0, 1, 0, 0); g.font = `400 ${fs}px "Paytone One"`; const w = g.measureText(s).width + fs * 1.2;
  push(); translate(x, y); rotate(a); scale(sc); g.globalAlpha = clamp(k * 1.4);
  shape(rr(-w / 2, -fs * .85, w, fs * 1.7, 14), { fill: 'rgba(255,255,255,.92)', lw: 8, line: col });
  text(s, 0, 4, { font: `400 ${fs}px "Paytone One"`, fill: col });
  g.globalAlpha = 1; pop();
}
// a shared screen: light window with a title strip, in the speaker area
function sharePanel(title) {
  reset();
  const x = 24, y = TOP, w = 1032, h = 820;
  shape(rr(x, y, w, h, 18), { fill: '#f4f1ea', lw: 6 });
  fillOnly(rr(x + 6, y + 6, w - 12, 70, 14), '#ddd6c8', { boil: .1 });
  for (const [i, c] of [[0, '#e8463c'], [1, '#ffc94a'], [2, '#4fd06a']]) dot(x + 44 + i * 34, y + 41, 11, c);
  text(title, x + 170, y + 42, { font: '800 30px "Baloo 2"', fill: '#6b6478', align: 'left' });
}

// —— 1. the call opens ——
const SH = {};
SH.open = t => {
  chrome(t);
  const P = people(t, { hik: { look: [-.2, -.1] }, ker: { lid: .55 }, ayse: { look: [-.2, 0] } });
  gallery(t, [P.MIRA, P.HIK, P.KER, P.AYSE]);
};

// —— 2. Hikmet shares the backlog item ——
SH.story = t => {
  chrome(t, { title: 'Hikmet ekranını paylaşıyor', share: true });
  sharePanel('Product Backlog · Sprint 22');
  const x = 24, y = TOP, k = back(seg(t, T.share + .05, T.share + .35), 1.5);
  push(); translate(540, y + 420); scale(k); rotate(-.01);
  shape(rr(-470, -300, 940, 560, 22), { fill: '#ffffff', lw: 7 });
  fillOnly(rr(-464, -294, 928, 90, 16), '#fff3a8', { boil: .1 });
  chip(-440, -248, 'PBI-214', '#3a3550', '#ffc94a', 30);
  chip(-210, -248, 'Talep eden: Satış', '#e8463c', '#fff', 30);
  text('Sepete ek hizmet ekle', 0, -140, { font: '400 62px "Paytone One"', fill: INK });
  text('Ana ürünü alan herkesin sepetine', 0, -50, { font: '800 40px "Baloo 2"', fill: '#3a3550' });
  text('otomatik eklensin:', 0, 4, { font: '800 40px "Baloo 2"', fill: '#3a3550' });
  T.chips.forEach((c0, i) => { const a = back(seg(t, c0, c0 + .25), 2); if (a <= 0) return;
    push(); translate(i ? 230 : -230, 120); scale(a); rotate(i ? .03 : -.03);
    shape(rr(-200, -50, 400, 100, 30), { fill: i ? '#2ec4b6' : '#7b3fe4', lw: 6 });
    text(i ? '+ Ek Koruma' : '+ Premium Destek', 0, 3, { font: '800 40px "Baloo 2"', fill: '#fff' });
    pop(); });
  pop();
  // two greyed items underneath: it is a real backlog
  reset();
  for (let i = 0; i < 2; i++) { const yy = y + 730 + i * 40; fillOnly(rr(x + 80, yy - 14, 600 - i * 120, 22, 10), '#ddd6c8', { boil: .1 }); }
  const P = people(t, { hik: { look: [-.3, -.2] }, ker: { lid: .4, look: [.3, -.2] }, ayse: { look: [.2, -.2] }, mira: { mood: 'neutral' } });
  thumbRow(t, P);
};

// —— 3. Kerem: easy! ——
SH.spkK = t => spk(t, 'KER', { ker: { holdR: 'mug', armR: { h: [70, 30], bend: 40 }, lid: .35, look: [.3, -.1], ...(talk('KEREM', t).talking ? {} : { mouth: { o: .05, w: 1.1, sm: .5 } }) }, mira: { mood: 'neutral', nerv: .2 }, ayse: { brow: .4, mouth: { o: .05, w: 1.1, sm: .5 } } }, { tile: { cx: .4 } });
SH.spkA0 = t => spk(t, 'AYSE', { ayse: { holdR: 'lens', armR: { h: [60, 20], bend: 40 }, brow: .3, ...(talk('AYŞE', t).talking ? {} : { mouth: { o: .05, w: 1.1, sm: .6 } }) }, ker: { lid: .35, mouth: { o: .05, w: 1.1, sm: .5 } }, mira: { mood: 'neutral', nerv: .3 } });
// —— 4. Mira: one second ——
SH.spkM = t => spk(t, 'MIRA', { mira: { mood: 'neutral', look: [.4, -.1] }, ker: { lid: .6, mouth: { o: .3, w: .8, sm: -.2 } }, hik: { look: [-.3, 0] } });
// —— 5. Hikmet: the goal (sticky note) ——
function note(t) {
  return (x, y, w, h) => {
    const k = back(seg(t, T.note, T.note + .25), 1.8); if (k <= 0) return;
    push(); translate(x + w * .8, y + h * .3); rotate(.06); scale(k);
    shape(rr(-170, -110, 340, 220, 10), { fill: '#fff3a8', lw: 6 });
    fillOnly(rect(-60, -124, 120, 30), 'rgba(255,255,255,.7)', { boil: .2 });
    text('HEDEF', 0, -50, { font: '400 44px "Paytone One"', fill: '#c0392b' });
    text('Sepet ortalaması', 0, 10, { font: '800 36px "Baloo 2"', fill: INK });
    text('↑', 0, 66, { font: '400 54px "Paytone One"', fill: '#2e9e4f' });
    pop();
  };
}
SH.spkH = t => spk(t, 'HIK', { hik: { look: [.5, -.3] }, mira: { mood: 'neutral', nerv: .1 } }, { tile: { over: note(t), cx: .36 } });

// —— 6. everyone looks up and to the right: a portal opens ——
const PORTAL = [820, 560];
SH.gaze = t => {
  chrome(t);
  const up = t >= T.gaze, L = [.95, -.9];
  const P = people(t, up ? {
    mira: { mood: 'neutral', look: L, headTilt: -.12, lid: 0, ...(talk('MİRA', t).talking ? {} : { mouth: { o: .35, w: .7, sm: .2 } }) },
    hik: { look: L, headTilt: -.1, smileEyes: 0, mouth: { o: .4, w: .7, sm: .1 } },
    ker: { look: L, lid: .05, headTilt: -.1, mouth: { o: .45, w: .7, sm: 0 } },
    ayse: { look: L, brow: 1.1, headTilt: -.12, mouth: { o: .5, w: .7, sm: .1 } },
  } : { mira: { mood: 'neutral' } });
  gallery(t, [P.MIRA, P.HIK, P.KER, P.AYSE]);
  if (t >= T.portal) {
    reset(); const o = ss(seg(t, T.portal, T.portal + .6));
    portal(PORTAL[0], PORTAL[1], 150, t, { open: o * (1 + .04 * Math.sin(t * 9)), sx: 1, spin: 1.3 });
  }
};

// —— 7. through the customer's eyes: the checkout ——
const ROWS = [['Ana ürün', '999 TL', false], ['Premium Destek', '149 TL', true], ['Ek Koruma', '99 TL', true]];
function dreamBg(t) {
  reset(); screenRect('#2a1f4a');
  for (let i = 0; i < 26; i++) {   // sparkles drifting up
    const x = hash(i * 7.1) * W, y = ((hash(i * 3.3) * H - t * (40 + hash(i) * 60)) % H + H) % H, s = 6 + hash(i * 1.7) * 10, a = .4 + .6 * Math.abs(Math.sin(t * 3 + i));
    g.globalAlpha = a; push(); translate(x, y); rotate(t + i); shape([[0, -s], [s * .3, -s * .3], [s, 0], [s * .3, s * .3], [0, s], [-s * .3, s * .3], [-s, 0], [-s * .3, -s * .3]], { fill: '#d4b8ff', lw: 0, stroke: false }); pop();
  }
  g.globalAlpha = 1;
}
SH.dream = t => {
  dreamBg(t);
  reset(); chip(540 - 190, 210, 'MÜŞTERİ GÖZÜNDEN', '#8a3dff', '#fff', 36);
  // the checkout card
  const x = 40, y = 270, w = 1000;
  shape(rr(x, y, w, 620, 26), { fill: '#ffffff', lw: 7 });
  fillOnly(rr(x + 6, y + 6, w - 12, 84, 20), '#efe9ff', { boil: .1 });
  text('ÖDEME · Sepetim', x + 40, y + 50, { font: '400 46px "Paytone One"', fill: '#3a3550', align: 'left' });
  shape(rr(x + w - 90, y + 30, 40, 34, 8), { fill: '#ffc94a', lw: 4 });
  ROWS.forEach(([n, p, auto], i) => {
    const ry = y + 160 + i * 100, t0 = auto ? T.rows[i - 1] : -1;
    const k = auto ? ss(seg(t, t0, t0 + .3)) : 1; if (k <= 0) return;
    push(); translate((1 - k) * 700, 0);
    if (auto) fillOnly(rr(x + 20, ry - 42, w - 40, 84, 14), 'rgba(255,159,28,.16)', { boil: .1 });
    text(n, x + 50, ry, { font: '800 44px "Baloo 2"', fill: INK, align: 'left' });
    text(p, x + w - 50, ry, { font: '800 44px "Baloo 2"', fill: INK, align: 'right' });
    if (auto) { push(); translate(x + 450, ry); rotate(-.04); chip(0, 0, 'OTOMATİK', '#ff9f1c', '#fff', 30); pop(); }
    pop();
  });
  stroke([[x + 40, y + 450], [x + w - 40, y + 450]], 4, { line: '#cfc6e2' });
  const tot = t >= T.rows[1] + .2 ? '1.247 TL' : t >= T.rows[0] + .2 ? '1.148 TL' : '999 TL';
  text('Toplam', x + 50, y + 510, { font: '400 48px "Paytone One"', fill: '#3a3550', align: 'left' });
  text(tot, x + w - 50, y + 510, { font: '400 54px "Paytone One"', fill: t >= T.rows[0] + .2 ? '#c0392b' : INK, align: 'right' });
  // the customer, furious
  const shake = talk('MÜŞTERİ', t).talking ? Math.sin(q(t) * 40) * 6 : 0;
  const cust = { label: 'MÜŞTERİ', short: 'MÜŞTERİ', draw: customer, home: 'window', wall: '#f3e6ff', talking: talk('MÜŞTERİ', t).talking, muted: false,
    P: dP('MÜŞTERİ', t, { lid: 0, brow: 1.2, look: [.4, -.5], headTilt: -.08, armR: { h: [80, -30], bend: 40 }, ...(talk('MÜŞTERİ', t).talking ? {} : t > VO.c1 ? { mouth: { o: .2, w: .8, sm: -.6 } } : { mouth: { o: .05, w: .9, sm: .3 } }) }) };
  reset(); callTile(40 + shake, 920, 520, 370, { ...cust, zoom: 1.05, cx: .45 }, t);
  // after the checkout: returns and complaints climb
  if (t >= T.graph) {
    reset(); const gx = 590, gy = 920;
    shape(rr(gx, gy, 450, 370, 20), { fill: '#1a1626', lw: 6 });
    text('Sonra…', gx + 225, gy + 44, { font: '800 32px "Baloo 2"', fill: '#c9b8ff' });
    [['İade', '#ff9f1c'], ['Şikâyet', '#e8463c']].forEach(([n, c], i) => {
      const k = back(seg(t, T.graph + .1 + i * .2, T.graph + .6 + i * .2), 1.4), bh = 190 * k, bx = gx + 70 + i * 190;
      shape(rr(bx, gy + 300 - bh, 120, Math.max(bh, 4), 10), { fill: c, lw: 5 });
      if (k > .6) text('↑', bx + 60, gy + 280 - bh, { font: '400 60px "Paytone One"', fill: c, outlineW: 8 });
      text(n, bx + 60, gy + 336, { font: '800 32px "Baloo 2"', fill: '#fff' });
    });
  }
  // dreamy vignette
  reset(); fillOnly(rect(0, 0, W, H), 'rgba(138,61,255,.06)', { boil: 0 });
};

// —— 8. Ayşe's punchline ——
SH.spkA = t => spk(t, 'AYSE', { ayse: { brow: 1, headTilt: .06 }, mira: { mood: 'neutral', nerv: .2 }, ker: { lid: .7, mouth: { o: .1, w: 1, sm: -.4 } }, hik: { smileEyes: 0, mouth: { o: .2, w: .8, sm: -.3 } } });

// —— 9. the options, with their impact; the PO decides ——
const OPTS = [
  ['A', 'Otomatik ekle', [['Şikâyet ↑', '#e8463c'], ['İade ↑', '#e8463c'], ['Uyum riski', '#e8463c']], '#e8463c'],
  ['B', 'Ödeme adımında öneri', [['Tek tıkla ekle', '#2e9e4f'], ['Ölçülebilir', '#2e9e4f']], '#2e9e4f'],
  ['C', 'Birlikte alınanlar', [['Düşük efor', '#c48b22'], ['Az görünür', '#c48b22']], '#c48b22'],
];
SH.opts = t => {
  chrome(t, { title: 'Mira ekranını paylaşıyor', share: true });
  sharePanel('Seçenekler · Etki analizi');
  const x = 24, y = TOP, w = 1032;
  OPTS.forEach(([L, name, chips, col], i) => {
    const t0 = T.optRows[i], k = back(seg(t, t0, t0 + .3), 1.5); if (k <= 0) return;
    const ry = y + 200 + i * 205, dim = i !== 1 && t >= T.decide;
    push(); translate(0, (1 - k) * 60); g.globalAlpha = clamp(k) * (dim ? .45 : 1);
    shape(rr(x + 20, ry - 80, w - 40, 175, 18), { fill: '#ffffff', lw: 5, line: i === 1 && t >= T.decide ? '#2e9e4f' : INK });
    shape(ell(x + 80, ry - 20, 40, 40, 22), { fill: col, lw: 6 });
    text(L, x + 80, ry - 17, { font: '400 48px "Paytone One"', fill: '#fff' });
    text(name, x + 150, ry - 22, { font: '400 46px "Paytone One"', fill: INK, align: 'left' });
    let cx = x + 150; chips.forEach(([s, c]) => { cx += chip(cx, ry + 48, s, c, '#fff', 28) + 14; });
    g.globalAlpha = 1; pop();
    if (dim && i === 0) { reset(); g.globalAlpha = .9; stroke([[x + 140, ry - 22], [x + 640, ry - 22]], 8, { line: '#e8463c' }); g.globalAlpha = 1; }
  });
  reset(); stamp(x + 820, y + 450, 'PO KARARI ✓', T.decide, t, '#2e9e4f', 46, -.1);
  const P = people(t, { hik: t >= T.decide ? { ...(talk('HİKMET', t).talking ? {} : { mouth: { o: .1, w: 1.1, sm: .8 } }) } : {}, mira: { mood: t >= T.decide ? 'happy' : 'neutral' }, ker: { lid: .45 }, ayse: { look: [-.2, -.2] } });
  thumbRow(t, P);
};

// —— 10. ready for the next sprint ——
const CHECKS = ['✓ İş hedefi net', '✓ Kabul kriterleri net', '✓ Başarı ölçütü belli'];
SH.ready = t => {
  chrome(t, { title: 'Mira ekranını paylaşıyor', share: true });
  sharePanel('Product Backlog · Sprint 22');
  const y = TOP, k = back(seg(t, T.ready + .05, T.ready + .35), 1.5);
  push(); translate(540, y + 430); scale(k);
  shape(rr(-470, -310, 940, 600, 22), { fill: '#ffffff', lw: 7 });
  fillOnly(rr(-464, -304, 928, 90, 16), '#d9f5e0', { boil: .1 });
  chip(-440, -258, 'PBI-214', '#3a3550', '#ffc94a', 30);
  text('Ek hizmet önerisi', 0, -150, { font: '400 62px "Paytone One"', fill: INK });
  CHECKS.forEach((s, i) => { const a = back(seg(t, T.checks[i], T.checks[i] + .25), 2); if (a <= 0) return;
    push(); translate(-380, -50 + i * 90); scale(a, 1); text(s, 0, 0, { font: '800 46px "Baloo 2"', fill: '#2e7d4f', align: 'left' }); pop(); });
  pop();
  reset(); stamp(700, y + 700, 'SPRINTE HAZIR', T.readyStamp, t, '#7b3fe4', 52, -.08);
  const P = people(t, { mira: { mood: 'happy' }, hik: { smileEyes: .8 }, ker: { lid: .4, mouth: { o: .05, w: 1.1, sm: .5 } }, ayse: { mouth: { o: .05, w: 1.1, sm: .6 } } });
  thumbRow(t, P);
};

// —— 11. the lesson ——
const BUL = [['Önce iş hedefini sor', '#2ec4b6'], ['Alternatif + etki analizi', '#e8463c'], ['Önceliği PO belirler', PAL2.navy]];
const LESSON_TITLE = 'TALEPTEN İHTİYACA';
const SRC = 'Kaynak: Scrum Guide 2020 · R. Jeffries (3C)';
const PIP = ['Talep bir çözüm', 'önerisidir,', 'ihtiyaç değil.'];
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
    text(s, -376, yy + 2, { font: '800 50px "Baloo 2"', fill: INK, align: 'left' });
    g.globalAlpha = 1;
  });
  text(SRC, -470, 360, { font: '800 26px "Baloo 2"', fill: '#7a6f8e', align: 'left' });
  pop();
  const P = people(t, { mira: { mood: 'happy', look: [.3, -.1] } });
  reset(); callTile(600, TOP + 832, 456, 236, { ...P.MIRA, zoom: .85 }, t);
  reset();
  PIP.forEach((s, i) => text(s, 300, TOP + 880 + i * 60, { font: '400 54px VT323', fill: i === 2 ? '#ffc94a' : '#c9b8ff' }));
};
// —— outro: Mira, the account handle ——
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

// ———————————————— camera: offscreen buffers, eased moves, dissolves, portal iris ————————————————
const mk = () => { const c = document.createElement('canvas'); c.width = W; c.height = H; return c; };
const BUF = [mk(), mk()];
const XF = .32;                                    // cross-dissolve length
const IRIS_IN = new Set(['dream']), IRIS_OUT = new Set(['spkA']);   // these cuts go through the portal instead
function cam(name, t, a, b) {
  const u = ss(seg(t, a, b));
  switch (name) {
    case 'gaze': { const p = ss(seg(t, T.gaze, T.iris1)); return { z: 1 + .03 * seg(t, a, T.gaze) + .2 * p, f: PORTAL }; }
    case 'dream': return { z: 1.07 - .07 * ss(seg(t, a, a + 1.4)) + .02 * ss(seg(t, a + 1.4, b)), f: [540, 860] };
    case 'story': case 'opts': case 'ready': return { z: 1 + .03 * u, f: [540, 640] };
    case 'lesson': return { z: 1 + .025 * u, f: [540, 600] };
    case 'outro': return { z: 1 + .04 * u, f: [540, 700] };
    case 'open': return { z: 1.05 - .05 * ss(seg(t, a, a + 2.5)), f: [540, 780] };   // settles into the gallery
    default: return { z: 1 + .045 * u, f: [540, 640] };   // speaker shots: a slow push in on the face
  }
}
function shotInto(i, t, buf) {
  const [a, b, name] = SHOTS[i];
  frame(t); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; reset(); screenRect('#000');
  SH[name](t, q(t));
  const c = cam(name, t, a, b), bc = buf.getContext('2d');
  bc.setTransform(1, 0, 0, 1, 0, 0); bc.globalAlpha = 1; bc.fillStyle = '#000'; bc.fillRect(0, 0, W, H);
  bc.setTransform(c.z, 0, 0, c.z, c.f[0] * (1 - c.z), c.f[1] * (1 - c.z));
  bc.drawImage(CANVAS, 0, 0);
  bc.setTransform(1, 0, 0, 1, 0, 0);
}
function rim(cx, cy, r, t) {   // the portal's glowing edge around the iris
  g.setTransform(1, 0, 0, 1, 0, 0);
  for (const [lw, c] of [[70, 'rgba(170,110,255,.18)'], [38, 'rgba(170,110,255,.35)'], [16, '#8a3dff'], [6, '#efe2ff']]) {
    g.beginPath(); for (let k = 0; k <= 64; k++) { const an = k / 64 * Math.PI * 2, rr_ = r * (1 + .03 * Math.sin(an * 6 + t * 8)); g.lineTo(cx + Math.cos(an) * rr_, cy + Math.sin(an) * rr_); }
    g.lineWidth = lw; g.strokeStyle = c; g.stroke();
  }
}
function iris(outer, inner, cx, cy, r, t) {
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.drawImage(outer, 0, 0);
  g.save(); g.beginPath(); g.arc(cx, cy, Math.max(r, 1), 0, Math.PI * 2); g.clip(); g.drawImage(inner, 0, 0); g.restore();
  if (r < 1500) rim(cx, cy, r, t);
}
function compose(t) {
  const i = shotIndex(t), [a, , name] = SHOTS[i];
  shotInto(i, t, BUF[0]);
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1;
  if (name === 'gaze' && t >= T.iris0) {              // dive through the portal
    shotInto(i + 1, t, BUF[1]);
    const u = ss(seg(t, T.iris0, T.iris1)), r = lerp(150 * 1.2, 1500, u * u);
    iris(BUF[0], BUF[1], lerp(PORTAL[0], 540, u), lerp(PORTAL[1], 960, u), r, t);
  } else if (name === 'dream' && t >= T.back0) {      // the portal closes back onto the call
    shotInto(i + 1, t, BUF[1]);
    const u = ss(seg(t, T.back0, T.back1)), r = lerp(1500, 0, Math.sqrt(u));
    iris(BUF[1], BUF[0], lerp(540, PORTAL[0], u), lerp(960, PORTAL[1], u), r, t);
  } else if (i > 0 && t < a + XF && !IRIS_IN.has(name) && !IRIS_OUT.has(name)) {   // smooth cross-dissolve
    shotInto(i - 1, t, BUF[1]);
    const k = ss((t - a) / XF);
    g.drawImage(BUF[1], 0, 0); g.globalAlpha = k; g.drawImage(BUF[0], 0, 0); g.globalAlpha = 1;
  } else g.drawImage(BUF[0], 0, 0);
  frame(t);
}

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
const WHO = { 'MİRA': ['MİRA', MP.card], 'HİKMET': ['HİKMET', PAL2.navy], KEREM: ['KEREM', '#2f6b55'], 'AYŞE': ['AYŞE', PAL2.zlan], 'MÜŞTERİ': ['MÜŞTERİ', '#3f8f5a'] };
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
function brand() {   // the account handle stays on screen for the whole film (series rule 13)
  reset(); g.font = '800 32px "Baloo 2"'; const w = g.measureText(BRAND).width + 48;
  shape(rr(540 - w / 2, 72, w, 54, 27), { fill: 'rgba(26,22,38,.85)', lw: 4, line: '#7b3fe4' });
  text(BRAND, 540, 100, { font: '800 32px "Baloo 2"', fill: '#efe6ff' });
}
const QS = new URLSearchParams(location.search), NOSUB = QS.has('nosub'), COVER = QS.has('cover');
const COVER_LINES = ['Sepete kim', 'ekledi bunu?!'], COVER_SUB = 'Sormadan ekleme: doğrusu sonda';
function cover() {
  reset();
  fillOnly(rect(0, 1150, W, 420), 'rgba(20,14,28,.88)', { boil: 0 });
  COVER_LINES.forEach((l, i) => text(l, 540, 1250 + i * 112, { font: '400 88px "Paytone One"', fill: '#ffc94a', outlineW: 16 }));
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
  if (name === 'story' && t >= T.share + .3) {
    out.push({ id: 'pbi', text: 'PBI-214 Talep eden: Satış', x0: 70, y0: 380, x1: 900, y1: 440, pass: true });
    out.push({ id: 'stTitle', text: 'Sepete ek hizmet ekle', x0: 100, y0: 560, x1: 980, y1: 620 });
    out.push({ id: 'stBody1', text: 'Ana ürünü alan herkesin sepetine', x0: 150, y0: 610, x1: 930, y1: 660 });
    out.push({ id: 'stBody2', text: 'otomatik eklensin:', x0: 330, y0: 665, x1: 750, y1: 715 });
  }
  if (name === 'story') T.chips.forEach((c, i) => { if (t >= c + .15) out.push({ id: 'chip' + i, text: i ? '+ Ek Koruma' : '+ Premium Destek', x0: i ? 570 : 110, y0: 790, x1: i ? 970 : 510, y1: 890 }); });
  if (name === 'spkH' && t >= T.note + .15) out.push({ id: 'note', text: 'HEDEF Sepet ortalaması ↑', x0: 700, y0: 410, x1: 1040, y1: 640, pass: true });   // Hikmet says it aloud (subtitle)
  if ((name === 'dream' && t < T.back0 + .25) || (name === 'gaze' && t >= T.iris0 + .35)) {
    out.push({ id: 'pov', text: 'MÜŞTERİ GÖZÜNDEN', x0: 340, y0: 180, x1: 740, y1: 240 });
    out.push({ id: 'checkout', text: 'ÖDEME · Sepetim Ana ürün 999 TL', x0: 60, y0: 290, x1: 1020, y1: 470, pass: true });
    T.rows.forEach((r, i) => { if (t >= r + .15) {
      out.push({ id: 'row' + i, text: ROWS[i + 1][0] + ' ' + ROWS[i + 1][1], x0: 80, y0: 490 + i * 100, x1: 1020, y1: 560 + i * 100 });
      out.push({ id: 'auto' + i, text: 'OTOMATİK', x0: 490, y0: 500 + i * 100, x1: 700, y1: 560 + i * 100 }); } });
    out.push({ id: 'total', text: 'Toplam 1.247 TL', x0: 80, y0: 750, x1: 1020, y1: 810, pass: true });
    if (t >= T.graph + .3) out.push({ id: 'graph', text: 'Sonra… İade ↑ Şikâyet ↑', x0: 590, y0: 920, x1: 1040, y1: 1290, pass: true });   // one-word chart labels, read at a glance
  }
  if (name === 'opts') OPTS.forEach(([L, n, chips], i) => { if (t >= T.optRows[i] + .2) {
    out.push({ id: 'opt' + L, text: L + ' ' + n, x0: 60, y0: 440 + i * 205, x1: 1040, y1: 500 + i * 205 });
    out.push({ id: 'optc' + L, text: chips.map(c => c[0]).join(' '), x0: 170, y0: 505 + i * 205, x1: 1040, y1: 560 + i * 205 }); } });
  if (name === 'opts' && t >= T.decide + .15) out.push({ id: 'decide', text: 'PO KARARI ✓', x0: 660, y0: 660, x1: 1030, y1: 780 });
  if (name === 'ready') {
    if (t >= T.ready + .3) out.push({ id: 'rTitle', text: 'Ek hizmet önerisi', x0: 200, y0: 510, x1: 880, y1: 580 });
    CHECKS.forEach((s, i) => { if (t >= T.checks[i] + .15) out.push({ id: 'chk' + i, text: s, x0: 160, y0: 620 + i * 90, x1: 900, y1: 680 + i * 90 }); });
    if (t >= T.readyStamp + .15) out.push({ id: 'rStamp', text: 'SPRINTE HAZIR', x0: 450, y0: 910, x1: 960, y1: 1030, pass: true });   // stamped as Mira says it (subtitle)
  }
  if (name === 'lesson') {
    if (t >= T.lesson + .3) out.push({ id: 'les0', text: LESSON_TITLE, x0: 30, y0: 270, x1: 1050, y1: 400 });
    T.bullets.forEach((a, i) => { if (t >= a + .15) out.push({ id: 'les' + (i + 1), text: BUL[i][0], x0: 40, y0: 460 + i * 150, x1: 1040, y1: 560 + i * 150 }); });
    if (t >= T.lesson + .3) out.push({ id: 'src', text: SRC, x0: 60, y0: 1020, x1: 760, y1: 1055 });
    if (t >= T.lesson + .3) out.push({ id: 'pip', text: PIP.join(' '), x0: 60, y0: 1120, x1: 560, y1: 1290 });
  }
  if (name === 'outro' && t >= T.outro + .3) {
    out.push({ id: 'oBrand', text: 'KAPSAM DIŞI', x0: 300, y0: 1070, x1: 780, y1: 1130, pass: true });
    out.push({ id: 'handle', text: HANDLE, x0: 120, y0: 1130, x1: 960, y1: 1205, pass: true });   // also in the brand pill for the whole film
    out.push({ id: 'follow', text: 'Takipte kal!', x0: 400, y0: 1205, x1: 680, y1: 1250 });
  }
  return out;
}

function events() {
  const ev = [], add = (type, t, o = {}) => ev.push({ type, t: +t.toFixed(3), ...o });
  for (const [id, t0] of Object.entries(VO)) add('vo', t0, { id });
  for (const c of CUES) add('cue', c.t0, c);
  for (const [a, b] of SILENCE) add('silence', a, { d: b - a });
  add('amb', 0, { w: 'office', d: T.iris1 });
  add('amb', T.back0, { w: 'office', d: T.lesson - T.back0 + .1 });
  add('popIn', .2, { v: .4 });
  add('whoosh', T.share, { v: .3 }); add('popIn', T.share + .1, { v: .5 });
  T.chips.forEach(c => add('pop', c, { v: .45 }));
  for (const s of SHOTS.slice(2, 6)) add('whoosh', s[0], { v: .2 });
  add('recordScratch', T.stop, { v: .6 });
  add('popIn', T.note, { v: .6 }); add('whoosh', SHOTS[8][0], { v: .2 });
  add('whoosh', T.gaze - .05, { v: .35 }); add('boing', T.gaze, { v: .3 });
  add('portalOpen', T.portal, { v: .75 }); add('portalHum', T.portal + .1, { d: T.back1 - T.portal, v: .55 });
  add('ooh', T.portal + .15, { d: 1.2, v: .6, n: 24 });
  add('portalWhoosh', T.iris0, { v: .8 });
  T.rows.forEach(r => { add('whoosh', r, { v: .3 }); add('pop', r + .25, { v: .5 }); });
  add('boing', VO.c1 + .05, { v: .4 });
  add('panicSting', T.graph, { v: .6 }); add('ooh', T.graph + .15, { d: 1.3, v: .7, n: 26 });
  add('portalClose', T.back0, { v: .7 });
  add('laugh', T.laugh, { d: 1.6, v: 1.5, n: 32 });
  add('whoosh', T.opts, { v: .3 });
  T.optRows.forEach(r => add('popIn', r, { v: .5 }));
  add('docThud', T.decide, { v: .7 });
  add('applause', T.applause, { d: 1.2, v: 1.4 });
  add('whoosh', T.ready, { v: .3 });
  T.checks.forEach(c => add('ding', c + .05, { v: .35 }));
  add('docThud', T.readyStamp, { v: .65 });
  add('whooshBig', T.lesson, { v: .55 }); add('popIn', T.lesson + .1);
  T.bullets.forEach(a => add('popIn', a, { v: .55 }));
  add('whoosh', T.outro, { v: .35 }); add('slam', T.outro + .1, { v: .45 });
  add('applause', VO.m6 + 1.5, { d: DUR - VO.m6 - 1.5, v: 1.1 });
  return ev.sort((a, b) => a.t - b.t);
}

window.render = render; window.DUR = DUR; window.EV = events(); window.SUBS = SUBS; window.TEXTS = TEXTS;
for (const f of [SUB_FONT, '400 60px "Paytone One"', '400 40px VT323']) await document.fonts.load(f);
for (const f of ['800 30px "Baloo 2"', '400 60px "Paytone One"', '400 40px VT323']) await document.fonts.load(f, 'ğüşıöçİĞÜŞÖÇ→’✓★↑…·');
render(parseFloat(new URLSearchParams(location.search).get('t') ?? '5.5'));
window.READY = true;
