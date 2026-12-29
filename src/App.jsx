import { useLayoutEffect, useState, useEffect } from "react";
import { Routes, Route, useLocation, useNavigationType } from "react-router-dom";
import ProjectDetails from "./pages/ProjectDetails";
import ArtGallery from "./pages/ArtGallery";
import AllProjects from "./pages/AllProjects";
import Navbar from "./components/Navbar";
import Hero from "./components/Hero";
import ProjectsSection from "./components/ProjectsSection";
import ExperienceSection from "./components/ExperienceSection";
import SkillsSection from "./components/SkillsSection";
import AchievementsSection from "./components/AchievementsSection";
import ArtSection from "./components/ArtSection";
import ContactSection from "./components/ContactSection";
import Cat from "./components/Cat/Cat";

// HashRouter reads existing anchors like #skills as /skills.
const positions = new Map();

function usePageScroll() {
  const location = useLocation();
  const action = useNavigationType();
  useLayoutEffect(() => {
    const { pathname, search, hash, state, key } = location;
    const page = pathname + search + hash;
    const saved = state?.restore ? positions.get(page) : action === "POP" && positions.get(key + page);
    const target = document.getElementById(hash.slice(1) || pathname.slice(1));
    if (typeof saved === "number") {
      window.scrollTo({ top: saved, behavior: "instant" });
    } else if (target) {
      target.scrollIntoView({ behavior: "instant" });
    } else if (action !== "REPLACE") {
      window.scrollTo({ top: 0, behavior: "instant" });
    }
    function remember() {
      positions.set(page, window.scrollY);
      positions.set(key + page, window.scrollY);
    }
    remember();
    window.addEventListener("scroll", remember);
    return () => window.removeEventListener("scroll", remember);
  }, [location, action]);
}

// Classic scrollbars reserve layout space. Leave those entirely to the OS.
function useOverlayScrollbar() {
  useEffect(() => {
    if (!CSS.supports("scrollbar-color", "red transparent")) return;
    const root = document.documentElement;
    const desktop = window.matchMedia("(hover: hover) and (pointer: fine) and (forced-colors: none)");
    let timer;
    function checkGutter() {
      const overlay = desktop.matches && window.innerWidth === root.clientWidth;
      root.classList.toggle("overlay-scroll", overlay);
      if (overlay) window.addEventListener("scroll", onScroll, { passive: true });
      else window.removeEventListener("scroll", onScroll);
    }
    function onScroll() {
      root.classList.add("scrolling");
      clearTimeout(timer);
      timer = setTimeout(() => root.classList.remove("scrolling"), 1000);
    }
    checkGutter();
    window.addEventListener("resize", checkGutter);
    desktop.addEventListener("change", checkGutter);
    return () => {
      clearTimeout(timer);
      desktop.removeEventListener("change", checkGutter);
      window.removeEventListener("resize", checkGutter);
      window.removeEventListener("scroll", onScroll);
      root.classList.remove("overlay-scroll", "scrolling");
    };
  }, []);
}

function Home() {
  useEffect(() => {
    const mascot = document.querySelector(".mascot");
    const observer = new IntersectionObserver(([entry]) => {
      mascot.classList.toggle("over-hero", entry.isIntersecting);
    });
    observer.observe(document.getElementById("hero"));
    return () => {
      observer.disconnect();
      mascot.classList.remove("over-hero");
    };
  }, []);

  return (
    <>
      <Hero />
      <ProjectsSection />
      <ExperienceSection />
      <SkillsSection />
      <AchievementsSection />
      <ArtSection />
    </>
  );
}

function App() {
  useOverlayScrollbar();
  usePageScroll();
  const { pathname } = useLocation();
  const isProjectPage = pathname === "/archive" || pathname.startsWith("/projects/");
  const activeSection = pathname === "/gallery" ? "art" : isProjectPage ? "projects" : null;
  const [isCatAwake, setIsCatAwake] = useState(() => {
    const saved = localStorage.getItem("gargi-cat-awake");
    return saved !== null ? JSON.parse(saved) : true;
  });

  useEffect(() => {
    localStorage.setItem("gargi-cat-awake", JSON.stringify(isCatAwake));
  }, [isCatAwake]);

  return (
    <div className="relative bg-cream-bg text-text-primary min-h-screen selection:bg-accent/15 selection:text-accent font-sans antialiased">
      <Navbar activeSection={activeSection} />
      <main>
        <Routes>
          <Route path="/gallery" element={<ArtGallery />} />
          <Route path="/archive" element={<AllProjects />} />
          <Route path="/projects/:slug" element={<ProjectDetails />} />
          <Route path="*" element={<Home />} />
        </Routes>
      </main>
      {!activeSection && <ContactSection />}
      <Cat isAwake={isCatAwake} onToggleWake={() => setIsCatAwake(!isCatAwake)} />
    </div>
  );
}

export default App;
