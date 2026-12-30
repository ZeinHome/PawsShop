import { useTranslations } from "@shared";

export function FilterGroup({ title, children }) {
  return (
    <details className="filters__group" open>
      <summary>{title}</summary>
      <div className="filters__body">{children}</div>
    </details>
  );
}

export function Option({ label, type = "checkbox", ...props }) {
  return (
    <label className="filters__option">
      <input type={type} {...props} />
      <span>{label}</span>
    </label>
  );
}

export function CategoryOptions({ model }) {
  const { t, locale } = useTranslations();
  const { categoryState, selected, selectCategory, subcategories, toggle } =
    model;
  const { categories, loading, failed, retry } = categoryState;

  return (
    <>
      <FilterGroup title={t("filters.categories")}>
        <Option
          type="radio"
          name="category"
          label={t("filters.all")}
          value="all"
          checked={!selected.category}
          onChange={() => selectCategory("")}
        />
        {loading && <p role="status">{t("categoryMenu.loadingCategories")}</p>}
        {failed && (
          <div role="alert">
            <p>{t("categoryMenu.categoriesLoadError")}</p>
            <button className="filters__reset" onClick={retry}>
              {t("categoryMenu.retryLoadingCategories")}
            </button>
          </div>
        )}
        {categories.map((cat) => (
          <Option
            key={cat.slug}
            type="radio"
            name="category"
            value={cat.slug}
            label={cat.name[locale] || cat.name.uk}
            checked={selected.category === cat.slug}
            onChange={() => selectCategory(cat.slug)}
          />
        ))}
      </FilterGroup>
      {subcategories.length > 0 && (
        <FilterGroup title={t("filters.subcategories")}>
          <div className="filters__list">
            {subcategories.map((sub) => (
              <Option
                key={sub.slug}
                name="subcategory"
                value={sub.slug}
                label={sub.name[locale] || sub.name.uk}
                checked={selected.subcategory.includes(sub.slug)}
                onChange={() => toggle("subcategory", sub.slug)}
              />
            ))}
          </div>
        </FilterGroup>
      )}
    </>
  );
}

export function BrandOptions({ model }) {
  const { t } = useTranslations();
  const {
    options: { brands },
    selected,
    toggle,
  } = model;
  if (!brands.length) return null;
  return (
    <FilterGroup title={t("filters.brands")}>
      <div className="filters__list">
        {brands.map((brand) => (
          <Option
            key={brand.key}
            name="brand"
            value={brand.key}
            label={brand.label}
            checked={selected.brand.includes(brand.key)}
            onChange={() => toggle("brand", brand.key)}
          />
        ))}
      </div>
    </FilterGroup>
  );
}
