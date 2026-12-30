"use client";

import Link from "next/link";
import { useTranslations } from "@shared";

const cards = [
  { key: "dogs", image: "dogs" },
  { key: "cats", image: "cats" },
  { key: "aquarium", image: "aqua" },
  { key: "pond", image: "pond" },
  { key: "sale", image: "promo" },
];

export default function CategoryGrid() {
  const { locale, t } = useTranslations();

  return (
    <nav className="category-margin" aria-label={t("header.catalog")}>
      <ul className="category-grid">
        {cards.map(({ key, image }) => (
          <li key={key} className="category-grid__item">
            <Link
              href={{
                pathname: `/${locale}/categories`,
                query: key === "sale" ? { sale: "true" } : { category: key },
              }}
              prefetch={false}
              className={`category-grid__link category-grid__link--${image}`}
            >
              <span className="category-grid__label">
                {t(`categoryMenu.${key}`)}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
