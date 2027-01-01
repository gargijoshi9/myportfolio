import { motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight, GraduationCap, Trophy } from "lucide-react";
import { achievements, certifications } from "../data/achievements";

const heading = "flex items-center gap-2.5 mb-5 font-heading text-2xl font-semibold";
const titleStyle = "font-heading text-[17px] font-semibold leading-snug";
const highlightStyle = "font-medium text-accent";

function Certification({ credential }) {
  const { title, issuer, date, credentialUrl } = credential;
  const linked = /^https?:\/\//i.test(credentialUrl) && URL.canParse(credentialUrl);
  const details = (
    <div>
      <h4 className={`${titleStyle} transition-colors group-hover:text-accent group-focus-visible:text-accent`}>
        {title}
      </h4>
      <p className="mt-1 text-sm text-text-secondary">
        {issuer} · <span className="whitespace-nowrap font-mono text-xs">{date}</span>
      </p>
    </div>
  );

  return linked ? (
    <a href={credentialUrl} target="_blank" rel="noopener noreferrer"
      className="group flex min-h-11 items-start justify-between gap-4">
      {details}
      <ArrowUpRight size={17} aria-hidden="true"
        className="mt-1 shrink-0 text-accent motion-safe:transition-transform motion-safe:group-hover:translate-x-0.5 motion-safe:group-hover:-translate-y-0.5" />
      <span className="sr-only">Opens in a new tab</span>
    </a>
  ) : details;
}

export default function AchievementsSection() {
  const reduced = useReducedMotion();
  return (
    <section id="achievements" data-mochi-anchor="achievements" className="section-shell relative max-[94rem]:z-41 bg-cream-bg">
      <div className="max-w-6xl mx-auto">
        <header className="section-header">
          <span className="section-label">
            <span aria-hidden="true">04 • </span>/achievements
          </span>
          <h2 className="section-heading">
            A few <em className="font-serif text-accent">milestones.</em>
          </h2>
        </header>

        <motion.div initial={reduced ? false : { opacity: 0, y: 8 }}
          whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
          transition={{ duration: reduced ? 0 : 0.32 }}
          className="grid items-start gap-y-8 md:grid-cols-2 md:gap-x-10 lg:gap-x-16 xl:gap-x-20">
          <div>
            <h3 className={heading}>
              <Trophy size={21} className="text-accent" aria-hidden="true" /> Achievements
            </h3>
            <ol className="space-y-5">
              {achievements.map(({ title, result, description, highlight }, index) => (
                <li key={title} className="flex gap-3">
                  <span aria-hidden="true" className="mt-1 font-mono text-xs text-accent">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <div>
                    <h4 className={titleStyle}>{title}</h4>
                    <p className="mt-1 text-sm text-text-secondary">
                      <span className={highlight === "result" ? highlightStyle : undefined}>{result}</span>
                      {" · "}
                      <span className={highlight === "description" ? highlightStyle : undefined}>{description}</span>
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
          <div>
            <h3 className={heading}>
              <GraduationCap size={23} className="text-accent" aria-hidden="true" /> Certifications
            </h3>
            <ul className="space-y-5">
              {certifications.map(credential => (
                <li key={credential.title}><Certification credential={credential} /></li>
              ))}
            </ul>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
