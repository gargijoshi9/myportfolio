const clamp = t => Math.min(1, Math.max(0, t));
const smooth = t => t*t*(3-2*t);
const mix = (a, b, t) => a + (b-a)*t;

// Scroll supplies the target. Once released, finish a paused jump without
// accumulating timed animations. A completed landing stays latched until
// the original shelf is back in view.
export function projectJourney(reduced) {
  let progress, target, lastTime, lastScroll, changed;
  let returning = false;
  let landedAt = 0;
  return function advance(now, scroll, start, end, returnAt) {
    const delta = scroll - lastScroll;
    const elapsed = Math.min(48, now-(lastTime ?? now));
    lastScroll = scroll;
    lastTime = now;
    if (progress === undefined) {
      progress = target = Number(scroll > start && scroll > 0);
    } else if (scroll <= 0) {
      target = 0;
      returning = progress > 0;
      landedAt = 0;
    } else if (delta) {
      changed = now;
      if (progress === 1 && delta < 0 && scroll < Math.min(returnAt, landedAt - 12)) returning = true;
      if (returning && scroll > returnAt + 12) returning = false;
      if (returning) {
        target = clamp((scroll-start)/(returnAt-start));
      } else if (progress < 1 && (progress || scroll > landedAt+10)) {
        target = clamp((scroll-start)/(end-start));
      }
    }
    // Layout changes can put a previously visible shelf under the nav.
    if (!delta && progress === 0 && scroll > returnAt) target = 1;
    if (reduced) {
      progress = target = Number(scroll > (progress ? start : returnAt) && scroll > 0);
    } else if (Math.abs(delta) >= 60) {
      // A fling or history restore must not replay the intervening frames.
      progress = target;
    } else {
      const settled = now-changed > 105;
      if (settled && target > 0 && target < 1) target = returning || scroll <= start ? 0 : 1;
      const step = elapsed / (settled ? 290 : 170);
      progress = Math.abs(target-progress) <= step ? target : progress + Math.sign(target-progress)*step;
    }
    if (progress === 0 && target === 0) {
      if (returning) landedAt = scroll;
      returning = false;
      landedAt = Math.min(scroll, landedAt);
    } else if (progress === 1 && target === 1) {
      landedAt = Math.max(scroll, landedAt);
    }
    const state = progress === 0 ? "PERCHED" : progress === 1 ? "RESTING" : "TRAVELLING";
    return { state, progress, returning, moving: progress !== target || state === "TRAVELLING" };
  };
}

// Move into the gutter first, then descend. Clamp the takeoff height so
// scrolling faster than the jump cannot drag the sprite behind navigation.
export function jumpPoint(from, to, progress, ceiling) {
  const out = smooth(clamp(progress/.34));
  const fall = smooth(clamp((progress-.18)/.82));
  const arc = Math.sin(Math.PI*clamp(progress/.36));
  return {
    x: mix(from.x, to.x, out),
    y: mix(Math.max(from.y, ceiling), to.y, fall) - arc*14,
  };
}
