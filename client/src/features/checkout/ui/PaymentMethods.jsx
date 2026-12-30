import { Field } from "formik";
import { useTranslations } from "@shared";
import { useCheckoutError } from "./CheckoutField";

export default function PaymentMethods() {
  const { t } = useTranslations();
  const error = useCheckoutError("paymentMethod");
  return (
    <fieldset className="checkout__section">
      <legend>
        <span aria-hidden="true">3</span>
        {t("account.payment")}
      </legend>
      <div className="checkout__choices">
        {["card", "cash"].map((method) => (
          <label key={method} className="checkout__choice">
            <Field
              type="radio"
              name="paymentMethod"
              value={method}
              aria-describedby={error ? "payment-error" : undefined}
            />
            {t("checkout." + method)}
          </label>
        ))}
      </div>
      {error && (
        <small id="payment-error" role="alert">
          {error}
        </small>
      )}
    </fieldset>
  );
}
