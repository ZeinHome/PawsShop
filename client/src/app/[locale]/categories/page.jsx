"use client";

import { useSearchParams } from "next/navigation";

import {
  Breadcrumbs,
  getCatalogBreadcrumbs,
  filterProducts,
  getLocalizedProducts,
} from "@shared";

import { mockProducts } from "@shared/api/mockProducts";
import { useTranslations } from "@shared";

import Filters from "@features/filters";
import ProductGrid from "@widgets/ProductGrid";
import { getSaleProducts } from "@shared/lib/utils/getSaleProducts";
import CatalogSwiper from "@widgets/CatalogSwiper";

const CategoriesPage = () => {
  const searchParams = useSearchParams();
  const { t, locale } = useTranslations();

  const items = getCatalogBreadcrumbs(t, locale);

  const localizedProducts = getLocalizedProducts(mockProducts, locale);

  const products = filterProducts(
    localizedProducts,
    searchParams,
  );

  const saleProducts =
    getSaleProducts(localizedProducts);

  return (
    <div className="catalog-page section-margin">
      <div className="container">
        <Breadcrumbs items={items} />

        <div className="catalog-page__layout section-margin">
          <Filters />

          <ProductGrid products={products} />
        </div>

        <CatalogSwiper
          title={t("catalog.sale")}
          products={saleProducts}
          showLink={false}
        />
      </div>
    </div>
  );
};

export default CategoriesPage;
