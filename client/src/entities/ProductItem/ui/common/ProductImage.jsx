"use client";

import { useState, useEffect } from "react";

const FALLBACK_IMAGE = "/img/placeholder.png";

const isValidSrc = (src) => {
  return (
    typeof src === "string" && src.trim() !== ""
  );
};

const ProductImage = ({ src, alt }) => {
  const [imgSrc, setImgSrc] = useState(
    FALLBACK_IMAGE,
  );

  useEffect(() => {
    if (isValidSrc(src)) {
      setImgSrc(src);
    } else {
      setImgSrc(FALLBACK_IMAGE);
    }
  }, [src]);

  const handleError = () => {
    if (imgSrc !== FALLBACK_IMAGE) {
      setImgSrc(FALLBACK_IMAGE);
    }
  };

  return (
    <img
      src={imgSrc}
      alt={alt || "Завантаження товару"}
      onError={handleError}
      loading="lazy"
    />
  );
};

export default ProductImage;
