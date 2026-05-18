"use client";

import { useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import { useCart } from "@shared";
import CartItem from "@widgets/Cart/ui/CartItem";
import styles from "./page.module.scss";

export default function CartPage() {
  const router = useRouter();
  const params = useParams();
  const locale = params.locale || "uk";
  const { items, getTotalPrice, getTotalItems } = useCart();

  const isEmpty = items.length === 0;
  const totalPrice = getTotalPrice();
  const totalItems = getTotalItems();

  const handleCheckout = () => {
    router.push(`/${locale}/checkout`);
  };

  const handleContinueShopping = () => {
    router.push(`/${locale}`);
  };

  return (
    <div className={styles.container}>
      <div className={styles.cartPage}>
        <h1 className={styles.title}>
          Кошик {!isEmpty && `(${totalItems})`}
        </h1>

        {isEmpty ? (
          <div className={styles.empty}>
            <div className={styles.emptyIcon}>
              <svg
                width="64"
                height="64"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
              >
                <path d="M9 2L7.17 4H3a1 1 0 00-1 1v14a1 1 0 001 1h18a1 1 0 001-1V5a1 1 0 00-1-1h-4.17L15 2H9z" />
                <circle cx="12" cy="13" r="3" />
              </svg>
            </div>
            <h2 className={styles.emptyTitle}>Ваш кошик порожній</h2>
            <p className={styles.emptyText}>
              Додайте товари до кошика, щоб продовжити покупки
            </p>
            <button
              className={styles.continueButton}
              onClick={handleContinueShopping}
            >
              Продовжити покупки
            </button>
          </div>
        ) : (
          <>
            <div className={styles.items}>
              {items.map((item) => (
                <CartItem key={item.id} item={item} />
              ))}
            </div>

            <div className={styles.footer}>
              <div className={styles.total}>
                <span>Разом:</span>
                <span className={styles.totalPrice}>{totalPrice} ₴</span>
              </div>
              <button className={styles.checkoutButton} onClick={handleCheckout}>
                Оформити замовлення
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
