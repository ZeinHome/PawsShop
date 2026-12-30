"use client";

import { useState } from "react";
import { memo } from "react";
import Link from "next/link";
import { useLocale } from "@shared";
import { getSaleVariant } from "@shared/lib/utils/getSaleProducts";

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
  initialSku,
  preferSale = false,
}) => {
  const { slug, title, images } = product;
  const variants = product.variants ?? [];
  const [selectedSku, setSelectedSku] = useState(null);
  const activeVariant =
    variants.find((v) => v.sku === selectedSku && v.availability === "in_stock") ||
    (initialSku && variants.find((v) => v.sku === initialSku)) ||
    (preferSale && getSaleVariant(variants)) ||
    variants.find((v) => v.availability === "in_stock") ||
    variants[0] ||
    null;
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
          title={title}
          onClick={onProductClick}
        >
          <ProductTitle title={title} />
        </Link>

        <ProductVariantSelector
          variants={variants}
          activeVariant={activeVariant}
          onChange={(variant) => setSelectedSku(variant.sku)}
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
