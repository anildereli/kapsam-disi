// Kapsam Dışı · kadro kartı: the series' reference sheet for the revised cast (1080×1920 still).
import { W, H, INK, init, frame, g, push, pop, translate, scale, shape, fillOnly, stroke, rr, rect, text, screenRect, reset } from './toon.js';
import { doruk, PAL, analyst2 } from './chars.js';
import { mira } from './mira.js';
import { ayse, hikmet, withPal, PAL2, callScreen } from './cast2.js';

init(document.getElementById('c'));
const DUR = 2;
const yazilimci2 = P => withPal([[PAL, { hood: '#6b4fa8', hoodS: '#553c8a', skinD: '#e8b48e', skinDs: '#c99470', stub: '#d9a27c', hairD: '#5a3a26', phones: '#9ccf3c', phonesS: '#7eae27' }]], () => doruk(P));
const testci2 = P => withPal([[PAL2, { sweater: '#4caf7d', sweaterS: '#368a5f', hairS: '#b5452f', skinS: '#f0c8a8', skinSs: '#d6a888' }]], () => ayse(P));

function panel(y, h, col, head) {
  reset(); shape(rr(30, y, W - 60, h, 36), { fill: col, lw: 7 });
  if (head) { shape(rr(60, y - 26, head.length * 22 + 60, 52, 18), { fill: INK, lw: 0, stroke: false }); text(head, 90 + head.length * 11, y, { font: '800 30px "Baloo 2"', fill: '#fff' }); }
}
function label(str, x, y, sub) {
  reset(); text(str, x, y, { font: '400 40px "Paytone One"', fill: INK });
  if (sub) text(sub, x, y + 40, { font: '800 26px "Baloo 2"', fill: '#5a4f6e' });
}
const at = (x, y, s, fn) => { reset(); push(); translate(x, y); scale(s); fn(); pop(); };

function render(t) {
  frame(t);
  screenRect('#f3ead8');
  reset(); text('KAPSAM DIŞI', W / 2, 74, { font: '400 72px "Paytone One"', fill: '#7b3fe4' });
  text('Yazılım Mizahı · KADRO', W / 2, 136, { font: '800 40px "Baloo 2"', fill: INK });

  // —— row 1: Mira, three modes ——
  panel(190, 640, '#fde3cf', 'MİRA · KIDEMLİ ANALİST + SCRUM MASTER');
  const ms = .74, fy = 748;
  at(190, fy, ms, () => mira({ x: 0, y: 0, mood: 'happy', t, look: [.3, 0], armR: { h: [80, -120], bend: 40 } }));
  at(540, fy, ms, () => mira({ x: 0, y: 0, mood: 'angry', t, lean: .04, armR: { h: [30, 150], bend: 20, fist: true }, armL: { h: [-30, 150], bend: -20, fist: true } }));
  at(890, fy, ms, () => mira({ x: 0, y: 0, mood: 'sad', t: t + .3, lean: -.05, headTilt: .12, look: [0, .6], sq: .97 }));
  label('GÜLER YÜZLÜ', 190, 788); label('SİNİRLİ', 540, 788); label('MORALİ BOZUK', 890, 788);

  // —— row 2: the office crew (hybrid) ——
  panel(890, 560, '#dfe9f7', 'OFİS · HİBRİT · haftada 2 gün birlikte');
  const os = .66, oy = 1350;
  at(200, oy, os, () => analyst2({ x: 0, y: 0, t, look: [.2, 0], mouth: { o: .2, sm: .8 }, brow: 0 }));
  at(545, oy, os, () => doruk({ x: 0, y: 0, t, holdR: 'mug', lid: .55 }));
  at(870, oy, os, () => yazilimci2({ x: 0, y: 0, t, face: -1, lid: .45, mouth: { sm: .1 } }));
  label('SELİN', 200, 1380, 'Kıdemli analist'); label('KEREM', 545, 1380, 'Yazılımcı'); label('ORKUN', 870, 1380, 'Yazılımcı');

  // —— row 3: remote people on the call ——
  panel(1500, 390, '#e7def5', 'REMOTE · toplantılara online katılır');
  reset(); push(); translate(W / 2, 1712);
  callScreen([
    { label: 'AYŞE · Testçi', short: 'AYŞE', draw: ayse, wall: '#d8cfe8', home: 'shelf', muted: true, P: { look: [.2, 0] } },
    { label: 'AHMET · Testçi', short: 'AHMET', draw: testci2, wall: '#cfe3d8', home: 'window', muted: true, P: { look: [.2, 0] } },
    { label: 'HİKMET · PO', short: 'HİKMET', draw: hikmet, wall: '#f1dcc0', home: 'shelf', talking: true, P: { mouth: { o: .5 } } },
  ], t, { w: 960, h: 330, title: 'Görüntülü görüşme', stand: false });
  pop();
}

window.render = render; window.DUR = DUR; window.EV = []; window.SUBS = []; window.TEXTS = () => [];
for (const f of ['400 40px "Paytone One"', '800 30px "Baloo 2"']) await document.fonts.load(f, 'ğüşıöçİĞÜŞÖÇ');
window.READY = true;
