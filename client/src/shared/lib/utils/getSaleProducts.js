export const getSaleProducts = (products) => {
  return products.filter((product) => {
    if (product.isSale) return true;

    return product.variants?.some(
      (variant) =>
        variant.price?.discount > 0 ||
        (variant.price?.old &&
          variant.price?.old >
            variant.price?.current),
    );
  });
};
