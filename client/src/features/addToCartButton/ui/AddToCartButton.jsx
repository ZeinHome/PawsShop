"use client";

import { useTranslations } from "@shared";
import { useAddToCart } from "../model/useAddToCart";

const AddToCartButton = ({ product, variant = null, quantity = 1 }) => {
  const { t } = useTranslations();

  const { isAdded, isAvailable, isLoading, handleAdd } =
    useAddToCart(product, variant, quantity);

  let text = t("cart.add");
  let stateClass = "";

  if (isLoading) {
    text = "Додавання...";
    stateClass = "loading";
  } else if (!isAvailable) {
    text = t("cart.out");
    stateClass = "disabled";
  } else if (isAdded) {
    text = t("cart.added");
    stateClass = "active";
  }

  return (
    <button
      className={`product-item__button ${stateClass}`}
      onClick={handleAdd}
      disabled={!isAvailable || isLoading}
    >
      <span>{text}</span>
    </button>
  );
};

export default AddToCartButton;
