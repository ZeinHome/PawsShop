"use client";

import { useRef, useState } from "react";
import { Formik, Form, Field, ErrorMessage } from "formik";
import * as Yup from "yup";
import { useRouter, useParams } from "next/navigation";
import { useCart, orderApi, useToast } from "@shared";
import {
  getCartItemPriceDetails,
  getCartItemPriceKey,
  getCartTotalPrice,
} from "@shared/lib/cartPricing";
import OrderSummary from "@widgets/OrderSummary";
import PaymentMethods from "@features/checkout/ui/PaymentMethods";
import DeliveryMethods from "@features/checkout/ui/DeliveryMethods";
import "./checkout.scss";

const CHECKOUT_ATTEMPT_STORAGE_KEY = "paws-shop:checkout-attempt";
const CHECKOUT_ADDRESS_FIELDS = [
  "fullName",
  "phone",
  "email",
  "deliveryMethod",
  "city",
  "address",
  "postalCode",
  "comment",
];
const CHECKOUT_TOKEN_PATTERN = /^[a-f0-9]{64}$/;

const createCheckoutToken = () => {
  if (!globalThis.crypto?.getRandomValues) {
    throw new Error("Secure random generator is unavailable");
  }

  return Array.from(globalThis.crypto.getRandomValues(new Uint8Array(32)))
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
};

const createCheckoutFingerprint = async (orderData) => {
  if (!globalThis.crypto?.subtle?.digest) {
    throw new Error("Secure checkout fingerprinting is unavailable");
  }

  const items = orderData.items.map((item) => ({
    productId: typeof item.productId === "string"
      ? item.productId.toLowerCase()
      : item.productId ?? null,
    sku: typeof item.variant?.sku === "string"
      ? item.variant.sku.trim()
      : item.variant?.sku ?? null,
    quantity: item.quantity ?? null,
  })).sort((left, right) => {
    const leftValue = JSON.stringify(left);
    const rightValue = JSON.stringify(right);
    return leftValue < rightValue ? -1 : leftValue > rightValue ? 1 : 0;
  });
  const shippingAddress = Object.fromEntries(CHECKOUT_ADDRESS_FIELDS.map((field) => {
    const value = orderData.shippingAddress?.[field];
    return [field, typeof value === "string" ? value.trim() : value ?? null];
  }));
  const payload = JSON.stringify({
    items,
    shippingAddress,
    paymentMethod: typeof orderData.paymentMethod === "string"
      ? orderData.paymentMethod.trim()
      : orderData.paymentMethod ?? null,
  });
  const digest = await globalThis.crypto.subtle.digest(
    "SHA-256",
    new TextEncoder().encode(payload),
  );

  return Array.from(new Uint8Array(digest))
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
};

const loadCheckoutAttempt = () => {
  try {
    const stored = sessionStorage.getItem(CHECKOUT_ATTEMPT_STORAGE_KEY);
    if (!stored) return null;

    const attempt = JSON.parse(stored);
    if (
      typeof attempt.fingerprint === "string"
      && CHECKOUT_TOKEN_PATTERN.test(attempt.idempotencyKey)
      && CHECKOUT_TOKEN_PATTERN.test(attempt.guestOrderToken)
    ) {
      return attempt;
    }

    sessionStorage.removeItem(CHECKOUT_ATTEMPT_STORAGE_KEY);
  } catch (error) {
    console.error("Could not read the saved checkout attempt:", error);
  }

  return null;
};

const saveCheckoutAttempt = (attempt) => {
  try {
    sessionStorage.setItem(
      CHECKOUT_ATTEMPT_STORAGE_KEY,
      JSON.stringify({
        fingerprint: attempt.fingerprint,
        idempotencyKey: attempt.idempotencyKey,
        guestOrderToken: attempt.guestOrderToken,
      }),
    );
  } catch (error) {
    console.error("Could not persist the checkout attempt:", error);
  }
};

const clearCheckoutAttempt = () => {
  try {
    sessionStorage.removeItem(CHECKOUT_ATTEMPT_STORAGE_KEY);
  } catch (error) {
    console.error("Could not clear the completed checkout attempt:", error);
  }
};

const CheckoutSchema = Yup.object().shape({
  firstName: Yup.string()
    .min(2, "Мінімум 2 символи")
    .required("Введіть ім'я"),
  lastName: Yup.string()
    .min(2, "Мінімум 2 символи")
    .required("Введіть прізвище"),
  email: Yup.string()
    .email("Невірний формат email")
    .required("Введіть email"),
  phone: Yup.string()
    .matches(/^[\d\s\+\-\(\)]+$/, "Невірний формат телефону")
    .min(10, "Мінімум 10 цифр")
    .required("Введіть номер телефону"),
  deliveryMethod: Yup.string()
    .oneOf(["novaPoshta", "ukrPoshta", "pickup"], "Оберіть спосіб доставки")
    .required("Оберіть спосіб доставки"),
  city: Yup.string().when("deliveryMethod", {
    is: (val) => val === "novaPoshta" || val === "ukrPoshta",
    then: (schema) => schema.min(2, "Мінімум 2 символи").required("Введіть місто"),
    otherwise: (schema) => schema.notRequired(),
  }),
  novaPoshtaWarehouse: Yup.string().when("deliveryMethod", {
    is: "novaPoshta",
    then: (schema) => schema.min(1, "Введіть відділення").required("Введіть відділення Нової Пошти"),
    otherwise: (schema) => schema.notRequired(),
  }),
  ukrPoshtaWarehouse: Yup.string().when("deliveryMethod", {
    is: "ukrPoshta",
    then: (schema) => schema.min(1, "Введіть відділення").required("Введіть відділення Укрпошти"),
    otherwise: (schema) => schema.notRequired(),
  }),
  pickupAddress: Yup.object().when("deliveryMethod", {
    is: "pickup",
    then: (schema) => schema.required("Оберіть адресу магазину"),
    otherwise: (schema) => schema.notRequired(),
  }),
  paymentMethod: Yup.string()
    .oneOf(["card", "cash"], "Оберіть спосіб оплати")
    .required("Оберіть спосіб оплати"),
});

export default function CheckoutPage() {
  const router = useRouter();
  const params = useParams();
  const locale = params.locale || "uk";
  const {
    items,
    completeCheckout,
    activeOwnerId,
  } = useCart();
  const { showSuccess, showError, showWarning } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [priceOverrides, setPriceOverrides] = useState({});
  const checkoutAttemptRef = useRef(null);

  const shipping = 0; // Безкоштовна доставка

  const initialValues = {
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    deliveryMethod: "",
    city: "",
    novaPoshtaWarehouse: "",
    ukrPoshtaWarehouse: "",
    pickupAddress: null,
    paymentMethod: "",
    comment: "",
  };

  const handleSubmit = async (values, { setSubmitting }) => {
    const checkoutOwnerId = activeOwnerId;
    console.log("handleSubmit called with values:", values);
    setIsSubmitting(true);

    try {
      console.log("Items in cart:", items);

      // Подготовка данных заказа
      const orderData = {
        items: items.map((item) => {
          const { currentPrice } = getCartItemPriceDetails(
            item,
            priceOverrides,
          );
          return {
            productId: item.productId || item._id || item.id,
            title: item.name || item.title,
            price: currentPrice,
            quantity: item.quantity,
            image: item.image,
            category: item.category,
            variant: item.variant,
          };
        }),
        shippingAddress: {
          fullName: `${values.firstName} ${values.lastName}`,
          phone: values.phone,
          email: values.email || "",
          deliveryMethod: values.deliveryMethod,
          city: values.deliveryMethod === "pickup" && values.pickupAddress
            ? values.pickupAddress.city
            : values.city || "",
          // Адрес зависит от метода доставки
          address: values.deliveryMethod === "novaPoshta"
            ? `Нова Пошта: ${values.novaPoshtaWarehouse}`
            : values.deliveryMethod === "ukrPoshta"
            ? `Укрпошта: ${values.ukrPoshtaWarehouse}`
            : values.deliveryMethod === "pickup" && values.pickupAddress
            ? `Самовивіз: ${values.pickupAddress.city}, ${values.pickupAddress.address}`
            : "",
          comment: values.comment || "",
        },
        paymentMethod: values.paymentMethod,
        total: getCartTotalPrice(items, priceOverrides) + shipping,
      };

      console.log("Order data prepared:", orderData);

      const fingerprint = await createCheckoutFingerprint(orderData);
      let checkoutAttempt = checkoutAttemptRef.current || loadCheckoutAttempt();

      if (!checkoutAttempt || checkoutAttempt.fingerprint !== fingerprint) {
        checkoutAttempt = {
          fingerprint,
          idempotencyKey: createCheckoutToken(),
          guestOrderToken: createCheckoutToken(),
        };
        saveCheckoutAttempt(checkoutAttempt);
      }

      checkoutAttemptRef.current = checkoutAttempt;

      // Отправка заказа на сервер
      const response = await orderApi.createOrder(orderData, {
        idempotencyKey: checkoutAttempt.idempotencyKey,
        guestOrderToken: checkoutAttempt.guestOrderToken,
      });

      console.log("Order created:", response);

      const localCartStatus = completeCheckout({
        serverCart: response.cartCleanup?.cart,
        expectedItems: orderData.items,
        expectedOwnerId: checkoutOwnerId,
      });
      const checkoutStateApplied = [
        "server-cart-applied",
        "guest-cart-cleared",
      ].includes(localCartStatus);
      const cleanupNeedsAttention = [
        "conflict",
        "failed",
        "mismatch",
        "not-attempted",
      ].includes(response.cartCleanup?.status)
        || [
          "cart-changed",
          "not-cleared",
          "owner-changed",
          "server-cart-unavailable",
        ].includes(localCartStatus);

      if (cleanupNeedsAttention) {
        showWarning(
          "Заказ сохранен. Корзина не была очищена автоматически; повторно оформлять заказ не нужно. Проверьте корзину перед следующим заказом.",
        );
      } else {
        showSuccess("Заказ успешно оформлен!");
      }

      if (checkoutStateApplied && !cleanupNeedsAttention) {
        checkoutAttemptRef.current = null;
        clearCheckoutAttempt();
      }

      // Перенаправление на страницу успеха с данными заказа
      router.push(`/${locale}/order-success?orderId=${response.orderId}&total=${response.order.total}`);
    } catch (error) {
      console.error("Checkout error:", error);

      // Обработка различных типов ошибок
      if (error.response?.data?.code === "PRICE_CHANGED") {
        const quotes = error.response.data.priceQuotes;
        const nextPriceOverrides = {};
        let validQuotes = Array.isArray(quotes) && quotes.length === items.length;

        if (validQuotes) {
          for (const quote of quotes) {
            const key = getCartItemPriceKey({
              productId: quote.productId,
              variant: { sku: quote.sku },
            });
            if (
              !key
              || !Number.isFinite(quote.currentPrice)
              || (
                quote.oldPrice !== null
                && !Number.isFinite(quote.oldPrice)
              )
            ) {
              validQuotes = false;
              break;
            }

            nextPriceOverrides[key] = {
              price: quote.currentPrice,
              salePrice: quote.oldPrice,
            };
          }
        }

        const allItemsQuoted = validQuotes && items.every((item) => {
          const key = getCartItemPriceKey(item);
          return key && Object.hasOwn(nextPriceOverrides, key);
        });

        if (allItemsQuoted) {
          setPriceOverrides(nextPriceOverrides);
          showWarning(
            "Ціна одного або кількох товарів змінилася. Перевірте оновлену суму та повторно підтвердьте замовлення.",
          );
        } else {
          showError("Не вдалося отримати актуальні ціни. Оновіть сторінку та перевірте кошик.");
        }
      } else if (error.authRefreshFailed || error.response?.status === 401) {
        showError("Сеанс истек или недействителен. Войдите снова, чтобы оформить заказ.");
        setTimeout(() => {
          router.push(`/${locale}/login`);
        }, 2000);
      } else if (error.response) {
        const status = error.response.status;
        const message = error.response.data?.message;

        if (status === 400) {
          showWarning(message || "Проверьте правильность заполнения формы");
        } else if (status >= 500) {
          showError("Ошибка сервера. Попробуйте позже");
        } else {
          showError(message || "Ошибка при оформлении заказа");
        }
      } else if (error.request) {
        // Ошибка соединения
        showError("Ошибка соединения. Проверьте интернет");
      } else {
        showError("Произошла ошибка. Попробуйте еще раз");
      }
    } finally {
      setIsSubmitting(false);
      setSubmitting(false);
    }
  };

  if (items.length === 0) {
    return (
      <div className="checkout-empty">
        <div className="checkout-empty__content">
          <h1 className="checkout-empty__title">Кошик порожній</h1>
          <p className="checkout-empty__text">
            Додайте товари до кошика, щоб оформити замовлення
          </p>
          <button
            onClick={() => router.push("/")}
            className="checkout-empty__button"
          >
            Повернутися до покупок
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="checkout">
      <div className="checkout__container">
        <h1 className="checkout__title">Оформлення замовлення</h1>

        <Formik
          initialValues={initialValues}
          validationSchema={CheckoutSchema}
          onSubmit={handleSubmit}
          validateOnChange={true}
          validateOnBlur={true}
        >
          {({ errors, touched, values, setFieldValue }) => (
            <Form className="checkout__form">
              <div className="checkout__content">
                <div className="checkout__main">
                  {/* Contact Information */}
                  <div className="checkout__section">
                    <h2 className="checkout__section-title">
                      Контактна інформація
                    </h2>

                    <div className="delivery-form__row">
                      <div className="delivery-form__field">
                        <label htmlFor="firstName" className="delivery-form__label">
                          Ім'я <span className="delivery-form__required">*</span>
                        </label>
                        <Field
                          type="text"
                          name="firstName"
                          id="firstName"
                          className={`delivery-form__input ${
                            errors.firstName && touched.firstName
                              ? "delivery-form__input--error"
                              : ""
                          }`}
                          placeholder="Іван"
                        />
                        <ErrorMessage
                          name="firstName"
                          component="div"
                          className="delivery-form__error"
                        />
                      </div>

                      <div className="delivery-form__field">
                        <label htmlFor="lastName" className="delivery-form__label">
                          Прізвище <span className="delivery-form__required">*</span>
                        </label>
                        <Field
                          type="text"
                          name="lastName"
                          id="lastName"
                          className={`delivery-form__input ${
                            errors.lastName && touched.lastName
                              ? "delivery-form__input--error"
                              : ""
                          }`}
                          placeholder="Іваненко"
                        />
                        <ErrorMessage
                          name="lastName"
                          component="div"
                          className="delivery-form__error"
                        />
                      </div>
                    </div>

                    <div className="delivery-form__field">
                      <label htmlFor="email" className="delivery-form__label">
                        Email <span className="delivery-form__required">*</span>
                      </label>
                      <Field
                        type="email"
                        name="email"
                        id="email"
                        className={`delivery-form__input ${
                          errors.email && touched.email
                            ? "delivery-form__input--error"
                            : ""
                        }`}
                        placeholder="example@mail.com"
                      />
                      <ErrorMessage
                        name="email"
                        component="div"
                        className="delivery-form__error"
                      />
                    </div>

                    <div className="delivery-form__field">
                      <label htmlFor="phone" className="delivery-form__label">
                        Телефон <span className="delivery-form__required">*</span>
                      </label>
                      <Field
                        type="tel"
                        name="phone"
                        id="phone"
                        className={`delivery-form__input ${
                          errors.phone && touched.phone
                            ? "delivery-form__input--error"
                            : ""
                        }`}
                        placeholder="+380 XX XXX XX XX"
                      />
                      <ErrorMessage
                        name="phone"
                        component="div"
                        className="delivery-form__error"
                      />
                    </div>

                    <div className="delivery-form__field">
                      <label htmlFor="comment" className="delivery-form__label">
                        Коментар до замовлення
                      </label>
                      <Field
                        as="textarea"
                        name="comment"
                        id="comment"
                        className="delivery-form__input delivery-form__textarea"
                        placeholder="Додаткова інформація про замовлення"
                        rows="3"
                      />
                    </div>
                  </div>

                  {/* Delivery Methods */}
                  <div className="checkout__section">
                    <DeliveryMethods values={values} setFieldValue={setFieldValue} />
                  </div>

                  {/* Payment Methods */}
                  <div className="checkout__section">
                    <PaymentMethods />
                  </div>
                </div>

                <div className="checkout__sidebar">
                  <OrderSummary
                    shipping={shipping}
                    priceOverrides={priceOverrides}
                  />

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="checkout__submit"
                  >
                    {isSubmitting ? "Оформлення..." : "Оформити замовлення"}
                  </button>
                </div>
              </div>
            </Form>
          )}
        </Formik>
      </div>
    </div>
  );
}
