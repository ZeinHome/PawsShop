"use client";

import Image from "next/image";
import Link from "next/link";
import { useCart, useTranslations, IconPaw } from "@shared";
import {
  getCartItemPriceDetails,
  getCartItemPriceKey,
  getCartItemTotal,
  getCartTotalPrice,
} from "@shared/lib/cartPricing";

export default function OrderSummary({ shipping = 0, priceOverrides = {} }) {
  const { items } = useCart();
  const { t, locale } = useTranslations();
  const subtotal = getCartTotalPrice(items, priceOverrides);
  const currency = new Intl.NumberFormat(locale === "uk" ? "uk-UA" : "ru-UA", {
    maximumFractionDigits: 2,
  });
  const money = (value) => currency.format(value) + " ₴";

  return (
    <div className="order-summary">
      <div className="order-summary__header">
        <h2>{t("checkout.summary")}</h2>
        <Link href={`/${locale}/cart`}>{t("checkout.edit")}</Link>
      </div>
      <ul>
        {items.map((item, index) => {
          const { currentPrice, oldPrice } = getCartItemPriceDetails(
            item,
            priceOverrides,
          );
          const name = item.name || item.title;
          return (
            <li key={getCartItemPriceKey(item) || item.id || index}>
              <div className="order-summary__image">
                {item.image ? (
                  <Image
                    src={item.image}
                    alt=""
                    width={60}
                    height={60}
                    unoptimized
                  />
                ) : (
                  <IconPaw />
                )}
              </div>
              <div className="order-summary__info">
                <strong>
                  {typeof name === "string" ? name : name?.[locale] || name?.uk}
                </strong>
                <small>
                  {[
                    item.variant?.label,
                    item.quantity + " × " + money(currentPrice),
                  ]
                    .filter(Boolean)
                    .join(" · ")}
                </small>
              </div>
              <div className="order-summary__price">
                {oldPrice !== null && (
                  <del>{money(oldPrice * item.quantity)}</del>
                )}
                <strong>{money(getCartItemTotal(item, priceOverrides))}</strong>
              </div>
            </li>
          );
        })}
      </ul>
      <dl>
        <div>
          <dt>{t("checkout.products")}</dt>
          <dd>{money(subtotal)}</dd>
        </div>
        <div>
          <dt>{t("account.delivery")}</dt>
          <dd>{shipping ? money(shipping) : t("checkout.free")}</dd>
        </div>
        <div>
          <dt>{t("account.total")}</dt>
          <dd>{money(subtotal + shipping)}</dd>
        </div>
      </dl>
    </div>
  );
}
