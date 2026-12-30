"use client";

import Link from "next/link";
import { useState, useEffect } from "react";
import { orderApi } from "@shared/api/orderApi";
import { IconPaw, useTranslations } from "@shared";
import OrderCard from "./OrderCard";
import styles from "./orders.module.scss";

export default function OrdersPage() {
  const { t, locale } = useTranslations();
  const [orders, setOrders] = useState(null);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let current = true;
    orderApi
      .getUserOrders()
      .then(({ orders }) => {
        if (!Array.isArray(orders)) throw new Error("Invalid order list");
        if (current) setOrders(orders);
      })
      .catch(() => {
        if (current) setFailed(true);
      });
    return () => {
      current = false;
    };
  }, [attempt]);

  if (failed)
    return (
      <div className={`profile-panel ${styles.empty}`} role="alert">
        <h2>{t("account.ordersFailed")}</h2>
        <button
          className="profile-action"
          type="button"
          onClick={() => {
            setFailed(false);
            setAttempt((n) => n + 1);
          }}
        >
          {t("categoryMenu.retryLoadingCategories")}
        </button>
      </div>
    );

  if (!orders)
    return (
      <div className="profile-loading" role="status">
        {t("account.loadingOrders")}
      </div>
    );

  if (!orders.length)
    return (
      <div className={`profile-panel ${styles.empty}`}>
        <IconPaw />
        <h2>{t("account.empty")}</h2>
        <Link className="profile-action" href={`/${locale}/categories`}>
          {t("account.shop")}
        </Link>
      </div>
    );

  return (
    <section className="profile-panel">
      <h2>
        {t("footer.orders")}{" "}
        <span className={styles.count}>({orders.length})</span>
      </h2>
      {orders.map((order, i) => (
        <OrderCard key={order._id} order={order} expanded={i === 0} />
      ))}
    </section>
  );
}
