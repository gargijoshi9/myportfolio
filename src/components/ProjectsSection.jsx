import { useRef, useState } from "react";
import { ChevronDown, ChevronUp } from "lucide-react";
import { featuredProjects, secondaryProjects } from "../data/projects";
import ProjectCard from "./ProjectCard";

export default function ProjectsSection() {
  const toggle = useRef(null);
  const [showSecondary, setShowSecondary] = useState(false);

  return (
    <section id="projects" className="section-shell">
      <div className="max-w-6xl mx-auto">
        
        {/* Section Header */}
        <div className="section-header">
          <span className="section-label">
            <span aria-hidden="true">01 • </span>/projects
          </span>
          <h2 className="section-heading">
            Things I've <span className="italic font-serif text-accent">built</span>, shipped, and broken.
          </h2>
          <p className="section-copy">
            A working set half research, half product. The ones in the limelight are what I'd walk you through first.
          </p>
        </div>

        {/* Featured Projects Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6 mb-7">
          {featuredProjects.map((project) => (
            <ProjectCard key={project.id} project={project} isFeatured={true} />
          ))}
        </div>

        <div className="text-center">
          <button ref={toggle} type="button" aria-expanded={showSecondary} aria-controls="more-projects"
            onClick={() => setShowSecondary(value => !value)}
            className="pill bg-hero-bg text-white hover:bg-accent">
            {showSecondary ? "Hide more projects" : "Show more projects"}
            {showSecondary ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
          </button>
        </div>
        <div id="more-projects" hidden={!showSecondary}>
          {showSecondary && (
            <>
              <div className="grid md:grid-cols-2 gap-4 md:gap-6 my-6">
                {secondaryProjects.map(project => <ProjectCard key={project.id} project={project} />)}
              </div>
              <div className="text-center">
                <button className="pill text-accent border border-accent hover:bg-accent hover:text-white"
                  onClick={() => {
                    setShowSecondary(false);
                    toggle.current.focus({ preventScroll: true });
                    toggle.current.scrollIntoView({ block: "center" });
                  }}>
                  Hide more projects <ChevronUp size={16} />
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
