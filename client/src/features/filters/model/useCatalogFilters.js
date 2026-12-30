"use client";

import { useMemo } from "react";
import { useTranslations } from "@shared";
import { useFilters } from "@shared/lib/hooks/useFilters";
import { filterProducts, readFilters } from "@shared/lib/utils/filterProducts";
import { catalogOptions, toggleValue } from "./catalogOptions";
import { useCategories } from "./useCategories";

export function useCatalogFilters(products) {
  const { locale, t } = useTranslations();
  const { params, setMany } = useFilters();
  const categoryState = useCategories();
  const { categories } = categoryState;
  const selected = readFilters(params);
  const options = useMemo(
    () => catalogOptions(products, locale),
    [products, locale],
  );
  const results = useMemo(
    () => filterProducts(products, params),
    [products, params],
  );

  const current = categories.find((item) => item.slug === selected.category);
  const subcategories = current?.subcategories ?? [];
  const toggle = (key, value) =>
    setMany({ [key]: toggleValue(selected[key], value) });
  const selectCategory = (value) =>
    setMany({ category: value, subcategory: null });
  const reset = () =>
    setMany(
      Object.fromEntries(Object.keys(selected).map((key) => [key, null])),
    );
  const chips = [];
  if (selected.category) {
    chips.push({
      key: "category",
      label: current?.name?.[locale] || selected.category,
      remove: () => selectCategory(""),
    });
  }
  for (const slug of selected.subcategory) {
    const sub = subcategories.find((item) => item.slug === slug);
    chips.push({
      key: "sub-" + slug,
      label: sub?.name?.[locale] || slug,
      remove: () => toggle("subcategory", slug),
    });
  }
  for (const slug of selected.brand) {
    chips.push({
      key: "brand-" + slug,
      label: options.brands.find((item) => item.key === slug)?.label || slug,
      remove: () => toggle("brand", slug),
    });
  }
  for (const key of ["sale", "popular", "available"]) {
    if (!selected[key]) continue;
    const label =
      key === "available"
        ? t(
            selected.available === "true"
              ? "filters.inStock"
              : "filters.outOfStock",
          )
        : t("catalog." + key);
    chips.push({ key, label, remove: () => setMany({ [key]: null }) });
  }
  if (selected.minPrice !== null || selected.maxPrice !== null) {
    const from = selected.minPrice ?? options.bounds.min;
    const to = selected.maxPrice ?? options.bounds.max;
    chips.push({
      key: "price",
      label: `${from} – ${to} ₴`,
      remove: () => setMany({ minPrice: null, maxPrice: null }),
    });
  }

  return {
    selected,
    results,
    options,
    chips,
    categoryState,
    subcategories,
    selectCategory,
    toggle,
    setMany,
    reset,
  };
}
