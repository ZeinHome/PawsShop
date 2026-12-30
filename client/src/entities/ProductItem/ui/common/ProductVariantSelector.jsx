"use client";

const ProductVariantSelector = ({
  variants = [],
  activeVariant,
  onChange,
}) => {
  const variantList = Array.isArray(variants) ? variants : [];

  return (
    <div className="product-item-variant-selector">
      {variantList.map((variant) => {
        const isOutOfStock = variant.availability !== "in_stock";

        return (
          <button
            key={variant.sku}
            type="button"
            aria-pressed={activeVariant?.sku === variant.sku}
            onClick={() => onChange(variant)}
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
