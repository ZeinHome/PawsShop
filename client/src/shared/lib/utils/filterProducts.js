export const filterProducts = (
  products,
  searchParams,
) => {
  const category = searchParams.get("category");
  const subcategory = searchParams.get(
    "subcategory",
  );
  const sale = searchParams.get("sale");

  return products.filter((product) => {
    // SALE — если выбран sale, остальные фильтры игнорируются
    if (sale === "true") {
      const hasDiscount = product.variants?.some(
        (v) =>
          v.price?.discount &&
          v.price.discount > 0,
      );
      return hasDiscount;
    }

    // CATEGORY
    if (category && category !== "all") {
      if (product.category !== category)
        return false;
    }

    // SUBCATEGORY
    if (subcategory) {
      if (product.subcategory !== subcategory)
        return false;
    }

    return true;
  });
};
