import { memo, useEffect, useRef, useState } from "react";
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
import { PdfThumbnail } from "./PdfPreview.jsx";

const GalleryImage = memo(function GalleryImage({
  src,
  srcSet,
  alt,
  className,
  loading,
}) {
  const [loadedSource, setLoadedSource] = useState(null);

  return (
    <>
      <MediaImage
        src={src}
        alt={alt}
        className={className}
        loading={loading}
        srcSet={srcSet}
        sizes="(max-width: 430px) calc(100vw - 44px), (max-width: 700px) calc(50vw - 32px), (max-width: 900px) 50vw, 33vw"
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
});

function PdfCover({ title, className }) {
  return (
    <span className={`project-pdf-cover ${className}`}>
      <span className="project-pdf-cover__icon" aria-hidden="true">
        <FileText size={31} strokeWidth={1.4} />
      </span>
      <strong className="project-pdf-cover__title">{title || "PDF collection"}</strong>
      <span className="project-pdf-cover__caption">PDF DOCUMENT</span>
    </span>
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
                    <PdfCover
                      title={category.coverTitle}
                      className="project-category-card__pdf-cover"
                    />
                    <span className="project-category-card__pdf-label">
                      <FileText size={13} aria-hidden="true" />
                      PDF COLLECTION
                    </span>
                  </>
                ) : (
                  <MediaImage
                    src={category.coverImage}
                    srcSet={category.coverSrcSet}
                    sizes="(max-width: 700px) 100vw, 33vw"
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

const ImageProjectCard = memo(function ImageProjectCard({ project, onOpen }) {
  return (
    <button
      className="project-gallery-card"
      key={project.id}
      type="button"
      aria-label={`Open project preview: ${project.title}`}
      onClick={() => onOpen(project)}
    >
      <span
        className="project-gallery-card__media"
        style={project.aspectRatio ? { aspectRatio: project.aspectRatio } : undefined}
      >
        <GalleryImage
          src={project.previewImage || project.image}
          srcSet={project.previewSrcSet}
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
    </button>
  );
});

const BrochureProjectCard = memo(function BrochureProjectCard({ project, onOpen }) {
  return (
    <button
      className="project-gallery-card project-gallery-card--brochure"
      key={project.id}
      type="button"
      aria-label={`Open PDF preview: ${project.title}`}
      onClick={() => onOpen(project)}
    >
      <span className="project-gallery-card__media project-gallery-card__media--brochure">
        <PdfThumbnail
          src={project.coverImage}
          srcSet={project.coverSrcSet}
          title={project.documentTitle || project.title}
        >
          <PdfCover
            title={project.documentTitle || project.title}
            className="project-gallery-card__pdf-cover"
          />
        </PdfThumbnail>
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
    </button>
  );
});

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
              <PdfCover
                title={category.coverTitle}
                className="project-category-gallery__pdf-cover"
              />
              <span className="project-category-gallery__file-type">
                <FileText size={14} aria-hidden="true" />
                PDF CATEGORY
              </span>
            </>
          ) : (
            <MediaImage
              src={category.coverImage}
              srcSet={category.coverSrcSet}
              sizes="(max-width: 700px) 100vw, 50vw"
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
                />
              )
              : (
                <ImageProjectCard
                  key={project.id}
                  project={project}
                  onOpen={onOpenProject}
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
