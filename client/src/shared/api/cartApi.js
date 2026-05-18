import axios from "axios";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

const cartApi = axios.create({
  baseURL: `${API_URL}/cart`,
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
});

export const cartApiService = {
  // Получить корзину пользователя
  getCart: async () => {
    const response = await cartApi.get("/");
    return response.data.cart;
  },

  // Добавить товар в корзину
  addToCart: async (item) => {
    const response = await cartApi.post("/", item);
    return response.data.cart;
  },

  // Обновить количество товара
  updateCartItem: async (variantId, quantity) => {
    const response = await cartApi.put(`/${variantId}`, { quantity });
    return response.data.cart;
  },

  // Удалить товар из корзины
  removeFromCart: async (variantId) => {
    const response = await cartApi.delete(`/${variantId}`);
    return response.data.cart;
  },

  // Очистить корзину
  clearCart: async () => {
    const response = await cartApi.delete("/");
    return response.data.cart;
  },

  // Синхронизация корзины (merge guest cart)
  syncCart: async (items) => {
    const response = await cartApi.post("/sync", { items });
    return response.data.cart;
  },
};
