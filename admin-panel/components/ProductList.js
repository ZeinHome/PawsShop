"use client";
import { useMemo, useState } from "react";
import Link from "next/link";
import { Pencil, Star, Trash2 } from "lucide-react";
import { Badge, Button, Modal, Notice, Pager, Panel, Photo } from "./ui";
import ProductFilters from "./products/ProductFilters";
import { money, nameOf } from "@/lib/format";

function PopularButton({ product, onChange }) {
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const selected = product.isPopular === true;
  async function toggle() {
    setBusy(true);
    setFailed(false);
    try {
      await onChange(product._id, !selected);
    } catch {
      setFailed(true);
    } finally {
      setBusy(false);
    }
  }
  return (
    <div>
      <button
        type="button"
        className="icon-btn popular-toggle"
        aria-label={"Популярный товар — " + nameOf(product.title)}
        aria-pressed={selected}
        title={selected ? "Убрать из популярных" : "Добавить в популярные"}
        disabled={busy}
        onClick={toggle}
      >
        <Star fill={selected ? "currentColor" : "none"} />
      </button>
      {failed && <small role="alert">Не удалось сохранить выбор</small>}
    </div>
  );
}

function DeleteProduct({ product, onDelete }) {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);
  const name = nameOf(product.title);
  async function remove() {
    setBusy(true);
    try {
      await onDelete(product._id);
      setOpen(false);
    } catch {
      setError(true);
    } finally {
      setBusy(false);
    }
  }
  return (
    <Modal
      small
      title="Удалить товар?"
      open={open}
      busy={busy}
      onOpenChange={(next) => {
        setError(false);
        setOpen(next);
      }}
      trigger={
        <button
          type="button"
          className="icon-btn danger"
          title="Удалить"
          aria-label={"Удалить " + name}
        >
          <Trash2 />
        </button>
      }
    >
      <p>
        Товар «{name}» и все его варианты будут удалены из каталога. Отменить
        действие нельзя.
      </p>
      {error && <Notice>Не удалось удалить товар. Попробуйте ещё раз.</Notice>}
      <div className="actions justify-end">
        <Button disabled={busy} onClick={() => setOpen(false)}>
          Отмена
        </Button>
        <Button disabled={busy} tone="danger" onClick={remove}>
          {busy ? "Удаляем…" : "Удалить товар"}
        </Button>
      </div>
    </Modal>
  );
}

const limit = 10;
const onSale = (p) => p.variants?.some(({price}) =>
  Number.isFinite(price?.old) && price.old > price.current,
);

function matches(p, { query, category, subcategory, brand, stock, collection }) {
  const values = [
    p.title?.ru,
    p.title?.uk,
    p.code,
    ...(p.variants || []).map((v) => v.sku),
  ];
  return (
    (!category || category === p.category) &&
    (!subcategory || subcategory === p.subcategory) &&
    (!brand || brand === p.brand?.slug) &&
    (collection !== "popular" || p.isPopular === true) &&
    (collection !== "sale" || onSale(p)) &&
    (!stock || stock === (available(p) ? "in" : "out")) &&
    values.some((v) =>
      String(v ?? "")
        .toLowerCase()
        .includes(query?.trim().toLowerCase() || ""),
    )
  );
}
const available = (p) => p.variants?.some((v) => v.availability === "in_stock");
function priceRange(product) {
  const prices = (product.variants || [])
    .map((v) => v.price?.current)
    .filter(Number.isFinite);
  if (!prices.length) return "—";
  const min = Math.min(...prices),
    max = Math.max(...prices);
  return min === max ? money(min) : money(min) + " – " + money(max);
}

export default function ProductList({ products, categories, onDelete, onPopularityChange }) {
  const [filters, setFilters] = useState({});
  const [page, setPage] = useState(1);
  const filtered = useMemo(
    () => products.filter((p) => matches(p, filters)),
    [filters, products],
  );
  const current = Math.min(
    page,
    Math.max(1, Math.ceil(filtered.length / limit)),
  );
  const names = new Map(categories.map((c) => [c.slug, nameOf(c.name)]));
  return (
    <>
      <ProductFilters
        categories={categories}
        products={products}
        filters={filters}
        onChange={(next) => {
          setFilters(next);
          setPage(1);
        }}
        count={filtered.length}
      />
      <Panel className="flush">
        {!filtered.length ? (
          <p className="empty">
            {products.length
              ? "Совпадений нет. Измените поиск или сбросьте фильтры."
              : "В каталоге пока нет товаров."}
          </p>
        ) : (
          <div className="table-wrap">
            <table aria-label="Товары">
              <thead>
                <tr>
                  <th>Товар</th>
                  <th>Категория</th>
                  <th>Цена</th>
                  <th>Наличие</th>
                  <th className="text-right">Действия</th>
                </tr>
              </thead>
              <tbody>
                {filtered
                  .slice((current - 1) * limit, current * limit)
                  .map((product) => {
                    const inStock = available(product),
                      href = "/products/" + product._id;
                    return (
                      <tr key={product._id}>
                        <td>
                          <div className="flex items-center gap-3">
                            <Photo src={product.images?.[0]} />
                            <div>
                              <Link className="text-link" href={href}>
                                {nameOf(product.title)}
                              </Link>
                              <small>
                                Код {product.code || "—"} · Вариантов{" "}
                                {product.variants?.length || 0}
                              </small>
                              {onSale(product) && <Badge tone="pending">Акция</Badge>}
                            </div>
                          </div>
                        </td>
                        <td data-label="Категория">
                          {names.get(product.category) || product.category}
                        </td>
                        <td data-label="Цена" className="font-semibold">
                          {priceRange(product)}
                        </td>
                        <td data-label="Наличие">
                          <Badge tone={inStock ? "delivered" : "cancelled"}>
                            {inStock ? "В наличии" : "Нет в наличии"}
                          </Badge>
                        </td>
                        <td>
                          <div className="flex justify-end">
                            <PopularButton product={product} onChange={onPopularityChange} />
                            <Link
                              className="icon-btn"
                              href={href}
                              title="Изменить"
                              aria-label={"Изменить " + nameOf(product.title)}
                            >
                              <Pencil />
                            </Link>
                            <DeleteProduct
                              product={product}
                              onDelete={onDelete}
                            />
                          </div>
                        </td>
                      </tr>
                    );
                  })}
              </tbody>
            </table>
          </div>
        )}
        <Pager
          page={current}
          count={filtered.length}
          limit={limit}
          onChange={setPage}
        />
      </Panel>
    </>
  );
}
