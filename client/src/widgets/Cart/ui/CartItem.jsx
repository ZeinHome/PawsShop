"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";

import {
  useCart,
  useLocale,
  useToast,
  IconDeleteTrash,
} from "@shared";
import {
  getCartItemPriceDetails,
  getCartItemTotal,
} from "@shared/lib/cartPricing";

const REMOVE_ANIMATION_MS = 200;

const getErrorMessage = (error, fallback) =>
  error.response?.data?.message ||
  error.message ||
  fallback;

const CartItem = ({ item }) => {
  const { updateQuantity, removeFromCart } =
    useCart();
  const { showError } = useToast();
  const locale = useLocale();
  const [isRemoving, setIsRemoving] =
    useState(false);

  const {
    id,
    variantId,
    name,
    slug,
    image,
    quantity,
    variant,
  } = item;

  const cartItem = {
    ...item,
    id: id || variantId,
  };
  const { currentPrice, oldPrice } = getCartItemPriceDetails(item);
  const subtotal = getCartItemTotal(item);
  const productLink = `/${locale}/product/${slug}`;
  const canIncrement = Number.isSafeInteger(
    quantity + 1,
  );
  const showUnitPrice =
    oldPrice !== null || quantity > 1;
  const confirmMessage = `Видалити "${name}" з кошика?`;

  const changeQuantity = async (nextQuantity) => {
    try {
      await updateQuantity(
        cartItem,
        nextQuantity,
      );
    } catch (error) {
      showError(
        getErrorMessage(
          error,
          "Не удалось изменить количество",
        ),
      );
    }
  };

  const removeItem = async () => {
    try {
      await removeFromCart(cartItem);
      return true;
    } catch (error) {
      showError(
        getErrorMessage(
          error,
          "Не удалось удалить товар",
        ),
      );
      return false;
    }
  };

  const handleIncrement = () => {
    if (canIncrement) {
      changeQuantity(quantity + 1);
    }
  };

  const handleDecrement = () => {
    if (quantity > 1) {
      changeQuantity(quantity - 1);
      return;
    }

    if (window.confirm(confirmMessage)) {
      removeItem();
    }
  };

  const handleRemove = () => {
    if (!window.confirm(confirmMessage)) {
      return;
    }

    setIsRemoving(true);

    setTimeout(async () => {
      const isRemoved = await removeItem();

      if (!isRemoved) {
        setIsRemoving(false);
      }
    }, REMOVE_ANIMATION_MS);
  };

  return (
    <div
      className={`cart-item${
        isRemoving ? " cart-item--removing" : ""
      }`}
    >
      <Link
        href={productLink}
        className="cart-item__image"
      >
        <Image
          src={image}
          alt={name}
          width={80}
          height={80}
          style={{ objectFit: "cover" }}
        />
      </Link>

      <div className="cart-item__info">
        <Link
          href={productLink}
          className="cart-item__name"
        >
          {name}
        </Link>

        {variant?.label && (
          <p className="cart-item__variant">
            {variant.label}
          </p>
        )}

        {showUnitPrice && (
          <div className="cart-item__price">
            {oldPrice !== null && (
              <span className="cart-item__price-old">
                {oldPrice} ₴
              </span>
            )}

            <span className="cart-item__price-current">
              {currentPrice} ₴
            </span>

            {quantity > 1 && (
              <span className="cart-item__price-multiplier">
                × {quantity}
              </span>
            )}
          </div>
        )}
      </div>

      <div className="cart-item__quantity">
        <button
          className="cart-item__quantity-btn"
          onClick={handleDecrement}
          aria-label="Зменшити кількість"
        >
          −
        </button>

        <span className="cart-item__quantity-value">
          {quantity}
        </span>

        <button
          className="cart-item__quantity-btn"
          onClick={handleIncrement}
          disabled={!canIncrement}
          aria-label="Збільшити кількість"
        >
          +
        </button>
      </div>

      <div className="cart-item__subtotal">
        {subtotal} ₴
      </div>

      <button
        className="cart-item__remove"
        onClick={handleRemove}
        aria-label="Видалити товар"
      >
        <IconDeleteTrash />
      </button>
    </div>
  );
};

export default CartItem;
