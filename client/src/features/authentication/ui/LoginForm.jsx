"use client";

import { useState } from "react";
import { Formik, Form } from "formik";

import { useAuthActions } from "../hooks/useAuthActions";
import { loginSchema } from "../lib/loginSchema";

import {
  useModals,
  MODALS,
  AUTH_TABS,
  useTranslations,
} from "@shared";

import FloatingField from "./FloatingField";
import AuthSubmitButton from "./AuthSubmitButton";

const LoginForm = ({ email = "" }) => {
  const { t } = useTranslations();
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
        {t("auth.login.title")}
      </h2>

      <p className="auth-form__description">
        {t("auth.login.description")}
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
        initialValues={{ email, password: "" }}
        validationSchema={loginSchema}
        onSubmit={handleSubmit}
      >
        {({ isSubmitting, values }) => (
          <Form
            className="auth-form__form"
            noValidate
          >
            <FloatingField
              name="email"
              type="email"
              label={t("auth.fields.email")}
              autoComplete="email"
              inputMode="email"
            />

            <FloatingField
              name="password"
              type="password"
              label={t("auth.fields.password")}
              autoComplete="current-password"
            />

            <button
              type="button"
              className="auth-form__link auth-form__forgot"
              onClick={() =>
                openModal(MODALS.AUTH, { tab: AUTH_TABS.RESTORE, email: values.email })
              }
            >
              {t("auth.login.forgot")}
            </button>

            <AuthSubmitButton
              isSubmitting={isSubmitting}
              loadingText={t(
                "auth.login.submitting",
              )}
            >
              {t("auth.login.submit")}
            </AuthSubmitButton>

            <p className="auth-form__switch">
              {t("auth.login.noAccount")}{" "}
              <button
                type="button"
                className="auth-form__link"
                onClick={() =>
                  openTab(AUTH_TABS.REGISTER)
                }
              >
                {t("auth.login.register")}
              </button>
            </p>
          </Form>
        )}
      </Formik>
    </div>
  );
};

export default LoginForm;
