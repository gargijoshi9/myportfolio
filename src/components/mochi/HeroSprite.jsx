import { useLayoutEffect, useRef } from "react";
import { preload } from "react-dom";
import { animate, motionValue } from "framer-motion";
import corner from "../../assets/mochi/mochi-peek-corner.png";
import { clips, sheets } from "./mochiConfig";
import { geometry, heroMotion as config } from "./heroMotion";

import { closingSprite } from "./closingSprite";
import MochiSprite from "./MochiSprite";
import { measureJourney, sampleSections } from "./sectionJourney";
import { paintPose } from "./projectPoses";
import { projectAnchor, projectGreeting, projectMotion, sampleJourney } from "./projectMotion";

const keyboardMessages = [
  "my favourite is python.", "psst... press a key!", "i supervise the coding.",
  "professional bug hunter.", "i prefer the spacebar.", "meow.exe",
];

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
    const gripX = g.mobile
      ? g.rim - (release ? Math.round(g.headX - g.size/2) : x) - (i ? 0 : offset)
      : g.rim - (release ? Math.round(g.headX - g.size/2) : x) + (i ? 0 : offset);
    const gripY = g.top - (release ? Math.round(g.headY - g.size) : y) + (i ? offset : 0);
    const tuckedX = g.size/2 + scale*(g.mobile ? (i ? .12 : -.37) : (i ? -.12 : .37));
    const tuckedY = g.size - scale*(i ? .13 : .43);
    draw(paw, { clip: "grip", frame: i, scale, direction: g.mobile ? -1 : 1 }, g.size);
    paw.style.left = Math.round(gripX + (tuckedX-gripX)*release - scale*.125) + "px";
    paw.style.top = Math.round(gripY + (tuckedY-gripY)*release - scale*.115) + "px";
    paw.style.clipPath = i ? "polygon(0 0,68% 0,100% 30%,100% 100%,0 100%)"
      : "polygon(32% 0,100% 0,100% 100%,0 100%,0 35%)";
  }
}

export default function HeroSprite({ root, paused, reduced, petting, section }) {
  const closing = useRef(null);
  const message = useRef(null);
  const love = useRef(null);
  const perch = useRef(null);
  const glance = useRef(null);
  const note = useRef(null);
  const place = useRef(section);
  const seated = useRef(null);
  const relaxed = useRef(null);

  const speech = useRef(null);
  const sprite = useRef(null);
  const flight = useRef(null);
  const grip = useRef(null);
  if (section === "hero" && window.innerWidth >= 768) preload(corner, { as: "image" });
  const reaction = useRef(false);
  const redraw = useRef(null);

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
    const button = mask.closest("button");
    const paws = grip.current;
    const hero = document.getElementById("hero");
    if (!hero) return;
    const final = closingSprite(node, closing.current, message.current, love.current, reduced, render);
    const profile = hero.querySelector(".hero-profile");
    const name = hero.querySelector("[data-name-complete]");
    const nav = document.querySelector('nav[aria-label="Main"]');
    const track = document.querySelector(".project-track");
    const experience = document.getElementById("experience");
    const skills = document.getElementById("skills");
    const bubble = speech.current;
    const seat = seated.current;
    const half = relaxed.current;
    let bubbleTimer, painted;
    function closeBubble() {
      clearTimeout(bubbleTimer);
      bubble.hidden = true;
    }
    function supervise() {
      const stage = node.dataset.stage;
      if (!bubble.hidden || stage !== "keyboard") return;

      bubble.textContent = keyboardMessages[Math.floor(Math.random()*keyboardMessages.length)];
      const box = node.getBoundingClientRect();
      bubble.hidden = false;
      const inset = parseFloat(getComputedStyle(bubble).getPropertyValue("--safe-left")) || 0;
      const edge = half.getBoundingClientRect().left-box.left;
      const left = Math.max(inset+8-box.left, edge-bubble.offsetWidth-7);
      const top = box.height-bubble.offsetHeight-2;
      if (left+bubble.offsetWidth > edge || box.top+top < nav.offsetHeight || top+bubble.offsetHeight > box.height ||
          box.top+top+bubble.offsetHeight > innerHeight) return closeBubble();
      bubble.style.left = left+"px";
      bubble.style.top = top+"px";
      bubbleTimer = setTimeout(closeBubble, 2100);
    }
    button.addEventListener("click", supervise);
    const greeting = projectGreeting(note.current);
    const rest = perch.current;
    const expression = glance.current;
    let glanceTimer;
    let glanceFrame = 0;
    function glanceAt(frame) {
      if (reduced || !landed || reaction.current || glanceTimer) return;
      glanceFrame = frame;
      render();
      glanceTimer = setTimeout(() => {
        glanceFrame = 0;
        glanceTimer = null;
        render();
      }, frame === 2 ? 130 : 850);
    }
    let dx = 0, dy = 0;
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
      if (final.render(place.current)) {
        landed = false;
        greeting.hide();
        if (!bubble.hidden) closeBubble();
        seat.hidden = half.hidden = mask.hidden = paws.hidden = flight.current.hidden = rest.hidden = true;
        button.style.visibility = "";
        return;
      }
      const stage = sampleSections(g.route, scrollY, place.current, reduced);
      if (!bubble.hidden && stage?.name !== "keyboard") closeBubble();
      seat.style.scale = stage?.crouch ?? "";
      seat.hidden = stage?.name !== "experience";
      half.hidden = !stage?.pose;
      if (stage) {
        expression.hidden = true;
        node.dataset.stage = stage.name;
        landed = false;
        greeting.hide();
        button.style.visibility = "";
        mask.hidden = paws.hidden = true;
        const jump = stage.name === "jump";
        flight.current.hidden = !jump;
        const releasing = jump && stage.release < 1;
        const offset = releasing && stage.from === g.card ? 1-stage.release : 0;
        const x = Math.round(stage.x-g.size/2) + dx*offset;
        const y = Math.round(stage.y-g.size) + dy*offset;
        node.style.transform = `translate3d(${x}px,${y}px,0)`;
        rest.hidden = !offset;
        if (offset) {
          rest.style.opacity = offset;
          rest.style.left = (g.size-g.card.pose.width)/2+"px";
          rest.style.top = g.size-g.card.pose.rise+"px";
        }
        if (jump) {
          const frame = clips.leap.frames[stage.frame];
          draw(flight.current, { clip: "leap", frame: stage.frame, direction: stage.facing,
            scale: stage.flight*clips.leap.unit/(frame[2]-frame[0]+1) }, g.size);
          flight.current.style.opacity = stage.release*(1-stage.settle);
          seat.hidden = !releasing || !!offset;
          seat.style.opacity = 1-stage.release;
          if (stage.settle && stage.to === g.route.seat) {
            seat.hidden = false;
            seat.style.opacity = stage.settle;
          }
        }
        const landing = jump ? stage.to : stage;
        if (landing.pose && (!jump || stage.settle)) {
          half.hidden = false;
          half.style.opacity = jump ? stage.settle : 1;
          if (painted !== landing.pose) {
            paintPose(half, landing.pose);
            half.style.left = (g.size-landing.pose.width)/2+"px";
            half.style.top = g.size-landing.pose.rise+"px";
            painted = landing.pose;
          }
          half.style.scale = stage.squat ?? "";
        } else if (!jump) {
          seat.style.opacity = 1;
        }
        if (!bubble.hidden) {
          const rect = bubble.getBoundingClientRect();
          if (rect.top < g.nav || rect.bottom > innerHeight) closeBubble();
        }
        return;
      }
      delete node.dataset.stage;
      const p = reduced ? (place.current === "projects" ? projectMotion.arrive : 0) : progress.get();
      const resting = p >= projectMotion.arrive;
      const settle = reduced ? Number(resting) : Math.min(1, Math.max(0, (p-projectMotion.arrive+.022)/.022));
      landed = resting;
      const inView = g.card.y - scrollY <= innerHeight && g.card.y - scrollY - g.size >= g.nav;
      greeting.update(landed && inView);
      const pose = sampleJourney(g, p, direction, walking, reveal.get(), look, p === 0 && reaction.current);
      const x = Math.round(pose.x - g.size / 2);
      const y = Math.round(pose.y - g.size);
      node.style.transform = `translate3d(${x + (resting ? dx : 0)}px,${y + (resting ? dy : 0)}px,0)`;
      rest.hidden = settle === 0;
      rest.style.opacity = settle;
      mask.style.opacity = 1 - settle;
      if (!resting && settle > 0) {
        rest.style.left = g.card.x - x - g.card.pose.width/2 + "px";
        rest.style.top = g.card.y - y - g.card.pose.rise + "px";
      }
      mask.hidden = resting;
      const frame = !reduced && resting && (!reaction.current && glanceFrame);
      expression.hidden = !frame;
      if (frame) {
        const [left, top, right, bottom] = clips.peek.frames[frame];
        const width = g.card.pose.width;
        // Each peek has a different transparent border. Register the
        // illustrated paw centres with the same rim as the resting PNG.
        const scale = width*.90/(right-left+1);
        draw(expression, { clip: "peek", frame, scale: scale*clips.peek.unit }, width);
        expression.style.bottom = (width-g.card.pose.rise-(bottom-top+1)*scale*.12)+"px";
      }
      if (resting) {
        rest.style.left = (g.size - g.card.pose.width)/2 + "px";
        rest.style.top = g.size - g.card.pose.rise + "px";
        button.style.visibility = "";
        paws.hidden = flight.current.hidden = true;
        return;
      }
      if (pose.mask === "top") {
        // Clip behind the top edge only while rising up; once resting, let both paws drape over the rim.
        const bottom = Math.max(0, y + g.size - g.top);
        mask.style.clipPath = pose.release > 0.15 || reveal.get() >= 0.99 ? "" : `inset(-40px -40px ${bottom}px -40px)`;
      } else if (pose.mask === "corner") {
        // Subtract the actual rounded window from the head layer only.
        const top = g.top - y;
        const r = g.radius;
        const end = g.size + 40;
        if (g.mobile) {
          const right = g.rim - x - pose.release * g.headSize;
          mask.style.clipPath = `path("M-40 -40 H${end} V${end} H${right} V${top+r} A${r} ${r} 0 0 0 ${right-r} ${top} H-40 Z")`;
        } else {
          const left = g.rim - x;
          mask.style.clipPath = `path("M-40 -40 H${end} V${top} H${left+r} A${r} ${r} 0 0 0 ${left} ${top+r} V${end} H-40 Z")`;
        }
      } else {
        mask.style.clipPath = pose.mask === "left"
          ? `inset(-30px ${x + g.size - g.rim}px -30px -30px)` : "";
      }
      if (pose.release !== undefined || !paws.hidden || image.style.clipPath) {
        drawGrip(image, paws, pose, g, x, y);
      }
      image.style.opacity = 1 - (pose.blend ?? 0);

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

    // Follow the moving edge under the perch during swipes. Limit lateral
    // travel so rapid selections cannot carry the sprite off the carousel.
    function follow() {
      if (!g || !landed) return;
      const card = track.querySelector('[aria-hidden="false"]');
      const active = card.getBoundingClientRect();
      const offset = active.left + active.width/2 - document.documentElement.clientWidth/2;
      // Weight adjacent edges within one paw span when crossing a seam.
      // The offset returns to zero at either end of a slide.
      const span = g.card.pose.width/2;
      dx = reduced ? 0 : Math.round(9 * Math.sin(Math.PI * Math.min(1, Math.abs(offset)/card.offsetWidth)) * Math.sign(offset));
      const x = g.card.x + dx;
      let sum = 0, weights = 0;
      for (const el of track.children) {
        const r = el.getBoundingClientRect();
        const weight = Math.max(0, Math.min(x+span, r.right) - Math.max(x-span, r.left));
        sum += weight * (r.top + scrollY - g.card.y);
        weights += weight;
      }
      if (weights) dy = Math.round(sum/weights);
      render();
    }
    let selected = track.querySelector('[aria-hidden="false"]');
    let followFrame;
    const selection = new MutationObserver(() => {
      if (!followFrame) {
        followFrame = requestAnimationFrame(() => {
          followFrame = null;
          follow();
        });
      }
      const active = track.querySelector('[aria-hidden="false"]');
      if (active !== selected) {
        const next = selected.compareDocumentPosition(active) & Node.DOCUMENT_POSITION_FOLLOWING;
        selected = active;
        glanceAt(next ? 2 : 1);
      }
    });
    selection.observe(track, { subtree: true, attributes: true, attributeFilter: ["style", "aria-hidden"] });

    function measure() {
      if (!bubble.hidden) closeBubble();
      if (!node.offsetWidth) return;
      g = geometry(hero, profile, node.offsetWidth, nav);
      g.card = projectAnchor(track, g.size, g.headSize);
      paintPose(rest, g.card.pose);
      dx = dy = 0;
      g.nav = nav.offsetHeight;
      g.route = measureJourney(g, experience, skills, track);
      final.measure(g);
      progress.set(reduced ? 0 : Math.max(0, (scrollY - g.start) / g.length));
      render();
    }
    function watch() {
      idleTimer = setTimeout(() => {
        if (landed) glanceAt(1 + Math.floor(Math.random()*3));
        else if (scrollY < 2 && !reaction.current && reveal.get() === 1) {
          const action = Math.random();
          look = action < .8 ? 2 : 0;
          if (!look) tween = animate(reveal, [1, 1.045, 1], { duration: .95 });
          render();
          restoreTimer = setTimeout(() => { look = 0; render(); }, 850);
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
      if (reveal.get() !== 1) reveal.set(1);
      const delta = scrollY - last;
      if (Math.abs(delta) >= 3) {
        direction = Math.sign(delta);
        last = scrollY;
      }
      walking = true;
      const next = Math.max(0, (scrollY - g.start) / g.length);
      if (next === progress.get()) render();
      else progress.set(next);
      clearTimeout(stopTimer);
      stopTimer = setTimeout(() => { walking = false; render(); }, 130);
    }
    const typing = new MutationObserver(start);
    const resize = new ResizeObserver(measure);
    for (const el of [experience, experience.querySelector(".touch-pan-y"), skills, skills.querySelector(".skills-board"), hero, profile, nav, node, track, track.parentElement, document.getElementById("projects-heading")]) resize.observe(el);
    measure();
    if (reveal.get()) introPlayed = true;
    if (!reduced) {
      typing.observe(name, { attributes: true, attributeFilter: ["data-name-complete"] });
      start();
      watch();
    }
    window.addEventListener("resize", measure);
    document.fonts.addEventListener("loadingdone", measure);
    document.addEventListener("load", measure, true);
    let frame;
    function scheduleScroll() {
      frame ??= requestAnimationFrame(() => {
        frame = null;
        scroll();
      });
    }
    window.addEventListener("scroll", scheduleScroll, { passive: true });
    return () => {
      final.destroy();
      redraw.current = null;
      closeBubble();
      button.removeEventListener("click", supervise);
      delete node.dataset.stage;
      typing.disconnect();
      selection.disconnect();
      clearTimeout(glanceTimer);
      greeting.hide();
      resize.disconnect();
      window.removeEventListener("resize", measure);
      document.fonts.removeEventListener("loadingdone", measure);
      document.removeEventListener("load", measure, true);
      window.removeEventListener("scroll", scheduleScroll);
      cancelAnimationFrame(frame);
      cancelAnimationFrame(followFrame);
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
      <span ref={perch} className="project-pose featured-peek" hidden aria-hidden="true">
        <span ref={glance} className="featured-glance" hidden />

      </span>
      <span ref={seated} className="mochi-seated" hidden>
        <MochiSprite pose={petting ? "pet" : "idle"} reduced={reduced} paused={paused || section !== "experience"} />
      </span>
      <span ref={relaxed} className="project-pose mochi-relaxed" aria-hidden="true" hidden></span>
      <span ref={speech} role="status" className="mochi-supervise" hidden />
      <span ref={closing} className="mochi-closing" aria-hidden="true" hidden />
      <span ref={message} className="mochi-message" role="status" hidden />
      <span ref={love} className="mochi-delivered" aria-hidden="true" hidden />
      <span ref={note} className="mochi-project-note" aria-hidden="true" hidden>look what she built! ♡</span>
    </>
  );
}
