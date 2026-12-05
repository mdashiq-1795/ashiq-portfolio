import { ArrowUpRight } from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";
import { designSkills } from "../data/portfolio.js";
import Reveal from "../components/Reveal.jsx";

export default function DesignSkillsSection() {
  const reduceMotion = useReducedMotion();

  return (
    <section
      className="design-skills-section section-pad"
      id="design-skills"
      aria-labelledby="design-skills-title"
    >
      <div className="page-shell">
        <div className="design-skills-section__heading">
          <Reveal className="design-skills-section__title">
            <h2 id="design-skills-title">
              DESIGN
              <br />
              <em>SKILLS.</em>
            </h2>
          </Reveal>
        </div>

        <div className="design-skills-grid">
          {designSkills.map((skill, index) => (
            <motion.article
              className={`design-skill-card design-skill-card--${skill.id}`}
              key={skill.id}
              style={{ "--skill-accent": skill.accent }}
              initial={reduceMotion ? false : { opacity: 0, y: 28 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.18 }}
              transition={{
                duration: reduceMotion ? 0 : 0.58,
                delay: reduceMotion ? 0 : (index % 3) * 0.08,
                ease: [0.22, 1, 0.36, 1],
              }}
              whileHover={reduceMotion ? undefined : { y: -7 }}
            >
              <span className="design-skill-card__art" aria-hidden="true">
                <span />
                <span />
                <span />
              </span>
              <h3>{skill.name}</h3>
              <ArrowUpRight
                className="design-skill-card__arrow"
                size={18}
                strokeWidth={1.5}
                aria-hidden="true"
              />
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}
