"use client";
import { useState } from "react";
import { Plus, Trash2, Undo2 } from "lucide-react";
import { Button, Panel, Field, Notice } from "./ui";
import { generateSlug } from "@/lib/slug";
import { getApiErrorMessage } from "@/lib/api";

export default function CategoryForm({ category, onSubmit, onCancel }) {
  const [rows, setRows] = useState(category?.subcategories || []);
  const [name, setName] = useState(category?.name || { uk: "", ru: "" });
  const [slug, setSlug] = useState(category?.slug || "");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  function edit(i, patch) {
    setRows((prev) =>
      prev.map((s, index) => (index === i ? { ...s, ...patch } : s)),
    );
  }
  async function save(e) {
    e.preventDefault();
    if (!name.uk.trim() || !name.ru.trim() || !slug.trim())
      return setError("Заполните названия и адрес категории.");
    const subcategories = rows
      .filter((s) => !s.removed)
      .map(({ slug, name, _id }) => ({
        _id,
        slug: slug.trim(),
        name: { uk: name.uk.trim(), ru: name.ru.trim() },
      }));
    if (subcategories.some((s) => !s.name.uk || !s.name.ru || !s.slug))
      return setError("Заполните названия и адрес каждой подкатегории.");
    if (new Set(subcategories.map((s) => s.slug)).size !== subcategories.length)
      return setError("У подкатегорий должны быть разные адреса.");
    setError("");
    setSaving(true);
    try {
      await onSubmit({
        slug,
        name: { uk: name.uk.trim(), ru: name.ru.trim() },
        subcategories,
      });
    } catch (err) {
      setError(getApiErrorMessage(err, "Не удалось сохранить изменения."));
      setSaving(false);
    }
  }
  return (
    <form className="stack" onSubmit={save}>
      <Panel title="Категория">
        <div className="fields three">
          {["uk", "ru"].map((lang) => (
            <Field key={lang} label={lang === "uk" ? "Название на украинском" : "Название на русском"}>
              <input required value={name[lang]} onChange={(event) => {
                const value = event.target.value;
                if (!category && lang === "uk" && (!slug || slug === generateSlug(name.uk)))
                  setSlug(generateSlug(value));
                setName({ ...name, [lang]: value });
              }} />
            </Field>
          ))}
          <Field label="Адрес категории (slug)">
            <input required readOnly={!!category} value={slug} pattern="[a-z0-9]+(-[a-z0-9]+)*"
              title="Латинские строчные буквы, цифры и дефисы"
              onChange={(event) => setSlug(event.target.value)} />
          </Field>
        </div>
      </Panel>
      <Panel className="stack">
        {!rows.length && <p className="muted">Нет подкатегорий</p>}
        {rows.map((row, i) => (
          <div
            key={row._id || i}
            className="stack subpanel first:border-none first:pt-0"
          >
            <div className="row">
              <h3>
                {row.removed
                  ? "Будет удалена — " + (row.name.ru || row.name.uk || i + 1)
                  : "Подкатегория " + (i + 1)}
              </h3>
              <Button
                className={row.removed ? "" : "danger"}
                onClick={() => edit(i, { removed: !row.removed })}
              >
                {row.removed ? (
                  <>
                    <Undo2 />
                    Вернуть
                  </>
                ) : (
                  <>
                    <Trash2 />
                    Удалить
                  </>
                )}
              </Button>
            </div>
            {!row.removed && (
              <div className="fields three">
                {["uk", "ru"].map((lang) => (
                  <Field
                    key={lang}
                    label={
                      lang === "uk"
                        ? "Название на украинском"
                        : "Название на русском"
                    }
                  >
                    <input
                      required
                      value={row.name[lang]}
                      onChange={(e) =>
                        edit(i, {
                          name: { ...row.name, [lang]: e.target.value },
                          ...(!row._id && lang === "uk" && !row.customSlug
                            ? { slug: generateSlug(e.target.value) }
                            : {}),
                        })
                      }
                    />
                  </Field>
                ))}
                <Field label="Адрес (slug)">
                  <input
                    required
                    readOnly={!!row._id}
                    value={row.slug}
                    onChange={(e) =>
                      edit(i, { slug: e.target.value, customSlug: true })
                    }
                  />
                </Field>
              </div>
            )}
          </div>
        ))}
        <Button
          className="self-start"
          onClick={() =>
            setRows([...rows, { slug: "", name: { uk: "", ru: "" } }])
          }
        >
          <Plus />
          Добавить подкатегорию
        </Button>
      </Panel>
      <div className="panel sticky-actions">
        {error && <Notice>{error}</Notice>}
        <div className="actions">
          <Button type="submit" tone="primary" disabled={saving}>
            {saving ? "Сохраняем…" : "Сохранить изменения"}
          </Button>
          <Button href={onCancel ? undefined : "/categories"} onClick={onCancel} disabled={saving}>Отмена</Button>
        </div>
      </div>
    </form>
  );
}
