import axios from "axios";

async function lookup(method, query, cityRef) {
  const { data } = await axios.get("/delivery/nova-poshta", {
    params: { method, query, cityRef },
  });
  return data;
}

export const novaPoshtaApi = {
  getCities: (query) => lookup("getCities", query),
  getWarehouses: (cityRef, query) => lookup("getWarehouses", query, cityRef),
  searchWarehouses: (query) => lookup("searchWarehouses", query).catch(() => []),
};
