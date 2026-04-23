export const updatePaginationPosition = (
  swiper,
  container,
  breakpoints,
) => {
  const paginationEl = container?.querySelector(
    ".swiper-pagination-circle",
  );

  if (!paginationEl) return;

  const bullets = paginationEl.querySelectorAll(
    ".swiper-pagination-bullet",
  );

  if (!bullets.length) return;

  const activeIndex =
    swiper.realIndex ?? swiper.activeIndex ?? 0;

  const bulletStyle = window.getComputedStyle(
    bullets[0],
  );

  const bulletWidth = bullets[0].offsetWidth;
  const marginLeft =
    parseFloat(bulletStyle.marginLeft) || 0;
  const marginRight =
    parseFloat(bulletStyle.marginRight) || 0;

  const step =
    bulletWidth + marginLeft + marginRight;

  const visible =
    window.innerWidth >= breakpoints.desktop
      ? 6
      : 4;

  const total = bullets.length;
  const center = Math.floor(visible / 2);

  const maxOffset = Math.max(
    (total - visible) * step,
    0,
  );

  let offset = (activeIndex - center) * step;

  offset = Math.max(
    0,
    Math.min(offset, maxOffset),
  );

  paginationEl.style.transform = `translateX(-${offset}px)`;
};
