import { Link, useSearchParams } from "react-router-dom";
import { projects } from "../data/projects";
import { ProjectGrid } from "../components/ProjectCard";

const categories = ["All", "AI / ML", "Generative AI", "Full Stack", "Data Analytics", "Cloud"];
const groups = Object.fromEntries(categories.map(category => [
  category, category === "All" ? projects : projects.filter(p => p.categories.includes(category)),
]));

export default function AllProjects() {
  const [params, setParams] = useSearchParams();
  const selected = categories.find(category => category === params.get("category")) ?? "All";
  return (
    <div className="project-page max-w-6xl">
      <Link to="/projects" className="section-label">← Back to Projects</Link>
      <h1 className="section-heading">All <em className="font-serif text-accent">projects</em></h1>
      <div role="group" aria-label="Filter projects" className="flex flex-wrap gap-2 mb-6">
        {categories.map(category => (
          <button key={category} aria-pressed={category === selected}
            onClick={() => setParams(category === "All" ? {} : { category }, { replace: true })}
            className="pill bg-white text-accent aria-pressed:bg-accent aria-pressed:text-white focus-visible:outline-accent">
            {category} ({groups[category].length})
          </button>
        ))}
      </div>
      <ProjectGrid projects={groups[selected]} />
    </div>
  );
}
