"use client";

import { Formik, Form, Field, ErrorMessage } from "formik";
import * as Yup from "yup";

const DeliverySchema = Yup.object().shape({
  firstName: Yup.string()
    .min(2, "Мінімум 2 символи")
    .required("Введіть ім'я"),
  lastName: Yup.string()
    .min(2, "Мінімум 2 символи")
    .required("Введіть прізвище"),
  phone: Yup.string()
    .matches(/^[\d\s\+\-\(\)]+$/, "Невірний формат телефону")
    .min(10, "Мінімум 10 цифр")
    .required("Введіть номер телефону"),
  city: Yup.string()
    .min(2, "Мінімум 2 символи")
    .required("Введіть місто"),
  address: Yup.string()
    .min(5, "Мінімум 5 символів")
    .required("Введіть адресу"),
  postalCode: Yup.string()
    .matches(/^\d{5}$/, "Поштовий індекс має містити 5 цифр")
    .required("Введіть поштовий індекс"),
});

const DeliveryForm = ({ initialValues, onSubmit }) => {
  const defaultValues = {
    firstName: "",
    lastName: "",
    phone: "",
    city: "",
    address: "",
    postalCode: "",
    ...initialValues,
  };

  return (
    <div className="delivery-form">
      <h2 className="delivery-form__title">Інформація про доставку</h2>

      <Formik
        initialValues={defaultValues}
        validationSchema={DeliverySchema}
        onSubmit={onSubmit}
        validateOnChange={true}
        validateOnBlur={true}
      >
        {({ isSubmitting, errors, touched }) => (
          <Form className="delivery-form__form">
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
                    errors.firstName && touched.firstName ? "delivery-form__input--error" : ""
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
                    errors.lastName && touched.lastName ? "delivery-form__input--error" : ""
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
              <label htmlFor="phone" className="delivery-form__label">
                Телефон <span className="delivery-form__required">*</span>
              </label>
              <Field
                type="tel"
                name="phone"
                id="phone"
                className={`delivery-form__input ${
                  errors.phone && touched.phone ? "delivery-form__input--error" : ""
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
              <label htmlFor="city" className="delivery-form__label">
                Місто <span className="delivery-form__required">*</span>
              </label>
              <Field
                type="text"
                name="city"
                id="city"
                className={`delivery-form__input ${
                  errors.city && touched.city ? "delivery-form__input--error" : ""
                }`}
                placeholder="Київ"
              />
              <ErrorMessage
                name="city"
                component="div"
                className="delivery-form__error"
              />
            </div>

            <div className="delivery-form__field">
              <label htmlFor="address" className="delivery-form__label">
                Адреса <span className="delivery-form__required">*</span>
              </label>
              <Field
                type="text"
                name="address"
                id="address"
                className={`delivery-form__input ${
                  errors.address && touched.address ? "delivery-form__input--error" : ""
                }`}
                placeholder="вул. Хрещатик, 1, кв. 10"
              />
              <ErrorMessage
                name="address"
                component="div"
                className="delivery-form__error"
              />
            </div>

            <div className="delivery-form__field">
              <label htmlFor="postalCode" className="delivery-form__label">
                Поштовий індекс <span className="delivery-form__required">*</span>
              </label>
              <Field
                type="text"
                name="postalCode"
                id="postalCode"
                className={`delivery-form__input ${
                  errors.postalCode && touched.postalCode ? "delivery-form__input--error" : ""
                }`}
                placeholder="01001"
                maxLength="5"
              />
              <ErrorMessage
                name="postalCode"
                component="div"
                className="delivery-form__error"
              />
            </div>
          </Form>
        )}
      </Formik>
    </div>
  );
};

export default DeliveryForm;
