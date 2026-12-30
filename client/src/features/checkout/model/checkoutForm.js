import * as Yup from "yup";

export const initialValues = {
  firstName: "",
  lastName: "",
  email: "",
  phone: "",
  comment: "",
  deliveryMethod: "",
  paymentMethod: "",
  pickupAddress: null,
  novaPoshtaCity: "",
  novaPoshtaCityRef: "",
  novaPoshtaWarehouse: "",
  novaPoshtaWarehouseRef: "",
  ukrPoshtaCity: "",
  ukrPoshtaCityRef: "",
  ukrPoshtaWarehouse: "",
};

// Formik owns a separate draft for each cart owner. Never copy the whole account.
export function getCheckoutValues(user) {
  const values = { ...initialValues };
  if (!user) return values;
  for (const key of ["firstName", "lastName", "phone", "email"]) {
    values[key] = user[key]?.trim() ?? "";
  }

  const method = user.defaultDeliveryMethod;
  if (method === "pickup") {
    values.deliveryMethod = method;
  } else if (method === "novaPoshta" || method === "ukrPoshta") {
    values.deliveryMethod = method;
    values[method + "City"] = user.defaultCity?.trim() ?? "";
    values[method + "Warehouse"] = user.defaultAddress?.trim() ?? "";
  }
  return values;
}

// Keep each carrier's draft in Formik, including unconfirmed search text.
export function changeCity(values, method, text, ref = "") {
  const city = method + "City";
  if (values[city] === text && values[city + "Ref"] === ref) return values;
  if (ref && !values[city + "Ref"] && values[city] === text) {
    return { ...values, [city + "Ref"]: ref };
  }
  return {
    ...values,
    [city]: text,
    [city + "Ref"]: ref,
    [method + "Warehouse"]: "",
    ...(method === "novaPoshta" && { novaPoshtaWarehouseRef: "" }),
  };
}

function selectedLocation(method, field, message) {
  return Yup.string().when("deliveryMethod", {
    is: method,
    then: (schema) =>
      schema.required(message).test("selected", message, function () {
        return Boolean(this.parent[field + "Ref"]);
      }),
  });
}

const required = "checkout.required";
const name = Yup.string().trim().min(2, "account.shortName").required(required);
export const checkoutSchema = Yup.object({
  firstName: name,
  lastName: name,
  email: Yup.string()
    .trim()
    .email("auth.validation.emailInvalid")
    .required(required),
  phone: Yup.string()
    .trim()
    .required(required)
    .test("phone", "account.invalidPhone", (value) => {
      if (!value) return true;
      const digits = value.replace(/\D/g, "");
      return (
        /^\+?[\d\s()-]+$/.test(value) &&
        digits.length >= 10 &&
        digits.length <= 15
      );
    }),
  deliveryMethod: Yup.string()
    .oneOf(["novaPoshta", "ukrPoshta", "pickup"])
    .required("checkout.chooseDelivery"),
  novaPoshtaCity: selectedLocation(
    "novaPoshta",
    "novaPoshtaCity",
    "checkout.chooseCity",
  ),
  novaPoshtaWarehouse: selectedLocation(
    "novaPoshta",
    "novaPoshtaWarehouse",
    "checkout.chooseBranch",
  ),
  ukrPoshtaCity: selectedLocation(
    "ukrPoshta",
    "ukrPoshtaCity",
    "checkout.chooseCity",
  ),
  ukrPoshtaWarehouse: Yup.string().when("deliveryMethod", {
    is: "ukrPoshta",
    then: (schema) => schema.trim().required(required),
  }),
  pickupAddress: Yup.object()
    .nullable()
    .when("deliveryMethod", {
      is: "pickup",
      then: (schema) => schema.required("checkout.chooseStore"),
    }),
  paymentMethod: Yup.string()
    .oneOf(["card", "cash"])
    .required("checkout.choosePayment"),
});

export function getShippingAddress(values) {
  const { deliveryMethod, pickupAddress } = values;
  const pickup = deliveryMethod === "pickup";
  const city = pickup ? pickupAddress.city : values[deliveryMethod + "City"];
  const address = pickup
    ? `Самовивіз: ${city}, ${pickupAddress.address}`
    : deliveryMethod === "novaPoshta"
      ? `Нова Пошта: ${values.novaPoshtaWarehouse}`
      : `Укрпошта: ${values.ukrPoshtaWarehouse.trim()}`;

  return {
    fullName: values.firstName.trim() + " " + values.lastName.trim(),
    email: values.email.trim(),
    phone: values.phone.trim(),
    deliveryMethod,
    city,
    address,
    comment: values.comment.trim(),
  };
}
