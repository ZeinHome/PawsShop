import SwiperPagination from "./SwiperPagination";
import { SwiperButton } from "./SwiperNavigation";

const SwiperControls = ({
  prevRef,
  nextRef,
  paginationRef,
}) => {
  return (
    <div className="swiper-controls">
      <SwiperButton
        ref={prevRef}
        direction="prev"
      />

      <div
        className="swiper-controls__pagination"
        ref={paginationRef}
      >
        <SwiperPagination />
      </div>

      <SwiperButton
        ref={nextRef}
        direction="next"
      />
    </div>
  );
};

export default SwiperControls;
