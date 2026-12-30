import { useState } from "react";
import { Pencil, ChevronRight } from "lucide-react";
import { Button, Panel, SearchBox } from "./ui";
import { nameOf } from "@/lib/format";

export default function CategoryList({ categories }) {
  const [query, setQuery] = useState("");
  const search = query.trim().toLowerCase();
  const visible = categories.filter((c) =>
    [c, ...c.subcategories].some((item) =>
      [item.name?.ru, item.name?.uk, item.slug]
        .join(" ")
        .toLowerCase()
        .includes(search),
    ),
  );
  return (
    <>
      <SearchBox
        label="Категория, подкатегория или адрес"
        value={query}
        onChange={setQuery}
      />
      <Panel className="flush">
        {!visible.length && (
          <p className="empty">
            {search ? "Совпадений нет" : "Категорий пока нет"}
          </p>
        )}
        {visible.map((c) => (
          <div
            className="relative border-b border-[var(--line)] last:border-b-0"
            key={c.slug}
          >
            <details className="group" open={!!search}>
              <summary className="flex items-center gap-3 p-5 pr-16 hover:bg-[var(--paper)]">
                <ChevronRight className="group-open:rotate-90" />
                <div>
                  <strong>{nameOf(c.name)}</strong>
                  <small>
                    {c.slug} · Подкатегорий {c.subcategories.length}
                  </small>
                </div>
              </summary>
              <div className="grid gap-3 px-6 pb-5 sm:grid-cols-2 lg:grid-cols-3">
                {c.subcategories.length ? (
                  c.subcategories.map((s) => (
                    <div key={s.slug}>
                      {nameOf(s.name)}
                      <small>{s.slug}</small>
                    </div>
                  ))
                ) : (
                  <small>Нет подкатегорий</small>
                )}
              </div>
            </details>
            <Button
              href={"/categories/" + c.slug}
              className="absolute right-4 top-5"
              aria-label={"Редактировать категорию " + nameOf(c.name)}
            >
              <Pencil />
            </Button>
          </div>
        ))}
      </Panel>
    </>
  );
}
