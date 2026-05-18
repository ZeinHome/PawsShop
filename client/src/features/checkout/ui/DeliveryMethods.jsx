"use client";

import { Field, ErrorMessage } from "formik";
import { useState } from "react";
import NovaPoshtaSelect from "./NovaPoshtaSelect";
import CitySelect from "./CitySelect";

// МАССИВ АДРЕСОВ МАГАЗИНОВ ДЛЯ САМОВЫВОЗА
// TODO: Добавьте сюда два адреса ваших магазинов
const PICKUP_ADDRESSES = [
  {
    id: 1,
    city: "Дніпро",
    address:
      "провулок Парусний, 10, Дніпро, Дніпропетровська область, 49000",
    workingHours:
      "Пн-Пт: 9:00-18:00, Сб-Нд: 10:00-16:00",
  },
  {
    id: 2,
    city: "Дніпро",
    address:
      "Лівобережний-3, Дніпро, Дніпропетровська область, 49000",
    workingHours:
      "Пн-Пт: 9:00-18:00, Сб-Нд: 10:00-16:00",
  },
];

const DeliveryMethods = ({
  values,
  setFieldValue,
}) => {
  const [
    selectedPickupAddress,
    setSelectedPickupAddress,
  ] = useState(null);
  const [cityRef, setCityRef] = useState(null);

  const handleDeliveryChange = (method) => {
    setFieldValue("deliveryMethod", method);

    // Сбрасываем поля в зависимости от метода доставки
    if (method === "pickup") {
      setFieldValue("city", "");
      setFieldValue("address", "");
      setFieldValue("postalCode", "");
      setFieldValue("novaPoshtaWarehouse", "");
      setFieldValue("ukrPoshtaWarehouse", "");
      setCityRef(null);
    } else if (method === "novaPoshta") {
      setFieldValue("address", "");
      setFieldValue("postalCode", "");
      setFieldValue("ukrPoshtaWarehouse", "");
      setSelectedPickupAddress(null);
    } else if (method === "ukrPoshta") {
      setFieldValue("address", "");
      setFieldValue("postalCode", "");
      setFieldValue("novaPoshtaWarehouse", "");
      setSelectedPickupAddress(null);
      setCityRef(null);
    }
  };

  const handleCityChange = (
    cityName,
    cityRefValue,
  ) => {
    setFieldValue("city", cityName);
    setCityRef(cityRefValue);
    // Сбрасываем выбранное отделение при смене города
    setFieldValue("novaPoshtaWarehouse", "");
  };

  const handlePickupAddressSelect = (address) => {
    setSelectedPickupAddress(address);
    setFieldValue("pickupAddress", address);
  };

  return (
    <div className="delivery-methods">
      <h3 className="delivery-methods__title">
        Спосіб доставки
      </h3>

      <div className="delivery-methods__options">
        {/* Нова Пошта */}
        <label className="delivery-methods__option">
          <Field
            type="radio"
            name="deliveryMethod"
            value="novaPoshta"
            className="delivery-methods__radio"
            onChange={() =>
              handleDeliveryChange("novaPoshta")
            }
          />
          <div className="delivery-methods__option-content">
            <div className="delivery-methods__option-icon">
              📦
            </div>
            <div className="delivery-methods__option-info">
              <div className="delivery-methods__option-title">
                Нова Пошта
              </div>
              <div className="delivery-methods__option-description">
                Доставка у відділення Нової Пошти
              </div>
            </div>
          </div>
        </label>

        {values.deliveryMethod ===
          "novaPoshta" && (
          <div className="delivery-methods__details">
            <div className="delivery-form__field">
              <label
                htmlFor="city"
                className="delivery-form__label"
              >
                Місто{" "}
                <span className="delivery-form__required">
                  *
                </span>
              </label>
              <CitySelect
                value={values.city}
                onChange={handleCityChange}
                error={values.city}
                touched={true}
              />
              <ErrorMessage
                name="city"
                component="div"
                className="delivery-form__error"
              />
            </div>

            <div className="delivery-form__field">
              <label
                htmlFor="novaPoshtaWarehouse"
                className="delivery-form__label"
              >
                Відділення Нової Пошти{" "}
                <span className="delivery-form__required">
                  *
                </span>
              </label>
              <NovaPoshtaSelect
                cityName={values.city}
                cityRef={cityRef}
                value={values.novaPoshtaWarehouse}
                onChange={(value) =>
                  setFieldValue(
                    "novaPoshtaWarehouse",
                    value,
                  )
                }
                error={values.novaPoshtaWarehouse}
                touched={true}
              />
              <ErrorMessage
                name="novaPoshtaWarehouse"
                component="div"
                className="delivery-form__error"
              />
            </div>
          </div>
        )}

        {/* Укрпошта */}
        <label className="delivery-methods__option">
          <Field
            type="radio"
            name="deliveryMethod"
            value="ukrPoshta"
            className="delivery-methods__radio"
            onChange={() =>
              handleDeliveryChange("ukrPoshta")
            }
          />
          <div className="delivery-methods__option-content">
            <div className="delivery-methods__option-icon">
              📮
            </div>
            <div className="delivery-methods__option-info">
              <div className="delivery-methods__option-title">
                Укрпошта
              </div>
              <div className="delivery-methods__option-description">
                Доставка у відділення Укрпошти
              </div>
            </div>
          </div>
        </label>

        {values.deliveryMethod ===
          "ukrPoshta" && (
          <div className="delivery-methods__details">
            <div className="delivery-form__field">
              <label
                htmlFor="city"
                className="delivery-form__label"
              >
                Місто{" "}
                <span className="delivery-form__required">
                  *
                </span>
              </label>
              <CitySelect
                value={values.city}
                onChange={(cityName) => setFieldValue("city", cityName)}
                error={values.city}
                touched={true}
              />
              <ErrorMessage
                name="city"
                component="div"
                className="delivery-form__error"
              />
            </div>

            <div className="delivery-form__field">
              <label
                htmlFor="ukrPoshtaWarehouse"
                className="delivery-form__label"
              >
                Відділення Укрпошти{" "}
                <span className="delivery-form__required">
                  *
                </span>
              </label>
              <Field
                type="text"
                name="ukrPoshtaWarehouse"
                id="ukrPoshtaWarehouse"
                className="delivery-form__input"
                placeholder="Відділення №1"
              />
              <ErrorMessage
                name="ukrPoshtaWarehouse"
                component="div"
                className="delivery-form__error"
              />
              <div className="delivery-methods__hint">
                Введіть номер або адресу
                відділення Укрпошти
              </div>
            </div>
          </div>
        )}

        {/* Самовывоз */}
        <label className="delivery-methods__option">
          <Field
            type="radio"
            name="deliveryMethod"
            value="pickup"
            className="delivery-methods__radio"
            onChange={() =>
              handleDeliveryChange("pickup")
            }
          />
          <div className="delivery-methods__option-content">
            <div className="delivery-methods__option-icon">
              🏪
            </div>
            <div className="delivery-methods__option-info">
              <div className="delivery-methods__option-title">
                Самовивіз
              </div>
              <div className="delivery-methods__option-description">
                Забрати з нашого магазину
              </div>
            </div>
          </div>
        </label>

        {values.deliveryMethod === "pickup" && (
          <div className="delivery-methods__details">
            <div className="delivery-methods__pickup-addresses">
              {PICKUP_ADDRESSES.map((address) => (
                <label
                  key={address.id}
                  className={`delivery-methods__pickup-card ${
                    selectedPickupAddress?.id ===
                    address.id
                      ? "delivery-methods__pickup-card--selected"
                      : ""
                  }`}
                >
                  <input
                    type="radio"
                    name="pickupAddress"
                    value={address.id}
                    onChange={() =>
                      handlePickupAddressSelect(
                        address,
                      )
                    }
                    className="delivery-methods__pickup-radio"
                  />
                  <div className="delivery-methods__pickup-info">
                    <div className="delivery-methods__pickup-city">
                      📍 {address.city}
                    </div>
                    <div className="delivery-methods__pickup-address">
                      {address.address}
                    </div>
                    <div className="delivery-methods__pickup-hours">
                      🕐 {address.workingHours}
                    </div>
                  </div>
                </label>
              ))}
            </div>
            <ErrorMessage
              name="pickupAddress"
              component="div"
              className="delivery-form__error"
            />
          </div>
        )}
      </div>

      <ErrorMessage
        name="deliveryMethod"
        component="div"
        className="delivery-form__error"
      />
    </div>
  );
};

export default DeliveryMethods;
