"use client";

import { useId, useState } from "react";
import { useField } from "formik";

import { useTranslations } from "@shared";

const EyeIcon = () => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.75"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z" />
    <circle cx="12" cy="12" r="3" />
  </svg>
);

const EyeOffIcon = () => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.75"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z" />
    <circle cx="12" cy="12" r="3" />
    <path d="M4 4l16 16" />
  </svg>
);

const FloatingField = ({
  label,
  type = "text",
  ...inputProps
}) => {
  const { t } = useTranslations();
  const [field, meta] = useField(inputProps.name);
  const [
    isPasswordVisible,
    setIsPasswordVisible,
  ] = useState(false);
  const id = useId();
  const errorId = `${id}-error`;

  const isPassword = type === "password";
  const hasError =
    meta.touched && Boolean(meta.error);
  const inputType =
    isPassword && isPasswordVisible
      ? "text"
      : type;

  const className = [
    "floating-field",
    isPassword && "floating-field--password",
    hasError && "floating-field--error",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div className={className}>
      <div className="floating-field__control">
        <input
          {...field}
          {...inputProps}
          id={id}
          type={inputType}
          placeholder=" "
          className="floating-field__input"
          aria-invalid={hasError}
          aria-describedby={
            hasError ? errorId : undefined
          }
        />

        <label
          className="floating-field__label"
          htmlFor={id}
        >
          {label}
        </label>

        {isPassword && (
          <button
            type="button"
            className="floating-field__toggle"
            onClick={() =>
              setIsPasswordVisible(
                (isVisible) => !isVisible,
              )
            }
            aria-label={
              isPasswordVisible
                ? t("auth.fields.hidePassword")
                : t("auth.fields.showPassword")
            }
            aria-pressed={isPasswordVisible}
          >
            {isPasswordVisible ? (
              <EyeOffIcon />
            ) : (
              <EyeIcon />
            )}
          </button>
        )}
      </div>

      {hasError && (
        <p
          id={errorId}
          className="floating-field__error"
          role="alert"
        >
          {t(meta.error)}
        </p>
      )}
    </div>
  );
};

export default FloatingField;
