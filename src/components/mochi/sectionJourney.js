import { visualSize } from "./mochiConfig";
import { placement } from "./placement";
import { dimensions, inkRects, referenceHead } from "./projectPoses";

const clamp = t => Math.max(0, Math.min(1, t));
const smooth = t => t*t*(3-2*t);
const mix = (a, b, t) => a + (b-a)*t;
const topOf = element => element.getBoundingClientRect().top + scrollY;

function keyboardAnchor(skills, size) {
  const board = skills.querySelector(".skills-board").getBoundingClientRect();
  const lines = [...skills.querySelectorAll("header h2, header p")].flatMap(inkRects);
  const head = referenceHead(size);
  const right = board.right - 6;
  const preferred = board.left + board.width*.82;
  let best;
  // Search the right end of the frame for a break between title and hint.
  for (let x = preferred - (innerWidth >= 768 && innerWidth < 1024 ? board.width*.17 : 0); x <= right; x += 3) {
    let width = Math.min(head*416/249, 2*(right-x));
    for (const line of lines) {
      const available = (board.top-line.bottom-3)*416/320;
      const beside = 2*Math.max(0, x-line.right-3, line.left-x-3);
      width = Math.min(width, Math.max(available, beside));
    }
    if (!best || width > best.width || (width === best.width && Math.abs(x-preferred) < Math.abs(best.x-preferred))) best = { x, width };
  }
  return { x: best.x, y: board.top+scrollY, pose: dimensions("half", best.width*249/416*visualSize.skills) };
}

export function measureJourney(g, experience, skills, track) {
  const { size, nav, card } = g;
  const width = document.documentElement.clientWidth;
  const height = innerHeight;
  const stack = placement(experience, size);
  const seat = { x: stack.left+size/2, y: stack.top+size, name: "experience" };
  const keyboard = { ...keyboardAnchor(skills, size), name: "keyboard" };
  const workTop = topOf(experience);
  const skillsTop = topOf(skills);
  const slide = track.querySelector('[aria-hidden="false"]').offsetWidth;
  const sideRoom = width/2 - slide*(.96+.83/2);
  const deck = experience.querySelector(".touch-pan-y").getBoundingClientRect();
  const room = width - deck.right;
  const flight = Math.min(size, Math.max(19, room*.72));
  const controls = experience.querySelector('button[aria-label="Next experience"]').getBoundingClientRect();
  const heading = inkRects(skills.querySelector("h2"));
  // At intermediate widths the hint sits directly over the perch. Pass
  // beside it, then ease into the original position below the lettering.
  const hint = inkRects(skills.querySelector("header p"))[0];
  const approachX = hint && hint.left < keyboard.x+keyboard.pose.width/2 && hint.right > keyboard.x
    ? hint.left - Math.max(flight, keyboard.pose.width)/2 - 4 : keyboard.x;
  const crossesTitle = heading.filter(r => r.right > keyboard.x-keyboard.pose.width/2);
  const clearTitle = Math.max(...crossesTitle.map(r => r.bottom+scrollY+flight*.7));
  const turn = Math.min(keyboard.y-32, Math.max(controls.bottom+scrollY+flight*.68, clearTitle));
  const start = seat.y-nav-size-20;
  const end = Math.max(start+120, skillsTop-nav-32, keyboard.y-height+28);
  const ledgeWidth = Math.min(size, width*.13);
  const ledge = dimensions("half", ledgeWidth*249/416);
  const link = document.querySelector('#projects a[href*="archive"]').getBoundingClientRect();
  const makeLeg = (source, target, boundary, start, room) => {
    const end = Math.max(start+120, boundary-nav-32, target.y-height+28);
    const span = end-start;
    // The ledge must enter the viewport before landing, and still be
    // below navigation on departure, even on short landscape screens.
    const latest = Math.min(end-40, boundary-nav-ledge.rise-8);
    const land = Math.min(latest-8, Math.max(start+span*.45, boundary-height+16));
    const leave = Math.min(latest, Math.max(land+Math.min(64, span*.1), start+span*.65));
    const railWidth = Math.min(size, Math.max(width < 768 ? 26 : 36, room-6));
    const rail = width-railWidth/2-3;
    const x = Math.min(width-ledgeWidth/2-5, Math.max(width*.825,
      target === seat ? link.right+ledgeWidth/2+5 : 0));
    return { source, target, start, end, land, leave, rail, railWidth,
      ledge: { x, y: boundary, pose: ledge }, height, nav, size };
  };
  return {
    first: makeLeg(card, seat, workTop, card.y-nav-card.pose.rise-40, sideRoom),
    second: {
      start, end, size, flight,
      // Hug the outside of the stack, even on a wide monitor.
      side: Math.min(width-flight/2-5, deck.right+flight/2+4),
      turn, approachX, approach: Math.min(keyboard.y, Math.max(turn+48, skillsTop+80)),
    },
    seat, keyboard,
  };
}

function jump(leg, scroll, second) {
  const { source, target, ledge, rail, railWidth, height, nav, size } = leg;
  const from = second ? ledge : source;
  const to = second ? target : ledge;
  const begin = second ? leg.leave : leg.start;
  const finish = second ? leg.end : leg.land;
  const t = clamp((scroll-begin)/(finish-begin));
  const release = second ? 1 : clamp(t/.19);
  const u = second ? t : clamp((t-.08)/.92);
  const extent = Math.min(1, (to.y-from.y)/height);
  const arc = Math.min(second ? 22 : 34, size*.35);
  const rise = 4*u*(1-u)*arc;
  const depart = smooth(clamp(u/.23));
  const approach = smooth(clamp((u-.8)/.2));
  const x = mix(mix(from.x, rail, depart), to.x, approach);
  const flight = mix(mix(from.pose?.width ?? size, railWidth, depart),
    to.pose?.width ?? size, approach);
  // Clear the card horizontally before descending past its text.
  const descent = second ? u : clamp((u-.17)/.83);
  const baseline = mix(from.y, to.y, mix(smooth(descent), descent, extent*.45)) - rise;
  const y = Math.min(scroll+height-3, Math.max(scroll+nav+flight+3, baseline));
  const settle = smooth(clamp((u-.88)/.12));
  return { name: "jump", x, y, flight, release, from, to, settle,
    frame: u < .12 ? 0 : u < .28 ? 1 : u < .86 ? 2 : 3,
    facing: u < .55 ? 1 : -1 };
}

// One reversible flight. The vertical quadratic Bézier bows above the
// straight line. Cubic easing clears the deck and turns in above the keys.
function keyboardJump({ second, seat, keyboard }, scroll) {
  const { start, end, size, flight, side, turn, approachX, approach } = second;
  const distance = scroll-start;
  const prep = clamp(distance/12);
  const u = clamp((distance-12)/(end-start-12));
  const push = smooth(clamp((distance-12)/Math.min(48, size*.7)));
  const arc = Math.min(18, size*.22);
  const control = (seat.y+keyboard.y)/2 - 2*arc;
  const baseline = mix(mix(seat.y, control, u), mix(control, keyboard.y, u), u)
    - Math.min(46, size*.66, size-flight*.73+2)*push*(1-u);
  // Ease the last part of the descent so wrapped titles stay clear.
  const remaining = keyboard.y-baseline;
  const r = clamp(remaining/150);
  const y = keyboard.y - remaining*r*(2-r);
  const inward = smooth(clamp((y-turn)/Math.max(1, approach-turn)));
  const belowHint = smooth(clamp(1-(keyboard.y-y)/18));
  const detour = approachX !== keyboard.x;
  const settle = smooth(clamp(1-(keyboard.y-y)/Math.min(detour ? 6 : 52, keyboard.y-turn)));
  return {
    name: "jump", from: seat, to: keyboard, frame: u < .08 ? 0 : u < .20 ? 1 : u < .88 ? 2 : 3, facing: -1,
    x: mix(mix(seat.x, side, push), mix(approachX, keyboard.x, belowHint), inward), y,
    flight: mix(mix(size, flight, push), keyboard.pose.width, detour ? settle : inward),
    release: smooth(clamp(u*24)), settle,
    crouch: 1-.055*prep*(1-push),
  };
}

export function sampleSections(route, scroll, section, reduced) {
  const { first, second, seat, keyboard } = route;
  if (reduced) return section === "experience" ? seat : section === "skills" ? keyboard : null;
  if (scroll <= first.start) return null;
  if (scroll >= second.end) return keyboard;
  if (scroll >= first.end && scroll <= second.start) return seat;
  if (scroll > second.start) return keyboardJump(route, scroll);
  const leg = first;
  if (scroll < leg.land) return jump(leg, scroll, false);
  if (scroll > leg.leave) return jump(leg, scroll, true);
  const t = (scroll-leg.land)/(leg.leave-leg.land);
  return { ...leg.ledge, name: "projects-edge",
    squat: 1-.08*Math.sin(Math.PI*t)**2 };
}
