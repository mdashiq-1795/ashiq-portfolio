import { useEffect, useRef } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { X } from "lucide-react";
import ProjectMedia from "./ProjectMedia.jsx";

export default function ShowreelViewer({ isOpen, showreel, onClose }) {
  const closeButtonRef = useRef(null);
  const viewerRef = useRef(null);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    if (!isOpen) return undefined;

    const previousFocus = document.activeElement;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeButtonRef.current?.focus();

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
        return;
      }

      if (event.key !== "Tab" || !viewerRef.current) return;
      const focusable = Array.from(
        viewerRef.current.querySelectorAll(
          'button:not(:disabled), video[controls], iframe[title], [tabindex]:not([tabindex="-1"])',
        ),
      ).filter((element) => element.getClientRects().length > 0);

      if (focusable.length === 0) {
        event.preventDefault();
        viewerRef.current.focus();
        return;
      }

      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = previousOverflow;
      if (previousFocus instanceof HTMLElement && previousFocus.isConnected) {
        previousFocus.focus();
      }
    };
  }, [isOpen, onClose]);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="showreel-viewer-backdrop"
          key="showreel-viewer"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: reduceMotion ? 0 : 0.24 }}
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) onClose();
          }}
        >
          <motion.section
            className="showreel-viewer"
            ref={viewerRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="showreel-viewer-title"
            aria-describedby="showreel-viewer-description"
            tabIndex={-1}
            initial={reduceMotion ? false : { opacity: 0, scale: 0.985 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={reduceMotion ? undefined : { opacity: 0, scale: 0.99 }}
            transition={{ duration: reduceMotion ? 0 : 0.3, ease: [0.22, 1, 0.36, 1] }}
          >
            <header className="showreel-viewer__header">
              <span id="showreel-viewer-title">ASHIQ <span>/</span> PORTFOLIO PREVIEW</span>
              <button
                className="showreel-viewer__close"
                ref={closeButtonRef}
                type="button"
                onClick={onClose}
                aria-label="Close showreel"
              >
                <X size={21} strokeWidth={1.5} aria-hidden="true" />
              </button>
            </header>
            <div className="showreel-viewer__stage">
              <ProjectMedia project={showreel} />
            </div>
            <p className="showreel-viewer__description" id="showreel-viewer-description">
              {showreel.videoUrl
                ? "Use the player controls to start and control playback."
                : "This portfolio preview uses placeholder artwork. Replace it with Ashiq's approved project media."}
            </p>
          </motion.section>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
