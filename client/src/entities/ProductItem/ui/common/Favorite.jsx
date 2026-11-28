"use client";

import { FavoriteIcon } from "@shared/index";
import { useAuth, useWishlist } from "@shared";
import React from "react";

const Favorite = ({ productId, product }) => {
  const { user } = useAuth();
  const { isInWishlist, toggleWishlist } = useWishlist();
  const isFavorite = isInWishlist(productId);

  // Не показываем кнопку для неавторизованных
  if (!user) {
    return null;
  }

  const handleToggleFavorite = async (e) => {
    e.preventDefault();
    e.stopPropagation();

    try {
      await toggleWishlist(product);
    } catch (error) {
      console.error('Error toggling favorite:', error);
    }
  };

  return (
    <button
      className={`favorite-icon ${isFavorite ? 'favorite-icon--active' : ''}`}
      onClick={handleToggleFavorite}
      aria-label={isFavorite ? "Удалить из избранного" : "Добавить в избранное"}
    >
      <FavoriteIcon />
    </button>
  );
};

export default Favorite;
