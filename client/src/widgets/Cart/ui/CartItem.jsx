"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useCart } from "@shared";

const CartItem = ({ item }) => {
  const { updateQuantity, removeFromCart } = useCart();
  const [isRemoving, setIsRemoving] = useState(false);

  const { id, name, slug, price, salePrice, image, quantity, stock, variant } = item;

  // Используем salePrice если есть, иначе price
  const currentPrice = salePrice || price;
  const subtotal = currentPrice * quantity;

  const handleIncrement = () => {
    if (quantity < stock) {
      updateQuantity(id, quantity + 1);
    }
  };

  const handleDecrement = () => {
    if (quantity === 1) {
      // Показываем confirm при удалении последнего товара
      const confirmed = window.confirm(`Видалити "${name}" з кошика?`);
      if (confirmed) {
        removeFromCart(id);
      }
    } else {
      updateQuantity(id, quantity - 1);
    }
  };

  const handleRemove = () => {
    const confirmed = window.confirm(`Видалити "${name}" з кошика?`);
    if (confirmed) {
      setIsRemoving(true);
      setTimeout(() => {
        removeFromCart(id);
      }, 200);
    }
  };

  return (
    <div className={`cart-item ${isRemoving ? "cart-item--removing" : ""}`}>
      <Link href={`/product/${slug}`} className="cart-item__image">
        <Image
          src={image}
          alt={name}
          width={80}
          height={80}
          style={{ objectFit: "cover" }}
        />
      </Link>

      <div className="cart-item__info">
        <Link href={`/product/${slug}`} className="cart-item__name">
          {name}
        </Link>
        {variant?.label && (
          <p className="cart-item__variant">{variant.label}</p>
        )}
        <div className="cart-item__price">
          {salePrice && (
            <span className="cart-item__price-old">{price} ₴</span>
          )}
          <span className="cart-item__price-current">{currentPrice} ₴</span>
        </div>
      </div>

      <div className="cart-item__quantity">
        <button
          className="cart-item__quantity-btn"
          onClick={handleDecrement}
          aria-label="Зменшити кількість"
        >
          −
        </button>
        <span className="cart-item__quantity-value">{quantity}</span>
        <button
          className="cart-item__quantity-btn"
          onClick={handleIncrement}
          disabled={quantity >= stock}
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
        ×
      </button>
    </div>
  );
};

export default CartItem;
