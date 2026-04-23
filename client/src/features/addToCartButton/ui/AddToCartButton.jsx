"use client";

import { useTranslations } from "@shared";
import { useAddToCart } from "../model/useAddToCart";

const AddToCartButton = ({ product }) => {
  const { t } = useTranslations();

  const { isAdded, isAvailable, handleAdd } =
    useAddToCart(product);

  let text = t("cart.add");
  let stateClass = "";

  if (!isAvailable) {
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
      disabled={!isAvailable}
    >
      <span>{text}</span>
    </button>
  );
};

export default AddToCartButton;
