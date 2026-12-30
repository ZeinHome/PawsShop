import axios from "axios";

const API_URL = process.env.NODE_ENV === "production" ? "/api" : process.env.NEXT_PUBLIC_API_URL || "/api";

// Маршрут страницы входа в админке. Поправьте, если у вас другой.
const ADMIN_LOGIN_PATH = "/login";

const api = axios.create({
  baseURL: API_URL,
  timeout: 75000,
  // cookies с токенами отправляются во всех запросах
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
});

// ---------------------------------------------------------------------------
// Обновление сессии
// ---------------------------------------------------------------------------

let adminRefreshPromise;

// Параллельные запросы с 401 ждут один и тот же refresh, а не шлют его по несколько раз
function refreshAdminSession() {
  if (!adminRefreshPromise) {
    adminRefreshPromise = api.post("admin/auth/refresh").finally(() => {
      adminRefreshPromise = undefined;
    });
  }

  return adminRefreshPromise;
}

// Если access-токен истёк (401), один раз обновляем сессию и повторяем исходный запрос.
// Запросы к admin/auth/* пропускаем: у них своя логика (и это защита от бесконечного цикла).
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const original = error.config;
    const isAuthCall = original?.url?.includes("admin/auth/");

    if (
      error.response?.status === 401 &&
      original &&
      !original._retry &&
      !isAuthCall
    ) {
      original._retry = true;

      try {
        await refreshAdminSession();
        return api(original);
      } catch (refreshError) {
        // refresh-токен тоже недействителен: нужно войти заново
        if (typeof window !== "undefined") {
          window.location.href = ADMIN_LOGIN_PATH;
        }
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  },
);

// Понятное сообщение для формы: текст от сервера, а если его нет, то запасной
export function getApiErrorMessage(error, fallback = "Произошла ошибка") {
  return error?.response?.data?.message || error?.message || fallback;
}

// ---------------------------------------------------------------------------
// Авторизация администратора
// ---------------------------------------------------------------------------

export async function loginAdmin(credentials) {
  const response = await api.post("admin/auth/login", credentials);
  return response.data;
}

export async function getAdminSession() {
  // Cold starts can exceed the hosting proxy timeout. Never replay a write.
  for (let attempt = 0; ; attempt++) {
    try {
      const response = await api.get("admin/auth/me");
      return response.data;
    } catch (error) {
      const status = error.response?.status;
      if (status === 401) break;
      const transient = [500, 502, 503, 504].includes(status) || error.code === "ERR_NETWORK";
      if (attempt >= 2 || !transient) throw error;
      await new Promise((resolve) => setTimeout(resolve, 2000));
    }
  }

  await refreshAdminSession();
  const response = await api.get("admin/auth/me");
  return response.data;
}

export async function logoutAdmin() {
  const response = await api.post("admin/auth/logout");
  return response.data;
}

// ---------------------------------------------------------------------------
// Products API
// ---------------------------------------------------------------------------

export async function getProducts() {
  try {
    const response = await api.get("products");
    return response.data;
  } catch (error) {
    console.error("Error fetching products:", error);
    throw new Error("Failed to fetch products");
  }
}

export async function getProduct(id) {
  try {
    const response = await api.get(`products/${id}`);
    return response.data;
  } catch (error) {
    console.error("Error fetching product:", error);
    throw new Error("Failed to fetch product");
  }
}

// В admin-функциях ошибку не подменяем, чтобы форма видела статус (401, 400, 413...)
// и сообщение сервера. Текст для пользователя: getApiErrorMessage(error).

export async function createProduct(data) {
  try {
    const response = await api.post("admin/products", data);
    return response.data;
  } catch (error) {
    console.error("Error creating product:", error);
    throw error;
  }
}

export async function updateProduct(id, data) {
  try {
    const response = await api.put(`admin/products/${id}`, data);
    return response.data;
  } catch (error) {
    console.error("Error updating product:", error);
    throw error;
  }
}

export async function deleteProduct(id) {
  try {
    const response = await api.delete(`admin/products/${id}`);
    return response.data;
  } catch (error) {
    console.error("Error deleting product:", error);
    throw error;
  }
}

// ---------------------------------------------------------------------------
// Categories API
// ---------------------------------------------------------------------------

export async function getCategories() {
  try {
    const response = await api.get("categories");
    return response.data;
  } catch (error) {
    console.error("Error fetching categories:", error);
    throw new Error("Failed to fetch categories");
  }
}

export async function getCategoryBySlug(slug) {
  try {
    const response = await api.get(`categories/${slug}`);
    return response.data;
  } catch (error) {
    console.error("Error fetching category:", error);
    throw new Error("Failed to fetch category");
  }
}

export async function createCategory(data) {
  try {
    const response = await api.post("admin/categories", data);
    return response.data;
  } catch (error) {
    console.error("Error creating category:", error);
    throw error;
  }
}

export async function updateCategory(slug, data) {
  try {
    const response = await api.put(`admin/categories/${slug}`, data);
    return response.data;
  } catch (error) {
    console.error("Error updating category:", error);
    throw error;
  }
}

export async function deleteCategory(slug) {
  try {
    const response = await api.delete(`admin/categories/${slug}`);
    return response.data;
  } catch (error) {
    console.error("Error deleting category:", error);
    throw error;
  }
}

export async function getOrders() {
  return (await api.get("admin/orders")).data;
}
export async function changeOrderStatus(id, status) {
  return (await api.patch("admin/orders/" + id + "/status", { status })).data;
}
export async function getRecentUsers() {
  return (await api.get("admin/recent-users", { params: { limit: 100 } })).data;
}
