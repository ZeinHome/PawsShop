import axios from "axios";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL ||
  "http://localhost:5000/api";

export const api = axios.create({
  baseURL: API_URL,
  timeout: 10000,
  headers: {
    "Content-Type": "application/json",
  },
  withCredentials: true, // Для отправки cookies
});

// Interceptor для автоматического обновления токена и обработки ошибок
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    // Если получили 401 и это не повторный запрос
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      try {
        // Пытаемся обновить токен
        await api.post("/auth/refresh");
        // Повторяем оригинальный запрос
        return api(originalRequest);
      } catch (refreshError) {
        // Если обновление не удалось, перенаправляем на логин
        if (typeof window !== "undefined") {
          // Сохраняем текущий URL для редиректа после логина
          const currentPath = window.location.pathname;
          localStorage.setItem("redirectAfterLogin", currentPath);
          window.location.href = "/login";
        }
        return Promise.reject(refreshError);
      }
    }

    // Обработка других ошибок
    if (!error.response) {
      // Ошибка сети
      error.message = "Ошибка соединения. Проверьте интернет";
    } else if (error.response.status >= 500) {
      // Ошибка сервера
      error.message = "Ошибка сервера. Попробуйте позже";
    }

    return Promise.reject(error);
  }
);
