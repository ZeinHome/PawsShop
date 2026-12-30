import { API_URL } from "./baseUrl.js";

export const productsApi = {
  async getAll(filters = {}) {
    const params = new URLSearchParams();

    if (filters.category) params.append('category', filters.category);
    if (filters.subcategory) params.append('subcategory', filters.subcategory);
    if (filters.sale) params.append('sale', 'true');
    if (filters.popular) params.append('popular', 'true');
    if (filters.available !== undefined) params.append('available', filters.available);
    if (filters.minPrice) params.append('minPrice', filters.minPrice);
    if (filters.maxPrice) params.append('maxPrice', filters.maxPrice);

    const url = `${API_URL}/products${params.toString() ? '?' + params.toString() : ''}`;

    const response = await fetch(url);

    if (!response.ok) {
      throw new Error('Failed to fetch products');
    }

    const data = await response.json();

    return {
      data: Array.isArray(data) ? data : [],
      total: Array.isArray(data) ? data.length : 0,
    };
  },

  async getById(id) {
    const response = await fetch(`${API_URL}/products/${id}`);

    if (!response.ok) {
      throw new Error('Product not found');
    }

    const product = await response.json();

    return { data: product };
  },

  async getBySlug(slug) {
    const response = await fetch(`${API_URL}/products/${slug}`);

    if (!response.ok) {
      throw new Error('Product not found');
    }

    const product = await response.json();

    return { data: product };
  },

  async getByCategory(category) {
    return this.getAll({ category });
  },

  async getSale() {
    return this.getAll({ sale: true });
  },
};
