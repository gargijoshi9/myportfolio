import { ArrowUpRight } from "lucide-react";
import { Link } from "react-router-dom";
import { projects } from "../data/projects";
import ProjectCarousel from "./ProjectCarousel";

export default function ProjectsSection() {
  return (
    <section id="projects" data-mochi-anchor="projects" className="section-shell relative max-[94rem]:z-41 bg-cream-bg">
      <header className="max-w-6xl mx-auto">
        <span className="section-label">
          <span aria-hidden="true">01 • </span>/projects
        </span>
        <h2 id="projects-heading" className="section-heading">
          Things I've <span className="italic font-serif text-accent">built</span>, shipped, and broken.
        </h2>
      </header>
      <ProjectCarousel />
      <div className="text-center">
        <Link to="/archive" className="pill bg-cream-bg text-accent hover:underline underline-offset-4">
          View all {projects.length} projects <ArrowUpRight size={16} />
        </Link>
      </div>
    </section>
  );
}
