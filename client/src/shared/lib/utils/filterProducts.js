import { hasDiscount } from "./getSaleProducts.js";

export function getSelections(params, key) {
  return [
    ...new Set(
      params
        .getAll(key)
        .flatMap((value) => value.split(","))
        .filter(Boolean),
    ),
  ];
}

export function getBrandKey(product) {
  return (
    product.brand?.slug ||
    product.characteristics?.brandSlug ||
    (
      product.brand?.name?.uk ||
      product.brand?.name?.ru ||
      product.characteristics?.brand ||
      ""
    )
      .trim()
      .toLowerCase()
  );
}

export function priceValue(value) {
  if (value == null || String(value).trim() === "") return null;
  const price = Number(String(value).replace(",", "."));
  return Number.isFinite(price) && price >= 0 ? price : null;
}

export function readFilters(params) {
  const category = params.get("category");
  const sort = params.get("sort");
  return {
    category: category === "all" ? "" : category || "",
    subcategory: getSelections(params, "subcategory"),
    brand: getSelections(params, "brand"),
    sale: params.get("sale") === "true",
    popular: params.get("popular") === "true",
    available: params.get("available"),
    minPrice: priceValue(params.get("minPrice")),
    maxPrice: priceValue(params.get("maxPrice")),
    sort: ["price-asc", "price-desc"].includes(sort) ? sort : "",
  };
}

// Use the same purchasable variant for the sort key and the price on the card.
export function lowestVariant(variants) {
  let lowest;
  for (const variant of variants) {
    const current = variant?.price?.current;
    if (!Number.isFinite(current) || current < 0) continue;
    const inStock = variant.availability === "in_stock";
    const wasInStock = lowest?.availability === "in_stock";
    if (
      !lowest ||
      (inStock && !wasInStock) ||
      (inStock === wasInStock && current < lowest.price.current)
    ) {
      lowest = variant;
    }
  }
  return lowest;
}

export function filterProducts(products, params) {
  const selected = readFilters(params);
  const {
    category,
    subcategory,
    brand,
    minPrice,
    maxPrice,
    sale,
    popular,
    available,
    sort,
  } = selected;
  const results = [];
  const withPrice = minPrice !== null || maxPrice !== null;

  for (const product of products) {
    if (category && product.category !== category) continue;
    if (subcategory.length && !subcategory.includes(product.subcategory))
      continue;
    if (brand.length && !brand.includes(getBrandKey(product))) continue;
    if (popular && !product.isPopular) continue;

    const variants = product.variants ?? [];
    if (
      available === "false" &&
      variants.some((v) => v.availability === "in_stock")
    )
      continue;
    if (sale || withPrice || available === "true") {
      const matching = variants.filter((variant) => {
        const current = variant.price?.current;
        return (
          (!sale || hasDiscount(variant)) &&
          (available !== "true" || variant.availability === "in_stock") &&
          (!withPrice ||
            (Number.isFinite(current) &&
              current >= (minPrice ?? 0) &&
              current <= (maxPrice ?? Infinity)))
        );
      });
      if (!matching.length) continue;
      results.push({ ...product, variants: matching });
    } else {
      results.push(product);
    }
  }

  if (!sort) return results;
  const direction = sort === "price-asc" ? 1 : -1;
  return results
    .map((product) => ({
      product,
      price: lowestVariant(product.variants ?? [])?.price.current,
    }))
    .sort((a, b) => {
      if (a.price == null || b.price == null)
        return Number(a.price == null) - Number(b.price == null);
      return direction * (a.price - b.price);
    })
    .map(({ product }) => product);
}
