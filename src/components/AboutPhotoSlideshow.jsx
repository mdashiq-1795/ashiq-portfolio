import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { useInView } from "framer-motion";

const photos = [
  "/ashiq/Hero/About/ashiq-01.jpg",
  "/ashiq/Hero/About/ashiq-02.jpg",
  "/ashiq/Hero/About/ashiq-03.jpg",
  "/ashiq/Hero/About/ashiq-04.jpg",
  "/ashiq/Hero/About/ashiq-05.jpeg",
  "/ashiq/Hero/About/ashiq-06.jpeg",
  "/ashiq/Hero/About/ashiq-07.jpeg",
  "/ashiq/Hero/About/ashiq-08.jpeg",
];

const reducedMotionQuery = "(prefers-reduced-motion: reduce)";

export default function AboutPhotoSlideshow() {
  const slideshowRef = useRef(null);
  const isInView = useInView(slideshowRef, { amount: 0.1 });
  const [activeIndex, setActiveIndex] = useState(0);
  const [pointerInside, setPointerInside] = useState(false);
  const [focusWithin, setFocusWithin] = useState(false);
  const [reduceMotion, setReduceMotion] = useState(
    () => window.matchMedia(reducedMotionQuery).matches,
  );
  const isPaused = pointerInside || focusWithin || !isInView;

  useEffect(() => {
    const mediaQuery = window.matchMedia(reducedMotionQuery);
    const updatePreference = (event) => setReduceMotion(event.matches);

    mediaQuery.addEventListener("change", updatePreference);
    return () => mediaQuery.removeEventListener("change", updatePreference);
  }, []);

  useEffect(() => {
    if (isPaused || reduceMotion || photos.length < 2) return undefined;

    const intervalId = window.setInterval(() => {
      setActiveIndex((currentIndex) => (currentIndex + 1) % photos.length);
    }, 3600);

    return () => window.clearInterval(intervalId);
  }, [isPaused, reduceMotion]);

  const showPhoto = (offset) => {
    setActiveIndex((currentIndex) => (
      (currentIndex + offset + photos.length) % photos.length
    ));
  };

  const handleBlur = (event) => {
    if (!event.currentTarget.contains(event.relatedTarget)) {
      setFocusWithin(false);
    }
  };

  return (
    <div
      className="about-photo-slideshow"
      role="region"
      ref={slideshowRef}
      aria-label="Photographs of Muhammed Ashiq"
      aria-roledescription="carousel"
      onPointerEnter={() => setPointerInside(true)}
      onPointerLeave={() => setPointerInside(false)}
      onFocus={() => setFocusWithin(true)}
      onBlur={handleBlur}
    >
      <div className="about-photo-slideshow__images" aria-live="off">
        {photos.map((photo, index) => {
          const isActive = index === activeIndex;

          return (
            <img
              alt={isActive ? "Portrait of Muhammed Ashiq" : ""}
              aria-hidden={!isActive}
              className={`about-photo-slideshow__image${isActive ? " is-active" : ""}`}
              decoding="async"
              key={photo}
              loading="lazy"
              src={photo}
            />
          );
        })}
      </div>

      <div className="about-photo-slideshow__controls">
        <button
          aria-label="Show previous photo"
          className="about-photo-slideshow__arrow"
          onClick={() => showPhoto(-1)}
          type="button"
        >
          <ArrowLeft aria-hidden="true" size={18} />
        </button>

        <div className="about-photo-slideshow__indicators" aria-label="Choose a photo">
          {photos.map((photo, index) => (
            <button
              aria-label={`Show photo ${index + 1} of ${photos.length}`}
              aria-pressed={index === activeIndex}
              className={`about-photo-slideshow__indicator${index === activeIndex ? " is-active" : ""}`}
              key={photo}
              onClick={() => setActiveIndex(index)}
              type="button"
            />
          ))}
        </div>

        <button
          aria-label="Show next photo"
          className="about-photo-slideshow__arrow"
          onClick={() => showPhoto(1)}
          type="button"
        >
          <ArrowRight aria-hidden="true" size={18} />
        </button>
      </div>
    </div>
  );
}
