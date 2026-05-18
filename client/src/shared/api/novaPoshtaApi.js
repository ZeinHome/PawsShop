import axios from "axios";

// API Новой Почты
const NOVA_POSHTA_API_URL = "https://api.novaposhta.ua/v2.0/json/";

// TODO: Получите API ключ на https://my.novaposhta.ua/
// Зарегистрируйтесь и получите ключ в разделе "Настройки" -> "API"
const NOVA_POSHTA_API_KEY = process.env.NEXT_PUBLIC_NOVA_POSHTA_API_KEY || "";

export const novaPoshtaApi = {
  // Получить список городов
  getCities: async (searchQuery = "") => {
    try {
      const response = await axios.post(NOVA_POSHTA_API_URL, {
        apiKey: NOVA_POSHTA_API_KEY,
        modelName: "AddressGeneral",
        calledMethod: "getCities",
        methodProperties: {},
      });

      if (response.data.success) {
        let cities = response.data.data;

        // Фильтруем по поисковому запросу на клиенте
        if (searchQuery) {
          const query = searchQuery.toLowerCase().trim();
          cities = cities.filter(city => {
            const descUk = city.Description.toLowerCase();
            const descRu = city.DescriptionRu.toLowerCase();

            // Ищем по началу слова или точному совпадению
            return descUk.startsWith(query) ||
                   descRu.startsWith(query) ||
                   descUk.includes(' ' + query) ||
                   descRu.includes(' ' + query) ||
                   descUk === query ||
                   descRu === query;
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
      return [];
    } catch (error) {
      console.error("Error fetching cities:", error);
      return [];
    }
  },

  // Получить список отделений по городу
  getWarehouses: async (cityRef, searchQuery = "") => {
    try {
      const response = await axios.post(NOVA_POSHTA_API_URL, {
        apiKey: NOVA_POSHTA_API_KEY,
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
          warehouses = warehouses.filter(warehouse =>
            warehouse.Description.toLowerCase().includes(query) ||
            warehouse.DescriptionRu.toLowerCase().includes(query) ||
            warehouse.Number.toString().includes(query)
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
      return [];
    } catch (error) {
      console.error("Error fetching warehouses:", error);
      return [];
    }
  },

  // Поиск отделений по строке (без привязки к городу)
  searchWarehouses: async (searchQuery) => {
    try {
      const response = await axios.post(NOVA_POSHTA_API_URL, {
        apiKey: NOVA_POSHTA_API_KEY,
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
      console.error("Error searching warehouses:", error);
      return [];
    }
  },
};
