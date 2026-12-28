import { useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { experiences } from "../data/experience";

const count = experiences.length;
const wrap = index => (index + count) % count;
const number = value => String(value).padStart(2, "0");
const ease = [0.22, 0.72, 0.24, 1];

function ExperienceCard({ item, index, depth, leaving, reduced, onSelect }) {
  const active = depth === 0;
  const layer = Math.min(depth, 2);
  const x = `${-5 * layer}%`;
  const y = `${-3.2 * layer}%`;
  const exit = leaving && !reduced;
  const content = (
    <motion.div className="flex h-full flex-col gap-4 sm:gap-5" inert={!active}
      aria-hidden={!active} initial={false} animate={{ opacity: active ? 1 : 0 }}
      transition={{ duration: reduced ? 0 : 0.18, delay: active && !reduced ? 0.16 : 0 }}>
      <header>
        <div className="flex justify-between gap-2 font-mono text-[11px] sm:text-xs text-accent">
          <span>{item.category}</span>
          <span className="shrink-0">{number(index + 1)} / {number(count)}</span>
        </div>
        <p className="mt-4 font-heading font-semibold text-accent">{item.company}</p>
        <h3 className="font-heading text-2xl sm:text-3xl font-bold tracking-tight leading-tight">{item.role}</h3>
        <p className="mt-2 text-xs font-mono text-text-secondary">
          {item.duration}{item.location && ` · ${item.location}`}
        </p>
      </header>
      <p className="text-[15px] sm:text-base leading-relaxed">{item.introduction}</p>
      <ul className="list-disc pl-4 space-y-1.5 text-sm leading-relaxed marker:text-accent">
        {item.bullets.map(bullet => <li key={bullet}>{bullet}</li>)}
      </ul>
      <dl className={`grid grid-cols-2 gap-x-3 gap-y-4 my-auto ${item.metrics.length === 3 ? "sm:grid-cols-3" : ""}`}>
        {item.metrics.map(({ value, label }) => (
          <div key={label} className="flex flex-col-reverse justify-end gap-1">
            <dt className="text-xs sm:text-sm text-text-secondary">{label}</dt>
            <dd className="font-serif italic text-2xl min-[375px]:text-3xl sm:text-4xl text-hero-bg">{value}</dd>
          </div>
        ))}
      </dl>
      <ul className="flex flex-wrap gap-1.5">
        {item.technologies.map(tool => (
          <li key={tool} className="bg-hero-bg/5 text-accent font-mono text-[11px] rounded-lg px-2 py-1">{tool}</li>
        ))}
      </ul>
    </motion.div>
  );

  // Lower the outgoing card behind the deck while it is transparent.
  const zIndex = count - depth;
  return (
    <motion.article initial={false}
      className="col-start-1 row-start-1 min-w-0 relative origin-top-left rounded-[20px] p-4 sm:p-8 shadow-panel"
      style={{ backgroundColor: item.cardColor }}
      animate={{
        x: exit ? [null, "1%", x] : x,
        y: exit ? [null, "3%", y] : y,
        scale: 1 - layer * 0.05,
        opacity: exit ? [null, 0, 1] : 1,
        zIndex: exit ? [count + 1, count + 1, zIndex, zIndex] : zIndex,
      }}
      transition={reduced ? { duration: 0 } : {
        duration: 0.54, ease, times: exit ? [0, 0.42, 1] : undefined,
        zIndex: exit ? { duration: 0.54, times: [0, 0.41, 0.42, 1] } : { duration: 0 },
      }}>
      {content}
      {!active && (
        <button type="button" className="absolute inset-0 rounded-[20px] focus-visible:outline-white"
          tabIndex={-1} aria-label={`Show ${item.shortCompanyName}`} onClick={onSelect} />
      )}
    </motion.article>
  );
}

export default function ExperienceSection() {
  const [{ active, previous }, setSelection] = useState({ active: 0, previous: null });
  const reduced = useReducedMotion();
  const touch = useRef(null);
  const selector = useRef(null);

  function select(index) {
    setSelection(current => current.active === index ? current : { active: index, previous: current.active });
  }

  function navigate(event) {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    const inList = selector.current.contains(event.target);
    const keys = { ArrowLeft: -1, ArrowRight: 1, ...(inList && { ArrowUp: -1, ArrowDown: 1 }) };
    const step = keys[event.key];
    if (!step) return;
    event.preventDefault();
    const index = wrap(active + step);
    select(index);
    if (inList) selector.current.children[index].focus();
  }

  function swipe(event) {
    const start = touch.current;
    touch.current = null;
    if (!start) return;
    const end = event.changedTouches[0];
    const dx = end.clientX - start.clientX;
    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(end.clientY - start.clientY) * 1.4) {
      select(wrap(active - Math.sign(dx)));
    }
  }

  return (
    <section id="experience" aria-labelledby="experience-heading" onKeyDown={navigate}
      className="relative max-[94rem]:z-41 mt-section bg-hero-bg text-cream-bg px-page py-12 lg:py-20">
      <div className="max-w-6xl mx-auto grid lg:grid-cols-[39%_1fr] gap-5 lg:gap-10 items-center">
        <div>
          <span className="section-label text-hero-rose"><span aria-hidden="true">02 • </span>/experience</span>
          <h2 id="experience-heading" className="section-heading lg:text-[clamp(2.75rem,3.85vw,3.5rem)]">
            Where I've<br /><em className="font-serif text-hero-rose">actually</em> worked.
          </h2>
          <p className="max-w-md text-cream-bg/85 leading-relaxed">
            From researching sustainable AI to building healthcare platforms and contributing to open source.
          </p>
          <div ref={selector} role="group" aria-label="Organizations" className="mt-5 lg:mt-9 max-w-md">
            {experiences.map((item, index) => (
              <button key={item.id} type="button" aria-pressed={active === index}
                onClick={() => select(index)}
                className="flex w-full min-h-11 lg:min-h-14 gap-3 items-center text-left text-hero-rose/85 hover:text-white aria-pressed:text-cream-bg transition-colors">
                <span className="font-mono text-xs text-hero-rose">{number(index + 1)}</span>
                <span className={`font-heading lg:text-lg motion-safe:transition-transform ${active === index
                  ? "font-semibold translate-x-1" : "hover:translate-x-1"}`}>{item.shortCompanyName}</span>
                {active === index && (
                  <motion.span initial={reduced ? false : { x: -6 }} animate={{ x: 0 }} className="text-hero-rose shrink-0">
                    <ArrowRight size={18} />
                  </motion.span>
                )}
                <span className="ml-auto hidden sm:block font-mono text-xs text-hero-rose">{item.duration.slice(-4)}</span>
              </button>
            ))}
          </div>
        </div>
        <div className="min-w-0 text-text-primary">
          <div className="grid pl-[9.2%] pt-16 sm:pt-12 touch-pan-y"
            onTouchStart={event => { touch.current = event.touches.length === 1 ? event.touches[0] : null; }}
            onTouchEnd={swipe} onTouchCancel={() => { touch.current = null; }}>
            {experiences.map((item, index) => (
              <ExperienceCard key={item.id} item={item} index={index} depth={wrap(index - active)}
                leaving={index === previous} reduced={reduced} onSelect={() => select(index)} />
            ))}
          </div>
          <div className="mt-3 flex justify-end gap-2 text-hero-rose">
            <span className="sr-only" aria-live="polite">{experiences[active].company}, {experiences[active].role}</span>
            {[-1, 1].map(step => (
              <button key={step} type="button" aria-label={step < 0 ? "Previous experience" : "Next experience"}
                onClick={() => select(wrap(active + step))}
                className="grid size-11 place-items-center rounded-full hover:bg-white/10 hover:text-white transition-colors">
                {step < 0 ? <ArrowLeft /> : <ArrowRight />}
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
