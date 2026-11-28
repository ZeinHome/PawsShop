"use client";

import {
  Formik,
  Form,
  Field,
  ErrorMessage,
} from "formik";

import { restoreSchema } from "../lib/restoreSchema";

import {
  useModals,
  MODALS,
  AUTH_TABS,
} from "@shared";

const RestorePasswordForm = () => {
  const { openModal } = useModals();

  const handleSubmit = (
    values,
    { setSubmitting },
  ) => {
    console.log(values);

    setSubmitting(false);
  };

  const handleBack = () => {
    openModal(MODALS.AUTH, {
      tab: AUTH_TABS.LOGIN,
    });
  };

  return (
    <div className="auth-form">
      <h2 className="auth-form__title">
        Відновлення пароля
      </h2>

      <p className="auth-form__description">
        Введіть email
      </p>

      <Formik
        initialValues={{
          email: "",
        }}
        validationSchema={restoreSchema}
        onSubmit={handleSubmit}
      >
        {({ isSubmitting }) => (
          <Form className="auth-form__form">
            <div className="auth-form__field">
              <label>Email</label>

              <Field
                name="email"
                type="email"
                className="auth-form__input"
              />

              <ErrorMessage
                name="email"
                component="div"
                className="auth-form__error"
              />
            </div>

            <button
              className="auth-form__submit"
              disabled={isSubmitting}
            >
              Надіслати
            </button>

            <div className="auth-form__links">
              <button
                type="button"
                className="auth-form__link"
                onClick={handleBack}
              >
                Назад
              </button>
            </div>
          </Form>
        )}
      </Formik>
    </div>
  );
};

export default RestorePasswordForm;
