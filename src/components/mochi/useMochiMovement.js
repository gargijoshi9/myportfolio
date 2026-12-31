import { useLayoutEffect, useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import { perches } from "./mochiConfig";
import { placement } from "./placement";

export function useMochiMovement(root, { paused, reduced, manualSleep }) {
  const location = useLocation();
  const projectPage = location.pathname === "/archive" || location.pathname.startsWith("/projects/");
  const locked = useRef(null);
  const [section, setSection] = useState("");

  useLayoutEffect(() => {
    if (projectPage) return;
    const node = root.current;
    const sections = [...document.querySelectorAll("section[data-mochi-anchor]")]
      .filter(el => perches[el.id]);
    if (!manualSleep) locked.current = null;
    else if (!locked.current && node.dataset.place) locked.current = node.dataset.place;
    if (!sections.length) {
      node.hidden = true;
      return;
    }
    node.hidden = false;
    if (paused) return;

    let current;
    let bounds;
    const nav = document.querySelector('nav[aria-label="Main"]');

    function position() {
      const point = !manualSleep
        ? { left: 0, top: 0 }
        : current && placement(current, node.offsetWidth);
      node.style.visibility = point ? "visible" : "hidden";
      if (point) {
        node.style.transformOrigin = "bottom center";
        node.style.scale = point.scale ? String(point.scale) : "";
        node.style.left = point.left + "px";
        node.style.top = point.top + "px";
      }
    }

    function attach(target) {
      current = target;
      if (manualSleep) locked.current = target.id;
      node.dataset.place = target.id;
      setSection(target.id);
      position();
    }

    // Cache document bounds on layout changes. Scroll only compares numbers.
    // The two edges of the activation band keep reversals from flickering.
    function select() {
      if (manualSleep && current) return;
      const { starts, center, band, end } = bounds;
      let index = starts.findLastIndex(top => top <= scrollY + center);
      if (scrollY >= end - 2) index = sections.length - 1;
      else if (current) {
        const i = sections.indexOf(current);
        const line = scrollY + center;
        if (line >= starts[i] - band && line < (starts[i + 1] ?? Infinity) + band) index = i;
      }
      // Keep the hero until the ground path reaches the navbar, even when
      // Projects already occupies the middle of the viewport.
      if (!reduced && index <= 1) {
        const threshold = bounds.handoff - (current?.id === "projects" ? 8 : 0);
        if (scrollY < threshold) index = 0;
        else index = Math.max(1, index);
      }
      const target = sections.find(el => el.id === locked.current) ?? sections[Math.max(0, index)];
      if (target !== current) attach(target);
    }

    function scroll() {
      if (bounds) select();
    }

    function measure() {
      const top = nav.offsetHeight;
      const height = innerHeight - top;
      bounds = {
        starts: sections.map(el => el.getBoundingClientRect().top + scrollY),
        handoff: sections[0].getBoundingClientRect().bottom + scrollY - top - node.offsetWidth * 1.17,
        center: top + height * .5,
        band: Math.min(48, height * .06),
        end: document.documentElement.scrollHeight - innerHeight,
      };
      select();
      position();
    }

    const resize = new ResizeObserver(measure);
    for (const el of [node, nav, document.body, ...sections]) resize.observe(el);
    for (const el of sections) {
      const anchor = el.querySelector(perches[el.id].selector);
      if (anchor) resize.observe(anchor);
    }
    // App restores hash/history scroll in its parent layout effect.
    const firstFrame = requestAnimationFrame(measure);
    window.addEventListener("resize", measure);
    document.fonts.addEventListener("loadingdone", measure);
    if (!manualSleep) window.addEventListener("scroll", scroll, { passive: true });
    return () => {
      cancelAnimationFrame(firstFrame);
      resize.disconnect();
      window.removeEventListener("resize", measure);
      window.removeEventListener("scroll", scroll);
      document.fonts.removeEventListener("loadingdone", measure);
      node.style.visibility = "hidden";
    };
  }, [location, projectPage, paused, reduced, manualSleep, root]);

  return { projectPage, location, section, facing: perches[section]?.facing ?? 1, defaultPose: perches[section]?.pose ?? "idle" };
}
