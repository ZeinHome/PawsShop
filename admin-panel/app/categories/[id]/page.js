"use client";
import { useParams, useRouter } from "next/navigation";
import { useState } from "react";
import Header from "@/components/Header";
import { Button, Modal, Notice, Result } from "@/components/ui";
import CategoryForm from "@/components/CategoryForm";
import { deleteCategory, getApiErrorMessage, getCategoryBySlug, updateCategory } from "@/lib/api";
import useResource from "@/lib/useResource";

export default function EditCategoryPage() {
  const { id } = useParams();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  async function remove() {
    setBusy(true);
    try {
      await deleteCategory(id);
      router.replace("/categories");
    } catch (err) {
      setError(getApiErrorMessage(err, "Не удалось удалить категорию."));
      setBusy(false);
    }
  }
  const record = useResource(
    getCategoryBySlug,
    "Не удалось загрузить категорию.",
    id,
  );
  async function save(values) {
    await updateCategory(id, values);
    router.push("/categories");
  }
  return (
    <div className="stack">
      <Header
        title="Редактирование категории"
        back={{ href: "/categories", label: "Категории" }}
      >
        {record.data && (
          <Modal small title="Удалить категорию?" busy={busy} open={open}
            onOpenChange={(value) => { setOpen(value); setError(""); }}
            trigger={<Button className="danger">Удалить категорию</Button>}>
            <p>Категория «{record.data.name.ru}» и её подкатегории будут удалены.</p>
            {error && <Notice>{error}</Notice>}
            <div className="actions">
              <Button disabled={busy} onClick={() => setOpen(false)}>Отмена</Button>
              <Button className="danger" disabled={busy} onClick={remove}>Удалить</Button>
            </div>
          </Modal>
        )}
      </Header>
      <Result resource={record}>
        {(data) => <CategoryForm key={id} category={data} onSubmit={save} />}
      </Result>
    </div>
  );
}
