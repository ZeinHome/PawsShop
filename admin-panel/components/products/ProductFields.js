import { useState } from "react";
import { Languages } from "lucide-react";
import { Button, Field, Panel, Notice } from "../ui";
import { generateSlug } from "@/lib/slug";
import { nameOf } from "@/lib/format";
import { getCharacteristicsBySubcategory } from "@/lib/characteristicsConfig";

function Translation({ source, onResult }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);
  async function translate() {
    setLoading(true);
    setError(false);
    try {
      const response = await fetch(
        "https://translate.googleapis.com/translate_a/single?client=gtx&sl=uk&tl=ru&dt=t&q=" +
          encodeURIComponent(source),
      );
      if (!response.ok) throw new Error();
      const data = await response.json();
      const text = data[0].map((part) => part[0]).join("");
      if (!text) throw new Error();
      onResult(text);
    } catch {
      setError(true);
    } finally {
      setLoading(false);
    }
  }
  return (
    <div className="actions mt-2">
      <Button disabled={loading || !source.trim()} onClick={translate}>
        <Languages />
        {loading ? "Переводим…" : "Перевести с украинского"}
      </Button>
      {error && <Notice>Перевод недоступен. Введите текст вручную.</Notice>}
    </div>
  );
}

export function ProductFields({
  values,
  setValues,
  categories,
  editing,
  resetAttributes,
}) {
  const selected = categories.find((c) => c.slug === values.category);
  function field(key) {
    return {
      name: key,
      value: values[key],
      onChange: (e) => {
        const value = e.target.value;
        if (key === "category" || key === "subcategory") resetAttributes();
        setValues((prev) => ({
          ...prev,
          [key]: value,
          ...(key === "titleUk" &&
          !editing &&
          (!prev.slug || prev.slug === generateSlug(prev.titleUk))
            ? { slug: generateSlug(value) }
            : {}),
          ...(key === "category" ? { subcategory: "" } : {}),
        }));
      },
    };
  }
  return (
    <Panel title="Основные данные" className="stack">
      {["title", "description"].map((key) => {
        const title = key === "title",
          Tag = title ? "input" : "textarea";
        const label = title ? "Название" : "Описание",
          uk = key + "Uk",
          ru = key + "Ru";
        const source = values[uk],
          target = values[ru];
        return (
          <div key={key} className="fields">
            {[uk, ru].map((id) => (
              <div key={id}>
                <Field
                  label={
                    label +
                    (id === uk ? " на украинском" : " на русском") +
                    (title ? " *" : "")
                  }
                >
                  <Tag
                    {...field(id)}
                    rows={title ? undefined : 4}
                    required={title}
                  />
                </Field>
                {id === ru && (
                  <Translation
                    source={source}
                    onResult={(text) =>
                      setValues((prev) =>
                        prev[uk] === source && prev[ru] === target
                          ? { ...prev, [ru]: text }
                          : prev,
                      )
                    }
                  />
                )}
              </div>
            ))}
          </div>
        );
      })}
      <div className="fields">
        <Field label="Адрес товара (slug)">
          <input
            {...field("slug")}
            readOnly={editing}
            required
            placeholder="premium-dog-food"
          />
        </Field>
        <Field label="Код товара">
          <input {...field("code")} placeholder="DF-001" />
        </Field>
        <Field label="Категория *">
          <select {...field("category")} required>
            <option value="">Выберите категорию</option>
            {categories.map((c) => (
              <option key={c.slug} value={c.slug}>
                {nameOf(c.name)}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Подкатегория">
          <select {...field("subcategory")} disabled={!selected}>
            <option value="">Без подкатегории</option>
            {selected?.subcategories?.map((c) => (
              <option key={c.slug} value={c.slug}>
                {nameOf(c.name)}
              </option>
            ))}
          </select>
        </Field>
      </div>
      <label className="popular-option">
        <input
          type="checkbox"
          name="isPopular"
          checked={values.isPopular}
          onChange={(event) => {
            const isPopular = event.target.checked;
            setValues((prev) => ({ ...prev, isPopular }));
          }}
        />
        Показывать в подборке «Популярные товары»
      </label>
    </Panel>
  );
}

export function Attributes({ subcategory, values, setValues }) {
  const fields = getCharacteristicsBySubcategory(subcategory);
  return (
    <Panel title="Характеристики">
      {fields.length ? (
        <div className="fields">
          {fields.map((field) => {
            const Tag =
              field.type === "textarea"
                ? "textarea"
                : field.type === "select"
                  ? "select"
                  : "input";
            return (
              <Field
                label={field.label}
                key={field.key}
                className={Tag === "textarea" ? "sm:col-span-2" : ""}
              >
                <Tag
                  placeholder={field.placeholder}
                  value={values[field.key] ?? ""}
                  readOnly={field.key === "brandSlug"}
                  rows={Tag === "textarea" ? 3 : undefined}
                  onChange={(e) => {
                    const value = e.target.value;
                    setValues((prev) => ({
                      ...prev,
                      [field.key]: value,
                      ...(field.key === "brand"
                        ? { brandSlug: generateSlug(value) }
                        : {}),
                    }));
                  }}
                >
                  {field.options?.map((option) => (
                    <option value={option} key={option}>
                      {option || "Выберите значение"}
                    </option>
                  ))}
                </Tag>
              </Field>
            );
          })}
        </div>
      ) : (
        <p className="muted">
          {subcategory
            ? "Для этой подкатегории нет дополнительных полей."
            : "Выберите подкатегорию, чтобы заполнить характеристики."}
        </p>
      )}
    </Panel>
  );
}
