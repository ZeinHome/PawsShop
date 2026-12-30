import test from "node:test";
import assert from "node:assert/strict";
import {
  initialVariant,
  newVariant,
  productPayload,
} from "../lib/productForm.js";
import { generateSlug } from "../lib/slug.js";

function form() {
  return {
    values: {
      titleRu: "Корм",
      titleUk: "Корм",
      slug: "korm",
      category: "dogs",
    },
    images: [],
    characteristics: {},
    variants: [
      initialVariant({
        label: "500 г",
        sku: "code-1",
        availability: "out_of_stock",
        stock: 5,
        price: { current: "59.25", old: "" },
      }),
    ],
  };
}

test("Переименование фасовки сохраняет SKU и явное наличие независимо от stock", () => {
  const data = form();
  data.variants[0].label = "600 г";
  const [saved] = productPayload(data).variants;
  assert.equal(saved.sku, "code-1");
  assert.equal(saved.availability, "out_of_stock");
  assert.equal(saved.stock, 5);
  assert.deepEqual(saved.price, { current: 59.25, old: null, currency: "UAH" });
});

test("Популярность сохраняется и снимается независимо от скидки", () => {
  const data = form();
  assert.equal(productPayload(data).isPopular, false);
  data.values.isPopular = true;
  assert.equal(productPayload(data).isPopular, true);
  data.variants[0].price.old = "80";
  assert.equal(productPayload(data).isPopular, true);
  data.values.isPopular = false;
  assert.equal(productPayload(data).isPopular, false);
  assert.equal(productPayload(data).variants[0].price.old, 80);
});

test("Новый вариант получает свой SKU, повтор существующего отклоняется", () => {
  const data = form();
  const extra = newVariant();
  extra.label = "2 кг";
  extra.price.current = "100";
  data.variants.push(extra);
  assert.match(productPayload(data).variants[1].sku, /^korm-2-kg-[a-z0-9]+$/);
  extra.sku = "code-1";
  assert.throws(() => productPayload(data), /SKU/);
});

test("Сохранение не стирает локализацию неизменённого бренда", () => {
  const data = form();
  data.product = { brand: { name: { uk: "Кіт", ru: "Кот" }, slug: "cat" } };
  data.characteristics = { brand: "Кіт", brandSlug: "cat" };
  assert.deepEqual(productPayload(data).brand, data.product.brand);
});

test("Проверка цен и обязательных полей до отправки", () => {
  const data = form();
  const price = data.variants[0].price;
  price.old = price.current;
  assert.throws(() => productPayload(data), /Старая цена/);
  price.current = "";
  assert.throws(() => productPayload(data), /цену/);
  data.values.titleUk = " ";
  assert.throws(() => productPayload(data), /названия/);
});

test("Адреса содержат транслитерацию без лишних разделителей", () => {
  assert.equal(
    generateSlug("  М'який корм — льон та їжа "),
    "m-yakyy-korm-lon-ta-yizha",
  );
});
