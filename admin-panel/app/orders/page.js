"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

export default function OrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [updatingStatus, setUpdatingStatus] = useState(false);
  const [statusFilter, setStatusFilter] = useState({
    pending: true,
    processing: true,
    shipped: true,
    delivered: true,
    cancelled: true,
  });

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";
      const response = await fetch(`${API_URL}/admin/orders`, {
        credentials: "include",
      });
      if (!response.ok) {
        throw new Error(`Failed to fetch orders (${response.status})`);
      }

      const data = await response.json();
      setOrders(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("Error fetching orders:", error);
      setOrders([]);
    } finally {
      setLoading(false);
    }
  };

  const toggleStatusFilter = (status) => {
    setStatusFilter(prev => ({
      ...prev,
      [status]: !prev[status]
    }));
  };

  const filteredOrders = orders.filter(order => statusFilter[order.status]);

  const updateOrderStatus = async (orderId, newStatus) => {
    setUpdatingStatus(true);
    try {
      const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";
      const response = await fetch(`${API_URL}/admin/orders/${orderId}/status`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({ status: newStatus }),
      });

      if (response.ok) {
        const updatedOrder = await response.json();
        // Обновляем список заказов
        setOrders(orders.map(order =>
          order._id === orderId ? updatedOrder : order
        ));
        // Обновляем выбранный заказ
        if (selectedOrder && selectedOrder._id === orderId) {
          setSelectedOrder(updatedOrder);
        }
      } else {
        alert("Ошибка при обновлении статуса");
      }
    } catch (error) {
      console.error("Error updating status:", error);
      alert("Ошибка при обновлении статуса");
    } finally {
      setUpdatingStatus(false);
    }
  };

  const getStatusColor = (status) => {
    const colors = {
      pending: "bg-yellow-100 text-yellow-800",
      processing: "bg-blue-100 text-blue-800",
      shipped: "bg-indigo-100 text-indigo-800",
      delivered: "bg-green-100 text-green-800",
      cancelled: "bg-red-100 text-red-800",
    };
    return colors[status] || "bg-gray-100 text-gray-800";
  };

  const getStatusText = (status) => {
    const texts = {
      pending: "Ожидает",
      processing: "В обработке",
      shipped: "Отправлен",
      delivered: "Доставлен",
      cancelled: "Отменён",
    };
    return texts[status] || status;
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleString("ru-RU", {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
          <p className="mt-4 text-gray-600">Загрузка заказов...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Заказы</h1>
            <p className="mt-2 text-gray-600">
              Всего заказов: <span className="font-semibold">{orders.length}</span>
              {" • "}
              Показано: <span className="font-semibold">{filteredOrders.length}</span>
            </p>
          </div>
        </div>

        {/* Фильтры по статусам */}
        <div className="bg-white rounded-lg shadow-md p-4 mb-6">
          <h3 className="text-sm font-semibold text-gray-700 mb-3">Фильтр по статусам:</h3>
          <div className="flex flex-wrap gap-2">
            {[
              { value: "pending", label: "Ожидает", color: "bg-yellow-100 text-yellow-800 border-yellow-300" },
              { value: "processing", label: "В обработке", color: "bg-blue-100 text-blue-800 border-blue-300" },
              { value: "shipped", label: "Отправлен", color: "bg-indigo-100 text-indigo-800 border-indigo-300" },
              { value: "delivered", label: "Доставлен", color: "bg-green-100 text-green-800 border-green-300" },
              { value: "cancelled", label: "Отменён", color: "bg-red-100 text-red-800 border-red-300" },
            ].map((status) => (
              <button
                key={status.value}
                onClick={() => toggleStatusFilter(status.value)}
                className={`px-4 py-2 rounded-lg font-medium border-2 transition-all ${
                  statusFilter[status.value]
                    ? status.color + " opacity-100"
                    : "bg-gray-100 text-gray-400 border-gray-300 opacity-50"
                }`}
              >
                {statusFilter[status.value] ? "✓ " : ""}
                {status.label}
                <span className="ml-2 text-xs">
                  ({orders.filter(o => o.status === status.value).length})
                </span>
              </button>
            ))}
          </div>
          <div className="mt-3 flex gap-2">
            <button
              onClick={() => setStatusFilter({
                pending: true,
                processing: true,
                shipped: true,
                delivered: true,
                cancelled: true,
              })}
              className="text-sm text-blue-600 hover:text-blue-800 font-medium"
            >
              Выбрать все
            </button>
            <span className="text-gray-300">|</span>
            <button
              onClick={() => setStatusFilter({
                pending: false,
                processing: false,
                shipped: false,
                delivered: false,
                cancelled: false,
              })}
              className="text-sm text-gray-600 hover:text-gray-800 font-medium"
            >
              Снять все
            </button>
          </div>
        </div>

        {filteredOrders.length === 0 ? (
          <div className="bg-white rounded-lg shadow-md p-12 text-center">
            <svg
              className="mx-auto h-12 w-12 text-gray-400"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"
              />
            </svg>
            <h3 className="mt-2 text-lg font-medium text-gray-900">Нет заказов</h3>
            <p className="mt-1 text-gray-500">Заказы появятся здесь после оформления</p>
          </div>
        ) : (
          <div className="bg-white rounded-lg shadow-md overflow-hidden">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      ID заказа
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Клиент
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Тип
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Товаров
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Сумма
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Статус
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Дата
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Действия
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {filteredOrders.map((order) => (
                    <tr key={order._id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                        #{order._id.slice(-8)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">
                          {order.shippingAddress.fullName}
                        </div>
                        <div className="text-sm text-gray-500">
                          {order.shippingAddress.email}
                        </div>
                        <div className="text-sm text-gray-500">
                          {order.shippingAddress.phone}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {order.isGuest ? (
                          <span className="px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full bg-gray-100 text-gray-800">
                            Гость
                          </span>
                        ) : (
                          <span className="px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full bg-blue-100 text-blue-800">
                            Зарегистрирован
                          </span>
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {order.items.length} шт.
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-gray-900">
                        {order.total.toLocaleString()} ₴
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span
                          className={`px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusColor(
                            order.status
                          )}`}
                        >
                          {getStatusText(order.status)}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {formatDate(order.createdAt)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm">
                        <button
                          onClick={() => setSelectedOrder(order)}
                          className="text-blue-600 hover:text-blue-900 font-medium"
                        >
                          Подробнее
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Модальное окно с деталями заказа */}
        {selectedOrder && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
              <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
                <h2 className="text-2xl font-bold text-gray-900">
                  Заказ #{selectedOrder._id.slice(-8)}
                </h2>
                <button
                  onClick={() => setSelectedOrder(null)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              <div className="p-6">
                {/* Информация о клиенте */}
                <div className="mb-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-3">
                    Информация о клиенте
                    {selectedOrder.isGuest ? (
                      <span className="ml-3 px-3 py-1 text-sm font-medium rounded-full bg-gray-100 text-gray-800">
                        Гость
                      </span>
                    ) : (
                      <span className="ml-3 px-3 py-1 text-sm font-medium rounded-full bg-blue-100 text-blue-800">
                        Зарегистрированный пользователь
                      </span>
                    )}
                  </h3>
                  <div className="bg-gray-50 rounded-lg p-4 grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm text-gray-500">Имя</p>
                      <p className="font-medium text-gray-900">{selectedOrder.shippingAddress.fullName}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Email</p>
                      <p className="font-medium text-gray-900">{selectedOrder.shippingAddress.email}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Телефон</p>
                      <p className="font-medium text-gray-900">{selectedOrder.shippingAddress.phone}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Город</p>
                      <p className="font-medium text-gray-900">{selectedOrder.shippingAddress.city}</p>
                    </div>
                    <div className="md:col-span-2">
                      <p className="text-sm text-gray-500">Адрес доставки</p>
                      <p className="font-medium text-gray-900">{selectedOrder.shippingAddress.address}</p>
                    </div>
                    {selectedOrder.shippingAddress.comment && (
                      <div className="md:col-span-2">
                        <p className="text-sm text-gray-500">Комментарий</p>
                        <p className="font-medium text-gray-900">{selectedOrder.shippingAddress.comment}</p>
                      </div>
                    )}
                  </div>
                </div>

                {/* Товары в заказе */}
                <div className="mb-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-3">Товары ({selectedOrder.items.length})</h3>
                  <div className="space-y-3">
                    {selectedOrder.items.map((item, index) => (
                      <div key={index} className="bg-gray-50 rounded-lg p-4 flex items-center gap-4">
                        {item.image && (
                          <img
                            src={item.image}
                            alt={item.title}
                            className="w-20 h-20 object-cover rounded"
                          />
                        )}
                        <div className="flex-1">
                          <h4 className="font-medium text-gray-900">{item.title}</h4>
                          {item.variant && (
                            <p className="text-sm text-gray-500">
                              {item.variant.size && `Размер: ${item.variant.size}`}
                              {item.variant.color && ` • Цвет: ${item.variant.color}`}
                            </p>
                          )}
                          <p className="text-sm text-gray-600 mt-1">
                            Количество: <span className="font-medium">{item.quantity}</span>
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="font-semibold text-gray-900">{item.price.toLocaleString()} ₴</p>
                          <p className="text-sm text-gray-500">за шт.</p>
                          <p className="text-sm font-medium text-gray-900 mt-1">
                            Итого: {(item.price * item.quantity).toLocaleString()} ₴
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Итоговая информация */}
                <div className="border-t border-gray-200 pt-4">
                  {/* Изменение статуса */}
                  <div className="mb-6">
                    <h3 className="text-lg font-semibold text-gray-900 mb-3">Изменить статус заказа</h3>
                    <div className="flex flex-wrap gap-2">
                      {[
                        { value: "pending", label: "Ожидает", color: "bg-yellow-100 text-yellow-800 hover:bg-yellow-200" },
                        { value: "processing", label: "В обработке", color: "bg-blue-100 text-blue-800 hover:bg-blue-200" },
                        { value: "shipped", label: "Отправлен", color: "bg-indigo-100 text-indigo-800 hover:bg-indigo-200" },
                        { value: "delivered", label: "Доставлен", color: "bg-green-100 text-green-800 hover:bg-green-200" },
                        { value: "cancelled", label: "Отменён", color: "bg-red-100 text-red-800 hover:bg-red-200" },
                      ].map((status) => (
                        <button
                          key={status.value}
                          onClick={() => updateOrderStatus(selectedOrder._id, status.value)}
                          disabled={updatingStatus || selectedOrder.status === status.value}
                          className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                            selectedOrder.status === status.value
                              ? "ring-2 ring-offset-2 ring-blue-500 " + status.color
                              : status.color
                          } ${
                            updatingStatus || selectedOrder.status === status.value
                              ? "opacity-50 cursor-not-allowed"
                              : "cursor-pointer"
                          }`}
                        >
                          {selectedOrder.status === status.value && "✓ "}
                          {status.label}
                        </button>
                      ))}
                    </div>
                    {updatingStatus && (
                      <p className="text-sm text-gray-500 mt-2">Обновление статуса...</p>
                    )}
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="bg-blue-50 rounded-lg p-4">
                      <p className="text-sm text-blue-600 mb-1">Способ оплаты</p>
                      <p className="font-semibold text-gray-900">
                        {selectedOrder.paymentMethod === "card" && "Картой"}
                        {selectedOrder.paymentMethod === "cash" && "Наличными"}
                        {selectedOrder.paymentMethod === "online" && "Онлайн"}
                      </p>
                    </div>
                    <div className="bg-green-50 rounded-lg p-4">
                      <p className="text-sm text-green-600 mb-1">Статус</p>
                      <p className="font-semibold text-gray-900">{getStatusText(selectedOrder.status)}</p>
                    </div>
                    <div className="bg-purple-50 rounded-lg p-4">
                      <p className="text-sm text-purple-600 mb-1">Общая сумма</p>
                      <p className="text-2xl font-bold text-gray-900">{selectedOrder.total.toLocaleString()} ₴</p>
                    </div>
                  </div>
                  <div className="mt-4 text-sm text-gray-500">
                    Дата заказа: {formatDate(selectedOrder.createdAt)}
                  </div>
                </div>
              </div>

              <div className="sticky bottom-0 bg-gray-50 border-t border-gray-200 px-6 py-4 flex justify-end">
                <button
                  onClick={() => setSelectedOrder(null)}
                  className="bg-gray-600 text-white px-6 py-2 rounded-lg hover:bg-gray-700 transition-colors"
                >
                  Закрыть
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
