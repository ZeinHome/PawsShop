import { api } from "./api";

let categoriesPromise;

export async function getCategories() {
  if (!categoriesPromise) {
    categoriesPromise = api
      .get("/categories")
      .then((response) => response.data)
      .catch((error) => {
        categoriesPromise = undefined;
        console.error(
          "Error fetching categories:",
          error,
        );
        throw new Error("Failed to fetch categories");
      });
  }

  return categoriesPromise;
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
