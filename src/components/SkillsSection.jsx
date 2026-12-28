import { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { Link } from "react-router-dom";
import { projects } from "../data/projects";
import { experiences } from "../data/experience";
import { keys } from "../data/skillsKeyboard";
import SkillsKeyboard from "./SkillsKeyboard";
import "../styles/skillsKeyboard.css";

function SkillDetails({ skill }) {
  const reduced = useReducedMotion();
  const links = [
    ...skill.relatedProjects.map(slug => projects.find(p => p.slug === slug)),
    ...skill.relatedExperiences.map(id => experiences.find(e => e.id === id)),
  ].filter(Boolean).slice(0, 4);

  function showExperience(item) {
    // The existing experience selector renders its buttons in data order.
    const buttons = document.querySelectorAll("#experience button[aria-pressed]");
    buttons[experiences.indexOf(item)]?.click();
  }

  return (
    <div aria-live="polite" aria-atomic="true" className="mt-11 min-h-48 sm:min-h-36 lg:min-h-24">
      <motion.div key={skill.id} initial={reduced ? false : { opacity: 0, y: 4 }}
        animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.17 }}
        className="grid gap-3 lg:grid-cols-[auto_1fr_44%] lg:gap-6">
        <span className="font-mono text-xs text-accent lg:pt-2">$ used_in</span>
        <div>
          <h3 className="font-heading text-xl font-bold">{skill.name}</h3>
          <p className="text-sm text-text-secondary leading-relaxed">{skill.description}</p>
        </div>
        {links.length > 0 && (
          <div className="flex flex-wrap gap-2 content-start lg:justify-end">
            {links.map(item => {
              const label = <>{item.title ?? item.shortCompanyName}<ArrowUpRight size={13} aria-hidden="true" /></>;
              return item.slug ? (
                <Link key={item.slug} className="skill-link" to={"/projects/" + item.slug}>{label}</Link>
              ) : (
                <a key={item.id} className="skill-link" href="#experience"
                  onClick={() => showExperience(item)}>{label}</a>
              );
            })}
          </div>
        )}
      </motion.div>
    </div>
  );
}

export default function SkillsSection() {
  const [selected, setSelected] = useState(keys[0]);
  return (
    <section id="skills" aria-label="Technical Skills" className="section-shell relative max-[94rem]:z-41 bg-cream-bg">
      <div className="max-w-6xl mx-auto">
        <header>
          <span className="section-label"><span aria-hidden="true">03 • </span>/skills</span>
          <div className="flex flex-wrap items-baseline justify-between gap-x-5 gap-y-2">
            <h2 className="section-heading mb-0 md:mb-0">
              The tools behind the <em className="font-serif text-accent">work.</em>
            </h2>
            <p className="font-mono text-xs text-text-secondary">↳ press a key to explore</p>
          </div>
        </header>
        <div className="relative max-w-[1000px] mx-auto mt-[68px]">
          {/* Future pixel cat — position above keyboard here, right: 65px, top: -65px */}
          <SkillsKeyboard selected={selected} onSelect={setSelected} />
          <SkillDetails skill={selected} />
          <ul className="skill-legend">
            <li>Category</li><li>Selected skill</li><li>Technology</li>
          </ul>
        </div>
      </div>
    </section>
  );
}
