"use client";

import { useCart } from "@shared";
import Image from "next/image";
import {
  getCartItemPriceDetails,
  getCartItemTotal,
  getCartTotalPrice,
} from "@shared/lib/cartPricing";

const OrderSummary = ({ shipping = 0, priceOverrides = {} }) => {
  const { items } = useCart();

  const subtotal = getCartTotalPrice(items, priceOverrides);
  const total = subtotal + shipping;

  if (items.length === 0) {
    return (
      <div className="order-summary">
        <h2 className="order-summary__title">Ваше замовлення</h2>
        <p className="order-summary__empty">Кошик порожній</p>
      </div>
    );
  }

  return (
    <div className="order-summary">
      <h2 className="order-summary__title">Ваше замовлення</h2>

      <div className="order-summary__items">
        {items.map((item, index) => {
          const { currentPrice, oldPrice } = getCartItemPriceDetails(
            item,
            priceOverrides,
          );
          const itemTotal = getCartItemTotal(item, priceOverrides);

          return (
            <div key={item.id || item.variantId || index} className="order-summary__item">
              <div className="order-summary__item-image">
                <Image
                  src={item.image}
                  alt={item.name}
                  width={60}
                  height={60}
                  style={{ objectFit: "cover" }}
                />
              </div>

              <div className="order-summary__item-info">
                <h3 className="order-summary__item-name">{item.name}</h3>
                {item.variant?.label && (
                  <p className="order-summary__item-variant">
                    {item.variant.label}
                  </p>
                )}
                <p className="order-summary__item-quantity">
                  Кількість: {item.quantity}
                </p>
              </div>

              <div className="order-summary__item-price">
                {oldPrice !== null && (
                  <span className="order-summary__item-price-old">
                    {oldPrice} ₴
                  </span>
                )}
                <span className="order-summary__item-price-current">
                  {itemTotal} ₴
                </span>
              </div>
            </div>
          );
        })}
      </div>

      <div className="order-summary__totals">
        <div className="order-summary__row">
          <span>Підсумок:</span>
          <span>{subtotal} ₴</span>
        </div>

        <div className="order-summary__row">
          <span>Доставка:</span>
          <span>{shipping === 0 ? "Безкоштовно" : `${shipping} ₴`}</span>
        </div>

        <div className="order-summary__row order-summary__row--total">
          <span>Всього:</span>
          <span>{total} ₴</span>
        </div>
      </div>
    </div>
  );
};

export default OrderSummary;
