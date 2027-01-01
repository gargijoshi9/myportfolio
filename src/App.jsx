import { Suspense, lazy, useLayoutEffect, useEffect, useState } from "react";
import { Routes, Route, useLocation, useNavigationType } from "react-router-dom";
import Navbar from "./components/Navbar";

const ProjectDetails = lazy(() => import("./pages/ProjectDetails"));
const ArtGallery = lazy(() => import("./pages/ArtGallery"));
const AllProjects = lazy(() => import("./pages/AllProjects"));
import Hero from "./components/Hero";
import ProjectsSection from "./components/ProjectsSection";
import ExperienceSection from "./components/ExperienceSection";
import SkillsSection from "./components/SkillsSection";
import AchievementsSection from "./components/AchievementsSection";
import ArtSection from "./components/ArtSection";
import ContactSection from "./components/ContactSection";
import Mochi from "./components/mochi/Mochi";
import { projects } from "./data/projects";
import { SITE_DESCRIPTION, SITE_TITLE } from "./config/site";

const homePaths = new Set([
  "/", "/hero", "/projects", "/experience", "/skills", "/achievements", "/art", "/contact",
]);

function useDocumentMeta() {
  const { pathname } = useLocation();
  useEffect(() => {
    let title = SITE_TITLE;
    let description = SITE_DESCRIPTION;
    if (pathname === "/archive") {
      title = "All Projects | Gargi Joshi";
      description = "Browse all projects by Gargi Joshi in machine learning, applied AI, full-stack development and data science.";
    } else if (pathname === "/gallery") {
      title = "Artwork | Gargi Joshi";
      description = "A collection of drawings and paintings by Gargi Joshi.";
    } else if (pathname.startsWith("/projects/")) {
      const slug = pathname.slice("/projects/".length);
      const project = projects.find(item => item.slug === slug);
      if (project) {
        title = `${project.title} | Gargi Joshi`;
        description = project.shortDescription ?? project.description ?? project.subtitle ?? SITE_DESCRIPTION;
      } else {
        title = "Page Not Found | Gargi Joshi";
      }
    } else if (!homePaths.has(pathname)) {
      title = "Page Not Found | Gargi Joshi";
    }
    document.title = title;
    const meta = document.querySelector('meta[name="description"]');
    if (meta) meta.setAttribute("content", description);
  }, [pathname]);
}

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
  const [manualSleep, setManualSleep] = useState(() => {
    try {
      return (localStorage.getItem("mochi-sleeping") ?? localStorage.getItem("mochi-sleep")) === "true";
    } catch {
      return false;
    }
  });
  useEffect(() => {
    try {
      localStorage.setItem("mochi-sleeping", String(manualSleep));
    } catch {
      // The toggle still works when browser storage is disabled.
    }
  }, [manualSleep]);

  useOverlayScrollbar();
  usePageScroll();
  useDocumentMeta();
  const { pathname } = useLocation();
  const isProjectPage = pathname === "/archive" || pathname.startsWith("/projects/");
  const activeSection = pathname === "/gallery" ? "art" : isProjectPage ? "projects" : null;

  return (
    <div className="relative bg-cream-bg text-text-primary min-h-screen selection:bg-accent/15 selection:text-accent font-sans antialiased">
      <Navbar activeSection={activeSection} manualSleep={manualSleep}
        onToggleSleep={() => setManualSleep(value => !value)} />
      <main>
        <Suspense fallback={null}>
          <Routes>
            <Route path="/gallery" element={<ArtGallery />} />
            <Route path="/archive" element={<AllProjects />} />
            <Route path="/projects/:slug" element={<ProjectDetails />} />
            <Route path="*" element={<Home />} />
          </Routes>
        </Suspense>
      </main>
      {!activeSection && <ContactSection />}
      {pathname !== "/gallery" && (
        <div className="mochi-layer">
          <Mochi manualSleep={manualSleep} projectPage={isProjectPage} />
        </div>
      )}
    </div>
  );
}

export default App;
