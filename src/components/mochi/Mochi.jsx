import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Ellipsis, Heart, Moon, PawPrint, Sun, X } from "lucide-react";
import { animations, duration, jumpProgress, timing } from "./mochiConfig";
import MochiSprite from "./MochiSprite";
import { useMochiMovement } from "./useMochiMovement";
import "./mochi.css";

const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
function subscribeMotion(update) {
  reducedMotion.addEventListener("change", update);
  return () => reducedMotion.removeEventListener("change", update);
}

function preference(key, value) {
  try {
    if (value !== undefined) localStorage.setItem("mochi-" + key, String(value));
    return localStorage.getItem("mochi-" + key) === "true";
  } catch {
    return false;
  }
}

function useVisit(hidden) {
  const [greeting, setGreeting] = useState(false);
  const returning = useRef(null);
  useEffect(() => {
    if (returning.current === null) {
      try {
        returning.current = !sessionStorage.getItem("mochi-session") && preference("visited");
        sessionStorage.setItem("mochi-session", "1");
        preference("visited", true);
      } catch {
        returning.current = false;
      }
    }
    if (hidden) {
      returning.current = false;
      setGreeting(false);
    }
    if (!returning.current) return;
    const show = setTimeout(() => setGreeting(true), timing.greetingDelay);
    const hide = setTimeout(() => setGreeting(false), timing.greetingDelay + timing.greetingDuration);
    return () => { clearTimeout(show); clearTimeout(hide); };
  }, [hidden]);
  return greeting;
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

function Companion({ greeting, hide }) {
  const root = useRef(null);
  const button = useRef(null);
  const toggle = useRef(null);
  const clicks = useRef(0);
  const clickTimer = useRef(null);
  const reduced = useSyncExternalStore(subscribeMotion, () => reducedMotion.matches);
  const { inactive, paused } = useActivity();
  const [manual, setManual] = useState(() => preference("sleep"));
  const [menu, setMenu] = useState(false);
  const [reaction, setReaction] = useState(null);
  const [awakeHere, setAwakeHere] = useState(false);
  const { section, travel, facing } = useMochiMovement(root, {
    paused, reduced, asleep: manual || inactive, onScroll: () => {
      if (menu) setMenu(false);
    },
  });
  const footer = section === "footer";
  const sleeping = manual || inactive || (footer && !awakeHere);
  const resting = Object.keys(animations).find(name => animations[name].sections?.includes(section));
  const [completed, setCompleted] = useState(null);
  const rest = resting && completed !== section ? resting : "idle";
  const pose = sleeping ? "sleep" : travel || (reaction === "turn" ? "idle" : reaction) || rest;

  useEffect(() => { setCompleted(null); }, [section]);
  useEffect(() => {
    if (pose !== resting || animations[pose].loop || paused) return;
    const timer = setTimeout(() => setCompleted(section), duration(pose));
    return () => clearTimeout(timer);
  }, [pose, resting, paused, section]);

  useEffect(() => {
    if (!footer) setAwakeHere(false);
  }, [footer]);

  useEffect(() => {
    if (!menu) return;
    function outside(event) {
      if (!root.current.contains(event.target)) setMenu(false);
    }
    function escape(event) {
      if (event.key === "Escape") {
        setMenu(false);
        toggle.current.focus({ preventScroll: true });
      }
    }
    document.addEventListener("pointerdown", outside);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("keydown", escape);
    };
  }, [menu]);

  useEffect(() => {
    if (!reaction) return;
    const ms = reaction === "turn" ? timing.turn : duration(reaction);
    const end = setTimeout(() => setReaction(null), ms);
    let jump;
    if (reaction === "jump" && !reduced && !paused && !sleeping) {
      const lift = Number(root.current.style.getPropertyValue("--lift"));
      jump = button.current.animate(Array.from({ length: 49 }, (_, i) => {
        const u = jumpProgress(i / 48);
        return { transform: `translateY(${-4 * lift * u * (1 - u)}px)` };
      }), { duration: ms });
    }
    return () => { clearTimeout(end); jump?.cancel(); };
  }, [reaction, reduced, sleeping, paused]);

  useEffect(() => () => clearTimeout(clickTimer.current), []);

  function interact(event) {
    // Safari does not focus a button on tap. Focus reveals the options control.
    event.currentTarget.focus({ preventScroll: true });
    if (reaction === "turn") return;
    clearTimeout(clickTimer.current);
    clicks.current++;
    if (clicks.current >= 3) {
      clicks.current = 0;
      setReaction("turn");
      return;
    }
    clickTimer.current = setTimeout(() => {
      setReaction(clicks.current === 2 && !sleeping && !reduced ? "jump" : "pet");
      clicks.current = 0;
    }, timing.click);
  }

  function action(callback) {
    clearTimeout(clickTimer.current);
    clicks.current = 0;
    setMenu(false);
    button.current.focus({ preventScroll: true });
    callback();
  }

  return (
    <div ref={root} className="mochi" data-pose={pose}
      onBlur={event => { if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) setMenu(false); }}>
      <button type="button" ref={button} className="mochi-pet" aria-label="Pet Mochi" onClick={interact}>
        <MochiSprite pose={pose} facing={reaction === "turn" ? -facing : facing} paused={paused} reduced={reduced} />
      </button>
      {reaction === "pet" && <span className="mochi-heart" aria-hidden="true" />}
      {greeting && !menu && <span className="mochi-greeting" style={{ animationDuration: `${timing.greetingDuration}ms` }} role="status">you're back! ♡</span>}
      <button type="button" className="mochi-toggle" ref={toggle} aria-label="Mochi options"
        aria-expanded={menu} onClick={() => setMenu(!menu)}><Ellipsis size={16} /></button>
      {menu && (
        <div className="mochi-menu" role="group" aria-label="Mochi actions">
          <button type="button" onClick={() => action(() => setReaction("pet"))}><Heart />Pet</button>
          <button type="button" onClick={() => action(() => {
            setManual(!sleeping);
            preference("sleep", !sleeping);
            setAwakeHere(footer && sleeping);
            setReaction(null);
          })}>{sleeping ? <><Sun />Wake</> : <><Moon />Sleep</>}</button>
          <button type="button" onClick={hide}><X />Hide</button>
        </div>
      )}
    </div>
  );
}

export default function Mochi() {
  const [hidden, setHidden] = useState(() => preference("hidden"));
  const greeting = useVisit(hidden);
  function change(value) {
    preference("hidden", value);
    setHidden(value);
  }
  return hidden ? (
    <button type="button" className="mochi-restore" aria-label="Show Mochi" onClick={() => change(false)}>
      <PawPrint size={18} />
    </button>
  ) : <Companion greeting={greeting} hide={() => change(true)} />;
}
