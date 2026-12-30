"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { IconPaw, useAuth, useTranslations } from "@shared";
import styles from "./page.module.scss";

function PackageIcon() {
  return (
    <div className={styles.package} aria-hidden="true">
      <svg viewBox="0 0 112 96" fill="none" strokeLinejoin="round">
        <path d="M14 28 52 9l38 19v42L52 89 14 70Z" fill="var(--color-accent-orange)" />
        <path d="M14 28 52 9l38 19-38 19Z" fill="var(--color-text-primary)" opacity=".32" />
        <path d="M52 47 90 28v42L52 89Z" fill="var(--color-bg)" opacity=".16" />
        <path d="M33 18.5 71 37.5v15" stroke="var(--color-bg)" strokeWidth="8" />
        <path
          d="M14 28 52 9l38 19v42L52 89 14 70Zm0 0 38 19 38-19M52 47v42"
          stroke="var(--color-bg)"
          strokeWidth="3"
        />
        <circle cx="86" cy="71" r="21" fill="var(--color-success)" stroke="var(--color-card-2)" strokeWidth="4" />
        <path d="m78 71 5 5 11-11" stroke="var(--color-bg)" strokeWidth="4" strokeLinecap="round" />
      </svg>
      <IconPaw />
    </div>
  );
}

function OrderDetails({ orderId, total }) {
  const { locale, t } = useTranslations();
  const amount = total?.trim() ? Number(total) : NaN;
  const showTotal = Number.isFinite(amount) && amount >= 0;

  return (
    <dl className={styles.details}>
      <div>
        <dt>{t("orderSuccess.number")}</dt>
        <dd>#{orderId.slice(-8).toUpperCase()}</dd>
      </div>
      {showTotal && (
        <div>
          <dt>{t("account.total")}</dt>
          <dd>
            {amount.toLocaleString(locale === "uk" ? "uk-UA" : "ru-UA", {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2,
            })} ₴
          </dd>
        </div>
      )}
    </dl>
  );
}

export default function OrderSuccessPage() {
  const params = useSearchParams();
  const { locale, t } = useTranslations();
  const { user } = useAuth();
  const orderId = params.get("orderId")?.trim();

  return (
    <div className={styles.page}>
      <section className={styles.card} aria-labelledby="confirmation-heading">
        {orderId && <PackageIcon />}
        <h1 id="confirmation-heading">
          {t(orderId ? "checkout.success" : "orderSuccess.missing")}
        </h1>
        {orderId && (
          <>
            <p>{t("orderSuccess.nextStep")}</p>
            <OrderDetails orderId={orderId} total={params.get("total")} />
          </>
        )}
        <div className={styles.actions}>
          <Link href={`/${locale}/categories`} className={styles.primary}>
            {t("checkout.continue")}
          </Link>
          {user && (
            <Link href={`/${locale}/profile/orders`} className={styles.secondary}>
              {t("orderSuccess.orders")}
            </Link>
          )}
        </div>
      </section>
    </div>
  );
}
