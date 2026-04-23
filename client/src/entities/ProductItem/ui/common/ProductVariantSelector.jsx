"use client";

import { useState, useEffect } from "react";

const ProductVariantSelector = ({
  variants,
  onChange,
}) => {
  const [activeId, setActiveId] = useState(
    variants[0]?.id,
  );

  useEffect(() => {
    if (!variants?.length) return;

    const firstVariant = variants[0];
    setActiveId(firstVariant.id);
    onChange?.(firstVariant);
  }, [variants, onChange]);

  const handleSelect = (variant) => {
    setActiveId(variant.id);
    onChange?.(variant);
  };

  return (
    <div className="product-item-variant-selector">
      {variants.map((variant) => (
        <button
          key={variant.id}
          onClick={() => handleSelect(variant)}
          className={`product-item-variant-selector__item ${
            activeId === variant.id
              ? "active"
              : ""
          }`}
        >
          <p> {variant.label}</p>
        </button>
      ))}
    </div>
  );
};

export default ProductVariantSelector;
