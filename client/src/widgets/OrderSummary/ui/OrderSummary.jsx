"use client";

import { useCart } from "@shared";
import Image from "next/image";

const OrderSummary = ({ shipping = 0 }) => {
  const { items, getTotalPrice } = useCart();

  const subtotal = getTotalPrice();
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
        {items.map((item) => {
          const currentPrice = item.salePrice || item.price;
          const itemTotal = currentPrice * item.quantity;

          return (
            <div key={item.id} className="order-summary__item">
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
                {item.salePrice && (
                  <span className="order-summary__item-price-old">
                    {item.price} ₴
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
