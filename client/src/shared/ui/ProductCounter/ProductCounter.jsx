"use client";

import { useState } from "react";
import "./ProductCounter.scss";

const ProductCounter = ({
  initialValue = 1,
  min = 1,
  max = Number.MAX_SAFE_INTEGER,
  onChange,
  isAvailable = true,
}) => {
  const [count, setCount] = useState(initialValue);

  const handleIncrement = () => {
    if (count < max && isAvailable) {
      const newCount = count + 1;
      setCount(newCount);
      onChange?.(newCount);
    }
  };

  const handleDecrement = () => {
    if (count > min) {
      const newCount = count - 1;
      setCount(newCount);
      onChange?.(newCount);
    }
  };

  const handleChange = (e) => {
    const value = parseInt(e.target.value) || min;
    const newCount = Math.max(min, Math.min(max, value));
    setCount(newCount);
    onChange?.(newCount);
  };

  return (
    <div className="product-counter">
      <button
        className="product-counter__button"
        onClick={handleDecrement}
        disabled={count <= min}
        aria-label="Уменьшить количество"
      >
        −
      </button>
      <input
        type="number"
        className="product-counter__input"
        value={count}
        onChange={handleChange}
        min={min}
        max={max}
        disabled={!isAvailable}
      />
      <button
        className="product-counter__button"
        onClick={handleIncrement}
        disabled={count >= max || !isAvailable}
        aria-label="Увеличить количество"
      >
        +
      </button>
    </div>
  );
};

export default ProductCounter;
