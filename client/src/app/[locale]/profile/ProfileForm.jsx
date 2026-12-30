import { useEffect, useRef } from "react";
import { Formik, Form, Field, useFormikContext } from "formik";
import * as Yup from "yup";
import { useTranslations } from "@shared";
import Input from "./ProfileInput";
import styles from "./profile.module.scss";

const methods = ["novaPoshta", "ukrPoshta", "pickup"];
const fields = [
  "firstName",
  "lastName",
  "phone",
  "defaultCity",
  "defaultDeliveryMethod",
  "defaultAddress",
];
const formValues = (user) =>
  Object.fromEntries(fields.map((key) => [key, user[key] ?? ""]));

const schema = Yup.object({
  firstName: Yup.string()
    .trim()
    .min(2, "auth.validation.firstNameMin")
    .required("auth.validation.firstNameRequired"),
  lastName: Yup.string().trim().min(2, "account.shortName"),
  phone: Yup.string()
    .trim()
    .test("phone", "account.invalidPhone", (value) => {
      if (!value) return true;
      const digits = value.replace(/\D/g, "");
      return (
        /^\+?[\d\s()-]+$/.test(value) &&
        digits.length >= 10 &&
        digits.length <= 15
      );
    }),
  defaultDeliveryMethod: Yup.string().oneOf(
    ["", ...methods],
    "account.delivery",
  ),
});

function FocusFormError() {
  const { submitCount, isSubmitting, errors } = useFormikContext();
  const previous = useRef(0);
  useEffect(() => {
    if (isSubmitting || previous.current === submitCount) return;
    previous.current = submitCount;
    const first = fields.find((key) => errors[key]);
    if (first) document.getElementById(first)?.focus();
  }, [submitCount, isSubmitting, errors]);
  return null;
}


function Delivery({ method, clear, disabled }) {
  const { t } = useTranslations();
  return (
    <fieldset className={styles.section} disabled={disabled}>
      <legend>{t("account.delivery")}</legend>
      <div className={styles.methods}>
        {methods.map((value) => (
          <label key={value}>
            <Field type="radio" name="defaultDeliveryMethod" value={value} />
            {t("account.methods." + value)}
          </label>
        ))}
      </div>
      {method && (
        <button type="button" className={styles.clear} onClick={clear}>
          {t("account.clearMethod")}
        </button>
      )}
      {method !== "pickup" && (
        <div className={styles.grid}>
          <Input
            name="defaultCity"
            label={t("account.city")}
            autoComplete="address-level2"
          />
          <Input
            name="defaultAddress"
            label={t("account.address")}
            autoComplete="street-address"
          />
        </div>
      )}
    </fieldset>
  );
}

export default function ProfileForm({ user, onSave }) {
  const { t } = useTranslations();
  const initialValues = formValues(user);

  async function submit(values, { resetForm, setStatus }) {
    const changes = {};
    for (const key of fields) {
      const value = values[key].trim();
      if (value !== initialValues[key]) changes[key] = value;
    }
    try {
      const updated = Object.keys(changes).length
        ? await onSave(changes)
        : user;
      resetForm({ values: formValues(updated) });
      setStatus("saved");
    } catch {
      setStatus("saveFailed");
    }
  }

  return (
    <Formik
      initialValues={initialValues}
      validationSchema={schema}
      onSubmit={submit}
    >
      {({ isSubmitting, dirty, status, values, setFieldValue, setStatus }) => (
        <Form
          className="profile-panel"
          noValidate
          onChange={() => status && setStatus(undefined)}
        >
          <FocusFormError />
          <fieldset className={styles.section} disabled={isSubmitting}>
            <legend>{t("account.personal")}</legend>
            <div className={styles.grid}>
              <Input
                name="firstName"
                label={t("auth.fields.firstName")}
                autoComplete="given-name"
                required
              />
              <Input
                name="lastName"
                label={t("account.lastName")}
                autoComplete="family-name"
              />
              <Input
                name="phone"
                type="tel"
                label={t("account.phone")}
                autoComplete="tel"
                placeholder="+380 XX XXX XX XX"
              />
            </div>
          </fieldset>
          <Delivery
            disabled={isSubmitting}
            method={values.defaultDeliveryMethod}
            clear={() => {
              setStatus(undefined);
              setFieldValue("defaultDeliveryMethod", "");
            }}
          />
          <div className={styles.actions}>
            <div>
              {status === "saveFailed" && (
                <p role="alert">{t("account.saveFailed")}</p>
              )}
              {status === "saved" && !dirty && (
                <p role="status">{t("account.saved")}</p>
              )}
            </div>
            {dirty && (
              <button type="reset" disabled={isSubmitting}>
                {t("account.cancel")}
              </button>
            )}
            <button
              className="profile-action"
              type="submit"
              disabled={!dirty || isSubmitting}
            >
              {t(isSubmitting ? "account.saving" : "account.save")}
            </button>
          </div>
        </Form>
      )}
    </Formik>
  );
}
