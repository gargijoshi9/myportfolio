import React, { useState, useEffect } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { FileText, ArrowDown, ArrowUpRight } from "lucide-react";
import resumePdf from "../data/Gargi_Resume.pdf";
import headshotDuotone from "../assets/headshot_duotone.png";

const fullName = "Gargi Joshi";

export default function Hero() {
  const prefersReducedMotion = useReducedMotion();
  const [typedText, setTypedText] = useState("");

  // Typing animation for the name
  useEffect(() => {
    if (prefersReducedMotion) {
      setTypedText(fullName);
      return;
    }

    let index = 0;

    const interval = setInterval(() => {
      index++;
      setTypedText(fullName.slice(0, index));

      if (index >= fullName.length) {
        clearInterval(interval);
      }
    }, 110);

    return () => clearInterval(interval);
  }, [prefersReducedMotion]);

  const scrollToProjects = (e) => {
    e.preventDefault();

    const target = document.querySelector("#projects");

    if (target) {
      window.scrollTo({
        top: target.getBoundingClientRect().top + window.scrollY - 80,
        behavior: prefersReducedMotion ? "auto" : "smooth",
      });
    }
  };

  return (
    <section
      id="hero"
      className="relative w-full min-h-screen bg-hero-bg text-hero-text flex items-center pt-28 pb-20 px-6 md:px-12 lg:px-24 overflow-hidden border-b border-accent/20"
    >
      {/* Background ambient glow */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-radial-[circle_at_center,_var(--color-accent)_0%,_transparent_70%] opacity-20 pointer-events-none"
      />

      {/* Background noise texture */}
      <div
        aria-hidden="true"
        className="absolute inset-0 opacity-[0.025] pointer-events-none"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.65' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)'/%3E%3C/svg%3E")`,
        }}
      />

      <div className="max-w-6xl mx-auto w-full relative z-10 grid grid-cols-1 lg:grid-cols-5 gap-12 lg:gap-16 items-center">
        {/* Left Side Content */}
        <div className="lg:col-span-3 flex flex-col justify-center text-left min-w-0">
          {/* Terminal Input Line */}
          <div className="font-mono text-xs md:text-sm text-hero-rose/65 mb-6 md:mb-8 space-y-1.5">
            <div className="flex items-center space-x-2">
              <span>~/yours-truly</span>
              <span className="opacity-60">•</span>
              <span>zsh</span>
            </div>

            <div className="flex items-center space-x-2 text-hero-rose/90">
              <span>$</span>
              <span>cat gargi.txt</span>
            </div>
          </div>

          {/* Animated Name */}
          <div className="mb-5 leading-none">
            <h1
              aria-label={fullName}
              className="text-[clamp(2.5rem,11vw,4.5rem)] lg:text-[clamp(3.5rem,6.5vw,6rem)] font-heading font-bold tracking-tight text-white flex items-center whitespace-nowrap leading-[1.1] min-h-[1.1em]"
            >
              <span aria-hidden="true">{typedText}</span>

              <motion.span
                aria-hidden="true"
                animate={
                  prefersReducedMotion
                    ? { opacity: 1 }
                    : { opacity: [1, 1, 0, 0, 1] }
                }
                transition={{
                  duration: 1.1,
                  repeat: Infinity,
                  ease: "linear",
                }}
                className="inline-block w-[0.12em] h-[0.9em] bg-hero-rose ml-2 md:ml-3"
              />
            </h1>
          </div>

          {/* Professional Identity */}
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="mb-6"
          >
            <h2 className="font-heading font-medium text-xl sm:text-2xl md:text-[26px] text-hero-rose tracking-tight">
              AI/ML Engineer & Full-Stack Developer
            </h2>
          </motion.div>

          {/* Introduction */}
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.35 }}
            className="max-w-xl mb-7 space-y-3"
          >
            <p className="text-base sm:text-[17px] font-sans leading-[1.8] text-white/90">
              From predicting patterns to building products, I turn machine
              learning into real-world applications.
            </p>

            <p className="text-base sm:text-[17px] font-sans leading-[1.8] text-hero-rose/90">
              Currently pursuing a B.Tech in Information Technology with a minor
              in Finance at PICT Pune.
            </p>
          </motion.div>

          {/* Areas of Interest */}
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.45 }}
            className="font-mono text-xs sm:text-sm text-hero-rose mb-9 flex flex-wrap items-center gap-x-3 gap-y-2"
          >
            <span className="text-hero-rose/70">&gt;</span>

            <span>Machine Learning</span>

            <span className="text-hero-rose/40">/</span>

            <span>Applied AI</span>

            <span className="text-hero-rose/40">/</span>

            <span>Data Science</span>
          </motion.div>

          {/* Primary CTAs */}
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.55 }}
            className="flex flex-wrap items-center gap-3 sm:gap-4"
          >
            <a
              href="#projects"
              onClick={scrollToProjects}
              className="group px-5 sm:px-6 py-3 bg-hero-rose text-hero-bg font-mono text-xs sm:text-sm font-bold rounded-full hover:bg-white transition-colors duration-200 flex items-center gap-2 shadow-md"
            >
              <span>View Projects</span>

              <ArrowDown
                size={15}
                className="motion-safe:group-hover:translate-y-0.5 transition-transform duration-200"
              />
            </a>

            <a
              href={resumePdf}
              download="Gargi_Joshi_Resume.pdf"
              className="group px-5 sm:px-6 py-3 border border-hero-rose/45 bg-transparent text-hero-rose font-mono text-xs sm:text-sm font-semibold rounded-full hover:bg-hero-rose/10 hover:border-hero-rose transition-colors duration-200 flex items-center gap-2"
            >
              <FileText size={15} />
              <span>Resume.pdf</span>
            </a>
          </motion.div>

          {/* Social Links */}
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.7 }}
            className="mt-7 flex flex-wrap items-center gap-5 font-mono text-xs sm:text-sm"
          >
            <a
              href="https://github.com/gargijoshi9"
              target="_blank"
              rel="noopener noreferrer"
              className="group flex items-center gap-1.5 text-hero-rose/75 hover:text-white transition-colors duration-200"
            >
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="currentColor"
                aria-hidden="true"
              >
                <path d="M12 .297C5.37.297 0 5.67 0 12.297c0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61-.546-1.387-1.335-1.756-1.335-1.756-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.418-1.305.762-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23a11.5 11.5 0 0 1 3-.405c1.02.005 2.045.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297 24 5.67 18.627.297 12 .297Z" />
              </svg>

              <span>GitHub</span>

              <ArrowUpRight
                size={13}
                className="opacity-60 motion-safe:group-hover:translate-x-0.5 motion-safe:group-hover:-translate-y-0.5 transition-transform"
              />
            </a>

            <span className="text-hero-rose/25">|</span>

            <a
              href="https://www.linkedin.com/in/gargi-joshi-a9246b331/"
              target="_blank"
              rel="noopener noreferrer"
              className="group flex items-center gap-1.5 text-hero-rose/75 hover:text-white transition-colors duration-200"
            >
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="currentColor"
                aria-hidden="true"
              >
                <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 1 1 0-4.124 2.062 2.062 0 0 1 0 4.124zm1.782 13.019H3.555V9H7.12v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.454C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.225 0z" />
              </svg>

              <span>LinkedIn</span>

              <ArrowUpRight
                size={13}
                className="opacity-60 motion-safe:group-hover:translate-x-0.5 motion-safe:group-hover:-translate-y-0.5 transition-transform"
              />
            </a>
          </motion.div>
        </div>

        {/* Right Side Profile Window */}
        <div className="lg:col-span-2 w-full max-w-md mx-auto min-w-0">
          <motion.div
            initial={
              prefersReducedMotion ? false : { opacity: 0, scale: 0.96, y: 15 }
            }
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="w-full bg-[#2B1418]/65 border border-hero-rose/15 rounded-2xl p-4 sm:p-5 shadow-2xl backdrop-blur-md"
          >
            {/* Mock Window Top Bar */}
            <div className="flex items-center justify-between border-b border-hero-rose/10 pb-4 mb-4 select-none">
              <div aria-hidden="true" className="flex items-center space-x-1.5">
                <div className="w-3 h-3 rounded-full bg-[#ef4444] opacity-80" />

                <div className="w-3 h-3 rounded-full bg-[#eab308] opacity-80" />

                <div className="w-3 h-3 rounded-full bg-[#22c55e] opacity-80" />
              </div>

              <div className="font-mono text-xs text-hero-rose/65">
                ~/gargi/profile.png
              </div>

              <div className="w-12" />
            </div>

            {/* Profile Image */}
            <div className="aspect-square w-full bg-gradient-to-br from-[#3a1418] to-[#1e0a0c] rounded-xl border border-hero-rose/15 relative overflow-hidden mb-5 group">
              <img
                src={headshotDuotone}
                alt="Gargi Joshi"
                fetchPriority="high"
                className="w-full h-full object-cover grayscale contrast-125 brightness-95 group-hover:grayscale-0 motion-safe:group-hover:scale-[1.03] transition-all duration-500 ease-out"
              />

              {/* Subtle Image Overlay */}
              <div className="absolute inset-0 bg-gradient-to-t from-[#2B1418]/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />
            </div>

            {/* Monospace Metadata Table */}
            <dl className="font-mono text-xs space-y-2.5 text-hero-rose/80">
              <div className="flex justify-between items-center gap-3 pb-2 border-b border-hero-rose/10">
                <dt>education</dt>
                <dd className="text-white font-medium text-right">
                  B.Tech IT '28
                </dd>
              </div>

              <div className="flex justify-between items-center gap-3 pb-2 border-b border-hero-rose/10">
                <dt>cgpa</dt>
                <dd className="text-white font-medium">9.42 / 10</dd>
              </div>

              <div className="flex justify-between items-center gap-3 pb-2 border-b border-hero-rose/10">
                <dt>base</dt>
                <dd className="text-white font-medium">Pune, India</dd>
              </div>

              <div className="flex justify-between items-center gap-3 pt-0.5">
                <dt>status</dt>

                <dd className="text-[#4ade80] font-semibold flex items-center gap-2 text-right">
                  {/* Live Status Indicator */}
                  <span
                    aria-hidden="true"
                    className="relative flex h-2 w-2 shrink-0"
                  >
                    <span className="motion-safe:animate-ping absolute inline-flex h-full w-full rounded-full bg-[#4ade80] opacity-60" />

                    <span className="relative inline-flex rounded-full h-2 w-2 bg-[#4ade80]" />
                  </span>

                  <span>open to 2027 internships</span>
                </dd>
              </div>
            </dl>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
