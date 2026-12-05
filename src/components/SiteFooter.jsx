import { ArrowUpRight } from "lucide-react";
import { socialLinks } from "../data/portfolio.js";
import { resolveExternalUrl } from "../utils/contactLinks.js";

export default function SiteFooter() {
  const year = new Date().getFullYear();
  const configuredSocialLinks = socialLinks.filter((social) => social.href.trim());

  return (
    <footer className="site-footer">
      <div className="site-footer__main page-shell">
        <div className="footer-brand">
          <a className="footer-wordmark" href="#intro" aria-label="Ashiq, back to intro">
            ASHIQ<span>.</span>
          </a>
          <span className="footer-brand__identity">GRAPHIC DESIGNER</span>
        </div>

        <div className="footer-description">
          <p>GRAPHIC DESIGNER / ASHIQ</p>
          <span>For project enquiries and creative collaborations, visit the contact section.</span>
        </div>

        <nav className="footer-links" aria-label="Footer links">
          {configuredSocialLinks.map((social) => {
            const { href, error } = resolveExternalUrl(social.href);
            return href ? (
              <a href={href} key={social.id} target="_blank" rel="noopener noreferrer">
                {social.label}
                <ArrowUpRight size={14} strokeWidth={1.4} aria-hidden="true" />
              </a>
            ) : (
              <span
                className="footer-links__placeholder"
                key={social.id}
                role={error ? "alert" : undefined}
                title={error || `Add an approved ${social.label} URL in portfolio.js.`}
              >
                {social.label}
                <small>{error ? "CHECK URL" : "ADD LINK"}</small>
              </span>
            );
          })}
          <a className="footer-top" href="#intro">
            Back to top
            <ArrowUpRight size={14} strokeWidth={1.4} aria-hidden="true" />
          </a>
        </nav>
      </div>

      <div className="footer-bottom page-shell">
        <span>© {year} ASHIQ</span>
        <span>GRAPHIC DESIGNER / PORTFOLIO</span>
      </div>
    </footer>
  );
}
