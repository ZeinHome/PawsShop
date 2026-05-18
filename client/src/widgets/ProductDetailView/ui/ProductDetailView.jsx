"use client";

import { useState } from "react";
import { Swiper, SwiperSlide } from "swiper/react";
import { Navigation, Thumbs } from "swiper/modules";
import Image from "next/image";

import ProductVariantSelector from "@entities/ProductItem/ui/common/ProductVariantSelector";
import ProductPrice from "@entities/ProductItem/ui/common/ProductPrice";
import AddToCartButton from "@features/addToCartButton";
import { ProductCounter } from "@shared";

import "swiper/css";
import "swiper/css/navigation";
import "swiper/css/thumbs";
import "./ProductDetailView.scss";

const ProductDetailView = ({ product, locale }) => {
  const { title, code, images, description, variants } = product;
  const [activeVariant, setActiveVariant] = useState(variants?.[0] || null);
  const [quantity, setQuantity] = useState(1);
  const [thumbsSwiper, setThumbsSwiper] = useState(null);

  const productImages = images && images.length > 0 ? images : ['/img/placeholder.png'];

  return (
    <div className="product-detail">
      <div className="product-detail__gallery">
        <Swiper
          modules={[Navigation, Thumbs]}
          navigation
          thumbs={{ swiper: thumbsSwiper }}
          className="product-detail__main-swiper"
        >
          {productImages.map((img, index) => (
            <SwiperSlide key={index}>
              <div className="product-detail__image">
                <Image src={img} alt={`${title} - фото ${index + 1}`} fill />
              </div>
            </SwiperSlide>
          ))}
        </Swiper>

        <Swiper
          modules={[Thumbs]}
          onSwiper={setThumbsSwiper}
          spaceBetween={10}
          slidesPerView={3}
          watchSlidesProgress
          className="product-detail__thumbs-swiper"
        >
          {productImages.map((img, index) => (
            <SwiperSlide key={index}>
              <div className="product-detail__thumb">
                <Image src={img} alt={`${title} - миниатюра ${index + 1}`} fill />
              </div>
            </SwiperSlide>
          ))}
        </Swiper>
      </div>

      <div className="product-detail__info">
        <div className="product-detail__code">Код: {code}</div>
        <h1 className="product-detail__title">{title}</h1>

        {description && (
          <p className="product-detail__description">{description}</p>
        )}

        <ProductVariantSelector
          variants={variants}
          onChange={setActiveVariant}
        />

        <ProductPrice variant={activeVariant} />

        <div className="product-detail__actions">
          <ProductCounter
            initialValue={quantity}
            onChange={setQuantity}
            isAvailable={activeVariant?.stock > 0}
          />
          <AddToCartButton
            product={product}
            variant={activeVariant}
            quantity={quantity}
          />
        </div>
      </div>
    </div>
  );
};

export default ProductDetailView;
