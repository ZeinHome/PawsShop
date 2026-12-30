import axios from "axios";

import { API_URL } from "./baseUrl.js";

export const api = axios.create({
  baseURL: API_URL,
  timeout: 75000,
  headers: {
    "Content-Type": "application/json",
  },
  withCredentials: true, // Для отправки cookies
});

let refreshing;

// Concurrent requests in one tab must share the same single-use refresh.
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    // Список URL, которые не требуют повторного запроса при 401
    const skipRetryUrls = ['/auth/refresh', '/auth/login', '/auth/register', '/auth/logout'];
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
        refreshing ??= api.post("/auth/refresh").finally(() => { refreshing = undefined; });
        await refreshing;
        // Повторяем оригинальный запрос
        return api(originalRequest);
      } catch (refreshError) {
        refreshError.authRefreshFailed = true;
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
