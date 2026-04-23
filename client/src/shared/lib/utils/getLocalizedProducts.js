export const getLocalizedProducts = (products, locale) => {
  return products.map((product) => ({
    ...product,
    title: typeof product.title === 'object' ? product.title[locale] : product.title,
    description: typeof product.description === 'object' ? product.description[locale] : product.description,
  }));
};
