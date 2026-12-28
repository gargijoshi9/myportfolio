import { useState } from "react";
import { skillGroups } from "../data/skills";

export default function SkillsSection() {
  const [active, setActive] = useState(null);
  const [hovered, setHovered] = useState(null);

  return (
    <section id="skills" aria-label="Technical Skills" className="py-20 px-6 md:px-12 bg-cream-bg border-t border-cream-border">
      <div className="max-w-6xl mx-auto">
        <header className="mb-10">
          <span className="font-mono text-xs tracking-widest text-accent">
            <span aria-hidden="true">03 • </span>/skills
          </span>
          <h2 className="text-3xl md:text-5xl font-heading font-bold mt-2 mb-4 tracking-tight leading-tight">
            The tools behind the <em className="font-serif text-accent">work.</em>
          </h2>
          <p className="text-text-secondary text-sm md:text-base">
            From training models to deploying applications.
          </p>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-8">
          {skillGroups.map(({ category, icon: Icon, skills }) => (
            <div key={category} className="min-w-0 border-t border-cream-border pt-5">
              <h3 className="flex items-center gap-3 font-heading text-xl font-semibold mb-4">
                <Icon aria-hidden="true" size={20} strokeWidth={1.7} className="text-accent" />
                {category}
              </h3>
              <ul className="flex flex-wrap gap-2">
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
                      className="flex size-12 items-center justify-center rounded-xl border border-cream-border bg-cream-surface/70 text-accent transition-colors hover:bg-accent hover:text-white focus-visible:outline-2 focus-visible:outline-accent"
                    >
                      <SkillIcon size={26} aria-hidden="true" />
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
