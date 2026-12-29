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
    <div className="bg-cream-bg text-text-primary min-h-screen selection:bg-accent/15 selection:text-accent font-sans antialiased">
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
