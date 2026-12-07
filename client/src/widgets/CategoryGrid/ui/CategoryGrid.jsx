"use client";

import {
  useEffect,
  useMemo,
  useState,
} from "react";
import { useTranslations } from "@shared";
import Link from "next/link";

import { getCategories } from "@shared/api/categoriesApi";
import { mapCategoriesToMenu } from "@shared/lib/mappers/mapCategoriesToMenu";

const CARD_ORDER = [
  "dogs",
  "cats",
  "aqua",
  "pond",
  "promo",
];
const CARD_BY_KEY = {
  dogs: "dogs",
  dog: "dogs",
  cats: "cats",
  cat: "cats",
  aquarium: "aqua",
  aquariums: "aqua",
  aqua: "aqua",
  pond: "pond",
  ponds: "pond",
  sale: "promo",
  promo: "promo",
};

const getCardId = (item, index) => {
  if (item.type === "special") {
    return "promo";
  }

  return (
    CARD_BY_KEY[item.key] ?? CARD_ORDER[index]
  );
};

const cardRank = (cardId) => {
  const rank = CARD_ORDER.indexOf(cardId);

  return rank === -1 ? 99 : rank;
};

const SKELETON_ITEMS = [0, 1, 2, 3, 4];

const CategoryMenu = ({
  variant = "desktop",
  onNavigate,
}) => {
  const { locale, t } = useTranslations();

  const [categories, setCategories] = useState(
    [],
  );
  const [active, setActive] = useState(null);
  const [isLoading, setIsLoading] =
    useState(true);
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

  // Порядок блоков в сетке фиксирован дизайном: первый — большой (собаки).
  const cards = useMemo(
    () =>
      categories
        .map((item, index) => ({
          item,
          cardId: getCardId(item, index),
        }))
        .sort(
          (a, b) =>
            cardRank(a.cardId) -
            cardRank(b.cardId),
        ),
    [categories],
  );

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
            <p>
              {t(
                "categoryMenu.categoriesLoadError",
              )}
            </p>
            <button
              type="button"
              onClick={() =>
                setRetryCount(
                  (count) => count + 1,
                )
              }
            >
              {t(
                "categoryMenu.retryLoadingCategories",
              )}
            </button>
          </div>
        )}

        <ul className="category-menu category-menu--mobile">
          {categories.map((item) => {
            const isExpanded =
              active === item.key;
            const submenuId = `category-menu-submenu-${item.key}`;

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
                          isExpanded
                            ? null
                            : item.key,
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
                      item.children.map(
                        (child) => (
                          <li key={child.key}>
                            <Link
                              href={`/${locale}/categories?category=${item.key}&subcategory=${child.key}`}
                              className="category-menu__subitem"
                              onClick={onNavigate}
                            >
                              {
                                child.label?.[
                                  locale
                                ]
                              }
                            </Link>
                          </li>
                        ),
                      )}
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
    <nav
      className="category-margin"
      aria-label={t("header.catalog")}
    >
      {hasError && (
        <div
          className="category-grid__error"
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

      <ul
        className="category-grid "
        aria-busy={isLoading}
      >
        {isLoading &&
          categories.length === 0 &&
          SKELETON_ITEMS.map((i) => (
            <li
              key={i}
              className="category-grid__item"
            >
              <div
                className="category-grid__skeleton"
                aria-hidden="true"
              />
            </li>
          ))}

        {cards.map(({ item, cardId }) => (
          <li
            key={item.key}
            className="category-grid__item"
            onMouseEnter={() =>
              setActive(item.key)
            }
            onMouseLeave={() => setActive(null)}
          >
            <Link
              href={getHref(item)}
              className={`category-grid__link${
                cardId
                  ? ` category-grid__link--${cardId}`
                  : ""
              }`}
            >
              <span className="category-grid__label">
                {item.label?.[locale]}
              </span>
            </Link>

            {item.children.length > 0 && (
              <ul
                className={`category-grid__dropdown ${
                  active === item.key
                    ? "is-open"
                    : ""
                }`}
              >
                {item.children.map((child) => (
                  <li key={child.key}>
                    <Link
                      href={`/${locale}/categories?category=${item.key}&subcategory=${child.key}`}
                      className="category-grid__subitem"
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
    </nav>
  );
};

export default CategoryMenu;
