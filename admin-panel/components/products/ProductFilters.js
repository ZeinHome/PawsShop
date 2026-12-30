import { useMemo, useState } from "react";
import { SlidersHorizontal, X } from "lucide-react";
import { Panel, SearchBox, Field, Button } from "../ui";
import { nameOf } from "@/lib/format";

export default function ProductFilters({
  categories,
  products,
  filters,
  onChange,
  count,
}) {
  const [expanded, setExpanded] = useState(false);
  const brands = useMemo(
    () =>
      Array.from(
        new Map(
          products
            .filter((p) => p.brand?.slug)
            .map((p) => [p.brand.slug, p.brand]),
        ).values(),
      ).sort((a, b) => nameOf(a.name).localeCompare(nameOf(b.name))),
    [products],
  );
  const subs =
    categories.find((c) => c.slug === filters.category)?.subcategories || [];
  const groups = [
    ["category", "Категория", categories],
    ["subcategory", "Подкатегория", subs],
    ["brand", "Бренд", brands],
    [
      "stock",
      "Наличие",
      [
        { slug: "in", name: "В наличии" },
        { slug: "out", name: "Нет в наличии" },
      ],
    ],
    [
      "collection",
      "Подборка",
      [
        { slug: "popular", name: "Популярные товары" },
        { slug: "sale", name: "Акционные товары" },
      ],
    ],
  ];
  function change(key, value) {
    onChange({
      ...filters,
      [key]: value,
      ...(key === "category" ? { subcategory: "" } : {}),
    });
  }
  return (
    <Panel className="stack">
      <div className="row">
        <SearchBox
          label="Название, код или SKU"
          value={filters.query || ""}
          onChange={(q) => change("query", q)}
        />
        <div className="row filter-summary">
          <span role="status" className="muted">
            Найдено {count} из {products.length}
          </span>
          <Button
            className="filter-toggle"
            aria-expanded={expanded}
            aria-controls="product-filters"
            onClick={() => setExpanded(!expanded)}
          >
            <SlidersHorizontal />
            Фильтры
          </Button>
        </div>
      </div>
      <div
        id="product-filters"
        data-expanded={expanded}
        className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5"
      >
        {groups.map(([key, title, options]) => (
          <Field label={title} key={key}>
            <select
              value={filters[key] || ""}
              onChange={(e) => change(key, e.target.value)}
              disabled={key === "subcategory" && !subs.length}
            >
              <option value="">Все</option>
              {options.map((o) => (
                <option key={o.slug} value={o.slug}>
                  {nameOf(o.name)}
                </option>
              ))}
            </select>
          </Field>
        ))}
      </div>
      {Object.values(filters).some(Boolean) && (
        <div className="actions">
          {groups
            .filter(([key]) => filters[key])
            .map(([key, title, options]) => {
              const selected = nameOf(
                options.find((o) => o.slug === filters[key])?.name,
              );
              return (
                <button
                  type="button"
                  className="chip active"
                  key={key}
                  aria-label={"Снять фильтр " + title + " " + selected}
                  onClick={() => change(key, "")}
                >
                  {selected}
                  <X />
                </button>
              );
            })}
          <Button onClick={() => onChange({})}>Сбросить всё</Button>
        </div>
      )}
    </Panel>
  );
}
