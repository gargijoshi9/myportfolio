import peek from "../../assets/mochi/mochi-peek-top.png";
import half from "../../assets/mochi/mochi-half-sit.png";
import sit from "../../assets/mochi/mochi-sit-tail.png";

// Source pixels, measured between outer cheeks and at the paw contact line.
// The tail belongs below the shelf and does not contribute to seated height.
export const poses = {
  peek: { url: peek, width: 302, height: 302, head: 292, feet: 256 },
  half: { url: half, width: 416, height: 329, head: 249, feet: 320 },
  sit: { url: sit, width: 293, height: 545, head: 244, feet: 386 },
};

// Use the same responsive CSS size as Hero. On phones the 28px gap
// and the profile's left inset limit the 366px corner sprite.
export function referenceHead(size, heroSize) {
  const mobile = Math.min(size, 25/.68, (Math.max(16, (innerWidth-360)/2)-2)/.39);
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
