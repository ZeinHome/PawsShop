import axios from "axios";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

export const wishlistApi = {
  // Получить список избранного
  async getWishlist() {
    try {
      const response = await axios.get(`${API_URL}/wishlist`, {
        withCredentials: true,
      });
      return response.data;
    } catch (error) {
      console.error("Error fetching wishlist:", error);
      throw error;
    }
  },

  // Добавить товар в избранное
  async addToWishlist(productId) {
    try {
      const response = await axios.post(
        `${API_URL}/wishlist`,
        { productId },
        {
          withCredentials: true,
        }
      );
      return response.data;
    } catch (error) {
      console.error("Error adding to wishlist:", error);
      throw error;
    }
  },

  // Удалить товар из избранного
  async removeFromWishlist(productId) {
    try {
      const response = await axios.delete(
        `${API_URL}/wishlist/${productId}`,
        {
          withCredentials: true,
        }
      );
      return response.data;
    } catch (error) {
      console.error("Error removing from wishlist:", error);
      throw error;
    }
  },

  // Проверить, есть ли товар в избранном
  async checkInWishlist(productId) {
    try {
      const response = await axios.get(
        `${API_URL}/wishlist/check/${productId}`,
        {
          withCredentials: true,
        }
      );
      return response.data.inWishlist;
    } catch (error) {
      console.error("Error checking wishlist:", error);
      return false;
    }
  },

  // Синхронизация избранного (для гостей после авторизации)
  async syncWishlist(productIds) {
    try {
      const response = await axios.post(
        `${API_URL}/wishlist/sync`,
        { productIds },
        {
          withCredentials: true,
        }
      );
      return response.data;
    } catch (error) {
      console.error("Error syncing wishlist:", error);
      throw error;
    }
  },
};
