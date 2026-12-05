import { aboutProfile } from "../data/portfolio.js";
import AboutPhotoSlideshow from "../components/AboutPhotoSlideshow.jsx";
import Reveal from "../components/Reveal.jsx";

const profileDetails = [
  { label: "Creative Philosophy", content: aboutProfile.philosophy },
  { label: "Design Interests", content: aboutProfile.interests },
  { label: "Personal Approach", content: aboutProfile.approach },
];

export default function IntroSection() {
  const introduction = aboutProfile.introduction.split("\n\n");

  return (
    <section
      className="intro-section about-film-section section-pad"
      id="about"
      aria-labelledby="intro-title"
    >
      <div className="page-shell">
        <div className="about-profile__intro about-profile__intro--editorial">
          <div className="about-profile__copy">
            <Reveal className="about-film-section__heading">
              <p className="about-profile__eyebrow">ABOUT THE DESIGNER</p>
              <h2 id="intro-title">
                ABOUT
                <br />
                <span>ASHIQ.</span>
              </h2>
            </Reveal>
            <Reveal className="about-profile__summary about-profile__summary--editorial" delay={0.12}>
              <p className="about-profile__role">MUHAMMED ASHIQ / GRAPHIC DESIGNER</p>
              {introduction.map((paragraph) => (
                <p className="about-profile__introduction" key={paragraph}>
                  {paragraph}
                </p>
              ))}
            </Reveal>
          </div>
          <Reveal className="about-photo-slideshow-reveal" delay={0.16} variant="media">
            <AboutPhotoSlideshow />
          </Reveal>
        </div>

        <div className="about-profile__details about-profile__details--editorial">
          {profileDetails.map((detail, index) => (
            <Reveal
              className={`about-profile__detail about-profile__detail--editorial about-profile__detail--${index + 1}`}
              delay={0.08 * (index + 1)}
              key={detail.label}
            >
              <div>
                <h3>{detail.label}</h3>
                <p>{detail.content}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
