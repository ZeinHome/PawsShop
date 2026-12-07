"use client";

import { Formik, Form } from "formik";

import { restoreSchema } from "../lib/restoreSchema";

import {
  useModals,
  MODALS,
  AUTH_TABS,
} from "@shared";

import FloatingField from "./FloatingField";
import AuthSubmitButton from "./AuthSubmitButton";

const initialValues = {
  email: "",
};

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
      <h2
        id="auth-title"
        className="auth-form__title"
      >
        Відновлення пароля
      </h2>

      <p className="auth-form__description">
        Надішлемо посилання для відновлення на
        вашу пошту
      </p>

      <Formik
        initialValues={initialValues}
        validationSchema={restoreSchema}
        onSubmit={handleSubmit}
      >
        {({ isSubmitting }) => (
          <Form
            className="auth-form__form"
            noValidate
          >
            <FloatingField
              name="email"
              type="email"
              label="Email"
              autoComplete="email"
              inputMode="email"
            />

            <AuthSubmitButton
              isSubmitting={isSubmitting}
              loadingText="Надсилання..."
            >
              Надіслати
            </AuthSubmitButton>

            <p className="auth-form__switch">
              <button
                type="button"
                className="auth-form__link"
                onClick={handleBack}
              >
                ← Назад до входу
              </button>
            </p>
          </Form>
        )}
      </Formik>
    </div>
  );
};

export default RestorePasswordForm;
