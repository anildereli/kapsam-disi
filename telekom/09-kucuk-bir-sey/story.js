// story.js — single source of truth: picture, subtitles, foley and music cues all read these numbers
// Kapsam Dışı · 09: Küçük Bir Şey (Sprint 23, gün 7/10 · Backlog Refinement). Companion to "Terim #001 · Scope Creep".
// Characters step at 12 fps (q); the camera moves every frame (smooth).
export const DUR = 93;
export const ANIM_FPS = 12;
export const q = t => Math.floor(t * ANIM_FPS + 1e-6) / ANIM_FPS;
export const BEAT = .5;
export const TEAM = 'Kapsam Dışı Agile';
export const MEETING = 'BACKLOG REFINEMENT · SPRINT 23';

export const VO = { m0: .35, h1: 6.1, o1: 11.6, m1: 13.01, c1: 17.51, c2: 20.36, c3: 21.91, c4: 23.71, a1: 25.81, o2: 29.84, h2: 35.61, m2: 37.51, h3: 42.51,
  m3: 45.31, o3: 52.31, h4: 55.58, m4: 58.78, h5: 65.78, m5: 67.98, h6: 73.68, o4: 76.68, a2: 76.7, m6: 78.7, m7: 89.1 };

export const SHOTS = [
  [0, 5.9, 'open'],          // the call gallery; Kerem's tile grey (still on leave)
  [5.9, 11.4, 'spkH'],       // Hikmet: "küçük bir şey: a countdown" — a little balloon appears
  [11.4, 12.81, 'spkO'],      // Orkun: "Küçükse… olur."
  [12.81, 25.61, 'board'],     // the sprint board; Mira opens the chat history — four more "küçük bir şey"s
  [25.61, 29.64, 'spkA'],      // Ayşe: none of them in the test plan, no acceptance criteria
  [29.64, 35.41, 'spkO'],      // Orkun: twelve items, one developer
  [35.41, 45.11, 'spkH'],      // "five-minute jobs!" — the giant balloon pops on "umut"
  [45.11, 73.48, 'board'],     // the goal filter, the swap, backlog, the Change Request
  [73.48, 76.48, 'spkH'],      // "küçük bir şey daha…" — a new little balloon
  [76.48, 78.4, 'all'],       // Orkun + Ayşe: "Product Backlog'a!"
  [78.4, 88.8, 'lesson'],    // Scrum Guide 2020 · BABOK v3 · PMBOK
  [88.8, DUR, 'outro'],      // "stay tuned for more" · @kapsamdisi.yazilim · Terim #001
];
export const shotAt = t => SHOTS.find(s => t >= s[0] && t < s[1]) || SHOTS[SHOTS.length - 1];
export const shotIndex = t => { const i = SHOTS.findIndex(s => t >= s[0] && t < s[1]); return i < 0 ? SHOTS.length - 1 : i; };

export const TAGS = [];
export const EVENT = { t0: 0, t1: 4.3, y: 282, sprint: 'SPRINT 23 · GÜN 7/10 · SALI', title: 'BACKLOG REFINEMENT', desc: 'Sprinte ne eklendi, kim onayladı?' };

export const T = {
  balloon: 8.4,             // "Küçük bir şey" — the balloon appears on Hikmet's tile
  add0: 11.96,               // the countdown lands on the board ("Küçükse… olur")
  laugh0: 12.51,
  chat: 15.51,               // the chat history slides open
  adds: [17.56, 20.41, 21.96, 23.76],   // the four messages → four cards
  ooh: 29.34,
  sad: 34.06,
  laugh1: 34.81,
  pop: 38.91,                // "umut" — the balloon pops
  laugh2: 39.11,
  filter: 47.61,             // "Mobil görünüm…" — the goal filter
  pts: 52.4,                // "İki puan" — mobile view gets 2 points
  over: 53.01,              // 21 / 19
  swap: 57.48,               // the alarm card leaves the sprint
  full: 57.98,               // 19 / 19
  toBacklog: [58.98, 59.48, 59.98],     // countdown, coupon, SMS fly to the backlog
  noContract: 66.08,         // Excel: "sözleşmede yok"
  cr: 68.38,                 // the Change Request form
  crFields: [69.88, 70.48, 71.08, 72.18],
  balloon2: 74.63,          // "küçük bir şey daha…"
  scratch: 76.43,
  laugh3: 77.65,
  lesson: 78.4,
  bullets: [79, 81.8, 85.25],
  outro: 88.8,
  logo: 88.8,
};
// [t, zoom, content x, content y] — the content point that sits at screen (540, 700); keep cy ≥ 1290 − 650 / zoom
export const CAMS = {
  board: [[12.81, 1.0, 540, 700], [14.91, 1.0, 540, 700], [16.31, 1.04, 540, 720], [25.61, 1.04, 540, 720],
          [45.11, 1.0, 540, 700], [47.11, 1.04, 540, 720], [67.48, 1.04, 540, 720], [68.88, 1.0, 540, 700], [73.48, 1.03, 540, 710]],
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
