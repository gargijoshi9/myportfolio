import base from "../../assets/Mochi.png";

export const sheets = {
  base: { url: base, columns: 4, rows: 4 },
};

// Optional "sections" on a registered animation overrides the resting pose
// at those anchors. Non-looping clips play once on arrival, then return to idle.
export const animations = {
  idle: { sheet: "base", row: 0, frames: [0, 1, 2, 3], durations: [2800, 90, 130, 100], blink: [2500, 6000], loop: true },
  walk: { sheet: "base", row: 1, frames: [0, 1, 2, 3], durations: [120, 120, 120, 120], loop: true },
  run: { sheet: "base", row: 1, frames: [0, 1, 2, 3], durations: [80, 80, 80, 80], loop: true },
  jump: { sheet: "base", row: 2, frames: [0, 1, 2, 3], durations: [160, 130, 280, 160], loop: false },
  sleep: { sheet: "base", row: 3, frames: [0, 1, 2, 3], durations: [600, 500, 500, 600], loop: true },
  pet: { sheet: "base", row: 0, frames: [1, 2, 3], durations: [90, 260, 120], loop: false },
};

export const timing = {
  inactivity: 40000, click: 260, turn: 1450, greetingDelay: 1500, greetingDuration: 3000,
  settle: 110, fade: 160,
};

export const duration = name => animations[name].durations.reduce((sum, ms) => sum + ms, 0);

// The feet stay planted for the first and last frames.
export function jumpProgress(t) {
  const [crouch, takeoff, airborne] = animations.jump.durations;
  return Math.max(0, Math.min(1, (t * duration("jump") - crouch) / (takeoff + airborne)));
}
