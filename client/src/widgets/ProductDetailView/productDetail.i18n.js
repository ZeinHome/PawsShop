import uk from "@shared/i18n/uk.json";
import ru from "@shared/i18n/ru.json";

export const DEFAULT_LOCALE = "uk";

const dictionaries = { uk, ru };

const fill = (template, values) =>
  template.replace(
    /\{(\w+)\}/g,
    (_, key) => values[key] ?? "",
  );

const get = (obj, path) =>
  path
    .split(".")
    .reduce((o, key) => o?.[key], obj);

export const getProductDetailT = (locale) => {
  const loc = dictionaries[locale]
    ? locale
    : DEFAULT_LOCALE;

  // от более приоритетного к менее приоритетному
  const sources = [
    dictionaries[loc],
    dictionaries[DEFAULT_LOCALE],
  ];

  const pick = (path) => {
    for (const source of sources) {
      const value = get(source, path);
      if (typeof value === "string") return value;
    }
    return path;
  };

  // подписи характеристик: украинские как запасные, текущая локаль перекрывает
  const characteristicLabels = [...sources]
    .reverse()
    .reduce(
      (acc, source) => ({
        ...acc,
        ...(source?.product
          ?.characteristicLabels || {}),
        weight: pick("product.weight"),
        dailyNorm: pick("product.dailyNorm"),
        monthsShort: pick("product.monthsShort"),
      }),
      {},
    );

  return {
    home: pick("breadcrumbs.home"),
    catalog: pick("breadcrumbs.catalog"),
    inStock: pick("filters.inStock"),
    outOfStock: pick("filters.outOfStock"),
    productCode: pick("product.code"),
    characteristics: pick(
      "product.characteristics",
    ),
    photoAlt: (title, n) =>
      fill(pick("product.photoAlt"), {
        title,
        n,
      }),
    thumbAlt: (title, n) =>
      fill(pick("product.thumbAlt"), {
        title,
        n,
      }),
    characteristicLabels,
  };
};
