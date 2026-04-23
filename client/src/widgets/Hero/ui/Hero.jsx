"use client";

import {
  Swiper,
  SwiperSlide,
} from "swiper/react";
import "swiper/css";
import { Autoplay } from "swiper/modules";

import {
  useTranslations,
  useLocale,
} from "@shared";
import { getHeroConfig } from "@shared/config/hero/getHeroSlides";

const Hero = () => {
  const { t } = useTranslations();
  const locale = useLocale();

  const { slides } = getHeroConfig(t, locale);

  return (
    <section className="hero section-margin">
      <Swiper
        modules={[Autoplay]}
        spaceBetween={24}
        slidesPerView={1}
        autoplay={{
          delay: 10000,
          disableOnInteraction: false,
        }}
        loop={true}
      >
        {slides.map((slide) => (
          <SwiperSlide key={slide.id}>
            <div className="hero__slide">
              <img
                src={slide.image}
                alt={slide.title}
              />

              <div className="hero__overlay" />

              <div className="hero__content">
                <h2>{slide.title}</h2>
                <p>{slide.subtitle}</p>
              </div>
            </div>
          </SwiperSlide>
        ))}
      </Swiper>
    </section>
  );
};

export default Hero;
