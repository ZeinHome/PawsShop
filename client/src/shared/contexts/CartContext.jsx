"use client";

import { createContext, useContext, useState, useEffect } from "react";
import { cartApiService } from "@shared/api/cartApi";

const CartContext = createContext(undefined);

export const CartProvider = ({ children }) => {
  const [items, setItems] = useState([]);
  const [isLoaded, setIsLoaded] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  // Проверка авторизации (проверяем наличие cookie)
  const checkAuth = () => {
    // Простая проверка - если есть accessToken cookie, считаем авторизованным
    // В production лучше использовать отдельный API endpoint
    return document.cookie.includes('accessToken');
  };

  // Загрузка корзины при монтировании
  useEffect(() => {
    const loadCart = async () => {
      const isAuth = checkAuth();
      setIsAuthenticated(isAuth);

      if (isAuth) {
        // Авторизован - загружаем с сервера
        try {
          const serverCart = await cartApiService.getCart();
          setItems(serverCart);
        } catch (error) {
          console.error("Error loading cart from server:", error);
          // Если ошибка - загружаем из localStorage
          const savedCart = localStorage.getItem("cart");
          if (savedCart) {
            try {
              setItems(JSON.parse(savedCart));
            } catch (e) {
              console.error("Error parsing localStorage cart:", e);
            }
          }
        }
      } else {
        // Гость - загружаем из localStorage
        const savedCart = localStorage.getItem("cart");
        if (savedCart) {
          try {
            setItems(JSON.parse(savedCart));
          } catch (error) {
            console.error("Error loading cart from localStorage:", error);
          }
        }
      }
      setIsLoaded(true);
    };

    loadCart();
  }, []);

  // Сохранение корзины
  useEffect(() => {
    if (isLoaded) {
      // Всегда сохраняем в localStorage (для гостей и как backup)
      localStorage.setItem("cart", JSON.stringify(items));
    }
  }, [items, isLoaded]);

  const addToCart = async (product, variant, quantity = 1) => {
    if (!product || !variant) {
      console.error("Product or variant is missing");
      return;
    }

    // Формируем данные товара с fallback
    const cartItem = {
      id: variant._id || variant.id || `${product._id}-${variant.sku}`,
      productId: product._id || product.id,
      variantId: variant._id || variant.id || `${product._id}-${variant.sku}`,
      name: product.title || "Без названия",
      slug: product.slug || "",
      price: variant.price?.current || 0,
      salePrice: variant.price?.old || null,
      image: product.images?.[0] || "/placeholder.png",
      quantity: quantity || 1,
      stock: variant.stock || 0,
      category: product.category || "",
      variant: {
        label: variant.label || "",
        sku: variant.sku || "",
      },
    };

    // Если авторизован - отправляем на сервер
    if (checkAuth()) {
      try {
        const updatedCart = await cartApiService.addToCart(cartItem);
        setItems(updatedCart);
        return;
      } catch (error) {
        console.error("Error adding to cart on server:", error);
        // Продолжаем локально если ошибка
      }
    }

    // Локальное добавление (для гостей или если ошибка)
    setItems((prevItems) => {
      const existingItemIndex = prevItems.findIndex(
        (item) => item.id === cartItem.id
      );

      if (existingItemIndex !== -1) {
        const updatedItems = [...prevItems];
        updatedItems[existingItemIndex].quantity += cartItem.quantity;
        return updatedItems;
      } else {
        return [...prevItems, cartItem];
      }
    });
  };

  const removeFromCart = async (id) => {
    // Если авторизован - удаляем на сервере
    if (checkAuth()) {
      try {
        const updatedCart = await cartApiService.removeFromCart(id);
        setItems(updatedCart);
        return;
      } catch (error) {
        console.error("Error removing from cart on server:", error);
        // Продолжаем локально если ошибка
      }
    }

    // Локальное удаление
    setItems((prevItems) => prevItems.filter((item) => item.id !== id));
  };

  const updateQuantity = async (id, quantity) => {
    if (quantity <= 0) {
      removeFromCart(id);
      return;
    }

    // Если авторизован - обновляем на сервере
    if (checkAuth()) {
      try {
        const updatedCart = await cartApiService.updateCartItem(id, quantity);
        setItems(updatedCart);
        return;
      } catch (error) {
        console.error("Error updating quantity on server:", error);
        // Продолжаем локально если ошибка
      }
    }

    // Локальное обновление
    setItems((prevItems) =>
      prevItems.map((item) =>
        item.id === id ? { ...item, quantity } : item
      )
    );
  };

  const clearCart = async () => {
    // Если авторизован - очищаем на сервере
    if (checkAuth()) {
      try {
        await cartApiService.clearCart();
      } catch (error) {
        console.error("Error clearing cart on server:", error);
      }
    }

    // Очищаем локально
    setItems([]);
    localStorage.removeItem("cart");
  };

  const getTotalPrice = () => {
    return items.reduce((total, item) => {
      return total + item.price * item.quantity;
    }, 0);
  };

  const getTotalItems = () => {
    return items.reduce((total, item) => total + item.quantity, 0);
  };

  const isInCart = (productId, variantId) => {
    return items.some((item) => item.id === variantId || item.productId === productId);
  };

  // Merge guest cart with user cart при логине
  const mergeGuestCart = async (userCartItems = []) => {
    const guestCart = items; // Текущая корзина гостя

    // Обновляем статус авторизации
    setIsAuthenticated(true);

    if (guestCart.length === 0) {
      // Если у гостя пустая корзина, просто загружаем корзину пользователя
      setItems(userCartItems);
      return;
    }

    // Синхронизируем с сервером
    try {
      const mergedCart = await cartApiService.syncCart(guestCart);
      setItems(mergedCart);
      // Очищаем localStorage после успешной синхронизации
      localStorage.removeItem("cart");
    } catch (error) {
      console.error("Error syncing cart with server:", error);

      // Если ошибка - делаем merge локально
      if (userCartItems.length === 0) {
        // Оставляем корзину гостя
        return;
      }

      // Объединяем корзины локально
      const mergedCart = [...userCartItems];

      guestCart.forEach((guestItem) => {
        const existingItemIndex = mergedCart.findIndex(
          (item) => item.id === guestItem.id
        );

        if (existingItemIndex !== -1) {
          const existingItem = mergedCart[existingItemIndex];
          const newQuantity = existingItem.quantity + guestItem.quantity;
          const finalQuantity = Math.min(newQuantity, guestItem.stock);

          mergedCart[existingItemIndex] = {
            ...existingItem,
            quantity: finalQuantity,
          };
        } else {
          mergedCart.push(guestItem);
        }
      });

      setItems(mergedCart);
    }
  };

  const value = {
    items,
    addToCart,
    removeFromCart,
    updateQuantity,
    clearCart,
    getTotalPrice,
    getTotalItems,
    isInCart,
    mergeGuestCart,
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (context === undefined) {
    throw new Error("useCart must be used within a CartProvider");
  }
  return context;
};
