import axios from 'axios';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

let adminRefreshPromise;

function refreshAdminSession() {
  if (!adminRefreshPromise) {
    adminRefreshPromise = api
      .post('admin/auth/refresh', null, {
        withCredentials: true,
      })
      .finally(() => {
        adminRefreshPromise = undefined;
      });
  }

  return adminRefreshPromise;
}

export async function loginAdmin(credentials) {
  const response = await api.post('admin/auth/login', credentials, {
    withCredentials: true,
  });
  return response.data;
}

export async function getAdminSession() {
  try {
    const response = await api.get('admin/auth/me', {
      withCredentials: true,
    });
    return response.data;
  } catch (error) {
    if (error.response?.status !== 401) {
      throw error;
    }
  }

  await refreshAdminSession();
  const response = await api.get('admin/auth/me', {
    withCredentials: true,
  });
  return response.data;
}

export async function logoutAdmin() {
  const response = await api.post('admin/auth/logout', null, {
    withCredentials: true,
  });
  return response.data;
}

export async function getProducts() {
  try {
    const response = await api.get('products');
    return response.data;
  } catch (error) {
    console.error('Error fetching products:', error);
    throw new Error('Failed to fetch products');
  }
}

export async function getProduct(id) {
  try {
    const response = await api.get(`products/${id}`);
    return response.data;
  } catch (error) {
    console.error('Error fetching product:', error);
    throw new Error('Failed to fetch product');
  }
}

export async function createProduct(data) {
  try {
    const response = await api.post('admin/products', data, {
      withCredentials: true,
    });
    return response.data;
  } catch (error) {
    console.error('Error creating product:', error);
    throw new Error('Failed to create product');
  }
}

export async function updateProduct(id, data) {
  try {
    const response = await api.put(`admin/products/${id}`, data, {
      withCredentials: true,
    });
    return response.data;
  } catch (error) {
    console.error('Error updating product:', error);
    throw new Error('Failed to update product');
  }
}

export async function deleteProduct(id) {
  try {
    const response = await api.delete(`admin/products/${id}`, {
      withCredentials: true,
    });
    return response.data;
  } catch (error) {
    console.error('Error deleting product:', error);
    throw new Error('Failed to delete product');
  }
}

// Categories API
export async function getCategories() {
  try {
    const response = await api.get('categories');
    return response.data;
  } catch (error) {
    console.error('Error fetching categories:', error);
    throw new Error('Failed to fetch categories');
  }
}

export async function getCategoryBySlug(slug) {
  try {
    const response = await api.get(`categories/${slug}`);
    return response.data;
  } catch (error) {
    console.error('Error fetching category:', error);
    throw new Error('Failed to fetch category');
  }
}

export async function createCategory(data) {
  try {
    const response = await api.post('admin/categories', data, {
      withCredentials: true,
    });
    return response.data;
  } catch (error) {
    console.error('Error creating category:', error);
    throw new Error('Failed to create category');
  }
}

export async function updateCategory(slug, data) {
  try {
    const response = await api.put(`admin/categories/${slug}`, data, {
      withCredentials: true,
    });
    return response.data;
  } catch (error) {
    console.error('Error updating category:', error);
    throw new Error('Failed to update category');
  }
}

export async function deleteCategory(slug) {
  try {
    const response = await api.delete(`admin/categories/${slug}`, {
      withCredentials: true,
    });
    return response.data;
  } catch (error) {
    console.error('Error deleting category:', error);
    throw new Error('Failed to delete category');
  }
}
