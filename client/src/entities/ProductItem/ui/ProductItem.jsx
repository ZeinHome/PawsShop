"use client";

import { useState } from "react";
import { memo } from "react";
import Link from "next/link";
import { useLocale } from "@shared";

import ProductImage from "./common/ProductImage";
import ProductTitle from "./common/ProductTitle";
import ProductPrice from "./common/ProductPrice";
import ProductVariantSelector from "./common/ProductVariantSelector";
import DiscountBadge from "./common/DiscountBadge";
import Favorite from "./common/Favorite";

import AddToCartButton from "@features/addToCartButton";

const ProductItem = ({
  product,
  onProductClick,
}) => {
  const { slug, title, images, variants } =
    product;
  const [activeVariant, setActiveVariant] =
    useState(
      variants?.find((variant) => variant.availability === "in_stock")
        || variants?.[0]
        || null,
    );
  const locale = useLocale();

  const productUrl = `/${locale}/product/${slug}`;
  const firstImage = images?.[0] || null;

  return (
    <div className="product-item">
      <Link
        href={productUrl}
        className="product-item__image"
        onClick={onProductClick}
      >
        <ProductImage
          src={firstImage}
          alt={title}
        />
      </Link>

      <div className="product-item__info">
        <Link
          href={productUrl}
          className="product-item__title-link"
          onClick={onProductClick}
        >
          <ProductTitle title={title} />
        </Link>

        <ProductVariantSelector
          variants={variants}
          onChange={setActiveVariant}
        />

        <ProductPrice variant={activeVariant} />
      </div>

      <div className="product-item__bottom">
        <AddToCartButton
          product={product}
          variant={activeVariant}
        />
      </div>

      <DiscountBadge variant={activeVariant} />
      <Favorite productId={product._id || product.id} product={product} />
    </div>
  );
};

export default memo(ProductItem);
