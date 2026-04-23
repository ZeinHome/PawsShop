import { mockProducts } from "./mockProducts";

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export const productsApi = {
  async getAll(filters = {}) {
    await delay(300);

    let products = [...mockProducts];

    if (filters.category) {
      products = products.filter((p) => p.category === filters.category);
    }

    if (filters.subcategory) {
      products = products.filter((p) => p.subcategory === filters.subcategory);
    }

    if (filters.sale) {
      products = products.filter((p) =>
        p.variants.some((v) => v.price.discount)
      );
    }

    if (filters.available !== undefined) {
      products = products.filter((p) => p.isAvailable === filters.available);
    }

    if (filters.minPrice || filters.maxPrice) {
      products = products.filter((p) => {
        const minProductPrice = Math.min(
          ...p.variants.map((v) => v.price.current)
        );
        if (filters.minPrice && minProductPrice < filters.minPrice)
          return false;
        if (filters.maxPrice && minProductPrice > filters.maxPrice)
          return false;
        return true;
      });
    }

    return {
      data: products,
      total: products.length,
    };
  },

  async getById(id) {
    await delay(200);

    const product = mockProducts.find((p) => p.id === parseInt(id));

    if (!product) {
      throw new Error("Product not found");
    }

    return { data: product };
  },

  async getByCategory(category) {
    await delay(300);

    const products = mockProducts.filter((p) => p.category === category);

    return {
      data: products,
      total: products.length,
    };
  },

  async getSale() {
    await delay(300);

    const products = mockProducts.filter((p) =>
      p.variants.some((v) => v.price.discount)
    );

    return {
      data: products,
      total: products.length,
    };
  },
};