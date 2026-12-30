"use client";

import {
  createContext,
  useContext,
  useState,
  useEffect,
  useLayoutEffect,
  useCallback,
  useRef,
} from "react";
import { cartApiService } from "@shared/api/cartApi";
import {
  GUEST_CART_STORAGE_KEY,
  assertCartMutationAllowed,
  isCurrentCartOwner,
  readAnonymousGuestCart,
  readCartSnapshotForUser,
  readPendingCartSync,
  restorePendingCart,
  retryPendingCartSync,
  runSingleFlight,
  syncPersistedGuestCart,
  writeGuestCart,
  mergeCartItems,
} from "@shared/lib/cartSession";
import { getCartTotalPrice, getValidPriceDetails } from "@shared/lib/cartPricing";
import { useAuth } from "./AuthContext";
import { useToast } from "./ToastContext";

const CartContext = createContext(undefined);

const getSkuKey = (productId, sku) => {
  const normalizedSku = typeof sku === "string" ? sku.trim() : "";
  if (productId == null || !normalizedSku) return null;

  return JSON.stringify([String(productId), normalizedSku]);
};

const getVariantId = (productId, sku) => {
  const normalizedSku = typeof sku === "string" ? sku.trim() : "";
  if (productId == null || !normalizedSku) return null;

  return `${String(productId)}-${normalizedSku}`;
};

const getItemSkuKey = (item) => getSkuKey(item?.productId, item?.variant?.sku);

const getItemVariantId = (item) => (
  getVariantId(item?.productId, item?.variant?.sku)
  || item?.variantId
  || item?.id
  || null
);

const getCheckoutCartSignature = (cartItems) => JSON.stringify(
  cartItems.map((item) => ({
    productId: String(item?.productId || item?._id || item?.id || "").toLowerCase(),
    sku: typeof item?.variant?.sku === "string" ? item.variant.sku.trim() : "",
    quantity: item?.quantity ?? null,
  })).sort((left, right) => {
    const leftValue = JSON.stringify(left);
    const rightValue = JSON.stringify(right);
    return leftValue < rightValue ? -1 : leftValue > rightValue ? 1 : 0;
  }),
);

const mergeCartItem = (items, incomingItem) => {
  const itemKey = getItemSkuKey(incomingItem);
  const variantId = getItemVariantId(incomingItem);
  const existingItemIndex = itemKey
    ? items.findIndex((item) => getItemSkuKey(item) === itemKey)
    : -1;

  if (existingItemIndex === -1) {
    items.push({
      ...incomingItem,
      ...(variantId ? { id: variantId, variantId } : {}),
    });
    return true;
  }

  const existingItem = items[existingItemIndex];
  const quantity = existingItem.quantity + incomingItem.quantity;
  if (!Number.isSafeInteger(quantity)) return false;

  items[existingItemIndex] = {
    ...existingItem,
    id: variantId,
    variantId,
    quantity,
  };
  return true;
};

export const CartProvider = ({ children }) => {
  const [items, setItems] = useState([]);
  const [isLoaded, setIsLoaded] = useState(false);
  const [ownerId, setOwnerId] = useState(null);
  const { user, status: authStatus, loading: authLoading } = useAuth();
  const { showError } = useToast();
  const userId = user?._id || user?.id || null;
  const currentUserIdRef = useRef(null);
  const itemsRef = useRef(items);
  const syncPromisesRef = useRef(new Map());
  const activeOwnerId = authStatus === "authenticated" && userId
    ? String(userId)
    : authStatus === "anonymous"
      ? "guest"
      : null;
  const visibleItems = ownerId === activeOwnerId ? items : [];

  useLayoutEffect(() => {
    currentUserIdRef.current = authStatus === "authenticated" && userId
      ? String(userId)
      : null;
  }, [authStatus, userId]);

  useLayoutEffect(() => {
    itemsRef.current = items;
  }, [items]);

  const syncGuestCartForUser = useCallback(async (targetUserId, baseCart = []) => {
    const normalizedUserId = String(targetUserId);
    return runSingleFlight(syncPromisesRef.current, normalizedUserId, async () => {
      try {
        const syncCart = (guestItems, idempotencyKey) => (
          cartApiService.syncCart(guestItems, idempotencyKey)
        );
        const snapshot = readCartSnapshotForUser(
          window.localStorage,
          normalizedUserId,
        );
        const result = snapshot.status === "pending"
          ? await retryPendingCartSync(
            window.localStorage,
            normalizedUserId,
            syncCart,
          )
          : await syncPersistedGuestCart(
            window.localStorage,
            normalizedUserId,
            syncCart,
            baseCart,
          );

        if (isCurrentCartOwner(currentUserIdRef.current, normalizedUserId)) {
          if (result.status === "synced" || result.status === "empty") {
            setItems(result.cart);
          } else if (result.status === "belongs-to-another-user") {
            setItems(baseCart);
          }
          setOwnerId(normalizedUserId);
          setIsLoaded(true);
        }

        return result;
      } catch (error) {
        console.error("Error syncing guest cart with server:", error);

        if (isCurrentCartOwner(currentUserIdRef.current, normalizedUserId)) {
          try {
            const snapshot = readCartSnapshotForUser(
              window.localStorage,
              normalizedUserId,
            );
            setItems(snapshot.items);
            setOwnerId(normalizedUserId);
            setIsLoaded(true);
          } catch (storageError) {
            console.error("Error restoring guest cart:", storageError);
          }
          showError("Не удалось синхронизировать корзину. Гостевые товары сохранены локально.");
        }

        return { status: "failed", cart: null };
      }
    });
  }, [showError]);

  const applyServerCart = useCallback((serverCart, expectedUserId) => {
    if (!isCurrentCartOwner(currentUserIdRef.current, expectedUserId)) return;

    try {
      const snapshot = readCartSnapshotForUser(
        window.localStorage,
        expectedUserId,
      );

      if (snapshot.status === "pending") {
        setItems(restorePendingCart(serverCart, snapshot.pendingSync));
      } else if (snapshot.status === "guest") {
        setItems(mergeCartItems(serverCart, snapshot.items));
        void syncGuestCartForUser(expectedUserId, serverCart);
      } else {
        setItems(serverCart);
      }

      setOwnerId(String(expectedUserId));
      setIsLoaded(true);
    } catch (error) {
      console.error("Error preserving unsynced cart items:", error);
      showError("Не удалось восстановить товары, ожидающие синхронизации");
    }
  }, [showError, syncGuestCartForUser]);

  useEffect(() => {
    if (
      authLoading
      || authStatus === "checking"
      || authStatus === "unavailable"
    ) return;

    let isCurrent = true;

    if (authStatus === "anonymous") {
      try {
        // This effect restores data from the external localStorage store.
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setItems(readAnonymousGuestCart(window.localStorage));
        setOwnerId("guest");
        setIsLoaded(true);
      } catch (error) {
        console.error("Error loading guest cart:", error);
        showError("Не удалось восстановить гостевую корзину");
      }

      return () => {
        isCurrent = false;
      };
    }

    if (authStatus !== "authenticated" || !userId) return undefined;

    const normalizedUserId = String(userId);
    currentUserIdRef.current = normalizedUserId;
    setItems([]);
    setOwnerId(normalizedUserId);
    setIsLoaded(false);
    let isLoadingCart = false;
    let onlineRetryRequested = false;

    const loadAccountCart = async () => {
      if (isLoadingCart || !isCurrent) return;
      isLoadingCart = true;

      try {
        const serverCart = await cartApiService.getCart();
        if (
          !isCurrent
          || !isCurrentCartOwner(currentUserIdRef.current, normalizedUserId)
        ) return;

        const snapshot = readCartSnapshotForUser(
          window.localStorage,
          normalizedUserId,
        );

        if (snapshot.status === "pending") {
          setItems(restorePendingCart(serverCart, snapshot.pendingSync));
          setOwnerId(normalizedUserId);
          setIsLoaded(true);
          await syncGuestCartForUser(normalizedUserId, snapshot.pendingSync.baseCart);
          return;
        }

        if (snapshot.status === "guest") {
          await syncGuestCartForUser(normalizedUserId, serverCart);
          return;
        }

        setItems(serverCart);
        setOwnerId(normalizedUserId);
        setIsLoaded(true);
      } catch (error) {
        if (
          !isCurrent
          || !isCurrentCartOwner(currentUserIdRef.current, normalizedUserId)
        ) return;

        console.error("Error loading cart from server:", error);
        try {
          const snapshot = readCartSnapshotForUser(
            window.localStorage,
            normalizedUserId,
          );
          if (snapshot.status === "pending") {
            setItems(snapshot.items);
            setOwnerId(normalizedUserId);
            setIsLoaded(true);
            await syncGuestCartForUser(
              normalizedUserId,
              snapshot.pendingSync.baseCart,
            );
          } else if (snapshot.status === "guest") {
            await syncGuestCartForUser(normalizedUserId, []);
          } else {
            setItems([]);
            setOwnerId(normalizedUserId);
            setIsLoaded(true);
          }
        } catch (storageError) {
          console.error("Error restoring cart after load failure:", storageError);
          setItems([]);
          setOwnerId(normalizedUserId);
          setIsLoaded(true);
        }
        showError("Не удалось загрузить корзину пользователя");
      } finally {
        isLoadingCart = false;
        if (
          onlineRetryRequested
          && isCurrent
          && window.navigator.onLine
        ) {
          onlineRetryRequested = false;
          void loadAccountCart();
        }
      }
    };

    const handleOnline = () => {
      if (
        !window.navigator.onLine
        || !isCurrent
        || !isCurrentCartOwner(currentUserIdRef.current, normalizedUserId)
      ) return;

      if (isLoadingCart) {
        onlineRetryRequested = true;
        return;
      }

      void loadAccountCart();
    };

    window.addEventListener("online", handleOnline);
    void loadAccountCart();
    return () => {
      isCurrent = false;
      window.removeEventListener("online", handleOnline);
    };
  }, [authLoading, authStatus, userId, syncGuestCartForUser, showError]);

  useEffect(() => {
    if (isLoaded && authStatus === "anonymous" && ownerId === "guest") {
      try {
        if (readPendingCartSync(window.localStorage)) return;
        writeGuestCart(window.localStorage, items);
      } catch (error) {
        console.error("Error saving guest cart:", error);
        showError("Не удалось сохранить гостевую корзину");
      }
    }
  }, [items, isLoaded, authStatus, ownerId, showError]);

  const addToCart = async (product, variant, quantity = 1) => {
    if (!product || !variant) {
      console.error("Product or variant is missing");
      return;
    }
    if (!Number.isSafeInteger(quantity) || quantity < 1) {
      throw new Error("Quantity must be a positive safe integer");
    }

    const productId = product._id || product.id;
    const sku = typeof variant.sku === "string" ? variant.sku.trim() : "";
    const variantId = getVariantId(productId, sku);
    if (!variantId) {
      throw new Error("Product ID and variant SKU are required");
    }

    if (authStatus === "authenticated") {
      assertCartMutationAllowed(
        window.localStorage,
        currentUserIdRef.current,
      );
    } else if (authStatus === "anonymous") {
      assertCartMutationAllowed(window.localStorage, null);
    } else {
      throw new Error("Authentication state is unavailable");
    }

    const priceDetails = getValidPriceDetails(
      variant.price?.current,
      variant.price?.old,
    );
    const cartItem = {
      id: variantId,
      productId,
      variantId,
      name: product.title || "Без названия",
      slug: product.slug || "",
      price: priceDetails.currentPrice,
      salePrice: priceDetails.oldPrice,
      image: product.images?.[0] || "/placeholder.png",
      quantity,
      category: product.category || "",
      variant: {
        label: variant.label || "",
        sku,
      },
    };

    if (authStatus === "authenticated") {
      const requestUserId = currentUserIdRef.current;
      try {
        const updatedCart = await cartApiService.addToCart({
          productId,
          quantity,
          variant: { sku },
        });
        applyServerCart(updatedCart, requestUserId);
      } catch (error) {
        console.error("Error adding to cart on server:", error);
        throw error;
      }
      return;
    }
    const existingItem = items.find(
      (item) => getItemSkuKey(item) === getSkuKey(productId, sku),
    );
    if (
      existingItem
      && !Number.isSafeInteger(existingItem.quantity + cartItem.quantity)
    ) {
      throw new Error("Quantity must be a positive safe integer");
    }

    setItems((previousItems) => {
      const updatedItems = [...previousItems];
      mergeCartItem(updatedItems, cartItem);
      return updatedItems;
    });
  };

  const removeFromCart = async (itemOrId) => {
    const itemKey = itemOrId && typeof itemOrId === "object"
      ? getItemSkuKey(itemOrId)
      : null;
    const variantId = itemKey
      ? getItemVariantId(itemOrId)
      : itemOrId && typeof itemOrId === "object"
        ? getItemVariantId(itemOrId)
        : itemOrId;

    if (!variantId) return;

    if (authStatus === "authenticated") {
      assertCartMutationAllowed(
        window.localStorage,
        currentUserIdRef.current,
      );
    } else if (authStatus === "anonymous") {
      assertCartMutationAllowed(window.localStorage, null);
    } else {
      throw new Error("Authentication state is unavailable");
    }

    if (authStatus === "authenticated") {
      const requestUserId = currentUserIdRef.current;
      try {
        const updatedCart = await cartApiService.removeFromCart(variantId);
        applyServerCart(updatedCart, requestUserId);
        return;
      } catch (error) {
        console.error("Error removing from cart on server:", error);
        throw error;
      }
    }
    setItems((previousItems) => previousItems.filter((item) => (
      itemKey
        ? getItemSkuKey(item) !== itemKey
        : getItemVariantId(item) !== String(variantId)
    )));
  };

  const updateQuantity = async (itemOrId, quantity) => {
    const itemKey = itemOrId && typeof itemOrId === "object"
      ? getItemSkuKey(itemOrId)
      : null;
    const variantId = itemKey
      ? getItemVariantId(itemOrId)
      : itemOrId && typeof itemOrId === "object"
        ? getItemVariantId(itemOrId)
        : itemOrId;

    if (!variantId) return;

    if (authStatus === "authenticated") {
      assertCartMutationAllowed(
        window.localStorage,
        currentUserIdRef.current,
      );
    } else if (authStatus === "anonymous") {
      assertCartMutationAllowed(window.localStorage, null);
    } else {
      throw new Error("Authentication state is unavailable");
    }

    if (quantity <= 0) {
      await removeFromCart(itemOrId);
      return;
    }
    if (!Number.isSafeInteger(quantity)) {
      throw new Error("Quantity must be a positive safe integer");
    }

    if (authStatus === "authenticated") {
      const requestUserId = currentUserIdRef.current;
      try {
        const updatedCart = await cartApiService.updateCartItem(variantId, quantity);
        applyServerCart(updatedCart, requestUserId);
        return;
      } catch (error) {
        console.error("Error updating quantity on server:", error);
        throw error;
      }
    }
    setItems((previousItems) => previousItems.map((item) => (
      itemKey
        ? getItemSkuKey(item) === itemKey ? { ...item, quantity } : item
        : getItemVariantId(item) === String(variantId) ? { ...item, quantity } : item
    )));
  };

  const clearCart = async () => {
    if (authStatus === "authenticated") {
      const requestUserId = currentUserIdRef.current;
      try {
        const updatedCart = await cartApiService.clearCart();
        applyServerCart(updatedCart, requestUserId);
      } catch (error) {
        console.error("Error clearing cart on server:", error);
        showError("Не удалось очистить корзину на сервере");
      }
      return;
    }
    if (authStatus !== "anonymous") {
      throw new Error("Authentication state is unavailable");
    }

    assertCartMutationAllowed(window.localStorage, null);
    setItems([]);
    window.localStorage.removeItem(GUEST_CART_STORAGE_KEY);
  };

  const completeCheckout = ({ serverCart, expectedItems, expectedOwnerId }) => {
    if (!expectedOwnerId || expectedOwnerId !== activeOwnerId) {
      return "owner-changed";
    }

    if (
      authStatus === "authenticated"
      && String(userId) === expectedOwnerId
    ) {
      if (!Array.isArray(serverCart)) return "server-cart-unavailable";
      applyServerCart(serverCart, expectedOwnerId);
      return "server-cart-applied";
    }

    if (authStatus !== "anonymous" || expectedOwnerId !== "guest") {
      return "owner-changed";
    }

    try {
      assertCartMutationAllowed(window.localStorage, null);
      const persistedGuestItems = readAnonymousGuestCart(window.localStorage);
      if (
        getCheckoutCartSignature(itemsRef.current)
        !== getCheckoutCartSignature(expectedItems || [])
        || getCheckoutCartSignature(persistedGuestItems)
        !== getCheckoutCartSignature(expectedItems || [])
      ) {
        return "cart-changed";
      }

      window.localStorage.removeItem(GUEST_CART_STORAGE_KEY);
      setItems([]);
      return "guest-cart-cleared";
    } catch (error) {
      console.error("Could not reconcile guest cart after checkout:", error);
      return "not-cleared";
    }
  };

  const getTotalPrice = () => getCartTotalPrice(visibleItems);

  const getTotalItems = () => visibleItems.reduce(
    (total, item) => total + item.quantity,
    0,
  );

  const isInCart = (productId, sku) => {
    const itemKey = getSkuKey(productId, sku);
    return Boolean(
      itemKey && visibleItems.some((item) => getItemSkuKey(item) === itemKey),
    );
  };

  const mergeGuestCart = async (targetUser, userCartItems = []) => {
    const targetUserId = targetUser?._id || targetUser?.id || targetUser;
    if (!targetUserId) {
      throw new Error("User ID is required to sync the guest cart");
    }

    return syncGuestCartForUser(String(targetUserId), userCartItems);
  };

  const value = {
    items: visibleItems,
    isCartLoading: authLoading || (
      authStatus === "authenticated" && (!isLoaded || ownerId !== activeOwnerId)
    ),
    addToCart,
    removeFromCart,
    updateQuantity,
    clearCart,
    completeCheckout,
    activeOwnerId,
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
