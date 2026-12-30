import { heroMotion, sample } from "./heroMotion";
import { dimensions, inkRects, referenceHead } from "./projectPoses";

export const projectMotion = {
  arrive: .995, takeoff: .10, touchdown: .96,
  arc: .37, turnAt: .72,
  idleMin: 3000, idleMax: 7000,
  greetingDelay: 500, greetingDuration: 3000,
};

const clamp = (value, min = 0, max = 1) => Math.min(max, Math.max(min, value));
const smooth = t => t*t*(3-2*t);
const mix = (a,b,t) => a+(b-a)*t;

// Size against the unscaled grid slot. The active slide's transform is
// sampled separately, so a swipe never scales the cat.
export function projectAnchor(track, size, heroSize) {
  const card = track.querySelector('[aria-hidden="false"]');
  const rect = track.getBoundingClientRect();
  const heading = document.getElementById("projects-heading");
  const lines = inkRects(heading);
  const center = rect.left + rect.width/2;
  const style = getComputedStyle(track);
  const top = rect.top + parseFloat(style.paddingTop);
  const extra = parseFloat(style.getPropertyValue("--peek-gap")) || 0;
  const right = center + card.offsetWidth/2;
  const head = referenceHead(size, heroSize);
  const viewport = document.documentElement.clientWidth;
  const font = getComputedStyle(heading);
  const ctx = document.createElement("canvas").getContext("2d");
  ctx.font = font.fontWeight + " " + font.fontSize + " " + font.fontFamily;
  const metrics = ctx.measureText(heading.textContent.trim().split(/\s+/).pop());
  const descent = Math.max(0, (metrics.fontBoundingBoxDescent || 0) - metrics.actualBoundingBoxDescent);
  const max = right - head*.54 - 8;
  const preferred = Math.min(max, center + card.offsetWidth*(viewport < 768 ? .38 : .325));
  const gap = x => Math.min(...lines.filter(r => r.left < x + head*.52 && r.right > x - head*.52)
    .map(r => top - r.bottom + descent - 2));
  let x = preferred;
  for (let test = preferred; test <= max && gap(x) < head*.88; test += 3) {
    if (gap(test) > gap(x)) x = test;
  }
  const clearance = Math.max(18, gap(x));
  // Reserve the extra gap for lifting the face, keeping its original size.
  const face = Math.min(head, Math.max(18, clearance - extra)/.49);
  const pose = dimensions("peek", face, clearance);
  const textRight = Math.max(...lines.map(line => line.right));
  const flightSize = Math.min(size, Math.max(head*.84, (viewport - textRight - 5)/1.18));
  return {
    x, y: top + scrollY, pose, restSize: pose.width, flightSize,
    outside: Math.min(viewport - flightSize*.6 - 1, textRight + flightSize*.59 + 2),
  };
}

export function sampleJourney(g, p, direction, walking, reveal, look, pet) {
  const c = projectMotion;
  const a = g.card;
  if (p < heroMotion.stop) return sample(g, p, direction, walking, reveal, look, pet);
  if (p >= c.arrive) return { x: a.x, y: a.y, clip: "perch" };
  const t = (p-heroMotion.stop)/(c.arrive-heroMotion.stop);
  // Start at the exact end of the boundary run, including its local size.
  const start = sample(g, heroMotion.stop, direction, false, 1, 0, false);
  const u = clamp((t-c.takeoff)/(c.touchdown-c.takeoff));
  const drop = clamp(u/c.turnAt);
  const turn = clamp((u-c.turnAt)/(1-c.turnAt));
  const via = Math.max(a.outside, a.x);
  const face = (u < c.turnAt && via > start.x ? 1 : -1) * direction;
  const x = mix(start.x, via, smooth(clamp(drop*1.35))) + (a.x-via)*smooth(turn);
  const corner = a.y - a.restSize*.09;
  // Ease the descent into the final turn rather than stopping abruptly.
  const easing = clamp((drop - .7)/.3);
  const fall = drop + .3*easing*easing*(1-easing);
  const y = mix(g.ground, corner, fall - 4*c.arc*fall*(1-fall))
    + (a.y-corner)*smooth(turn);
  const scale = mix(g.floorSize, a.flightSize, smooth(clamp(drop*1.3)));
  const phase = direction < 0 ? 1-u : u;
  return { x, y, direction: face, scale,
    clip: "leap", frame: phase === 0 ? 0 : phase < .18 ? 1 : phase < .87 ? 2 : 3 };
}

const key = "mochi-projects-greeted";
let greeted = false;
try { greeted = sessionStorage.getItem(key) === "1"; } catch { /* in-memory fallback */ }

export function projectGreeting(note) {
  let pending, end;
  function hide() {
    clearTimeout(pending);
    clearTimeout(end);
    pending = null;
    note.hidden = true;
  }
  function update(allowed) {
    if (!allowed) return hide();
    if (greeted || pending) return;
    pending = setTimeout(() => {
      pending = null;
      const box = note.parentElement.getBoundingClientRect();
      const nav = document.querySelector("nav").getBoundingClientRect();
      if (!box.width || box.top < nav.bottom || box.bottom > innerHeight || document.hidden) return;
      note.hidden = false;
      const rect = note.getBoundingClientRect();
      if (rect.left < 5 || rect.right > innerWidth-5 || rect.top < nav.bottom || rect.bottom > innerHeight) return hide();
      greeted = true;
      try { sessionStorage.setItem(key, "1"); } catch { /* in-memory fallback */ }
      end = setTimeout(hide, projectMotion.greetingDuration);
    }, projectMotion.greetingDelay);
  }
  return { update, hide };
}
