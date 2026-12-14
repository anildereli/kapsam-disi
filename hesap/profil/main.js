// Kapsam Dışı · profil fotoğrafı: Mira, mor zemin; 1080×1080 kare, yuvarlak kırpmaya güvenli (kare 1080×1920 sayfanın ortasında, y 420–1500).
import { init, frame, push, pop, translate, scale, shape, fillOnly, rect, reset, screenRect, ell } from './toon.js';
import { mira } from './mira.js';

init(document.getElementById('c'));
const Q = new URLSearchParams(location.search);
const S = +(Q.get('s') || 2.5), HY = +(Q.get('y') || 2230), HX = +(Q.get('x') || 430);
const Y0 = 420, SZ = 1080;
function render(t) {
  frame(t);
  screenRect('#1a1626');
  reset(); fillOnly(rect(0, Y0, SZ, SZ), '#7b3fe4');
  // soft rings behind the head
  for (const [r, c] of [[470, '#8d55ee'], [360, '#9d6bf2']]) { reset(); push(); translate(540, Y0 + 470); fillOnly(ell(0, 0, r, r), c); pop(); }
  reset(); push(); translate(HX, HY); scale(S);
  mira({ x: 0, y: 0, mood: 'happy', t: .2, look: [0, 0], brow: 1, armR: { h: [80, -120], bend: 40 }, badge: false });
  pop();
}
window.render = render; window.DUR = 1; window.EV = []; window.SUBS = []; window.TEXTS = () => [];
window.READY = true;
