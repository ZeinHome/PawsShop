"use client";

import { useMemo, useState } from "react";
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
import ProductCharacteristics from "@widgets/ProductCharacteristics";
import { ProductCounter } from "@shared";

import { getProductDetailT } from "../productDetail.i18n";

import "swiper/css";
import "swiper/css/navigation";
import "swiper/css/thumbs";
import "./ProductDetailView.scss";

/**
 * Разбирает описание на блоки: абзацы и список преимуществ.
 * Работает на любом языке и не зависит от конкретных слов.
 *
 * Список распознаётся в двух случаях:
 *  1) строки начинаются с маркера (•, -, –, *, ·);
 *  2) строка заканчивается на ":", а за ней идут короткие строки без точки в конце
 *     (так бывает, когда маркеры потерялись при копировании текста).
 *
 * Лучший вариант на будущее — хранить описание в БД уже структурированным
 * (абзацы + массив преимуществ), тогда парсер не понадобится.
 */
const BULLET_RE = /^[•·*\-–]\s*/;
const SENTENCE_END_RE = /[.!?…]$/;
const MAX_ITEM_LENGTH = 140;

const isBullet = (line) => BULLET_RE.test(line);
const isPlainItem = (line) =>
  !SENTENCE_END_RE.test(line) &&
  !line.endsWith(":") &&
  line.length <= MAX_ITEM_LENGTH;
const stripBullet = (line) =>
  line.replace(BULLET_RE, "").trim();

const parseDescription = (desc) => {
  if (!desc) return [];

  // "•" внутри строки превращаем в отдельные строки
  const lines = desc
    .replace(/\s*•\s*/g, "\n• ")
    .split(/\n+/)
    .map((line) => line.trim())
    .filter(Boolean);

  const blocks = [];
  let i = 0;

  const collectItems = (startIndex) => {
    const items = [];
    let j = startIndex;
    while (
      j < lines.length &&
      (isBullet(lines[j]) ||
        isPlainItem(lines[j]))
    ) {
      items.push(stripBullet(lines[j]));
      j += 1;
    }
    return { items, next: j };
  };

  while (i < lines.length) {
    const line = lines[i];

    // Список без заголовка
    if (isBullet(line)) {
      const { items, next } = collectItems(i);
      blocks.push({
        type: "benefits",
        title: null,
        items,
      });
      i = next;
      continue;
    }

    // Заголовок списка + элементы
    if (
      line.endsWith(":") &&
      i + 1 < lines.length
    ) {
      const nextLine = lines[i + 1];
      if (
        isBullet(nextLine) ||
        isPlainItem(nextLine)
      ) {
        const { items, next } = collectItems(
          i + 1,
        );
        blocks.push({
          type: "benefits",
          title: line,
          items,
        });
        i = next;
        continue;
      }
    }

    blocks.push({ type: "text", text: line });
    i += 1;
  }

  return blocks;
};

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

  const t = getProductDetailT(locale);

  const [activeVariant, setActiveVariant] =
    useState(
      variants?.find(
        (variant) =>
          variant.availability === "in_stock",
      ) ||
        variants?.[0] ||
        null,
    );
  const [quantity, setQuantity] = useState(1);
  const [thumbsSwiper, setThumbsSwiper] =
    useState(null);

  const productImages =
    images && images.length > 0
      ? images
      : ["/img/placeholder.png"];

  const descriptionBlocks = useMemo(
    () => parseDescription(description),
    [description],
  );

  const isInStock =
    activeVariant?.availability === "in_stock";

  return (
    <div className="product-detail">
      <div className="product-detail__gallery">
        <div className="product-detail__gallery-inner">
          <Swiper
            modules={[Navigation, Thumbs]}
            navigation
            thumbs={{
              swiper:
                thumbsSwiper &&
                !thumbsSwiper.destroyed
                  ? thumbsSwiper
                  : null,
            }}
            className="product-detail__main-swiper"
          >
            {productImages.map((img, index) => (
              <SwiperSlide key={index}>
                <div className="product-detail__image">
                  <Image
                    src={img}
                    alt={t.photoAlt(
                      title,
                      index + 1,
                    )}
                    fill
                    sizes="(max-width: 968px) 100vw, 560px"
                    priority={index === 0}
                  />
                </div>
              </SwiperSlide>
            ))}
          </Swiper>

          {productImages.length > 1 && (
            <Swiper
              modules={[Thumbs]}
              onSwiper={setThumbsSwiper}
              spaceBetween={10}
              slidesPerView={4}
              watchSlidesProgress
              className="product-detail__thumbs-swiper"
            >
              {productImages.map((img, index) => (
                <SwiperSlide key={index}>
                  <div className="product-detail__thumb">
                    <Image
                      src={img}
                      alt={t.thumbAlt(
                        title,
                        index + 1,
                      )}
                      fill
                      sizes="120px"
                    />
                  </div>
                </SwiperSlide>
              ))}
            </Swiper>
          )}
        </div>
      </div>

      <div className="product-detail__info">
        <h1 className="product-detail__title">
          {title}
        </h1>

        <div className="product-detail__meta">
          {activeVariant && (
            <span
              className={`product-detail__stock ${
                isInStock
                  ? "product-detail__stock--in"
                  : "product-detail__stock--out"
              }`}
            >
              {isInStock
                ? t.inStock
                : t.outOfStock}
            </span>
          )}
          {code && (
            <span className="product-detail__code">
              {t.productCode}: {code}
            </span>
          )}
        </div>

        <div className="product-detail__buy">
          <ProductVariantSelector
            variants={variants}
            activeVariant={activeVariant}
            onChange={setActiveVariant}
          />

          <ProductPrice variant={activeVariant} />

          <div className="product-detail__actions">
            <ProductCounter
              initialValue={quantity}
              onChange={setQuantity}
              isAvailable={isInStock}
            />
            <AddToCartButton
              product={product}
              variant={activeVariant}
              quantity={quantity}
            />
          </div>
        </div>

        {descriptionBlocks.length > 0 && (
          <div className="product-detail__description">
            {descriptionBlocks.map(
              (block, index) =>
                block.type === "benefits" ? (
                  <div
                    key={index}
                    className="product-detail__benefits"
                  >
                    {block.title && (
                      <h3 className="product-detail__benefits-title">
                        {block.title}
                      </h3>
                    )}
                    <ul className="product-detail__benefits-list">
                      {block.items.map(
                        (item, i) => (
                          <li key={i}>{item}</li>
                        ),
                      )}
                    </ul>
                  </div>
                ) : (
                  <p
                    key={index}
                    className="product-detail__description-text"
                  >
                    {block.text}
                  </p>
                ),
            )}
          </div>
        )}
      </div>

      <ProductCharacteristics
        characteristics={characteristics}
        t={t}
      />
    </div>
  );
};

export default ProductDetailView;
