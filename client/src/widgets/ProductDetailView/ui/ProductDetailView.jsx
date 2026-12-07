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
import { ProductCounter } from "@shared";

import { getProductDetailT } from "../productDetail.i18n";

import "swiper/css";
import "swiper/css/navigation";
import "swiper/css/thumbs";
import "./ProductDetailView.scss";

const HIDDEN_CHARACTERISTICS = ["brandSlug"];
const LONG_TEXT_LIMIT = 100;

/**
 * Разбирает описание на блоки: абзацы и список преимуществ (маркер "•").
 * Не зависит от языка и конкретных слов в тексте.
 *
 * Лучший вариант на будущее — хранить описание в БД уже структурированным
 * (абзацы + массив преимуществ), тогда парсер не понадобится.
 */
const parseDescription = (desc) => {
  if (!desc) return [];

  const [head, ...bullets] = desc
    .split("•")
    .map((s) => s.trim());
  const blocks = [];

  const pushParagraphs = (text) => {
    text
      .split(/\n+/)
      .map((p) => p.trim())
      .filter(Boolean)
      .forEach((p) =>
        blocks.push({ type: "text", text: p }),
      );
  };

  // Нет маркеров — обычный текст
  if (bullets.length === 0) {
    pushParagraphs(head);
    return blocks;
  }

  // Заголовок списка — последняя строка/фраза перед первым "•", оканчивающаяся на ":"
  const titleMatch = head.match(
    /^([\s\S]*?)([^.!?\n]+:)\s*$/,
  );
  const intro = titleMatch ? titleMatch[1] : head;
  const listTitle = titleMatch
    ? titleMatch[2].trim()
    : null;
  pushParagraphs(intro);

  // В последнем пункте может «приклеиться» обычный текст после списка:
  // отделяем его по переносу строки или по границе предложения.
  const items = [...bullets];
  let tail = "";
  const last = items[items.length - 1];
  const breakAt = last.search(
    /\n|(?<=[.!?])\s+(?=[A-ZА-ЯІЇЄҐ])/,
  );
  if (breakAt > -1) {
    items[items.length - 1] = last
      .slice(0, breakAt)
      .trim();
    tail = last.slice(breakAt).trim();
  }

  blocks.push({
    type: "benefits",
    title: listTitle,
    items: items.filter(Boolean),
  });
  if (tail) pushParagraphs(tail);

  return blocks;
};

const formatCharacteristic = (value) => {
  if (Array.isArray(value))
    return value.filter(Boolean).join(", ");
  if (value && typeof value === "object")
    return "";
  return value === null || value === undefined
    ? ""
    : String(value);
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

  const characteristicRows = useMemo(
    () =>
      Object.entries(characteristics || {})
        .filter(
          ([key]) =>
            !HIDDEN_CHARACTERISTICS.includes(key),
        )
        .map(([key, value]) => ({
          key,
          label:
            t.characteristicLabels[key] || key,
          value: formatCharacteristic(value),
        }))
        .filter((row) => row.value),
    [characteristics, t],
  );

  const isInStock =
    activeVariant?.availability === "in_stock";

  return (
    <div className="product-detail">
      <div className="product-detail__gallery">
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

      {characteristicRows.length > 0 && (
        <section className="product-detail__characteristics">
          <h2 className="product-detail__characteristics-title">
            {t.characteristics}
          </h2>
          <dl className="product-detail__characteristics-list">
            {characteristicRows.map(
              ({ key, label, value }) => {
                const isLongText =
                  value.length > LONG_TEXT_LIMIT;
                return (
                  <div
                    key={key}
                    className={`product-detail__characteristic ${
                      isLongText
                        ? "product-detail__characteristic--full"
                        : ""
                    }`}
                  >
                    <dt className="product-detail__characteristic-label">
                      {label}
                    </dt>
                    <dd className="product-detail__characteristic-value">
                      {value}
                    </dd>
                  </div>
                );
              },
            )}
          </dl>
        </section>
      )}
    </div>
  );
};

export default ProductDetailView;
