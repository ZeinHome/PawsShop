"use client";

import { Formik, Form } from "formik";
import { useAuth, useTranslations } from "@shared";
import { authApi, changePasswordSchema } from "@features/authentication";
import ProfileInput from "../ProfileInput";
import styles from "../profile.module.scss";

const initialValues = { currentPassword: "", password: "", confirmPassword: "" };
const errors = {
  WRONG_PASSWORD: "auth.change.wrong",
  SAME_PASSWORD: "auth.change.same",
  INVALID_PASSWORD: "auth.change.invalid",
  TOO_MANY_REQUESTS: "auth.restore.limit",
};

export default function PasswordPage() {
  const { t } = useTranslations();
  const { user } = useAuth();

  async function submit({ currentPassword, password }, { resetForm, setStatus }) {
    try {
      await authApi.changePassword(currentPassword, password);
      resetForm();
      setStatus("auth.change.saved");
    } catch (error) {
      setStatus(errors[error.response?.data?.code] || "auth.change.failed");
    }
  }

  return (
    <Formik
      initialValues={initialValues}
      validationSchema={changePasswordSchema}
      onSubmit={submit}
    >
      {({ isSubmitting, dirty, status, setStatus }) => (
        <Form
          className="profile-panel"
          noValidate
          onChange={() => status && setStatus(undefined)}
        >
          <fieldset className={styles.section} disabled={isSubmitting}>
            <legend>{t("auth.change.title")}</legend>
            <input type="hidden" autoComplete="username" value={user.email} readOnly />
            <div className={styles.passwordFields}>
              <ProfileInput
                name="currentPassword"
                type="password"
                autoComplete="current-password"
                label={t("auth.change.current")}
                required
              />
              <ProfileInput
                name="password"
                type="password"
                autoComplete="new-password"
                label={t("auth.change.new")}
                required
              />
              <ProfileInput
                name="confirmPassword"
                type="password"
                autoComplete="new-password"
                label={t("auth.fields.confirmPassword")}
                required
              />
            </div>
          </fieldset>
          <div className={styles.actions}>
            <div>
              {status && (
                <p role={status === "auth.change.saved" ? "status" : "alert"}>
                  {t(status)}
                </p>
              )}
            </div>
            <button
              className="profile-action"
              type="submit"
              disabled={!dirty || isSubmitting}
            >
              {t(isSubmitting ? "auth.change.saving" : "auth.change.save")}
            </button>
          </div>
        </Form>
      )}
    </Formik>
  );
}
