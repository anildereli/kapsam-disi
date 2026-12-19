// story.js — single source of truth: picture, subtitles, foley and music cues all read these numbers
// Kapsam Dışı · 05: Sepete Sormadan Koyma (Sprint 22, gün 6/10 · Refinement). Satışın talebi: ana ürünü alan herkesin sepetine ek hizmet
// otomatik eklensin. Mira önce iş hedefini sorar, ekip müşterinin gözünden bakar (portal), seçenekler etkisiyle masaya konur, kararı PO verir.
// Characters step at 12 fps (q); the camera moves every frame (smooth).
export const DUR = 54.0;
export const ANIM_FPS = 12;
export const q = t => Math.floor(t * ANIM_FPS + 1e-6) / ANIM_FPS;
export const BEAT = .5;
export const TEAM = 'Kapsam Dışı Agile';
export const MEETING = 'REFINEMENT · SPRINT 22';

export const VO = { m0: .35, h1: 5.3, k1: 10.1, a0: 13.04, m1: 15.63, h2: 18.78, m2: 20.47, c1: 24.43, a1: 28.75, m3: 31.0, h3: 36.06, m4: 40.4, m5: 45.17, m6: 51.49 };

export const SHOTS = [
  [0, 5.2, 'open'],         // the call gallery; Mira opens the refinement (event card)
  [5.2, 10.0, 'story'],     // Hikmet shares the backlog item: "add two extras to every basket automatically"
  [10.0, 12.95, 'spkK'],    // Kerem: "easy! two lines of code, live tomorrow"
  [12.95, 15.55, 'spkA0'],  // Ayşe, magnifier up: "testing is easy too, I'll check it's in the basket!"
  [15.55, 18.7, 'spkM'],    // Mira: "one second. what is the business goal behind this request?" (the music stops dead)
  [18.7, 20.4, 'spkH'],     // Hikmet: "raising the average basket value"
  [20.4, 23.8, 'gaze'],     // Mira: "let's look through the customer's eyes" — everyone looks up-right, a portal opens, the camera dives in
  [23.8, 28.6, 'dream'],    // the customer's checkout: the extras sneak into the basket; "I didn't add this!"; returns and complaints climb
  [28.6, 30.92, 'spkA'],    // Ayşe: "half a day of work, three months of complaints!" · ba-dum-tss + laugh
  [30.92, 40.27, 'opts'],   // Mira shares the options with their impact; Hikmet decides: suggestion at checkout, measure it
  [40.27, 45.05, 'ready'],  // Mira: acceptance criteria and success measure clear, the item is ready for the next sprint
  [45.05, 51.4, 'lesson'],  // the lesson, in a senior analyst's words (Scrum Guide 2020 · Jeffries 3C)
  [51.4, DUR, 'outro'],     // Mira: "stay tuned for more" · @kapsamdisi.yazilim
];
export const shotAt = t => SHOTS.find(s => t >= s[0] && t < s[1]) || SHOTS[SHOTS.length - 1];
export const shotIndex = t => { const i = SHOTS.findIndex(s => t >= s[0] && t < s[1]); return i < 0 ? SHOTS.length - 1 : i; };

export const TAGS = [];
export const EVENT = { t0: 0, t1: 4.6, y: 282, sprint: 'SPRINT 22 · GÜN 6/10', title: 'REFINEMENT TOPLANTISI', desc: 'Backlog maddeleri netleştirilir' };

export const T = {
  share: 5.2,               // Hikmet's screen share
  chips: [5.75, 5.95],      // "+ Premium Destek", "+ Ek Koruma"
  stop: 15.63,              // "Bir saniye." — record scratch
  note: 18.9,               // Hikmet's sticky note: the goal
  gaze: 21.9,               // everyone looks up and to the right
  portal: 22.15,            // the portal opens there
  iris0: 22.95, iris1: 23.7,    // the camera dives through the portal into the customer's view
  rows: [23.4, 23.55],      // the extras sneak into the basket (already visible through the opening portal)
  graph: 26.3,              // returns and complaints climb
  back0: 28.05, back1: 28.6,    // the portal closes back onto the call
  rim: 30.9, laugh: 30.95,
  opts: 30.92,
  optRows: [31.1, 31.35, 31.6],
  decide: 36.7,             // "PO KARARI" stamp on option B
  applause: 40.15,
  ready: 40.27,
  checks: [40.4, 40.6, 40.8],
  readyStamp: 42.83,        // "SPRINTE HAZIR" as Mira says it
  lesson: 45.05,
  bullets: [45.2, 45.6, 46.0],   // all three up early so they can be read while Mira explains them
  outro: 51.4,
  logo: 51.4,
};

// meeting clock: [film t, elapsed minutes]
export const CLOCK = [[0, 0], [T.lesson, 8.4], [99, 8.9]];
export const DAILY_LEN = 999;

export const CUES = [
  { name: 'theme', t0: .2, t1: T.stop },                     // the week's polka… until Mira's "one second"
  { name: 'tension', t0: T.stop + .9, t1: T.portal },        // tiptoe under the goal question
  { name: 'dream', t0: T.portal, t1: T.back1 },              // dreamy pad, harp-like glock, vibes inside the customer's view
  { name: 'rim', t0: T.rim, t1: T.rim + .6 },                // ba-dum-tss
  { name: 'reprise', t0: T.opts + .1, t1: T.logo },          // soft polka under the options, the decision and the lesson
  { name: 'tada', t0: T.decide, t1: T.decide + .8 },         // small brass hit on the PO's decision
  { name: 'finale', t0: T.logo, t1: DUR },                   // ta-da on the follow card
];
export const SILENCE = [];
