import { useEffect, useRef, useState } from "react";
import { Menu, X } from "lucide-react";

const links = [
  { label: "Intro", href: "#intro" },
  { label: "About", href: "#about" },
  { label: "Toolkit", href: "#tools" },
  { label: "Skills", href: "#design-skills" },
  { label: "Work", href: "#work" },
  { label: "Contact", href: "#contact" },
];

export default function SiteHeader() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState("");
  const menuToggleRef = useRef(null);

  useEffect(() => {
    const updateHeader = () => setScrolled(window.scrollY > 24);
    updateHeader();
    window.addEventListener("scroll", updateHeader, { passive: true });
    return () => window.removeEventListener("scroll", updateHeader);
  }, []);

  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.key === "Escape" && menuOpen) {
        setMenuOpen(false);
        menuToggleRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [menuOpen]);

  useEffect(() => {
    const desktopQuery = window.matchMedia("(min-width: 641px)");
    const closeOnDesktop = (event) => {
      if (event.matches) setMenuOpen(false);
    };
    desktopQuery.addEventListener("change", closeOnDesktop);
    return () => desktopQuery.removeEventListener("change", closeOnDesktop);
  }, []);

  useEffect(() => {
    const sections = links
      .map((link) => ({
        section: document.querySelector(link.href),
        activeHref: link.href,
      }))
      .filter(({ section }) => section);

    const observer = new IntersectionObserver(
      (entries) => {
        const activeEntry = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => Math.abs(a.boundingClientRect.top) - Math.abs(b.boundingClientRect.top))[0];

        if (activeEntry) {
          const link = sections.find(({ section }) => section === activeEntry.target);
          setActiveSection(link?.activeHref || "");
        }
      },
      { rootMargin: "-44% 0px -44% 0px", threshold: 0 },
    );

    sections.forEach(({ section }) => observer.observe(section));
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!menuOpen) return undefined;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [menuOpen]);

  const closeMenu = () => setMenuOpen(false);

  return (
    <header className={`site-header${scrolled ? " is-scrolled" : ""}`}>
      <div className="site-header__inner">
        <nav
          className={`site-nav${menuOpen ? " is-open" : ""}`}
          id="site-navigation"
          aria-label="Main navigation"
        >
          {links.map((link, index) => (
            <a
              className="site-nav__link"
              href={link.href}
              key={link.href}
              aria-current={activeSection === link.href ? "location" : undefined}
              onClick={closeMenu}
              style={{ "--menu-delay": `${index * 45}ms` }}
            >
              {link.label}
            </a>
          ))}
        </nav>

        <button
          className="menu-toggle"
          ref={menuToggleRef}
          type="button"
          aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
          aria-expanded={menuOpen}
          aria-controls="site-navigation"
          onClick={() => setMenuOpen((open) => !open)}
        >
          {menuOpen
            ? <X size={21} aria-hidden="true" />
            : <Menu size={21} aria-hidden="true" />}
        </button>
      </div>
    </header>
  );
}
