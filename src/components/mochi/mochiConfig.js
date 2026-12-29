import base from "../../assets/mochi/mochi-base.png";
import movement from "../../assets/mochi/mochi-movement.png";
import personality from "../../assets/mochi/mochi-personality.png";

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
  idle: { sheet: "base", row: 0, frames: [0, 1, 2, 3], durations: [2800, 90, 130, 100], blink: [2500, 6000], loop: true },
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
  hero: { selector: "[data-typed-name]", x: 0, y: 1 },
  projects: { selector: '.project-track [aria-roledescription="slide"][aria-hidden="false"]',
    x: -18, y: 1, mobile: { x: -10 }, fallback: { selector: ".aspect-video", x: -5, y: 0 } },
  experience: { selector: 'article:has(> [aria-hidden="false"])', x: -22, y: 1, mobile: { x: -10 } },
  skills: { selector: ".skills-board", across: .82, sprites: { idle: "peek", pet: "peekPet" }, x: 0, y: 0, stayAwake: true },
  achievements: { selector: "h2", edge: "bottom", x: -24, y: 0, mobile: { x: -4 } },
  art: { selector: ".scrapbook", x: -8, y: 0 },
  contact: { selector: "footer", pose: "sleep", x: -16, y: 0, mobile: { x: -10, y: 20 } },
};
