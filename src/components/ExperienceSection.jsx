import { motion } from "framer-motion";
import { Briefcase, Calendar, CheckCircle2 } from "lucide-react";
import { experiences } from "../data/experience";

export default function ExperienceSection() {
  return (
    <section id="experience" className="section-shell">
      <div className="max-w-6xl mx-auto">
        
        {/* Section Header */}
        <div className="section-header">
          <span className="section-label">
            <span aria-hidden="true">02 • </span>/experience
          </span>
          <h2 className="section-heading">
            Where I've <span className="italic font-serif text-accent">actually</span> worked.
          </h2>
          <p className="section-copy">
            Professional internships and open-source contributions.
          </p>
        </div>

        {/* Experience Timeline */}
        <div className="space-y-4 md:space-y-5 relative before:absolute before:inset-y-0 before:left-4 before:w-[2px] before:bg-cream-border/60">
          {experiences.map((exp, index) => (
            <motion.article
              key={exp.company}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: index * 0.05 }}
              className="relative pl-10 md:pl-14"
            >
              {/* Timeline dot */}
              <div className="absolute left-0 top-1.5 p-2 bg-cream-surface border border-cream-border rounded-full shadow-sm z-10 text-accent">
                <Briefcase size={16} />
              </div>

              {/* Experience Card */}
              <div className="panel p-4 md:p-5">
                <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-2 mb-3">
                  <div>
                    <h3 className="text-xl font-heading font-bold text-text-primary">
                      {exp.role}
                    </h3>
                    <div className="text-sm font-mono text-text-secondary mt-1 flex flex-wrap items-center gap-x-3 gap-y-1">
                      <span className="text-accent font-semibold">{exp.company}</span>
                      <span>{exp.type}</span>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2 text-xs font-mono bg-cream-bg text-text-secondary px-3 py-1.5 rounded-full border border-cream-border w-fit h-fit shrink-0">
                    <Calendar size={12} />
                    <span>{exp.duration}</span>
                  </div>
                </div>

                {/* Bullets */}
                <ul className="space-y-1.5 max-w-[88ch]">
                  {exp.bullets.map((bullet, idx) => (
                    <li key={idx} className="flex items-start text-copy text-text-primary leading-relaxed font-sans">
                      <CheckCircle2 size={14} className="text-accent mt-1 mr-3 shrink-0" />
                      <span>
                        {bullet.split(/(\d+(?:\.\d+)?(?:%|\+| million)|INT8|walk-forward validation)/g)
                          .map((part, i) => i % 2 ? <strong className="font-semibold text-accent" key={i}>{part}</strong> : part)}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </motion.article>
          ))}
        </div>

      </div>
    </section>
  );
}
