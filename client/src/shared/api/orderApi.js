import { api } from "./api";

export const orderApi = {
  // Создание заказа
  createOrder: async (orderData, { idempotencyKey, guestOrderToken }) => {
    const response = await api.post("/orders", orderData, {
      headers: {
        "Idempotency-Key": idempotencyKey,
        "Guest-Order-Token": guestOrderToken,
      },
    });
    return response.data;
  },

  // Получение всех заказов пользователя
  getUserOrders: async () => {
    const response = await api.get("/orders");
    return response.data;
  },

  // Получение конкретного заказа
  getOrderById: async (orderId) => {
    const response = await api.get(`/orders/${orderId}`);
    return response.data;
  },
};
