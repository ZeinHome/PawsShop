const getVariantPrice = (variant) => {
  const currentPrice = variant?.price?.current;
  if (
    typeof currentPrice !== "number"
    || !Number.isFinite(currentPrice)
    || currentPrice < 0
  ) {
    return null;
  }

  const oldPrice = variant.price.old;
  return {
    price: currentPrice,
    salePrice: Number.isFinite(oldPrice) && oldPrice > currentPrice
      ? oldPrice
      : null,
  };
};

module.exports = getVariantPrice;
