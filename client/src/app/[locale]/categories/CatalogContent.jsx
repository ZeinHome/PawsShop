"use client";

import { useTranslations } from "@shared";
import { getSaleProducts } from "@shared/lib/utils/getSaleProducts";
import Filters, {
  AppliedFilters,
  SortSelect,
  useCatalogFilters,
} from "@features/filters";
import PriceRange from "@features/priceRange";
import ProductGrid from "@widgets/ProductGrid";
import CatalogSwiper from "@widgets/CatalogSwiper";

export default function CatalogContent({ products }) {
  const { t } = useTranslations();
  const model = useCatalogFilters(products);
  const { results, selected, options, chips, setMany, reset } = model;
  const popular = results.filter((product) => product.isPopular);

  return (
    <>
      <div className="catalog-page__layout section-margin">
        <Filters model={model}>
          <PriceRange
            bounds={options.bounds}
            minPrice={selected.minPrice}
            maxPrice={selected.maxPrice}
            onChange={setMany}
          />
        </Filters>
        <div className="catalog-page__toolbar">
          <p role="status">
            {t("filters.found")} <strong>{results.length}</strong>
          </p>
          <SortSelect
            value={selected.sort}
            onChange={(sort) => setMany({ sort })}
          />
        </div>
        <div className="catalog-page__results">
          <AppliedFilters chips={chips} reset={reset} />
          {results.length ? (
            <ProductGrid
              products={results}
              sort={selected.sort}
              preferSale={selected.sale}
            />
          ) : (
            <div className="catalog-page__no-results">
              <h2>
                {t(products.length ? "filters.noResults" : "catalog.empty")}
              </h2>
              {!!chips.length && (
                <button
                  type="button"
                  className="filters__reset"
                  onClick={reset}
                >
                  {t("filters.reset")}
                </button>
              )}
            </div>
          )}
        </div>
      </div>
      {!selected.sale && (
        <CatalogSwiper
          title={t("catalog.sale")}
          products={getSaleProducts(results)}
          preferSale
          showLink={false}
        />
      )}
      {!selected.popular && (
        <CatalogSwiper
          title={t("catalog.popular")}
          products={popular}
          preferSale={selected.sale}
          showLink={false}
        />
      )}
    </>
  );
}
