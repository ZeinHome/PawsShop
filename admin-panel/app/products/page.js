"use client";
import { Plus } from "lucide-react";
import ProductList from "@/components/ProductList";
import Header from "@/components/Header";
import { Button, Result } from "@/components/ui";
import { getProducts, getCategories, deleteProduct, updateProduct } from "@/lib/api";
import useResource from "@/lib/useResource";
import "../styles/catalog.css";

const load = () => Promise.all([getProducts(), getCategories()]);
export default function ProductsPage() {
  const list = useResource(load, "Не удалось загрузить каталог.");
  async function changePopularity(id, isPopular) {
    const saved = await updateProduct(id, { isPopular });
    if (saved.isPopular !== isPopular) throw new Error("Popularity not saved");
    list.update(([items, categories]) => [
      items.map((item) => item._id === id ? saved : item),
      categories,
    ]);
  }
  async function remove(id) {
    await deleteProduct(id);
    list.update(([items, categories]) => [
      items.filter((p) => p._id !== id),
      categories,
    ]);
  }
  return (
    <div className="stack catalog">
      <Header title="Товары" subtitle="Цены, варианты и наличие">
        <Button tone="primary" href="/products/create">
          <Plus />
          Создать товар
        </Button>
      </Header>
      <Result resource={list}>
        {([products, categories]) => (
          <ProductList
            products={products}
            categories={categories}
            onDelete={remove}
            onPopularityChange={changePopularity}
          />
        )}
      </Result>
    </div>
  );
}
