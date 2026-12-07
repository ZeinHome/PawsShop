"use client";

import { Formik, Form } from "formik";

import { restoreSchema } from "../lib/restoreSchema";

import {
  useModals,
  MODALS,
  AUTH_TABS,
  useTranslations,
} from "@shared";

import FloatingField from "./FloatingField";
import AuthSubmitButton from "./AuthSubmitButton";

const initialValues = {
  email: "",
};

const RestorePasswordForm = () => {
  const { t } = useTranslations();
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
        {t("auth.restore.title")}
      </h2>

      <p className="auth-form__description">
        {t("auth.restore.description")}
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
              label={t("auth.fields.email")}
              autoComplete="email"
              inputMode="email"
            />

            <AuthSubmitButton
              isSubmitting={isSubmitting}
              loadingText={t(
                "auth.restore.submitting",
              )}
            >
              {t("auth.restore.submit")}
            </AuthSubmitButton>

            <p className="auth-form__switch">
              <button
                type="button"
                className="auth-form__link"
                onClick={handleBack}
              >
                {t("auth.restore.back")}
              </button>
            </p>
          </Form>
        )}
      </Formik>
    </div>
  );
};

export default RestorePasswordForm;
