import { motion, useReducedMotion } from "framer-motion";
import SiteHeader from "./components/SiteHeader.jsx";
import SiteFooter from "./components/SiteFooter.jsx";
import PageLoader from "./components/PageLoader.jsx";
import ContactSection from "./sections/ContactSection.jsx";
import DesignSkillsSection from "./sections/DesignSkillsSection.jsx";
import HeroSection from "./sections/HeroSection.jsx";
import IntroSection from "./sections/IntroSection.jsx";
import ToolsSection from "./sections/ToolsSection.jsx";
import WorkSection from "./sections/WorkSection.jsx";

export default function App() {
  const reduceMotion = useReducedMotion();

  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <PageLoader />
      <SiteHeader />
      <motion.main
        id="main"
        initial={reduceMotion ? false : { opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: reduceMotion ? 0 : 0.65, ease: [0.22, 1, 0.36, 1] }}
      >
        <HeroSection />
        <IntroSection />
        <ToolsSection />
        <DesignSkillsSection />
        <WorkSection />
        <ContactSection />
      </motion.main>
      <SiteFooter />
    </>
  );
}
