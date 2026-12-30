export const heroMotion = {
  tilt: -4, navGap: 10,
  wait: 400, reveal: 620, jumpHeight: .21,
  landing: .59, run: 1.1, stride: 1.3,
  emerge: 0, jump: .2, walk: .48, stop: .66,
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

const clamp = t => Math.max(0, Math.min(1, t));
const mix = (a,b,t) => a + (b-a)*t;

export function geometry(hero, profile, size, nav) {
  const rect = hero.getBoundingClientRect();
  const panel = profile.getBoundingClientRect();
  const bottom = rect.bottom + scrollY;
  const mobile = innerWidth < 768;
  const edge = panel.left;
  const top = panel.top + scrollY;
  const radius = parseFloat(getComputedStyle(profile.firstElementChild).borderTopLeftRadius);
  const ceiling = rect.top + scrollY + nav.offsetHeight + heroMotion.navGap;
  const links = hero.querySelector(".hero-copy").getBoundingClientRect();
  const space = top - (mobile ? links.bottom + scrollY + 3 : ceiling);
  // Pivot around the corner toward the side before reducing the head size.
  const headSize = mobile ? Math.min(size, space / .68, (edge - 2) / .39)
    : Math.min(size, Math.max(size * .76, space / .46));
  const rise = Math.min(headSize * .67, space - 2);
  const tight = clamp((.67 - rise / headSize) / .42);
  const headX = Math.max(headSize * .5 + 2, edge - headSize * (.04 + tight * .30));
  const headY = top - rise + headSize * 378 / 366;
  const ground = bottom - 1;
  const gap = rect.bottom - panel.bottom;
  // Reserve the widest airborne silhouette beside the CTA row on tablets.
  const controls = [...hero.querySelectorAll(".hero-copy a, .hero-copy button")];
  const clear = edge - Math.max(...controls.map(el => el.getBoundingClientRect().right));
  const leapSize = mobile ? size : Math.min(size, Math.max(size * .7, (clear - 5) / 1.2));
  const bend = mobile ? 0 : Math.min(size * .26, Math.max(0, clear - leapSize * 1.25 - 6));
  const railSize = Math.min(size, (rect.right - panel.right + 11) / 1.18);
  const rail = Math.max(railSize*.61 + 1, edge - railSize*.59);
  const runEnd = Math.min(panel.right - 4, rect.right - railSize*.6 - 1) - size*heroMotion.run;
  const landing = mobile ? rail : Math.min(innerWidth * heroMotion.landing, edge - leapSize * .58);

  return {
    start: rect.top + scrollY, length: rect.height - nav.offsetHeight,
    size, mobile, ground, landing, rail, railSize, leapSize, bend, runEnd,
    rim: edge, headSize, headX, headY, top, radius, ceiling, tight,
    // On short screens, keep the walk in the strip below the terminal.
    floorSize: Math.min(mobile ? railSize : size, (gap - 2) / 1.16),
  };
}

export function sample(g, progress, direction, walking, reveal, look, pet) {
  const c = heroMotion;
  const { size, mobile, rim, ground, headSize, landing, floorSize } = g;
  const out = clamp((progress - c.emerge) / (c.jump - c.emerge));
  const t = clamp((progress - c.jump) / (c.walk - c.jump));
  const step = clamp((progress - c.walk) / (c.stop - c.walk));
  const start = mobile ? g.rail : rim - g.leapSize * .59;
  const from = mobile ? g.top + headSize*.68 :
    Math.max(g.top + size*1.24, g.ceiling + g.length*c.jump + size*1.4);
  if (out < 1) {
    const release = out*out*(3-2*out);
    const side = clamp(out*1.65);
    const emerge = side*side*(3-2*side);
    const peekX = mix(rim + headSize*.62, g.headX, reveal);
    const peekY = mix(g.top + headSize*1.1, g.headY, reveal);
    const angle = c.tilt * (1-release);
    const scale = mix(headSize, mobile ? g.railSize : g.leapSize, release);
    const clearance = g.ceiling + progress*g.length + scale*1.04;
    return {
      x: mix(peekX, start, emerge),
      y: Math.max(clearance, mix(peekY, from, release)),
      clip: "corner", frame: 0, blink: look === -1, curious: !out && (pet || look === 2),
      scale, angle, mask: "corner", release,
      grip: clamp(reveal * 5 - 4), blend: clamp((out - .72) / .28),
    };
  }
  if (progress < c.walk) {
    // Descend along the outside of the terminal. On single-column layouts
    // the narrow left bezel keeps the entire route clear of the portrait.
    const phase = direction < 0 ? 1 - t : t;
    return {
      x: mix(start, landing, t) - g.bend * 4*t*(1-t),
      y: mix(from, ground, t*t*(3-2*t)) - (mobile ? 0 : size*c.jumpHeight*4*t*(1-t)),
      clip: "leap", frame: phase < .12 ? 0 : phase < .32 ? 1 : phase < .84 ? 2 : 3,
      direction: mobile ? -direction : direction,
      mask: mobile ? undefined : "left",
      scale: mix(mobile ? g.railSize : g.leapSize, floorSize, t*t*(3-2*t)),
    };
  }
  const run = Math.min(size*c.run, Math.abs(g.card.x - landing) + size*.43);
  const x = mix(landing, mobile ? g.runEnd : landing + run, step);
  const moving = walking && step < 1 && !pet;
  return {
    x, y: ground, direction, scale: floorSize,
    clip: moving ? "walk" : "sit",
    frame: moving ? Math.floor(Math.abs(x-landing) * 4 / (floorSize * c.stride)) % 4 : Number(pet),
  };
}
