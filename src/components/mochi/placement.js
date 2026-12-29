// Use text line boxes instead of full-width headings to find real whitespace.
function occupied() {
  const boxes = [];
  const range = document.createRange();
  const blockers = "a,button,input,textarea,iframe,img,article:not(.project-page),.project-page header,.aspect-video,.tag,.skills-board,.hero-profile,.art-print,.section-label,h1,h2,h3,h4,p,dt,dd,label,.skill-legend,#hero .font-mono,#contact form,#contact form + div";
  for (const el of document.querySelectorAll(blockers)) {
    if (el.closest(".mochi,nav[aria-label='Main'],[hidden],dialog")) continue;
    const rect = el.getBoundingClientRect();
    if (!rect.width || rect.bottom < 0 || rect.top > innerHeight) continue;
    if (el.matches("h1,h2,h3,h4,p")) {
      range.selectNodeContents(el);
      boxes.push(...range.getClientRects());
    } else boxes.push(rect);
  }
  return boxes;
}

export function activeAnchor(visible) {
  let best = null;
  let score = 0;
  for (const el of visible) {
    const { top, bottom } = el.getBoundingClientRect();
    if (el.tagName === "FOOTER" && bottom <= innerHeight + 2 && bottom > 0) return el;
    const height = Math.min(innerHeight, bottom) - Math.max(0, top);
    if (height > score) {
      score = height;
      best = el;
    }
  }
  return best;
}

export function placement(anchor, size) {
  if (!size) return null;
  const section = anchor?.dataset.mochiAnchor ?? "page";
  const width = document.documentElement.clientWidth;
  // The button tracks the seated width. Allow for ears (y=24) and the
  // airborne tail (x=5), including when the sprite faces the other way.
  const above = Math.ceil(size * 10 / 62);
  const side = Math.ceil(size * 12 / 62);
  const top = document.querySelector("nav").getBoundingClientRect().bottom + above + 4;
  const bottom = innerHeight - size - 8;
  const left = 8 + side;
  const right = width - size - left;
  const obstacles = occupied();
  const safe = (x, y) => x >= left && x <= right && y >= top && y <= bottom &&
    !obstacles.some(b => x + size + side + 3 > b.left && x - side - 3 < b.right &&
      y + size > b.top && y - above < b.bottom);

  const rect = selector => anchor.querySelector(selector).getBoundingClientRect();
  const candidates = [];
  switch (section) {
    case "hero": {
      const profile = rect(".hero-profile");
      candidates.push([profile.left - size - side - 6, profile.bottom - size],
        [profile.right - size, profile.top - size],
        [profile.right - size, profile.bottom + above], [left, bottom]);
      break;
    }
    case "projects": {
      const track = rect(".project-track");
      candidates.push([right - size * 1.4, track.top - size], [right, track.top - size], [left, track.bottom - size], [left, bottom]);
      break;
    }
    case "experience": {
      const list = rect("[aria-label='Organizations']");
      candidates.push([list.right - size, list.bottom + above + 4], [left, bottom]);
      break;
    }
    case "skills": {
      const board = rect(".skills-board");
      const keyboardY = Math.floor(board.top) - size;
      // On larger screens the ears can reach the instruction above the board.
      for (let x = board.right - 65 - size; x >= board.left; x -= size / 4) {
        candidates.push([x, keyboardY]);
      }
      candidates.push([right, bottom]);
      break;
    }
    case "achievements": {
      const title = rect("h2");
      candidates.push([title.right - size, title.bottom - size], [right, bottom]);
      break;
    }
    case "art": {
      const album = rect(".scrapbook");
      candidates.push([album.left, Math.min(bottom, album.bottom - size)], [left, bottom]);
      break;
    }
    case "contact":
      candidates.push([right, bottom], [left, bottom]);
      break;
    case "footer": {
      const text = rect("p");
      candidates.push([text.left - size - side - 10, bottom], [left, bottom], [text.right + side + 10, bottom]);
      break;
    }
  }
  // Scan both gutters before trying gaps between blocks. If none fit, step away.
  for (let y = bottom; y >= top; y -= size / 2) candidates.push([left, y], [right, y]);
  for (let y = bottom; y >= top; y -= size / 2) {
    for (let x = left + size; x < right; x += size) candidates.push([x, y]);
  }
  const target = candidates.find(([x, y]) => safe(x, y));
  if (!target) return null;
  const [x, y] = target;
  let lift = Math.round(size * 0.55);
  while (lift > 0 && !safe(x, y - lift)) lift -= 1;
  return { x, y, safe, lift, section, size, width };
}
