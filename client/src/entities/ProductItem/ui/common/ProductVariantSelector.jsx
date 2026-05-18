"use client";

import { useState, useEffect } from "react";

const ProductVariantSelector = ({
  variants,
  onChange,
}) => {
  const [activeId, setActiveId] = useState(
    variants[0]?.sku,
  );

  useEffect(() => {
    if (!variants?.length) return;

    const firstVariant = variants[0];
    setActiveId(firstVariant.sku);
    onChange?.(firstVariant);
  }, [variants, onChange]);

  const handleSelect = (variant) => {
    if (variant.stock === 0) return;

    setActiveId(variant.sku);
    onChange?.(variant);
  };

  return (
    <div className="product-item-variant-selector">
      {variants.map((variant) => {
        const isOutOfStock = variant.stock === 0;

        return (
          <button
            key={variant.sku}
            onClick={() => handleSelect(variant)}
            disabled={isOutOfStock}
            className={`product-item-variant-selector__item ${
              activeId === variant.sku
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
