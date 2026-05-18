import { api } from "./api";

export const authApi = {
  // Регистрация
  register: async (data) => {
    const response = await api.post("/auth/register", data);
    return response.data;
  },

  // Вход
  login: async (data) => {
    const response = await api.post("/auth/login", data);
    return response.data;
  },

  // Выход
  logout: async () => {
    const response = await api.post("/auth/logout");
    return response.data;
  },

  // Получить текущего пользователя
  getMe: async () => {
    const response = await api.get("/auth/me");
    return response.data;
  },

  // Обновить профиль
  updateProfile: async (data) => {
    const response = await api.put("/auth/profile", data);
    return response.data;
  },

  // Обновить токен
  refresh: async () => {
    const response = await api.post("/auth/refresh");
    return response.data;
  },
};
