"use client";

import { useTranslations } from "@shared";
import { useAddToCart } from "../model/useAddToCart";
import { IconDeleteTrash } from "@shared";

const AddToCartButton = ({
  product,
  variant = null,
  quantity = 1,
}) => {
  const { t } = useTranslations();

  const {
    isAdded,
    isAvailable,
    isLoading,
    isRemoving,
    handleAdd,
    handleRemove,
  } = useAddToCart(product, variant, quantity);

  let text = t("cart.add");
  let stateClass = "";

  if (isLoading) {
    text = "Додавання...";
    stateClass = "loading";
  } else if (isRemoving) {
    text = "Видалення...";
    stateClass = "loading";
  } else if (!isAvailable) {
    text = t("cart.out");
    stateClass = "disabled";
  } else if (isAdded) {
    text = t("cart.added");
    stateClass = "active";
  }

  return (
    <div className="add-to-cart-actions">
      <button
        className={`product-item__button ${stateClass}`}
        onClick={handleAdd}
        disabled={
          !isAvailable ||
          isAdded ||
          isLoading ||
          isRemoving
        }
      >
        <span>{text}</span>
      </button>
      {isAdded && (
        <button
          className="product-item__button product-item__button--remove"
          onClick={handleRemove}
          disabled={isLoading || isRemoving}
          aria-label="Видалити вибраний варіант із кошика"
          title="Видалити з кошика"
        >
          <IconDeleteTrash />
        </button>
      )}
    </div>
  );
};

export default AddToCartButton;
