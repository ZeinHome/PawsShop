export const updatePaginationPosition = (swiper, container) => {
  const { el, bullets } = swiper.pagination;
  const active = bullets[swiper.snapIndex];
  if (!el || !active || bullets.length < 2 || swiper.isLocked) return;

  const width = container.clientWidth;
  const step = bullets[1].offsetLeft - bullets[0].offsetLeft;
  if (!step) return;
  const center = active.offsetLeft + active.offsetWidth / 2;
  const target = Math.round((center - width / 2) / step) * step;
  const offset = Math.max(0, Math.min(target, el.scrollWidth - width));
  el.style.transform = `translateX(-${offset}px)`;
};
