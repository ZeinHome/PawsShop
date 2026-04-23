import { useEffect } from "react";

export const useSwiperControls = ({
  swiper,
  prevRef,
  nextRef,
  paginationRef,
  updatePaginationPosition,
  BREAKPOINTS,
}) => {
  useEffect(() => {
    if (!swiper) return;

    const prev = prevRef.current;
    const next = nextRef.current;
    const wrapper = paginationRef.current;

    if (!prev || !next || !wrapper) return;

    swiper.params.navigation.prevEl = prev;
    swiper.params.navigation.nextEl = next;

    swiper.navigation.destroy();
    swiper.navigation.init();
    swiper.navigation.update();

    const paginationEl = wrapper.querySelector(
      ".swiper-pagination-circle",
    );

    if (paginationEl) {
      swiper.params.pagination.el = paginationEl;
      swiper.params.pagination.clickable = true;

      swiper.pagination.destroy();
      swiper.pagination.init();
      swiper.pagination.render();
      swiper.pagination.update();
    }

    requestAnimationFrame(() => {
      updatePaginationPosition(
        swiper,
        wrapper,
        BREAKPOINTS,
      );
    });
  }, [swiper]);
};
