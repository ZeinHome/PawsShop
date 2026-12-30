import { generateSlug } from "./slug.js";

export function initialVariant(v = {}) {
  let availability = v.availability;
  if (availability == null && Number.isFinite(v.stock)) {
    if (v.stock > 0) availability = "in_stock";
    if (v.stock === 0) availability = "out_of_stock";
  }
  return {
    ...v,
    availability: availability ?? "",
    sku: v.sku || "",
    label: v.label || "",
    price: { current: "", old: "", currency: "UAH", ...v.price },
  };
}

export function newVariant() {
  return initialVariant({ availability: "in_stock" });
}

export function productPayload({
  values,
  images,
  variants,
  characteristics,
  product,
}) {
  if (!values.titleUk.trim() || !values.titleRu.trim() || !values.slug.trim())
    throw new Error("Укажите оба названия и адрес товара.");
  if (!variants.length) throw new Error("Добавьте вариант товара.");
  const rows = variants.map((v) => {
    if (!v.label.trim())
      throw new Error("Укажите вес или размер каждого варианта.");
    const sku =
      v.sku ||
      [
        values.slug,
        generateSlug(v.label),
        crypto.getRandomValues(new Uint32Array(1))[0].toString(36),
      ]
        .filter(Boolean)
        .join("-");
    const current = Number(v.price.current);
    const old =
      v.price.old == null || v.price.old === "" ? null : Number(v.price.old);
    if (
      v.price.current == null ||
      v.price.current === "" ||
      !Number.isFinite(current) ||
      current < 0
    )
      throw new Error("Проверьте цену варианта «" + v.label + "».");
    if (old != null && (!Number.isFinite(old) || old <= current))
      throw new Error(
        "Старая цена должна быть выше текущей. Проверьте вариант «" +
          v.label +
          "».",
      );
    return {
      label: v.label,
      sku,
      availability: v.availability,
      price: { current, old, currency: v.price.currency || "UAH" },
      ...(v.stock !== undefined ? { stock: v.stock } : {}),
    };
  });
  if (new Set(rows.map((v) => v.sku)).size !== rows.length)
    throw new Error("Варианты должны иметь разные SKU.");
  const brandName = characteristics.brand ?? "";
  const original = product?.brand;
  const unchanged =
    original &&
    brandName ===
      (product?.characteristics?.brand ??
        original.name?.uk ??
        original.name?.ru ??
        "");
  return {
    title: { uk: values.titleUk, ru: values.titleRu },
    description: { uk: values.descriptionUk, ru: values.descriptionRu },
    slug: values.slug.trim(),
    code: values.code,
    isPopular: values.isPopular === true,
    category: values.category,
    subcategory: values.subcategory,
    brand: unchanged
      ? original
      : {
          name: { uk: brandName, ru: brandName },
          slug: characteristics.brandSlug || generateSlug(brandName),
        },
    images,
    characteristics,
    variants: rows,
  };
}

export async function compressImage(file) {
  const image = await createImageBitmap(file);
  try {
    const canvas = document.createElement("canvas");
    canvas.width = Math.min(400, image.width);
    canvas.height = Math.max(
      1,
      Math.round((image.height * canvas.width) / image.width),
    );
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL("image/jpeg", 0.4);
  } finally {
    image.close();
  }
}
