export const getHeroConfig = (t, locale) => {
  return {
    slides: [
      {
        id: 1,
        image: "/img/uk/banner-1-ua.png",
        link: `/${locale}/categories?sale=true`,
      },
      {
        id: 2,
        image: "/img/uk/banner-2-ua.png",
        link: `/${locale}/categories?sale=true`,
      },
    ],
  };
};
