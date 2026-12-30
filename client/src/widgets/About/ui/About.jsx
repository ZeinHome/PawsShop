"use client";

import { useSyncExternalStore } from "react";
import Image from "next/image";
import { useTranslations } from "@shared";
import { getAboutConfig } from "@shared/config/about/getAboutConfig";

const desktopMap = "(min-width: 1025px) and (hover: hover) and (pointer: fine)";

function subscribeToDesktopMap(onChange) {
  const media = window.matchMedia(desktopMap);
  media.addEventListener("change", onChange);
  return () => media.removeEventListener("change", onChange);
}

const About = () => {
  const { t } = useTranslations();
  const showMap = useSyncExternalStore(
    subscribeToDesktopMap,
    () => window.matchMedia(desktopMap).matches,
    () => false,
  );
  const blocks = getAboutConfig(t);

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

              <div className="about__image" dir="ltr">
                <a
                  className="about__map-link"
                  href={block.location.mapLink}
                  target={showMap ? "_blank" : undefined}
                  rel="noopener noreferrer"
                  aria-label={`${t("about.openMap")} — ${block.location.label}`}
                >
                  <Image src={block.image} alt={block.title} fill unoptimized />
                  <span className="about__address">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                      <path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0Z" />
                      <circle cx="12" cy="10" r="3" />
                    </svg>
                    {block.location.label}
                  </span>
                </a>
                {showMap && (
                  <iframe
                    className="about__map"
                    title={block.location.label}
                    src={block.location.embedLink}
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                  />
                )}
              </div>
            </div>
          </div>
        );
      })}
    </section>
  );
};

export default About;
