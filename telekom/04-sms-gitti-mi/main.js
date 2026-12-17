// Kapsam Dışı · Telekom 04: SMS Gitti mi? Gitti! — Sci-Fi Sitcom Toon, vertical 1080×1920
// Operations opens a production defect; the mail hits the whole team; Mira calls everyone in. The CRM change: the SMS used to go on every
// campaign-participation change, now only when the change is an upsell. Ayşe's only test case checked "was the SMS sent?" — which the old code passes too.
// Lesson (ISTQB CTFL v4.0 · decision table testing; AS-IS/TO-BE analysis): every AS-IS → TO-BE difference is a test case; removed behaviour gets a negative test.
import { clamp, lerp, seg, ss, back } from '/core/lib.js';
import { W, H, INK, init, frame, g, push, pop, translate, rotate, scale, shape, fillOnly, stroke, ell, rr, rect, dot, text, screenRect, reset } from './toon.js';
import { doruk, PAL } from './chars.js';
import { mira, MP } from './mira.js';
import { ayse, withPal, PAL2, callTile } from './cast2.js';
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

// —— cast: Berk (operasyon, nöbetçi) is a palette/hair variant of Kerem's hoodie body, with a red on-call headset ——
const BERK_PAL = { hood: '#37475e', hoodS: '#2a374a', hairD: '#6b3e1f', skinD: '#e3b08a', skinDs: '#c79270', stub: '#d4a07c', phones: '#e8463c', phonesS: '#b8322a', jog: '#3b3f4a', jogS: '#2c2f37' };
const berk = P => withPal([[PAL, BERK_PAL]], () => doruk(P));
const MOOD_SM = { happy: .6, angry: -.5, sad: -.7, neutral: .1 };
function mP(t, o = {}) {
  const m = talk('MİRA', t), tq = q(t), mood = o.mood || 'happy';
  return { t, mood, look: [.3, -.1], blink: blinkEvery(t, 31), mouth: m.talking ? { o: m.o * 1.1, w: m.w, sm: MOOD_SM[mood] } : undefined, headTilt: m.talking ? (m.o - .3) * .1 : Math.sin(tq * 1.7) * .03, ...o };
}
const dP = (who, t, o = {}, base = {}) => {   // hoodie body (Kerem, Berk) driven by a voice
  const v = talk(who, t), tq = q(t);
  return { lid: .5, look: [-.2, 0], mouth: { o: v.talking ? .08 + v.o * .8 : 0, w: v.w, sm: -.3 }, blink: blinkEvery(t, 37, 4), headTilt: v.talking ? .05 * Math.sin(tq * 5) : .06, ...base, ...o };
};
function people(t, o = {}) {
  const ay = talk('AYŞE', t);
  return {
    BERK: { label: 'BERK · Operasyon', short: 'BERK', draw: berk, home: 'shelf', wall: '#d3e3d6', talking: talk('BERK', t).talking, muted: !talk('BERK', t).talking, P: dP('BERK', t, o.berk, { lid: .25, look: [.2, -.1] }) },
    KER: { label: 'KEREM · Yazılımcı', short: 'KEREM', draw: doruk, home: 'office', wall: '#d6cfbd', talking: talk('KEREM', t).talking, muted: !talk('KEREM', t).talking, P: dP('KEREM', t, o.ker, { holdR: 'mug', armR: { h: [40, 100], bend: 44 } }) },
    AYSE: { label: 'AYŞE · Testçi', short: 'AYŞE', draw: ayse, home: 'shelf', wall: '#d8cfe8', talking: ay.talking, muted: !ay.talking, P: { look: [.2, -.1], mouth: { o: ay.o, w: ay.w, sm: ay.talking ? .1 : .2 }, brow: ay.talking ? .9 : 0, blink: blinkEvery(t, 37, 9), headTilt: ay.talking ? -.08 : 0, ...(o.ayse || {}) } },
    MIRA: { label: 'MİRA · Analist / SM', short: 'MİRA', draw: mira, home: 'office', zoom: .9, talking: talk('MİRA', t).talking, muted: !talk('MİRA', t).talking, P: mP(t, o.mira) },
  };
}
const ALL = ['BERK', 'KER', 'AYSE', 'MIRA'];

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

// —— 1. Berk's defect form ——
const FORM = [['Başlık', 'Upsell olmayan değişiklikte SMS gidiyor'], ['Uygulama', 'CRM · Kampanya katılım'], ['Sürüm', 'v4.12 (dün canlıya çıktı)'], ['Atanan', 'Kapsam Dışı Agile']];
function defectShot(t, tq) {
  reset(); screenRect('#1a1626');
  bar('Defect kaydı · CRM', { col: '#2ec4b6' });
  shape(rr(24, 470, 1032, 560, 22), { fill: '#f7f3ea', lw: 6 });
  fillOnly(rr(30, 476, 1020, 76, 16), '#e6dfd0', { boil: .1 });
  text('YENİ DEFECT', 60, 514, { font: '400 46px "Paytone One"', fill: INK, align: 'left' });
  chip(700, 514, 'KRİTİK', '#e8463c', '#fff', 34); chip(880, 514, 'CANLI', '#3a3550', '#ffc94a', 34);
  FORM.forEach(([k, v], i) => {
    const y = 600 + i * 92, n = Math.max(0, Math.floor((t - .25 - i * .35) * 34));
    text(k, 60, y, { font: '800 30px "Baloo 2"', fill: '#7a6f8e', align: 'left' });
    shape(rr(230, y - 32, 800, 64, 12), { fill: '#ffffff', lw: 4 });
    text(v.slice(0, n) + (n < v.length && n > 0 && Math.floor(t * 8) % 2 ? '|' : ''), 250, y + 2, { font: '800 34px "Baloo 2"', fill: INK, align: 'left' });
  });
  const pressed = t >= T.send && t < T.send + .18, sent = t >= T.send;
  push(); translate(860, 975); if (pressed) scale(.92);
  shape(rr(-150, -36, 300, 72, 36), { fill: sent ? '#4fd06a' : '#7b3fe4', lw: 6 });
  text(sent ? 'GÖNDERİLDİ ✓' : 'GÖNDER', 0, 2, { font: '400 38px "Paytone One"', fill: '#fff' });
  pop();
  // the cursor travels to the button
  const k = ss(seg(t, 1.2, T.send - .05));
  cursor(lerp(560, 880, k), lerp(1240, 985, k), pressed);
  // a little envelope flies off to everyone
  if (sent) {
    const f = clamp((t - T.send) / .6); if (f < 1) { push(); translate(lerp(860, 1000, f), lerp(960, 140, f)); rotate(-.3); scale(1 - f * .4);
      shape(rr(-44, -30, 88, 60, 8), { fill: '#fff', lw: 5 }); stroke([[-44, -30], [0, 4], [44, -30]], 5); pop(); }
  }
  // Berk at his desk, under the form
  const P = people(t, { berk: { look: [.5, -.3], lid: .3, armR: { h: [60, 60], bend: 30 } } });
  reset(); callTile(24, 1050, 540, 420, { ...P.BERK, talking: false, muted: true }, t);
  text('Operasyon · Nöbet', 810, 1180, { font: '800 36px "Baloo 2"', fill: '#c9b8ff' });
  text('09:12', 810, 1280, { font: '400 110px VT323', fill: '#7cff8a' });
}

// —— 2. the mail lands: banner + three quick reactions ——
function mailBanner(t) {
  if (t < T.mail - .02 || t >= T.mailEnd) return;
  const k = back(seg(t, T.mail, T.mail + .25), 1.6), out = ss(seg(t, T.mailEnd - .25, T.mailEnd));
  reset(); push(); translate(0, (1 - k) * -220 - out * 220);
  shape(rr(40, 282, 1000, 136, 26), { fill: '#ffffff', lw: 7 });
  push(); translate(118, 350); rotate(Math.sin(t * 40) * .06 * Math.max(0, 1 - (t - T.mail) * 2));
  shape(rr(-46, -32, 92, 64, 10), { fill: '#e8463c', lw: 5 }); stroke([[-46, -32], [0, 6], [46, -32]], 5, { line: '#ffffff' });
  pop();
  text('Operasyon · Berk · şimdi', 190, 316, { font: '800 28px "Baloo 2"', fill: '#7a6f8e', align: 'left' });
  text('KRİTİK: Yanlış müşteriye SMS', 190, 372, { font: '400 46px "Paytone One"', fill: '#c0392b', align: 'left' });
  pop();
}
function spray(cx, cy, t0, t) {   // coffee spit
  const d = t - t0; if (d < 0 || d > .7) return;
  for (let i = 0; i < 22; i++) {
    const a = -.45 + (i % 11) * .09, v = 900 + (i * 137) % 700, r = 40 + v * d, x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r + 700 * d * d;
    shape(ell(x, y, 7 + (i % 3) * 4, 5 + (i % 2) * 3, 10), { fill: '#7a4a28', lw: 3 });
  }
}
function exclaim(x, y, t0, t, col = '#ffc94a') {
  const k = back(seg(t, t0, t0 + .2), 2.2); if (k <= 0) return;
  push(); translate(x, y); scale(k); rotate(.12);
  text('!', 0, 0, { font: '400 150px "Paytone One"', fill: col, outlineW: 12 }); pop();
}
function mailShot(t, tq) {
  reset(); screenRect('#1a1626');
  bar('Gelen kutusu', { col: '#7b3fe4' });
  const [f0, f1, f2] = T.faces, x = 24, y = 440, w = 1032, h = 1020;
  const P = people(t, {
    ker: { lid: 0, look: [.3, -.2], brow: 1, mouth: { o: .9, w: .7, sm: -.2 }, armR: { h: [60, -10], bend: 50 }, headTilt: -.1 },
    ayse: { lid: 0, look: [0, -.2], brow: 1.2, mouth: { o: .85, w: .65, sm: -.3 }, sweat: 1, headTilt: .08 },
    mira: { mood: 'sad', nerv: .7, lid: 0, mouth: { o: .7, w: .6, sm: -.6 }, look: [0, 0], sweat: 1, headTilt: 0 },
  });
  const cur = t < f1 ? ['KER', f0] : t < f2 ? ['AYSE', f1] : ['MIRA', f2];
  const zk = 1 + .15 * ss(seg(t, cur[1], cur[1] + .5));
  reset(); callTile(x, y, w, h, { ...P[cur[0]], zoom: (P[cur[0]].zoom ?? 1) * .82 * zk, talking: false }, t);
  if (cur[0] === 'KER') spray(x + w * .7, y + h * .69, T.spit, t);
  reset(); exclaim(x + w - 120, y + 160, cur[1] + .1, t, cur[0] === 'MIRA' ? '#e8463c' : '#ffc94a');
}

// —— 3. Mira creates the group and calls everyone in ——
const MEMBERS = [['BERK', '#37475e'], ['KEREM', '#2f6b55'], ['AYŞE', PAL2.zlan], ['MİRA', MP.card]];
function callShot(t, tq) {
  if (t < T.join[0] - .05) {
    reset(); screenRect('#1a1626');
    bar('Sohbet · Yeni grup', { col: '#4fd06a' });
    shape(rr(24, 470, 1032, 700, 22), { fill: '#f7f3ea', lw: 6 });
    text('Grup adı', 60, 520, { font: '800 30px "Baloo 2"', fill: '#7a6f8e', align: 'left' });
    shape(rr(60, 550, 960, 90, 16), { fill: '#ffffff', lw: 5 });
    text(MEETING, 90, 596, { font: '400 52px "Paytone One"', fill: '#c0392b', align: 'left' });
    MEMBERS.forEach(([n, c], i) => { const a = back(seg(t, 5.75 + i * .07, 5.95 + i * .07), 2); if (a <= 0) return;
      push(); translate(60 + i * 240, 700); scale(a); translate(-0, 0); chip(0, 0, n, c, '#fff', 36); pop(); });
    const pressed = t >= T.ring && t < T.ring + .15;
    push(); translate(540, 920); if (pressed) scale(.9);
    if (t >= T.ring) for (let r = 0; r < 2; r++) { const p = ((t - T.ring) * 2 + r * .5) % 1; g.globalAlpha = 1 - p; shape(ell(0, 0, 140 + p * 120, 70 + p * 60, 30), { fill: null, stroke: true, closed: true, lw: 6, line: '#4fd06a' }); g.globalAlpha = 1; }
    shape(rr(-170, -62, 340, 124, 62), { fill: '#4fd06a', lw: 7 });
    text('ARA', 0, 4, { font: '400 64px "Paytone One"', fill: '#fff' });
    pop();
    cursor(lerp(760, 560, ss(seg(t, 5.7, T.ring - .05))), lerp(1150, 935, ss(seg(t, 5.7, T.ring - .05))), pressed);
    return;
  }
  chrome(t);
  const P = people(t, { berk: { look: [.2, 0] } });
  const order = ['MIRA', 'BERK', 'KER', 'AYSE'], js = [T.join[0] - .05, ...T.join];
  gallery(t, order.map((k, i) => ({ ...P[k], k: back(seg(t, js[i], js[i] + .22), 1.4) })));
}

// —— 4. Berk's phone: the SMS the downgrade customer received ——
function smsPhone(t) {
  return (x, y, w, h) => {
    const k = back(clamp((t - T.sms) / .3), 1.6); if (k <= 0) return;
    push(); translate(x + w * .77, y + h * .55 + (1 - k) * h * .7); rotate(.06);
    shape(rr(-150, -260, 300, 520, 40), { fill: '#2b2638', lw: 7 });
    shape(rr(-130, -226, 260, 450, 22), { fill: '#f4f1ea', lw: 4 });
    text('SMS', 0, -196, { font: '800 28px "Baloo 2"', fill: '#7a6f8e' });
    shape(rr(-124, -150, 248, 150, 26), { fill: '#7b3fe4', lw: 5 });
    text('Yükselttiğiniz', 0, -110, { font: '800 29px "Baloo 2"', fill: '#fff' });
    text('için teşekkürler!', 0, -66, { font: '800 29px "Baloo 2"', fill: '#fff' });
    text('★', 104, -150, { font: '400 40px "Paytone One"', fill: '#ffc94a' });
    if (t >= T.sms + .5) { push(); translate(0, 80); rotate(-.05); scale(back(seg(t, T.sms + .5, T.sms + .75), 2));
      shape(rr(-124, -40, 248, 80, 14), { fill: '#fff3a8', lw: 5 });
      text('100 → 25 Mbps', 0, 2, { font: '800 34px "Baloo 2"', fill: '#c0392b' }); pop();
      text('paketini düşürdü', 0, 150, { font: '800 26px "Baloo 2"', fill: '#c0392b' }); }
    pop();
  };
}

// —— 5. Ayşe shares her test cases ——
function tcScreen(t) {
  reset();
  const x = 24, y = TOP, w = 1032, h = 820;
  shape(rr(x, y, w, h, 18), { fill: '#f4f1ea', lw: 6 });
  fillOnly(rr(x + 6, y + 6, w - 12, 70, 14), '#ddd6c8', { boil: .1 });
  for (const [i, c] of [[0, '#e8463c'], [1, '#ffc94a'], [2, '#4fd06a']]) dot(x + 44 + i * 34, y + 41, 11, c);
  text('Test case’ler · SMS talebi', x + 170, y + 42, { font: '800 30px "Baloo 2"', fill: '#6b6478', align: 'left' });
  if (t < T.tc) return;
  const k = back(seg(t, T.tc, T.tc + .3), 1.5);
  push(); translate(0, (1 - k) * 60); g.globalAlpha = clamp(k);
  const cols = [[x + 30, 'ID'], [x + 190, 'Adım'], [x + 560, 'Beklenen'], [x + 800, 'Sonuç']];
  fillOnly(rr(x + 20, y + 110, w - 40, 64, 10), '#3a3550');
  cols.forEach(([cx, s]) => text(s, cx + 14, y + 143, { font: '800 30px "Baloo 2"', fill: '#ffc94a', align: 'left' }));
  shape(rr(x + 20, y + 186, w - 40, 110, 12), { fill: '#ffffff', lw: 5 });
  text('TC-01', x + 44, y + 242, { font: '400 44px "Paytone One"', fill: INK, align: 'left' });
  text('Kampanyayı', x + 204, y + 224, { font: '800 34px "Baloo 2"', fill: INK, align: 'left' });
  text('değiştir', x + 204, y + 264, { font: '800 34px "Baloo 2"', fill: INK, align: 'left' });
  text('SMS gelir', x + 574, y + 242, { font: '800 34px "Baloo 2"', fill: INK, align: 'left' });
  chip(x + 812, y + 242, '✓ GEÇTİ', '#4fd06a', '#fff', 32);
  g.globalAlpha = 1; pop();
  // the missing row: an empty, dashed TC-02 under Mira's question
  if (t >= T.gap) {
    const a = back(seg(t, T.gap, T.gap + .3), 2);
    push(); translate(x + w / 2, y + 370); scale(a); rotate(Math.sin(t * 9) * .01);
    g.setLineDash([18, 12]); shape(rr(-w / 2 + 20, -55, w - 40, 110, 12), { fill: 'rgba(232,70,60,.08)', stroke: true, closed: true, lw: 5, line: '#e8463c' }); g.setLineDash([]);
    text('TC-02', -w / 2 + 44, 0, { font: '400 44px "Paytone One"', fill: '#e8463c', align: 'left' });
    text('Upsell yok', -w / 2 + 204, 0, { font: '800 34px "Baloo 2"', fill: '#e8463c', align: 'left' });
    push(); translate(-70, 0); chip(0, 0, 'NEGATİF', '#e8463c', '#fff', 30); pop();
    text('?', 230, 0, { font: '400 64px "Paytone One"', fill: '#e8463c' });
    text('?', 330, 0, { font: '400 64px "Paytone One"', fill: '#e8463c' });
    pop();
  }
  text('Toplam: 1 test case', x + w / 2, y + 740, { font: '400 54px "Paytone One"', fill: '#c0392b' });
}

const SH = {};
SH.defect = defectShot;
SH.mail = mailShot;
SH.call = callShot;
SH.spkB = t => spk(t, 'BERK', { berk: { lid: .15, brow: .8 }, mira: { mood: 'sad', nerv: .3 }, ayse: { brow: .8 } }, { tile: { over: smsPhone(t), cx: .34 } });
SH.spkK0 = t => spk(t, 'KER', { ker: { holdR: 'mug', armR: { h: [70, 30], bend: 40 }, lid: .55, look: [.2, -.1] }, ayse: { brow: .5 }, mira: { mood: 'neutral', nerv: .3 } }, { tile: { cx: .4 } });
SH.spkA = t => spk(t, 'AYSE', { ayse: { brow: 1, headTilt: .06 }, mira: { mood: 'neutral', nerv: .2 } });
SH.spkM = t => spk(t, 'MIRA', { mira: { mood: 'neutral' } });
SH.tc = (t, tq) => {
  chrome(t, { share: true });
  tcScreen(t);
  const P = people(t, { mira: { mood: t > T.gap ? 'angry' : 'neutral', nerv: .2 }, berk: { lid: .3, look: [.3, -.2] }, ayse: t > VO.a2 + 1.2 ? { mouth: { o: .05, w: 1.1, sm: .5 }, brow: .9, look: [-.3, .1] } : {} });
  thumbRow(t, P);
};
SH.spkK = t => spk(t, 'KER', { ker: { holdR: 'mug', lid: .6 }, mira: { mood: 'angry', nerv: .3 }, ayse: { brow: 1, mouth: { o: .5, w: .7, sm: -.2 } } }, { tile: { cx: .4 } });
SH.spkA2 = t => spk(t, 'AYSE', { ayse: { brow: .6, headTilt: -.1, look: [-.2, -.1] }, mira: { mood: 'angry', nerv: .45 }, ker: { lid: .7 } });
SH.react = t => {
  chrome(t);
  const P = people(t, { mira: { mood: 'angry', nerv: .55, look: [0, 0], mouth: { o: .15, w: 1.1, sm: -.6 }, sweat: 1 }, berk: { lid: .7, look: [0, .4], headTilt: .2 }, ker: { lid: .75, look: [-.3, 0] }, ayse: { look: [.4, .1], mouth: { o: .05, w: 1.1, sm: .6 } } });
  gallery(t, [P.BERK, P.KER, P.AYSE, { ...P.MIRA, talking: true }]);
};

// —— the lesson: what to watch for when writing a test case (ISTQB CTFL v4.0 · ISTQB glossary "test case") ——
const BUL = [['Kabul kriterinden türetilir', '#2ec4b6'], ['Kalkan AS-IS davranışı → negatif case', '#e8463c'], ['Beklenen sonuç net yazılır', PAL2.navy]];
const LESSON_TITLE = 'TEST CASE TASARIMI';
SH.lesson = t => {
  chrome(t, { title: 'Mira ekranını paylaşıyor', share: true });
  const k = back(clamp((t - T.lesson - .05) / .3), 1.6);
  reset(); push(); translate(540, TOP + 410); scale(k);
  shape(rr(-516, -410, 1032, 820, 22), { fill: '#fff8e8', lw: 7 });
  fillOnly(rr(-516, -410, 1032, 130, 22), '#3a3550');
  text(LESSON_TITLE, 0, -342, { font: '400 66px "Paytone One"', fill: '#ffc94a' });
  BUL.forEach(([s, col], i) => {
    const y = -180 + i * 150, a = ss(seg(t, T.bullets[i], T.bullets[i] + .25)); if (a <= 0) return;
    g.globalAlpha = a;
    push(); translate(-440, y); scale(back(clamp((t - T.bullets[i]) / .25), 2));
    shape(ell(0, 0, 40, 40, 22), { fill: col, lw: 6 });
    text(String(i + 1), 0, 3, { font: '400 46px "Paytone One"', fill: '#fff' });
    pop();
    text(s, -376, y + 2, { font: '800 46px "Baloo 2"', fill: INK, align: 'left' });
    g.globalAlpha = 1;
  });
  text('Kaynak: ISTQB CTFL v4.0 · ISTQB Sözlüğü', -470, 360, { font: '800 26px "Baloo 2"', fill: '#7a6f8e', align: 'left' });
  pop();
  const P = people(t, { mira: { mood: 'happy', look: [.3, -.1] } });
  reset(); callTile(600, TOP + 832, 456, 236, { ...P.MIRA, zoom: .85 }, t);
  reset();
  ['Eski kodda da', 'geçen test,', 'değişikliği', 'kanıtlamaz.'].forEach((s, i) => text(s, 300, TOP + 862 + i * 56, { font: '400 52px VT323', fill: i === 3 ? '#ffc94a' : '#c9b8ff' }));
};
// —— outro: Mira waves, the account handle ——
const HANDLE = '@kapsamdisi.yazilim';
SH.outro = t => {
  chrome(t);
  const P = people(t, { mira: { mood: 'happy', look: [.2, -.1] } });
  reset(); callTile(24, TOP, 1032, 760, { ...P.MIRA, zoom: .78 }, t);
  const k = back(seg(t, T.outro + .1, T.outro + .4), 1.8);
  reset(); push(); translate(540, 1150); scale(k); rotate(-.02);
  shape(rr(-470, -110, 940, 220, 26), { fill: '#7b3fe4', lw: 8 });
  text('KAPSAM DIŞI', 0, -52, { font: '400 52px "Paytone One"', fill: '#ffc94a' });
  text(HANDLE, 0, 18, { font: '400 64px "Paytone One"', fill: '#ffffff' });
  text('Takipte kal!', 0, 76, { font: '800 34px "Baloo 2"', fill: '#fff3a8' });
  pop();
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
const WHO = { 'MİRA': ['MİRA', MP.card], BERK: ['BERK', '#37475e'], KEREM: ['KEREM', '#2f6b55'], 'AYŞE': ['AYŞE', PAL2.zlan] };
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
  reset(); g.font = '800 30px "Baloo 2"'; const w = g.measureText(BRAND).width + 44;
  shape(rr(540 - w / 2, 74, w, 50, 25), { fill: 'rgba(26,22,38,.82)', lw: 4, line: '#7b3fe4' });
  text(BRAND, 540, 100, { font: '800 30px "Baloo 2"', fill: '#efe6ff' });
}
const QS = new URLSearchParams(location.search), NOSUB = QS.has('nosub'), COVER = QS.has('cover');
const COVER_LINES = ['SMS gitti mi?', 'Gitti… yanlış kişiye!'], COVER_SUB = 'Eksik test case: doğrusu sonda';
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
  mailBanner(t);
  eventCard(t);
  brand();
  if (!NOSUB) subs(t);
  if (COVER) cover();
}

function TEXTS(t) {
  const out = [], name = shotAt(t)[2];
  out.push({ id: 'brand', text: BRAND, x0: 230, y0: 74, x1: 850, y1: 124, pass: true });
  out.push({ id: 'ui', text: 'arayüz: başlık, süre, kare adları', x0: 24, y0: 150, x1: 1056, y1: 1290, pass: true });
  if (t >= EVENT.t0 + .15 && t < EVENT.t1 - .1) {
    out.push({ id: 'evTitle', text: EVENT.title, x0: 60, y0: EVENT.y + 30, x1: 1020, y1: EVENT.y + 110 });
    out.push({ id: 'evDesc', text: EVENT.desc, x0: 120, y0: EVENT.y + 110, x1: 960, y1: EVENT.y + 150 });
    out.push({ id: 'evSprint', text: EVENT.sprint, x0: 60, y0: EVENT.y + 5, x1: 600, y1: EVENT.y + 45, pass: true });
  }
  if (name === 'defect') {
    out.push({ id: 'form', text: 'defect formu alanları', x0: 24, y0: 470, x1: 1056, y1: 1030, pass: true });
    if (t >= .3) out.push({ id: 'krit', text: 'KRİTİK CANLI', x0: 690, y0: 480, x1: 1040, y1: 550 });
  }
  if (t >= T.mail + .1 && t < T.mailEnd - .1) out.push({ id: 'mail', text: 'KRİTİK: Yanlış müşteriye SMS', x0: 180, y0: 340, x1: 1030, y1: 405 });
  if (name === 'call' && t < T.join[0]) out.push({ id: 'group', text: MEETING, x0: 60, y0: 550, x1: 1020, y1: 640, pass: true });
  if (name === 'spkB' && t >= T.sms + .2) out.push({ id: 'sms', text: 'Yükselttiğiniz için teşekkürler!', x0: 720, y0: 560, x1: 1000, y1: 700 });
  if (name === 'spkB' && t >= T.sms + .7) out.push({ id: 'mbps', text: '100 → 25 Mbps', x0: 720, y0: 740, x1: 1000, y1: 820 });
  if (name === 'tc' && t >= T.tc + .2) {
    out.push({ id: 'tc1', text: 'TC-01 Kampanyayı değiştir SMS gelir GEÇTİ', x0: 44, y0: 456, x1: 1036, y1: 566 });
    out.push({ id: 'total', text: 'Toplam: 1 test case', x0: 250, y0: 980, x1: 830, y1: 1040 });
  }
  if (name === 'tc' && t >= T.gap + .2) out.push({ id: 'tc2', text: 'TC-02 Upsell yok NEGATİF ? ?', x0: 44, y0: 585, x1: 1036, y1: 695 });
  if (name === 'lesson') {
    if (t >= T.lesson + .3) out.push({ id: 'les0', text: LESSON_TITLE, x0: 30, y0: 270, x1: 1050, y1: 400 });
    T.bullets.forEach((a, i) => { if (t >= a + .15) out.push({ id: 'les' + (i + 1), text: BUL[i][0], x0: 40, y0: 460 + i * 150, x1: 1040, y1: 560 + i * 150 }); });
    if (t >= T.lesson + .3) out.push({ id: 'src', text: 'Kaynak: ISTQB CTFL v4.0 · ISTQB Sözlüğü', x0: 60, y0: 1020, x1: 700, y1: 1055 });
    if (t >= T.lesson + .3) out.push({ id: 'pip', text: 'Eski kodda da geçen test, değişikliği kanıtlamaz.', x0: 60, y0: 1110, x1: 560, y1: 1330 });
  }
  if (name === 'outro' && t >= T.outro + .3) {
    out.push({ id: 'oBrand', text: 'KAPSAM DIŞI', x0: 300, y0: 1070, x1: 780, y1: 1130, pass: true });   // the brand, also on screen all along
    out.push({ id: 'handle', text: HANDLE, x0: 120, y0: 1130, x1: 960, y1: 1205 });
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
  for (let i = 0; i < 9; i++) add('tick', .35 + i * .17, { v: .5 });      // Berk types
  add('rclick', T.send); add('whoosh', T.send + .08, { v: .4 });
  // the mail lands: one ding per face, the panic sting, the audience gasps
  T.faces.forEach((f, i) => add('ding', f + .05, { v: .5 + i * .1 }));
  add('panicSting', T.mail, { v: .8 }); add('ooh', T.mail + .15, { d: 1.4, v: .7, n: 26 });
  add('glorp', T.spit, { v: .8 }); add('boing', T.faces[1] + .1, { v: .5 }); add('recordScratch', T.faces[2] + .02, { v: .55 });
  add('rclick', T.ring); add('startBeep', T.ring + .05, { v: .8 });
  T.join.forEach(j => add('blip', j, { v: .6 }));
  for (const s of [6.9, 10.9, 13.5, 15.85, 21.95, 24.3]) add('whoosh', s, { v: .25 });
  add('popIn', T.sms, { v: .6 }); add('pop', T.sms + .5, { v: .4 });
  add('laugh', T.laugh1, { d: 1.2, v: .8, n: 26 });
  add('rclick', T.click); add('popIn', T.tc, { v: .5 }); add('popIn', T.gap, { v: .6 });
  add('laugh', T.sad + .2, { d: 1.0, v: .5, n: 16 });
  add('ooh', T.ooh, { d: 1.0, v: .65, n: 26 });
  add('laugh', T.laugh2, { d: 1.6, v: 1.0, n: 32 });
  add('whooshBig', T.lesson, { v: .6 }); add('whoosh', T.outro, { v: .35 }); add('popIn', T.lesson + .1);
  T.bullets.forEach(a => add('popIn', a, { v: .6 }));
  add('slam', T.outro + .1, { v: .45 });
  add('applause', VO.m4 + 1.95, { d: DUR - VO.m4 - 1.95, v: 1.1 });
  return ev.sort((a, b) => a.t - b.t);
}

window.render = render; window.DUR = DUR; window.EV = events(); window.SUBS = SUBS; window.TEXTS = TEXTS;
for (const f of [SUB_FONT, '400 60px "Paytone One"', '400 40px VT323']) await document.fonts.load(f);
for (const f of ['800 30px "Baloo 2"', '400 60px "Paytone One"', '400 40px VT323']) await document.fonts.load(f, 'ğüşıöçİĞÜŞÖÇ→’✓★↑');
render(parseFloat(new URLSearchParams(location.search).get('t') ?? '5.5'));
window.READY = true;
