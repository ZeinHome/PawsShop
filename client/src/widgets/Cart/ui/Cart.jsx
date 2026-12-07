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

const MIN_ORDER_AMOUNT = 400;

const getItemKey = (item) =>
  item.id ||
  item.variantId ||
  `${item.productId}-${item.variant?.sku}`;

const EmptyCart = ({ onContinue }) => (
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
      Додайте товари до кошика, щоб продовжити
      покупки
    </p>

    <button
      className="cart__continue-shopping"
      onClick={onContinue}
    >
      Продовжити покупки
    </button>
  </div>
);

const CartFooter = ({
  totalPrice,
  totalItems,
  onCheckout,
  onContinue,
}) => {
  const isMinimumReached =
    totalPrice >= MIN_ORDER_AMOUNT;
  const remaining = Math.ceil(
    MIN_ORDER_AMOUNT - totalPrice,
  );
  const progress = Math.min(
    100,
    Math.round(
      (totalPrice / MIN_ORDER_AMOUNT) * 100,
    ),
  );

  return (
    <div className="cart__footer">
      <div
        id="cart-minimum"
        className={`cart__minimum${
          isMinimumReached
            ? " cart__minimum--reached"
            : ""
        }`}
      >
        <span>
          {isMinimumReached
            ? "✓ Мінімальне замовлення досягнуто"
            : `Додайте ще на ${remaining} ₴ до мінімального замовлення`}
        </span>

        <div
          className="cart__minimum-bar"
          role="progressbar"
          aria-label="Прогрес до мінімального замовлення"
          aria-valuemin={0}
          aria-valuemax={MIN_ORDER_AMOUNT}
          aria-valuenow={Math.min(
            totalPrice,
            MIN_ORDER_AMOUNT,
          )}
        >
          <span
            className="cart__minimum-fill"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      <div className="cart__summary">
        <div className="cart__summary-row">
          <span>Товари ({totalItems})</span>
          <span>{totalPrice} ₴</span>
        </div>

        <div className="cart__summary-row">
          <span>Доставка</span>
          <span>
            розраховується під час оформлення
          </span>
        </div>
      </div>

      <div className="cart__total">
        <span>Разом</span>
        <span className="cart__total-price">
          {totalPrice} ₴
        </span>
      </div>

      <button
        className="cart__checkout"
        onClick={onCheckout}
        disabled={!isMinimumReached}
        aria-describedby="cart-minimum"
      >
        Оформити замовлення
      </button>

      <button
        className="cart__continue-link"
        onClick={onContinue}
      >
        Продовжити покупки
      </button>
    </div>
  );
};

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

  const isEmpty = items.length === 0;
  const totalPrice = getTotalPrice();
  const totalItems = getTotalItems();

  const handleCheckout = () => {
    closeModal();
    router.push(`/${locale}/checkout`);
  };

  return (
    <>
      <div
        className="cart-overlay"
        onClick={closeModal}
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
            onClick={closeModal}
            aria-label="Закрити"
          >
            ×
          </button>
        </div>

        <div className="cart__content">
          {isEmpty ? (
            <EmptyCart onContinue={closeModal} />
          ) : (
            <div className="cart__items">
              {items.map((item) => (
                <CartItem
                  key={getItemKey(item)}
                  item={item}
                />
              ))}
            </div>
          )}
        </div>

        {!isEmpty && (
          <CartFooter
            totalPrice={totalPrice}
            totalItems={totalItems}
            onCheckout={handleCheckout}
            onContinue={closeModal}
          />
        )}
      </div>
    </>
  );
};

export default Cart;
