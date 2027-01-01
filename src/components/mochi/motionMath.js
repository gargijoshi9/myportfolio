export const clamp = t => Math.max(0, Math.min(1, t));
export const smooth = t => t * t * (3 - 2 * t);
export const mix = (a, b, t) => a + (b - a) * t;
