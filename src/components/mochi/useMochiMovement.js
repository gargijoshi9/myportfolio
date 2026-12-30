import { useLayoutEffect, useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import { perches, timing } from "./mochiConfig";
import { placement } from "./placement";

const followsScroll = id => ["hero", "projects", "experience", "skills"].includes(id);

export function useMochiMovement(root, { paused, reduced, manualSleep }) {
  const location = useLocation();
  const projectPage = location.pathname === "/archive" || location.pathname.startsWith("/projects/");
  const locked = useRef(null);
  const [section, setSection] = useState("");
  const [travel, setTravel] = useState(null);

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
    let destination;
    let bounds;
    let timer;
    let animation;
    let pending = false;
    let lastScroll = scrollY;
    let lastTime = performance.now();
    const nav = document.querySelector('nav[aria-label="Main"]');

    function position() {
      const point = followsScroll(current?.id) && !manualSleep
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

    function cancel() {
      pending = false;
      clearTimeout(timer);
      animation?.cancel();
      animation = null;
      setTravel(null);
    }

    function move(target) {
      pending = false;
      const up = sections.indexOf(target) < sections.indexOf(current);
      const direction = up ? -1 : 1;
      const enter = () => {
        attach(target);
        setTravel("enter");
        const ms = timing.enter + timing.land;
        animation = node.animate([
          { opacity: 0, translate: `0 ${-direction * 10}px` },
          { opacity: 1, translate: "0 -5px", offset: .38 },
          { opacity: 1, translate: "0 1px", offset: timing.enter / ms },
          { opacity: 1, translate: "0 0" },
        ], { duration: ms, easing: "ease-out" });
        timer = setTimeout(() => setTravel(null), ms);
      };
      const rect = node.getBoundingClientRect();
      if (rect.bottom < nav.offsetHeight || rect.top > innerHeight ||
          Math.abs(sections.indexOf(current) - sections.indexOf(target)) > 1) {
        enter();
        return;
      }
      setTravel("exit");
      animation = node.animate([
        { opacity: 1, translate: "0 0" },
        { opacity: 1, translate: "0 2px", offset: .45 },
        { opacity: 0, translate: `0 ${direction * 10}px` },
      ], { duration: timing.exit, fill: "forwards" });
      timer = setTimeout(() => {
        animation.cancel();
        enter();
      }, timing.exit);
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
      if (target === destination) return;
      destination = target;
      cancel();
      if (target === current) return;
      if (target.id === "hero" || (followsScroll(current?.id) && followsScroll(target.id)) ||
          !current || manualSleep || reduced) attach(target);
      else {
        pending = true;
        timer = setTimeout(() => move(target), timing.settle);
      }
    }

    function scroll() {
      if (!bounds) return;
      const now = performance.now();
      const fast = Math.abs(scrollY - lastScroll) / Math.max(8, now - lastTime) > 1.6;
      lastTime = now;
      lastScroll = scrollY;
      select();
      if (fast && pending) {
        clearTimeout(timer);
        timer = setTimeout(() => move(destination), timing.settle);
      }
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
      cancel();
      cancelAnimationFrame(firstFrame);
      resize.disconnect();
      window.removeEventListener("resize", measure);
      window.removeEventListener("scroll", scroll);
      document.fonts.removeEventListener("loadingdone", measure);
      node.style.visibility = "hidden";
    };
  }, [location, projectPage, paused, reduced, manualSleep, root]);

  return { projectPage, location, section, travel, facing: perches[section]?.facing ?? 1, defaultPose: perches[section]?.pose ?? "idle" };
}
