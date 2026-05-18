"use client";

import { useState, useEffect, useRef } from "react";
import { novaPoshtaApi } from "@shared/api/novaPoshtaApi";
import { Loader } from "@shared";
import "./CitySelect.scss";

const CitySelect = ({ value, onChange, error, touched }) => {
  const [cities, setCities] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState(value || "");
  const [isOpen, setIsOpen] = useState(false);
  const [isSelected, setIsSelected] = useState(false);
  const dropdownRef = useRef(null);
  const searchTimeoutRef = useRef(null);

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

  const loadCities = async (search) => {
    if (search.length < 2) {
      setCities([]);
      return;
    }

    setLoading(true);
    try {
      const citiesList = await novaPoshtaApi.getCities(search);
      setCities(citiesList);
    } catch (error) {
      console.error("Error loading cities:", error);
      setCities([]);
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const query = e.target.value;
    setSearchQuery(query);
    setIsOpen(true);
    setIsSelected(false);

    // Debounce поиска
    if (searchTimeoutRef.current) {
      clearTimeout(searchTimeoutRef.current);
    }

    searchTimeoutRef.current = setTimeout(() => {
      loadCities(query);
    }, 300);
  };

  const handleSelectCity = (city) => {
    setSearchQuery(city.description);
    setIsOpen(false);
    setIsSelected(true);
    onChange(city.description, city.ref);
  };

  const handleFocus = () => {
    setIsOpen(true);
    if (searchQuery.length >= 2 && cities.length === 0) {
      loadCities(searchQuery);
    }
  };

  return (
    <div className="city-select" ref={dropdownRef}>
      <input
        type="text"
        value={searchQuery}
        onChange={handleInputChange}
        onFocus={handleFocus}
        placeholder="Почніть вводити назву міста (укр/рус)"
        className={`city-select__input ${
          error && touched ? "city-select__input--error" : ""
        } ${isSelected ? "city-select__input--selected" : ""}`}
      />

      {isOpen && searchQuery.length >= 2 && (
        <div className="city-select__dropdown">
          {loading ? (
            <div className="city-select__loading">
              <Loader size="small" />
            </div>
          ) : cities.length > 0 ? (
            <ul className="city-select__list">
              {cities.map((city) => (
                <li
                  key={city.ref}
                  className="city-select__item"
                  onClick={() => handleSelectCity(city)}
                >
                  <div className="city-select__item-name">
                    {city.description}
                    {city.descriptionRu && city.descriptionRu !== city.description && (
                      <span style={{ color: '#999', marginLeft: '8px', fontWeight: 400 }}>
                        / {city.descriptionRu}
                      </span>
                    )}
                  </div>
                  <div className="city-select__item-area">
                    {city.area}
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <div className="city-select__empty">
              Місто не знайдено
            </div>
          )}
        </div>
      )}

      {searchQuery.length > 0 && searchQuery.length < 2 && (
        <div className="city-select__hint">
          Введіть мінімум 2 символи
        </div>
      )}
    </div>
  );
};

export default CitySelect;
