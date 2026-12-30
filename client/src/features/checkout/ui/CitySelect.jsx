import { useFormikContext } from "formik";
import { useTranslations } from "@shared";
import { novaPoshtaApi } from "@shared/api/novaPoshtaApi";
import { changeCity } from "../model/checkoutForm";
import CheckoutField from "./CheckoutField";
import LocationSearch from "./LocationSearch";

async function searchCities(query) {
  const cities = await novaPoshtaApi.getCities(query);
  return cities.map((city) => ({
    ref: city.ref,
    title: city.description,
    subtitle: city.area,
  }));
}

export default function CitySelect({ method }) {
  const { setValues } = useFormikContext();
  const { t } = useTranslations();
  function update(text, ref) {
    setValues((previous) => changeCity(previous, method, text, ref));
  }
  return (
    <CheckoutField name={method + "City"} label="account.city">
      {(input) => (
        <LocationSearch
          {...input}
          minLength={2}
          search={searchCities}
          placeholder={t("checkout.cityHint")}
          emptyLabel="checkout.noCity"
          onChange={(event) => update(event.target.value)}
          onSelect={(city) => update(city.title, city.ref)}
        />
      )}
    </CheckoutField>
  );
}
