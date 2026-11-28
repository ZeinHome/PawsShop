"use client";

import { createContext, useContext, useState, useEffect } from "react";
import { wishlistApi } from "@shared/api/wishlistApi";
import { useAuth } from "./AuthContext";

const WishlistContext = createContext(undefined);

export const WishlistProvider = ({ children }) => {
  const [items, setItems] = useState([]);
  const [isLoaded, setIsLoaded] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const { registerOnLoginCallback } = useAuth();

  // Проверка авторизации
  const checkAuth = () => {
    return document.cookie.includes('accessToken');
  };

  // Регистрируем коллбек для синхронизации при логине
  useEffect(() => {
    registerOnLoginCallback(async () => {
      try {
        const serverWishlist = await wishlistApi.getWishlist();
        await mergeGuestWishlist(serverWishlist);
      } catch (error) {
        console.error("Error syncing wishlist on login:", error);
      }
    });
  }, [registerOnLoginCallback]);

  // Загрузка избранного при монтировании
  useEffect(() => {
    const loadWishlist = async () => {
      const isAuth = checkAuth();
      setIsAuthenticated(isAuth);

      if (isAuth) {
        // Авторизован - загружаем с сервера
        try {
          const serverWishlist = await wishlistApi.getWishlist();
          setItems(serverWishlist);
        } catch (error) {
          console.error("Error loading wishlist from server:", error);
          // Если ошибка - загружаем из localStorage
          const savedWishlist = localStorage.getItem("wishlist");
          if (savedWishlist) {
            try {
              setItems(JSON.parse(savedWishlist));
            } catch (e) {
              console.error("Error parsing localStorage wishlist:", e);
            }
          }
        }
      } else {
        // Гость - загружаем из localStorage
        const savedWishlist = localStorage.getItem("wishlist");
        if (savedWishlist) {
          try {
            setItems(JSON.parse(savedWishlist));
          } catch (error) {
            console.error("Error loading wishlist from localStorage:", error);
          }
        }
      }
      setIsLoaded(true);
    };

    loadWishlist();
  }, []);

  // Сохранение избранного
  useEffect(() => {
    if (isLoaded) {
      // Всегда сохраняем в localStorage (для гостей и как backup)
      localStorage.setItem("wishlist", JSON.stringify(items));
    }
  }, [items, isLoaded]);

  const addToWishlist = async (product) => {
    if (!product || !product._id) {
      console.error("Product is missing");
      return;
    }

    // Если авторизован - отправляем на сервер
    if (checkAuth()) {
      try {
        const updatedWishlist = await wishlistApi.addToWishlist(product._id);
        setItems(updatedWishlist);
        return;
      } catch (error) {
        console.error("Error adding to wishlist on server:", error);
        // Продолжаем локально если ошибка
      }
    }

    // Локальное добавление (для гостей или если ошибка)
    setItems((prevItems) => {
      const exists = prevItems.some((item) => item._id === product._id);
      if (!exists) {
        return [...prevItems, product];
      }
      return prevItems;
    });
  };

  const removeFromWishlist = async (productId) => {
    // Если авторизован - удаляем на сервере
    if (checkAuth()) {
      try {
        const updatedWishlist = await wishlistApi.removeFromWishlist(productId);
        setItems(updatedWishlist);
        return;
      } catch (error) {
        console.error("Error removing from wishlist on server:", error);
        // Продолжаем локально если ошибка
      }
    }

    // Локальное удаление
    setItems((prevItems) => prevItems.filter((item) => item._id !== productId));
  };

  const toggleWishlist = async (product) => {
    if (isInWishlist(product._id)) {
      await removeFromWishlist(product._id);
    } else {
      await addToWishlist(product);
    }
  };

  const clearWishlist = () => {
    setItems([]);
    localStorage.removeItem("wishlist");
  };

  const isInWishlist = (productId) => {
    return items.some((item) => item._id === productId);
  };

  const getTotalItems = () => {
    return items.length;
  };

  // Merge guest wishlist with user wishlist при логине
  const mergeGuestWishlist = async (userWishlistItems = []) => {
    const guestWishlist = items; // Текущее избранное гостя

    // Обновляем статус авторизации
    setIsAuthenticated(true);

    if (guestWishlist.length === 0) {
      // Если у гостя пустое избранное, просто загружаем избранное пользователя
      setItems(userWishlistItems);
      return;
    }

    // Синхронизируем с сервером
    try {
      const guestProductIds = guestWishlist.map((item) => item._id);
      const mergedWishlist = await wishlistApi.syncWishlist(guestProductIds);
      setItems(mergedWishlist);
      // Очищаем localStorage после успешной синхронизации
      localStorage.removeItem("wishlist");
    } catch (error) {
      console.error("Error syncing wishlist with server:", error);

      // Если ошибка - делаем merge локально
      if (userWishlistItems.length === 0) {
        // Оставляем избранное гостя
        return;
      }

      // Объединяем избранное локально
      const mergedWishlist = [...userWishlistItems];
      const userProductIds = new Set(userWishlistItems.map((item) => item._id));

      guestWishlist.forEach((guestItem) => {
        if (!userProductIds.has(guestItem._id)) {
          mergedWishlist.push(guestItem);
        }
      });

      setItems(mergedWishlist);
    }
  };

  const value = {
    items,
    addToWishlist,
    removeFromWishlist,
    toggleWishlist,
    clearWishlist,
    isInWishlist,
    getTotalItems,
    mergeGuestWishlist,
  };

  return <WishlistContext.Provider value={value}>{children}</WishlistContext.Provider>;
};

export const useWishlist = () => {
  const context = useContext(WishlistContext);
  if (context === undefined) {
    throw new Error("useWishlist must be used within a WishlistProvider");
  }
  return context;
};
