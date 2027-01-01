import { clamp, smooth, mix } from "./motionMath";
import { visualSize } from "./mochiConfig";
import { inkRects } from "./projectPoses";

const rect = el => el.getBoundingClientRect();
const top = el => rect(el).top+scrollY;

function awardSeat(section, size) {
  const mobile = innerWidth < 768;
  const heading = section.querySelectorAll("h3")[mobile ? 0 : 1];
  const box = rect(heading);
  const right = box.right - (mobile ? 3 : 12);
  const room = right - inkRects(heading).at(-1).right - 5;
  const width = Math.min(size, room);
  return { name: "achievements", x: right-width/2, y: box.bottom+scrollY-new DOMMatrix(getComputedStyle(heading.closest(".grid")).transform).m42, width };
}

function artSeat(section, size) {
  const prints = section.querySelectorAll(".art-print");
  const mobile = innerWidth < 768;
  const print = prints[innerWidth >= 1024 ? 2 : 1];
  const box = rect(print);
  const matrix = new DOMMatrix(getComputedStyle(print).transform);
  const angle = Math.atan2(matrix.b, matrix.a);
  // Exclude the gallery's one-time reveal translation from the scroll path.
  const reveal = new DOMMatrix(getComputedStyle(print.parentElement).transform);
  const span = Math.abs(matrix.a)*print.offsetWidth+Math.abs(matrix.c)*print.offsetHeight;
  const x = box.left+box.width/2+(mobile ? 0 : span/2-Math.min(span*.24,size*.72));
  // The top of the bounding rectangle is a corner of a tilted print.
  // Intersect the actual top edge with the vertical through the paws.
  const surface = box.top+box.height/2-reveal.m42 - print.offsetHeight*Math.hypot(matrix.a,matrix.b)/(2*Math.cos(angle))
    + (x-box.left-box.width/2)*Math.tan(angle);
  const lines = [...section.querySelectorAll("header h2, header p")].flatMap(inkRects);
  let width = mobile
    ? Math.min(size*visualSize.art*1.12, span*1.02, (innerWidth-x-4)*2)
    : Math.min(size*visualSize.art, span*.88, (innerWidth-x-3)*2);
  for (const line of lines) {
    // Only the ears and head occupy the top of the painter crop.
    const gap = surface-line.bottom-3;
    const side = x-line.right-3;
    width = Math.min(width, Math.max(side/.33, gap*302/258),
      Math.max(side*2, gap*302/162));
  }
  return { name: "art", x, y: surface+scrollY, width: Math.max(mobile ? 76 : 26,width) };
}

function contactHeaderSeat(contact, width) {
  const heading = contact.querySelector("header h2");
  const lines = inkRects(heading);
  const firstLine = lines[0];
  const headerBox = rect(contact.querySelector("header"));
  const x = headerBox.right - width / 2;
  const y = (firstLine ? firstLine.bottom : headerBox.top + 48) + scrollY + 6;
  return { name: "contact", x, y, width };
}

function workstation(contact, size, ceiling) {
  const form = contact.querySelector("form");
  const info = rect(form.nextElementSibling);
  const mobile = innerWidth < 768;
  const desktop = innerWidth >= 1024;
  if (mobile) {
    // Keep the exact second-photo spot (right side above Email / beside Send Message)
    // at a consistent larger mobile size.
    const width = Math.max(76, size);
    const x = info.right - width * 0.56;
    const y = info.top + scrollY;
    return { name: "contact", x, y, width };
  }
  const x = info.right - (desktop ? size*.74 : size*.54);
  let y = info.top;
  const copy = [...contact.querySelectorAll("header h2, header p")].flatMap(inkRects);
  let width = desktop ? size*visualSize.contact : Math.min(72, size*visualSize.contact);
  // Pick a label row that stays visible even at the end of the page.
  if (!desktop) {
    for (const field of form.querySelectorAll('[name="name"],[name="email"],textarea')) {
      if (field.name !== "name") width = Math.min(width, 54);
      const edge = rect(field).top-2;
      if (edge+scrollY-width >= ceiling) {
        y = edge;
        break;
      }
    }
  }
  for (const line of copy) {
    if (line.right > x-width/2) width = Math.min(width, y-line.bottom-4);
  }
  return { name: "contact", x, y: y+scrollY, width };
}

export function closingPath({ awards, art, contact, keyboard, nav, size }) {
  const width = document.documentElement.clientWidth;
  const height = innerHeight;
  const mobile = width < 768;
  const maxScroll = document.documentElement.scrollHeight-height;
  const hint = inkRects(document.querySelector("#skills header p"))[0];
  const desk = workstation(contact, size, maxScroll + nav + 12);
  const anchors = mobile
    ? [
        { ...keyboard, width: keyboard.pose.width, hint: hint && { bottom: hint.bottom+scrollY, left: hint.left, right: hint.right } },
        awardSeat(awards, size),
        artSeat(art, size),
        contactHeaderSeat(contact, desk.width),
        desk,
      ]
    : [
        { ...keyboard, width: keyboard.pose.width, hint: hint && { bottom: hint.bottom+scrollY, left: hint.left, right: hint.right } },
        awardSeat(awards, size),
        artSeat(art, size),
        desk,
      ];
  const targets = mobile ? [awards, art, contact, contact] : [awards, art, contact];
  const legs = targets.map((section, i) => {
    const from = anchors[i], to = anchors[i+1];
    const isContactIntro = mobile && i === 2;
    const isContactHop = mobile && i === 3;
    const start = isContactHop
      ? from.y - nav - 8
      : from.y-nav-(from.pose?.rise ?? from.width*1.17)-20;
    const arrival = isContactIntro
      ? Math.max(start + 1, top(section) - nav - 24)
      : isContactHop
        ? Math.max(start + 1, Math.min(maxScroll - 16, to.y - height * 0.56))
        : section === contact
          ? Math.min(top(section)-nav-80, to.y-height*.63)
          : top(section)-nav-80;
    const end = Math.max(start+1, Math.min(maxScroll-16, isContactIntro ? arrival : Math.max(arrival, to.y-height+42)));
    const room = width-rect(section.firstElementChild).right;
    const lane = Math.min(size, Math.max(mobile ? 58 : 20, room-6));
    const side = Math.min(width-lane/2-2, width-room+lane/2+4);
    return { from, to, start, end, side, lane, height, nav, direct: isContactHop };
  });
  return { anchors, legs };
}

function hop(leg, scroll) {
  const { from, to, start, end, lane, side, height, nav, direct } = leg;
  const span = end-start;
  const t = clamp((scroll-start)/span);
  if (direct) {
    const eased = smooth(t);
    const x = mix(from.x, to.x, eased);
    const y = mix(from.y, to.y, eased) - Math.min(28, from.width * 0.35) * 4 * t * (1 - t);
    return { name: "flight", x, y, width: from.width, direction: 1,
      frame: t < .12 ? 0 : t < .31 ? 1 : t < .86 ? 2 : 3 };
  }
  const long = span > height*.76;
  const take = long ? Math.min(.38, 300/span) : .5;
  const land = long ? 1-Math.min(.38, 320/span) : .5;
  const outward = smooth(clamp((scroll-start)/Math.min(60,span*.13)));
  const inward = smooth(clamp((scroll-end+Math.min(86,span*.1))/Math.min(86,span*.1)));
  const x = mix(mix(from.x,side,outward),to.x,inward);
  let width = mix(mix(from.width,lane,outward),to.width,inward);
  if (from.hint && t < take) {
    const beside = 2*Math.max(from.hint.left-x-2,x-from.hint.right-2);
    const below = (from.y-from.hint.bottom-2)*250/214;
    width = Math.min(width,Math.max(15,beside,below));
  }
  const floor = scroll+height-12;
  if (long && t >= take && t <= land) return { name: "corner", x, y: floor, width };
  const u = long ? (t < take ? t/take : (t-land)/(1-land)) : t;
  const a = long && t > land ? floor : from.y;
  const b = long && t < take ? floor : to.y;
  // Clear the source before descending, then approach over the landing edge.
  const progress = smooth(clamp((u-.14)/.56));
  const arc = Math.min(30,from.width*.4)*4*u*(1-u)*(1-inward);
  // Stay below the hint until the entire sprite clears its right edge.
  const lift = from.hint && t < take
    ? arc*smooth(clamp((x-width/2-from.hint.right)/12))
    : arc;
  const y = Math.max(scroll+nav+width*.9+2, Math.min(floor,mix(a,b,progress)-lift));
  return { name: "flight", x, y, width, direction: t < take ? 1 : -1,
    frame: u < .12 ? 0 : u < .31 ? 1 : u < .86 ? 2 : 3 };
}

export function sampleClosing(path, scroll, section, reduced) {
  if (reduced) return path.anchors.slice(1).find(a => a.name === section);
  let current;
  for (const leg of path.legs) {
    if (scroll <= leg.start) break;
    if (scroll < leg.end) return hop(leg,scroll);
    current = leg.to;
  }
  return current;
}
