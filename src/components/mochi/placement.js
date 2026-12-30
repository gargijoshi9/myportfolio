import { projectAnchor } from "./projectMotion";
import { perches } from "./mochiConfig";

// Use layout boxes, independent of temporary Motion transforms on stacked
// folders and slides. The outer layer sits outside the clipped carousel.
function box(element) {
  let left = 0;
  let top = 0;
  for (let el = element; el; el = el.offsetParent) {
    left += el.offsetLeft;
    top += el.offsetTop;
  }
  return { left, top, right: left + element.offsetWidth, bottom: top + element.offsetHeight };
}

function textHits(element, x, baseline, size) {
  const range = document.createRange();
  range.selectNodeContents(element);
  return [...range.getClientRects()].some(rect =>
    rect.right > x - 4 && rect.left < x + size + 4 &&
    rect.bottom + scrollY > baseline - size * 1.16 && rect.top + scrollY < baseline);
}

export function placement(section, size) {
  const config = perches[section.id];
  const anchor = section.querySelector(config.selector);
  if (!anchor?.offsetWidth || !size) return null;
  const { x, y, edge = "top" } = innerWidth < 768 ? { ...config, ...config.mobile } : config;
  const bounds = box(anchor);
  let left = bounds.right + x - size;
  let feet = bounds[edge] + y;

  if (section.id === "hero") {
    // HeroSprite controls the awake path. Manual sleep rests by the window.
    const hero = box(section);
    return { left: Math.round(hero.right * .56 - size / 2), top: hero.bottom - size - 1 };
  }
  if (section.id === "experience") {
    // The active card occupies the grid content box, below its top padding.
    feet += parseFloat(getComputedStyle(anchor).paddingTop);
  }
  if (section.id === "skills") {
    const width = bounds.right - bounds.left;
    left = Math.round(bounds.left + width * config.across - size * 40 / 62 + x);
    // Prefer the open space between the heading and the keyboard hint.
    const copy = section.querySelectorAll("header h2, header p");
    const range = document.createRange();
    const lines = [...copy].flatMap(el => {
      range.selectNodeContents(el);
      return [...range.getClientRects()];
    });
    const hits = x => lines.some(r => r.bottom + scrollY > feet - size*.7 &&
      r.right > x && r.left < x + size*.8);
    while (left > bounds.left && hits(left)) left -= 8;
    if (left < bounds.left || hits(left)) {
      left = bounds.right - size - 6;
      return { left, top: feet - size, scale: .59 };
    }
  }
  if (section.id === "projects") {
    const card = projectAnchor(section.querySelector(".project-track"), size);
    return { left: card.x - size/2, top: card.y - size, scale: card.restSize/size };
  }
  if (section.id === "art") {
    // Use the free corner above the prints. When the heading wraps,
    // use the open space beside the final row instead.
    const copy = section.querySelectorAll("header h2, header p");
    if ([...copy].some(el => textHits(el, left, feet, size))) {
      const last = box(anchor.lastElementChild);
      if (left < last.right + 12) return null;
      feet = last.bottom + y;
    }
  }
  if (section.id === "achievements" && textHits(anchor, left, feet, size)) {
    feet = bounds.top;
  }
  if (section.id === "contact") {
    const download = section.querySelector("a[download]");
    if (download && box(download).right > left && feet - size * .76 < box(download).bottom) {
      // A wrapped résumé link can fill the row above the footer.
      const back = box(anchor.querySelector("a"));
      left = back.left - size - 12;
      feet = back.bottom;
      if (innerWidth < 768) return { left, top: feet - size, scale: .75 };
    }
  }
  return { left, top: feet - size };
}
