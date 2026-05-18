import { api } from "./api";

export async function getCategories() {
  try {
    const response = await api.get("/categories");
    return response.data;
  } catch (error) {
    console.error(
      "Error fetching categories:",
      error,
    );
    throw new Error("Failed to fetch categories");
  }
}

export async function getCategory(slug) {
  try {
    const response = await api.get(
      `/categories/${slug}`,
    );
    return response.data;
  } catch (error) {
    console.error(
      "Error fetching category:",
      error,
    );
    throw new Error("Failed to fetch category");
  }
}
