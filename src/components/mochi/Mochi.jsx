import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { animations, duration, perches, timing } from "./mochiConfig";
import ProjectPerch from "./ProjectPerch";
import "./projectPoses.css";
import HeroSprite from "./HeroSprite";
import MochiSprite from "./MochiSprite";
import { useMochiMovement } from "./useMochiMovement";
import "./mochi.css";
import { useMochiTarget } from "./useMochiTarget";

const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
function subscribeMotion(update) {
  reducedMotion.addEventListener("change", update);
  return () => reducedMotion.removeEventListener("change", update);
}

function useActivity() {
  const [inactive, setInactive] = useState(false);
  const [paused, setPaused] = useState(document.hidden);
  useEffect(() => {
    let timer;
    let last = Date.now();
    function check() {
      const remaining = timing.inactivity - (Date.now() - last);
      if (remaining > 0) timer = setTimeout(check, remaining);
      else {
        timer = null;
        setInactive(true);
      }
    }
    function activity() {
      last = Date.now();
      if (!timer && !document.hidden) {
        setInactive(false);
        timer = setTimeout(check, timing.inactivity);
      }
    }
    function visibility() {
      setPaused(document.hidden);
      clearTimeout(timer);
      timer = null;
      if (!document.hidden) activity();
    }
    const events = ["pointermove", "pointerdown", "keydown", "scroll", "touchstart"];
    events.forEach(type => window.addEventListener(type, activity, { passive: true }));
    document.addEventListener("visibilitychange", visibility);
    activity();
    return () => {
      clearTimeout(timer);
      events.forEach(type => window.removeEventListener(type, activity));
      document.removeEventListener("visibilitychange", visibility);
    };
  }, []);
  return { inactive, paused };
}

export default function Mochi({ manualSleep }) {
  const root = useRef(null);
  const reduced = useSyncExternalStore(subscribeMotion, () => reducedMotion.matches);
  useMochiTarget(root, reduced);
  const { inactive, paused } = useActivity();
  const [petting, setPetting] = useState(false);
  const { projectPage, location, section, facing, defaultPose } = useMochiMovement(root, { paused, reduced, manualSleep });
  const naturalSleep = (inactive && !perches[section]?.stayAwake) || defaultPose === "sleep";
  const sleeping = manualSleep || (!projectPage && naturalSleep);
  const resting = Object.keys(animations).find(name => animations[name].sections?.includes(section));
  const [completed, setCompleted] = useState(null);
  const rest = resting && completed !== section ? resting : "idle";
  const pose = manualSleep ? "sleep" : (sleeping ? "sleep" : petting ? "pet" : rest);

  useEffect(() => { setCompleted(null); }, [section]);
  useEffect(() => {
    if (pose !== resting || animations[pose].loop || paused) return;
    const timer = setTimeout(() => setCompleted(section), duration(pose));
    return () => clearTimeout(timer);
  }, [pose, resting, paused, section]);

  useEffect(() => {
    if (!petting || paused) return;
    const timer = setTimeout(() => setPetting(false), duration("pet"));
    return () => clearTimeout(timer);
  }, [petting, paused]);

  return (
    <div ref={root} className="mochi" data-pose={pose} data-paused={paused} data-manual={manualSleep}>
      <button type="button" className="mochi-pet" aria-label="Pet Mochi"
        onClick={() => {
          const stage = root.current.dataset.stage;
          if (!reduced && (stage === "experience" || !stage)) setPetting(true);
        }}>
        <span className="mochi-canvas">
        {projectPage ? (
          <ProjectPerch pathname={location.pathname} search={location.search}
            reduced={reduced} paused={paused} manualSleep={manualSleep} />
        ) : section && !manualSleep ? (
          <HeroSprite root={root} section={section} paused={paused} reduced={reduced} petting={petting} />
        ) : <MochiSprite pose={perches[section]?.sprites?.[pose] ?? pose} facing={facing} paused={paused} reduced={reduced} />}
        </span>
        <svg className="mochi-heart" aria-hidden="true" viewBox="0 0 9 8" shapeRendering="crispEdges">
          <path fill="#a63d60" d="M1 0h3v1h1V0h3v1h1v3H8v1H7v1H6v1H5v1H4V7H3V6H2V5H1V4H0V1h1Z" />
          <path fill="#f390aa" d="M1 1h3v1h1V1h3v3H7v1H6v1H5v1H4V6H3V5H2V4H1Z" />
          <path fill="#fff1e9" d="M2 1h1v1H2z" />
        </svg>
      </button>
      {manualSleep && !petting && <span className="mochi-zzz" aria-hidden="true">zZ</span>}
    </div>
  );
}
