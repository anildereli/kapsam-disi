// story.js — single source of truth: picture, subtitles, foley and music cues all read these numbers
// Sprint Portalı · Davetsiz PO (son kurallar: toplantı online, CRM ekibi, ders niteliğinde kapanış). Characters step at 12 fps (q).
export const DUR = 39.2;
export const ANIM_FPS = 12;
export const q = t => Math.floor(t * ANIM_FPS + 1e-6) / ANIM_FPS;
export const BEAT = .5;
export const TEAM = 'Kapsam Dışı Agile';   // the agile team's name (SERI.md)

export const VO = {
  m1: .3, d1: 3.6, s1: 6.6, d2: 9.8,
  k1: 11.6, d3: 17.55, m2: 18.55, k2: 20.85, k3: 22.4, m4: 27.2,
};

export const SHOTS = [
  [0, 3.5, 'office'],      // hybrid office day: analysts side by side, developers at the facing desk, everyone on the call
  [3.5, 6.5, 'gallery'],
  [6.5, 9.7, 'spkT'],
  [9.7, 10.85, 'spkD'],
  [10.85, 14.6, 'join'],
  [14.6, 17.5, 'spkM1'],
  [17.5, 18.45, 'spkD3'],
  [18.45, 20.8, 'spkM2'],
  [20.8, 22.3, 'spkPO'],
  [22.3, 25.6, 'lapse'],
  [25.6, 27.0, 'sad'],
  [27.0, DUR, 'lesson'],   // Mira shares her screen: the correct Daily Scrum
];
export const shotAt = t => SHOTS.find(s => t >= s[0] && t < s[1]) || SHOTS[SHOTS.length - 1];

export const STAGE = { floor: 900, ana: 170, mira: 400, dev: 860, dev2: 1090, desk: 640 };
export const TAGS = [];   // replaced by EVENT
export const EVENT = { t0: .05, t1: 3.5, y: 150, sprint: 'SPRINT 21 · GÜN 8/10', title: 'DAILY SCRUM TOPLANTISI', desc: 'Ekibin günlük 15 dakikası' };

export const T = {
  scratch: 10.9, join: 10.95, tileIn: [11.1, 11.45], sip: [9.6, 10.1],
  freeze: 16.15,                       // "…yetişir, değil mi?" — Mira's smile freezes
  sad: 24.2,                           // in the time-lapse anger turns to gloom
  camOff: [22.8, 23.4, 24.0], lost: 23.0, chat: 22.4,
  sigh: 25.7,
  bullets: [28.1, 30.16, 32.58, 34.66],   // from m4's phrase starts
  logo: 35.9,
};

// meeting clock: [film t, elapsed minutes]
export const CLOCK = [[0, 0], [3.5, 1.2], [22.3, 11.0], [25.6, 45.0], [99, 45.6]];
export const DAILY_LEN = 15;

export const CUES = [
  { name: 'theme', t0: .3, t1: T.scratch },
  { name: 'tension', t0: 11.6, t1: 22.3 },
  { name: 'lapse', t0: 22.3, t1: 25.6 },
  { name: 'night', t0: 25.6, t1: 27.0 },
  { name: 'reprise', t0: 27.0, t1: T.logo },
  { name: 'finale', t0: T.logo, t1: DUR },
];
export const SILENCE = [[T.scratch, 11.6]];
