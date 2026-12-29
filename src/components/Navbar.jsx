import { useEffect, useRef, useState } from "react";
import { Menu, X } from "lucide-react";

const sections = ["projects", "experience", "skills", "achievements", "art", "contact"];

export default function Navbar({ activeSection }) {
  const [isOpen, setIsOpen] = useState(false);
  const [active, setActive] = useState("");
  const toggle = useRef(null);
  const nav = useRef(null);

  useEffect(() => {
    if (activeSection) {
      setActive(activeSection);
      return;
    }
    const targets = sections.map(id => document.getElementById(id));
    let frame;
    function update() {
      frame = null;
      const threshold = nav.current.offsetHeight + 60;
      const atEnd = window.scrollY + innerHeight >= document.documentElement.scrollHeight - 2;
      const visible = targets.findLast(el => el.getBoundingClientRect().top <= threshold);
      setActive(atEnd ? "contact" : visible?.id);
    }
    function schedule() {
      frame ??= requestAnimationFrame(update);
    }
    const observer = new ResizeObserver(schedule);
    observer.observe(document.body);
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [activeSection]);

  useEffect(() => {
    if (!isOpen) return;
    function dismiss(event) {
      if (!nav.current.contains(event.target)) setIsOpen(false);
    }
    document.addEventListener("pointerdown", dismiss);
    return () => document.removeEventListener("pointerdown", dismiss);
  }, [isOpen]);

  return (
    <nav ref={nav} aria-label="Main" className="fixed inset-x-0 top-0 z-50 bg-hero-bg text-white border-b border-hero-rose/15 px-page"
      onBlur={e => { if (!e.currentTarget.contains(e.relatedTarget)) setIsOpen(false); }}
      onKeyDown={e => {
        if (isOpen && e.key === "Escape") {
          setIsOpen(false);
          toggle.current.focus();
        }
      }}>
      <div className="max-w-6xl mx-auto flex items-center gap-3 lg:gap-5 h-[calc(var(--spacing-nav)-1px)]">
        <a href="#hero" onClick={() => setIsOpen(false)} className="flex items-center min-h-11 mr-auto font-mono text-lg font-bold tracking-tight">
          gargi<span className="text-hero-rose">.init()</span>
        </a>
        <button ref={toggle} type="button" onClick={() => setIsOpen(!isOpen)}
          aria-label={isOpen ? "Close menu" : "Open menu"} aria-controls="navigation" aria-expanded={isOpen}
          className="lg:hidden grid place-items-center size-11 text-hero-rose">
          {isOpen ? <X /> : <Menu />}
        </button>
        <div id="navigation" className={`${isOpen ? "flex" : "hidden"} absolute inset-x-0 top-full max-h-[calc(100dvh-var(--spacing-nav))] overflow-y-auto bg-hero-bg px-page pb-5 flex-col font-mono text-sm shadow-lg lg:static lg:flex lg:flex-row lg:items-center lg:gap-3 xl:gap-5 lg:p-0 lg:shadow-none`}>
          {sections.map(id => (
            <a key={id} href={`#${id}`} aria-current={active === id ? "location" : undefined}
              onClick={() => setIsOpen(false)}
              className="flex items-center min-h-11 text-hero-rose/85 hover:text-white transition-colors aria-current:text-white aria-current:underline underline-offset-8 decoration-hero-rose">
              /{id}
            </a>
          ))}
          <a href="#contact" onClick={() => setIsOpen(false)}
            className="pill border border-hero-rose text-hero-rose hover:bg-hero-rose hover:text-hero-bg">
            say_hi()
          </a>
        </div>
      </div>
    </nav>
  );
}
