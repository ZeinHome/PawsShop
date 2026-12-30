import { useEffect } from "react";
import { updatePaginationPosition } from "../swiper";

export const useSwiperControls = ({
  swiper,
  prevRef,
  nextRef,
  paginationRef,
}) => {
  useEffect(() => {
    if (!swiper || swiper.destroyed) return;

    const prev = prevRef.current;
    const next = nextRef.current;
    const wrapper = paginationRef.current;

    const el = wrapper?.querySelector(".swiper-pagination-circle");
    if (!prev || !next || !el) return;

    // Below the first breakpoint Swiper restores originalParams.
    for (const params of [swiper.params, swiper.originalParams]) {
      Object.assign(params.navigation, { prevEl: prev, nextEl: next });
      Object.assign(params.pagination, { el, clickable: true });
    }

    swiper.navigation.destroy();
    swiper.navigation.init();
    swiper.navigation.update();

    swiper.pagination.destroy();
    swiper.pagination.init();
    swiper.pagination.render();
    swiper.pagination.update();

    let frame;
    const sync = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        if (!swiper.destroyed) updatePaginationPosition(swiper, wrapper);
      });
    };
    swiper.on("paginationUpdate resize", sync);
    sync();
    return () => {
      cancelAnimationFrame(frame);
      if (!swiper.destroyed) swiper.off("paginationUpdate resize", sync);
    };
  }, [swiper, prevRef, nextRef, paginationRef]);
};
