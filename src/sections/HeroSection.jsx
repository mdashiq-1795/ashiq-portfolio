import { useEffect, useRef } from "react";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { heroFilm } from "../data/portfolio.js";
import MediaImage from "../components/MediaImage.jsx";

gsap.registerPlugin(ScrollTrigger);

export default function HeroSection() {
  const heroRef = useRef(null);

  useEffect(() => {
    const hero = heroRef.current;
    const landscape = hero?.querySelector(".hero__landscape");
    const shouldReduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const canParallax = window.matchMedia(
      "(hover: hover) and (pointer: fine) and (min-width: 641px)",
    ).matches;

    const context = gsap.context(() => {
      if (shouldReduceMotion) {
        gsap.set(".hero__reveal", { autoAlpha: 1, y: 0, clearProps: "transform" });
        gsap.set(".ng-hero__identity-name span", { clearProps: "clipPath" });
        return;
      }

      gsap
        .timeline({ defaults: { ease: "power3.out" } })
        .fromTo(
          ".hero__reveal",
          { autoAlpha: 0, y: 36 },
          { autoAlpha: 1, y: 0, duration: 1, stagger: 0.12, clearProps: "transform" },
        )
        .fromTo(
          ".hero__landscape",
          { autoAlpha: 0, scale: 1.06, xPercent: 2 },
          {
            autoAlpha: 1,
            scale: 1,
            xPercent: 0,
            duration: 1.8,
            ease: "power2.out",
          },
          0,
        );
      gsap.fromTo(
        ".ng-hero__identity-name span",
        { clipPath: "inset(0 0 100% 0)" },
        {
          clipPath: "inset(0 0 0% 0)",
          duration: 0.92,
          stagger: 0.13,
          ease: "power3.out",
          clearProps: "clipPath",
        },
        0.12,
      );

      if (landscape && canParallax) {
        gsap.to(landscape, {
          yPercent: 3,
          ease: "none",
          scrollTrigger: {
            trigger: hero,
            start: "top top",
            end: "bottom top",
            scrub: 0.6,
          },
        });
      }
    }, heroRef);

    if (!landscape || shouldReduceMotion || !canParallax) {
      return () => context.revert();
    }

    const moveX = gsap.quickTo(landscape, "x", { duration: 1.2, ease: "power2.out" });
    const moveY = gsap.quickTo(landscape, "y", { duration: 1.2, ease: "power2.out" });
    const handlePointerMove = (event) => {
      if (event.pointerType === "touch") return;
      const bounds = hero.getBoundingClientRect();
      moveX((bounds.width / 2 - (event.clientX - bounds.left)) * 0.012);
      moveY((bounds.height / 2 - (event.clientY - bounds.top)) * 0.012);
    };
    const resetParallax = () => {
      moveX(0);
      moveY(0);
    };

    hero.addEventListener("pointermove", handlePointerMove, { passive: true });
    hero.addEventListener("pointerleave", resetParallax, { passive: true });

    return () => {
      hero.removeEventListener("pointermove", handlePointerMove);
      hero.removeEventListener("pointerleave", resetParallax);
      moveX.tween.kill();
      moveY.tween.kill();
      context.revert();
    };
  }, []);

  return (
    <section className="hero ng-hero" id="intro" ref={heroRef} aria-labelledby="hero-title">
      <div className="ng-hero__frame">
        <div className="ng-hero__canvas">
          <div className="ng-hero__paper" aria-hidden="true" />
          <div className="hero__landscape ng-hero__portrait">
            <MediaImage
              className="hero__fallback"
              src={heroFilm.fallbackImage}
              alt={heroFilm.fallbackAlt}
              fallbackAlt={heroFilm.fallbackAlt}
              fetchPriority="high"
              decoding="async"
            />
          </div>
          <div className="hero__shade ng-hero__shade" aria-hidden="true" />

          <div className="ng-hero__copy">
            <div className="ng-hero__actions hero__reveal">
              <p className="ng-hero__tagline">Ideas, made<br />visible.</p>
              <a className="text-link hero__work-link" href="#work">
                Explore the portfolio
                <span className="text-link__icon"><ArrowUpRight size={16} aria-hidden="true" /></span>
              </a>
            </div>
          </div>

          <aside className="ng-hero__identity" aria-label="Designer identity">
            <h1 className="ng-hero__identity-name hero__reveal" id="hero-title">
              <span>Muhammed</span>
              <span>Ashiq</span>
            </h1>
            <p className="ng-hero__identity-title hero__reveal">GRAPHIC DESIGNER</p>
          </aside>

          <div className="hero__meta">
            <a href="#about" aria-label="Scroll to About Ashiq">
              SCROLL TO EXPLORE <ArrowDown size={13} aria-hidden="true" />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
