"use client";

import { useState } from "react";
import {
  Swiper,
  SwiperSlide,
} from "swiper/react";
import {
  Navigation,
  Thumbs,
} from "swiper/modules";
import Image from "next/image";

import ProductVariantSelector from "@entities/ProductItem/ui/common/ProductVariantSelector";
import ProductPrice from "@entities/ProductItem/ui/common/ProductPrice";
import AddToCartButton from "@features/addToCartButton";
import { ProductCounter } from "@shared";

import "swiper/css";
import "swiper/css/navigation";
import "swiper/css/thumbs";
import "./ProductDetailView.scss";

const ProductDetailView = ({
  product,
  locale,
}) => {
  const {
    title,
    code,
    images,
    description,
    variants,
    characteristics,
  } = product;
  const [activeVariant, setActiveVariant] =
    useState(
      variants?.find((variant) => variant.availability === "in_stock")
        || variants?.[0]
        || null,
    );
  const [quantity, setQuantity] = useState(1);
  const [thumbsSwiper, setThumbsSwiper] =
    useState(null);

  const productImages =
    images && images.length > 0
      ? images
      : ["/img/placeholder.png"];

  // Функция для парсинга и форматирования описания
  const parseDescription = (desc) => {
    if (!desc) return null;

    // Разделяем по ключевым словам
    const parts = desc.split(
      /(?=Переваги корму:|Гарбуз є|Диня багата)/,
    );

    return parts.map((part, index) => {
      // Если это список преимуществ
      if (part.includes("Переваги корму:")) {
        const [title, ...benefits] = part
          .split("•")
          .map((s) => s.trim());
        return (
          <div
            key={index}
            className="product-detail__benefits"
          >
            <h3 className="product-detail__benefits-title">
              {title}
            </h3>
            <ul className="product-detail__benefits-list">
              {benefits
                .filter((b) => b)
                .map((benefit, i) => (
                  <li key={i}>{benefit}</li>
                ))}
            </ul>
          </div>
        );
      }

      // Обычный текст
      return part.trim() ? (
        <p
          key={index}
          className="product-detail__description-text"
        >
          {part.trim()}
        </p>
      ) : null;
    });
  };

  // Маппинг ключей характеристик на читаемые названия
  const characteristicLabels = {
    manufacturer: "Производитель",
    brand: "Бренд",
    mainFlavor: "Основной вкус",
    mainIngredients: "Основные ингредиенты",
    composition: "Состав",
    vitamins: "Витамины и добавки",
    feedingRecommendations:
      "Рекомендации по кормлению",
    country: "Страна производства",
    animal: "Животное",
    breedSize: "Размер породы",
    ageCategory: "Возраст животного",
    feedType: "Вид корма",
    feedClass: "Класс корма",
    packaging: "Форма выпуска",
    shelfLife: "Срок годности",
  };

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
                <Image
                  src={img}
                  alt={`${title} - фото ${index + 1}`}
                  fill
                />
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
                <Image
                  src={img}
                  alt={`${title} - миниатюра ${index + 1}`}
                  fill
                />
              </div>
            </SwiperSlide>
          ))}
        </Swiper>
      </div>

      <div className="product-detail__info">
        <div className="product-detail__code">
          Код: {code}
        </div>
        <h1 className="product-detail__title">
          {title}
        </h1>

        {description && (
          <div className="product-detail__description">
            {parseDescription(description)}
          </div>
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
            isAvailable={activeVariant?.availability === "in_stock"}
          />
          <AddToCartButton
            product={product}
            variant={activeVariant}
            quantity={quantity}
          />
        </div>

        {/* Характеристики товара */}
        {characteristics &&
          Object.keys(characteristics).length >
            0 && (
            <div className="product-detail__characteristics">
              <h2 className="product-detail__characteristics-title">
                Характеристики
              </h2>
              <div className="product-detail__characteristics-list">
                {Object.entries(
                  characteristics,
                ).map(([key, value]) => {
                  if (
                    key === "brandSlug" ||
                    !value
                  )
                    return null;

                  const label =
                    characteristicLabels[key] ||
                    key;
                  const isLongText =
                    typeof value === "string" &&
                    value.length > 100;

                  return (
                    <div
                      key={key}
                      className={`product-detail__characteristic ${isLongText ? "product-detail__characteristic--full" : ""}`}
                    >
                      <div className="product-detail__characteristic-label">
                        {label}:
                      </div>
                      <div className="product-detail__characteristic-value">
                        {isLongText ? (
                          <div className="product-detail__characteristic-text">
                            {value}
                          </div>
                        ) : (
                          value
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
      </div>
    </div>
  );
};

export default ProductDetailView;
