// story.js — single source of truth: picture, subtitles, foley and music cues all read these numbers
// Kapsam Dışı · 09: Küçük Bir Şey (Sprint 23, gün 7/10 · Backlog Refinement). Companion to "Terim #001 · Scope Creep".
// Characters step at 12 fps (q); the camera moves every frame (smooth).
export const DUR = 93.9;
export const ANIM_FPS = 12;
export const q = t => Math.floor(t * ANIM_FPS + 1e-6) / ANIM_FPS;
export const BEAT = .5;
export const TEAM = 'Kapsam Dışı Agile';
export const MEETING = 'BACKLOG REFINEMENT · SPRINT 23';

export const VO = { m0: .35, h1: 6.1, o1: 11.6, m1: 13.1, c1: 17.6, c2: 20.45, c3: 22.0, c4: 23.8, a1: 25.9, o2: 30.1, h2: 36.2, m2: 38.1, h3: 43.1,
  m3: 45.9, o3: 52.9, h4: 56.4, m4: 59.6, h5: 66.6, m5: 68.8, h6: 74.5, o4: 77.5, a2: 77.52, m6: 79.6, m7: 90 };

export const SHOTS = [
  [0, 5.9, 'open'],          // the call gallery; Kerem's tile grey (still on leave)
  [5.9, 11.4, 'spkH'],       // Hikmet: "küçük bir şey: a countdown" — a little balloon appears
  [11.4, 12.9, 'spkO'],      // Orkun: "Küçükse… olur."
  [12.9, 25.7, 'board'],     // the sprint board; Mira opens the chat history — four more "küçük bir şey"s
  [25.7, 29.9, 'spkA'],      // Ayşe: none of them in the test plan, no acceptance criteria
  [29.9, 36, 'spkO'],      // Orkun: twelve items, one developer
  [36, 45.7, 'spkH'],      // "five-minute jobs!" — the giant balloon pops on "umut"
  [45.7, 74.3, 'board'],     // the goal filter, the swap, backlog, the Change Request
  [74.3, 77.3, 'spkH'],      // "küçük bir şey daha…" — a new little balloon
  [77.3, 79.3, 'all'],       // Orkun + Ayşe: "Product Backlog'a!"
  [79.3, 89.7, 'lesson'],    // Scrum Guide 2020 · BABOK v3 · PMBOK
  [89.7, DUR, 'outro'],      // "stay tuned for more" · @kapsamdisi.yazilim · Terim #001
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
  adds: [17.65, 20.5, 22.05, 23.85],   // the four messages → four cards
  ooh: 29.6,
  sad: 34.65,
  laugh1: 35.4,
  pop: 39.5,                // "umut" — the balloon pops
  laugh2: 39.7,
  filter: 48.2,             // "Mobil görünüm…" — the goal filter
  pts: 53,                // "İki puan" — mobile view gets 2 points
  over: 53.65,              // 21 / 19
  swap: 58.3,               // the alarm card leaves the sprint
  full: 58.8,               // 19 / 19
  toBacklog: [59.8, 60.3, 60.8],     // countdown, coupon, SMS fly to the backlog
  noContract: 66.9,         // Excel: "sözleşmede yok"
  cr: 69.2,                 // the Change Request form
  crFields: [70.7, 71.3, 71.9, 73],
  balloon2: 75.45,          // "küçük bir şey daha…"
  scratch: 77.25,
  laugh3: 78.55,
  lesson: 79.3,
  bullets: [79.9, 82.7, 86.15],
  outro: 89.7,
  logo: 89.7,
};
// [t, zoom, content x, content y] — the content point that sits at screen (540, 700); keep cy ≥ 1290 − 650 / zoom
export const CAMS = {
  board: [[12.9, 1.0, 540, 700], [15.0, 1.0, 540, 700], [16.4, 1.04, 540, 720], [25.7, 1.04, 540, 720],
          [45.7, 1.0, 540, 700], [47.7, 1.04, 540, 720], [68.3, 1.04, 540, 720], [69.7, 1.0, 540, 700], [74.3, 1.03, 540, 710]],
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
