// Kapsam Dışı · Telekom 03: Demo Değil, Review — Sci-Fi Sitcom Toon, vertical 1080×1920
// Online Sprint Review: the big boss wants 40 slides, the live demo hits a test environment put into 'planned' maintenance two minutes before, the PO wants a sign-off.
// Lesson (Scrum Guide 2020): the Sprint Review is a working session, not a presentation or a gate; the Increment is inspected with stakeholders and the Product Backlog adapted.
import { clamp, lerp, seg, ss, back } from '/core/lib.js';
import { W, H, INK, init, frame, g, push, pop, translate, rotate, scale, shape, fillOnly, stroke, ell, rr, rect, dot, text, screenRect, reset } from './toon.js';
import { doruk, PAL } from './chars.js';
import { mira, MP } from './mira.js';
import { ayse, hikmet, withPal, PAL2, callTile } from './cast2.js';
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
const EROL_PAL = { navy: '#24283a', navyS: '#1a1d2b', lime: '#ffffff', limeS: '#dcdcdc', hairK: '#d9d6d0', skinK: '#efc6a6', skinKs: '#d6a888', shoeK: '#1b1b22' };
const erol = P => withPal([[PAL2, EROL_PAL]], () => hikmet({ bald: true, tie: '#c0392b', badge: { col: PAL2.ylan, line1: 'YAZILIM', line2: 'GM' }, ...P }));
const CENK_PAL = { navy: '#5b6270', navyS: '#474d59', lime: '#e8f1ff', limeS: '#c9d6ea', hairK: '#2a2026', skinK: '#d9a27a', skinKs: '#bd8660', shoeK: '#2b2b33' };
const cenk = P => withPal([[PAL2, CENK_PAL]], () => hikmet({ stache: false, beard: true, tie: '#2a62c9', badge: { col: PAL2.xtel, line1: 'TELEKOM', line2: 'IT' }, ...P }));
const MOOD_SM = { happy: .6, angry: -.5, sad: -.7, neutral: .1 };
function mP(t, o = {}) {
  const m = talk('MİRA', t), tq = q(t), mood = o.mood || 'happy';
  return { t, mood, look: [.3, -.1], blink: blinkEvery(t, 31), mouth: m.talking ? { o: m.o * 1.1, w: m.w, sm: MOOD_SM[mood] } : undefined, headTilt: m.talking ? (m.o - .3) * .1 : Math.sin(tq * 1.7) * .03, ...o };
}
const kP = (who, t, o = {}, base = {}) => {   // suit-and-moustache body (hikmet) driven by a voice
  const v = talk(who, t), tq = q(t);
  return { look: [.3, -.1], mouth: { o: v.talking ? .1 + v.o * .85 : .1, w: v.w, sm: .7 }, blink: blinkEvery(t, 37, 4), headTilt: v.talking ? .05 * Math.sin(tq * 5) : 0, smileEyes: .4, ...base, ...o };
};
function people(t, o = {}) {
  const ay = talk('AYŞE', t), tq = q(t);
  return {
    EROL: { label: 'EROL BEY · Genel Müdür', short: 'EROL BEY', draw: erol, home: 'window', wall: '#e9e2d4', talking: talk('EROL', t).talking, muted: false, P: kP('EROL', t, o.erol, { brow: .3 }) },
    CENK: { label: 'CENK BEY · IT Direktörü', short: 'CENK BEY', draw: cenk, home: 'shelf', wall: '#dbe6f3', talking: talk('CENK', t).talking, muted: !talk('CENK', t).talking, P: kP('CENK', t, o.cenk) },
    HIK: { label: 'HİKMET · PO', short: 'HİKMET', draw: hikmet, home: 'shelf', wall: '#f1dcc0', talking: talk('HİKMET', t).talking, muted: false, P: kP('HİKMET', t, o.hik, { smileEyes: .5 }) },
    AYSE: { label: 'AYŞE · Testçi', short: 'AYŞE', draw: ayse, home: 'shelf', wall: '#d8cfe8', talking: ay.talking, muted: !ay.talking, P: { look: [.2, -.1], mouth: { o: ay.o, w: ay.w, sm: ay.talking ? .1 : .2 }, brow: ay.talking ? .9 : 0, blink: blinkEvery(t, 37, 9), headTilt: ay.talking ? -.08 : 0, ...(o.ayse || {}) } },
    MIRA: { label: 'MİRA · Analist / SM', short: 'MİRA', draw: mira, home: 'office', zoom: .9, talking: talk('MİRA', t).talking, muted: !talk('MİRA', t).talking, P: mP(t, o.mira) },
    KER: { label: 'KEREM · Yazılımcı', short: 'KEREM', draw: doruk, home: 'office', wall: '#d6cfbd', talking: false, muted: true, P: { lid: .55, look: [-.2, 0], holdR: 'mug', armR: { h: [40, 100], bend: 44 }, mouth: { o: 0, w: 1, sm: -.3 }, headTilt: .06, ...(o.ker || {}) } },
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
const ALL = ['EROL', 'CENK', 'HIK', 'AYSE', 'MIRA', 'KER'];
const others = (P, k) => ALL.filter(x => x !== k).map(x => P[x]);
function spk(t, key, o, extra = {}) { chrome(t, extra.chrome); const P = people(t, o); speaker(t, { ...P[key], ...extra.tile }, others(P, key)); }

// Erol's deck: a presentation file that flies into his tile, slide counter racing to 40
function deck(t) {
  return (x, y, w, h) => {
    const k = back(clamp((t - T.deck) / .35), 1.6); if (k <= 0) return;
    push(); translate(x + w * .74, y + h * .58 + (1 - k) * h * .6); rotate(.08);
    for (let i = 3; i >= 0; i--) shape(rr(-150 + i * 12, -110 - i * 12, 300, 200, 10), { fill: i ? '#f3e6c8' : '#fffaf0', lw: 6 });
    fillOnly(rect(-150, -110, 300, 46), '#e8463c', { boil: .2 });
    text('SUNUM_SON', 0, -86, { font: '800 30px "Baloo 2"', fill: '#fff' });
    const n = Math.min(40, Math.max(1, Math.floor((t - T.deck) * 22)));
    text(n + ' SLAYT', 0, 10, { font: '400 64px "Paytone One"', fill: INK });
    for (let i = 0; i < 2; i++) fillOnly(rr(-110, 52 + i * 16, 220 - i * 70, 8, 4), '#cfc6b3', { boil: .2 });
    pop();
  };
}
// the shared screen: a browser on Z's test environment that answers 503
function screen503(t) {
  reset();
  const x = 24, y = TOP, w = 1032, h = 820;
  shape(rr(x, y, w, h, 18), { fill: '#f4f1ea', lw: 6 });
  fillOnly(rr(x + 6, y + 6, w - 12, 70, 14), '#ddd6c8', { boil: .1 });
  for (const [i, c] of [['#e8463c', 0], ['#ffc94a', 1], ['#4fd06a', 2]].map(([c, i]) => [i, c])) dot(x + 44 + i * 34, y + 41, 11, c);
  shape(rr(x + 160, y + 20, 700, 42, 21), { fill: '#ffffff', lw: 4 });
  text('crm-test.local/satis', x + 186, y + 42, { font: '800 26px "Baloo 2"', fill: '#6b6478', align: 'left' });
  const on = t >= T.e503;
  if (!on) {   // loading spinner
    push(); translate(540, y + 430); rotate(t * 8);
    for (let i = 0; i < 8; i++) { push(); rotate(i * Math.PI / 4); g.globalAlpha = .2 + i / 10; shape(rr(-8, -70, 16, 34, 8), { fill: '#7b3fe4', lw: 0, stroke: false }); pop(); }
    g.globalAlpha = 1; pop();
    text('Yükleniyor…', 540, y + 560, { font: '800 40px "Baloo 2"', fill: '#6b6478' });
  } else {
    const k = back(clamp((t - T.e503) / .3), 2.2);
    push(); translate(540, y + 380); scale(k); rotate(Math.sin(t * 30) * .01 * Math.max(0, 1 - (t - T.e503)));
    text('503', 0, 0, { font: '400 230px "Paytone One"', fill: '#e8463c', outlineW: 14 });
    pop();
    text('Servis kullanılamıyor', 540, y + 560, { font: '800 52px "Baloo 2"', fill: INK });
    text('Planlı bakım · 09:00–18:00 · Test Ekibi', 540, y + 630, { font: '800 34px "Baloo 2"', fill: '#6b6478' });
    // the joke: "planned", but announced two minutes before it started
    if (t >= T.e503 + .6) { const n = back(clamp((t - T.e503 - .6) / .3), 2); push(); translate(540, y + 690); rotate(-.03); scale(n);
      shape(rr(-190, -26, 380, 52, 12), { fill: '#fff3a8', lw: 4 });
      text('Duyuru: bugün 08:58', 0, 2, { font: '800 32px "Baloo 2"', fill: '#c0392b' }); pop(); }
    // a little broken plug
    push(); translate(540, y + 770); rotate(-.1);
    shape(rr(-70, -22, 60, 44, 10), { fill: '#3a3550', lw: 5 }); shape(rr(20, -22, 60, 44, 10), { fill: '#3a3550', lw: 5 });
    stroke([[-130, 0], [-70, 0]], 6); stroke([[80, 0], [140, 0]], 6);
    for (const dy of [-10, 10]) stroke([[-10, dy], [6, dy]], 5);
    pop();
  }
}
// Hikmet's rubber stamp
function stamp(t) {
  return (x, y, w, h) => {
    const k = back(clamp((t - T.stamp) / .35), 1.6); if (k <= 0) return;
    const bang = Math.max(0, Math.sin((t - T.stamp - .5) * 9)) * (t > T.stamp + .5 ? 1 : 0);
    push(); translate(x + w * .78, y + h * .52 + (1 - k) * h * .6 - bang * 26); rotate(-.12);
    shape(rr(-26, -150, 52, 110, 18), { fill: '#8a5a2b', lw: 6 });
    shape(ell(0, -160, 46, 30, 16), { fill: '#a0703c', lw: 6 });
    shape(rr(-120, -46, 240, 70, 10), { fill: '#3a3550', lw: 6 });
    shape(rr(-130, 24, 260, 26, 8), { fill: '#c0392b', lw: 5 });
    pop();
    push(); translate(x + w * .66, y + h * .84); rotate(-.08);
    shape(rr(-170, -46, 340, 92, 12), { fill: 'rgba(255,255,255,.0)', lw: 7, line: '#c0392b', stroke: true, closed: true });
    text('ONAYLANDI', 0, 4, { font: '400 62px "Paytone One"', fill: '#c0392b' });
    pop();
  };
}

const SH = {};
SH.spkE = (t, tq) => spk(t, 'EROL', { erol: { armR: tq > T.deck ? { h: [70, -20], bend: 40 } : undefined }, mira: { mood: 'happy', nerv: .1 } }, { tile: { over: deck(t) } });
SH.spkM1 = t => spk(t, 'MIRA', { mira: { mood: 'happy' } });
SH.spkC = t => spk(t, 'CENK', { cenk: { smileEyes: .7 } });
SH.share = (t, tq) => {
  chrome(t, { share: true });
  screen503(t);
  const P = people(t, { mira: { mood: tq > T.e503 + .2 ? 'sad' : 'happy', nerv: tq > T.e503 ? .4 : 0 }, erol: { mouth: { o: .5, w: .7, sm: -.4 }, brow: .9 }, cenk: { mouth: { o: .4, w: .7, sm: -.2 }, brow: .8 }, hik: { mouth: { o: .3, w: .8, sm: 0 } } });
  const list = ALL.map(k => P[k]), n = list.length, gap = 12, tw = (1032 - gap * (n - 1)) / n;
  list.forEach((tl, i) => { reset(); callTile(24 + i * (tw + gap), TOP + 836, tw, BOT - TOP - 836, tl, t); });
};
SH.spkA = t => spk(t, 'AYSE', { mira: { mood: 'sad', nerv: .2 }, ayse: { look: [-.3, .2], mouth: { o: .05, w: 1.1, sm: .4 }, brow: .9, headTilt: -.1 } });
SH.spkE2 = t => spk(t, 'EROL', { erol: { brow: .8, smileEyes: .8 }, mira: { mood: 'angry', nerv: .2, mouth: { o: 0, w: 1, sm: -.3 } } });
SH.spkH = (t, tq) => spk(t, 'HIK', { hik: { armR: tq > T.stamp ? { h: [80, -40], bend: 40, fist: true } : undefined }, mira: { mood: 'angry', nerv: .35, look: [.4, -.2], mouth: { o: .05, w: 1, sm: -.4 } } }, { tile: { over: stamp(t) } });
SH.react = t => {
  chrome(t);
  const P = people(t, { mira: { mood: 'angry', nerv: .5, look: [0, 0], mouth: { o: .15, w: 1.1, sm: -.6 } }, erol: { look: [-.4, .1] }, cenk: { look: [-.4, .1] }, hik: { look: [-.4, .1] }, ayse: { look: [.4, .1] }, ker: { lid: .5, look: [-.3, 0] } });
  gallery(t, [P.EROL, P.CENK, P.HIK, P.AYSE, { ...P.MIRA, talking: true }, P.KER]);
};

// the lesson: Mira shares a slide (Scrum Guide 2020)
const BUL = [['Sunum değil, çalışma toplantısı', '#ff8270'], ['Çalışan Increment incelenir', '#2ec4b6'], ['Product Backlog birlikte güncellenir', PAL2.navy], ['Onay kapısı değil', PAL.hood]];
const LESSON_TITLE = 'SPRINT REVIEW · DOĞRUSU';

SH.lesson = t => {
  chrome(t, { title: 'Mira ekranını paylaşıyor', share: true });
  const k = back(clamp((t - T.lesson - .05) / .3), 1.6);
  reset(); push(); translate(540, TOP + 410); scale(k);
  shape(rr(-516, -410, 1032, 820, 22), { fill: '#fff8e8', lw: 7 });
  fillOnly(rr(-516, -410, 1032, 130, 22), '#3a3550');
  text(LESSON_TITLE, 0, -342, { font: '400 66px "Paytone One"', fill: '#ffc94a' });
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
  reset(); text('Sprint Review', 290, TOP + 920, { font: '400 54px "Paytone One"', fill: '#efe6ff' });
  text('en çok 4 saat', 290, TOP + 990, { font: '400 46px VT323', fill: '#c9b8ff' });
  text('(1 aylık sprintte)', 290, TOP + 1036, { font: '400 46px VT323', fill: '#c9b8ff' });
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
const WHO = { 'MİRA': ['MİRA', MP.card], 'HİKMET': ['HİKMET', PAL2.navy], EROL: ['EROL BEY', '#24283a'], CENK: ['CENK BEY', '#5b6270'], 'AYŞE': ['AYŞE', PAL2.zlan] };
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
const COVER_LINES = ['Müdür 40 slayt istedi,', 'demo ortamı kapalı!'], COVER_SUB = 'Sprint Review sunum değil: doğrusu sonda';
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
  if (name === 'spkE' && t >= T.deck + .2) out.push({ id: 'deck', text: 'SUNUM_SON 40 SLAYT', x0: 600, y0: 560, x1: 1040, y1: 860 });
  if (name === 'share') {
    out.push({ id: 'url', text: 'tarayıcı adres çubuğu', x0: 180, y0: 290, x1: 880, y1: 330, pass: true });
    if (t >= T.e503 + .1) out.push({ id: 'e503', text: '503 Servis kullanılamıyor', x0: 200, y0: 560, x1: 880, y1: 860 });
    if (t >= T.e503 + .1) out.push({ id: 'maint', text: 'Planlı bakım 09:00–18:00 Test Ekibi', x0: 200, y0: 880, x1: 880, y1: 920, pass: true });
    if (t >= T.e503 + .7) out.push({ id: 'duyuru', text: 'Duyuru: bugün 08:58', x0: 350, y0: 934, x1: 730, y1: 986 });
  }
  if (name === 'spkH' && t >= T.stamp + .2) out.push({ id: 'stamp', text: 'ONAYLANDI', x0: 530, y0: 870, x1: 900, y1: 990 });
  if (name === 'lesson') {
    if (t >= T.lesson + .3) out.push({ id: 'les0', text: LESSON_TITLE, x0: 30, y0: 270, x1: 1050, y1: 400 });
    T.bullets.forEach((a, i) => { if (t >= a + .15) out.push({ id: 'les' + (i + 1), text: BUL[i][0], x0: 40, y0: 420 + i * 128, x1: 1040, y1: 520 + i * 128 }); });
    if (t >= T.lesson + .3) out.push({ id: 'src', text: 'Kaynak: Scrum Guide 2020 (scrumguides.org)', x0: 60, y0: 1020, x1: 610, y1: 1055 });
    if (t >= T.lesson + .3) out.push({ id: 'pip', text: 'Sprint Review en çok 4 saat (1 aylık sprintte)', x0: 60, y0: 1150, x1: 540, y1: 1330 });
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
  add('flick', T.deck, { v: .7 }); add('cardTap', T.deck + .1, { v: .5 });
  for (const s of [3.45, 6.7, 12.3, 13.85, 17.1, 20.75]) add('whoosh', s, { v: .25 });
  add('rclick', T.click);
  // the studio audience: surprise, laughs, applause (crowd.py)
  add('ooh', T.e503 + .25, { d: 1.0, v: .5, n: 22 });
  add('laugh', T.chuckle, { d: 1.0, v: .55, n: 16 });
  add('laugh', T.laugh, { d: 1.9, v: 1.0, n: 32 });
  add('thud', T.stamp + .55, { v: .5 }); add('thud', T.stamp + 1.25, { v: .5 });
  add('ooh', T.steam + .05, { d: 1.0, v: .65, n: 26 });
  add('applause', T.logo + .15, { d: DUR - T.logo - .15, v: 1.1 });
  add('panicSting', T.steam, { v: .8 }); add('buzz', T.steam + .05, { d: .6, v: .5 });
  add('whooshBig', T.lesson, { v: .6 }); add('popIn', T.lesson + .1);
  T.bullets.forEach(a => add('popIn', a, { v: .6 }));
  add('slam', T.logo, { v: .45 });
  return ev.sort((a, b) => a.t - b.t);
}

window.render = render; window.DUR = DUR; window.EV = events(); window.SUBS = SUBS; window.TEXTS = TEXTS;
for (const f of [SUB_FONT, '400 60px "Paytone One"', '400 40px VT323']) await document.fonts.load(f);
for (const f of ['800 30px "Baloo 2"', '400 60px "Paytone One"', '400 40px VT323']) await document.fonts.load(f, 'ğüşıöçİĞÜŞÖÇ→’');
render(parseFloat(new URLSearchParams(location.search).get('t') ?? '5.5'));
window.READY = true;
