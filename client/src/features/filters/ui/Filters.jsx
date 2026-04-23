"use client";

import { useFilters } from "@shared/lib/hooks/useFilters";
import {
  useTranslations,
  getCategoryMenuConfig,
} from "@shared";

const Filters = () => {
  const { t } = useTranslations();
  const { get, set, setMany } = useFilters();

  const categories = getCategoryMenuConfig(t);

  const activeCategory = get("category") || "all";
  const activeSub = get("subcategory");
  const sale = get("sale");

  return (
    <div className="filters">
      <h3>{t("filters.categories")}</h3>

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
              {cat.label}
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
                      {sub.label}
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
