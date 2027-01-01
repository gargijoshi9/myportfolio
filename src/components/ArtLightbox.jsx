import { useLayoutEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowLeft, ArrowRight, X } from "lucide-react";

const control = "grid size-11 shrink-0 place-items-center rounded-full bg-cream-bg text-accent hover:bg-hero-rose focus-visible:outline-white";
const number = n => String(n).padStart(2, "0");

export default function ArtLightbox({ items, initialIndex, onClose }) {
  const dialog = useRef(null);
  const touch = useRef(null);
  const [index, setIndex] = useState(initialIndex);
  const piece = items[index];
  const reduced = useReducedMotion();

  useLayoutEffect(() => {
    const node = dialog.current;
    const root = document.documentElement;
    const overflow = root.style.overflow;
    const top = window.scrollY;
    root.style.overflow = "hidden";
    node.showModal();
    return () => {
      node.close();
      root.style.overflow = overflow;
      window.scrollTo({ top, behavior: "instant" });
    };
  }, []);

  function move(step) {
    setIndex(current => (current + step + items.length) % items.length);
  }

  function handleKey(event) {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.key === "ArrowLeft") move(-1);
    if (event.key === "ArrowRight") move(1);
    if (event.key !== "Tab") return;
    const buttons = dialog.current.querySelectorAll("button");
    const first = buttons[0];
    const last = buttons[buttons.length - 1];
    if (event.target === (event.shiftKey ? first : last)) {
      event.preventDefault();
      (event.shiftKey ? last : first).focus();
    }
  }

  function swipe(event) {
    const start = touch.current;
    touch.current = null;
    if (!start) return;
    const end = event.changedTouches[0];
    const dx = end.clientX - start.clientX;
    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(end.clientY - start.clientY) * 1.4) {
      move(-Math.sign(dx));
    }
  }

  return (
    <dialog ref={dialog} aria-label="Artwork viewer" className="art-lightbox"
      onCancel={event => { event.preventDefault(); onClose(); }}
      onClick={event => { if (event.target === event.currentTarget) onClose(); }}
      onKeyDown={handleKey}
      onTouchStart={event => { touch.current = event.touches.length === 1 ? event.touches[0] : null; }}
      onTouchCancel={() => { touch.current = null; }} onTouchEnd={swipe}>
      <button type="button" className={`${control} justify-self-end`} aria-label="Close artwork" onClick={onClose}>
        <X />
      </button>
      <motion.img key={piece.id} src={piece.large || piece.image} alt={piece.alt}
        initial={reduced ? false : { opacity: 0, scale: 0.98 }}
        animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.22 }}
        className="place-self-center max-w-full max-h-full min-h-0 object-contain" />
      <div className="w-full max-w-3xl justify-self-center flex items-center justify-between gap-3">
        {items.length > 1 && <button type="button" className={control} aria-label="Previous artwork" onClick={() => move(-1)}><ArrowLeft /></button>}
        <div className="text-center mx-auto" aria-live="polite" aria-atomic="true">
          <p className="font-mono text-xs text-hero-rose">
            {[`${number(index + 1)} / ${number(items.length)}`, piece.label, piece.year].filter(Boolean).join(" · ")}
          </p>
          {piece.title && <h2 className="font-heading text-lg sm:text-xl font-bold my-1">{piece.title}</h2>}
          {piece.caption && <p className="text-sm">{piece.caption}</p>}
        </div>
        {items.length > 1 && <button type="button" className={control} aria-label="Next artwork" onClick={() => move(1)}><ArrowRight /></button>}
      </div>
    </dialog>
  );
}
