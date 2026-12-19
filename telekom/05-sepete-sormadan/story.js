// story.js — single source of truth: picture, subtitles, foley and music cues all read these numbers
// Kapsam Dışı · 05: Sepete Sormadan Koyma (Sprint 22, gün 6/10 · Refinement). Satışın talebi: ana ürünü alan herkesin sepetine ek hizmet
// otomatik eklensin. Mira önce iş hedefini sorar, ekip müşterinin gözünden bakar (portal), seçenekler etkisiyle masaya konur, kararı PO verir.
// Characters step at 12 fps (q); the camera moves every frame (smooth).
export const DUR = 40.0;
export const ANIM_FPS = 12;
export const q = t => Math.floor(t * ANIM_FPS + 1e-6) / ANIM_FPS;
export const BEAT = .5;
export const TEAM = 'Kapsam Dışı Agile';
export const MEETING = 'REFINEMENT · SPRINT 22';

export const VO = { m0: .35, h1: 4.3, k1: 8.4, m1: 10.4, h2: 12.75, m2: 14.4, c1: 17.45, a1: 20.55, m3: 23.0, h3: 25.1, m4: 28.3, m5: 31.95, m6: 37.4 };

export const SHOTS = [
  [0, 4.25, 'open'],        // the call gallery; Mira opens the refinement (event card)
  [4.25, 8.33, 'story'],    // Hikmet shares the backlog item: "add the extras to every basket automatically"
  [8.33, 10.35, 'spkK'],    // Kerem: "two lines of code, done by tomorrow!"
  [10.35, 12.7, 'spkM'],    // Mira: "one second. what is the business goal?" (the music stops dead)
  [12.7, 14.35, 'spkH'],    // Hikmet: "raising the average basket value"
  [14.35, 17.2, 'gaze'],    // Mira: "let's look through the customer's eyes" — everyone looks up-right, a portal opens, the camera dives in
  [17.2, 20.5, 'dream'],    // the customer's checkout: the extras sneak into the basket; "I didn't add this!"; returns and complaints climb
  [20.5, 22.85, 'spkA'],    // Ayşe: "half a day of work, three months of complaints!" · ba-dum-tss + laugh
  [22.85, 28.15, 'opts'],   // Mira shares the options with their impact; Hikmet decides: suggestion at checkout, measure it
  [28.15, 31.8, 'ready'],   // Mira: acceptance criteria clear, the item is ready for the next sprint
  [31.8, 37.25, 'lesson'],  // the lesson, in a senior analyst's words (Scrum Guide 2020 · Jeffries 3C)
  [37.25, DUR, 'outro'],    // Mira: "stay tuned for more" · @kapsamdisi.yazilim
];
export const shotAt = t => SHOTS.find(s => t >= s[0] && t < s[1]) || SHOTS[SHOTS.length - 1];
export const shotIndex = t => { const i = SHOTS.findIndex(s => t >= s[0] && t < s[1]); return i < 0 ? SHOTS.length - 1 : i; };

export const TAGS = [];
export const EVENT = { t0: 0, t1: 4.0, y: 282, sprint: 'SPRINT 22 · GÜN 6/10', title: 'REFINEMENT TOPLANTISI', desc: 'Backlog maddeleri netleştirilir' };

export const T = {
  share: 4.25,              // Hikmet's screen share
  chips: [4.75, 4.95],      // "+ Premium Destek", "+ Ek Koruma"
  stop: 10.4,               // "Bir saniye." — record scratch
  note: 12.85,              // Hikmet's sticky note: the goal
  gaze: 15.55,              // everyone looks up and to the right
  portal: 15.8,             // the portal opens there
  iris0: 16.55, iris1: 17.25,   // the camera dives through the portal into the customer's view
  rows: [17.0, 17.15],      // the extras sneak into the basket (already visible through the opening portal)
  graph: 18.4,              // returns and complaints climb
  back0: 19.95, back1: 20.5,    // the portal closes back onto the call
  rim: 22.7, laugh: 22.75,
  opts: 22.85,
  optRows: [23.05, 23.3, 23.55],
  decide: 25.7,             // "PO KARARI" stamp on option B
  applause: 28.05,
  ready: 28.15,
  checks: [28.3, 28.5, 28.7],
  readyStamp: 29.75,        // "SPRINTE HAZIR" as Mira says it
  lesson: 31.8,
  bullets: [31.95, 32.35, 32.75],   // all three up early so they can be read while Mira explains them
  outro: 37.25,
  logo: 37.25,
};

// meeting clock: [film t, elapsed minutes]
export const CLOCK = [[0, 0], [T.lesson, 6.2], [99, 6.6]];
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
