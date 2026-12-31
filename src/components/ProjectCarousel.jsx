import { useCallback, useEffect, useRef, useState } from "react";
import { animate, motion, useMotionValue, useReducedMotion, useTransform } from "framer-motion";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { featuredProjects } from "../data/projects";
import ProjectCard from "./ProjectCard";

const stride = 0.96;
const count = featuredProjects.length;
const wrap = n => ((n % count) + count) % count;
const number = n => String(n).padStart(2, "0");
// Keep the selection across route changes, reset on a fresh page load.
let lastSelection = 0;

function Slide({ project, index, position, active, select }) {
  // Wrap on the far side of the ring, where the card is fully invisible.
  const offset = useTransform(position, value => wrap(index - value + count / 2) - count / 2);
  const distance = useTransform(offset, Math.abs);
  const x = useTransform(offset, value => `${value * stride * 100}%`);
  const y = useTransform(distance, [0, 1], [0, 14]);
  const scale = useTransform(distance, [0, 1], [1, 0.83]);
  const opacity = useTransform(distance, [0, 1, 1.25, 1.95], [1, 0.65, 0.55, 0]);
  const zIndex = useTransform(distance, value => 4 - Math.round(value * 2));
  const shadow = useTransform(distance, [0, 1], [0.26, 0.025]);
  const boxShadow = useTransform(shadow, alpha =>
    `0 18px 34px -15px rgb(58 20 24 / ${alpha}), 0 4px 10px -4px rgb(58 20 24 / ${alpha * 0.55})`
  );
  const selected = index === active;
  const direction = wrap(index - active) === 1 ? 1 : wrap(active - index) === 1 ? -1 : 0;

  return (
    <motion.div role="group" aria-roledescription="slide" aria-label={`${index + 1} of ${count}`}
      aria-hidden={!selected} inert={!selected && !direction}
      className="relative col-start-1 row-start-1 min-w-0 rounded-[18px]"
      style={{ x, y, scale, opacity, zIndex, boxShadow }}>
      <div inert={!selected} className="h-full">
        <ProjectCard project={project} carousel />
      </div>
      {!selected && direction !== 0 && (
        <button type="button" tabIndex={-1} aria-label={`Show ${project.title}`}
          className="absolute inset-0 rounded-[18px] cursor-pointer active:cursor-grabbing"
          onClick={() => select(direction)} />
      )}
    </motion.div>
  );
}

export default function ProjectCarousel() {
  const [active, setActive] = useState(lastSelection);
  const destination = useRef(active);
  const position = useMotionValue(active);
  const reduced = useReducedMotion();
  const track = useRef(null);
  const drag = useRef(null);
  const suppressClick = useRef(false);
  const wheelPreview = useRef(null);

  const select = useCallback(step => {
    if (drag.current?.moving) return;
    wheelPreview.current = null;
    const target = destination.current + step;
    destination.current = target;
    lastSelection = wrap(target);
    setActive(lastSelection);
    if (step && track.current.contains(document.activeElement)) {
      track.current.focus({ preventScroll: true });
    }
    position.stop();
    if (reduced) position.set(target);
    else animate(position, target, { duration: 0.54, ease: [0.22, 0.75, 0.24, 1] });
  }, [position, reduced]);

  useEffect(() => {
    const node = track.current;
    let lastTime = -Infinity;
    let committed = 0;
    let committedAt = -Infinity;
    let previousSpeed = 0;
    let settleTimer;

    function wheel(event) {
      const { deltaX, deltaY, timeStamp, deltaMode } = event;
      if (event.ctrlKey || drag.current || Math.abs(deltaX) <= Math.abs(deltaY) * 1.25) return;
      event.preventDefault();

      const dx = deltaX * (deltaMode === 1 ? 16 : deltaMode === 2 ? node.clientWidth : 1);
      const speed = Math.abs(dx);
      const gap = timeStamp - lastTime;
      // A new push can start before the last swipe's momentum has fully stopped.
      const reversed = committed && Math.sign(dx) !== committed && speed >= 4;
      const newPush = timeStamp - committedAt > 180 && previousSpeed <= 5 && speed >= 12 && speed > previousSpeed * 3;
      lastTime = timeStamp;
      previousSpeed = speed;
      if (gap > 130 || reversed || newPush) committed = 0;
      if (committed) return;

      if (!wheelPreview.current) {
        wheelPreview.current = {
          pixels: 0,
          width: node.firstElementChild.offsetWidth * stride,
        };
      }
      const preview = wheelPreview.current;
      preview.pixels += dx;
      clearTimeout(settleTimer);

      // Follow the fingers briefly, then finish one slide and absorb inertia.
      if (Math.abs(preview.pixels) >= preview.width * 0.16) {
        committed = Math.sign(preview.pixels);
        committedAt = timeStamp;
        select(committed);
        return;
      }
      if (!reduced && (preview.origin !== undefined || Math.abs(preview.pixels) > 3)) {
        preview.origin ??= position.get();
        position.stop();
        position.set(preview.origin + preview.pixels / preview.width);
      }
      settleTimer = setTimeout(() => {
        if (wheelPreview.current !== preview) return;
        wheelPreview.current = null;
        if (preview.origin !== undefined) select(0);
      }, 95);
    }
    node.addEventListener("wheel", wheel, { passive: false });
    return () => {
      clearTimeout(settleTimer);
      wheelPreview.current = null;
      node.removeEventListener("wheel", wheel);
      position.stop();
    };
  }, [select, position, reduced]);

  function start(event) {
    if (!event.isPrimary || event.button !== 0) return;
    suppressClick.current = false;
    drag.current = {
      id: event.pointerId, x: event.clientX, y: event.clientY,
      lastX: event.clientX, time: event.timeStamp, velocity: 0,
      stride: track.current.firstElementChild.offsetWidth * stride,
    };
  }

  function move(event) {
    const gesture = drag.current;
    if (gesture?.id !== event.pointerId) return;
    const dx = event.clientX - gesture.x;
    if (!gesture.moving) {
      const dy = event.clientY - gesture.y;
      if (Math.max(Math.abs(dx), Math.abs(dy)) < 7) return;
      if (Math.abs(dy) > Math.abs(dx)) {
        drag.current = null;
        return;
      }
      wheelPreview.current = null;
      gesture.moving = true;
      suppressClick.current = true;
      track.current.setPointerCapture(event.pointerId);
      position.stop();
      gesture.origin = position.get();
    }
    const elapsed = event.timeStamp - gesture.time;
    if (elapsed > 0) gesture.velocity = (event.clientX - gesture.lastX) / elapsed;
    gesture.lastX = event.clientX;
    gesture.time = event.timeStamp;
    const progress = Math.max(-1, Math.min(1, -dx / gesture.stride));
    if (!reduced) position.set(gesture.origin + progress);
  }

  function finish(event) {
    const gesture = drag.current;
    if (gesture?.id !== event.pointerId) return;
    drag.current = null;
    if (!gesture.moving) return;
    const velocity = event.timeStamp - gesture.time < 90 ? gesture.velocity : 0;
    const projected = (gesture.x - gesture.lastX - velocity * 130) / gesture.stride;
    select(event.type === "pointerup" && Math.abs(projected) > 0.35 ? Math.sign(projected) : 0);
  }

  return (
    <div role="region" aria-roledescription="carousel" aria-labelledby="projects-heading"
      onKeyDown={event => {
        if (event.altKey || event.ctrlKey || event.metaKey) return;
        if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
          event.preventDefault();
          select(event.key === "ArrowLeft" ? -1 : 1);
        }
      }}>
      <div ref={track} tabIndex={0} role="group" aria-label="Featured projects"
        className="project-track grid justify-center [--peek-gap:4px] md:[--peek-gap:14px] lg:[--peek-gap:20px] pt-[calc(0.75rem+var(--peek-gap))] pb-9 max-md:pb-5 select-none cursor-grab active:cursor-grabbing"
        onPointerDown={start} onPointerMove={move} onPointerUp={finish}
        onPointerCancel={finish} onLostPointerCapture={event => {
          // Touch transfers implicit capture from the tapped child to the track.
          if (event.target === event.currentTarget) finish(event);
        }}
        onDragStart={event => event.preventDefault()}
        onClickCapture={event => {
          if (suppressClick.current && event.detail !== 0) {
            event.preventDefault();
            event.stopPropagation();
          }
        }}>
        {featuredProjects.map((project, index) => (
          <Slide key={project.id} {...{ project, index, position, active, select }} />
        ))}
      </div>
      <div className="mx-auto w-fit rounded-full bg-cream-bg flex items-center gap-5 text-accent">
        <button className="project-arrow" aria-label="Previous project" onClick={() => select(-1)}>
          <ArrowLeft size={19} />
        </button>
        <span aria-live="polite" aria-atomic="true" className="font-mono text-sm">
          <span className="sr-only">{featuredProjects[active].title}, </span>
          <strong>{number(active + 1)}</strong> <span className="text-text-secondary">/ {number(count)}</span>
        </span>
        <button className="project-arrow" aria-label="Next project" onClick={() => select(1)}>
          <ArrowRight size={19} />
        </button>
      </div>
    </div>
  );
}
