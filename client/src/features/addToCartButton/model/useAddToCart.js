import { useState, useRef, useEffect } from "react";
import { useCart, useToast } from "@shared";

export const useAddToCart = (product, variant = null, quantity = 1) => {
  const { addToCart, removeFromCart, isInCart } = useCart();
  const { showWarning, showSuccess, showError } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [isRemoving, setIsRemoving] = useState(false);
  const debounceTimer = useRef(null);

  const activeVariant = variant
    || product?.variants?.find((item) => item.availability === "in_stock")
    || product?.variants?.[0];
  const isAvailable = activeVariant?.availability === "in_stock";
  const productId = product?._id || product?.id;

  // Проверяем, добавлен ли товар в корзину
  const inCart = activeVariant
    ? isInCart(productId, activeVariant.sku)
    : false;

  useEffect(() => () => {
    if (debounceTimer.current) {
      clearTimeout(debounceTimer.current);
    }
  }, []);

  const handleAdd = () => {
    if (!isAvailable || !activeVariant) {
      showWarning("Товар недоступен");
      return;
    }

    if (inCart || isLoading || isRemoving || debounceTimer.current) return;

    debounceTimer.current = setTimeout(async () => {
      debounceTimer.current = null;
      setIsLoading(true);

      try {
        // Добавляем товар в корзину через контекст
        await addToCart(product, activeVariant, quantity);

        // Показываем успешное уведомление
        showSuccess("Товар добавлен в корзину");
      } catch (error) {
        console.error("Error adding to cart:", error);
        const message = error.response?.data?.message;
        if (error.response?.status === 409) {
          showWarning(message || "Выбранный вариант отсутствует в наличии");
        } else {
          showError(message || error.message || "Ошибка при добавлении в корзину");
        }
      } finally {
        setIsLoading(false);
      }
    }, 300);
  };

  const handleRemove = async () => {
    if (!inCart || isLoading || isRemoving) return;

    setIsRemoving(true);
    try {
      await removeFromCart({
        productId,
        variant: { sku: activeVariant.sku },
      });
      showSuccess("Товар удалён из корзины");
    } catch (error) {
      console.error("Error removing product from cart:", error);
      showError(
        error.response?.data?.message
          || error.message
          || "Ошибка при удалении товара",
      );
    } finally {
      setIsRemoving(false);
    }
  };

  return {
    isAdded: inCart,
    isAvailable,
    isLoading,
    isRemoving,
    handleAdd,
    handleRemove,
  };
};
