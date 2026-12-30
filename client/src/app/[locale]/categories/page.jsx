import {
  Breadcrumbs,
  getCatalogBreadcrumbs,
  getLocalizedProducts,
  getTranslations,
} from "@shared";
import CatalogContent from "./CatalogContent";
import { API_URL as api } from "@shared/api/baseUrl";

export default async function CategoriesPage({ params, searchParams }) {
  const { locale } = await params;
  const t = getTranslations(locale);
  const query = await searchParams;
  // Keep product-specific attributes on the API. Interactive filters use a stable assortment.
  const attributes = new URLSearchParams();
  for (const key of ["flavors", "age", "size", "special"]) {
    if (query[key]) attributes.set(key, query[key]);
  }
  let products;
  try {
    const url = api + "/products" + (attributes.size ? "?" + attributes : "");
    const response = await fetch(url, { cache: "no-store" });
    if (!response.ok) throw new Error("Products API: " + response.status);
    const data = await response.json();
    if (!Array.isArray(data)) throw new Error("Invalid products response");
    products = getLocalizedProducts(data, locale);
  } catch (error) {
    console.error("Failed to load catalog", error);
  }

  return (
    <div className="catalog-page section-margin">
      <div className="container">
        <Breadcrumbs items={getCatalogBreadcrumbs(t, locale)} />
        {products ? (
          <CatalogContent products={products} />
        ) : (
          <p className="catalog-page__empty" role="alert">
            {t("catalog.error")}
          </p>
        )}
      </div>
    </div>
  );
}
