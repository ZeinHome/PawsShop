"use client";

import {
  useState,
  useEffect,
  useMemo,
  useRef,
} from "react";

import Fuse from "fuse.js";

import {
  useModals,
  getLocalizedProducts,
  MODALS,
} from "@shared";

import { useTranslations } from "@shared";

import ProductItem from "@entities/ProductItem";

const SearchModal = () => {
  const {
    modal,
    closeModal,
    registerModalRef,
    clearModalRef,
  } = useModals();

  const modalRef = useRef(null);

  const { locale } = useTranslations();

  const [searchQuery, setSearchQuery] =
    useState("");

  const [searchResults, setSearchResults] =
    useState([]);

  const [products, setProducts] = useState([]);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const API_URL =
          process.env.NEXT_PUBLIC_API_URL ||
          "http://localhost:5000/api";

        const res = await fetch(
          `${API_URL}/products`,
        );

        const data = await res.json();

        setProducts(data);
      } catch (error) {
        console.error(
          "Failed to fetch products:",
          error,
        );
      }
    };

    fetchProducts();
  }, []);

  const localizedProducts = useMemo(
    () => getLocalizedProducts(products, locale),
    [products, locale],
  );

  const fuse = useMemo(
    () =>
      new Fuse(localizedProducts, {
        keys: ["title", "description", "code"],
        threshold: 0.3,
        ignoreLocation: true,
        minMatchCharLength: 2,
      }),
    [localizedProducts],
  );

  useEffect(() => {
    if (modal.type === MODALS.SEARCH) {
      registerModalRef(modalRef.current);

      setSearchQuery("");
      setSearchResults([]);
    }

    return clearModalRef;
  }, [modal]);

  useEffect(() => {
    if (searchQuery.trim().length < 2) {
      setSearchResults([]);
      return;
    }

    const results = fuse.search(searchQuery);

    setSearchResults(
      results.map((result) => result.item),
    );
  }, [searchQuery, fuse]);

  if (modal.type !== MODALS.SEARCH) {
    return null;
  }

  const handleClose = () => {
    closeModal();

    setSearchQuery("");

    setSearchResults([]);
  };

  return (
    <div ref={modalRef} className="search-modal">
      <div className="search-modal__header">
        <div className="container">
          <div className="search-modal__header-content">
            <input
              type="text"
              className="search-modal__input"
              placeholder="Пошук товарів..."
              value={searchQuery}
              onChange={(e) =>
                setSearchQuery(e.target.value)
              }
              autoFocus
            />

            <button
              className="search-modal__close"
              onClick={handleClose}
              aria-label="Закрити"
            >
              ×
            </button>
          </div>
        </div>
      </div>

      <div className="search-modal__content">
        <div className="container">
          {searchQuery.trim().length < 2 ? (
            <p className="search-modal__hint">
              Введіть мінімум 2 символи для пошуку
            </p>
          ) : searchResults.length > 0 ? (
            <div className="search-modal__results">
              <p className="search-modal__count">
                Знайдено: {searchResults.length}
              </p>

              <div className="search-modal__grid">
                {searchResults.map((product) => (
                  <ProductItem
                    key={
                      product._id || product.id
                    }
                    product={product}
                    onProductClick={handleClose}
                  />
                ))}
              </div>
            </div>
          ) : (
            <p className="search-modal__empty">
              Нічого не знайдено
            </p>
          )}
        </div>
      </div>
    </div>
  );
};

export default SearchModal;
