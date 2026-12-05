import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowUpRight, FileText } from "lucide-react";
import {
  AnimatePresence,
  LayoutGroup,
  motion,
  useIsPresent,
  useReducedMotion,
} from "framer-motion";
import { getProjectGalleryImages } from "../data/portfolio.js";
import MediaImage from "./MediaImage.jsx";

function GalleryImage({ src, alt, className, loading }) {
  const [loadedSource, setLoadedSource] = useState(null);

  return (
    <>
      <MediaImage
        src={src}
        alt={alt}
        className={className}
        loading={loading}
        decoding="async"
        onLoad={() => setLoadedSource(src)}
      />
      {loadedSource !== src && (
        <span className="project-gallery-card__loading" role="status">
          <span className="brochure-viewer__spinner" aria-hidden="true" />
          LOADING IMAGE
        </span>
      )}
    </>
  );
}

function PdfPagePreview({ src, title, className }) {
  if (!src) return null;

  return (
    <iframe
      className={className}
      src={`${src}#page=1&toolbar=0&navpanes=0&view=FitH`}
      title={`${title} first-page PDF preview`}
      loading="lazy"
      tabIndex={-1}
      aria-hidden="true"
    />
  );
}

function CategorySelection({
  categories,
  focusCategoryId,
  onSelectCategory,
  reduceMotion,
}) {
  const isPresent = useIsPresent();
  const categoryButtonRefs = useRef(new Map());

  useEffect(() => {
    if (isPresent && focusCategoryId) {
      categoryButtonRefs.current.get(focusCategoryId)?.focus({ preventScroll: true });
    }
  }, [focusCategoryId, isPresent]);

  return (
    <motion.div
      className="project-category-selection"
      key="project-category-selection"
      aria-hidden={!isPresent}
      inert={!isPresent}
      style={{ pointerEvents: isPresent ? "auto" : "none" }}
      initial={reduceMotion ? false : { opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={reduceMotion ? undefined : { opacity: 0, y: -14 }}
      transition={{ duration: reduceMotion ? 0 : 0.32, ease: [0.22, 1, 0.36, 1] }}
    >
      <div className="project-category-grid">
        {categories.map((category, index) => {
          return (
            <motion.button
              className={`project-category-card project-category-card--${category.id}`}
              key={category.id}
              ref={(element) => {
                if (element) categoryButtonRefs.current.set(category.id, element);
                else categoryButtonRefs.current.delete(category.id);
              }}
              type="button"
              aria-label={`Open ${category.name} gallery`}
              onClick={() => onSelectCategory(category)}
              initial={reduceMotion ? false : { opacity: 0, y: 26, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{
                duration: reduceMotion ? 0 : 0.48,
                delay: reduceMotion ? 0 : index * 0.055,
                ease: [0.22, 1, 0.36, 1],
              }}
              whileHover={reduceMotion ? undefined : { y: -7 }}
              whileTap={reduceMotion ? undefined : { scale: 0.99 }}
            >
              <motion.span
                className="project-category-card__visual"
                layoutId={`project-category-cover-${category.id}`}
              >
                {category.coverPdfPath ? (
                  <>
                    <PdfPagePreview
                      src={category.coverPdfPath}
                      title={category.name}
                      className="project-category-card__pdf-preview"
                    />
                    <span className="project-category-card__pdf-label">
                      <FileText size={13} aria-hidden="true" />
                      PDF COLLECTION
                    </span>
                  </>
                ) : (
                  <MediaImage
                    src={category.coverImage}
                    alt={category.coverAlt}
                    className="project-category-card__image"
                    loading="lazy"
                    decoding="async"
                  />
                )}
                <span className="project-category-card__open" aria-hidden="true">
                  <ArrowUpRight size={19} strokeWidth={1.5} />
                </span>
              </motion.span>
              <span className="project-category-card__copy">
                <motion.span
                  className="project-category-card__title"
                  layoutId={`project-category-title-${category.id}`}
                >
                  {category.name}
                </motion.span>
              </span>
            </motion.button>
          );
        })}
      </div>
    </motion.div>
  );
}

function ImageProjectCard({ project, onOpen, reduceMotion }) {
  return (
    <motion.button
      className="project-gallery-card"
      key={project.id}
      type="button"
      aria-label={`Open project preview: ${project.title}`}
      onClick={() => onOpen(project)}
      whileHover={reduceMotion ? undefined : { y: -5 }}
      whileTap={reduceMotion ? undefined : { scale: 0.995 }}
      layout
    >
      <span
        className="project-gallery-card__media"
        style={project.aspectRatio ? { aspectRatio: project.aspectRatio } : undefined}
      >
        <GalleryImage
          src={project.image}
          alt={project.imageAlt || `${project.title} artwork`}
          className="project-gallery-card__image"
          loading="lazy"
        />
        {project.isPlaceholder && (
          <span className="project-gallery-card__placeholder">ARTWORK PLACEHOLDER</span>
        )}
        <span className="project-gallery-card__action" aria-hidden="true">
          VIEW FULL IMAGE <ArrowUpRight size={15} strokeWidth={1.5} />
        </span>
      </span>
      <span className="project-gallery-card__details">
        <span className="project-gallery-card__meta">
          <span>{project.category}</span>
          {project.year && <span>{project.year}</span>}
        </span>
        <strong>{project.title}</strong>
        {project.description && (
          <span className="project-gallery-card__description">{project.description}</span>
        )}
      </span>
    </motion.button>
  );
}

function BrochureProjectCard({ project, onOpen, reduceMotion }) {
  return (
    <motion.button
      className="project-gallery-card project-gallery-card--brochure"
      key={project.id}
      type="button"
      aria-label={`Open PDF preview: ${project.title}`}
      onClick={() => onOpen(project)}
      whileHover={reduceMotion ? undefined : { y: -5 }}
      whileTap={reduceMotion ? undefined : { scale: 0.995 }}
      layout
    >
      <span className="project-gallery-card__media project-gallery-card__media--brochure">
        {project.coverImage ? (
          <GalleryImage
            src={project.coverImage}
            alt={project.coverAlt}
            className="project-gallery-card__image"
            loading="lazy"
          />
        ) : (
          <PdfPagePreview
            src={project.pdfPath}
            title={project.title}
            className="project-gallery-card__pdf-preview"
          />
        )}
        <span className="project-gallery-card__file-type">
          <FileText size={15} strokeWidth={1.5} aria-hidden="true" />
          PDF DOCUMENT
        </span>
        <span className="project-gallery-card__action" aria-hidden="true">
          OPEN BROCHURE <ArrowUpRight size={15} strokeWidth={1.5} />
        </span>
      </span>
      <span className="project-gallery-card__details">
        <span className="project-gallery-card__meta">
          <span>{project.category}</span>
          {project.year && <span>{project.year}</span>}
        </span>
        <strong>{project.title}</strong>
        {project.description && (
          <span className="project-gallery-card__description">{project.description}</span>
        )}
      </span>
    </motion.button>
  );
}

function CategoryGallery({ category, onBack, onOpenProject, reduceMotion }) {
  const isPresent = useIsPresent();
  const backButtonRef = useRef(null);
  const galleryProjects = category.projects.flatMap((project) => (
    project.type === "brochure" ? [project] : getProjectGalleryImages(project)
  ));

  useEffect(() => {
    if (isPresent) backButtonRef.current?.focus({ preventScroll: true });
  }, [isPresent]);

  return (
    <motion.div
      className="project-category-gallery"
      key={`project-category-gallery-${category.id}`}
      aria-hidden={!isPresent}
      inert={!isPresent}
      style={{ pointerEvents: isPresent ? "auto" : "none" }}
      initial={reduceMotion ? false : { opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={reduceMotion ? undefined : { opacity: 0, y: -14 }}
      transition={{ duration: reduceMotion ? 0 : 0.36, ease: [0.22, 1, 0.36, 1] }}
    >
      <button
        className="project-category-gallery__back"
        ref={backButtonRef}
        type="button"
        onClick={onBack}
      >
        <ArrowLeft size={17} strokeWidth={1.5} aria-hidden="true" />
        <span>BACK TO CATEGORIES</span>
      </button>

      <div className="project-category-gallery__hero">
        <motion.span
          className="project-category-gallery__cover"
          layoutId={`project-category-cover-${category.id}`}
        >
          {category.coverPdfPath ? (
            <>
              <PdfPagePreview
                src={category.coverPdfPath}
                title={category.name}
                className="project-category-gallery__pdf-preview"
              />
              <span className="project-category-gallery__file-type">
                <FileText size={14} aria-hidden="true" />
                PDF CATEGORY
              </span>
            </>
          ) : (
            <MediaImage
              src={category.coverImage}
              alt={category.coverAlt}
              className="project-category-gallery__cover-image"
              loading="eager"
              decoding="async"
            />
          )}
        </motion.span>
        <div className="project-category-gallery__intro">
          <h3>
            <motion.span layoutId={`project-category-title-${category.id}`}>
              {category.name}
            </motion.span>
          </h3>
        </div>
      </div>

      {galleryProjects.length > 0 ? (
        <div className="project-gallery-grid" aria-label={`${category.name} projects`}>
          {galleryProjects.map((project) => (
            project.type === "brochure"
              ? (
                <BrochureProjectCard
                  key={project.id}
                  project={project}
                  onOpen={onOpenProject}
                  reduceMotion={reduceMotion}
                />
              )
              : (
                <ImageProjectCard
                  key={project.id}
                  project={project}
                  onOpen={onOpenProject}
                  reduceMotion={reduceMotion}
                />
              )
          ))}
        </div>
      ) : (
        <div className="project-gallery-empty">
          <span>WORK IN PROGRESS</span>
          <p>Approved {category.name.toLowerCase()} projects will appear here.</p>
        </div>
      )}
    </motion.div>
  );
}

export default function ProjectCategoryBrowser({
  categories,
  activeCategory,
  onSelectCategory,
  onBackToCategories,
  onOpenProject,
}) {
  const shouldReduceMotion = useReducedMotion();
  const reduceMotion = Boolean(shouldReduceMotion);
  const lastSelectedCategoryRef = useRef(null);
  const selectCategory = (category) => {
    lastSelectedCategoryRef.current = category.id;
    onSelectCategory(category);
  };

  return (
    <LayoutGroup id="project-category-browser">
      <div className="project-browser-shell">
        <AnimatePresence initial={false}>
          {activeCategory ? (
            <CategoryGallery
              key={`gallery-${activeCategory.id}`}
              category={activeCategory}
              onBack={onBackToCategories}
              onOpenProject={onOpenProject}
              reduceMotion={reduceMotion}
            />
          ) : (
            <CategorySelection
              key="categories"
              categories={categories}
              focusCategoryId={lastSelectedCategoryRef.current}
              onSelectCategory={selectCategory}
              reduceMotion={reduceMotion}
            />
          )}
        </AnimatePresence>
      </div>
    </LayoutGroup>
  );
}
