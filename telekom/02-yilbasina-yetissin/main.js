// Kapsam Dışı · Bölüm 2: Yılbaşına Yetişsin — Sci-Fi Sitcom Toon, vertical 1080×1920
// An urgent online meeting: marketing has already announced a New Year campaign; the sprint ends tomorrow.
// Lesson (Scrum Guide 2020): the Sprint Goal is protected; new work goes to the Product Backlog and the PO orders it.
import { clamp, lerp, seg, ss, back } from '/core/lib.js';
import { W, H, INK, init, frame, g, push, pop, translate, rotate, scale, shape, fillOnly, stroke, ell, rr, rect, dot, text, screenRect, reset } from './toon.js';
import { doruk, ece, PAL } from './chars.js';
import { mira, MP } from './mira.js';
import { hikmet, withPal, PAL2, callTile } from './cast2.js';
import { DUR, q, VO, shotAt, TAGS, EVENT, T, CLOCK, DAILY_LEN, CUES, SILENCE, MEETING } from './story.js';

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
const blinkEvery = (t, n, o = 0) => { const k = Math.floor(t * 12) + o; return k % n === 0 || k % n === 1; };
function meetMin(t) {
  for (let i = 1; i < CLOCK.length; i++) if (t < CLOCK[i][0]) { const [a, va] = CLOCK[i - 1], [b, vb] = CLOCK[i]; return lerp(va, vb, (t - a) / (b - a)); }
  return CLOCK[CLOCK.length - 1][1];
}
const mmss = m => String(Math.floor(m)).padStart(2, '0') + ':' + String(Math.floor((m % 1) * 60)).padStart(2, '0');

// —— cast: new faces are palette/hair variants of the series' toon bodies ——
const FUSUN_PAL = { card: '#8e2b4f', cardS: '#6e1f3c', skinE: '#f0c4a4', skinEs: '#d8a687', pantsE: '#2b2233', pantsEs: '#1f1926', sole: '#8e2b4f', shirtE: '#fbefe0' };
const fusun = P => withPal([[PAL, FUSUN_PAL]], () => ece({ hair: 'bun', hairCol: '#5b2a2a', hairColS: '#3e1b1c', iris: '#5b3a1e', lashes: true, badge: { col: PAL2.xtel, line1: 'TELEKOM', line2: 'PAZARLAMA' }, ...P }));
const CEREN_PAL = { card: '#2ec4b6', cardS: '#22998e', skinE: '#f3cdb0', skinEs: '#dbac8c', pantsE: '#36405e', pantsEs: '#283049', sole: '#2ec4b6' };
const ceren = P => withPal([[PAL, CEREN_PAL]], () => ece({ hair: 'straight', hairCol: '#8a5a2b', hairColS: '#6b4220', iris: '#3d7a4a', lashes: true, badge: { col: PAL2.xtel, line1: 'TELEKOM', line2: 'PAZARLAMA' }, ...P }));
const TARIK_PAL = { navy: '#4a4d57', navyS: '#393b44', lime: '#f6f3ea', limeS: '#d9d4c7', hairK: '#a7a4a0', skinK: '#e9bc98', skinKs: '#cf9d78', shoeK: '#2b2b33' };
const tarik = P => withPal([[PAL2, TARIK_PAL]], () => hikmet({ badge: { col: PAL2.ylan, line1: 'YAZILIM', line2: 'MÜDÜR' }, ...P }));
const MOOD_SM = { happy: .6, angry: -.5, sad: -.7, neutral: .1 };
function mP(t, o = {}) {
  const m = talk('MİRA', t), tq = q(t), mood = o.mood || 'happy';
  return { t, mood, look: [.3, -.1], blink: blinkEvery(t, 31), mouth: m.talking ? { o: m.o * 1.1, w: m.w, sm: MOOD_SM[mood] } : undefined, headTilt: m.talking ? (m.o - .3) * .1 : Math.sin(tq * 1.7) * .03, ...o };
}
const eP = (who, t, o = {}, blinkN = 33) => {
  const m = talk(who, t), tq = q(t);
  return { t, look: [.3, -.1], blink: blinkEvery(t, blinkN, 3), mouth: { o: m.o, w: m.w, sm: m.talking ? .5 : .6 }, headTilt: m.talking ? Math.sin(tq * 5) * .05 : 0, ...o };
};
function people(t, o = {}) {
  const hk = talk('HİKMET', t), tk = talk('TARIK', t), kr = talk('KEREM', t), tq = q(t);
  return {
    FUS: { label: 'FÜSUN HANIM · Pazarlama Direktörü', short: 'FÜSUN HANIM', draw: fusun, home: 'window', wall: '#f3e1e6', zoom: .9, talking: talk('FÜSUN', t).talking, muted: false, P: eP('FÜSUN', t, o.fus, 29) },
    CER: { label: 'CEREN · Pazarlama', short: 'CEREN', draw: ceren, home: 'shelf', wall: '#dff3ef', zoom: .9, talking: talk('CEREN', t).talking, muted: !talk('CEREN', t).talking, P: eP('CEREN', t, o.cer, 37) },
    HIK: { label: 'HİKMET · PO', short: 'HİKMET', draw: hikmet, home: 'shelf', wall: '#f1dcc0', talking: hk.talking, muted: false, P: { look: [.2, -.1], mouth: { o: .2 + hk.o * .9, w: hk.w * 1.1, sm: .9 }, blink: blinkEvery(t, 29, 5), headTilt: hk.talking ? .06 * Math.sin(tq * 6) : 0, smileEyes: .4, ...(o.hik || {}) } },
    TAR: { label: 'TARIK BEY · Delivery Müdürü', short: 'TARIK BEY', draw: tarik, home: 'window', wall: '#e4e6ee', talking: tk.talking, muted: !tk.talking, P: { look: [.3, -.1], mouth: { o: tk.talking ? .1 + tk.o * .8 : .1, w: tk.w, sm: .8 }, blink: blinkEvery(t, 41, 2), headTilt: tk.talking ? .05 * Math.sin(tq * 3) : .02, smileEyes: .6, brow: .2, ...(o.tar || {}) } },
    MIRA: { label: 'MİRA · Analist / SM', short: 'MİRA', draw: mira, home: 'office', zoom: .9, talking: talk('MİRA', t).talking, muted: !talk('MİRA', t).talking, P: mP(t, o.mira) },
    KER: { label: 'KEREM · Yazılımcı', short: 'KEREM', draw: doruk, home: 'office', wall: '#d6cfbd', talking: kr.talking, muted: !kr.talking, P: { lid: .55, look: [-.2, 0], holdR: 'mug', armR: { h: [40, 100], bend: 44 }, mouth: { o: kr.o, w: kr.w, sm: -.3 }, headTilt: .06, ...(o.ker || {}) } },
  };
}

// —— meeting window (screen space) ——
const TOP = 270, BOT = 1290;
function chrome(t, { title = MEETING, share = false } = {}) {
  reset(); screenRect('#1a1626');
  shape(rr(24, 150, 1032, 100, 22), { fill: '#2b2638', lw: 6 });
  shape(rr(44, 172, 56, 56, 14), { fill: '#e8463c', lw: 4 });
  shape(rr(54, 188, 26, 24, 4), { fill: '#fff', lw: 2 }); shape([[80, 196], [92, 188], [92, 212], [80, 204]], { fill: '#fff', lw: 2 });
  text(title, 116, 200, { font: '800 36px "Baloo 2"', fill: '#efe6ff', align: 'left' });
  const m = meetMin(t), red = m >= DAILY_LEN;
  shape(rr(812, 168, 224, 64, 18), { fill: red ? '#5a1a22' : '#14301e', lw: 5 });
  dot(842, 200, 9, '#4fd06a');
  text(mmss(m), 944, 200, { font: '400 64px VT323', fill: '#7cff8a' });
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
const ALL = ['FUS', 'CER', 'HIK', 'TAR', 'MIRA', 'KER'];
const others = (P, k) => ALL.filter(x => x !== k).map(x => P[x]);
function spk(t, key, o) { chrome(t); const P = people(t, o); speaker(t, P[key], others(P, key)); }

// the press clipping Füsun holds up to the camera
function clipping(t) {
  return (x, y, w, h) => {
    const k = back(clamp((t - T.paper) / .35), 1.6); if (k <= 0) return;
    push(); translate(x + w * .76, y + h * .6 + (1 - k) * h * .6); rotate(-.1 + Math.sin(t * 2) * .02);
    shape(rr(-170, -130, 340, 260, 10), { fill: '#fbf7ec', lw: 6 });
    fillOnly(rect(-170, -130, 340, 62), '#e8463c', { boil: .2 });
    text('SON DAKİKA', 0, -98, { font: '400 40px "Paytone One"', fill: '#fff' });
    text('YILBAŞI', 0, -20, { font: '400 52px "Paytone One"', fill: INK });
    text('KAMPANYASI!', 0, 40, { font: '400 46px "Paytone One"', fill: '#e8463c' });
    for (let i = 0; i < 3; i++) fillOnly(rr(-140, 84 + i * 14, 280 - i * 60, 7, 3), '#cfc6b3', { boil: .2 });
    pop();
  };
}

const SH = {};
SH.spkF = (t, tq) => {
  chrome(t); const P = people(t, { fus: { armR: tq > T.paper ? { h: [70, -30], bend: 40 } : undefined } });
  speaker(t, { ...P.FUS, over: clipping(t) }, others(P, 'FUS'));
};
SH.spkC = t => spk(t, 'CER', { mira: { mood: 'happy', nerv: .15, mouth: { o: .05, w: 1, sm: .3 } } });
SH.spkM1 = (t, tq) => {
  const fz = tq >= T.scratch + .15;
  spk(t, 'MIRA', { mira: fz ? { mood: 'happy', nerv: .3, look: [.5, -.2], eyeS: 1.1, mouth: talk('MİRA', t).talking ? { o: talk('MİRA', t).o, w: .9, sm: .25 } : { o: .05, w: 1.1, sm: .3 } } : {} });
};
SH.spkT = t => spk(t, 'TAR', { mira: { mood: 'angry', nerv: .2, look: [.4, -.1], mouth: { o: 0, w: 1, sm: -.2 } } });
SH.spkK = (t, tq) => {
  const sip = ss(seg(tq, 12.2, 12.45)) * (1 - ss(seg(tq, 12.8, 13.0)));   // deadpan sip while the audience laughs
  spk(t, 'KER', { ker: { look: [-.3, -.1], lid: .72, armR: { h: [lerp(40, 70, sip), lerp(100, -40, sip)], bend: 44 } } });
};
SH.spkH = t => spk(t, 'HIK', { mira: { mood: 'angry', nerv: .35, look: [.4, -.2], mouth: { o: .05, w: 1, sm: -.4 } }, ker: { lid: .8 } });
SH.react = t => {
  chrome(t);
  const P = people(t, { mira: { mood: 'angry', nerv: .5, look: [0, 0], mouth: { o: .15, w: 1.1, sm: -.6 } }, fus: { look: [-.4, .1] }, cer: { look: [-.4, .1], mouth: { o: .2, w: .8, sm: 0 } }, tar: { look: [-.4, .1], mouth: { o: .05, w: 1, sm: .3 } }, hik: { look: [-.4, .1] }, ker: { lid: .5, look: [-.3, 0] } });
  gallery(t, [P.FUS, P.CER, P.HIK, P.TAR, { ...P.MIRA, talking: true }, P.KER]);
};
SH.spkM2 = (t, tq) => {
  chrome(t, { share: tq >= T.share });
  const m = talk('MİRA', t), calm = ss(seg(tq, 16.6, 17.1));
  const P = people(t, { mira: { mood: calm > .5 ? 'neutral' : 'angry', look: [.3, -.1], mouth: m.talking ? { o: m.o, w: m.w, sm: .4 } : { o: 0, w: 1, sm: .4 } } });
  speaker(t, P.MIRA, others(P, 'MIRA'));
};

// the lesson: Mira shares a slide (Scrum Guide 2020)
const BUL = [['Sprint hedefi korunur', '#ff8270'], ['Yeni istek → Product Backlog', '#2ec4b6'], ['Sırayı PO belirler, yönetici değil', PAL2.navy], ['Acilse: sonraki sprintin hedefi', PAL.hood]];
SH.lesson = t => {
  chrome(t, { title: 'Mira ekranını paylaşıyor', share: true });
  const k = back(clamp((t - T.lesson - .05) / .3), 1.6);
  reset(); push(); translate(540, TOP + 410); scale(k);
  shape(rr(-516, -410, 1032, 820, 22), { fill: '#fff8e8', lw: 7 });
  fillOnly(rr(-516, -410, 1032, 130, 22), '#3a3550');
  text('YENİ İSTEK · DOĞRUSU', 0, -342, { font: '400 66px "Paytone One"', fill: '#ffc94a' });
  BUL.forEach(([s, col], i) => {
    const y = -200 + i * 128, a = ss(seg(t, T.bullets[i], T.bullets[i] + .25)); if (a <= 0) return;
    g.globalAlpha = a;
    push(); translate(-440, y); scale(back(clamp((t - T.bullets[i]) / .25), 2));
    shape(ell(0, 0, 38, 38, 22), { fill: col, lw: 6 });
    text(String(i + 1), 0, 3, { font: '400 44px "Paytone One"', fill: '#fff' });
    pop();
    text(s, -380, y + 2, { font: '800 50px "Baloo 2"', fill: INK, align: 'left' });
    g.globalAlpha = 1;
  });
  text('Kaynak: Scrum Guide 2020 (scrumguides.org)', -470, 360, { font: '800 26px "Baloo 2"', fill: '#7a6f8e', align: 'left' });
  const ls = back(clamp((t - T.logo) / .3), 2.2);
  if (ls > 0) { push(); translate(292, 290); rotate(-.07); scale(ls); shape(rr(-210, -58, 420, 116, 18), { fill: '#7b3fe4', lw: 6 }); text('KAPSAM DIŞI', 0, -16, { font: '400 50px "Paytone One"', fill: '#ffc94a' }); text('Yazılım Mizahı', 0, 32, { font: '800 32px "Baloo 2"', fill: '#ffffff' }); pop(); }
  pop();
  const P = people(t, { mira: { mood: 'happy', look: [.3, -.1] } });
  reset(); callTile(560, TOP + 846, 496, 360, { ...P.MIRA, zoom: .85 }, t);
  reset(); text('Sprint Goal', 290, TOP + 920, { font: '400 54px "Paytone One"', fill: '#efe6ff' });
  text('2 hafta · tek hedef', 290, TOP + 990, { font: '400 46px VT323', fill: '#c9b8ff' });
  text('PO ile konuşulur', 290, TOP + 1036, { font: '400 46px VT323', fill: '#c9b8ff' });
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
    push(); translate(44, 290); scale(back(seg(t, a, a + .18), 2.2));
    g.font = '400 50px VT323'; const w1 = Math.max(g.measureText('▶ ' + l1).width, g.measureText(l2).width) + 50;
    shape(rr(0, 0, Math.max(300, w1), 116, 12), { fill: bg_, lw: 7 });
    text('▶ ' + s1 + (n < l1.length && Math.floor(t * 6) % 2 ? '█' : ''), 22, 38, { font: '400 50px VT323', fill: fg, align: 'left' });
    text(s2, 24, 86, { font: '400 44px VT323', fill: '#c0392b', align: 'left' });
    pop();
  }
}
const WHO = { 'MİRA': ['MİRA', MP.card], KEREM: ['KEREM', PAL.hood], 'HİKMET': ['HİKMET', PAL2.navy], 'FÜSUN': ['FÜSUN HANIM', FUSUN_PAL.card], CEREN: ['CEREN', '#1f9d92'], TARIK: ['TARIK BEY', TARIK_PAL.navy] };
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
const BRAND = 'Kapsam Dışı · Yazılım Mizahı';
function brand() {
  reset(); g.font = '800 30px "Baloo 2"'; const w = g.measureText(BRAND).width + 44;
  shape(rr(540 - w / 2, 74, w, 50, 25), { fill: 'rgba(26,22,38,.82)', lw: 4, line: '#7b3fe4' });
  text(BRAND, 540, 100, { font: '800 30px "Baloo 2"', fill: '#efe6ff' });
}
const QS = new URLSearchParams(location.search), NOSUB = QS.has('nosub'), COVER = QS.has('cover');
const COVER_LINES = ['Sprint yarın bitiyor,', 'kampanya basında!'], COVER_SUB = 'Yeni istek sprint ortasında: doğrusu sonda';
function cover() {
  reset();
  fillOnly(rect(0, 1150, W, 420), 'rgba(20,14,28,.88)', { boil: 0 });
  COVER_LINES.forEach((l, i) => text(l, 540, 1250 + i * 112, { font: '400 88px "Paytone One"', fill: '#ffc94a', outlineW: 16 }));
  text(COVER_SUB, 540, 1490, { font: '800 44px "Baloo 2"', fill: '#ffffff', outlineW: 10 });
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
  out.push({ id: 'ui', text: 'toplantı arayüzü: başlık, süre, kare adları', x0: 24, y0: 150, x1: 1056, y1: 1290, pass: true });
  for (const [a, b, l1, l2] of TAGS) if (t >= a && t < b) out.push({ id: 'tag' + a, text: l1 + ' ' + l2, x0: 44, y0: 290, x1: 600, y1: 406 });
  if (t >= EVENT.t0 + .15 && t < EVENT.t1 - .1) {
    out.push({ id: 'evTitle', text: EVENT.title, x0: 60, y0: EVENT.y + 30, x1: 1020, y1: EVENT.y + 110 });
    out.push({ id: 'evDesc', text: EVENT.desc, x0: 120, y0: EVENT.y + 110, x1: 960, y1: EVENT.y + 150 });
    out.push({ id: 'evSprint', text: EVENT.sprint, x0: 60, y0: EVENT.y + 5, x1: 600, y1: EVENT.y + 45, pass: true });
  }
  if (name === 'spkF' && t >= T.paper + .2) out.push({ id: 'paper', text: 'SON DAKİKA YILBAŞI KAMPANYASI!', x0: 640, y0: 560, x1: 1040, y1: 860 });
  if (name === 'lesson') {
    if (t >= T.lesson + .3) out.push({ id: 'les0', text: 'YENİ İSTEK · DOĞRUSU', x0: 30, y0: 270, x1: 1050, y1: 400 });
    T.bullets.forEach((a, i) => { if (t >= a + .15) out.push({ id: 'les' + (i + 1), text: BUL[i][0], x0: 40, y0: 420 + i * 128, x1: 1040, y1: 520 + i * 128 }); });
    if (t >= T.lesson + .3) out.push({ id: 'src', text: 'Kaynak: Scrum Guide 2020 (scrumguides.org)', x0: 60, y0: 1020, x1: 610, y1: 1055 });
    if (t >= T.lesson + .3) out.push({ id: 'pip', text: 'Sprint Goal 2 hafta · tek hedef PO ile konuşulur', x0: 60, y0: 1150, x1: 540, y1: 1330 });
    if (t >= T.logo + .2) out.push({ id: 'logo', text: 'KAPSAM DIŞI Yazılım Mizahı', x0: 620, y0: 880, x1: 1060, y1: 1030 });
  }
  return out;
}

function events() {
  const ev = [], add = (type, t, o = {}) => ev.push({ type, t: +t.toFixed(3), ...o });
  for (const [id, t0] of Object.entries(VO)) add('vo', t0, { id });
  for (const c of CUES) add('cue', c.t0, c);
  for (const [a, b] of SILENCE) add('silence', a, { d: b - a });
  add('amb', 0, { w: 'office', d: T.lesson + .1 });
  add('ding', .1, { v: .5 }); add('popIn', .2, { v: .4 });
  add('flick', T.paper, { v: .7 }); add('cloth', T.paper + .05, { v: .6 });
  for (const s of [4.6, 6.5, 8.4, 10.75, 12.95, 15.35, 16.6]) add('whoosh', s, { v: .25 });
  // the studio audience: surprise, laughs, applause (crowd.py)
  add('ooh', T.ooh1, { d: 1.0, v: .7, n: 18 });
  add('laugh', T.laugh1, { d: 1.9, v: 1.0, n: 32 });
  add('ooh', T.steam + .05, { d: 1.0, v: .65, n: 26 });
  add('laugh', T.laugh2, { d: 1.2, v: .7, n: 18 });
  add('applause', T.logo + .15, { d: DUR - T.logo - .15, v: 1.1 });
  add('recordScratch', T.scratch);
  add('slurp', 12.35, { d: .45 });
  add('panicSting', T.steam, { v: .8 }); add('buzz', T.steam + .05, { d: .6, v: .5 });
  add('rclick', T.share); add('whooshBig', T.lesson, { v: .6 }); add('popIn', T.lesson + .1);
  T.bullets.forEach(a => add('popIn', a, { v: .6 }));
  add('slam', T.logo, { v: .45 });
  return ev.sort((a, b) => a.t - b.t);
}

window.render = render; window.DUR = DUR; window.EV = events(); window.SUBS = SUBS; window.TEXTS = TEXTS;
for (const f of [SUB_FONT, '400 60px "Paytone One"', '400 40px VT323']) await document.fonts.load(f);
for (const f of ['800 30px "Baloo 2"', '400 60px "Paytone One"', '400 40px VT323']) await document.fonts.load(f, 'ğüşıöçİĞÜŞÖÇ→’');
render(parseFloat(new URLSearchParams(location.search).get('t') ?? '5.5'));
window.READY = true;
