"use client";

import { useState } from "react";
import { Formik, Form, Field, ErrorMessage } from "formik";
import * as Yup from "yup";
import { useRouter, useParams } from "next/navigation";
import { useCart, orderApi, useToast } from "@shared";
import OrderSummary from "@widgets/OrderSummary";
import PaymentMethods from "@features/checkout/ui/PaymentMethods";
import DeliveryMethods from "@features/checkout/ui/DeliveryMethods";
import "./checkout.scss";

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
  const { items, getTotalPrice, clearCart } = useCart();
  const { showSuccess, showError, showWarning } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [retryData, setRetryData] = useState(null);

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
    console.log("handleSubmit called with values:", values);
    setIsSubmitting(true);

    try {
      console.log("Items in cart:", items);

      // Подготовка данных заказа
      const orderData = {
        items: items.map(item => ({
          productId: item.productId || item._id || item.id,
          title: item.name || item.title,
          price: item.price,
          quantity: item.quantity,
          image: item.image,
          category: item.category,
          variant: item.variant,
        })),
        shippingAddress: {
          fullName: `${values.firstName} ${values.lastName}`,
          phone: values.phone,
          email: values.email || "",
          deliveryMethod: values.deliveryMethod,
          city: values.city || "",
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
        total: getTotalPrice() + shipping,
      };

      console.log("Order data prepared:", orderData);

      // Сохраняем данные для retry
      setRetryData(orderData);

      // Отправка заказа на сервер
      const response = await orderApi.createOrder(orderData);

      console.log("Order created:", response);

      // Показываем успешное уведомление
      showSuccess("Заказ успешно оформлен!");

      // Очистка корзины после успешного заказа
      await clearCart();

      // Перенаправление на страницу успеха с данными заказа
      router.push(`/${locale}/order-success?orderId=${response.orderId}&total=${orderData.total}`);
    } catch (error) {
      console.error("Checkout error:", error);

      // Обработка различных типов ошибок
      if (error.response) {
        const status = error.response.status;
        const message = error.response.data?.message;

        if (status === 401) {
          showError("Необходима авторизация");
          setTimeout(() => {
            router.push(`/${locale}/login`);
          }, 2000);
        } else if (status === 400) {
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

  const handleRetry = async () => {
    if (!retryData) return;

    setIsSubmitting(true);
    try {
      const response = await orderApi.createOrder(retryData);
      showSuccess("Заказ успешно оформлен!");
      await clearCart();
      router.push(`/${locale}/order-success?orderId=${response.orderId}&total=${retryData.total}`);
    } catch (error) {
      showError("Ошибка при повторной попытке");
    } finally {
      setIsSubmitting(false);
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
                  <OrderSummary shipping={shipping} />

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
