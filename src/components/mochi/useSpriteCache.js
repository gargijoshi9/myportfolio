import { useEffect } from "react";
import { poses, sheets } from "./mochiConfig";

// Decode the next pose before the scroll reaches it. A normal image request
// lets the browser reuse the same URL when the CSS frame becomes visible.
const nearby = {
  hero: [sheets.movement.url, sheets.base.url, poses.peek.url],
  projects: [sheets.personality.url, poses.half.url, sheets.movement.url],
  experience: [poses.half.url, sheets.movement.url],
  achievements: [sheets.personality.url, sheets.movement.url],
  art: [sheets.personality.url, sheets.movement.url],
};

function warm(src) {
  const image = new Image();
  image.fetchPriority = "low";
  image.src = src;
  image.decode().catch(() => {
    // Leave the visible CSS layer free to retry a cancelled request.
  });
}

export function useSpriteCache(projectPage) {
  useEffect(() => {
    if (projectPage) {
      [sheets.movement.url, sheets.base.url, poses.peek.url, poses.half.url].forEach(warm);
      return;
    }
    const requested = new Set();
    const observer = new IntersectionObserver(entries => {
      for (const { target, isIntersecting } of entries) {
        if (!isIntersecting) continue;
        for (const src of nearby[target.id]) {
          if (!requested.has(src)) warm(src);
          requested.add(src);
        }
        observer.unobserve(target);
      }
    }, { rootMargin: "180px 0px" });
    for (const id of Object.keys(nearby)) {
      const section = document.getElementById(id);
      if (section) observer.observe(section);
    }
    return () => observer.disconnect();
  }, [projectPage]);
}
