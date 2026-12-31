import { poses } from "./mochiConfig";
export { poses };

// Use the same responsive CSS size as Hero, keeping Mochi clearly readable
// on narrow mobile screens instead of clamping down to the small bezel margin.
export function referenceHead(size, heroSize) {
  const mobile = Math.min(size, Math.max(54, size * .84));
  return (heroSize ?? (innerWidth < 768 ? mobile : size)) * 300/366;
}

export function dimensions(name, head, clearance = Infinity) {
  const sprite = poses[name];
  const scale = head / sprite.head;
  const width = sprite.width * scale;
  const rise = Math.min(clearance, sprite.feet * scale);
  return { name, width, height: sprite.height * scale, rise };
}

export function paintPose(el, pose) {
  const { name, width, height, rise } = pose;
  el.dataset.perch = name;
  el.style.width = width + "px";
  el.style.height = height + "px";
  el.style.setProperty("--art", `url("${poses[name].url}")`);
  // Keep both paws on the rim, even when the lower face is behind it.
  const offset = Math.min(0, rise - height * .848);
  el.style.setProperty("--grip-shift", Math.min(0, offset + 1.5) + "px");
  el.style.setProperty("--spread", Math.min(-offset*.7, width*.18) + "px");
}

// Text ranges exclude empty space at the ends of flex rows and wrapped lines.
export function inkRects(element) {
  const range = document.createRange();
  range.selectNodeContents(element);
  return [...range.getClientRects()].filter(r => r.width);
}
