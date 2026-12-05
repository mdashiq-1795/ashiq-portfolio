<<<<<<< HEAD
import { ArrowDownRight, MessageCircle, Phone } from "lucide-react";
import { siInstagram } from "simple-icons";
import Reveal from "../components/Reveal.jsx";
import {
=======
import { ArrowDownRight, Mail, MessageCircle, Phone } from "lucide-react";
import { siInstagram } from "simple-icons";
import Reveal from "../components/Reveal.jsx";
import {
  contactEmail,
>>>>>>> 28122c2 (Initial Ashiq portfolio)
  contactInstagram,
  contactPhone,
  contactWhatsApp,
} from "../data/portfolio.js";
import {
  resolveTelephoneHref,
  resolveWhatsAppHref,
} from "../utils/contactLinks.js";

function ContactDetail({ external = false, href, icon: Icon, label, value, error }) {
  const content = (
    <>
      <Icon size={19} strokeWidth={1.5} aria-hidden="true" />
      <span className="contact-detail__text">
        <span className="contact-detail__label">{label}</span>
        <span className="contact-detail__value">{value}</span>
      </span>
    </>
  );

  return (
    <div className="contact-detail-wrap">
      {href ? (
        <a
          className="contact-detail"
          href={href}
          target={external ? "_blank" : undefined}
          rel={external ? "noopener noreferrer" : undefined}
        >
          {content}
        </a>
      ) : (
        <div className="contact-detail">{content}</div>
      )}
      {error && <p className="contact-config-error" role="alert">{error}</p>}
    </div>
  );
}

function InstagramContact() {
  return (
    <a
      className="contact-detail contact-detail--instagram"
      href={contactInstagram.href}
      target="_blank"
      rel="noopener noreferrer"
    >
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path fill={`#${siInstagram.hex}`} d={siInstagram.path} />
      </svg>
      <span className="contact-detail__text">
        <span className="contact-detail__label">Instagram</span>
        <span className="contact-detail__value">{contactInstagram.handle}</span>
      </span>
    </a>
  );
}

export default function ContactSection() {
  const phoneLink = resolveTelephoneHref(contactPhone);
  const whatsappLink = resolveWhatsAppHref(contactWhatsApp);

  return (
    <section className="contact-section section-pad" id="contact" aria-labelledby="contact-title">
      <div className="page-shell">
        <div className="contact-intro">
          <Reveal className="contact-heading-wrap">
            <span className="contact-arrow" aria-hidden="true">
              <ArrowDownRight size={21} strokeWidth={1.4} />
            </span>
            <h2 className="display-heading contact-heading" id="contact-title">
              HAVE A PROJECT
              <br />
              IN MIND?
              <br />
              <span>LET&apos;S TALK.</span>
            </h2>
          </Reveal>
          <Reveal className="contact-intro__aside" delay={0.12}>
            <p className="contact-subheading">
              For project enquiries and creative collaborations, get in touch.
            </p>
            <address className="contact-details">
              {contactPhone && (
                <ContactDetail
                  icon={Phone}
                  label="PHONE"
                  value={contactPhone}
                  href={phoneLink.href}
                  error={phoneLink.error}
                />
              )}
              <InstagramContact />
<<<<<<< HEAD
=======
              <ContactDetail
                icon={Mail}
                label="EMAIL"
                value={contactEmail}
              />
>>>>>>> 28122c2 (Initial Ashiq portfolio)
              {contactWhatsApp ? (
                <ContactDetail
                  external
                  icon={MessageCircle}
                  label="WHATSAPP"
                  value={contactWhatsApp}
                  href={whatsappLink.href}
                  error={whatsappLink.error}
                />
              ) : null}
            </address>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
