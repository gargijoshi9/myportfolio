import { useLayoutEffect, useRef, useState } from "react";
import { preload } from "react-dom";
import { dimensions, inkRects, paintPose, poses, referenceHead } from "./projectPoses";
import { projectJourney, jumpPoint } from "./projectJourney";
import { clips } from "./heroMotion";
import { sheets } from "./mochiConfig";
import MochiSprite from "./MochiSprite";

const rect = el => el.getBoundingClientRect();

function shelf(page, archive, size) {
  const grid = page.querySelector(":scope > .grid");
  const cards = archive ? [...grid.children] : [page.querySelector("header + .aspect-video")];
  const first = cards[0];
  if (!first) return;
  const row = [];
  for (const card of cards) {
    if (card.offsetTop !== first.offsetTop) break;
    row.unshift(card);
  }
  const obstacles = archive
    ? [...page.querySelectorAll("button")].map(rect).concat(inkRects(page.querySelector("h1")))
    : [...page.querySelectorAll("header h1, header p, header span, header a, header svg")]
      .flatMap(el => el.matches("a, svg") ? [rect(el)] : inkRects(el));
  const head = referenceHead(size);
  const mobile = innerWidth < 768;
  const preferred = archive ? "half" : "sit";
  // Try the rightmost card first. If the last filter row fills the space
  // above it, use the compact grip before considering a smaller face.
  const top = archive ? rect(grid).top : rect(first).top;
  for (const factor of [1, .92, .82, .72, .58, .46]) {
    for (const card of row) {
      const box = rect(card);

      for (const name of archive && mobile ? ["peek"] : [preferred, "peek"]) {
        const pose = dimensions(name, head * factor);
        const end = box.right - pose.width - 7;
        const start = Math.min(end, box.left + box.width * (archive ? .83 : .88) - pose.width/2);
        for (let left = start; left <= end + .1; left = Math.min(end, left + 4)) {
          const gap = Math.min(...obstacles.filter(r => r.right > left-3 && r.left < left+pose.width+3)
            .map(r => top - r.bottom - 3));
          if (gap >= (name === "peek" ? pose.width*.58 : pose.rise)) {
            return { left, top: top + scrollY, pose: dimensions(name, head*factor, gap) };
          }
          if (left === end) break;
        }
      }
      // A partial row can end directly under the filters. Grip its
      // exposed outer edge instead of shrinking into the 24px row gap.
      if (archive && card === row[0] && rect(grid).right - box.right > head) {
        const pose = dimensions("peek", head);
        return { vertical: true, left: box.right + pose.rise - pose.width,
          top: top + scrollY + pose.rise + 18, pose };
      }
    }
  }
}

export default function ProjectPerch({ pathname, search, reduced, paused, manualSleep }) {
  const host = useRef(null);
  const main = useRef(null);
  const [asleep, setAsleep] = useState(false);
  preload(sheets.movement.url, { as: "image" });
  preload(sheets.base.url, { as: "image" });
  for (const pose of Object.values(poses)) preload(pose.url, { as: "image" });

  useLayoutEffect(() => {
    // A direct load mounts the child layout effect before the parent ref.
    const node = host.current.closest(".mochi");
    const page = document.querySelector(".project-page");
    const nav = document.querySelector('nav[aria-label="Main"]');
    const archive = pathname === "/archive";
    if (!page || !nav || (!archive && !page.matches("article"))) return;
    node.hidden = false;
    node.dataset.place = archive ? "archive" : "detail";
    node.style.left = node.style.top = "0px";
    node.style.scale = "";
    const sprite = main.current;
    const visual = window.visualViewport;
    const advance = projectJourney(reduced || manualSleep);
    let anchor, frame, size, entrance, landing, idle, sleeping = false;
    let floor, start, end, returnAt, ceiling, lastState, lastPose;
    setAsleep(false);

    function activity() {
      clearTimeout(idle);
      if (manualSleep) return;
      if (sleeping) {
        sleeping = false;
        setAsleep(false);
        schedule();
      }
      if (!paused && lastState === "RESTING") {
        idle = setTimeout(() => {
          sleeping = true;
          setAsleep(true);
          schedule();
        }, 15000);
      }
    }

    function draw(now) {
      frame = null;
      if (!anchor) return;
      if (node.style.visibility !== "visible" && !reduced && !manualSleep) {
        entrance = node.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 150 });
      }
      node.style.visibility = "visible";
      const { left, top, pose } = anchor;
      const { state, progress, returning, moving } = advance(now, scrollY, start, end, returnAt);
      const perched = state === "PERCHED";
      const resting = state === "RESTING";
      const origin = { x: left + pose.width/2, y: top - scrollY };
      const destination = { x: floor.x, y: floor.y + (visual?.offsetTop ?? 0) };
      const point = perched ? origin : resting ? destination :
        jumpPoint(origin, destination, progress, ceiling + (visual?.offsetTop ?? 0));
      // The shared overlay is document-relative. Convert only at paint time.
      node.style.transform = `translate3d(${point.x-size/2}px,${point.y+scrollY-size}px,0)`;
      if (state !== lastState) {
        landing?.cancel();
        if (!reduced && !manualSleep && resting && lastState === "TRAVELLING") {
          landing = sprite.animate([{ scale: ".97" }, { scale: "1 1" }], { duration: 150 });
        }
        lastState = node.dataset.journey = state;
        activity();
      }
      if (moving) schedule();
      if (manualSleep || sleeping) {
        const width = perched ? Math.min(size, pose.width, pose.rise/.58) : floor.pose.width * .88;
        node.style.transformOrigin = "bottom center";
        node.style.transform += ` scale(${width/size})`;
        return;
      }
      node.style.scale = "";
      const current = perched ? pose : floor.pose;
      // A brief crouch pivots at the contact line, including the shelf
      // pose whose tail extends below the paws.
      const prepare = perched && !reduced && scrollY > 0 && start > 24
        ? Math.max(0, Math.min(1, 1 - (start-scrollY)/18)) : 0;
      sprite.style.transformOrigin = "center " + current.rise + "px";
      sprite.style.scale = prepare ? String(1-.04*prepare) : "";
      if (state === "TRAVELLING") {
        const phase = returning ? 1-progress : progress;
        const index = phase < .12 ? 0 : phase < .32 ? 1 : phase < .85 ? 2 : 3;
        const [x,y,right,bottom] = clips.leap.frames[index];
        const width = pose.width + (floor.pose.width-pose.width)*Math.min(1,progress/.32);
        const scale = width/(right-x+1);
        const height = (bottom-y+1)*scale;
        sprite.dataset.perch = "jump";
        Object.assign(sprite.style, {
          width: width+"px", height: height+"px",
          left: (size-width)/2+"px", top: size-height+"px",
          background: `url("${sheets.movement.url}") ${-x*scale}px ${-y*scale}px / ${1254*scale}px auto no-repeat`,
          transform: returning ? "scaleX(-1)" : "", rotate: "",
        });
        lastPose = null;
      } else if (current !== lastPose) {
        sprite.style.background = sprite.style.transform = "";
        paintPose(sprite, current);
        sprite.style.left = (size-current.width)/2 + "px";
        sprite.style.top = size-current.rise + "px";
        sprite.style.rotate = perched && anchor.vertical ? "90deg" : "";
        lastPose = current;
      }
    }

    function schedule() {
      if (!frame) frame = requestAnimationFrame(draw);
    }

    function measure() {
      size = node.offsetWidth;
      if (!size) return;
      anchor = shelf(page, archive, size);
      if (!anchor) { node.style.visibility = "hidden"; return; }
      const style = getComputedStyle(node);
      const right = Math.min(document.documentElement.clientWidth,
        (visual?.offsetLeft ?? 0) + (visual?.width ?? innerWidth)) -
        (parseFloat(style.getPropertyValue("--safe-right")) || 0);
      const height = visual?.height ?? innerHeight;
      const bottom = height - (parseFloat(style.getPropertyValue("--safe-bottom")) || 0);
      const margin = right - rect(page).right;
      const head = referenceHead(size);
      const compact = margin < 78;
      const inset = compact ? 1 : Math.min(24, margin*.14);
      const rest = compact
        ? dimensions("peek", Math.min(head, Math.max(14, (margin-2)*.96)))
        : dimensions("half", Math.min(head, (margin-inset-2)*249/416));
      floor = {
        pose: rest, x: right - inset - rest.width/2,
        y: bottom - (compact ? rest.height-rest.rise : 12),
      };
      ceiling = nav.offsetHeight + anchor.pose.rise + 20;
      const limit = Math.max(1, document.documentElement.scrollHeight-innerHeight);
      start = Math.max(1, Math.min(limit*.35, anchor.top-ceiling-26));
      end = Math.max(start+1, Math.min(limit, start + Math.max(250, Math.min(400,height*.38))));
      returnAt = Math.min(end, start + 38);
      schedule();
    }
    function scroll() {
      activity();
      schedule();
    }
    const events = ["pointermove", "pointerdown", "keydown", "touchstart"];
    for (const event of events) window.addEventListener(event, activity, { passive: true });
    const resize = new ResizeObserver(measure);
    for (const el of [node, nav, page, ...page.children]) resize.observe(el);
    measure();
    // App restores the destination's history position in its layout effect.
    window.addEventListener("scroll", scroll, { passive: true });
    window.addEventListener("resize", measure);
    visual?.addEventListener("resize", measure);
    visual?.addEventListener("scroll", schedule);
    document.fonts.addEventListener("loadingdone", measure);
    page.addEventListener("load", measure, true);
    return () => {
      entrance?.cancel();
      landing?.cancel();
      clearTimeout(idle);
      delete node.dataset.journey;
      for (const event of events) window.removeEventListener(event, activity);
      cancelAnimationFrame(frame);
      resize.disconnect();
      window.removeEventListener("scroll", scroll);
      window.removeEventListener("resize", measure);
      visual?.removeEventListener("resize", measure);
      visual?.removeEventListener("scroll", schedule);
      document.fonts.removeEventListener("loadingdone", measure);
      page.removeEventListener("load", measure, true);
      node.style.visibility = "hidden";
      node.style.transform = node.style.scale = "";
    };
  }, [pathname, search, reduced, manualSleep, paused]);

  return (
    <span ref={host} style={{ display: "contents" }}>
      <span ref={main} className="project-pose" hidden={manualSleep || asleep} aria-hidden="true"><b /></span>
      {(manualSleep || asleep) && <MochiSprite pose="sleep" facing={1} reduced={reduced} paused={paused} />}
    </span>
  );
}
