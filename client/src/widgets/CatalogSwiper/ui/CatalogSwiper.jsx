"use client";

import "swiper/css";
import "swiper/css/pagination";
import "swiper/css/navigation";

import {
  useRef,
  useState,
  useCallback,
} from "react";

import ProductItem from "@entities/ProductItem";

import {
  BREAKPOINTS,
  updatePaginationPosition,
  SwiperControls,
  SectionTitle,
} from "@shared";

import SwiperWrapper from "@shared/ui/SwiperWrapper";
import { useSwiperControls } from "@shared/lib/hooks/useSwiperControls";

const CatalogSwiper = ({
  title,
  link,
  linkText,
  products = [],
  showLink = true,
}) => {
  const prevRef = useRef(null);
  const nextRef = useRef(null);
  const paginationRef = useRef(null);

  const [swiper, setSwiper] = useState(null);

  const renderProduct = useCallback(
    (product) => (
      <ProductItem product={product} />
    ),
    [],
  );

  const handleSlideChange = useCallback(
    (swiper) => {
      updatePaginationPosition(
        swiper,
        paginationRef.current,
        BREAKPOINTS,
      );
    },
    [],
  );

  const handleBreakpoint = useCallback(
    (swiper) => {
      requestAnimationFrame(() => {
        updatePaginationPosition(
          swiper,
          paginationRef.current,
          BREAKPOINTS,
        );
      });
    },
    [],
  );

  useSwiperControls({
    swiper,
    prevRef,
    nextRef,
    paginationRef,
    updatePaginationPosition,
    BREAKPOINTS,
  });

  return (
    <section className="catalog-swiper__section section-margin">
      <SectionTitle
        title={title}
        link={link}
        linkText={linkText}
        showLink={showLink}
      />

      <SwiperWrapper
        items={products}
        className="catalog-swiper"
        onSwiper={setSwiper}
        onSlideChange={handleSlideChange}
        onBreakpoint={handleBreakpoint}
        breakpoints={{
          [BREAKPOINTS.tablet]: {
            slidesPerView: 2.6,
          },
          [BREAKPOINTS.desktop]: {
            slidesPerView: 3.6,
          },
        }}
        renderItem={renderProduct}
      />

      <SwiperControls
        prevRef={prevRef}
        nextRef={nextRef}
        paginationRef={paginationRef}
      />
    </section>
  );
};

export default CatalogSwiper;
