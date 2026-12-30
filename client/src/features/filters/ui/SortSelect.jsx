import { useTranslations } from "@shared";

export default function SortSelect({ value, onChange }) {
  const { t } = useTranslations();
  return (
    <label className="catalog-sort">
      <span>{t("filters.sort")}</span>
      <select
        value={value}
        aria-label={t("filters.sort")}
        onChange={(event) => onChange(event.target.value)}
      >
        <option value="">{t("filters.defaultSort")}</option>
        <option value="price-asc">{t("filters.ascending")}</option>
        <option value="price-desc">{t("filters.descending")}</option>
      </select>
      <svg
        width="18"
        height="18"
        viewBox="0 0 20 20"
        aria-hidden="true"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="m5 8 5 5 5-5" />
      </svg>
    </label>
  );
}
