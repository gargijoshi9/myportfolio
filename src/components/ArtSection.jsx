import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowLeft, ArrowRight, Maximize2, X } from "lucide-react";
import { paintings } from "../data/paintings";

const control = "grid size-11 shrink-0 place-items-center rounded-full bg-cream-bg text-accent hover:bg-hero-rose cursor-pointer";

export default function ArtSection() {
  const dialog = useRef(null);
  const [index, setIndex] = useState(null);
  const active = paintings[index];
  const open = index !== null;
  const reduced = useReducedMotion();

  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [open]);

  function move(step) {
    setIndex(current => (current + step + paintings.length) % paintings.length);
  }

  return (
    <section id="art" className="py-20 px-6 md:px-12 bg-cream-bg border-t border-cream-border">
      <div className="max-w-6xl mx-auto">
        <header className="mb-10">
          <span className="font-mono text-xs tracking-widest text-accent">
            <span aria-hidden="true">05 • </span>/art
          </span>
          <h2 className="text-3xl md:text-5xl font-heading font-bold mt-2 mb-4 tracking-tight leading-tight">
            When the laptop closes, the <em className="font-serif text-accent">canvas</em> opens.
          </h2>
          <p className="text-text-secondary text-sm md:text-base">
            Somewhere between debugging and deadlines, I still find time to draw.
          </p>
        </header>

        <div className="grid grid-cols-1 sm:grid-cols-[1fr_1fr_2.125fr] gap-4 md:gap-6 items-start">
          {paintings.map((piece, i) => (
            <motion.button
              key={piece.title}
              type="button"
              aria-label={`View ${piece.title}, ${piece.label}`}
              aria-haspopup="dialog"
              initial={reduced ? false : { opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.45, delay: i * 0.07 }}
              onClick={() => {
                setIndex(i);
                dialog.current.showModal();
              }}
              className="group relative cursor-zoom-in text-left rounded-2xl overflow-hidden bg-cream-surface shadow-sm sm:first:col-span-2 sm:nth-2:row-span-2 sm:nth-2:self-center focus-visible:outline-accent"
            >
              <span className="block overflow-hidden">
                <img src={piece.image} alt={piece.alt} width={piece.width} height={piece.height}
                  loading="lazy" decoding="async"
                  className="w-full h-auto motion-safe:transition-transform duration-500 motion-safe:group-hover:scale-[1.035]" />
              </span>
              <span className="block p-4 sm:absolute sm:inset-x-0 sm:bottom-0 sm:bg-linear-to-t sm:from-hero-bg sm:via-hero-bg/85 sm:to-transparent sm:text-white sm:pt-12 sm:[@media(hover:hover)]:opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 motion-safe:transition-opacity">
                <span className="block font-mono text-xs">{piece.label}</span>
                <span className="block font-heading font-bold text-lg mt-1">{piece.title}</span>
              </span>
              <Maximize2 aria-hidden="true" size={32} className="absolute right-3 top-3 rounded-full bg-cream-bg/90 p-2 text-accent" />
            </motion.button>
          ))}
        </div>
      </div>

      <dialog ref={dialog} aria-label="Artwork viewer"
        className="m-auto bg-transparent text-white backdrop:bg-hero-bg/95 backdrop:backdrop-blur-md"
        onClose={() => setIndex(null)}
        onClick={event => {
          if (event.target === event.currentTarget) dialog.current.close();
        }}
        onKeyDown={event => {
          if (event.key === "ArrowLeft") move(-1);
          if (event.key === "ArrowRight") move(1);
        }}
      >
        <button type="button" aria-label="Close gallery" onClick={() => dialog.current.close()}
          className={`${control} fixed top-4 right-4 z-10`}><X /></button>
        {active && (
          <figure className="w-[90vw] max-w-4xl" aria-live="polite">
            <img key={active.image} src={active.large} alt={active.alt}
              className="mx-auto max-h-[62dvh] max-w-full object-contain rounded-xl" />
            <figcaption className="flex items-center justify-between gap-3 mt-4 text-center">
              <button type="button" className={control} aria-label="Previous artwork" onClick={() => move(-1)}><ArrowLeft /></button>
              <div>
                <p className="font-mono text-xs text-hero-rose">{index + 1} / {paintings.length} · {active.label}</p>
                <h3 className="font-heading text-xl font-bold my-1">{active.title}</h3>
                <p className="text-sm">{active.caption}</p>
              </div>
              <button type="button" className={control} aria-label="Next artwork" onClick={() => move(1)}><ArrowRight /></button>
            </figcaption>
          </figure>
        )}
      </dialog>
    </section>
  );
}
