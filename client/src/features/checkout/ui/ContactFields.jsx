import { useTranslations } from "@shared";
import CheckoutField from "./CheckoutField";

export default function ContactFields() {
  const { t } = useTranslations();
  return (
    <fieldset className="checkout__section">
      <legend>
        <span aria-hidden="true">1</span>
        {t("checkout.contact")}
      </legend>
      <div className="checkout__row">
        <CheckoutField
          name="firstName"
          label="auth.fields.firstName"
          autoComplete="given-name"
        />
        <CheckoutField
          name="lastName"
          label="account.lastName"
          autoComplete="family-name"
        />
        <CheckoutField
          name="phone"
          type="tel"
          label="account.phone"
          placeholder="+380 XX XXX XX XX"
          autoComplete="tel"
        />
        <CheckoutField
          name="email"
          type="email"
          label="auth.fields.email"
          placeholder="name@example.com"
          autoComplete="email"
        />
      </div>
      <CheckoutField
        name="comment"
        label="checkout.comment"
        multiline
        optional
        rows={2}
        placeholder={t("checkout.commentHint")}
      />
    </fieldset>
  );
}
