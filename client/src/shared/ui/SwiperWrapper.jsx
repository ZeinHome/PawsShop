"use client";

import {
  Swiper,
  SwiperSlide,
} from "swiper/react";
import {
  Navigation,
  Pagination,
} from "swiper/modules";

const SwiperWrapper = ({
  items,
  renderItem,
  onSwiper,
  breakpoints,
  className = "",
}) => {
  // The container stops growing at 1270px, before the 1300px window breakpoint.
  return (
    <Swiper
      className={className}
      modules={[Navigation, Pagination]}
      slidesPerView={2}
      spaceBetween={16}
      navigation={false}
      pagination={false}
      onSwiper={onSwiper}
      watchOverflow
      resizeObserver={false}
      breakpoints={breakpoints}
    >
      {items.map((item) => (
        <SwiperSlide key={item._id ?? item.id}>
          {renderItem(item)}
        </SwiperSlide>
      ))}
    </Swiper>
  );
};

export default SwiperWrapper;
