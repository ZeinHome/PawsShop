"use client";
import { useParams, useRouter } from "next/navigation";
import Header from "@/components/Header";
import { Result } from "@/components/ui";
import ProductForm from "@/components/ProductForm";
import { getProduct, updateProduct } from "@/lib/api";
import useResource from "@/lib/useResource";

export default function EditProductPage() {
  const { id } = useParams();
  const router = useRouter();
  const record = useResource(getProduct, "Не удалось загрузить товар.", id);
  async function save(values) {
    await updateProduct(id, values);
    router.push("/products");
  }
  return (
    <div className="stack">
      <Header
        title="Редактировать товар"
        back={{ href: "/products", label: "Товары" }}
      />
      <Result resource={record}>
        {(data) => <ProductForm key={id} product={data} onSubmit={save} />}
      </Result>
    </div>
  );
}
