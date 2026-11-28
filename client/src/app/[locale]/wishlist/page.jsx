"use client";

import { useTranslations, useWishlist } from "@shared";
import ProductItem from "@entities/ProductItem";
import "./styles.scss";

export default function WishlistPage() {
  const { t } = useTranslations();
  const { items } = useWishlist();

  return (
    <div className="wishlist-page">
      <div className="container">
        <h1 className="wishlist-page__title">{t("wishlist.title")}</h1>

        {items.length === 0 ? (
          <div className="wishlist-page__content">
            <p className="wishlist-page__empty">{t("wishlist.empty")}</p>
          </div>
        ) : (
          <div className="wishlist-page__grid">
            {items.map((product) => (
              <ProductItem
                key={product._id}
                product={product}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
