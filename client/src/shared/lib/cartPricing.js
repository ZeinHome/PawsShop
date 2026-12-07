export const getValidPriceDetails = (currentPrice, oldPrice = null) => {
  const price = Number.isFinite(currentPrice) ? currentPrice : 0;

  return {
    currentPrice: price,
    oldPrice: Number.isFinite(oldPrice) && oldPrice > price
      ? oldPrice
      : null,
  };
};

export const getCartItemPriceKey = (item) => {
  const productId = item?.productId || item?._id || item?.id;
  const sku = typeof item?.variant?.sku === "string"
    ? item.variant.sku.trim()
    : "";

  return productId && sku
    ? JSON.stringify([String(productId).toLowerCase(), sku])
    : null;
};

export const getCartItemPriceDetails = (item, priceOverrides = {}) => {
  const key = getCartItemPriceKey(item);
  const quote = key ? priceOverrides[key] : null;
  const currentPrice = quote && Number.isFinite(quote.price)
    ? quote.price
    : item?.price;
  const oldPrice = quote && Object.hasOwn(quote, "salePrice")
    ? quote.salePrice
    : item?.salePrice;

  return getValidPriceDetails(currentPrice, oldPrice);
};

export const getCartItemTotal = (item, priceOverrides = {}) => (
  getCartItemPriceDetails(item, priceOverrides).currentPrice
  * (Number.isFinite(item?.quantity) ? item.quantity : 0)
);

export const getCartTotalPrice = (items, priceOverrides = {}) => (
  Math.round(items.reduce(
    (total, item) => total + getCartItemTotal(item, priceOverrides),
    0,
  ) * 100) / 100
);
