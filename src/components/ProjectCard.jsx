import { motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight, ExternalLink, CalendarDays, Trophy, Video } from "lucide-react";
import { FaGithub } from "react-icons/fa";
import { Link, useLocation } from "react-router-dom";
import ProjectImage from "./ProjectImage";

export function ProjectMeta({ project }) {
  return (
    <div className="flex flex-wrap items-center gap-x-2 text-[11px] font-mono text-text-secondary">
      <span>/{project.id} · {project.type}</span>
      {project.isInProgress && <span className="text-accent">● Ongoing</span>}
      {project.isPrivate && <span>Private repo</span>}
    </div>
  );
}

export function Badge({ project }) {
  if (!project.badge) return null;
  const Icon = project.participation ? CalendarDays : Trophy;
  return (
    <p className="flex items-center gap-2 text-accent text-xs font-semibold">
      <Icon size={15} className="shrink-0" />
      {project.participation && <span className="sr-only">Participant in </span>}
      {project.badge}
    </p>
  );
}

export function ProjectLinks({ project, details }) {
  const links = [
    [!project.isPrivate && project.githubUrl, "GitHub", FaGithub],
    [project.liveUrl, "Live Demo", ExternalLink],
    [details && project.demoVideoUrl, "Demo Video", Video],
  ].filter(([url]) => url && /^https?:\/\//i.test(url) && URL.canParse(url));
  if (!links.length) return null;
  return (
    <div className="flex flex-wrap gap-x-5">
      {links.map(([url, label, Icon]) => (
        <a key={label} href={url} target="_blank" rel="noopener noreferrer"
          aria-label={`${label} for ${project.title}`}
          className="inline-flex items-center min-h-10 max-[65rem]:min-h-11 gap-2 text-accent font-mono text-xs font-bold hover:underline underline-offset-4">
          <Icon size={15} />{label}
        </a>
      ))}
    </div>
  );
}

export default function ProjectCard({ project, carousel = false }) {
  const reduced = useReducedMotion();
  const location = useLocation();
  const path = "/projects/" + project.slug;
  const stack = (project.featuredStack ?? project.stack).slice(0, 4);
  const remaining = project.stack.length - stack.length;
  const state = { from: location.pathname + location.search };
  return (
    <motion.article initial={carousel || reduced ? false : { y: 8 }} whileInView={{ y: 0 }}
      viewport={{ once: true }} transition={{ duration: 0.25 }}
      className={`panel flex flex-col gap-3 wrap-anywhere ${carousel
        ? "h-full rounded-[18px] p-4 sm:p-6 max-md:gap-2"
        : "p-4 lg:p-5"}`}>
      <header>
        <h3 className="font-heading font-bold text-2xl tracking-tight">{project.title}</h3>
        <ProjectMeta project={project} />
      </header>
      <ProjectImage project={project} />
      <p className="text-sm leading-relaxed">{project.shortDescription ?? project.description}</p>
      <Badge project={project} />
      <div className="mt-auto">
        <ul className="flex flex-wrap gap-1 mb-1">
          {stack.map(tag => <li key={tag} className="tag px-2 text-[11px] max-[65rem]:text-xs">{tag}</li>)}
          {remaining > 0 && <li>
            <Link className="tag inline-block more-tags font-bold hover:underline" to={path + "#stack"} state={state}
              aria-label={`View ${remaining} more technologies for ${project.title}`}>+{remaining}</Link>
          </li>}
        </ul>
        <ProjectLinks project={project} />
        <Link to={path} state={state} aria-label={`Explore Project ↗ ${project.title}`}
          className={`pill mt-1 w-full bg-accent text-white hover:bg-accent-hover focus-visible:outline-accent ${carousel ? "rounded-xl" : ""}`}>
          Explore Project {carousel ? <ArrowUpRight size={16} /> : "↗"}
        </Link>
      </div>
    </motion.article>
  );
}

export function ProjectGrid({ projects }) {
  return (
    <div className="grid md:grid-cols-2 min-[72rem]:grid-cols-3 gap-5 lg:gap-6">
      {projects.map(project => <ProjectCard key={project.id} project={project} />)}
    </div>
  );
}
