import { useField, useFormikContext } from "formik";
import { useTranslations } from "@shared";

export function useCheckoutError(name) {
  const { errors, submitCount } = useFormikContext();
  const { t } = useTranslations();
  return submitCount > 0 && errors[name] ? t(errors[name]) : null;
}

export default function CheckoutField({
  name,
  label,
  optional,
  multiline,
  children,
  ...props
}) {
  const [field] = useField(name);
  const message = useCheckoutError(name);
  const error = props.disabled ? null : message;
  const { t } = useTranslations();
  const Input = multiline ? "textarea" : "input";
  const inputProps = {
    ...field,
    id: name,
    required: !optional,
    "aria-invalid": !!error,
    "aria-describedby": error ? name + "-error" : undefined,
    ...props,
  };

  return (
    <div className="checkout__field">
      <label htmlFor={name}>
        {t(label)}
        {!optional && <span aria-hidden="true"> *</span>}
      </label>
      {children ? children(inputProps) : <Input {...inputProps} />}
      {error && (
        <small id={name + "-error"} role="alert">
          {error}
        </small>
      )}
    </div>
  );
}
