import {
  Breadcrumbs,
  getCatalogBreadcrumbs,
  getLocalizedProducts,
  getTranslations,
} from "@shared";

import Filters from "@features/filters";
import ProductGrid from "@widgets/ProductGrid";
import CatalogSwiper from "@widgets/CatalogSwiper";

const CategoriesPage = async ({
  searchParams,
  params,
}) => {
  const { locale } = await params;
  const t = getTranslations(locale);

  const resolvedParams = await searchParams;
  const query = new URLSearchParams(
    resolvedParams,
  );

  const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

  const res = await fetch(
    `${API_URL}/products?${query.toString()}`,
    {
      cache: "no-store",
      headers: {
        'Cache-Control': 'no-cache',
      }
    },
  );

  const products = await res.json();
  const localizedProducts = getLocalizedProducts(
    products,
    locale,
  );

  return (
    <div className="catalog-page section-margin">
      <div className="container">
        <Breadcrumbs items={getCatalogBreadcrumbs(t, locale)} />
        

        <div className="catalog-page__layout section-margin">
          <Filters />
          <ProductGrid
            products={localizedProducts}
          />
        </div>

        <CatalogSwiper
          title={t("filters.sale")}
          products={localizedProducts.filter(
            (p) =>
              p.variants?.some(
                (v) => v.price?.discount,
              ),
          )}
          showLink={false}
        />
      </div>
    </div>
  );
};

export default CategoriesPage;
