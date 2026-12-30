export function hasDiscount(variant) {
  const { current, old } = variant?.price ?? {};
  return Number.isFinite(current) && current >= 0 && Number.isFinite(old) && old > current;
}

export function getSaleProducts(products) {
  return products.filter((product) => product.variants?.some(hasDiscount));
}

export function getSaleVariant(variants) {
  return variants.find((v) => v.availability === "in_stock" && hasDiscount(v))
    ?? variants.find(hasDiscount);
}
