import { useState } from "react";
import { Link } from "react-router-dom";
import { Maximize2 } from "lucide-react";
import { paintings } from "../data/paintings";
import ArtLightbox from "../components/ArtLightbox";
import "../styles/art.css";

export default function ArtGallery() {
  const [index, setIndex] = useState(null);
  return (
    <div className="relative max-[94rem]:z-41 bg-cream-bg px-page pt-[calc(var(--spacing-nav)+2rem)] pb-section">
      <div className="max-w-6xl mx-auto">
        <Link to="/art" className="section-label hover:underline">← Back to Art</Link>
        <header className="section-header">
          <h1 className="section-heading">Beyond the <em className="font-serif text-accent">code.</em></h1>
          <p className="section-copy">A little collection of things I've drawn, painted and imagined.</p>
        </header>
        <div className="art-masonry">
          {paintings.map((piece, i) => (
            <button key={piece.id} type="button" aria-haspopup="dialog"
              aria-label={`View ${piece.title || piece.alt}`}
              onClick={event => {
                event.currentTarget.focus({ preventScroll: true });
                setIndex(i);
              }}>
              <img src={piece.image} alt={piece.alt} width={piece.width} height={piece.height}
                loading="lazy" decoding="async" className="w-full h-auto" />
              {(piece.title || piece.label) && (
                <span className="gallery-caption">
                  <span className="block font-heading font-semibold leading-tight">{piece.title}</span>
                  <span className="block font-mono text-[11px] mt-1">{piece.label}</span>
                </span>
              )}
              <Maximize2 aria-hidden="true" className="art-expand" />
            </button>
          ))}
        </div>
      </div>
      {index !== null && <ArtLightbox items={paintings} initialIndex={index} onClose={() => setIndex(null)} />}
    </div>
  );
}
