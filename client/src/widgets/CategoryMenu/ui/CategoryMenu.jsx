"use client";

import { useState } from "react";
import {
  useTranslations,
  getCategoryMenuConfig,
} from "@shared";
import Link from "next/link";

const CategoryMenu = () => {
  const { t, locale } = useTranslations();
  const categories = getCategoryMenuConfig(t);

  const [active, setActive] = useState(null);

  const getHref = (item) => {
    if (item.type === "special") {
      return `/${locale}/categories?sale=true`;
    }

    return `/${locale}/categories?category=${item.key}`;
  };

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
              {item.label}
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
                    {child.label}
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
