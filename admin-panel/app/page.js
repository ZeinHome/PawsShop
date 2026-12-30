"use client";
import Link from "next/link";
import { ArrowUpRight, Plus } from "lucide-react";
import Header from "@/components/Header";
import { Button, Panel, Result } from "@/components/ui";
import {
  MonthlyChart,
  CategorySales,
  OrderBreakdown,
} from "@/components/DashboardCharts";
import { money } from "@/lib/format";
import useResource from "@/lib/useResource";

async function loadStats(section) {
  const response = await fetch("/api/admin/stats" + section, {
    credentials: "include",
    cache: "no-store",
  });
  if (!response.ok) throw new Error("Не удалось загрузить статистику");
  return response.json();
}

function Metrics({ stats }) {
  const metrics = [
    [
      "Ожидают обработки",
      stats.ordersByStatus.pending,
      "/orders?status=pending",
    ],
    ["Всего заказов", stats.totalOrders, "/orders"],
    ["Сумма заказов", money(stats.totalRevenue), "#sales"],
    ["Пользователи", stats.totalUsers, "/users"],
  ];
  return (
    <div className="stats panel flush">
      {metrics.map(([label, value, href]) => (
        <Link className="stat" key={label} href={href}>
          <span className="row muted">
            {label}
            <ArrowUpRight />
          </span>
          <strong>{value}</strong>
        </Link>
      ))}
    </div>
  );
}
export default function Home() {
  const stats = useResource(loadStats, "Не удалось загрузить сводку.", "");
  const monthly = useResource(
    loadStats,
    "Не удалось получить данные за полгода.",
    "/monthly",
  );
  const categories = useResource(
    loadStats,
    "Не удалось загрузить продажи по категориям.",
    "/categories",
  );
  return (
    <div className="stack">
      <Header
        title="Обзор магазина"
        subtitle="Заказы и покупатели за всё время"
      >
        <Button tone="primary" href="/products/create">
          <Plus />
          Создать товар
        </Button>
      </Header>
      <Result resource={stats}>{(data) => <Metrics stats={data} />}</Result>
      <div className="charts" id="sales">
        <Panel title="Сумма заказов по месяцам">
          <small>
            За последние 6 месяцев без отмен. В общей сумме выше отмены учтены.
          </small>
          <Result resource={monthly}>
            {(data) => <MonthlyChart data={data} metric="revenue" />}
          </Result>
        </Panel>
        <Panel
          title="Статусы заказов"
          action={
            <Link href="/orders" className="text-link">
              Все заказы
              <ArrowUpRight />
            </Link>
          }
        >
          {stats.data ? (
            <OrderBreakdown counts={stats.data.ordersByStatus} />
          ) : (
            <p className="empty">
              {stats.error ? "Сводка недоступна" : "Загрузка…"}
            </p>
          )}
        </Panel>
        <Panel title="Количество заказов">
          <small>По месяцам, без отмен</small>
          <Result resource={monthly}>
            {(data) => <MonthlyChart data={data} metric="orders" />}
          </Result>
        </Panel>
        <Panel title="Продажи по категориям">
          <small>Пять лидеров по сумме без отмен</small>
          <Result resource={categories}>
            {(data) => <CategorySales data={data} />}
          </Result>
        </Panel>
      </div>
    </div>
  );
}
