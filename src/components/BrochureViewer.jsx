import { useEffect, useRef, useState } from "react";
import { ArrowDownToLine, ArrowLeft, ArrowUpRight, FileText, X } from "lucide-react";
import {
  AnimatePresence,
  motion,
  useIsPresent,
  useReducedMotion,
} from "framer-motion";
import MediaImage from "./MediaImage.jsx";

function getFocusableElements(dialog) {
  return Array.from(
    dialog.querySelectorAll(
      'a[href], button:not([disabled]), iframe[title], [tabindex]:not([tabindex="-1"])',
    ),
  ).filter((element) => element.getAttribute("aria-hidden") !== "true");
}

function BrochureDialog({ project, onClose }) {
  const closeButtonRef = useRef(null);
  const dialogRef = useRef(null);
  const [pdfLoaded, setPdfLoaded] = useState(false);
  const shouldReduceMotion = useReducedMotion();
  const reduceMotion = Boolean(shouldReduceMotion);
  const isPresent = useIsPresent();
  const pdfPath = typeof project?.pdfPath === "string" ? project.pdfPath.trim() : "";

  useEffect(() => {
    if (!project) return undefined;

    const previousFocus = document.activeElement;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeButtonRef.current?.focus();

    const onKeyDown = (event) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
        return;
      }

      if (event.key !== "Tab" || !dialogRef.current) return;

      const focusableElements = getFocusableElements(dialogRef.current);
      if (focusableElements.length === 0) {
        event.preventDefault();
        dialogRef.current.focus();
        return;
      }

      const firstElement = focusableElements[0];
      const lastElement = focusableElements[focusableElements.length - 1];
      if (event.shiftKey && document.activeElement === firstElement) {
        event.preventDefault();
        lastElement.focus();
      } else if (!event.shiftKey && document.activeElement === lastElement) {
        event.preventDefault();
        firstElement.focus();
      }
    };

    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", onKeyDown);
      if (previousFocus instanceof HTMLElement && previousFocus.isConnected) {
        previousFocus.focus();
      }
    };
  }, [onClose, project]);

  useEffect(() => {
    setPdfLoaded(false);
  }, [project?.id]);

  const viewerSource = pdfPath
    ? `${pdfPath}#toolbar=1&navpanes=1&view=FitH`
    : "";

  return (
    <motion.div
      className="brochure-viewer-backdrop"
      aria-hidden={!isPresent}
      inert={!isPresent}
      style={{ pointerEvents: isPresent ? "auto" : "none" }}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: reduceMotion ? 0 : 0.22 }}
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
          <motion.section
            className="brochure-viewer"
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="brochure-viewer-title"
            tabIndex={-1}
            initial={reduceMotion ? false : { opacity: 0, y: 20, scale: 0.99 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reduceMotion ? undefined : { opacity: 0, y: 12, scale: 0.99 }}
            transition={{ duration: reduceMotion ? 0 : 0.3, ease: [0.22, 1, 0.36, 1] }}
          >
            <header className="brochure-viewer__header">
              <button className="brochure-viewer__back" type="button" onClick={onClose}>
                <ArrowLeft size={17} strokeWidth={1.5} aria-hidden="true" />
                <span>BACK TO GALLERY</span>
              </button>
              <span className="brochure-viewer__eyebrow">PDF DOCUMENT / PREVIEW</span>
              <button
                className="brochure-viewer__close"
                ref={closeButtonRef}
                type="button"
                onClick={onClose}
                aria-label="Close brochure preview"
              >
                <X size={20} strokeWidth={1.5} aria-hidden="true" />
              </button>
            </header>

            <div className="brochure-viewer__content">
              <div className="brochure-viewer__details">
                <span>{project.category}</span>
                <h2 id="brochure-viewer-title">{project.title}</h2>
                {project.description && <p>{project.description}</p>}
                {project.isPlaceholder && (
                  <p className="brochure-viewer__notice">
                    Placeholder only. Add Ashiq&apos;s approved brochure cover and PDF file path in
                    the centralized project data.
                  </p>
                )}
                {project.year && <span className="brochure-viewer__year">{project.year}</span>}
                <div className="brochure-viewer__actions">
                  {pdfPath ? (
                    <>
                      <a href={pdfPath} target="_blank" rel="noopener noreferrer">
                        OPEN PDF IN NEW TAB
                        <ArrowUpRight size={15} strokeWidth={1.5} aria-hidden="true" />
                      </a>
                      <a href={pdfPath} download>
                        DOWNLOAD PDF
                        <ArrowDownToLine size={15} strokeWidth={1.5} aria-hidden="true" />
                      </a>
                    </>
                  ) : (
                    <>
                      <button type="button" disabled title="Add a PDF file path in portfolio.js">
                        OPEN PDF IN NEW TAB
                        <ArrowUpRight size={15} strokeWidth={1.5} aria-hidden="true" />
                      </button>
                      <button type="button" disabled title="Add a PDF file path in portfolio.js">
                        DOWNLOAD PDF
                        <ArrowDownToLine size={15} strokeWidth={1.5} aria-hidden="true" />
                      </button>
                    </>
                  )}
                </div>
              </div>

              <div className="brochure-viewer__document">
                {pdfPath ? (
                  <>
                    {!pdfLoaded && (
                      <div className="brochure-viewer__loading" role="status">
                        <span className="brochure-viewer__spinner" aria-hidden="true" />
                        LOADING PDF
                      </div>
                    )}
                    <iframe
                      className="brochure-viewer__iframe"
                      src={viewerSource}
                      title={`${project.title} PDF document`}
                      onLoad={() => setPdfLoaded(true)}
                    />
                  </>
                ) : (
                  <div className="brochure-viewer__missing">
                    <MediaImage
                      src={project.coverImage}
                      alt={project.coverAlt}
                      className="brochure-viewer__cover"
                      loading="eager"
                      decoding="async"
                    />
                    <div className="brochure-viewer__missing-label">
                      <FileText size={23} strokeWidth={1.4} aria-hidden="true" />
                      <span>PDF NOT PROVIDED</span>
                      <p>
                        Add the approved brochure PDF to enable page viewing, zoom, open, and
                        download.
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </motion.section>
    </motion.div>
  );
}

export default function BrochureViewer({ project, onClose }) {
  return (
    <AnimatePresence>
      {project && (
        <BrochureDialog
          key={project.id}
          project={project}
          onClose={onClose}
        />
      )}
    </AnimatePresence>
  );
}
