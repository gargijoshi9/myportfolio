import { useLayoutEffect, useRef } from "react";
import { preload } from "react-dom";
import { animate, motionValue } from "framer-motion";
import corner from "../../assets/mochi/mochi-peek-corner.png";
import { sheets } from "./mochiConfig";
import { clips, geometry, heroMotion as config } from "./heroMotion";

import { projectAnchor, projectGreeting, projectMotion, sampleJourney } from "./projectMotion";

let introPlayed = false;

function draw(sprite, frame, size) {
  const { sheet, unit, frames } = clips[frame.clip];
  const [x, y, right, bottom] = frames[frame.frame];
  const factor = (frame.scale ?? size) / unit;
  const width = Math.round((right - x + 1) * factor);
  const height = Math.round((bottom - y + 1) * factor);
  const source = sheet === "corner" ? 366 : sheet === "base" ? 384 : 1254;
  Object.assign(sprite.style, {
    width: width + "px", height: height + "px",
    left: Math.round((size-width)/2) + "px",
    backgroundImage: `url("${sheet === "corner" ? corner : sheets[sheet].url}")`,
    backgroundSize: Math.round(source * factor) + "px auto",
    backgroundPosition: `${-Math.round(x*factor)}px ${-Math.round(y*factor)}px`,
    transform: `rotate(${frame.angle ?? 0}deg) scaleX(${frame.direction ?? 1})`,
  });
  sprite.dataset.frame = frame.clip + ":" + frame.frame;
}

// Keep the body behind the opaque cut at the window edge. Only the two
// foreground crops cross the rim, independent of the idle head movement.
function drawGrip(image, paws, pose, g, x, y) {
  const active = pose.clip === "corner";
  image.style.clipPath = active
    ? "polygon(0 0,100% 0,100% 46%,80% 46%,74% 55%,74% 78%,51% 78%,50% 75%,26% 75%,0 76%)" : "";
  paws.hidden = !active || !pose.grip;
  if (paws.hidden) return;
  const { release, scale } = pose;
  paws.style.opacity = pose.grip * (1 - pose.blend);
  for (const [i, paw] of [...paws.children].entries()) {
    const offset = i
      ? Math.max(g.radius * .72, g.headSize * (.20 + .42*g.tight))
      : Math.max(g.radius * (.8 - .46*g.tight), g.headSize * (.29 - .19*g.tight));
    // Release from the resting grip in head-local coordinates so the
    // paws travel with the face as it clears the frame.
    const gripX = g.rim - (release ? Math.round(g.headX - g.size/2) : x) + (i ? 0 : offset);
    const gripY = g.top - (release ? Math.round(g.headY - g.size) : y) + (i ? offset : 0);
    const tuckedX = g.size/2 + scale*(i ? -.12 : .37);
    const tuckedY = g.size - scale*(i ? .13 : .43);
    draw(paw, { clip: "grip", frame: i, scale }, g.size);
    paw.style.left = Math.round(gripX + (tuckedX-gripX)*release - scale*.125) + "px";
    paw.style.top = Math.round(gripY + (tuckedY-gripY)*release - scale*.115) + "px";
    paw.style.clipPath = i ? "polygon(0 0,68% 0,100% 30%,100% 100%,0 100%)"
      : "polygon(32% 0,100% 0,100% 100%,0 100%,0 35%)";
  }
}

export default function HeroSprite({ root, paused, reduced, petting, section }) {
  const note = useRef(null);
  const place = useRef(section);
  const sprite = useRef(null);
  const flight = useRef(null);
  preload(corner, { as: "image" });
  const grip = useRef(null);
  const reaction = useRef(false);
  const redraw = useRef(null);
  for (const sheet of Object.values(sheets)) preload(sheet.url, { as: "image" });

  useLayoutEffect(() => {
    place.current = section;
    reaction.current = petting;
    redraw.current?.();
  }, [petting, section]);

  useLayoutEffect(() => {
    if (paused) return;
    const node = root.current;
    const image = sprite.current;
    const mask = image.parentElement;
    const button = mask.parentElement;
    const paws = grip.current;
    const hero = document.getElementById("hero");
    if (!hero) return;
    const profile = hero.querySelector(".hero-profile");
    const name = hero.querySelector("[data-name-complete]");
    const nav = document.querySelector('nav[aria-label="Main"]');
    const track = document.querySelector(".project-track");
    const greeting = projectGreeting(note.current);
    const hop = motionValue(1);
    let hopAnimation, glanceTimer;
    let facing = 1;
    let glance = 0;
    let landed = false;
    const reveal = motionValue(introPlayed || reduced || scrollY > 0 ? 1 : 0);
    const progress = motionValue(0);
    let g, idleTimer, restoreTimer, introTimer, stopTimer, tween;
    let lastFrame;
    let direction = 1;
    let last = scrollY;
    let walking = false;
    let look = 0;

    function render() {
      if (!g) return;
      const p = reduced ? (place.current === "projects" ? projectMotion.arrive : 0) : progress.get();
      const resting = p >= projectMotion.arrive;
      if (landed && !resting) {
        hopAnimation?.stop();
        landed = false;
        hop.set(1);
        clearTimeout(glanceTimer);
        glance = 0;
      }
      landed = resting;
      const inView = g.card.y - scrollY <= innerHeight && g.card.y - scrollY - g.size >= g.nav;
      greeting.update(landed && inView);
      const pose = sampleJourney(g, p, direction, walking, reveal.get(), landed ? glance : look,
        reaction.current, hop.get(), facing);
      const x = Math.round(pose.x - g.size / 2);
      const y = Math.round(pose.y - g.size);
      node.style.transform = `translate3d(${x}px,${y}px,0)`;
      if (pose.mask === "corner") {
        // Subtract the actual rounded window from the head layer only.
        const left = g.rim - x + (g.mobile ? pose.release * g.headSize : 0);
        const top = g.top - y;
        const r = g.radius;
        const end = g.size + 40;
        mask.style.clipPath = `path("M-40 -40 H${end} V${top} H${left+r} A${r} ${r} 0 0 0 ${left} ${top+r} V${end} H-40 Z")`;
      } else {
        mask.style.clipPath = pose.mask === "left"
          ? `inset(-30px ${x + g.size - g.rim}px -30px -30px)` : "";
      }
      if (pose.release !== undefined || !paws.hidden || image.style.clipPath) {
        drawGrip(image, paws, pose, g, x, y);
      }
      image.style.opacity = 1 - (pose.blend ?? 0);
      image.classList.toggle("mochi-blink", !!pose.blink);
      image.classList.toggle("mochi-curious", !reduced && !!pose.curious);
      flight.current.hidden = !pose.blend;
      if (pose.blend) {
        draw(flight.current, { clip: "leap", frame: direction < 0 ? 3 : 0,
          direction: g.mobile ? -direction : direction, scale: pose.scale }, g.size);
        flight.current.style.opacity = pose.blend;
      }
      button.style.visibility = pose.hidden || reveal.get() === 0 ? "hidden" : "";
      const key = [pose.clip, pose.frame, pose.scale, pose.direction, pose.angle, g.size].join("/");
      if (key !== lastFrame) {
        draw(image, pose, g.size);
        lastFrame = key;
      }
    }
    redraw.current = render;
    reveal.on("change", render);
    progress.on("change", render);
    hop.on("change", render);

    function inspect(frame) {
      clearTimeout(glanceTimer);
      glance = frame;
      render();
      glanceTimer = setTimeout(() => { glance = 0; render(); }, projectMotion.glance);
    }

    const cards = [...track.children];
    const selected = () => cards.findIndex(el => el.getAttribute("aria-hidden") === "false");
    let active = selected();
    const selection = new MutationObserver(() => {
      const next = selected();
      if (next < 0 || next === active) return;
      const delta = (next - active + cards.length) % cards.length;
      active = next;
      if (!landed || reduced) return;
      facing = delta <= cards.length/2 ? 1 : -1;
      hopAnimation?.stop();
      // Keep the current elevation if another selection arrives mid-hop.
      if (hop.get() === 1) hop.set(0);
      else if (hop.get() > .5) hop.set(1 - hop.get());
      hopAnimation = animate(hop, 1, {
        duration: projectMotion.hopMs/1000, ease: "linear", onComplete: () => inspect(1),
      });
    });
    for (const card of cards) selection.observe(card, { attributes: true, attributeFilter: ["aria-hidden"] });


    function measure() {
      if (!node.offsetWidth) return;
      g = geometry(hero, profile, node.offsetWidth, nav);
      g.card = projectAnchor(track, g.size);
      g.nav = nav.offsetHeight;
      progress.set(reduced ? 0 : Math.max(0, (scrollY - g.start) / g.length));
      render();
    }
    function watch() {
      idleTimer = setTimeout(() => {
        if (landed && !reaction.current && hop.get() === 1) {
          inspect(1 + Math.floor(Math.random()*3));
        } else if (scrollY < 2 && !reaction.current && reveal.get() === 1) {
          const action = Math.random();
          look = action < .55 ? -1 : action < .8 ? 2 : 0;
          if (!look) tween = animate(reveal, [1, 1.045, 1], { duration: .95 });
          render();
          restoreTimer = setTimeout(() => { look = 0; render(); }, look < 0 ? 150 : 850);
        }
        watch();
      }, landed ? projectMotion.idleMin + Math.random() * (projectMotion.idleMax - projectMotion.idleMin)
        : 4000 + Math.random() * 4000);
    }
    function start() {
      if (introPlayed || name.dataset.nameComplete !== "true") return;
      introPlayed = true;
      introTimer = setTimeout(() => {
        look = 1;
        tween = animate(reveal, 1, { duration: config.reveal / 1000, ease: "easeOut" });
        restoreTimer = setTimeout(() => { look = 0; render(); }, config.reveal + 550);
      }, config.wait);
    }
    function scroll() {
      if (!g) return;
      if (reduced) { render(); return; }
      introPlayed = true;
      clearTimeout(introTimer);
      tween?.stop();
      tween = null;
      look = 0;
      reveal.set(1);
      const delta = scrollY - last;
      if (Math.abs(delta) >= 3) {
        direction = Math.sign(delta);
        last = scrollY;
      }
      walking = true;
      progress.set(Math.max(0, (scrollY - g.start) / g.length));
      clearTimeout(stopTimer);
      stopTimer = setTimeout(() => { walking = false; render(); }, 130);
    }
    const typing = new MutationObserver(start);
    const resize = new ResizeObserver(measure);
    for (const el of [hero, profile, nav, node, track, track.parentElement, document.getElementById("projects-heading")]) resize.observe(el);
    measure();
    if (reveal.get()) introPlayed = true;
    if (!reduced) {
      typing.observe(name, { attributes: true, attributeFilter: ["data-name-complete"] });
      start();
      watch();
    }
    window.addEventListener("resize", measure);
    window.addEventListener("scroll", scroll, { passive: true });
    return () => {
      redraw.current = null;
      typing.disconnect();
      selection.disconnect();
      greeting.hide();
      hopAnimation?.stop();
      hop.destroy();
      clearTimeout(glanceTimer);
      resize.disconnect();
      window.removeEventListener("resize", measure);
      window.removeEventListener("scroll", scroll);
      for (const timer of [idleTimer, restoreTimer, introTimer, stopTimer]) clearTimeout(timer);
      tween?.stop();
      progress.destroy();
      reveal.destroy();
      node.style.transform = "";
      mask.style.clipPath = "";
      button.style.visibility = "";
    };
  }, [root, paused, reduced]);

  return (
    <>
      <span className="mochi-window-mask" aria-hidden="true">
        <span ref={sprite} className="hero-mochi-sprite" />
      </span>
      <span ref={flight} className="hero-mochi-sprite" aria-hidden="true" hidden />
      <span ref={grip} className="mochi-grip" aria-hidden="true" hidden>
        <span /><span />
      </span>
      <span ref={note} className="mochi-project-note" aria-hidden="true" hidden>look what she built! ♡</span>
    </>
  );
}
