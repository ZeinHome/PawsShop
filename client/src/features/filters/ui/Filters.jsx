"use client";

import { useRef, useSyncExternalStore } from "react";
import { useTranslations } from "@shared";
import {
  BrandOptions,
  CategoryOptions,
  FilterGroup,
  Option,
} from "./FilterOptions";

const narrow = "(max-width: 968px)";
function subscribe(listener) {
  const media = window.matchMedia(narrow);
  media.addEventListener("change", listener);
  return () => media.removeEventListener("change", listener);
}

function FilterIcon() {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
    >
      <path d="M3 7h3m5 0h10M3 17h10m5 0h3" />
      <circle cx="8.5" cy="7" r="2.5" />
      <circle cx="15.5" cy="17" r="2.5" />
    </svg>
  );
}

export default function Filters({ model, children }) {
  const { t } = useTranslations();
  const { selected, setMany, reset, chips, options, results } = model;
  const mobile = useSyncExternalStore(
    subscribe,
    () => window.matchMedia(narrow).matches,
    () => false,
  );
  const dialog = useRef(null);
  const close = () => dialog.current?.close();
  const panel = (
    <>
      <div className="filters__heading">
        <h2>
          <FilterIcon />
          {t("filters.title")}
        </h2>
        {mobile ? (
          <button
            type="button"
            className="filters__close"
            onClick={close}
            aria-label={t("filters.close")}
          >
            ×
          </button>
        ) : (
          <button
            type="button"
            className="filters__reset"
            disabled={!chips.length && !selected.sort}
            onClick={reset}
          >
            {t("filters.clear")}
          </button>
        )}
      </div>
      <div className="filters__scroll">
        <CategoryOptions model={model} />
        <FilterGroup title={t("filters.price") + ", ₴"}>{children}</FilterGroup>
        <BrandOptions model={model} />
        <FilterGroup title={t("filters.options")}>
          <Option
            label={t("filters.sale")}
            name="sale"
            checked={selected.sale}
            onChange={() => setMany({ sale: selected.sale ? null : true })}
          />
          {(options.hasPopular || selected.popular) && (
            <Option
              label={t("catalog.popular")}
              name="popular"
              checked={selected.popular}
              onChange={() =>
                setMany({ popular: selected.popular ? null : true })
              }
            />
          )}
          <Option
            label={t("filters.inStock")}
            name="available"
            checked={selected.available === "true"}
            onChange={() =>
              setMany({
                available: selected.available === "true" ? null : true,
              })
            }
          />
        </FilterGroup>
      </div>
    </>
  );

  if (!mobile)
    return (
      <aside className="filters" aria-label={t("filters.title")}>
        {panel}
      </aside>
    );

  return (
    <>
      <button
        type="button"
        className="filters__trigger"
        aria-haspopup="dialog"
        onClick={() => dialog.current.showModal()}
      >
        <FilterIcon />
        {t("filters.title")}
        {chips.length > 0 && <span>{chips.length}</span>}
      </button>
      <dialog
        className="filters"
        ref={dialog}
        aria-label={t("filters.title")}
        onClick={(event) => {
          if (event.target === event.currentTarget) close();
        }}
      >
        <div className="filters__sheet">
          {panel}
          <div className="filters__actions">
            <button
              type="button"
              className="filters__reset"
              disabled={!chips.length && !selected.sort}
              onClick={reset}
            >
              {t("filters.clear")}
            </button>
            <button type="button" className="filters__show" onClick={close}>
              {t("filters.show")} ({results.length})
            </button>
          </div>
        </div>
      </dialog>
    </>
  );
}
