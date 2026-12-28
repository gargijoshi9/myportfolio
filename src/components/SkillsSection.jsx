import { useState } from "react";
import { skillGroups } from "../data/skills";

export default function SkillsSection() {
  const [active, setActive] = useState(null);
  const [hovered, setHovered] = useState(null);

  return (
    <section id="skills" aria-label="Technical Skills" className="section-shell">
      <div className="max-w-6xl mx-auto">
        <header className="mb-9">
          <span className="section-label">
            <span aria-hidden="true">03 • </span>/skills
          </span>
          <h2 className="section-heading">
            The tools behind the <em className="font-serif text-accent">work.</em>
          </h2>
          <p className="text-text-secondary text-sm md:text-base">
            From training models to deploying applications.
          </p>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-4">
          {skillGroups.map(({ category, icon: Icon, skills }) => (
            <div key={category} className="min-w-0 border-t border-cream-border pt-5">
              <h3 className="flex items-center gap-3 font-heading text-xl font-semibold mb-4">
                <Icon aria-hidden="true" size={20} strokeWidth={1.7} className="text-accent" />
                {category}
              </h3>
              <ul className="flex flex-wrap gap-1.5">
                {skills.map(({ name, icon: SkillIcon }) => (
                  <li key={name}>
                    <button
                      type="button"
                      aria-label={name}
                      onFocus={() => setActive(name)}
                      onClick={() => setActive(name)}
                      onBlur={() => setActive(null)}
                      onMouseEnter={() => setHovered(name)}
                      onMouseLeave={() => setHovered(null)}
                      className="flex size-11 items-center justify-center rounded-lg border border-cream-border bg-cream-surface/70 text-accent transition-colors hover:bg-accent hover:text-white focus-visible:outline-2 focus-visible:outline-accent"
                    >
                      <SkillIcon size={24} aria-hidden="true" />
                    </button>
                  </li>
                ))}
              </ul>
              <p aria-hidden="true" className="mt-2 min-h-5 font-mono text-xs text-accent">
                {skills.find(({ name }) => name === (hovered ?? active))?.name}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
