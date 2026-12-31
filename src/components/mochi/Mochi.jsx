import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { duration } from "./mochiConfig";
import ProjectPerch from "./ProjectPerch";
import HeroSprite from "./HeroSprite";
import MochiSprite from "./MochiSprite";
import { useMochiMovement } from "./useMochiMovement";
import { useMochiTarget } from "./useMochiTarget";
import { useSpriteCache } from "./useSpriteCache";
import "./projectPoses.css";
import "./mochi.css";

const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
function subscribeMotion(update) {
  reducedMotion.addEventListener("change", update);
  return () => reducedMotion.removeEventListener("change", update);
}

function subscribeVisibility(update) {
  document.addEventListener("visibilitychange", update);
  return () => document.removeEventListener("visibilitychange", update);
}

export default function Mochi({ manualSleep, projectPage }) {
  const root = useRef(null);
  const reduced = useSyncExternalStore(subscribeMotion, () => reducedMotion.matches);
  useMochiTarget(root, reduced);
  useSpriteCache(projectPage);
  const paused = useSyncExternalStore(subscribeVisibility, () => document.hidden);
  const [petting, setPetting] = useState(false);
  const { location, section } = useMochiMovement(root, { paused, reduced, manualSleep, projectPage });
  const pose = manualSleep ? "sleep" : petting ? "pet" : "idle";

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
          ) : <MochiSprite pose={pose} paused={paused} reduced={reduced} />}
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
