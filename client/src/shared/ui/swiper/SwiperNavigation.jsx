import { forwardRef } from "react";
import { ArrowSwiperIcon } from "@shared";

export const SwiperButton = forwardRef(
  ({ direction, className = "" }, ref) => {
    return (
      <button
        type="button"
        ref={ref}
        className={`swiper-btn swiper-btn--${direction} ${className}`}
      >
        <ArrowSwiperIcon />
      </button>
    );
  },
);
