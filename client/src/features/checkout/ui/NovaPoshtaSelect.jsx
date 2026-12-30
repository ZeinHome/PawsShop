import { useFormikContext } from "formik";
import { useTranslations } from "@shared";
import { novaPoshtaApi } from "@shared/api/novaPoshtaApi";
import CheckoutField from "./CheckoutField";
import LocationSearch from "./LocationSearch";

async function searchBranches(query, cityRef) {
  const branches = await novaPoshtaApi.getWarehouses(cityRef, query);
  return branches.map((branch) => ({
    ref: branch.ref,
    title: "№" + branch.number,
    subtitle: branch.shortAddress || branch.description,
  }));
}

export default function NovaPoshtaSelect() {
  const { t } = useTranslations();
  const { values, setValues } = useFormikContext();
  const cityRef = values.novaPoshtaCityRef;
  function update(text, ref = "") {
    setValues((previous) => ({
      ...previous,
      novaPoshtaWarehouse: text,
      novaPoshtaWarehouseRef: ref,
    }));
  }
  return (
    <CheckoutField
      name="novaPoshtaWarehouse"
      label="checkout.branch"
      disabled={!cityRef}
    >
      {(input) => (
        <LocationSearch
          {...input}
          cityRef={cityRef}
          selected={!!values.novaPoshtaWarehouseRef}
          search={searchBranches}
          placeholder={t(
            cityRef ? "checkout.branchHint" : "checkout.cityFirst",
          )}
          emptyLabel="checkout.noBranch"
          onChange={(event) => update(event.target.value)}
          onSelect={(branch) =>
            update(`Відділення ${branch.title}: ${branch.subtitle}`, branch.ref)
          }
        />
      )}
    </CheckoutField>
  );
}
