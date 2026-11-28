"use client";

import {
  Formik,
  Form,
  Field,
  ErrorMessage,
} from "formik";

import { useState } from "react";

import { registerSchema } from "../lib/registerSchema";
import { useAuthActions } from "../hooks/useAuthActions";

import {
  useModals,
  MODALS,
  AUTH_TABS,
} from "@shared";

const RegisterForm = () => {
  const [error, setError] = useState("");

  const { register } = useAuthActions();

  const { openModal, closeModal } = useModals();

  const handleSubmit = async (
    values,
    { setSubmitting },
  ) => {
    setError("");

    const result = await register(values);

    if (!result.success) {
      setError(result.message);
    } else {
      closeModal();
    }

    setSubmitting(false);
  };

  return (
    <div className="auth-form">
      <h2 className="auth-form__title">
        Реєстрація
      </h2>

      {error && (
        <div className="auth-form__error-message">
          {error}
        </div>
      )}

      <Formik
        initialValues={{
          firstName: "",
          email: "",
          password: "",
          confirmPassword: "",
        }}
        validationSchema={registerSchema}
        onSubmit={handleSubmit}
      >
        {({ isSubmitting }) => (
          <Form className="auth-form__form">
            <div className="auth-form__field">
              <label>Ім'я</label>

              <Field
                name="firstName"
                className="auth-form__input"
              />

              <ErrorMessage
                name="firstName"
                component="div"
                className="auth-form__error"
              />
            </div>

            <div className="auth-form__field">
              <label>Email</label>

              <Field
                type="email"
                name="email"
                className="auth-form__input"
              />

              <ErrorMessage
                name="email"
                component="div"
                className="auth-form__error"
              />
            </div>

            <div className="auth-form__field">
              <label>Пароль</label>

              <Field
                type="password"
                name="password"
                className="auth-form__input"
              />

              <ErrorMessage
                name="password"
                component="div"
                className="auth-form__error"
              />
            </div>

            <div className="auth-form__field">
              <label>Повторіть пароль</label>

              <Field
                type="password"
                name="confirmPassword"
                className="auth-form__input"
              />

              <ErrorMessage
                name="confirmPassword"
                component="div"
                className="auth-form__error"
              />
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="auth-form__submit"
            >
              {isSubmitting
                ? "Створення..."
                : "Зареєструватися"}
            </button>

            <div className="auth-form__links">
              <button
                type="button"
                className="auth-form__link"
                onClick={() =>
                  openModal(MODALS.AUTH, {
                    tab: AUTH_TABS.LOGIN,
                  })
                }
              >
                Уже є акаунт?
              </button>
            </div>
          </Form>
        )}
      </Formik>
    </div>
  );
};

export default RegisterForm;
