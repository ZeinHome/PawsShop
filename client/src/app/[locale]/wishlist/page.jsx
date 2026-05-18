"use client";

import { useTranslations } from "@shared";
import "./styles.scss";

export default function WishlistPage() {
  const { t } = useTranslations();

  return (
    <div className="wishlist-page">
      <div className="container">
        <h1 className="wishlist-page__title">{t("wishlist.title")}</h1>
        <div className="wishlist-page__content">
          <p className="wishlist-page__empty">{t("wishlist.empty")}</p>
        </div>
      </div>
    </div>
  );
}
