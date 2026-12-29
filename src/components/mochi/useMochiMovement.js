import { useLayoutEffect, useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import { duration, jumpProgress, timing } from "./mochiConfig";
import { activeAnchor, placement } from "./placement";

const translate = (x, y) => `translate3d(${Math.round(x)}px,${Math.round(y)}px,0)`;

function route(from, to) {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const distance = Math.hypot(dx, dy);
  if (distance < 3 || distance > to.size * 4 || Math.abs(dy) > to.size * 1.25) return null;
  const pose = Math.abs(dy) > 5 ? "jump" : distance > to.size * 1.5 ? "run" : "walk";
  const ms = pose === "jump" ? duration(pose) : duration(pose) * Math.max(.5, distance / (to.size * 1.4));
  const frames = [];
  for (let i = 0; i <= 32; i++) {
    const t = i / 32;
    const u = pose === "jump" ? jumpProgress(t) : t;
    const x = from.x + dx * u;
    const y = from.y + dy * u - (pose === "jump" ? to.size * 2 * u * (1 - u) : 0);
    if (!to.safe(x, y)) return null;
    frames.push({ transform: translate(x, y) });
  }
  return { pose, frames, ms, facing: dx < 0 ? -1 : 1 };
}

// For distant anchors use only the last clear stretch, fading in from the
// nearer edge. Avoid crossing the reading column or walking through a card.
function approach(target) {
  const { x, y, width, size } = target;
  const direction = x + size / 2 < width / 2 ? -1 : 1;
  for (const strides of [2, 1.4, 0.8]) {
    const path = route({ x: x + direction * strides * size, y }, target);
    if (path) {
      path.frames.forEach((frame, i) => { frame.opacity = Math.min(1, i / 9); });
      return path;
    }
  }
  return null;
}

export function useMochiMovement(root, { paused, reduced, asleep, onScroll }) {
  const { pathname } = useLocation();
  const previousSection = useRef(null);
  const [travel, setTravel] = useState(null);
  const [section, setSection] = useState("");
  const [facing, setFacing] = useState(1);
  const settings = useRef(null);
  useLayoutEffect(() => { settings.current = { asleep, onScroll }; });

  useLayoutEffect(() => {
    const node = root.current;
    const visible = new Set();
    const anchors = document.querySelectorAll("[data-mochi-anchor]");
    let last;
    let timer;
    let hoverTimer;
    let animation;
    let scrollStart = window.scrollY;

    function pauseBriefly(event) {
      if (event.pointerType !== "mouse" || animation?.playState !== "running") return;
      const current = animation;
      current.pause();
      clearTimeout(hoverTimer);
      hoverTimer = setTimeout(() => {
        if (current.playState === "paused") current.play();
      }, 240);
    }
    function cancel() {
      animation?.cancel();
      animation = null;
      setTravel(null);
    }
    function settle() {
      if (paused || !node.offsetWidth) return;
      const anchor = activeAnchor(visible.size ? visible : anchors);
      const target = placement(anchor, node.offsetWidth);
      if (!target) {
        cancel();
        node.style.visibility = "hidden";
        last = null;
        return;
      }
      const { x, y, size, section: next, width, lift } = target;
      node.style.setProperty("--lift", String(lift));
      const menuLeft = next === "hero" ? x + size - 140 : x + size / 2 - 70;
      node.style.setProperty("--align", `${Math.min(width - 144, Math.max(4, menuLeft)) - x}px`);
      node.dataset.below = String(y < 220);
      node.dataset.side = x + size + 25 > width ? "left" : "right";
      node.dataset.place = next;
      setSection(next);
      if (last && last.x === x && last.y === y && scrollStart === window.scrollY && node.style.visibility === "visible") {
        node.style.opacity = "1";
        return;
      }

      const box = node.getBoundingClientRect();
      const from = { x: box.left, y: box.top };
      const wasVisible = node.style.visibility === "visible";
      cancel();
      const changed = previousSection.current && previousSection.current !== next;
      previousSection.current = next;
      const canMove = width >= 768 && !reduced && !settings.current.asleep && next !== "footer";
      let trip = canMove && last && wasVisible && route(from, target);
      if (!trip && canMove && changed) trip = approach(target);
      node.style.transform = translate(x, y);
      node.style.visibility = "visible";
      if (trip) {
        setFacing(trip.facing);
        setTravel(trip.pose);
        animation = node.animate(trip.frames, { duration: trip.ms });
        animation.onfinish = () => setTravel(null);
      } else if (!reduced && (!wasVisible || changed || Math.hypot(from.x - x, from.y - y) > size)) {
        animation = node.animate([{ opacity: 0 }, { opacity: 1 }], { duration: timing.fade });
      }
      node.style.opacity = "1";
      last = { x, y };
      scrollStart = window.scrollY;
    }

    function layoutChange(event) {
      if (event.propertyName === "transform" && event.target.matches(".art-print")) schedule();
    }
    function schedule() {
      clearTimeout(timer);
      timer = setTimeout(settle, timing.settle);
    }
    function scroll() {
      if (animation) cancel();
      settings.current.onScroll();
      // Follow the document until the gesture settles. No geometry reads per tick.
      if (last) {
        const delta = window.scrollY - scrollStart;
        node.style.transform = translate(last.x, last.y - delta);
        const distance = Math.abs(delta);
        if (!reduced) node.style.opacity = String(Math.max(0, Math.min(1, (150 - distance) / 70)));
        if (distance > 150) node.style.visibility = "hidden";
      }
      schedule();
    }
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (entry.isIntersecting) visible.add(entry.target);
        else visible.delete(entry.target);
      }
      schedule();
    });
    anchors.forEach(el => observer.observe(el));
    const resize = new ResizeObserver(schedule);
    resize.observe(document.body);
    resize.observe(node);
    window.addEventListener("scroll", scroll, { passive: true });
    window.addEventListener("resize", schedule);
    document.addEventListener("click", schedule);
    document.addEventListener("transitionend", layoutChange);
    node.addEventListener("pointerenter", pauseBriefly);
    return () => {
      observer.disconnect();
      resize.disconnect();
      window.removeEventListener("scroll", scroll);
      window.removeEventListener("resize", schedule);
      document.removeEventListener("click", schedule);
      document.removeEventListener("transitionend", layoutChange);
      node.removeEventListener("pointerenter", pauseBriefly);
      clearTimeout(hoverTimer);
      clearTimeout(timer);
      animation?.cancel();
      node.style.visibility = "hidden";
      setTravel(null);
    };
  }, [pathname, paused, reduced, root]);

  return { travel, section, facing };
}
