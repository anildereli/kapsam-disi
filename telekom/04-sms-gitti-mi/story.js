// story.js — single source of truth: picture, subtitles, foley and music cues all read these numbers
// Kapsam Dışı · Telekom 04: SMS Gitti mi? Gitti! (Sprint 22, gün 1/10 · operasyon canlıda defect açar, Mira acil görüşme kurar). Characters step at 12 fps (q).
export const DUR = 39.6;
export const ANIM_FPS = 12;
export const q = t => Math.floor(t * ANIM_FPS + 1e-6) / ANIM_FPS;
export const BEAT = .5;
export const TEAM = 'Kapsam Dışı Agile';
export const MEETING = 'ACİL · SMS DEFECT';

export const VO = { b1: 7.0, k0: 11.0, a1: 13.55, m1: 15.95, m2: 19.35, a2: 20.85, k1: 22.4, a3: 24.4, m3: 27.7, m4: 36.6 };

export const SHOTS = [
  [0, 3.0, 'defect'],      // Berk (operasyon) fills in a defect form and presses GÖNDER
  [3.0, 5.7, 'mail'],      // the mail lands on everyone: Kerem spits his coffee, Ayşe freezes, Mira's rain cloud
  [5.7, 6.9, 'call'],      // Mira creates the group "ACİL · SMS DEFECT" and calls everyone in
  [6.9, 10.9, 'spkB'],     // Berk: the downgrade customer got a "thanks for upgrading" SMS · laugh
  [10.9, 13.5, 'spkK0'],   // Kerem, mug up ("BENDE ÇALIŞIYOR"): "the code is fine, it works as requested"
  [13.5, 15.85, 'spkA'],   // Ayşe: "I tested it too, the SMS was sent!"
  [15.85, 17.55, 'spkM'],  // Mira: "open your test cases?"
  [17.55, 21.95, 'tc'],    // Ayşe shares one single test case · sad trombone; Mira: "where is the negative scenario?" Ayşe: "were we supposed to write that too?"
  [21.95, 24.3, 'spkK'],   // Kerem: this test passes on the old code too
  [24.3, 26.6, 'spkA2'],   // Ayşe: "no wonder it passed so easily!" · ba-dum-tss + laugh
  [26.6, 27.5, 'react'],   // gallery: facepalms, Mira fumes
  [27.5, 36.45, 'lesson'], // test case design, in a senior analyst's words (ISTQB)
  [36.45, DUR, 'outro'],   // Mira: "stay tuned for more" · @kapsamdisi.yazilim
];
export const shotAt = t => SHOTS.find(s => t >= s[0] && t < s[1]) || SHOTS[SHOTS.length - 1];

export const TAGS = [];
export const EVENT = { t0: 0, t1: 3.05, y: 282, sprint: 'SPRINT 22 · GÜN 1/10', title: 'ACİL TOPLANTI', desc: 'Operasyon defect açtı' };

export const T = {
  send: 2.25,               // Berk clicks GÖNDER
  mail: 3.05,               // the mail banner drops in (and stays through the call setup)
  mailEnd: 6.5,
  faces: [3.0, 3.9, 4.8],   // Kerem, Ayşe, Mira
  spit: 3.25,
  ring: 6.05,               // Mira presses "Ara"
  join: [6.3, 6.45, 6.6],   // Berk, Kerem, Ayşe join
  sms: 7.15,                // the SMS bubble on Berk's phone
  laugh1: 10.45,
  click: 17.55,             // Ayşe presses share
  tc: 17.7,                // her test case list appears
  sad: 17.9,
  gap: 18.7,                 // an empty, dashed TC-02 row appears under Mira's question
  ooh: 21.95,
  rim: 26.45,
  laugh2: 26.6,
  lesson: 27.5,
  bullets: [27.6, 29.6, 33.1],   // just ahead of m3's phrase starts (0, 2.19, 5.71 in voices/m3.wav)
  outro: 36.45,
  logo: 36.45,
};

// meeting clock: [film t, elapsed minutes]
export const CLOCK = [[0, 0], [6.9, 0], [T.lesson, 3.7], [99, 4.1]];
export const DAILY_LEN = 999;

export const CUES = [
  { name: 'theme', t0: .2, t1: T.mail },              // the week's polka, a quiet morning… until the mail
  { name: 'tension', t0: 5.75, t1: 10.4 },           // tiptoe under the call and Berk's report
  { name: 'sad', t0: T.sad, t1: T.sad + 1.4 },        // sad trombone on the one-line test case
  { name: 'tension2', t0: 22.0, t1: T.rim - .05 },    // the walk again under Kerem's remark
  { name: 'rim', t0: T.rim, t1: T.rim + .6 },         // ba-dum-tss
  { name: 'reprise', t0: T.lesson, t1: T.logo },      // soft music box under the lesson
  { name: 'finale', t0: T.logo, t1: DUR },            // ta-da on the follow card
];
export const SILENCE = [];
