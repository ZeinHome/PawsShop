export const getHeroConfig = (t, locale) => {
  return {
    slides: [
      {
        id: 1,
        title: t("hero.sale"),
        image: "/img/uk/banner-1-ua.png",
      },
      {
        id: 2,
        title: t("hero.sale"),
        image: "/img/uk/banner-2-ua.png",
      },
    ],
  };
};

//  image:
// locale === "uk"
// ? "/img/uk/banner-1-ua.png"
// : "/img/ru/banner-1.png",
