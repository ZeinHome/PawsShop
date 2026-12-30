import { useEffect } from "react";
import { useFormikContext } from "formik";
import { novaPoshtaApi } from "@shared/api/novaPoshtaApi";
import { branchNumber, findSavedBranch, findSavedCity } from "./profileDelivery";

// The profile stores free text. Resolve only untouched defaults against the directory.
export function useProfileDelivery() {
  const { initialValues, values, setValues } = useFormikContext();
  const method = values.deliveryMethod;
  const city = values[method + "City"];
  const cityRef = values[method + "CityRef"];
  const branch = values.novaPoshtaWarehouse;
  const branchRef = values.novaPoshtaWarehouseRef;

  useEffect(() => {
    if (
      method !== initialValues.deliveryMethod ||
      !city ||
      cityRef ||
      city !== initialValues[method + "City"]
    )
      return;
    let active = true;
    novaPoshtaApi
      .getCities(city)
      .then((cities) => {
        const match = findSavedCity(cities, city);
        if (!active || !match) return;
        setValues((draft) => {
          if (draft[method + "City"] !== city || draft[method + "CityRef"])
            return draft;
          return { ...draft, [method + "CityRef"]: match.ref };
        });
      })
      .catch(() => {
        // Keep the saved text available for manual selection when lookup is offline.
      });
    return () => {
      active = false;
    };
  }, [method, initialValues, city, cityRef, setValues]);

  useEffect(() => {
    if (
      method !== "novaPoshta" ||
      !cityRef ||
      !branch ||
      branchRef ||
      branch !== initialValues.novaPoshtaWarehouse
    )
      return;
    let active = true;
    novaPoshtaApi
      .getWarehouses(cityRef, branchNumber(branch) || branch)
      .then((items) => {
        const match = findSavedBranch(items, branch);
        if (!active || !match) return;
        setValues((draft) => {
          if (
            draft.novaPoshtaCityRef !== cityRef ||
            draft.novaPoshtaWarehouse !== branch ||
            draft.novaPoshtaWarehouseRef
          )
            return draft;
          return {
            ...draft,
            novaPoshtaWarehouse: `Відділення №${match.number}: ${match.shortAddress || match.description}`,
            novaPoshtaWarehouseRef: match.ref,
          };
        });
      })
      .catch(() => {
        // The existing branch selector still requires a real warehouse reference.
      });
    return () => {
      active = false;
    };
  }, [method, initialValues, cityRef, branch, branchRef, setValues]);
}
