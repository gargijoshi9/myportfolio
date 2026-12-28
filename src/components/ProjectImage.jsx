import { useState } from "react";
import {
  Radar, Activity, Pill, Files, Network, ShoppingCart, ScanLine,
  ChartLine, Orbit, Atom, Moon, Film, Leaf, Languages,
} from "lucide-react";

const icons = {
  muleradar: Radar, "glucose-forecasting": Activity, medimitra: Pill,
  "msme-360": Files, "nexus-ops": Network, "shoppilot-ai": ShoppingCart,
  vigil: ScanLine, metricwatch: ChartLine, exoscope: Orbit, quantumlab: Atom,
  "zippto-night-owl": Moon, cinematch: Film, "carbon-emission-tracking-system": Leaf,
  orange: Languages,
};

// Local paths are relative to public/ so they also work under Vite's Pages base.
export default function ProjectImage({ project, src = project.coverImage, alt = project.coverImageAlt, eager }) {
  const [failed, setFailed] = useState(null);
  const Icon = icons[project.slug] ?? Files;
  const zoom = "motion-safe:transition-transform duration-300 motion-safe:group-hover:scale-[1.025]";
  return (
    <div className="group aspect-video overflow-hidden rounded-xl grid place-items-center"
      style={{ backgroundColor: project.placeholderColor }}>
      {src && failed !== src ? (
        <img src={/^(https?:|\/)/.test(src) ? src : import.meta.env.BASE_URL + src}
          alt={alt || project.title} loading={eager ? "eager" : "lazy"}
          onError={() => setFailed(src)} className={`size-full min-h-0 object-contain ${zoom}`} />
      ) : (
        <div aria-hidden="true" className={`grid justify-items-center gap-2 px-3 text-center text-hero-bg/75 font-mono text-sm ${zoom}`}>
          <Icon size={eager ? 64 : 40} strokeWidth={1.5} />
          {project.title}
        </div>
      )}
    </div>
  );
}
