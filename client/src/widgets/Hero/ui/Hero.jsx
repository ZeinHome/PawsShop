"use client";

import {
  Swiper,
  SwiperSlide,
} from "swiper/react";
import "swiper/css";
import "swiper/css/navigation";
import { Autoplay, Navigation } from "swiper/modules";
import Link from "next/link";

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
        modules={[Autoplay, Navigation]}
        spaceBetween={24}
        slidesPerView={1}
        navigation={true}
        autoplay={{
          delay: 10000,
          disableOnInteraction: false,
        }}
        loop={true}
      >
        {slides.map((slide) => (
          <SwiperSlide key={slide.id}>
            <Link href={slide.link} className="hero__slide">
              <img
                src={slide.image}
                alt={slide.title}
              />
            </Link>
          </SwiperSlide>
        ))}
      </Swiper>
    </section>
  );
};

export default Hero;
