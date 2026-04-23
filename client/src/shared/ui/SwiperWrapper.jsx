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
  onSlideChange,
  onBreakpoint,
  breakpoints,
  className = "",
}) => {
  return (
    <Swiper
      className={className}
      modules={[Navigation, Pagination]}
      slidesPerView={2}
      spaceBetween={16}
      navigation={false}
      pagination={false}
      onSwiper={onSwiper}
      onSlideChange={onSlideChange}
      onBreakpoint={onBreakpoint}
      breakpoints={breakpoints}
    >
      {items.map((item) => (
        <SwiperSlide key={item.id}>
          {renderItem(item)}
        </SwiperSlide>
      ))}
    </Swiper>
  );
};

export default SwiperWrapper;
