"use client";

import { useState, useEffect, useRef } from "react";
import { novaPoshtaApi } from "@shared/api/novaPoshtaApi";
import { Loader } from "@shared";
import "./NovaPoshtaSelect.scss";

const NovaPoshtaSelect = ({ cityName, cityRef, value, onChange, error, touched }) => {
  const [warehouses, setWarehouses] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState(value || "");
  const [isOpen, setIsOpen] = useState(false);
  const [selectedWarehouse, setSelectedWarehouse] = useState(null);
  const [isSelected, setIsSelected] = useState(false);
  const dropdownRef = useRef(null);

  // Загрузка отделений при изменении города
  useEffect(() => {
    if (cityRef) {
      loadWarehouses(cityRef);
    }
  }, [cityRef]);

  // Закрытие dropdown при клике вне
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const loadWarehouses = async (cityRefValue, search = "") => {
    setLoading(true);
    try {
      // Получаем отделения для города по cityRef
      const warehousesList = await novaPoshtaApi.getWarehouses(cityRefValue, search);
      setWarehouses(warehousesList);
    } catch (error) {
      console.error("Error loading warehouses:", error);
      setWarehouses([]);
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const query = e.target.value;
    setSearchQuery(query);
    setIsOpen(true);
    setIsSelected(false);

    // Поиск по отделениям
    if (cityRef && query.length > 0) {
      loadWarehouses(cityRef, query);
    }
  };

  const handleSelectWarehouse = (warehouse) => {
    const warehouseText = `Відділення №${warehouse.number}: ${warehouse.shortAddress}`;
    setSearchQuery(warehouseText);
    setSelectedWarehouse(warehouse);
    setIsOpen(false);
    setIsSelected(true);
    onChange(warehouseText);
  };

  const handleFocus = () => {
    setIsOpen(true);
    if (cityRef && warehouses.length === 0) {
      loadWarehouses(cityRef);
    }
  };

  return (
    <div className="nova-poshta-select" ref={dropdownRef}>
      <input
        type="text"
        value={searchQuery}
        onChange={handleInputChange}
        onFocus={handleFocus}
        placeholder="Почніть вводити номер або адресу відділення"
        className={`nova-poshta-select__input ${
          error && touched ? "nova-poshta-select__input--error" : ""
        } ${isSelected ? "nova-poshta-select__input--selected" : ""}`}
        disabled={!cityRef}
      />

      {!cityRef && (
        <div className="nova-poshta-select__hint">
          Спочатку оберіть місто
        </div>
      )}

      {isOpen && cityRef && (
        <div className="nova-poshta-select__dropdown">
          {loading ? (
            <div className="nova-poshta-select__loading">
              <Loader size="small" />
            </div>
          ) : warehouses.length > 0 ? (
            <ul className="nova-poshta-select__list">
              {warehouses.map((warehouse) => (
                <li
                  key={warehouse.ref}
                  className="nova-poshta-select__item"
                  onClick={() => handleSelectWarehouse(warehouse)}
                >
                  <div className="nova-poshta-select__item-number">
                    №{warehouse.number}
                  </div>
                  <div className="nova-poshta-select__item-address">
                    {warehouse.shortAddress}
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <div className="nova-poshta-select__empty">
              Відділення не знайдено
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default NovaPoshtaSelect;
