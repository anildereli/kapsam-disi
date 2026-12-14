// story.js — single source of truth: picture, subtitles, foley and music cues all read these numbers
// Kapsam Dışı · Bölüm 2: Yılbaşına Yetişsin (Sprint 21, gün 9/10 · acil online toplantı). Characters step at 12 fps (q).
export const DUR = 30.9;
export const ANIM_FPS = 12;
export const q = t => Math.floor(t * ANIM_FPS + 1e-6) / ANIM_FPS;
export const BEAT = .5;
export const TEAM = 'Kapsam Dışı Agile';
export const MEETING = 'ACİL · Yılbaşı Kampanyası';

export const VO = { f1: .9, c1: 4.6, m1: 6.65, t1: 8.55, k1: 10.95, h1: 13.1, m2: 16.75, m3: 19.45 };

export const SHOTS = [
  [0, 4.6, 'spkF'],        // Füsun Hanım announces the campaign (newspaper in hand) → audience "ooh"
  [4.6, 6.5, 'spkC'],      // Ceren: sales start on 31 December
  [6.5, 8.4, 'spkM1'],     // Mira: "but… the sprint ends tomorrow" (record scratch, smile freezes)
  [8.4, 10.75, 'spkT'],    // Tarık Bey: "we'll squeeze it in"
  [10.75, 12.95, 'spkK'],  // Kerem: "it won't fit" → music stops, ba-dum-tss, audience laughs, Kerem sips his coffee
  [12.95, 15.35, 'spkH'],  // Hikmet: "just a tiny screen, one button"
  [15.35, 16.6, 'react'],  // gallery: audience "ooh", Mira fumes, everyone looks at her, chuckles
  [16.6, 19.15, 'spkM2'],  // Mira, composed: "one moment… sharing my screen"
  [19.15, DUR, 'lesson'],  // the correct way (Scrum Guide 2020) → applause on the stamp
];
export const shotAt = t => SHOTS.find(s => t >= s[0] && t < s[1]) || SHOTS[SHOTS.length - 1];

export const TAGS = [];   // replaced by EVENT
export const EVENT = { t0: .05, t1: 4.55, y: 282, sprint: 'SPRINT 21 · GÜN 9/10', title: 'ACİL TOPLANTI', desc: 'Pazarlama ekibi toplantıya çağırdı' };

export const T = {
  paper: .7,                           // the press clipping slides into Füsun's tile
  ooh1: 4.05,                          // audience: "oooh" (the campaign is already in the press)
  scratch: 6.55,                       // record scratch: the party music stops dead
  stop: 10.7,                          // the band stops for Kerem's one-word answer
  rim: 11.8,                           // ba-dum-tss
  laugh1: 11.95,
  resume: 13.0,
  steam: 15.35,                        // Mira fumes + audience "oooh"
  laugh2: 15.95,
  share: 18.85,
  lesson: 19.15,
  bullets: [20.2, 21.43, 23.37, 25.41],   // from m3's phrase starts (voices/m3.wav pauses), m3 at 19.45
  logo: 27.55,
};

// meeting clock: [film t, elapsed minutes]
export const CLOCK = [[0, .2], [19.15, 6.5], [99, 7.0]];
export const DAILY_LEN = 999;          // no timebox drama in this one

export const CUES = [
  { name: 'theme', t0: .3, t1: T.scratch },          // festive polka
  { name: 'tension', t0: 6.85, t1: T.stop },         // sneaky staccato walk
  { name: 'rim', t0: T.rim, t1: T.rim + .6 },        // ba-dum-tss
  { name: 'tension2', t0: T.resume, t1: T.steam },   // the walk again, climbing
  { name: 'reprise', t0: 16.6, t1: T.logo },         // light festive bed under the lesson
  { name: 'finale', t0: T.logo, t1: DUR },
];
export const SILENCE = [[T.scratch, 6.85]];
