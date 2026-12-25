// story.js — single source of truth: picture, subtitles, foley and music cues all read these numbers
// Kapsam Dışı · 08: Cuma 17:58 Deploy (Sprint 23, gün 5/10 · a Friday-evening go-live call).
// Characters step at 12 fps (q); the camera moves every frame (smooth).
export const DUR = 84.6;
export const ANIM_FPS = 12;
export const q = t => Math.floor(t * ANIM_FPS + 1e-6) / ANIM_FPS;
export const BEAT = .5;
export const TEAM = 'Kapsam Dışı Agile';
export const MEETING = 'CANLIYA ÇIKIŞ · SPRINT 23';

export const VO = { m0: .35, h1: 7.95, o1: 14.6, a1: 19.5, m1: 23.9, o2: 28.3, o3: 32.1, h2: 35.6, m2: 39.3, h3: 47.95, m3: 49.4, o4: 54.95, m4: 56.85, a2: 62.55, o5: 67.0, m5: 70.35, m6: 81.4 };

export const SHOTS = [
  [0, 7.8, 'open'],          // the call gallery at 17:52; Orkun already in his coat, Kerem's tile grey (on leave)
  [7.8, 14.45, 'spkH'],      // Hikmet: "orders from above: live tonight, no surprises"
  [14.45, 19.3, 'deploy'],   // Orkun shares his screen: a big red YAYINA AL button
  [19.3, 23.75, 'spkA'],     // Ayşe: regression half run, load test not started
  [23.75, 28.15, 'spkM'],    // Mira: who watches over the weekend? what's the rollback plan?
  [28.15, 30.6, 'spkO'],     // Orkun: "Kerem izinde… Plan… ileri!"
  [30.6, 35.4, 'future'],    // OLASI GELECEK · CUMARTESİ 03:12 — pyjamas, alarms, Kerem's auto-reply
  [35.4, 39.1, 'spkH'],      // Hikmet: "how do I tell them upstairs?"
  [39.1, 47.75, 'plan'],     // Mira's Monday plan: tests → deploy with the flag off → flag on at noon
  [47.75, 49.2, 'spkH'],     // "Feature flag ne demek?"
  [49.2, 54.75, 'flag'],     // the code card and the on/off parameter
  [54.75, 56.7, 'spkO'],     // "Ya açınca sorun çıkarsa?"
  [56.7, 62.35, 'flag'],     // flip it off, the old flow carries on; monitoring and on-call ready
  [62.35, 66.8, 'spkA'],     // Ayşe raises her coffee
  [66.8, 70.0, 'spkO'],      // "iyi hafta sonları!" — Orkun leaves the call · applause
  [70.0, 81.2, 'lesson'],    // Agile Manifesto 8 · DORA · Hodgson, Feature Toggles
  [81.2, DUR, 'outro'],      // "stay tuned for more" · @kapsamdisi.yazilim
];
export const shotAt = t => SHOTS.find(s => t >= s[0] && t < s[1]) || SHOTS[SHOTS.length - 1];
export const shotIndex = t => { const i = SHOTS.findIndex(s => t >= s[0] && t < s[1]); return i < 0 ? SHOTS.length - 1 : i; };

export const TAGS = [];
export const EVENT = { t0: 0, t1: 4.3, y: 282, sprint: 'SPRINT 23 · GÜN 5/10 · CUMA 17:52', title: 'CANLIYA ÇIKIŞ TOPLANTISI', desc: 'Kampanya bu akşam mı canlıya çıksın?' };

export const T = {
  order: 10.1,              // "Yukarıdan talimat geldi" — the message card
  btn: 15.0,                // the YAYINA AL button pops
  hover: 16.6,              // the cursor creeps onto it
  laughO: 18.65,
  regr: 19.8,               // regression bar fills to 48 %
  load: 21.1,               // load test: BEKLİYOR
  ooh: 23.4,
  q1: 24.2, q2: 26.6,       // Mira's two question chips
  scratch: 29.5,            // "ileri!"
  laugh1: 30.15,
  portal: 30.6,             // into the possible future
  buzz: 31.4,               // the phone buzzes
  reply: 31.75,              // Kerem's auto-reply
  sad: 34.05,
  laugh2: 34.45,
  steps: [39.5, 41.55, 45.4, 46.45],   // Monday plan steps (tests, deploy, check, flag on)
  flagOff: 44.6,            // "feature flag kapalıyken"
  strike: 39.6,             // "Cuma 17:58" struck out
  qmark: 48.0,
  code: 49.5,               // code card
  noDeploy: 51.6,           // "yeniden deploy yok"
  on1: 53.0, off1: 53.95,   // "açar ya da kapatırız"
  alarmOn: 56.7,            // shot 2 opens with the flag on and an alarm
  off2: 57.2,               // "Flag'i kapatırız"
  oldFlow: 57.9,
  watch: 59.8,              // monitoring board + on-call list
  mug: 65.8,                // "Buna varım!"
  leave: 69.0,              // Orkun leaves the call
  lesson: 70.0,
  bullets: [72.5, 74.1, 77.25],
  outro: 81.2,
  logo: 81.2,
};
// [t, zoom, content x, content y] — the content point that sits at screen (540, 700); keep cy ≥ 1290 − 650 / zoom
export const CAMS = {
  deploy: [[14.45, 1.0, 540, 700], [15.6, 1.0, 540, 700], [17.2, 1.16, 540, 780], [19.3, 1.18, 540, 780]],
  plan: [[39.1, 1.0, 540, 700], [40.6, 1.0, 540, 700], [42.0, 1.1, 520, 730], [47.75, 1.12, 520, 740]],
  flag: [[49.2, 1.0, 540, 700], [50.8, 1.1, 520, 730], [54.75, 1.1, 520, 730], [56.7, 1.0, 540, 700], [62.35, 1.04, 540, 700]],
};

export const CLOCK = [[0, 52], [14, 54], [23.9, 56], [30.6, 57], [69, 59], [99, 59.5]];   // the wall clock: 17:52 → 17:59
export const DAILY_LEN = 999;

export const CUES = [
  { name: 'theme', t0: .2, t1: VO.h1 + 2.0 },                      // the week's polka… until "orders from above"
  { name: 'tension', t0: VO.h1 + 2.2, t1: T.scratch },             // tiptoe under the 17:58 plan
  { name: 'sad', t0: T.sad, t1: T.sad + 1.3 },                     // the 03:12 phone call → sad trombone
  { name: 'theme2', t0: VO.m2, t1: T.leave },                      // back on track: Monday plan, the flag
  { name: 'tada', t0: T.leave, t1: T.leave + .8 },                 // brass hit as Orkun leaves
  { name: 'reprise', t0: T.lesson, t1: T.logo },                   // soft polka + music box under the lesson
  { name: 'finale', t0: T.logo, t1: DUR },                         // ta-da on the follow card
];
export const SILENCE = [[T.portal, T.portal + .5]];
