import { useState } from "react";

export const useAddToCart = (product) => {
  const [isAdded, setIsAdded] = useState(false);

  const handleAdd = () => {
    if (!product.isAvailable) return;

    setIsAdded(true);

    // 🔥 тут в будущем будет API
    // POST /cart
  };

  return {
    isAdded,
    isAvailable: product.isAvailable,
    handleAdd,
  };
};
