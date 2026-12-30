"use client";
import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Check } from "lucide-react";
import Header from "@/components/Header";
import { Button, Result, Panel, SearchBox, Pager } from "@/components/ui";
import OrdersTable from "@/components/orders/OrdersTable";
import { getOrders } from "@/lib/api";
import { statuses } from "@/lib/format";
import useResource from "@/lib/useResource";

const all = Object.keys(statuses),
  limit = 15;
export default function OrdersPage() {
  return (
    <Suspense fallback={<p role="status">Загрузка заказов…</p>}>
      <Orders />
    </Suspense>
  );
}

function Orders() {
  const orders = useResource(getOrders, "Не удалось загрузить заказы.");
  const [query, setQuery] = useState("");
  const params = useSearchParams();
  const selected = all.filter((key) => params.getAll("status").includes(key));
  const [page, setPage] = useState(1);
  const [notice, setNotice] = useState("");
  function select(keys) {
    setPage(1);
    const url = new URL(window.location.href);
    url.searchParams.delete("status");
    keys.forEach((key) => url.searchParams.append("status", key));
    window.history.replaceState(null, "", url);
  }
  function update(updated) {
    orders.update((rows) =>
      rows.map((item) => (item._id === updated._id ? updated : item)),
    );
    setNotice(
      "Заказ № " + updated._id.slice(-8) + " · " + statuses[updated.status],
    );
  }
  return (
    <div className="stack">
      <Header
        title="Заказы"
        subtitle="Поиск, комплектация и изменение статусов"
      />
      <Result resource={orders}>
        {(data) => {
          const matches = data.filter((o) =>
            [
              o._id,
              o.shippingAddress?.fullName,
              o.shippingAddress?.phone,
              o.shippingAddress?.email,
            ]
              .join(" ")
              .toLowerCase()
              .includes(query.trim().toLowerCase()),
          );
          const rows = selected.length
            ? matches.filter((o) => selected.includes(o.status))
            : matches;
          const current = Math.min(
            page,
            Math.max(1, Math.ceil(rows.length / limit)),
          );
          return (
            <>
              <Panel className="stack">
                <div className="row">
                  <SearchBox
                    label="Номер, имя, телефон или почта"
                    value={query}
                    onChange={(q) => {
                      setQuery(q);
                      setPage(1);
                    }}
                  />
                  <span role="status">
                    Найдено {rows.length} из {data.length}
                  </span>
                </div>
                <div
                  className="actions"
                  role="group"
                  aria-label="Статусы заказов"
                >
                  <button
                    className="chip"
                    aria-pressed={!selected.length}
                    onClick={() => select([])}
                  >
                    Все · {matches.length}
                  </button>
                  {all.map((key) => (
                    <button
                      key={key}
                      className="chip"
                      aria-pressed={selected.includes(key)}
                      onClick={() =>
                        select(
                          selected.includes(key)
                            ? selected.filter((s) => s !== key)
                            : [...selected, key],
                        )
                      }
                    >
                      {selected.includes(key) && <Check />}
                      {statuses[key]} ·{" "}
                      {matches.filter((o) => o.status === key).length}
                    </button>
                  ))}
                </div>
              </Panel>
              {notice && (
                <p role="status" className="text-[var(--accent)]">
                  {notice}
                </p>
              )}
              <Panel className="flush">
                {rows.length ? (
                  <OrdersTable
                    rows={rows.slice((current - 1) * limit, current * limit)}
                    onUpdate={update}
                  />
                ) : (
                  <div className="empty flex-wrap">
                    {!data.length ? (
                      "Заказов пока нет"
                    ) : (
                      <>
                        Заказы не найдены
                        <Button
                          onClick={() => {
                            select([]);
                            setQuery("");
                          }}
                        >
                          Сбросить фильтры
                        </Button>
                      </>
                    )}
                  </div>
                )}
                <Pager
                  page={current}
                  limit={limit}
                  count={rows.length}
                  onChange={setPage}
                />
              </Panel>
            </>
          );
        }}
      </Result>
    </div>
  );
}
