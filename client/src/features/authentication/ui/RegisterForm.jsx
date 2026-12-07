"use client";

import { useState } from "react";
import { Formik, Form } from "formik";

import { registerSchema } from "../lib/registerSchema";
import { useAuthActions } from "../hooks/useAuthActions";

import {
  useModals,
  MODALS,
  AUTH_TABS,
  useTranslations,
} from "@shared";

import FloatingField from "./FloatingField";
import AuthSubmitButton from "./AuthSubmitButton";

const initialValues = {
  firstName: "",
  email: "",
  password: "",
  confirmPassword: "",
};

const RegisterForm = () => {
  const { t } = useTranslations();
  const [error, setError] = useState("");
  const { register } = useAuthActions();
  const { openModal } = useModals();

  const handleSubmit = async (
    values,
    { setSubmitting },
  ) => {
    setError("");

    const result = await register(values);

    if (!result.success) {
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
        {t("auth.register.title")}
      </h2>

      <p className="auth-form__description">
        {t("auth.register.description")}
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
        validationSchema={registerSchema}
        onSubmit={handleSubmit}
      >
        {({ isSubmitting }) => (
          <Form
            className="auth-form__form"
            noValidate
          >
            <FloatingField
              name="firstName"
              label={t("auth.fields.firstName")}
              autoComplete="given-name"
            />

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
              autoComplete="new-password"
            />

            <FloatingField
              name="confirmPassword"
              type="password"
              label={t(
                "auth.fields.confirmPassword",
              )}
              autoComplete="new-password"
            />

            <AuthSubmitButton
              isSubmitting={isSubmitting}
              loadingText={t(
                "auth.register.submitting",
              )}
            >
              {t("auth.register.submit")}
            </AuthSubmitButton>

            <p className="auth-form__switch">
              {t("auth.register.haveAccount")}{" "}
              <button
                type="button"
                className="auth-form__link"
                onClick={() =>
                  openModal(MODALS.AUTH, {
                    tab: AUTH_TABS.LOGIN,
                  })
                }
              >
                {t("auth.register.login")}
              </button>
            </p>
          </Form>
        )}
      </Formik>
    </div>
  );
};

export default RegisterForm;
