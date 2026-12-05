import { ArrowUpRight } from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";
import Reveal from "../components/Reveal.jsx";
import { services } from "../data/portfolio.js";

export default function ServicesSection() {
  const reduceMotion = useReducedMotion();

  return (
    <section className="services-section section-pad" id="services" aria-labelledby="services-title">
      <div className="page-shell">
        <div className="section-kicker">
          <span>04 / DESIGN SERVICES</span>
          <span>[Add approved design services]</span>
        </div>
        <div className="services-header">
          <Reveal className="services-header__main">
            <p className="services-overline">GRAPHIC DESIGN / ASHIQ</p>
            <h2 className="display-heading services-heading" id="services-title">
              DESIGN SERVICES
              <br />
              <span>PLACEHOLDER</span><span className="accent">.</span>
            </h2>
          </Reveal>
          <Reveal className="services-header__aside" delay={0.12}>
            <span className="services-aside__label">APPROVED DETAILS TO COME</span>
            <p className="services-caption">
              [Add an approved introduction to Ashiq&apos;s design services.]
            </p>
            <span className="services-aside__index">01 <span>/</span> SERVICE PLACEHOLDER</span>
          </Reveal>
        </div>

        <motion.ol className="service-list" aria-label="Creative services">
          {services.map((service, index) => (
            <motion.li
              className="service-item"
              key={service.id}
              initial={reduceMotion ? false : { opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{
                duration: reduceMotion ? 0 : 0.65,
                delay: reduceMotion ? 0 : (index % 3) * 0.08,
                ease: [0.22, 1, 0.36, 1],
              }}
              whileHover={reduceMotion ? undefined : { x: 4 }}
            >
              <span className="service-item__number">{service.number}</span>
              <div className="service-item__copy">
                <h3>{service.title}</h3>
                <p>{service.description}</p>
              </div>
              <span className="service-item__arrow" aria-hidden="true">
                <ArrowUpRight size={17} strokeWidth={1.4} />
              </span>
            </motion.li>
          ))}
        </motion.ol>
      </div>
    </section>
  );
}
