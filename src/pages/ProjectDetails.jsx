import { Link, useLocation, useParams } from "react-router-dom";
import { projects } from "../data/projects";
import { Badge, ProjectLinks, ProjectMeta } from "../components/ProjectCard";
import ProjectImage from "../components/ProjectImage";

export default function ProjectDetails() {
  const { slug } = useParams();
  const { state } = useLocation();
  const index = projects.findIndex(item => item.slug === slug);
  const project = projects[index];
  const back = (
    <Link className="section-label hover:underline" to={state?.from || "/projects"} state={{ restore: true }}>
      ← Back to Projects
    </Link>
  );
  if (!project) return (
    <div className="project-page max-w-3xl">
      {back}
      <h1 className="section-heading">Project not found</h1>
      <Link className="text-accent underline" to="/archive">Browse all projects</Link>
    </div>
  );

  const sections = [
    ["The Problem", project.problem],
    ["My Contribution", project.contributions ?? project.myMove],
    ["How It Works", project.architecture ?? project.description],
    ["Technical Implementation", project.implementation],
    ["Results and Evaluation", project.results ?? project.outcome],
    ["Challenges and Learnings", project.learnings],
  ];
  const metrics = Object.entries(project.metrics ?? {}).slice(0, 4);
  return (
    <article className="project-page max-w-4xl wrap-anywhere">
      {back}
      <header className="mt-7 mb-5 space-y-3">
        <h1 className="section-heading">{project.title}</h1>
        <p className="font-serif italic text-xl text-accent">{project.subtitle}</p>
        <ProjectMeta project={project} />
        <Badge project={project} />
        <ProjectLinks project={project} details />
      </header>
      <ProjectImage project={project} eager />
      {project.gallery?.length > 0 && (
        <div className="grid sm:grid-cols-2 gap-4 mt-4">
          {project.gallery.map(image => <ProjectImage key={image.src} project={project} {...image} />)}
        </div>
      )}
      {metrics.length > 0 && (
        <dl className="flex flex-wrap justify-around gap-6 mt-8 text-accent">
          {metrics.map(([label, value]) => (
            <div key={label} className="flex flex-col-reverse text-center">
              <dt className="font-mono text-xs">{label}</dt>
              <dd className="font-heading text-3xl md:text-4xl font-bold">{value}</dd>
            </div>
          ))}
        </dl>
      )}
      <div className="max-w-2xl mx-auto">
        {sections.map(([heading, content]) => content && (
          <section className="mt-9" key={heading}>
            <h2 className="font-heading text-2xl font-bold mb-2">{heading}</h2>
            <p className="leading-relaxed whitespace-pre-line">{content}</p>
          </section>
        ))}
        <section id="stack" className="mt-9 scroll-mt-6">
          <h2 className="font-heading text-2xl font-bold mb-3">Technology Stack</h2>
          <ul className="flex flex-wrap gap-2">
            {project.stack.map(tag => <li className="tag bg-white" key={tag}>{tag}</li>)}
          </ul>
        </section>
      </div>
      <nav aria-label="Other projects" className="mt-14 grid grid-cols-2 gap-6 text-accent">
        {[-1, 1].map(step => {
          const item = projects[(index + step + projects.length) % projects.length];
          return (
            <Link key={item.id} state={state} to={"/projects/" + item.slug}
              className="last:text-right hover:underline">
              <span className="block font-mono text-xs">{step < 0 ? "← Previous" : "Next →"}</span>
              <span className="font-heading text-lg font-bold">{item.title}</span>
            </Link>
          );
        })}
      </nav>
    </article>
  );
}
