import { getBrandKey } from "../../../shared/lib/utils/filterProducts.js";

export function catalogOptions(products, locale) {
  const brands = new Map();
  let min = Infinity;
  let max = 0;
  for (const product of products) {
    const key = getBrandKey(product);
    const name = product.brand?.name;
    if (key)
      brands.set(
        key,
        name?.[locale] ||
          name?.uk ||
          name?.ru ||
          product.characteristics?.brand ||
          key,
      );
    for (const variant of product.variants ?? []) {
      const price = variant.price?.current;
      if (!Number.isFinite(price) || price < 0) continue;
      min = Math.min(min, price);
      max = Math.max(max, price);
    }
  }

  return {
    brands: Array.from(brands, ([key, label]) => ({ key, label })).sort(
      (a, b) => a.label.localeCompare(b.label, locale),
    ),
    bounds: { min: Number.isFinite(min) ? min : 0, max },
    hasPopular: products.some((product) => product.isPopular),
  };
}

export function toggleValue(items, value) {
  return items.includes(value)
    ? items.filter((item) => item !== value)
    : [...items, value];
}
