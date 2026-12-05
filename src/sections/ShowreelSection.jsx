import { useCallback, useState } from "react";
import { Play } from "lucide-react";
import Reveal from "../components/Reveal.jsx";
import ShowreelViewer from "../components/ShowreelViewer.jsx";
import MediaImage from "../components/MediaImage.jsx";
import { featuredShowreel } from "../data/portfolio.js";

export default function ShowreelSection() {
  const [viewerOpen, setViewerOpen] = useState(false);
  const openViewer = useCallback(() => setViewerOpen(true), []);
  const closeViewer = useCallback(() => setViewerOpen(false), []);

  return (
    <section className="showreel-section section-pad" id="showreel" aria-labelledby="showreel-title">
      <div className="page-shell">
        <div className="section-kicker">
          <span>THE MOVING IMAGE</span>
          <span>A PERSONAL SHOWREEL</span>
        </div>
        <div className="showreel-heading-row">
          <Reveal className="showreel-heading-wrap">
            <p className="showreel-overline">ASHIQ / GRAPHIC DESIGNER</p>
            <h2 className="display-heading showreel-heading" id="showreel-title">
              <span>DESIGN</span>
              <span className="showreel-heading__muted">PORTFOLIO</span>
              <span>PREVIEW<span className="accent">.</span></span>
            </h2>
          </Reveal>
          <Reveal className="showreel-heading-aside" delay={0.12}>
            <span className="showreel-heading-aside__label">PLACEHOLDER PREVIEW</span>
            <p>{featuredShowreel.description}</p>
          </Reveal>
        </div>
      </div>

      <Reveal className="showreel-stage-reveal" variant="media">
        <div className="showreel-stage-wrap">
          <div className="showreel-stage">
            <MediaImage
              className="showreel-stage__poster"
              src={featuredShowreel.thumbnail}
              alt={featuredShowreel.thumbnailAlt}
              fallbackAlt="Showreel poster unavailable"
              loading="lazy"
              decoding="async"
            />
            <div className="showreel-stage__shade" aria-hidden="true" />
            <div className="showreel-stage__topline">
              <span>ASHIQ</span>
              <span>PORTFOLIO / PLACEHOLDER</span>
            </div>
            <button
              className="showreel-play"
              type="button"
              onClick={openViewer}
              aria-label={featuredShowreel.videoUrl
                ? "Open Ashiq's portfolio preview"
                : "Open portfolio placeholder; approved artwork has not been added"}
            >
              <Play size={23} fill="currentColor" strokeWidth={1.2} aria-hidden="true" />
            </button>
            <span className="showreel-stage__play-label">
              {featuredShowreel.videoUrl ? "OPEN PREVIEW" : "ARTWORK PLACEHOLDER"}
            </span>
            <div className="showreel-stage__bottomline">
              <span>GRAPHIC DESIGN / ASHIQ</span>
              <span>APPROVED ARTWORK NOT ADDED</span>
            </div>
          </div>
        </div>
      </Reveal>

      <ShowreelViewer
        isOpen={viewerOpen}
        showreel={featuredShowreel}
        onClose={closeViewer}
      />
    </section>
  );
}
