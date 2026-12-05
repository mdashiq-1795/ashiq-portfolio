import { useRef } from "react";
import { motion, useInView, useReducedMotion } from "framer-motion";

export default function Reveal({ children, className = "", delay = 0, variant = "up" }) {
  const revealRef = useRef(null);
  const reduceMotion = useReducedMotion();
  const isMedia = variant === "media";
  const isInView = useInView(revealRef, { once: true, amount: 0.18 });
  const hidden = isMedia
    ? { opacity: 0, y: 14, clipPath: "inset(0 0 100% 0)" }
    : { opacity: 0, y: 28 };
  const visible = isMedia
    ? { opacity: 1, y: 0, clipPath: "inset(0 0 0% 0)" }
    : { opacity: 1, y: 0 };

  return (
    <div
      className={`${className} reveal-motion${isInView ? " is-in-view" : ""}`}
      ref={revealRef}
    >
      <motion.div
        className="reveal-motion__content"
        initial={reduceMotion ? false : hidden}
        animate={reduceMotion || isInView ? visible : hidden}
        transition={{
          duration: reduceMotion ? 0 : isMedia ? 0.82 : 0.65,
          delay: reduceMotion ? 0 : delay,
          ease: [0.22, 1, 0.36, 1],
        }}
      >
        {children}
      </motion.div>
    </div>
  );
}
