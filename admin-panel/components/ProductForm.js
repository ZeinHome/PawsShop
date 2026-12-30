"use client";
import { useState } from "react";
import { Save } from "lucide-react";
import { Button, Result, Notice } from "./ui";
import { ProductFields, Attributes } from "./products/ProductFields";
import ProductImages from "./products/ProductImages";
import VariantEditor from "./products/VariantEditor";
import useResource from "@/lib/useResource";
import { getCategories, getApiErrorMessage } from "@/lib/api";
import { initialVariant, newVariant, productPayload } from "@/lib/productForm";

export default function ProductForm({ product, onSubmit }) {
  const categories = useResource(
    getCategories,
    "Не удалось загрузить категории.",
  );
  const [values, setValues] = useState({
    titleUk: product?.title?.uk || "",
    titleRu: product?.title?.ru || "",
    descriptionUk: product?.description?.uk || "",
    descriptionRu: product?.description?.ru || "",
    slug: product?.slug || "",
    code: product?.code || "",
    isPopular: product?.isPopular === true,
    category: product?.category || "",
    subcategory: product?.subcategory || "",
  });
  const [variants, setVariants] = useState(() =>
    product?.variants?.length
      ? product.variants.map(initialVariant)
      : [newVariant()],
  );
  const [characteristics, setCharacteristics] = useState(() => {
    const chars = product?.characteristics || {};
    return {
      ...(product?.brand && {
        brand: product.brand.name?.uk || product.brand.name?.ru || "",
        brandSlug: product.brand.slug || "",
      }),
      ...(chars instanceof Map ? Object.fromEntries(chars) : chars),
    };
  });
  const [images, setImages] = useState(product?.images || []);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  async function submit(event) {
    event.preventDefault();
    if (uploading || saving) return;
    setSaving(true);
    setError("");
    try {
      const payload = productPayload({
        values,
        variants,
        characteristics,
        images,
        product,
      });
      await onSubmit(payload);
    } catch (err) {
      setError(getApiErrorMessage(err, "Не удалось сохранить товар."));
      setSaving(false);
    }
  }
  function resetAttributes() {
    setCharacteristics(({ brand, brandSlug }) => ({ brand, brandSlug }));
  }
  return (
    <Result resource={categories}>
      {(items) => (
        <form className="stack" onSubmit={submit}>
          <small>
            * Обязательные поля. Перевод выполняется по кнопке и заменяет
            русский текст.
          </small>
          <fieldset disabled={saving} className="stack">
            <ProductFields
              values={values}
              setValues={setValues}
              categories={items}
              editing={!!product}
              resetAttributes={resetAttributes}
            />
            <ProductImages
              images={images}
              setImages={setImages}
              busy={uploading}
              setBusy={setUploading}
            />
            <VariantEditor rows={variants} setRows={setVariants} />
            <Attributes
              subcategory={values.subcategory}
              values={characteristics}
              setValues={setCharacteristics}
            />
          </fieldset>
          <div className="panel sticky-actions">
            {error && <Notice>{error}</Notice>}
            <div className="actions">
              <Button
                type="submit"
                tone="primary"
                disabled={saving || uploading}
              >
                <Save />
                {saving ? "Сохраняем…" : "Сохранить товар"}
              </Button>
              <Button href="/products">Отмена</Button>
            </div>
          </div>
        </form>
      )}
    </Result>
  );
}
