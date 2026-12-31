import base from "../../assets/mochi/mochi-base.png";
import movement from "../../assets/mochi/mochi-movement.png";
import personality from "../../assets/mochi/mochi-personality.png";

import peek from "../../assets/mochi/mochi-peek-top.png";
import half from "../../assets/mochi/mochi-half-sit.png";
import sit from "../../assets/mochi/mochi-sit-tail.png";

// Source pixels, measured between outer cheeks and at the paw contact line.
// The tail belongs below the shelf and does not contribute to seated height.
export const poses = {
  peek: { url: peek, width: 302, height: 302, head: 292, feet: 256 },
  half: { url: half, width: 416, height: 329, head: 249, feet: 320 },
  sit: { url: sit, width: 293, height: 545, head: 244, feet: 386 },
};

export const sheets = {
  base: { url: base, columns: 4, rows: 4 },
  movement: { url: movement, columns: 4, rows: 4 },
  personality: { url: personality, columns: 4, rows: 4 },
};

// Optional "sections" on a registered animation overrides the resting pose
// at those anchors. Non-looping clips play once on arrival, then return to idle.
export const animations = {
  peek: { sheet: "personality", row: 0, frames: [0], durations: [0], loop: false },
  peekPet: { sheet: "movement", row: 0, frames: [1, 2, 0], durations: [100, 540, 560], loop: false },
  idle: { sheet: "base", row: 0, frames: [0, 1, 2, 3], durations: [4000, 55, 130, 55], blink: [4000, 8000], loop: true },
  walk: { sheet: "base", row: 1, frames: [0, 1, 2, 3], durations: [120, 120, 120, 120], loop: true },
  run: { sheet: "base", row: 1, frames: [0, 1, 2, 3], durations: [80, 80, 80, 80], loop: true },
  exit: { sheet: "base", row: 2, frames: [0, 1], durations: [75, 70], loop: false },
  enter: { sheet: "base", row: 2, frames: [2, 3], durations: [220, 95], loop: false },
  sleep: { sheet: "base", row: 3, frames: [0, 1, 2, 3], durations: [600, 500, 500, 600], loop: true },
  pet: { sheet: "base", row: 0, frames: [1, 2, 3], durations: [100, 540, 560], loop: false },
};

export const timing = {
  inactivity: 40000,
  settle: 95, exit: 145, enter: 220, land: 95,
};

export const duration = name => animations[name].durations.reduce((sum, ms) => sum + ms, 0);

// Offsets are CSS pixels from the right edge and the chosen baseline.
// Negative x moves inward. Positive y lowers the paws.
export const perches = {
  hero: { selector: ".hero-profile", stayAwake: true, x: 0, y: 0 },
  projects: { selector: '.project-track [aria-roledescription="slide"][aria-hidden="false"]',
    across: .79, x: 0, y: 1, stayAwake: true },
  experience: { selector: ".touch-pan-y", stayAwake: true, x: -22, y: 1, mobile: { x: -10 } },
  skills: { selector: ".skills-board", across: .82, sprites: { idle: "peek", pet: "peekPet" }, x: 0, y: 0, stayAwake: true },
  achievements: { stayAwake: true, selector: "h2", edge: "bottom", x: -24, y: 0, mobile: { x: -4 } },
  art: { stayAwake: true, selector: ".scrapbook", x: -8, y: 0 },
  contact: { stayAwake: true, selector: "footer", x: -16, y: 0, mobile: { x: -6, y: -3 } },
};

// The seated Experience crop is the unit. The laptop and palette use
// wider windows to keep the cheek-to-cheek distance close to that unit.
export const visualSize = {
  projects: 1.10,
  skills: .95,
  art: 1.96,
  contact: 1.24,
  seatedPixels: 62,
  cellPixels: 96,
};

// [sheet, source size, view width, view height, baseline, [centre x, baseline y][]].
// Every frame of a pose uses the same window. The painter's lowest stroke
// extends below the feet, and the third leap has a raised baseline.
export const frames = {
  sit: ["base",384,66,74,74,[[48,96],[144,96],[240,96],[336,96]]],
  art: ["personality",1254,302,276,258,[[156,1224],[469,1224],[783,1224],[1096,1224]]],
  contact: ["personality",1254,248,236,234,[[157,572],[470,572],[784,572],[1097,572]]],
  wave: ["personality",1254,276,250,246,[[154,895],[467,895],[781,895],[1094,895]]],
  flight: ["movement",1254,250,220,214,[[159,1199],[465,1199],[782,1161],[1096,1199]]],
};

// Inclusive alpha bounds in source pixels, plus a common scale per sheet.
// In particular, the raised airborne frame ends 38px above its neighbors.
export const clips = {
  peek: { sheet: "personality", unit: 218, frames: [
    [80,61,255,263], [389,65,562,262], [696,63,868,262], [998,52,1180,262],
  ] },
  // The corner illustration already tilts left by about 28 degrees.
  corner: { sheet: "corner", unit: 366, frames: [[0,0,365,377]] },
  grip: { sheet: "corner", unit: 366, frames: [
    [273,182,365,262], [97,285,184,375],
  ] },
  inspect: { sheet: "movement", unit: 204, frames: [
    [83,67,254,271], [391,68,561,271], [700,70,869,271], [998,51,1178,271],
  ] },
  leap: { sheet: "movement", unit: 204, frames: [
    [42,1044,275,1198], [356,1004,573,1198], [666,990,899,1160], [978,1031,1212,1198],
  ] },
  walk: { sheet: "base", unit: 62, frames: [
    [12,126,82,191], [108,126,178,191], [202,127,276,191], [299,127,371,191],
  ] },
  sit: { sheet: "base", unit: 62, frames: [[17,24,78,95], [209,24,269,95]] },
};
