"use client";

import { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import { authApi } from "@shared/api/authApi";
import { orderApi } from "@shared/api/orderApi";
import { Loader } from "@shared";
import ProfileLayout from "@widgets/ProfileLayout";
import styles from "./orders.module.scss";

const OrdersPage = () => {
  const router = useRouter();
  const params = useParams();
  const locale = params?.locale || "uk";

  const [user, setUser] = useState(null);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const userResponse = await authApi.getMe();
        console.log("User response:", userResponse);
        setUser(userResponse.user);

        // Получаем заказы пользователя
        const ordersResponse = await orderApi.getUserOrders();
        console.log("Orders response:", ordersResponse);
        console.log("Orders array:", ordersResponse.orders);
        setOrders(ordersResponse.orders || []);
      } catch (error) {
        console.error("Error fetching data:", error);
        router.push(`/${locale}`);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [router, locale]);

  if (loading) {
    return <Loader fullScreen />;
  }

  if (!user) {
    return null;
  }

  const getStatusText = (status) => {
    const statusMap = {
      pending: "В обработке",
      processing: "Обрабатывается",
      shipped: "Отправлен",
      delivered: "Доставлен",
      cancelled: "Отменен",
    };
    return statusMap[status] || status;
  };

  const getStatusClass = (status) => {
    const classMap = {
      pending: styles.statusPending,
      processing: styles.statusProcessing,
      shipped: styles.statusShipped,
      delivered: styles.statusDelivered,
      cancelled: styles.statusCancelled,
    };
    return classMap[status] || "";
  };

  return (
    <div className="profile-page section-margin">
      <div className="container">
        <h1 className="profile-page__title">Личный кабинет</h1>
        <ProfileLayout user={user}>
          <div className="profile-content">
            <h2>Мои заказы</h2>

            {orders.length === 0 ? (
              <div className={styles.empty}>
                <p>У вас пока нет заказов</p>
                <button
                  className={styles.shopButton}
                  onClick={() => router.push(`/${locale}`)}
                >
                  Перейти к покупкам
                </button>
              </div>
            ) : (
              <div className={styles.ordersList}>
                {orders.map((order) => (
                  <div key={order._id} className={styles.orderCard}>
                    <div className={styles.orderHeader}>
                      <div className={styles.orderInfo}>
                        <h3 className={styles.orderNumber}>
                          Заказ #{order._id.slice(-8).toUpperCase()}
                        </h3>
                        <p className={styles.orderDate}>
                          {new Date(order.createdAt).toLocaleDateString("ru-RU", {
                            year: "numeric",
                            month: "long",
                            day: "numeric",
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </p>
                      </div>
                      <div className={`${styles.orderStatus} ${getStatusClass(order.status)}`}>
                        {getStatusText(order.status)}
                      </div>
                    </div>

                    <div className={styles.orderItems}>
                      {order.items.map((item, index) => (
                        <div key={index} className={styles.orderItem}>
                          <div className={styles.itemInfo}>
                            <span className={styles.itemName}>{item.title}</span>
                            {item.variant && (
                              <span className={styles.itemVariant}>
                                {item.variant.size && `Размер: ${item.variant.size}`}
                                {item.variant.size && item.variant.color && ' | '}
                                {item.variant.color && `Цвет: ${item.variant.color}`}
                              </span>
                            )}
                          </div>
                          <div className={styles.itemQuantity}>
                            {item.quantity} шт × {item.price} ₴
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className={styles.orderFooter}>
                      <div className={styles.shippingInfo}>
                        <p><strong>Доставка:</strong> {order.shippingAddress.city}, {order.shippingAddress.address}</p>
                        <p><strong>Получатель:</strong> {order.shippingAddress.fullName}</p>
                        <p><strong>Телефон:</strong> {order.shippingAddress.phone}</p>
                      </div>
                      <div className={styles.orderTotal}>
                        <span>Итого:</span>
                        <strong>{order.total} ₴</strong>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </ProfileLayout>
      </div>
    </div>
  );
};

export default OrdersPage;
