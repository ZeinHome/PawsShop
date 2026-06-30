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

    // Список URL, которые не требуют повторного запроса при 401
    const skipRetryUrls = ['/auth/refresh', '/auth/me', '/auth/login', '/auth/register'];
    const shouldSkipRetry = skipRetryUrls.some(url => originalRequest.url?.includes(url));

    // Если получили 401 и это не повторный запрос и это не auth endpoint
    if (
      error.response?.status === 401 &&
      !originalRequest._retry &&
      !shouldSkipRetry
    ) {
      originalRequest._retry = true;

      try {
        // Пытаемся обновить токен
        await api.post("/auth/refresh");
        // Повторяем оригинальный запрос
        return api(originalRequest);
      } catch (refreshError) {
        // Если обновление не удалось, тихо возвращаем ошибку (не редиректим)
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
