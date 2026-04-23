export const getCatalogConfig = (locale) => {
  const dict = {
    uk: {
      title: "Каталог",
      all: "Дивитись все",
    },
    ru: {
      title: "Каталог",
      all: "Смотреть все",
    },
  };

  return dict[locale] || dict.uk;
};
