"use client";
import { useRouter } from "next/navigation";
import Header from "@/components/Header";
import ProductForm from "@/components/ProductForm";
import { createProduct } from "@/lib/api";
export default function CreateProductPage() {
  const router = useRouter();
  async function save(data) {
    await createProduct(data);
    router.push("/products");
  }
  return (
    <div className="stack">
      <Header
        title="Новый товар"
        back={{ href: "/products", label: "Товары" }}
      />
      <ProductForm onSubmit={save} />
    </div>
  );
}
