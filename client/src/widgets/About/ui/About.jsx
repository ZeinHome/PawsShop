"use client";

import { useTranslations } from "@shared";
import { getAboutConfig } from "@shared/config/about/getAboutConfig";

const About = () => {
  const { t, locale } = useTranslations();

  const blocks = getAboutConfig(t, locale);

  return (
    <section id="about" className="about">
      {blocks.map((block, index) => {
        const isReverse = index % 2 !== 0;

        return (
          <div
            key={block.id}
            className={`about__row ${
              isReverse
                ? "about__row--reverse"
                : ""
            }`}
          >
            <div className="container">
              <div className="about__content">
                <h2 className="about__title">
                  {block.title}
                </h2>

                <p className="about__text">
                  {block.text}
                </p>
              </div>

              <div className="about__image">
                <div className="about__image-wrapper">
                  <img
                    src={block.image}
                    alt={block.title}
                  />

                  <div className="about__map">
                    <iframe
                      src={
                        block.location.embedLink
                      }
                      loading="lazy"
                      referrerPolicy="no-referrer-when-downgrade"
                    />

                    <a
                      href={
                        block.location.mapLink
                      }
                      target="_blank"
                      rel="noopener noreferrer"
                      className="about__map-link"
                    >
                      {block.location.label}
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </section>
  );
};

export default About;
