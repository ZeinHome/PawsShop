"use client";

import { useState, useEffect } from "react";

const ProductVariantSelector = ({
  variants = [],
  onChange,
}) => {
  const variantList = Array.isArray(variants) ? variants : [];
  const firstAvailableVariant = variantList.find(
    (variant) => variant.availability === "in_stock",
  );
  const initialVariant = firstAvailableVariant || variantList[0];
  const [activeId, setActiveId] = useState(initialVariant?.sku);
  const activeVariant = variantList.find(
    (variant) => (
      variant.sku === activeId
      && variant.availability === "in_stock"
    ),
  ) || initialVariant;

  useEffect(() => {
    if (activeVariant) {
      onChange?.(activeVariant);
    }
  }, [activeVariant, onChange]);

  const handleSelect = (variant) => {
    if (variant.availability !== "in_stock") return;

    setActiveId(variant.sku);
    onChange?.(variant);
  };

  return (
    <div className="product-item-variant-selector">
      {variantList.map((variant) => {
        const isOutOfStock = variant.availability !== "in_stock";

        return (
          <button
            key={variant.sku}
            onClick={() => handleSelect(variant)}
            disabled={isOutOfStock}
            className={`product-item-variant-selector__item ${
              activeVariant?.sku === variant.sku
                ? "active"
                : ""
            } ${isOutOfStock ? "out-of-stock" : ""}`}
          >
            <p>{variant.label}</p>
          </button>
        );
      })}
    </div>
  );
};

export default ProductVariantSelector;
