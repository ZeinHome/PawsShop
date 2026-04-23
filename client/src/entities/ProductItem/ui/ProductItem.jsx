"use client";

import { useState } from "react";
import { memo } from "react";

import ProductImage from "./common/ProductImage";
import ProductTitle from "./common/ProductTitle";
import ProductPrice from "./common/ProductPrice";
import ProductVariantSelector from "./common/ProductVariantSelector";
import DiscountBadge from "./common/DiscountBadge";

import AddToCartButton from "@features/addToCartButton";

const ProductItem = ({ product }) => {
  const {
    title,
    code,
    image,
    variants,
    properties,
  } = product;
  const [activeVariant, setActiveVariant] =
    useState(variants?.[0] || null);

  return (
    <div className="product-item">
      <div className="product-item__image">
        <ProductImage src={image} alt={title} />
      </div>

      <div className="product-item__info">
        <ProductTitle title={title} />

        <ProductVariantSelector
          variants={variants}
          onChange={setActiveVariant}
        />

        <ProductPrice variant={activeVariant} />
      </div>

      <div className="product-item__bottom">
        <AddToCartButton product={product} />
      </div>

      <DiscountBadge variant={activeVariant} />
    </div>
  );
};

export default memo(ProductItem);
