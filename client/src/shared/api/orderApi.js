import { api } from "./api";

export const orderApi = {
  // Создание заказа
  createOrder: async (orderData) => {
    const response = await api.post("/orders", orderData);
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
