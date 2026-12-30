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
  preferSale = false,
}) => {
  if (!products.length) return null;
  return (
    <section className="catalog-swiper__section section-margin">
      <SectionTitle
        title={title}
        link={link}
        linkText={linkText}
        showLink={showLink}
      />
      <CatalogSlides products={products} preferSale={preferSale} />
    </section>
  );
};

export const CatalogSlides = ({ products, preferSale = false }) => {
  const prevRef = useRef(null);
  const nextRef = useRef(null);
  const paginationRef = useRef(null);

  const [swiper, setSwiper] = useState(null);

  const renderProduct = useCallback(
    (product) => (
      <ProductItem product={product} preferSale={preferSale} />
    ),
    [preferSale],
  );

  useSwiperControls({
    swiper,
    prevRef,
    nextRef,
    paginationRef,
  });

  return (
    <>
      <SwiperWrapper
        items={products}
        className="catalog-swiper"
        onSwiper={setSwiper}
        breakpoints={{
          [BREAKPOINTS.tablet]: {
            slidesPerView: 2.6,
          },
          [BREAKPOINTS.desktop]: {
            slidesPerView: 4,
          },
        }}
        renderItem={renderProduct}
      />

      <SwiperControls
        prevRef={prevRef}
        nextRef={nextRef}
        paginationRef={paginationRef}
      />
    </>
  );
};

export default CatalogSwiper;
