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
  const dict =
    dictionaries[locale] ||
    dictionaries[DEFAULT_LOCALE];
  const fallback = dictionaries[DEFAULT_LOCALE];

  // Ищет ключ в нужной локали, иначе берёт украинскую версию
  const pick = (path) =>
    get(dict, path) ??
    get(fallback, path) ??
    path;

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
    characteristicLabels: {
      ...(fallback.product
        ?.characteristicLabels || {}),
      ...(dict.product?.characteristicLabels ||
        {}),
    },
  };
};
