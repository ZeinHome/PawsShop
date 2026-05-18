"use client";

import { useSearchParams, useParams } from 'next/navigation';
import styles from './page.module.scss';

export default function OrderSuccessPage() {
  const searchParams = useSearchParams();
  const params = useParams();
  const locale = params.locale || "uk";
  const orderId = searchParams.get('orderId');
  const total = searchParams.get('total');

  return (
    <div className={styles.container}>
      <div className={styles.successCard}>
        <div className={styles.iconWrapper}>
          <svg
            className={styles.checkIcon}
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M5 13l4 4L19 7"
            />
          </svg>
        </div>

        <h1 className={styles.title}>Заказ успешно оформлен!</h1>

        <p className={styles.description}>
          Спасибо за ваш заказ. Мы отправили подтверждение на вашу электронную почту.
        </p>

        {orderId && (
          <div className={styles.orderInfo}>
            <div className={styles.orderDetail}>
              <span className={styles.label}>Номер заказа:</span>
              <span className={styles.value}>#{orderId.slice(-8).toUpperCase()}</span>
            </div>
            {total && (
              <div className={styles.orderDetail}>
                <span className={styles.label}>Итого:</span>
                <span className={styles.value}>{parseFloat(total).toFixed(2)} грн</span>
              </div>
            )}
          </div>
        )}

        <div className={styles.info}>
          <p>Наш менеджер свяжется с вами в ближайшее время для подтверждения заказа.</p>
        </div>

        <div className={styles.actions}>
          <a href={`/${locale}`} className={styles.primaryButton}>
            Продолжить покупки
          </a>
          <a href={`/${locale}/profile`} className={styles.secondaryButton}>
            Мои заказы
          </a>
        </div>
      </div>
    </div>
  );
}
