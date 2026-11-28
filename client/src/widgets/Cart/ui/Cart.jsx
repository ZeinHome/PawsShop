"use client";

import { useRouter } from "next/navigation";

import {
  useModals,
  useCart,
  useTranslations,
  MODALS,
} from "@shared";

import CartItem from "./CartItem";
import "./cart.scss";

const Cart = () => {
  const router = useRouter();

  const { locale } = useTranslations();

  const { modal, closeModal, registerModalRef } =
    useModals();

  const { items, getTotalPrice, getTotalItems } =
    useCart();

  if (modal.type !== MODALS.CART) {
    return null;
  }

  const handleClose = () => {
    closeModal();
  };

  const handleContinueShopping = () => {
    closeModal();
  };

  const handleCheckout = () => {
    closeModal();
    router.push(`/${locale}/checkout`);
  };

  const isEmpty = items.length === 0;
  const totalPrice = getTotalPrice();
  const totalItems = getTotalItems();

  return (
    <>
      <div
        className="cart-overlay"
        onClick={handleClose}
      />

      <div
        className="cart"
        ref={registerModalRef}
      >
        <div className="cart__header">
          <h2 className="cart__title">
            Кошик
            {!isEmpty && ` (${totalItems})`}
          </h2>

          <button
            className="cart__close"
            onClick={handleClose}
            aria-label="Закрити"
          >
            ×
          </button>
        </div>

        <div className="cart__content">
          {isEmpty ? (
            <div className="cart__empty">
              <div className="cart__empty-icon">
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

              <h3 className="cart__empty-title">
                Ваш кошик порожній
              </h3>

              <p className="cart__empty-text">
                Додайте товари до кошика, щоб
                продовжити покупки
              </p>

              <button
                className="cart__continue-shopping"
                onClick={handleContinueShopping}
              >
                Продовжити покупки
              </button>
            </div>
          ) : (
            <div className="cart__items">
              {items.map((item) => (
                <CartItem
                  key={item.id}
                  item={item}
                />
              ))}
            </div>
          )}
        </div>

        {!isEmpty && (
          <div className="cart__footer">
            <div className="cart__total">
              <span>Разом:</span>

              <span className="cart__total-price">
                {totalPrice} ₴
              </span>
            </div>

            <button
              className="cart__checkout"
              onClick={handleCheckout}
            >
              Оформити замовлення
            </button>
          </div>
        )}
      </div>
    </>
  );
};

export default Cart;
