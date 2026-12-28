import { Link } from "react-router-dom";
import { featuredProjects, projects } from "../data/projects";
import { ProjectGrid } from "./ProjectCard";

export default function ProjectsSection() {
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

        <ProjectGrid projects={featuredProjects} />
        <div className="text-center mt-7">
          <Link to="/archive" className="pill bg-hero-bg text-white hover:bg-accent">
            View All {projects.length} Projects →
          </Link>
        </div>
      </div>
    </section>
  );
}
