import { heroMotion, sample } from "./heroMotion";
import { perches } from "./mochiConfig";

export const projectMotion = {
  arrive: .995, takeoff: .10, touchdown: .96, restScale: 1.27,
  arc: .37, turnAt: .72, hop: 16, hopMs: 540,
  idleMin: 3000, idleMax: 7000, glance: 820,
  greetingDelay: 500, greetingDuration: 3000,
};

const clamp = (value, min = 0, max = 1) => Math.min(max, Math.max(min, value));
const smooth = t => t*t*(3-2*t);
const mix = (a,b,t) => a+(b-a)*t;

// Every card occupies the same grid slot. Use its resting dimensions, not
// the outgoing slide's animated translate/scale, even during a drag.
export function projectAnchor(track, size) {
  const card = track.querySelector('[aria-roledescription="slide"][aria-hidden="false"]');
  const { across, x, y } = perches.projects;
  const rect = track.getBoundingClientRect();
  const heading = document.getElementById("projects-heading");
  const range = document.createRange();
  range.selectNodeContents(heading);
  const text = range.getBoundingClientRect();
  const center = rect.left + rect.width/2;
  const top = rect.top + scrollY + parseFloat(getComputedStyle(track).paddingTop);
  const right = center + card.offsetWidth/2;
  const preferred = center + (across - .5)*card.offsetWidth + x;
  const gap = top - (text.bottom + scrollY);
  // Keep the paws on the rounded corner. Only lower the pose into the
  // unused edge of the card when the last line of text leaves no headroom.
  const viewport = document.documentElement.clientWidth;
  const clearance = document.documentElement.clientWidth - text.right;
  const compact = text.right + size*.52 > right - size*.2 && gap < size*1.08;
  const baseSize = compact ? (gap + Math.min(36, size*.48) - 4)/1.08 : size;
  const desired = clamp(baseSize * projectMotion.restScale, size*.65, size*projectMotion.restScale);
  // Leave enough room for the widest hop on a narrow screen by moving
  // the perch inward before limiting the size.
  const restSize = Math.min(desired, gap + 45);
  const edge = Math.min(right - restSize*.27 + x, viewport - restSize*.6 - 3);
  const fitsAbove = edge - restSize*.46 > text.right + 2;
  // The end of the heading ("broken.") has no descenders. Only its
  // visible ink needs clearance, not the full line box.
  const font = getComputedStyle(heading);
  const ctx = document.createElement("canvas").getContext("2d");
  ctx.font = `${font.fontWeight} ${font.fontSize} ${font.fontFamily}`;
  const metrics = ctx.measureText(heading.textContent.trim().split(/\s+/).pop());
  const space = Math.max(0, (metrics.fontBoundingBoxDescent || 0) - metrics.actualBoundingBoxDescent);
  const inset = fitsAbove ? 5 : Math.max(5, Math.ceil(restSize*.97 - gap - space + 3));
  const flightSize = clamp((clearance - 5)/1.18, size*.56, restSize);
  return {
    x: Math.min(viewport - restSize*.6 - 3, Math.max(preferred, edge)),
    y: top + inset + y,
    restSize, flightSize,
    outside: Math.min(document.documentElement.clientWidth - flightSize*.6 - 1,
      text.right + flightSize*.59 + 2),
    hopHeight: fitsAbove ? projectMotion.hop : Math.min(12, projectMotion.hop),
  };
}

export function sampleJourney(g, p, direction, walking, reveal, look, pet, hop, facing) {
  const c = projectMotion;
  const a = g.card;
  if (p < heroMotion.stop) return sample(g, p, direction, walking, reveal, look, pet);
  if (p >= c.arrive) {
    if (hop < 1) {
      const t = clamp((hop-.14)/.72);
      return { x: a.x, y: a.y - 4*a.hopHeight*t*(1-t), direction: facing, scale: a.restSize,
        clip: "leap", frame: hop < .14 ? 0 : hop < .3 ? 1 : hop < .76 ? 2 : 3 };
    }
    return { x: a.x, y: a.y, scale: a.restSize, clip: pet ? "inspect" : "peek", direction: -1, frame: pet ? 2 : look };
  }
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
  const scale = mix(g.floorSize, a.flightSize, smooth(clamp(drop*1.3))) +
    (a.restSize-a.flightSize)*smooth(turn);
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
