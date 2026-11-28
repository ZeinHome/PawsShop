"use client";

import {
  Formik,
  Form,
  Field,
  ErrorMessage,
} from "formik";

import { useState } from "react";

import { useAuthActions } from "../hooks/useAuthActions";
import { loginSchema } from "../lib/loginSchema";

import {
  useModals,
  MODALS,
  AUTH_TABS,
} from "@shared";

const LoginForm = () => {
  const [error, setError] = useState("");

  const { login } = useAuthActions();

  const { openModal, closeModal } = useModals();

  const handleSubmit = async (
    values,
    { setSubmitting },
  ) => {
    setError("");

    const result = await login(values);

    if (!result.success) {
      setError(result.message);
    } else {
      closeModal();
    }

    setSubmitting(false);
  };

  return (
    <div className="auth-form">
      <h2 className="auth-form__title">Вхід</h2>

      {error && (
        <div className="auth-form__error-message">
          {error}
        </div>
      )}

      <Formik
        initialValues={{
          email: "",
          password: "",
        }}
        validationSchema={loginSchema}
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

            <div className="auth-form__field">
              <label>Пароль</label>

              <Field
                name="password"
                type="password"
                className="auth-form__input"
              />

              <ErrorMessage
                name="password"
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
                ? "Вхід..."
                : "Увійти"}
            </button>

            <div className="auth-form__links">
              <button
                type="button"
                className="auth-form__link"
                onClick={() =>
                  openModal(MODALS.AUTH, {
                    tab: AUTH_TABS.RESTORE,
                  })
                }
              >
                Забули пароль?
              </button>

              <button
                type="button"
                className="auth-form__link"
                onClick={() =>
                  openModal(MODALS.AUTH, {
                    tab: AUTH_TABS.REGISTER,
                  })
                }
              >
                Реєстрація
              </button>
            </div>
          </Form>
        )}
      </Formik>
    </div>
  );
};

export default LoginForm;
