// story.js — single source of truth: picture, subtitles, foley and music cues all read these numbers
// Kapsam Dışı · 07: 2 Yazılımcıya 40 Story (Sprint 23, gün 1/10 · Sprint Planning on an open Product Backlog).
// Characters step at 12 fps (q); the camera moves every frame (smooth).
export const DUR = 75.85;
export const ANIM_FPS = 12;
export const q = t => Math.floor(t * ANIM_FPS + 1e-6) / ANIM_FPS;
export const BEAT = .5;
export const TEAM = 'Kapsam Dışı Agile';
export const MEETING = 'SPRINT PLANNING · SPRINT 23';

export const VO = { m0: .35, h1: 8.35, o1: 14.5, k1: 15.4, a1: 21.55, k2: 26.95, o2: 30.65, m1: 33.6, h2: 39.2, m2: 44.5, o3: 51.8, h3: 56.1, m3: 57.7, m4: 63.85, m5: 73.2 };

export const SHOTS = [
  [0, 3.3, 'open'],          // the call gallery; Mira opens the planning (event card)
  [3.3, 14.35, 'backlog'],   // she shares the Product Backlog; Hikmet: "orders from above: all of it" → select all, capacity bar bursts
  [14.35, 15.25, 'spkO'],    // Orkun: "Kırk mı?"
  [15.25, 21.45, 'spkK'],    // Kerem: AI does speed up coding — review, test, release still need the same care
  [21.45, 26.8, 'spkA'],     // Ayşe: untested fast code = fast defects… and Kerem's leave
  [26.8, 30.5, 'backlog'],   // capacity 34 → 17 points · record scratch
  [30.5, 33.45, 'spkO'],     // Orkun: "Yani… sadece ben." · sad trombone + laugh
  [33.45, 55.95, 'backlog'], // review items · priority · Sprint Goal · AI slice · Orkun picks seven items · applause
  [55.95, 57.6, 'spkH'],     // Hikmet: "what do I tell them upstairs?"
  [57.6, 63.6, 'backlog'],   // the commitment is the goal; the Product Owner re-orders the rest
  [63.6, 73.05, 'lesson'],   // Scrum Guide 2020 · DORA 2024–2025
  [73.05, DUR, 'outro'],     // "stay tuned for more" · @kapsamdisi.yazilim
];
export const shotAt = t => SHOTS.find(s => t >= s[0] && t < s[1]) || SHOTS[SHOTS.length - 1];
export const shotIndex = t => { const i = SHOTS.findIndex(s => t >= s[0] && t < s[1]); return i < 0 ? SHOTS.length - 1 : i; };

export const TAGS = [];
export const EVENT = { t0: 0, t1: 3.9, y: 282, sprint: 'SPRINT 23 · GÜN 1/10', title: 'SPRINT PLANNING', desc: 'Sprintin hedefi ve planı' };

export const T = {
  board: 3.3,
  selAll: 10.1,             // "bu listenin hepsi" — select all
  over: 10.6,               // capacity bar bursts: 212 / 34
  code: 15.7,               // Kerem's AI assistant types
  gates: [18.25, 18.75, 19.3],   // Review · Test · Deploy
  defect: 22.3,             // defect counter climbs
  laughA: 23.6,
  cal: 24.2,                // Kerem's leave on the calendar
  leave: 28.0,              // capacity 34 → 17
  laugh1: 32.1,
  clear: 33.8,              // all ticks cleared, list back to the top
  review: 34.6,             // "Review S22" tags glow
  hl: 41.4,                 // the seven campaign items light up
  goal: 45.5,               // Sprint Goal types in
  ai: 49.1,                 // "+2 AI" slice on the capacity bar
  picks: [51.9, 52.05, 52.2, 52.35, 52.5, 52.65, 52.8],   // Orkun picks seven items
  full: 53.0,               // 19 / 19 · green
  applause: 54.9,
  reorder: 60.6,            // the Product Owner re-orders the rest
  lesson: 63.6,
  bullets: [63.9, 66.2, 70.3],
  outro: 73.05,
  logo: 73.05,
};
export const BACK_CAM = [   // [t, zoom, content x, content y] — the content point that sits at screen (540, 700)
  [3.3, 1.0, 540, 700], [4.2, 1.0, 540, 700], [7.4, 1.22, 380, 780], [9.7, 1.22, 380, 780],     // the list
  [10.5, 1.0, 540, 700], [11.8, 1.0, 540, 700], [12.9, 1.22, 860, 780], [14.35, 1.24, 860, 780], // select all → the burst bar
  [26.8, 1.22, 860, 780], [30.5, 1.25, 860, 780],                                                // 34 → 17
  [33.45, 1.0, 540, 700], [34.4, 1.2, 380, 760], [43.6, 1.2, 380, 760],                         // review items, priority
  [44.9, 1.22, 860, 780], [50.7, 1.22, 860, 780],                                                // goal + AI slice
  [51.6, 1.0, 540, 700], [55.95, 1.0, 540, 700],                                                 // the pick
  [57.6, 1.0, 540, 700], [59.3, 1.18, 380, 750], [63.6, 1.2, 380, 750],                          // the rest, re-ordered
];

export const CLOCK = [[0, 0], [T.lesson, 22], [99, 23]];
export const DAILY_LEN = 999;

export const CUES = [
  { name: 'theme', t0: .2, t1: T.selAll },                         // the week's polka… until "all of it"
  { name: 'tension', t0: T.selAll + .3, t1: VO.o2 },               // tiptoe under the overload and the AI debate
  { name: 'sad', t0: VO.o2 + 1.45, t1: VO.o2 + 2.85 },             // "Yani… sadece ben." → sad trombone
  { name: 'theme2', t0: VO.m1, t1: T.picks[0] },                   // back on track: review items, goal
  { name: 'reprise', t0: T.picks[0], t1: T.logo },                 // soft polka + music box under the pick and the lesson
  { name: 'tada', t0: T.full, t1: T.full + .8 },                   // brass hit on 19 / 19
  { name: 'finale', t0: T.logo, t1: DUR },                         // ta-da on the follow card
];
export const SILENCE = [];
