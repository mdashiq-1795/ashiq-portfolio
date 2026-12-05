import { useEffect, useRef } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowLeft, ArrowRight, ArrowUpRight, X } from "lucide-react";
import ProjectMedia from "./ProjectMedia.jsx";
import MediaImage from "./MediaImage.jsx";

export default function ProjectDetailModal({ project, projects, onClose, onSelect }) {
  const closeButtonRef = useRef(null);
  const dialogRef = useRef(null);
  const reduceMotion = useReducedMotion();
  const compactViewport = typeof window !== "undefined"
    && window.matchMedia("(max-width: 640px)").matches;
  const isOpen = Boolean(project);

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

      if (event.key !== "Tab" || !dialogRef.current) return;
      const focusable = Array.from(
        dialogRef.current.querySelectorAll(
          'button:not(:disabled), a[href], video[controls], iframe[title], [tabindex]:not([tabindex="-1"])',
        ),
      ).filter((element) => element.getClientRects().length > 0);

      if (focusable.length === 0) {
        event.preventDefault();
        dialogRef.current.focus();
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

  const currentIndex = project
    ? projects.findIndex((entry) => entry.id === project.id)
    : -1;
  const canNavigate = projects.length > 1 && currentIndex >= 0;
  const previousProject = canNavigate
    ? projects[(currentIndex - 1 + projects.length) % projects.length]
    : null;
  const nextProject = canNavigate
    ? projects[(currentIndex + 1) % projects.length]
    : null;

  const selectProject = (nextProject) => {
    if (nextProject) onSelect(nextProject);
  };

  return (
    <AnimatePresence>
      {project && (
        <motion.div
          className="project-dialog-backdrop"
          key="project-dialog-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: reduceMotion ? 0 : 0.24 }}
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) onClose();
          }}
        >
          <motion.section
            className="project-dialog"
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="project-dialog-title"
            aria-describedby={project.description ? "project-dialog-description" : undefined}
            tabIndex={-1}
            initial={reduceMotion
              ? false
              : { opacity: 0, y: compactViewport ? 0 : 22, scale: 0.985 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reduceMotion
              ? undefined
              : { opacity: 0, y: compactViewport ? 0 : 16, scale: 0.99 }}
            transition={{ duration: reduceMotion ? 0 : 0.35, ease: [0.22, 1, 0.36, 1] }}
          >
            <header className="project-dialog__header">
              <span>PROJECT PREVIEW <span>/</span> ASHIQ</span>
              <button
                className="project-dialog__close"
                ref={closeButtonRef}
                type="button"
                onClick={onClose}
                aria-label="Close project preview"
              >
                <X size={20} strokeWidth={1.5} aria-hidden="true" />
              </button>
            </header>

            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                className="project-dialog__content"
                key={project.id}
                initial={reduceMotion ? false : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reduceMotion ? undefined : { opacity: 0, y: -8 }}
                transition={{ duration: reduceMotion ? 0 : 0.2 }}
              >
                <div className="project-dialog__layout">
                  <div className="project-dialog__media">
                    <ProjectMedia project={project} />
                  </div>
                  <div className="project-dialog__details">
                    <span className="project-dialog__eyebrow">{project.category}</span>
                    <h2 id="project-dialog-title">{project.title}</h2>
                    {project.description && (
                      <p className="project-dialog__description" id="project-dialog-description">
                        {project.description}
                      </p>
                    )}

                    {project.isPlaceholder && (
                      <p className="project-dialog__notice">
                        Placeholder content. Replace with Ashiq&apos;s approved project details and artwork.
                      </p>
                    )}
                    {project.year && (
                      <dl className="project-dialog__meta">
                        <div>
                          <dt>Year</dt>
                          <dd>{project.year}</dd>
                        </div>
                      </dl>
                    )}

                    {project.services?.length > 0 && (
                      <div className="project-dialog__services">
                        <span className="project-dialog__label">Services</span>
                        <ul>
                          {project.services.map((service) => (
                            <li key={service}>{service}</li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {project.externalLink && (
                      <a
                        className="project-dialog__reference"
                        href={project.externalLink}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        View external project
                        <ArrowUpRight size={15} aria-hidden="true" />
                      </a>
                    )}
                  </div>
                  {project.additionalImages?.length > 0 && (
                    <div className="project-dialog__additional">
                      <span className="project-dialog__label">Additional images</span>
                      <div className="project-dialog__additional-grid">
                        {project.additionalImages.map((image, index) => (
                          <figure
                            className="project-dialog__additional-image"
                            key={`${image.src}-${index}`}
                            style={image.aspectRatio ? { aspectRatio: image.aspectRatio } : undefined}
                          >
                            <MediaImage
                              src={image.src}
                              alt={image.alt || `${project.title} additional image ${index + 1}`}
                              fallbackAlt={`${project.title} additional image unavailable`}
                              loading="lazy"
                              decoding="async"
                            />
                            {image.caption && <figcaption>{image.caption}</figcaption>}
                          </figure>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </motion.div>
            </AnimatePresence>

            <nav className="project-dialog__navigation" aria-label="Project navigation">
              <button
                type="button"
                onClick={() => selectProject(previousProject)}
                disabled={!canNavigate}
                aria-label={previousProject ? `Previous project: ${previousProject.title}` : "No previous project"}
              >
                <ArrowLeft size={16} aria-hidden="true" />
                <span>Previous</span>
              </button>
              <button
                type="button"
                onClick={() => selectProject(nextProject)}
                disabled={!canNavigate}
                aria-label={nextProject ? `Next project: ${nextProject.title}` : "No next project"}
              >
                <span>Next</span>
                <ArrowRight size={16} aria-hidden="true" />
              </button>
            </nav>
          </motion.section>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
