"use client";
import { useState } from "react";
import Header from "@/components/Header";
import { Button, Result } from "@/components/ui";
import CategoryForm from "@/components/CategoryForm";
import CategoryList from "@/components/CategoryList";
import useResource from "@/lib/useResource";
import { createCategory, getCategories } from "@/lib/api";
export default function CategoriesPage() {
  const [creating, setCreating] = useState(false);
  const categories = useResource(
    getCategories,
    "Не удалось загрузить категории.",
  );
  return (
    <div className="stack">
      <Header
        title={creating ? "Новая категория" : "Категории"}
        subtitle="Структура каталога и подкатегории товаров"
      >
        {!creating && <Button tone="primary" onClick={() => setCreating(true)}>Добавить категорию</Button>}
      </Header>
      {creating ? (
        <CategoryForm
          onCancel={() => setCreating(false)}
          onSubmit={async (values) => {
            await createCategory(values);
            categories.retry();
            setCreating(false);
          }}
        />
      ) : (
      <Result resource={categories}>
        {(data) => <CategoryList categories={data} />}
      </Result>
      )}
    </div>
  );
}
