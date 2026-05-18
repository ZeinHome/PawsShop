import { useState, useRef } from "react";
import { useCart, useToast } from "@shared";

export const useAddToCart = (product, variant = null, quantity = 1) => {
  const { addToCart, isInCart } = useCart();
  const { showWarning, showSuccess, showError } = useToast();
  const [isAdded, setIsAdded] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const debounceTimer = useRef(null);

  // Определяем активный вариант (первый доступный или переданный)
  const activeVariant = variant || product?.variants?.find(v => v.stock > 0) || product?.variants?.[0];

  // Проверяем, есть ли хотя бы один вариант в наличии (stock > 0)
  const hasAvailableVariants = product?.variants?.some(variant => variant.stock > 0) || false;

  // Проверяем, добавлен ли товар в корзину
  const inCart = activeVariant ? isInCart(product?._id || product?.id, activeVariant._id || activeVariant.id) : false;

  const handleAdd = () => {
    // Проверка доступности товара
    if (!hasAvailableVariants || !activeVariant) {
      showWarning("Товар недоступен");
      return;
    }

    if (isLoading) return;

    // Очищаем предыдущий таймер
    if (debounceTimer.current) {
      clearTimeout(debounceTimer.current);
    }

    // Debounce - защита от множественных кликов
    debounceTimer.current = setTimeout(async () => {
      setIsLoading(true);

      try {
        // Добавляем товар в корзину через контекст
        await addToCart(product, activeVariant, quantity);

        // Показываем успешное уведомление
        showSuccess("Товар добавлен в корзину");

        // Показываем состояние "добавлено" на 2 секунды
        setIsAdded(true);
        setTimeout(() => {
          setIsAdded(false);
        }, 2000);
      } catch (error) {
        console.error("Error adding to cart:", error);
        showError("Ошибка при добавлении в корзину");
      } finally {
        setIsLoading(false);
      }
    }, 300); // 300ms debounce
  };

  return {
    isAdded: isAdded || inCart,
    isAvailable: hasAvailableVariants,
    isLoading,
    handleAdd,
  };
};
