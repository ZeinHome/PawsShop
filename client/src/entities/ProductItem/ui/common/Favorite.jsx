"use client";

import { FavoriteIcon } from "@shared/index";
import { useAuth } from "@shared";
import React, { useState } from "react";

const Favorite = ({ productId, initialIsFavorite = false }) => {
  const { user } = useAuth();
  const [isFavorite, setIsFavorite] = useState(initialIsFavorite);
  const [isLoading, setIsLoading] = useState(false);

  // Не показываем кнопку для неавторизованных
  if (!user) {
    return null;
  }

  const handleToggleFavorite = async (e) => {
    e.preventDefault();
    e.stopPropagation();

    if (isLoading) return;

    setIsLoading(true);
    try {
      // TODO: API call для добавления/удаления из избранного
      // await wishlistApi.toggle(productId);
      setIsFavorite(!isFavorite);
    } catch (error) {
      console.error('Error toggling favorite:', error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <button
      className={`favorite-icon ${isFavorite ? 'favorite-icon--active' : ''}`}
      onClick={handleToggleFavorite}
      disabled={isLoading}
      aria-label={isFavorite ? "Удалить из избранного" : "Добавить в избранное"}
    >
      <FavoriteIcon />
    </button>
  );
};

export default Favorite;
