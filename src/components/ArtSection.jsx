import { Suspense, lazy, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight, Maximize2 } from "lucide-react";
import { Link } from "react-router-dom";
import { paintings } from "../data/paintings";
import "../styles/art.css";

const ArtLightbox = lazy(() => import("./ArtLightbox"));

const featured = paintings
  .filter(piece => piece.featured)
  .sort((a, b) => (a.scrapbookOrder ?? Infinity) - (b.scrapbookOrder ?? Infinity))
  .slice(0, 6);

export default function ArtSection() {
  const [index, setIndex] = useState(null);
  const reduced = useReducedMotion();

  return (
    <section id="art" data-mochi-anchor="art" className="section-shell relative max-[94rem]:z-41 bg-cream-bg">
      <div className="max-w-6xl mx-auto">
        <header className="section-header">
          <span className="section-label">
            <span aria-hidden="true">05 • </span>/art
          </span>
          <h2 className="section-heading">
            When the laptop closes, the <em className="font-serif text-accent">canvas</em> opens.
          </h2>
          <p className="text-text-secondary text-sm md:text-base max-md:max-w-[60%]">
            Somewhere between debugging and deadlines, I still find time to draw.
          </p>
        </header>

        <div className="scrapbook">
          {featured.map((piece, i) => (
            <motion.div key={piece.id} className="print-slot"
              initial={reduced ? false : { opacity: 0, y: 20, rotate: -(piece.rotation ?? 0) }}
              whileInView={{ opacity: 1, y: 0, rotate: 0 }}
              viewport={{ once: true }}
              transition={{ duration: reduced ? 0 : 0.32, delay: reduced ? 0 : i * 0.08 }}>
              <button type="button" aria-haspopup="dialog" aria-label={`View ${piece.title || piece.alt}`}
                className="art-print" data-decoration={piece.decoration}
                style={{ "--angle": `${piece.rotation ?? 0}deg`, "--ratio": piece.width / piece.height }}
                onClick={event => {
                  event.currentTarget.focus({ preventScroll: true });
                  setIndex(i);
                }}>
                <img src={piece.image} alt={piece.alt} width={piece.width} height={piece.height}
                  loading="lazy" decoding="async" className="w-full h-auto" />
                <span className="print-caption">{piece.title}
                  {piece.year && <small className="ml-2 text-text-secondary">{piece.year}</small>}
                </span>
                <Maximize2 aria-hidden="true" className="art-expand" />
              </button>
            </motion.div>
          ))}
        </div>
        <div className="text-center mt-8">
          <Link to="/gallery" className="pill bg-accent text-cream-bg hover:bg-accent-hover">
            View All Artwork <ArrowUpRight size={16} aria-hidden="true" />
          </Link>
        </div>
      </div>
      {index !== null && (
        <Suspense fallback={null}>
          <ArtLightbox items={featured} initialIndex={index} onClose={() => setIndex(null)} />
        </Suspense>
      )}
    </section>
  );
}
