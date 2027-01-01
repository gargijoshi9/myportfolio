import { useEffect, useState } from "react";
import { ArrowUp, ArrowUpRight, Check, ChevronDown, Copy, Download, FileText, LoaderCircle, Mail } from "lucide-react";
import { FaGithub, FaLinkedin } from "react-icons/fa";
import resumePdf from "../data/Gargi_Resume.pdf";

const email = "gargijoshi0902@gmail.com";
const profiles = [
  { name: "LinkedIn", icon: FaLinkedin, href: "https://www.linkedin.com/in/gargi-joshi-a9246b331/" },
  { name: "GitHub", icon: FaGithub, href: "https://github.com/gargijoshi9" },
];
const field = "mt-2 w-full rounded-lg border border-hero-rose/50 bg-white/5 px-4 py-3 font-sans text-base text-white placeholder:text-white/50 focus:outline-2 focus:outline-hero-rose";
const action = "inline-flex min-h-11 items-center gap-2 text-sm text-hero-rose transition-colors hover:text-white cursor-pointer";

export default function ContactSection() {
  const [copyStatus, setCopyStatus] = useState(null);
  const [formStatus, setFormStatus] = useState(null);
  const [isResumeOpen, setIsResumeOpen] = useState(false);
  const sending = formStatus === "sending";

  useEffect(() => {
    if (!copyStatus) return;
    const timer = setTimeout(() => setCopyStatus(null), 3000);
    return () => clearTimeout(timer);
  }, [copyStatus]);

  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(email);
      setCopyStatus("Email copied.");
    } catch {
      setCopyStatus("Select the email address to copy it manually.");
    }
  }

  useEffect(() => {
    const viewport = window.visualViewport;
    if (!viewport) return;
    let frame;
    function revealField() {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const field = document.activeElement;
        if (innerWidth > 1024 || viewport.scale !== 1 || !field?.matches("#contact input, #contact textarea")) return;
        const rect = field.getBoundingClientRect();
        const bottom = viewport.offsetTop + viewport.height - 12;
        if (rect.bottom > bottom) {
          window.scrollBy({ top: rect.bottom - bottom, behavior: "instant" });
        }
      });
    }
    viewport.addEventListener("resize", revealField);
    return () => {
      viewport.removeEventListener("resize", revealField);
      cancelAnimationFrame(frame);
    };
  }, []);

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    if (sending) return;
    const formData = new FormData(e.target);

    // Honeypot check
    if (formData.get("botcheck")) {
      setFormStatus("success");
      e.target.reset();
      return;
    }

    setFormStatus("sending");
    formData.append("access_key", "4be24801-1f4a-4f1c-b979-56e282026dac");

    try {
      const response = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        body: formData,
      });
      const data = await response.json();
      if (response.ok && data.success) {
        setFormStatus("success");
        e.target.dispatchEvent(new Event("mochi:delivered"));
        e.target.reset();
      } else {
        setFormStatus("error");
      }
    } catch (err) {
      console.error("Contact form error:", err);
      setFormStatus("error");
    }
  };

  return (
    <section id="contact" data-mochi-anchor="contact" className="bg-hero-bg text-white pt-section pb-7 px-page">
      <div className="max-w-6xl mx-auto">
        <header className="section-header">
          <span className="section-label text-hero-rose">
            <span aria-hidden="true">06 • </span>/contact
          </span>
          <h2 className="section-heading">
            Let's build something <em className="font-serif text-hero-rose">together.</em>
          </h2>
          <p className="max-w-2xl text-hero-rose text-base md:text-lg leading-relaxed">
            Whether it's an internship opportunity, a research collaboration, or a conversation about AI, art or cats, I'd love to hear from you.
          </p>
        </header>

        <div className="grid lg:grid-cols-[3fr_2fr] gap-7 lg:gap-12">
          <form onSubmit={handleFormSubmit} onInput={() => !sending && setFormStatus(null)}
            className="flex flex-col gap-4 font-mono text-sm text-hero-rose">
            <input type="text" name="botcheck" hidden autoComplete="off" />
            <label>Name
              <input name="name" autoComplete="name" required readOnly={sending} className={field} placeholder="Your name" />
            </label>
            <label>Email
              <input type="email" name="email" autoComplete="email" required readOnly={sending} className={field} placeholder="you@example.com" />
            </label>
            <label>Message
              <textarea name="message" required readOnly={sending} rows={4} className={field} placeholder="What's on your mind?" />
            </label>
            <div className="flex flex-wrap items-center gap-4">
              <button type="submit" disabled={sending} className="inline-flex gap-2 items-center rounded-full px-6 py-3 bg-hero-rose text-hero-bg font-semibold hover:bg-white transition-colors cursor-pointer disabled:cursor-wait">
                {sending ? <>Sending… <LoaderCircle size={18} className="animate-spin" /></> : <>Send Message <ArrowUpRight size={18} /></>}
              </button>
              <p role="status" className="font-sans text-white">
                {formStatus === "success" && "Message sent! Thanks for reaching out."}
                {formStatus === "error" && <>Message couldn’t be sent. Try again or <a href={`mailto:${email}`} className="underline">email me directly</a>.</>}
              </p>
            </div>
          </form>

          <div className="flex flex-col gap-3 lg:gap-5">
            <div>
              <div className="flex items-center gap-3 text-hero-rose"><Mail size={20} /> Email</div>
              <div className="flex items-center justify-between gap-2 mt-2">
                <a href={`mailto:${email}`} className="break-all hover:text-hero-rose select-text max-[65rem]:flex max-[65rem]:items-center max-[65rem]:min-h-11">{email}</a>
                <button type="button" onClick={copyEmail} aria-label="Copy email address" title="Copy email address"
                  className="p-3 max-[65rem]:size-11 max-[65rem]:shrink-0 rounded-full bg-white/5 hover:bg-white/15 cursor-pointer text-hero-rose">
                  {copyStatus === "Email copied." ? <Check size={18} /> : <Copy size={18} />}
                </button>
              </div>
              <p role="status" className="text-sm text-hero-rose">{copyStatus}</p>
            </div>
            {profiles.map(({ name, href, icon: Icon }) => (
              <a key={name} href={href} target="_blank" rel="noopener noreferrer"
                className="flex items-center gap-3 min-h-11 hover:text-hero-rose transition-colors">
                <Icon size={20} className="text-hero-rose" /> {name}
                <ArrowUpRight className="ml-auto text-hero-rose" size={18} />
              </a>
            ))}
            <div>
              <div className="flex items-center gap-3"><FileText size={20} className="text-hero-rose" /> Resume.pdf</div>
              <div className="flex flex-wrap gap-x-5 gap-y-1 mt-2">
                <button type="button" className={action} aria-expanded={isResumeOpen} aria-controls="resume-preview"
                  onClick={() => setIsResumeOpen(value => !value)}>
                  {isResumeOpen ? "Hide Resume" : "View Resume"}
                  <ChevronDown size={16} className={isResumeOpen ? "rotate-180" : ""} />
                </button>
                <a className={action} href={resumePdf} download="Gargi_Joshi_Resume.pdf">Download Resume <Download size={16} /></a>
              </div>
            </div>
          </div>
        </div>

        <div id="resume-preview" hidden={!isResumeOpen} className="mt-8">
          {isResumeOpen && (
            <>
              <a href={resumePdf} target="_blank" rel="noopener noreferrer" className={action}>
                Open PDF in a new tab <ArrowUpRight size={16} />
              </a>
              <iframe src={resumePdf} className="w-full h-[75dvh] mt-3 rounded-xl" title="Gargi Joshi Resume Preview" />
            </>
          )}
        </div>

        <footer data-mochi-anchor="footer" className="mt-6 flex flex-col items-end text-right gap-2 md:flex-row md:justify-between md:items-center md:text-left md:gap-5 text-sm text-hero-rose">
          <p>© {new Date().getFullYear()} · Designed &amp; built by Gargi Joshi. Powered by chai and curiosity.</p>
          <a href="#hero" className={`${action} shrink-0`}><ArrowUp size={16} /> Back to top</a>
        </footer>
      </div>
    </section>
  );
}
