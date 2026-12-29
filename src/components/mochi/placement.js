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
    // The empty inline block marks the actual baseline, only after typing.
    const mark = anchor.querySelector("[data-name-baseline]");
    if (!mark) return null;
    const suffix = document.createRange();
    const text = anchor.firstChild;
    suffix.setStart(text, text.length - 3);
    suffix.setEnd(text, text.length);
    const letters = suffix.getBoundingClientRect();
    const font = getComputedStyle(anchor);
    const context = document.createElement("canvas").getContext("2d");
    context.font = `${font.fontWeight} ${font.fontSize} ${font.fontFamily}`;
    const ascent = context.measureText(suffix.toString()).actualBoundingBoxAscent;
    // Paws center around x=60 in the 96px cell, including the tail at left.
    left = Math.min(letters.right - size, letters.left + letters.width / 2 - size * 43 / 62) + x;
    feet = mark.getBoundingClientRect().top + scrollY - ascent + y;
    const command = section.querySelectorAll(".hero-copy .font-mono span");
    if ([...command].some(el => textHits(el, left, feet, size))) {
      left = letters.right - size;
    }
    return { left: Math.round(left), top: Math.round(feet - size) };
  }
  if (section.id === "skills") {
    const width = bounds.right - bounds.left;
    left = Math.round(bounds.left + width * config.across - size * 40 / 62 + x);
    // Align source row 72 with the board lip. Keep the original pixel scale.
    const hint = section.querySelector("header p");
    if (textHits(hint, left, feet, size * .68)) {
      left = Math.min(left, hint.getBoundingClientRect().left - size - 4);
    }
  }
  if (section.id === "projects" && textHits(section.querySelector("h2"), left, feet, size)) {
    // The heading often leaves only 25px above the card. Use its preview
    // edge instead of obscuring the heading, title or metadata.
    const preview = anchor.querySelector(config.fallback.selector);
    if (!preview) return null;
    const image = box(preview);
    left = image.right - size + config.fallback.x;
    feet = image.bottom + config.fallback.y;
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
  if (section.id === "contact" && innerWidth < 1024) {
    const download = section.querySelector("a[download]");
    const copy = box(anchor.querySelector("p"));
    feet = Math.min(feet, copy.top - 5);
    if (download) {
      const link = box(download);
      if (link.right > left && feet - size * .76 < link.bottom) {
        if (innerWidth >= 768) feet = Math.min(copy.top - 5, feet + 30);
        else left = Math.max(bounds.left, link.left - size - 12);
      }
    }
  }
  return { left, top: feet - size };
}
