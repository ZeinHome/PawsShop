"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "@shared";
import Link from "next/link";

import { getCategories } from "@shared/api/categoriesApi";
import { mapCategoriesToMenu } from "@shared/lib/mappers/mapCategoriesToMenu";

const CategoryMenu = () => {
  const { locale } = useTranslations();

  const [categories, setCategories] = useState(
    [],
  );
  const [active, setActive] = useState(null);

  useEffect(() => {
    const load = async () => {
      try {
        const data = await getCategories();
        const mapped = mapCategoriesToMenu(data);
        setCategories(mapped);
      } catch (e) {
        console.error(e);
      }
    };

    load();
  }, []);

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
