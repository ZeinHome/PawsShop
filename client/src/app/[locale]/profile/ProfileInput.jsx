import { useField, useFormikContext } from "formik";
import { useTranslations } from "@shared";
import styles from "./profile.module.scss";

export default function ProfileInput({ name, label, ...props }) {
  const [field, meta] = useField(name);
  const { submitCount } = useFormikContext();
  const { t } = useTranslations();
  const error = submitCount > 0 && meta.error;
  return (
    <div className={styles.field}>
      <label htmlFor={name}>
        {label}
        {props.required && <span aria-hidden="true"> *</span>}
      </label>
      <input
        {...field}
        {...props}
        id={name}
        aria-invalid={!!error}
        aria-describedby={error ? name + "-error" : undefined}
      />
      {error && (
        <small id={name + "-error"} role="alert">
          {t(error)}
        </small>
      )}
    </div>
  );
}
