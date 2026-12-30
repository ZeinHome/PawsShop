"use client";

import { useState } from "react";
import { Formik, Form } from "formik";
import { useModals, MODALS, AUTH_TABS, useTranslations } from "@shared";
import { authApi } from "../api/authApi";
import { restoreSchema } from "../lib/restoreSchema";
import FloatingField from "./FloatingField";
import AuthSubmitButton from "./AuthSubmitButton";

const errors = {
  INVALID_EMAIL: "auth.validation.emailInvalid",
  MAIL_UNAVAILABLE: "auth.restore.unavailable",
  TOO_MANY_REQUESTS: "auth.restore.limit",
};

export default function RestorePasswordForm({ email = "" }) {
  const { t, locale } = useTranslations();
  const { openModal } = useModals();
  const [sentTo, setSentTo] = useState("");
  const login = (email) => openModal(MODALS.AUTH, { tab: AUTH_TABS.LOGIN, email });

  async function submit(values, { setStatus }) {
    setStatus(null);
    const address = values.email.trim();
    try {
      await authApi.requestPassword(address, locale);
      setSentTo(address);
    } catch (error) {
      setStatus(errors[error.response?.data?.code] || "auth.restore.failed");
    }
  }

  return (
    <div className="auth-form auth-form--restore">
      <h2 id="auth-title" className="auth-form__title">
        {t("auth.restore.title")}
      </h2>
      <p className="auth-form__description" role="status">
        {t(sentTo ? "auth.restore.sent" : "auth.restore.request")}
      </p>
      {sentTo ? (
        <button
          type="button"
          className="auth-form__submit"
          onClick={() => login(sentTo)}
        >
          {t("auth.login.submit")}
        </button>
      ) : (
        <Formik
          initialValues={{ email }}
          validationSchema={restoreSchema}
          onSubmit={submit}
        >
          {({ isSubmitting, status, values }) => (
            <Form className="auth-form__form" noValidate>
              <FloatingField
                name="email"
                type="email"
                label={t("auth.fields.email")}
                autoComplete="email"
                inputMode="email"
                disabled={isSubmitting}
              />
              {status && (
                <p className="auth-form__error-message" role="alert">
                  {t(status)}
                </p>
              )}
              <AuthSubmitButton
                isSubmitting={isSubmitting}
                loadingText={t("auth.restore.submitting")}
              >
                {t("auth.restore.submit")}
              </AuthSubmitButton>
              <button
                type="button"
                className="auth-form__link"
                onClick={() => login(values.email.trim())}
              >
                {t("auth.restore.back")}
              </button>
            </Form>
          )}
        </Formik>
      )}
    </div>
  );
}
