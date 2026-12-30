import { Field, useFormikContext } from "formik";
import { useTranslations } from "@shared";
import CitySelect from "./CitySelect";
import NovaPoshtaSelect from "./NovaPoshtaSelect";
import CheckoutField, { useCheckoutError } from "./CheckoutField";
import { useProfileDelivery } from "../model/useProfileDelivery";

const PICKUP_ADDRESSES = [
  {
    id: 1,
    city: "Дніпро",
    address: "провулок Парусний, 10, Дніпро, Дніпропетровська область, 49000",
    workingHours: "Пн-Пт: 9:00-18:00, Сб-Нд: 10:00-16:00",
  },
  {
    id: 2,
    city: "Дніпро",
    address: "Лівобережний-3, Дніпро, Дніпропетровська область, 49000",
    workingHours: "Пн-Пт: 9:00-18:00, Сб-Нд: 10:00-16:00",
  },
];

function PickupLocations() {
  const { values, setFieldValue } = useFormikContext();
  const error = useCheckoutError("pickupAddress");
  return (
    <div className="checkout__stores">
      {PICKUP_ADDRESSES.map((store) => (
        <label className="checkout__choice" key={store.id}>
          <input
            type="radio"
            name="pickupAddress"
            value={store.id}
            checked={values.pickupAddress?.id === store.id}
            aria-describedby={error ? "pickup-error" : undefined}
            onChange={() => setFieldValue("pickupAddress", store)}
          />
          <span>
            {store.address}
            <small>{store.workingHours}</small>
          </span>
        </label>
      ))}
      {error && (
        <small id="pickup-error" role="alert">
          {error}
        </small>
      )}
    </div>
  );
}

export default function DeliveryMethods() {
  useProfileDelivery();
  const { t } = useTranslations();
  const {
    values: { deliveryMethod },
  } = useFormikContext();
  const error = useCheckoutError("deliveryMethod");

  return (
    <fieldset className="checkout__section">
      <legend>
        <span aria-hidden="true">2</span>
        {t("account.delivery")}
      </legend>
      <div className="checkout__choices">
        {["novaPoshta", "ukrPoshta", "pickup"].map((method) => (
          <label className="checkout__choice" key={method}>
            <Field
              type="radio"
              name="deliveryMethod"
              value={method}
              aria-describedby={error ? "delivery-error" : undefined}
            />
            {t("account.methods." + method)}
          </label>
        ))}
      </div>
      {error && (
        <small id="delivery-error" role="alert">
          {error}
        </small>
      )}
      {deliveryMethod === "pickup" ? (
        <PickupLocations />
      ) : (
        deliveryMethod && (
          <div className="checkout__row" key={deliveryMethod}>
            <CitySelect method={deliveryMethod} />
            {deliveryMethod === "novaPoshta" ? (
              <NovaPoshtaSelect />
            ) : (
              <CheckoutField
                name="ukrPoshtaWarehouse"
                label="checkout.branch"
                placeholder={t("checkout.branchHint")}
              />
            )}
          </div>
        )
      )}
    </fieldset>
  );
}
