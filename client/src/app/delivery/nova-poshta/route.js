// Keep the merchant key on the server. Only the three read-only lookups below are allowed.
const apiKey = process.env.NOVA_POSHTA_API_KEY ||
  (process.env.NODE_ENV === "development" && process.env.NEXT_PUBLIC_NOVA_POSHTA_API_KEY);

async function lookup(params) {
  const response = await fetch("https://api.novaposhta.ua/v2.0/json/", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ...params, apiKey }),
    redirect: "error",
    cache: "no-store",
    signal: AbortSignal.timeout(10000),
  });
  if (!response.ok) throw new Error("Lookup failed");
  return { data: await response.json() };
}

export async function GET(request) {
  const params = new URL(request.url).searchParams;
  const query = (params.get("query") || "").trim();
  const cityRef = params.get("cityRef") || "";
  const method = params.get("method");
  if (query.length > 200 || !["getCities", "getWarehouses", "searchWarehouses"].includes(method) ||
      (method === "getWarehouses" && !/^[a-z0-9-]{1,64}$/i.test(cityRef))) {
    return Response.json([], { status: 400 });
  }
  if (!apiKey) return Response.json([], { status: 503 });
  try {
    const results = method === "getWarehouses"
      ? await novaPoshtaApi.getWarehouses(cityRef, query)
      : await novaPoshtaApi[method](query);
    return Response.json(results);
  } catch {
    return Response.json([], { status: 502 });
  }
}

const novaPoshtaApi = {
  // Получить список городов
  getCities: async (searchQuery = "") => {
    const response = await lookup({
      modelName: "AddressGeneral",
      calledMethod: "getCities",
      methodProperties: {},
    });

    if (response.data.success) {
      let cities = response.data.data;

      // Фильтруем по поисковому запросу на клиенте
      if (searchQuery) {
        const query = searchQuery.toLowerCase().trim();
        cities = cities.filter((city) => {
          const descUk = (city.Description || "").toLowerCase();
          const descRu = (city.DescriptionRu || "").toLowerCase();

          // Ищем по началу слова или точному совпадению
          return (
            descUk.startsWith(query) ||
            descRu.startsWith(query) ||
            descUk.includes(" " + query) ||
            descRu.includes(" " + query) ||
            descUk === query ||
            descRu === query
          );
        });
      }

      // Ограничиваем до 20 результатов
      return cities.slice(0, 20).map((city) => ({
        ref: city.Ref,
        description: city.Description,
        descriptionRu: city.DescriptionRu,
        area: city.AreaDescription,
      }));
    }
    throw new Error("City lookup failed");
  },

  // Получить список отделений по городу
  getWarehouses: async (cityRef, searchQuery = "") => {
    const response = await lookup({
      modelName: "Address",
      calledMethod: "getWarehouses",
      methodProperties: {
        CityRef: cityRef,
        Limit: 500,
      },
    });

    if (response.data.success) {
      let warehouses = response.data.data;

      // Фильтруем по поисковому запросу на клиенте
      if (searchQuery) {
        const query = searchQuery.toLowerCase();
        warehouses = warehouses.filter(
          (warehouse) =>
            (warehouse.Description || "").toLowerCase().includes(query) ||
            (warehouse.DescriptionRu || "").toLowerCase().includes(query) ||
            warehouse.Number.toString().includes(query),
        );
      }

      return warehouses.slice(0, 50).map((warehouse) => ({
        ref: warehouse.Ref,
        description: warehouse.Description,
        descriptionRu: warehouse.DescriptionRu,
        number: warehouse.Number,
        cityRef: warehouse.CityRef,
        shortAddress: warehouse.ShortAddress,
        shortAddressRu: warehouse.ShortAddressRu,
      }));
    }
    throw new Error("Warehouse lookup failed");
  },

  // Поиск отделений по строке (без привязки к городу)
  searchWarehouses: async (searchQuery) => {
    try {
      const response = await lookup({
        modelName: "Address",
        calledMethod: "getWarehouses",
        methodProperties: {
          FindByString: searchQuery,
          Limit: 20,
        },
      });

      if (response.data.success) {
        return response.data.data.map((warehouse) => ({
          ref: warehouse.Ref,
          description: warehouse.Description,
          descriptionRu: warehouse.DescriptionRu,
          number: warehouse.Number,
          cityRef: warehouse.CityRef,
          cityDescription: warehouse.CityDescription,
          cityDescriptionRu: warehouse.CityDescriptionRu,
          shortAddress: warehouse.ShortAddress,
          shortAddressRu: warehouse.ShortAddressRu,
        }));
      }
      return [];
    } catch (error) {
      console.error("Warehouse lookup failed");
      return [];
    }
  },
};
