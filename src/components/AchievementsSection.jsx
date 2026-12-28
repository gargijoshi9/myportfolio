import { motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { achievements, certifications } from "../data/achievements";

const cardStyle = "panel lift p-5";

export default function AchievementsSection() {
  return (
    <section id="achievements" className="section-shell">
      <div className="max-w-6xl mx-auto">
        <header className="mb-9">
          <span className="section-label">
            <span aria-hidden="true">04 • </span>/achievements
          </span>
          <h2 className="section-heading">
            Milestones along the <em className="font-serif text-accent">way.</em>
          </h2>
        </header>

        <div className="mb-10">
          <h3 className="font-heading text-2xl font-semibold mb-8">Achievements</h3>
          <ul className="border-l border-cream-border/60 ml-6 md:ml-8">
            {achievements.map(({ title, description, icon: Icon }, index) => (
              <motion.li
                key={title}
                initial={{ opacity: 0, y: 15 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: index * 0.05 }}
                className="relative pl-12 md:pl-16 pb-7 last:pb-0"
              >
                <span className="absolute left-0 -translate-x-1/2 top-1 flex items-center justify-center size-8 md:size-9 bg-cream-surface border border-cream-border rounded-full text-accent shadow-sm">
                  <Icon size={18} aria-hidden="true" />
                </span>
                <div className="pt-0.5 border-b border-cream-border/40 pb-6">
                  <h4 className="text-lg md:text-xl font-heading font-bold">{title}</h4>
                  <p className="text-sm text-text-secondary mt-1">{description}</p>
                </div>
              </motion.li>
            ))}
          </ul>
        </div>

        <h3 className="font-heading text-2xl font-semibold mt-10 mb-4">Certifications</h3>
        <ul className="grid md:grid-cols-2 gap-4">
          {certifications.map(({ title, issuer, date, credentialUrl }) => (
            <li key={title} className={`${cardStyle} flex flex-col`}>
              <span className="font-mono text-xs text-accent">{date}</span>
              <h4 className="font-heading font-bold mt-3 mb-2">{title}</h4>
              <p className="text-sm text-text-secondary mt-auto">{issuer}</p>
              {credentialUrl && (
                <a
                  href={credentialUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`View Credential for ${title}`}
                  className="mt-2 min-h-11 inline-flex items-center gap-1 self-start text-sm font-medium text-accent hover:underline underline-offset-4"
                >
                  View Credential <ArrowUpRight size={16} aria-hidden="true" />
                </a>
              )}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
