"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "@shared";
import Link from "next/link";

import { getCategories } from "@shared/api/categoriesApi";
import { mapCategoriesToMenu } from "@shared/lib/mappers/mapCategoriesToMenu";

const CategoryMenu = ({
  variant = "desktop",
  onNavigate,
}) => {
  const { locale, t } = useTranslations();

  const [categories, setCategories] = useState(
    [],
  );
  const [active, setActive] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    let isCurrent = true;

    const load = async () => {
      setIsLoading(true);
      setHasError(false);

      try {
        const data = await getCategories();
        const mapped = mapCategoriesToMenu(data);

        if (!isCurrent) {
          return;
        }

        setCategories(mapped);
      } catch (e) {
        if (!isCurrent) {
          return;
        }

        console.error(e);
        setHasError(true);
      } finally {
        if (isCurrent) {
          setIsLoading(false);
        }
      }
    };

    load();

    return () => {
      isCurrent = false;
    };
  }, [retryCount]);

  const getHref = (item) => {
    if (item.type === "special") {
      return `/${locale}/categories?sale=true`;
    }

    return `/${locale}/categories?category=${item.key}`;
  };

  if (variant === "mobile") {
    return (
      <nav
        className="category-menu__mobile"
        aria-label={t("header.catalog")}
      >
        {isLoading && (
          <div
            className="category-menu__status"
            role="status"
            aria-live="polite"
          >
            {t("categoryMenu.loadingCategories")}
          </div>
        )}

        {hasError && (
          <div
            className="category-menu__error"
            role="alert"
            aria-live="assertive"
          >
            <p>{t("categoryMenu.categoriesLoadError")}</p>
            <button
              type="button"
              onClick={() =>
                setRetryCount((count) => count + 1)
              }
            >
              {t("categoryMenu.retryLoadingCategories")}
            </button>
          </div>
        )}

        <ul className="category-menu category-menu--mobile">
          {categories.map((item) => {
            const isExpanded = active === item.key;
            const submenuId =
              `category-menu-submenu-${item.key}`;

            return (
              <li
                key={item.key}
                className="category-menu__item"
              >
                <div className="category-menu__row">
                  <Link
                    href={getHref(item)}
                    className="category-menu__link category-menu__link--mobile"
                    onClick={onNavigate}
                  >
                    <span className="category-menu__icon">
                      {item.icon}
                    </span>
                    <span className="category-menu__title">
                      {item.label?.[locale]}
                    </span>
                  </Link>

                  {item.children.length > 0 && (
                    <button
                      type="button"
                      className="category-menu__toggle"
                      aria-expanded={isExpanded}
                      aria-controls={submenuId}
                      aria-label={`${t(
                        isExpanded
                          ? "categoryMenu.collapseSubcategories"
                          : "categoryMenu.expandSubcategories",
                      )}: ${item.label?.[locale]}`}
                      onClick={() =>
                        setActive(
                          isExpanded ? null : item.key,
                        )
                      }
                    >
                      <span aria-hidden="true">
                        {isExpanded ? "−" : "+"}
                      </span>
                    </button>
                  )}
                </div>

                {item.children.length > 0 && (
                  <ul
                    id={submenuId}
                    className="category-menu__dropdown category-menu__dropdown--mobile"
                    hidden={!isExpanded}
                  >
                    {isExpanded &&
                      item.children.map((child) => (
                        <li key={child.key}>
                          <Link
                            href={`/${locale}/categories?category=${item.key}&subcategory=${child.key}`}
                            className="category-menu__subitem"
                            onClick={onNavigate}
                          >
                            {child.label?.[locale]}
                          </Link>
                        </li>
                      ))}
                  </ul>
                )}
              </li>
            );
          })}
        </ul>
      </nav>
    );
  }

  return (
    <ul className="category-menu section-margin">
      {categories.map((item) => (
        <li
          key={item.key}
          className="category-menu__item"
          onMouseEnter={() => setActive(item.key)}
          onMouseLeave={() => setActive(null)}
        >
          <Link
            href={getHref(item)}
            className="category-menu__link"
          >
            <div className="category-menu__icon">
              {item.icon}
            </div>

            <p className="category-menu__title">
              {item.label?.[locale]}
            </p>
          </Link>

          {item.children.length > 0 && (
            <ul
              className={`category-menu__dropdown ${
                active === item.key
                  ? "is-open"
                  : ""
              }`}
            >
              {item.children.map((child) => (
                <li key={child.key}>
                  <Link
                    href={`/${locale}/categories?category=${item.key}&subcategory=${child.key}`}
                    className="category-menu__subitem"
                  >
                    {child.label?.[locale]}
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </li>
      ))}
    </ul>
  );
};

export default CategoryMenu;
