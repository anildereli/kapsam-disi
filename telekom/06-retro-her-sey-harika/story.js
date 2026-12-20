// story.js — single source of truth: picture, subtitles, foley and music cues all read these numbers
// Kapsam Dışı · 06: Retro: Her Şey Harikaydı (Sprint 22, gün 10/10 · Sprint Retrospective, Start / Stop / Continue).
// Characters step at 12 fps (q); the camera moves every frame (smooth).
export const DUR = 51.85;
export const ANIM_FPS = 12;
export const q = t => Math.floor(t * ANIM_FPS + 1e-6) / ANIM_FPS;
export const BEAT = .5;
export const TEAM = 'Kapsam Dışı Agile';
export const MEETING = 'RETROSPECTIVE · SPRINT 22';

export const VO = { m0: .35, t1: 5.95, k1: 8.45, a1: 10.56, m1: 12.86, m2: 16.05, t2: 22.35, a2: 25.1, k2: 29.0, m3: 30.8, a3: 35.4, m4: 40.75, m5: 49.2 };

export const SHOTS = [
  [0, 3.5, 'open'],         // the call gallery; Mira opens the retro (event card)
  [3.5, 5.7, 'board'],      // she shares the Start / Stop / Continue board
  [5.7, 8.7, 'spkT'],      // Tarık Bey joins "just to listen" — with a notebook: PERFORMANS NOTLARI · ooo
  [8.7, 15.95, 'board'],   // Continue fills with "all great"; the camera glides to Stop: one card, stamped S19–S22 · sad trombone + laugh
  [15.95, 22.25, 'spkM'],   // Mira thanks him: the retro is the team's safe space, she'll share the outcomes
  [22.25, 25.0, 'leave'],   // "Kolay gelsin!" — his tile goes dark; the team exhales
  [25.0, 40.65, 'board'],   // Ayşe: definitions change without notice; the cards pour in; dot voting; the top Start card gets an owner: Ayşe, Sprint 23 · applause
  [40.65, 49.1, 'lesson'],  // Scrum Guide 2020 · Kerth's Prime Directive
  [49.1, DUR, 'outro'],       // "stay tuned for more" · @kapsamdisi.yazilim
];
export const shotAt = t => SHOTS.find(s => t >= s[0] && t < s[1]) || SHOTS[SHOTS.length - 1];
export const shotIndex = t => { const i = SHOTS.findIndex(s => t >= s[0] && t < s[1]); return i < 0 ? SHOTS.length - 1 : i; };

export const TAGS = [];
export const EVENT = { t0: 0, t1: 3.5, y: 282, sprint: 'SPRINT 22 · GÜN 10/10', title: 'SPRINT RETROSPECTIVE', desc: 'Ekip sprinti değerlendirir' };

export const T = {
  board: 3.5,
  tarik: 5.75,              // Tarık Bey joins
  book: 5.85,               // the notebook comes up
  cardK: 9.0, cardA: 11.2,  // "Her şey harika", "Sorun yok, aynen devam" land in Continue
  stamps: [13.9, 14.15, 14.4, 14.65],   // S19 S20 S21 S22 on the old Stop card
  laugh1: 15.65,
  left: 24.15,              // Tarık Bey leaves the call
  rain: [25.3, 27.0, 29.55, 29.25, 29.9],  // the cards pour in (see CARDS in main.js)
  laugh2: 30.65,
  vote0: 32.55, vote1: 34.35, // dot voting
  winner: 35.05,            // the top Start card lights up
  owner: 35.75,             // "SAHİP: AYŞE · SPRINT 23"
  applause: 40.45,
  lesson: 40.65,
  bullets: [40.8, 41.2, 41.6],
  outro: 49.1,
  logo: 49.1,
};
export const BOARD_CAM = [   // [t, zoom, content x, content y] — the content point that sits at screen (540, 700)
  [3.5, 1.0, 540, 700], [8.7, 1.0, 540, 700],
  [9.3, 1.25, 876, 790], [12.75, 1.25, 876, 790],      // Continue
  [13.55, 1.32, 540, 800], [15.95, 1.33, 540, 802],    // the old Stop card
  [25.0, 1.0, 540, 700], [31.45, 1.0, 540, 700],       // wide for the downpour
  [32.45, 1.03, 540, 712], [34.85, 1.25, 204, 790], [36.7, 1.25, 204, 790], [37.8, 1.0, 540, 700], [40.65, 1.0, 540, 700],   // stamp, then wide so Ayşe's tile shows   // the winning Start card
];

export const CLOCK = [[0, 0], [T.lesson, 14.5], [99, 15]];
export const DAILY_LEN = 999;

export const CUES = [
  { name: 'theme', t0: .2, t1: T.tarik },                          // the week's polka… until the manager joins
  { name: 'tension', t0: T.tarik + .3, t1: T.stamps[0] },          // tiptoe under the polite smiles
  { name: 'sad', t0: T.stamps[3] + .25, t1: T.stamps[3] + 1.65 },  // sad trombone on the fourth stamp
  { name: 'theme2', t0: T.left + .4, t1: T.vote0 - .1 },           // relief: the polka is back, the cards pour in
  { name: 'reprise', t0: T.vote0, t1: T.logo },                    // soft polka + music box under the vote and the lesson
  { name: 'tada', t0: T.owner, t1: T.owner + .8 },                 // brass hit on the owner stamp
  { name: 'finale', t0: T.logo, t1: DUR },                         // ta-da on the follow card
];
export const SILENCE = [];
