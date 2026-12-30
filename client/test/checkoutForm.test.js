import assert from "node:assert/strict";
import { test } from "node:test";
import {
  changeCity,
  checkoutSchema,
  getCheckoutValues,
  getShippingAddress,
  initialValues,
} from "../src/features/checkout/model/checkoutForm.js";
import {
  findSavedCity,
  findSavedBranch,
} from "../src/features/checkout/model/profileDelivery.js";

test("checkout starts with the signed-in customer's contacts, never a previous draft", () => {
  const profile = {
    firstName: " Олена ",
    lastName: "Коваль",
    email: "test@example.invalid",
    phone: "+380671234567",
    defaultDeliveryMethod: "novaPoshta",
    defaultCity: "Дніпро",
    defaultAddress: "№24",
    comment: "private",
  };
  const values = getCheckoutValues(profile);
  assert.equal(values.firstName, "Олена");
  assert.equal(values.lastName, profile.lastName);
  assert.equal(values.phone, profile.phone);
  assert.equal(values.email, profile.email);
  assert.equal(values.deliveryMethod, "novaPoshta");
  assert.equal(values.novaPoshtaCity, "Дніпро");
  assert.equal(values.novaPoshtaWarehouse, "№24");
  assert.equal(values.novaPoshtaCityRef, "");
  assert.equal(values.novaPoshtaWarehouseRef, "");
  assert.equal(values.ukrPoshtaCity, "");
  assert.equal(values.comment, "");
  values.phone = "edited";
  assert.equal(profile.phone, "+380671234567");
  assert.deepEqual(getCheckoutValues(null), initialValues);
  assert.equal(getCheckoutValues({ email: "another@example.invalid" }).phone, "");
});

test("saved delivery only applies to the matching carrier and requires a confirmed city", () => {
  const profile = {
    defaultDeliveryMethod: "ukrPoshta",
    defaultCity: "Київ",
    defaultAddress: "01001",
  };
  const values = getCheckoutValues(profile);
  assert.equal(values.ukrPoshtaWarehouse, "01001");
  assert.equal(values.novaPoshtaWarehouse, "");
  assert.equal(
    changeCity(values, "ukrPoshta", "Київ", "kyiv").ukrPoshtaWarehouse,
    "01001",
  );
  assert.equal(
    changeCity(values, "ukrPoshta", "Одеса", "odesa").ukrPoshtaWarehouse,
    "",
  );
  const pickup = getCheckoutValues({ ...profile, defaultDeliveryMethod: "pickup" });
  assert.equal(pickup.deliveryMethod, "pickup");
  assert.equal(pickup.pickupAddress, null);
  assert.equal(pickup.ukrPoshtaWarehouse, "");
});

test("directory matching never picks a partial or ambiguous city or branch", () => {
  const city = { description: "Дніпро", descriptionRu: "Днепр", ref: "dnipro" };
  assert.equal(findSavedCity([city], "ДНЕПР"), city);
  assert.equal(findSavedCity([city], "Дні"), null);
  assert.equal(findSavedCity([city, { ...city, ref: "other" }], "Дніпро"), null);
  const branches = [
    { number: 124, ref: "124" },
    { number: 24, shortAddress: "Тестова 1", ref: "24" },
  ];
  assert.equal(findSavedBranch(branches, "Відділення №24"), branches[1]);
  assert.equal(findSavedBranch(branches, "Тестова 1"), branches[1]);
  assert.equal(findSavedBranch(branches, "2"), null);
});

const checkout = {
  ...initialValues,
  firstName: "Іван",
  lastName: "Коваль",
  email: "ivan@example.com",
  phone: "+380671234567",
  paymentMethod: "card",
  deliveryMethod: "novaPoshta",
  novaPoshtaCity: "Київ",
  novaPoshtaCityRef: "kyiv",
  novaPoshtaWarehouse: "Відділення №24",
  novaPoshtaWarehouseRef: "kyiv-24",
  ukrPoshtaCity: "Львів",
  ukrPoshtaCityRef: "lviv",
  ukrPoshtaWarehouse: "№18",
  pickupAddress: { id: 2, city: "Дніпро", address: "Лівобережний-3" },
};

test("a new city clears only its carrier's warehouse", () => {
  const updated = changeCity(checkout, "novaPoshta", "Одеса", "odesa");
  assert.equal(updated.novaPoshtaWarehouse, "");
  assert.equal(updated.novaPoshtaWarehouseRef, "");
  assert.equal(updated.ukrPoshtaWarehouse, "№18");
  assert.equal(updated.pickupAddress.id, 2);
  assert.equal(checkoutSchema.isValidSync(updated), false);
  assert.equal(changeCity(checkout, "novaPoshta", "Київ", "kyiv"), checkout);
});

test("a partial city search survives editing the other carrier", () => {
  const draft = changeCity(checkout, "novaPoshta", "Ки");
  const updated = changeCity(draft, "ukrPoshta", "Суми", "sumy");
  assert.equal(updated.novaPoshtaCity, "Ки");
  assert.equal(updated.novaPoshtaCityRef, "");
  assert.equal(updated.ukrPoshtaWarehouse, "");
  assert.equal(checkoutSchema.isValidSync(updated), false);
  assert.equal(
    checkoutSchema.isValidSync({ ...updated, deliveryMethod: "pickup" }),
    true,
  );
});

test("unconfirmed Nova Poshta search text cannot be submitted as a branch", () => {
  const draft = {
    ...checkout,
    novaPoshtaWarehouse: "24",
    novaPoshtaWarehouseRef: "",
  };
  assert.equal(checkoutSchema.isValidSync(draft), false);
  assert.equal(
    checkoutSchema.isValidSync({ ...draft, deliveryMethod: "ukrPoshta" }),
    true,
  );
});

test("only the active delivery address is included in an order", () => {
  for (const [deliveryMethod, city, address] of [
    ["novaPoshta", "Київ", "Нова Пошта: Відділення №24"],
    ["ukrPoshta", "Львів", "Укрпошта: №18"],
    ["pickup", "Дніпро", "Самовивіз: Дніпро, Лівобережний-3"],
  ]) {
    const values = { ...checkout, deliveryMethod };
    assert.ok(checkoutSchema.isValidSync(values));
    assert.deepEqual(getShippingAddress(values), {
      fullName: "Іван Коваль",
      email: checkout.email,
      phone: checkout.phone,
      comment: "",
      deliveryMethod,
      city,
      address,
    });
  }
});
