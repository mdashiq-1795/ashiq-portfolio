import { useRef, useState } from "react";
import { motion, useInView, useReducedMotion } from "framer-motion";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { siFreepik } from "simple-icons";
import { creativeTools } from "../data/portfolio.js";
import Reveal from "../components/Reveal.jsx";

function ToolLogo({ tool }) {
  if (tool.icon === "freepik") {
    return (
      <svg viewBox="0 0 24 24" role="img" aria-label={`${tool.name} logo`}>
        <path fill={`#${siFreepik.hex}`} d={siFreepik.path} />
      </svg>
    );
  }

  return <img src={tool.logo} alt={`${tool.name} logo`} decoding="async" />;
}

function ToolTile({ tool, index, reduceMotion }) {
  return (
    <motion.article
      className={`tools-showcase__tile tools-showcase__tile--${tool.id}`}
      style={{ "--tool-accent": tool.accent }}
      role="listitem"
      whileHover={reduceMotion ? undefined : { y: -8, rotate: index % 2 ? 1.5 : -1.5, scale: 1.025 }}
      transition={{ type: "spring", stiffness: 280, damping: 20 }}
    >
      <span className="tools-showcase__logo">
        <ToolLogo tool={tool} />
      </span>
      <span className="tools-showcase__name">{tool.name}</span>
      <span className="tools-showcase__index">{String(index + 1).padStart(2, "0")}</span>
    </motion.article>
  );
}

export default function ToolsSection() {
  const showcaseRef = useRef(null);
  const [direction, setDirection] = useState("normal");
  const isInView = useInView(showcaseRef, { once: true, amount: 0.2 });
  const reduceMotion = useReducedMotion();

  const moveTools = (side) => {
    const viewport = showcaseRef.current?.querySelector(".tools-showcase__viewport");
    const direction = side === "left" ? "reverse" : "normal";
    setDirection(direction);

    if (window.matchMedia("(max-width: 760px)").matches || reduceMotion) {
      viewport?.scrollBy({
        left: side === "left" ? -220 : 220,
        behavior: reduceMotion ? "auto" : "smooth",
      });
    }
  };

  return (
    <section
      className={`tools-section tools-showcase section-pad${isInView ? " is-in-view" : ""}${reduceMotion ? " is-reduced-motion" : ""}`}
      id="tools"
      aria-labelledby="tools-title"
    >
      <div className="page-shell">
        <div className="tools-section__heading tools-showcase__heading">
          <Reveal className="tools-section__title">
            <p>THE CREATIVE TOOLKIT</p>
            <h2 id="tools-title">
              IDEAS INTO
              <br />
              <span>VISUALS.</span>
            </h2>
          </Reveal>
          <Reveal className="tools-section__intro" delay={0.1}>
            <p>A moving collection of tools for shaping concepts, colour and form.</p>
          </Reveal>
        </div>

        <div className="tools-showcase__frame" ref={showcaseRef}>
          <div className="tools-showcase__controls" role="group" aria-label="Tool showcase navigation">
            <motion.button
              type="button"
              aria-label="Move tools left"
              onClick={() => moveTools("left")}
              whileHover={reduceMotion ? undefined : { y: -2 }}
              whileTap={reduceMotion ? undefined : { scale: 0.92 }}
            >
              <ArrowLeft size={18} aria-hidden="true" />
            </motion.button>
            <motion.button
              type="button"
              aria-label="Move tools right"
              onClick={() => moveTools("right")}
              whileHover={reduceMotion ? undefined : { y: -2 }}
              whileTap={reduceMotion ? undefined : { scale: 0.92 }}
            >
              <ArrowRight size={18} aria-hidden="true" />
            </motion.button>
          </div>
          <div
            className="tools-showcase__viewport"
            role="region"
            aria-label="Graphic design tools"
            tabIndex={0}
          >
            <div className="tools-showcase__track" style={{ animationDirection: direction }}>
              <div className="tools-showcase__group" role="list" aria-label="Tools">
                {creativeTools.map((tool, index) => (
                  <ToolTile
                    tool={tool}
                    index={index}
                    key={tool.id}
                    reduceMotion={Boolean(reduceMotion)}
                  />
                ))}
              </div>
              <div className="tools-showcase__group tools-showcase__clone" role="list" aria-hidden="true">
                {creativeTools.map((tool, index) => (
                  <ToolTile
                    tool={tool}
                    index={index}
                    key={`clone-${tool.id}`}
                    reduceMotion={Boolean(reduceMotion)}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
