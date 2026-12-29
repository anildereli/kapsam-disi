// story.js — single source of truth: picture, subtitles, foley and music cues all read these numbers
// Kapsam Dışı · 09: Küçük Bir Şey (Sprint 23, gün 7/10 · Backlog Refinement). Companion to "Terim #001 · Scope Creep".
// Characters step at 12 fps (q); the camera moves every frame (smooth).
export const DUR = 96.2;
export const ANIM_FPS = 12;
export const q = t => Math.floor(t * ANIM_FPS + 1e-6) / ANIM_FPS;
export const BEAT = .5;
export const TEAM = 'Kapsam Dışı Agile';
export const MEETING = 'BACKLOG REFINEMENT · SPRINT 23';

export const VO = { m0: .35, h1: 6.1, o1: 11.6, m1: 13.1, c1: 17.6, c2: 20.55, c3: 22.55, c4: 25.2, a1: 28.2, o2: 32.4, h2: 38.5, m2: 40.4, h3: 45.4,
  m3: 48.2, o3: 55.2, h4: 58.7, m4: 61.9, h5: 68.9, m5: 71.1, h6: 76.8, o4: 79.8, a2: 79.82, m6: 81.9, m7: 92.3 };

export const SHOTS = [
  [0, 5.9, 'open'],          // the call gallery; Kerem's tile grey (still on leave)
  [5.9, 11.4, 'spkH'],       // Hikmet: "küçük bir şey: a countdown" — a little balloon appears
  [11.4, 12.9, 'spkO'],      // Orkun: "Küçükse… olur."
  [12.9, 28.0, 'board'],     // the sprint board; Mira opens the chat history — four more "küçük bir şey"s
  [28.0, 32.2, 'spkA'],      // Ayşe: none of them in the test plan, no acceptance criteria
  [32.2, 38.3, 'spkO'],      // Orkun: twelve items, one developer
  [38.3, 48.0, 'spkH'],      // "five-minute jobs!" — the giant balloon pops on "umut"
  [48.0, 76.6, 'board'],     // the goal filter, the swap, backlog, the Change Request
  [76.6, 79.6, 'spkH'],      // "küçük bir şey daha…" — a new little balloon
  [79.6, 81.6, 'all'],       // Orkun + Ayşe: "Product Backlog'a!"
  [81.6, 92.0, 'lesson'],    // Scrum Guide 2020 · BABOK v3 · PMBOK
  [92.0, DUR, 'outro'],      // "stay tuned for more" · @kapsamdisi.yazilim · Terim #001
];
export const shotAt = t => SHOTS.find(s => t >= s[0] && t < s[1]) || SHOTS[SHOTS.length - 1];
export const shotIndex = t => { const i = SHOTS.findIndex(s => t >= s[0] && t < s[1]); return i < 0 ? SHOTS.length - 1 : i; };

export const TAGS = [];
export const EVENT = { t0: 0, t1: 4.3, y: 282, sprint: 'SPRINT 23 · GÜN 7/10 · SALI', title: 'BACKLOG REFINEMENT', desc: 'Sprinte ne eklendi, kim onayladı?' };

export const T = {
  balloon: 8.4,             // "Küçük bir şey" — the balloon appears on Hikmet's tile
  add0: 12.0,               // the countdown lands on the board ("Küçükse… olur")
  laugh0: 12.6,
  chat: 15.6,               // the chat history slides open
  adds: [17.65, 20.6, 22.6, 25.25],   // the four messages → four cards
  ooh: 31.9,
  sad: 36.95,
  laugh1: 37.7,
  pop: 41.8,                // "umut" — the balloon pops
  laugh2: 42.0,
  filter: 50.5,             // "Mobil görünüm…" — the goal filter
  pts: 55.3,                // "İki puan" — mobile view gets 2 points
  over: 55.95,              // 21 / 19
  swap: 60.6,               // the alarm card leaves the sprint
  full: 61.1,               // 19 / 19
  toBacklog: [62.1, 62.6, 63.1],     // countdown, coupon, SMS fly to the backlog
  noContract: 69.2,         // Excel: "sözleşmede yok"
  cr: 71.5,                 // the Change Request form
  crFields: [73.0, 73.6, 74.2, 75.3],
  balloon2: 77.75,          // "küçük bir şey daha…"
  scratch: 79.55,
  laugh3: 80.85,
  lesson: 81.6,
  bullets: [82.2, 85.0, 88.45],
  outro: 92.0,
  logo: 92.0,
};
// [t, zoom, content x, content y] — the content point that sits at screen (540, 700); keep cy ≥ 1290 − 650 / zoom
export const CAMS = {
  board: [[12.9, 1.0, 540, 700], [15.0, 1.0, 540, 700], [16.4, 1.04, 540, 720], [28.0, 1.04, 540, 720],
          [48.0, 1.0, 540, 700], [50.0, 1.04, 540, 720], [70.6, 1.04, 540, 720], [72.0, 1.0, 540, 700], [76.6, 1.03, 540, 710]],
};

export const CLOCK = [[0, 30], [DUR, 38]];   // the wall clock: 10:30 → 10:38
export const DAILY_LEN = 999;

export const CUES = [
  { name: 'theme', t0: .2, t1: VO.m1 },                            // the week's polka… until "Bir saniye"
  { name: 'tension', t0: T.chat, t1: T.sad - .05 },                // tiptoe under the chat history
  { name: 'sad', t0: T.sad, t1: T.sad + 1.3 },                     // "yazılımcı tek kişi" → sad trombone
  { name: 'theme2', t0: VO.m3, t1: T.scratch },                    // back on track: goal filter, swap, CR
  { name: 'reprise', t0: T.lesson, t1: T.logo },                   // soft polka + music box under the lesson
  { name: 'tada', t0: T.full, t1: T.full + .8 },                   // brass hit on 19 / 19
  { name: 'finale', t0: T.logo, t1: DUR },                         // ta-da on the follow card
];
export const SILENCE = [];
