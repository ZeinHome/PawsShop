"use client";

import { useEffect, useState } from "react";
import { useFilters } from "@shared/lib/hooks/useFilters";
import {
  useTranslations,
  getCategoryMenuConfig,
} from "@shared";
import { getCategories } from "@shared/api/categoriesApi";

const Filters = () => {
  const { locale, t } = useTranslations();
  const { get, setMany } = useFilters();

  const [categories, setCategories] = useState(
    () => getCategoryMenuConfig([]),
  );
  const [isLoading, setIsLoading] =
    useState(true);
  const [hasError, setHasError] = useState(false);
  const [retryCount, setRetryCount] = useState(0);

  const activeCategory = get("category") || "all";
  const activeSub = get("subcategory");
  const sale = get("sale");
  const availability = get("available") || "";

  useEffect(() => {
    let isCurrent = true;

    const loadCategories = async () => {
      setIsLoading(true);
      setHasError(false);

      try {
        const data = await getCategories();
        const mappedCategories =
          getCategoryMenuConfig(data);

        if (isCurrent) {
          setCategories(mappedCategories);
        }
      } catch (error) {
        if (isCurrent) {
          console.error(error);
          setHasError(true);
        }
      } finally {
        if (isCurrent) {
          setIsLoading(false);
        }
      }
    };

    loadCategories();

    return () => {
      isCurrent = false;
    };
  }, [retryCount]);

  return (
    <div className="filters">
      <h3>{t("filters.categories")}</h3>

      {/*  <label className="filters__availability-label">
        <span>{t("filters.availability")}</span>
        <select
          className="filters__availability"
          value={availability}
          onChange={(event) =>
            setMany({
              available:
                event.target.value || null,
            })
          }
        >
          <option value="">
            {t("filters.availabilityAll")}
          </option>
          <option value="true">
            {t("filters.inStock")}
          </option>
          <option value="false">
            {t("filters.outOfStock")}
          </option>
        </select>
      </label> */}

      {isLoading && (
        <p
          className="filters__status"
          role="status"
          aria-live="polite"
        >
          {t("categoryMenu.loadingCategories")}
        </p>
      )}

      {hasError && (
        <div
          className="filters__error"
          role="alert"
          aria-live="assertive"
        >
          <p>
            {t(
              "categoryMenu.categoriesLoadError",
            )}
          </p>
          <button
            type="button"
            onClick={() =>
              setRetryCount((count) => count + 1)
            }
          >
            {t(
              "categoryMenu.retryLoadingCategories",
            )}
          </button>
        </div>
      )}

      <label>
        <input
          type="radio"
          className="filters__radio"
          checked={
            activeCategory === "all" && !sale
          }
          onChange={() => {
            setMany({
              category: "all",
              subcategory: null,
              sale: null,
            });
          }}
        />
        {t("filters.all")}
      </label>

      {categories.map((cat) => {
        const isSale = cat.type === "special";

        return (
          <div
            className="filters__wrapper"
            key={cat.key}
          >
            <label>
              <input
                type="radio"
                className="filters__radio"
                checked={
                  isSale
                    ? sale === "true"
                    : activeCategory === cat.key
                }
                onChange={() => {
                  if (isSale) {
                    setMany({
                      sale: "true",
                      category: null,
                      subcategory: null,
                    });
                  } else {
                    setMany({
                      category: cat.key,
                      subcategory: null,
                      sale: null,
                    });
                  }
                }}
              />
              {cat.label?.[locale]}
            </label>

            {!isSale &&
              activeCategory === cat.key &&
              cat.children.length > 0 && (
                <div className="filters__sub">
                  {cat.children.map((sub) => (
                    <label key={sub.key}>
                      <input
                        type="radio"
                        className="filters__radio"
                        checked={
                          activeSub === sub.key
                        }
                        onChange={() =>
                          setMany({
                            subcategory: sub.key,
                          })
                        }
                      />
                      {sub.label?.[locale]}
                    </label>
                  ))}
                </div>
              )}
          </div>
        );
      })}
    </div>
  );
};

export default Filters;
