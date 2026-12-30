import { useTranslations } from "@shared";

export default function AppliedFilters({ chips, reset }) {
  const { t } = useTranslations();
  if (!chips.length) return null;
  return (
    <div className="applied-filters">
      {chips.map(({ key, label, remove }) => (
        <button
          type="button"
          key={key}
          onClick={remove}
          aria-label={t("filters.remove") + " " + label}
        >
          {label}
          <span aria-hidden="true">×</span>
        </button>
      ))}
      <button type="button" className="filters__reset" onClick={reset}>
        {t("filters.reset")}
      </button>
    </div>
  );
}
