"use client";
import { useState } from "react";
import Header from "@/components/Header";
import { Panel, Result, SearchBox, Pager } from "@/components/ui";
import useResource from "@/lib/useResource";
import { getRecentUsers } from "@/lib/api";
import { date } from "@/lib/format";

export default function UsersPage() {
  const users = useResource(
    getRecentUsers,
    "Не удалось загрузить пользователей.",
  );
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const limit = 15;
  return (
    <div className="stack">
      <Header
        title="Пользователи"
        subtitle="Последние 100 регистраций. Поиск по загруженным пользователям."
      />
      <Result resource={users}>
        {(data) => {
          const rows = data.filter((u) =>
            [u.firstName, u.lastName, u.phone, u.email, u._id]
              .join(" ")
              .toLowerCase()
              .includes(query.trim().toLowerCase()),
          );
          return (
            <>
              <div className="row">
                <SearchBox
                  label="Имя, почта, телефон или ID"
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
              <Panel className="flush">
                {rows.length ? (
                  <div className="table-wrap">
                    <table aria-label="Пользователи">
                      <thead>
                        <tr>
                          <th>Пользователь</th>
                          <th>Контакты</th>
                          <th>Заказы в профиле</th>
                          <th>Регистрация</th>
                          <th>Последний вход</th>
                        </tr>
                      </thead>
                      <tbody>
                        {rows
                          .slice((page - 1) * limit, page * limit)
                          .map((u) => (
                            <tr key={u._id}>
                              <td>
                                <div>
                                  <strong>
                                    {u.firstName} {u.lastName}
                                  </strong>
                                  <small>#{u._id.slice(-8)}</small>
                                </div>
                              </td>
                              <td data-label="Контакты">
                                <div>
                                  {u.email}
                                  <small>{u.phone || "—"}</small>
                                </div>
                              </td>
                              <td data-label="Заказы в профиле">
                                {u.orders?.length ?? "—"}
                              </td>
                              <td data-label="Регистрация">
                                {date(u.createdAt)}
                              </td>
                              <td data-label="Последний вход">
                                {date(u.lastLogin)}
                              </td>
                            </tr>
                          ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <p className="empty">
                    {query ? "Совпадений нет" : "Регистраций пока нет"}
                  </p>
                )}
                <Pager
                  count={rows.length}
                  page={page}
                  limit={limit}
                  onChange={setPage}
                />
              </Panel>
              <small>
                Указаны только заказы, привязанные к профилю. Список может быть
                неполным.
              </small>
            </>
          );
        }}
      </Result>
    </div>
  );
}
