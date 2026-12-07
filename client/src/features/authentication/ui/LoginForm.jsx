"use client";

import { useState } from "react";
import { Formik, Form } from "formik";

import { useAuthActions } from "../hooks/useAuthActions";
import { loginSchema } from "../lib/loginSchema";

import {
  useModals,
  MODALS,
  AUTH_TABS,
} from "@shared";

import FloatingField from "./FloatingField";
import AuthSubmitButton from "./AuthSubmitButton";

const initialValues = {
  email: "",
  password: "",
};

const LoginForm = () => {
  const [error, setError] = useState("");
  const { login } = useAuthActions();
  const { openModal, closeModal } = useModals();

  const openTab = (tab) =>
    openModal(MODALS.AUTH, { tab });

  const handleSubmit = async (
    values,
    { setSubmitting },
  ) => {
    setError("");

    const result = await login(values);

    if (result.success) {
      closeModal();
    } else {
      setError(result.message);
    }

    setSubmitting(false);
  };

  return (
    <div className="auth-form">
      <h2
        id="auth-title"
        className="auth-form__title"
      >
        Вхід
      </h2>

      <p className="auth-form__description">
        Раді бачити вас знову
      </p>

      {error && (
        <div
          className="auth-form__error-message"
          role="alert"
        >
          {error}
        </div>
      )}

      <Formik
        initialValues={initialValues}
        validationSchema={loginSchema}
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

            <FloatingField
              name="password"
              type="password"
              label="Пароль"
              autoComplete="current-password"
            />

            <button
              type="button"
              className="auth-form__link auth-form__forgot"
              onClick={() =>
                openTab(AUTH_TABS.RESTORE)
              }
            >
              Забули пароль?
            </button>

            <AuthSubmitButton
              isSubmitting={isSubmitting}
              loadingText="Вхід..."
            >
              Увійти
            </AuthSubmitButton>

            <p className="auth-form__switch">
              Немає акаунта?{" "}
              <button
                type="button"
                className="auth-form__link"
                onClick={() =>
                  openTab(AUTH_TABS.REGISTER)
                }
              >
                Зареєструватися
              </button>
            </p>
          </Form>
        )}
      </Formik>
    </div>
  );
};

export default LoginForm;
