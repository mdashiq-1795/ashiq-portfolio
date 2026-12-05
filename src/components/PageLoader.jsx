import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";

function prefersReducedMotion() {
  return typeof window !== "undefined"
    && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export default function PageLoader() {
  const reduceMotion = useReducedMotion();
  const [visible, setVisible] = useState(() => !prefersReducedMotion());

  useEffect(() => {
    if (reduceMotion) {
      setVisible(false);
      return undefined;
    }

    const timeout = window.setTimeout(() => setVisible(false), 720);
    return () => window.clearTimeout(timeout);
  }, [reduceMotion]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          className="page-loader"
          aria-hidden="true"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: reduceMotion ? 0 : 0.32, ease: "easeInOut" } }}
        >
          <div className="page-loader__content">
            <motion.p
              className="page-loader__wordmark"
              initial={reduceMotion ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: reduceMotion ? 0 : 0.55, ease: [0.22, 1, 0.36, 1] }}
            >
              ASHIQ<span>.</span>
            </motion.p>
            <span className="page-loader__caption">GRAPHIC DESIGNER / PORTFOLIO</span>
            <span className="page-loader__track" aria-hidden="true">
              <motion.span
                initial={reduceMotion ? false : { scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ duration: reduceMotion ? 0 : 0.68, ease: [0.65, 0, 0.35, 1] }}
              />
            </span>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
