import { useState } from "react";
import {
  Radar, Activity, Pill, Files, Network, ShoppingCart, ScanLine,
  ChartLine, Orbit, Atom, Moon, Film, Leaf, Languages,
} from "lucide-react";

import muleradarImg from "../assets/Project/Landing_page_muleradar.png";
import medimitraImg from "../assets/Project/Medimirta.png";
import msme360Img from "../assets/Project/MSME360.png";
import nexusOpsImg from "../assets/Project/NexusOps.png";
import shoppilotImg from "../assets/Project/landing_page_shoppoilt.jpg";
import vigilImg from "../assets/Project/VIGIL.png";
import metricwatchImg from "../assets/Project/metric watch.png";
import exoscopeImg from "../assets/Project/exoscope.png";
import quantumlabImg from "../assets/Project/QuantumLabs.png";
import zipptoImg from "../assets/Project/ZipptoNightOwl.png";
import cinematchImg from "../assets/Project/cinematch.png";
import orangeImg from "../assets/Project/orange.png";

const icons = {
  muleradar: Radar, "glucose-forecasting": Activity, medimitra: Pill,
  "msme-360": Files, "nexus-ops": Network, "shoppilot-ai": ShoppingCart,
  vigil: ScanLine, metricwatch: ChartLine, exoscope: Orbit, quantumlab: Atom,
  "zippto-night-owl": Moon, cinematch: Film, "carbon-emission-tracking-system": Leaf,
  orange: Languages,
};

const coverImages = {
  muleradar: { src: muleradarImg, alt: "MuleRadar landing page screenshot" },
  medimitra: { src: medimitraImg, alt: "MediMitra application screenshot" },
  "msme-360": { src: msme360Img, alt: "MSME-360 platform screenshot" },
  "nexus-ops": { src: nexusOpsImg, alt: "Nexus Ops enterprise portal screenshot" },
  "shoppilot-ai": { src: shoppilotImg, alt: "ShopPilot AI landing page screenshot" },
  vigil: { src: vigilImg, alt: "VIGIL chest X-ray prioritization interface screenshot" },
  metricwatch: { src: metricwatchImg, alt: "MetricWatch anomaly detection dashboard screenshot" },
  exoscope: { src: exoscopeImg, alt: "ExoScope exoplanet detection dashboard screenshot" },
  quantumlab: { src: quantumlabImg, alt: "QuantumLab quantum learning platform screenshot" },
  "zippto-night-owl": { src: zipptoImg, alt: "Zippto Night Owl analytics dashboard screenshot" },
  cinematch: { src: cinematchImg, alt: "CineMatch movie recommender interface screenshot" },
  orange: { src: orangeImg, alt: "Orange accessible language learning app screenshot" },
};

// Local paths are relative to public/ so they also work under Vite's Pages base.
export default function ProjectImage({ project, src, alt, eager }) {
  const fallback = coverImages[project.slug];
  const resolvedSrc = src ?? project.coverImage ?? fallback?.src;
  const resolvedAlt = alt ?? project.coverImageAlt ?? fallback?.alt ?? project.title;
  const [failed, setFailed] = useState(null);
  const Icon = icons[project.slug] ?? Files;
  const zoom = "motion-safe:transition-transform duration-300 motion-safe:group-hover:scale-[1.025]";
  return (
    <div className="group aspect-video overflow-hidden rounded-xl grid place-items-center"
      style={{ backgroundColor: project.placeholderColor }}>
      {resolvedSrc && failed !== resolvedSrc ? (
        <img src={/^(https?:|\/|data:)/.test(resolvedSrc) ? resolvedSrc : import.meta.env.BASE_URL + resolvedSrc}
          alt={resolvedAlt} loading={eager ? "eager" : "lazy"}
          onError={() => setFailed(resolvedSrc)} className={`size-full min-h-0 object-contain ${zoom}`} />
      ) : (
        <div aria-hidden="true" className={`grid justify-items-center gap-2 px-3 text-center text-hero-bg/75 font-mono text-sm ${zoom}`}>
          <Icon size={eager ? 64 : 40} strokeWidth={1.5} />
          {project.title}
        </div>
      )}
    </div>
  );
}
