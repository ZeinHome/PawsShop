"use client";

import { useState } from "react";
import { useTranslations } from "@shared";

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

function PriceInput({
  label,
  value,
  min,
  max,
  emptyValue,
  disabled,
  onChange,
}) {
  const [text, setText] = useState(null);
  function commit() {
    if (text === null) return;
    const number = text.trim() ? Number(text.replace(",", ".")) : emptyValue;
    if (Number.isFinite(number)) onChange(clamp(number, min, max));
    setText(null);
  }

  return (
    <label className="price-range__input">
      <span>{label}</span>
      <input
        type="text"
        disabled={disabled}
        inputMode="decimal"
        autoComplete="off"
        value={text ?? value}
        onFocus={(e) => e.target.select()}
        onChange={(e) => {
          const next = e.target.value;
          if (!/^\d{0,10}([.,]\d{0,2})?$/.test(next)) return;
          setText(next);
          const number = Number(next.replace(",", "."));
          if (next && number >= min && number <= max) onChange(number);
        }}
        onBlur={commit}
        onKeyDown={(e) => {
          if (e.key === "Enter") e.currentTarget.blur();
        }}
      />
    </label>
  );
}

export default function PriceRange({ bounds, minPrice, maxPrice, onChange }) {
  const { t } = useTranslations();
  const { min, max } = bounds;
  const high = clamp(maxPrice ?? max, min, max);
  const low = clamp(minPrice ?? min, min, high);
  const percent = (value) =>
    max > min ? ((value - min) / (max - min)) * 100 + "%" : "0%";
  const setLow = (value) =>
    onChange({ minPrice: value <= min ? null : Math.min(value, high) });
  const setHigh = (value) =>
    onChange({ maxPrice: value >= max ? null : Math.max(value, low) });
  const fixed = min === max;
  const sliderPrice = (value) => {
    if (value <= min || value >= max) return clamp(value, min, max);
    return clamp(
      max - min < 1 ? Number(value.toFixed(2)) : Math.round(value),
      min,
      max,
    );
  };

  return (
    <div className="price-range">
      <div className="price-range__inputs">
        <PriceInput
          label={t("filters.from")}
          disabled={fixed}
          value={low}
          min={min}
          max={high}
          emptyValue={min}
          onChange={setLow}
        />
        <span aria-hidden="true">–</span>
        <PriceInput
          label={t("filters.to")}
          disabled={fixed}
          value={high}
          min={low}
          max={max}
          emptyValue={max}
          onChange={setHigh}
        />
      </div>
      <div
        className="price-range__slider"
        style={{ "--from": percent(low), "--to": percent(high) }}
      >
        <div
          className="price-range__track"
          aria-hidden="true"
          onPointerDown={(e) => {
            if (fixed) return;
            const rect = e.currentTarget.getBoundingClientRect();
            const value = sliderPrice(
              min + ((max - min) * (e.clientX - rect.left)) / rect.width,
            );
            if (value < (low + high) / 2) setLow(value);
            else setHigh(value);
          }}
        />
        <input
          type="range"
          min={min}
          max={max}
          value={low}
          disabled={fixed}
          step="any"
          aria-label={t("filters.minPrice")}
          style={{ zIndex: low === max ? 2 : 1 }}
          onChange={(e) => setLow(sliderPrice(e.target.valueAsNumber))}
        />
        <input
          type="range"
          min={min}
          max={max}
          value={high}
          disabled={fixed}
          step="any"
          aria-label={t("filters.maxPrice")}
          onChange={(e) => setHigh(sliderPrice(e.target.valueAsNumber))}
        />
      </div>
    </div>
  );
}
