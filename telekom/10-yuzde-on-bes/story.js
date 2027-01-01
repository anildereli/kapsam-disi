// story.js — single source of truth: picture, subtitles, foley and music cues all read these numbers
// Kapsam Dışı · 10: %10'u %15 Yap (Sprint 23, gün 8/10 · acil çağrı). Companion to "Terim #002 · Hardcode".
// Characters step at 12 fps (q); the camera moves every frame (smooth).
export const DUR = 100.5;
export const ANIM_FPS = 12;
export const q = t => Math.floor(t * ANIM_FPS + 1e-6) / ANIM_FPS;
export const BEAT = .5;
export const TEAM = 'Kapsam Dışı Agile';
export const MEETING = 'ACİL ÇAĞRI · SPRINT 23';

export const VO = { m0: .35, h1: 4.01, o1: 11.49, h2: 16.08, o2: 19.37, m1: 23.55, h3: 30.81, o3: 34.88, h4: 37.68, m2: 40.1, a1: 48.32,
  h5: 51.53, m3: 53.02, h6: 60.81, o4: 64.85, m4: 69.18, h7: 74.89, a2: 77.99, o5: 80.31, m5: 83.67, m6: 96.57 };

export const SHOTS = [
  [0, 3.81, 'open'],           // the call gallery; Kerem's tile grey (still on leave)
  [3.81, 11.19, 'spkH'],       // Hikmet: orders from above — 15 % from midnight
  [11.19, 15.88, 'code'],      // Orkun shares his screen: indirim = 0.10; HARDCODE · code → test → deploy · next week
  [15.88, 19.07, 'spkH'],      // "a week to change one number?!"
  [19.07, 23.3, 'spkO'],       // the light bulb: "the feature flag was a parameter too!"
  [23.3, 30.56, 'compare'],    // feature flag (on/off) vs business-rule parameter (a value)
  [30.56, 33.88, 'panel'],     // "put a box, I'll type 15" — 1, 5, 0…
  [33.88, 37.38, 'future'],    // a possible future: Thursday 00:01, 150 % off
  [37.38, 39.85, 'spkH'],      // "one zero too many…"
  [39.85, 48.12, 'req'],       // the requirement card: who · range · approval · log
  [48.12, 51.33, 'spkA'],      // Ayşe: 0, 50 and 51
  [51.33, 52.82, 'spkH'],      // "so what about tomorrow?"
  [52.82, 64.6, 'options'],    // A: start at 10 % · B: code tonight, targeted test, deploy in the morning → A; the parameter to the backlog
  [64.6, 74.64, 'bloat'],      // "make everything a parameter!" — and back to one field
  [74.64, 83.27, 'panel'],     // "what if I'd typed 150?" — max 50 % · the log line
  [83.27, 96.27, 'lesson'],    // BABOK v3 · 10.9
  [96.27, DUR, 'outro'],       // "stay tuned for more" · @kapsamdisi.yazilim · Terim #002
];
export const shotAt = t => SHOTS.find(s => t >= s[0] && t < s[1]) || SHOTS[SHOTS.length - 1];
export const shotIndex = t => { const i = SHOTS.findIndex(s => t >= s[0] && t < s[1]); return i < 0 ? SHOTS.length - 1 : i; };

export const TAGS = [];
export const EVENT = { t0: 0, t1: 3.7, y: 282, sprint: 'SPRINT 23 · GÜN 8/10 · ÇARŞAMBA', title: 'ACİL ÇAĞRI', desc: 'İndirim oranı yarına değişebilir mi?' };

export const T = {
  order: VO.h1 + 1.5,                       // the envelope from above
  pct: VO.h1 + 4.5,                         // "%10 değil, %15"
  code: VO.o1 - .05,                        // the code card
  hard: VO.o1 + .55,                        // HARDCODE stamp
  steps: [VO.o1 + 1.25, VO.o1 + 1.95, VO.o1 + 2.45],   // code → test → deploy
  week: VO.o1 + 3.2,                        // the calendar flips to next Monday
  tiny: VO.h2 + .4,                         // tiny "0.10" vs the big calendar
  laugh0: VO.h2 + 2.15,
  bulb: VO.o2 + .45,                        // the light bulb
  ref08: VO.o2 + 2.55,                      // "08 · feature flag"
  ffCard: VO.m1 + 1.6,                      // the feature flag half
  ruleCard: VO.m1 + 4.1,                    // the business-rule half
  box: VO.h3 - .1,                          // the settings box
  keys: [VO.h3 + 1.95, VO.h3 + 2.2, VO.h3 + 2.75],   // 1, 5, 0 (one zero too many)
  portal: VO.o3 - 1.0,
  ooh: VO.o3 - .45,
  laugh1: VO.o3 + 1.1,
  laugh2: VO.h4 + 1.4,
  req: VO.m2 - .1,
  reqRows: [VO.m2 + 2.5, VO.m2 + 3.5, VO.m2 + 4.5, VO.m2 + 5.35],
  reqStamp: VO.m2 + 6.3,
  tests: [VO.a1 + 1.9, VO.a1 + 2.2, VO.a1 + 2.55],
  optA: VO.m3 + 1.1,
  optB: VO.m3 + 2.6,
  pickA: VO.h6 + .45,
  toBacklog: VO.h6 + 1.5,
  grow: VO.o4 + 1.2,                        // the panel balloons to 200 fields
  laugh3: VO.o4 + 3.8,
  shrink: VO.m4 + .5,                       // "Hayır."
  onlyRule: VO.m4 + 2.8,
  keys2: [VO.h7 + 1.5, VO.h7 + 1.75, VO.h7 + 2.0],
  err: VO.a2 + .25,                         // "En fazla %50"
  log: VO.o5 + .3,                          // the audit line
  laugh4: VO.o5 + 1.35,
  lesson: 83.27,
  bullets: [VO.m5 + .3, VO.m5 + 3.6, VO.m5 + 6.9],
  note: VO.m5 + 8.7,
  outro: 96.27,
  logo: 96.27,
};
// [t, zoom, content x, content y] — the content point that sits at screen (540, 700); keep cy ≥ 1290 − 650 / zoom
export const CAMS = {};

export const CLOCK = [[0, 40], [DUR, 48]];   // the wall clock: 16:40 → 16:48
export const DAILY_LEN = 999;

export const CUES = [
  { name: 'theme', t0: .2, t1: VO.o1 },                              // the week's polka… until "Oran kodda sabit"
  { name: 'sad', t0: T.week, t1: T.week + 1.3 },                     // "En erken haftaya" → sad trombone
  { name: 'tension', t0: T.portal, t1: VO.h4 - .1 },                 // tiptoe under the possible future
  { name: 'theme2', t0: VO.m2, t1: T.laugh4 },                       // back on track: requirement, options, the panel
  { name: 'reprise', t0: T.lesson, t1: T.logo },                     // soft polka + music box under the lesson
  { name: 'tada', t0: T.err, t1: T.err + .8 },                       // brass hit on "En fazla %50"
  { name: 'finale', t0: T.logo, t1: DUR },                           // ta-da on the follow card
];
export const SILENCE = [];
