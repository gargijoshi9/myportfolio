import { motion } from "framer-motion";
import { ExternalLink, Lock, Trophy } from "lucide-react";
import { FaGithub } from "react-icons/fa";

export default function ProjectCard({ project, isFeatured }) {
  const { id, title, subtitle, type, problem, myMove, outcome, description,
    stack, liveUrl, githubUrl, isInProgress, isPrivate, badge } = project;

  return (
    <motion.article
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.35 }}
      className={`panel lift flex flex-col wrap-anywhere ${isFeatured ? "p-5 lg:p-7" : "p-5 bg-cream-surface/60"}`}
    >
      <div className="flex flex-wrap items-center gap-2 font-mono text-xs text-text-secondary">
        <span>/{id} • {type}</span>
        {isInProgress && <span className="tag inline-flex items-center gap-1.5"><span className="size-1.5 rounded-full bg-accent" />Ongoing</span>}
        {isPrivate && <span className="tag inline-flex items-center gap-1.5"><Lock size={12} />private repo</span>}
      </div>
      <h3 className="mt-3 text-project font-heading font-bold tracking-tight leading-tight">{title}</h3>
      {subtitle && <p className="mt-1 text-copy text-text-secondary">{subtitle}</p>}
      {badge && (
        <p className="flex items-center gap-2 mt-3 text-accent text-sm font-semibold">
          <Trophy size={16} className="shrink-0" />{badge}
        </p>
      )}

      {isFeatured ? (
        <dl className="my-5 grid gap-y-3 gap-x-4 lg:grid-cols-[auto_1fr] text-copy leading-relaxed">
          {[["Challenge", problem], ["Built", myMove], ["Impact", outcome]].map(([label, value]) => (
            <div key={label} className="lg:contents">
              <dt className="font-mono text-xs font-bold tracking-wide text-accent uppercase lg:pt-1">{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
      ) : (
        <p className="my-4 text-base leading-relaxed whitespace-pre-line">{description}</p>
      )}

      <ul className="mt-auto flex flex-wrap gap-1.5">
        {stack?.map(tag => <li key={tag} className="tag">{tag}</li>)}
      </ul>
      {(liveUrl || (githubUrl && !isPrivate)) && (
        <div className="flex flex-wrap gap-x-5 mt-3">
          {[[liveUrl, "Live Demo", ExternalLink], [!isPrivate && githubUrl, "GitHub", FaGithub]].map(([url, label, Icon]) =>
            url && <a key={label} href={url} target="_blank" rel="noopener noreferrer"
              aria-label={`${label} for ${title}`}
              className="inline-flex items-center min-h-11 gap-2 text-accent font-mono text-sm font-bold hover:underline underline-offset-4">
              <Icon size={16} />{label}
            </a>
          )}
        </div>
      )}
    </motion.article>
  );
}
