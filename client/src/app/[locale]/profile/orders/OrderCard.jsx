import Link from "next/link";
import Image from "next/image";
import { IconPaw, useTranslations } from "@shared";
import styles from "./orders.module.scss";

function OrderLine({ item, money, locale }) {
  const image = item.image || item.productId?.images?.[0];
  const slug = item.productId?.slug;
  const variant = item.variant;
  const title = item.title;
  return (
    <li className={styles.line}>
      <div className={styles.photo}>
        {image ? (
          <Image src={image} width={58} height={58} unoptimized alt="" />
        ) : (
          <IconPaw />
        )}
      </div>
      <div>
        {slug ? (
          <Link href={`/${locale}/product/${slug}`}>{title}</Link>
        ) : (
          <strong>{title}</strong>
        )}
        <small>
          {variant?.label ||
            [variant?.size, variant?.color].filter(Boolean).join(" · ")}
        </small>
        <small>
          {item.quantity} × {money(item.price)}
        </small>
      </div>
      <strong className={styles.subtotal}>
        {money(item.price * item.quantity)}
      </strong>
    </li>
  );
}

export default function OrderCard({ order, expanded }) {
  const { t, locale } = useTranslations();
  const region = locale === "uk" ? "uk-UA" : "ru-UA";
  const currency = new Intl.NumberFormat(region, { maximumFractionDigits: 2 });
  const money = (value) => currency.format(value) + " ₴";
  const date = new Date(order.createdAt).toLocaleString(region, {
    dateStyle: "long",
    timeStyle: "short",
  });
  const address = order.shippingAddress || {};
  const method = address.deliveryMethod;
  const payment = order.paymentMethod;
  const statusLabel = t("account.statuses." + order.status);
  return (
    <details open={expanded} className={styles.order}>
      <summary>
        <span className={styles.number}>
          {t("account.order")} № {order._id.slice(-8).toUpperCase()}
          <time dateTime={order.createdAt}>{date}</time>
        </span>
        <span className={styles.status} data-status={order.status}>
          {statusLabel.startsWith("account.") ? order.status : statusLabel}
        </span>
        <strong>{money(order.total)}</strong>
      </summary>
      <ul>
        {order.items.map((item, i) => (
          <OrderLine
            key={item._id || i}
            item={item}
            money={money}
            locale={locale}
          />
        ))}
      </ul>
      <dl className={styles.shipping}>
        <div>
          <dt>{t("account.delivery")}</dt>
          <dd>{method && t("account.methods." + method)}</dd>
          <dd>
            {[address.city, address.address, address.postalCode]
              .filter(Boolean)
              .join(", ")}
          </dd>
        </div>
        <div>
          <dt>{t("account.recipient")}</dt>
          <dd>{address.fullName}</dd>
          <dd>{address.phone}</dd>
        </div>
        {payment && (
          <div>
            <dt>{t("account.payment")}</dt>
            <dd>{t("account.payments." + payment)}</dd>
          </div>
        )}
      </dl>
      <div className={styles.total}>
        <span>{t("account.total")}</span>
        <strong>{money(order.total)}</strong>
      </div>
    </details>
  );
}
