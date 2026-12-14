// story.js — single source of truth: picture, subtitles, foley and music cues all read these numbers
// Kapsam Dışı · Telekom 03: Demo Değil, Review (Sprint 21, gün 10/10 · online Sprint Review). Characters step at 12 fps (q).
export const DUR = 35.0;
export const ANIM_FPS = 12;
export const q = t => Math.floor(t * ANIM_FPS + 1e-6) / ANIM_FPS;
export const BEAT = .5;
export const TEAM = 'Kapsam Dışı Agile';
export const MEETING = 'Sprint 21 Review · Telekom CRM';

export const VO = { e1: .5, m1: 3.55, c1: 6.8, a1: 10.5, e2: 13.9, h1: 17.2, m3: 22.2 };

export const SHOTS = [
  [0, 3.45, 'spkE'],       // Erol Bey (Y, Genel Müdür): "40 slides ready?" — a deck file flies in
  [3.45, 6.7, 'spkM1'],    // Mira: "no slides, we'll show the working product"
  [6.7, 8.55, 'spkC'],     // Cenk Bey (X, IT Direktörü): "great, let's see it live"
  [8.55, 12.6, 'share'],   // Mira shares: the test environment answers 503 · sad trombone + "ooh"; Ayşe explains from her thumbnail
  [12.6, 13.85, 'spkA'],   // Ayşe (test ekibi), sheepish · chuckles
  [13.85, 17.1, 'spkE2'],  // Erol Bey: "I told you: slides!" · ba-dum-tss + laugh
  [17.1, 20.75, 'spkH'],   // Hikmet raises an APPROVED stamp: "let's sign it off"
  [20.75, 21.9, 'react'],  // gallery: Mira fumes · "bwaam" + audience "ooh"
  [21.9, DUR, 'lesson'],   // the correct way (Scrum Guide 2020) → applause on the stamp
];
export const shotAt = t => SHOTS.find(s => t >= s[0] && t < s[1]) || SHOTS[SHOTS.length - 1];

export const TAGS = [];   // replaced by EVENT
export const EVENT = { t0: .05, t1: 4.6, y: 282, sprint: 'SPRINT 21 · SON GÜN', title: 'SPRINT REVIEW TOPLANTISI', desc: 'Sprintte yapılan iş paydaşlarla incelenir' };

export const T = {
  deck: .4,                 // "SUNUM_son_SON2.pptx" slides into Erol's tile
  click: 8.55,              // Mira presses share
  e503: 8.95,               // the shared screen answers 503 · sad trombone + "ooh"
  chuckle: 13.25,
  rim: 15.62,
  laugh: 15.78,
  stamp: 17.6,              // Hikmet raises the stamp
  steam: 20.75,
  lesson: 21.9,
  bullets: [22.9, 25.73, 27.74, 29.74],   // from m3's phrase starts (voices/m3.wav pauses), m3 at 22.2
  logo: 31.65,
};

// meeting clock: [film t, elapsed minutes]
export const CLOCK = [[0, 1.2], [T.lesson, 9.5], [99, 10.2]];
export const DAILY_LEN = 999;

export const CUES = [
  { name: 'theme', t0: .2, t1: T.click },            // light polka (the week's theme), a bit proud for the big boss
  { name: 'sad', t0: T.e503 + .05, t1: T.e503 + 1.45 },  // sad trombone: wah-wah-wah-waaah
  { name: 'tension', t0: 10.4, t1: 15.55 },          // tiptoe walk under the excuses
  { name: 'rim', t0: T.rim, t1: T.rim + .6 },        // ba-dum-tss
  { name: 'tension2', t0: 17.15, t1: T.steam },      // the walk again, climbing to the stamp
  { name: 'reprise', t0: T.lesson, t1: T.logo },     // soft music box under the lesson
  { name: 'finale', t0: T.logo, t1: DUR },
];
export const SILENCE = [];
