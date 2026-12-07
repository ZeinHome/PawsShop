export const GUEST_CART_STORAGE_KEY = "pawsShop:guestCart:v1";
export const PENDING_CART_SYNC_STORAGE_KEY = "pawsShop:pendingCartSync:v1";

const getSkuKey = (item) => {
  const productId = item?.productId;
  const sku = typeof item?.variant?.sku === "string"
    ? item.variant.sku.trim()
    : "";

  if (productId == null || !sku) return null;
  return JSON.stringify([String(productId), sku]);
};

export const readGuestCart = (storage) => {
  const storedCart = storage.getItem(GUEST_CART_STORAGE_KEY);
  if (storedCart === null) return [];

  const items = JSON.parse(storedCart);
  if (!Array.isArray(items)) {
    throw new Error("Stored guest cart must be an array");
  }

  return items;
};

export const readAnonymousGuestCart = (storage) => (
  readCartSnapshotForUser(storage, null).items
);

export const writeGuestCart = (storage, items) => {
  storage.setItem(GUEST_CART_STORAGE_KEY, JSON.stringify(items));
};

export const readPendingCartSync = (storage) => {
  const storedSync = storage.getItem(PENDING_CART_SYNC_STORAGE_KEY);
  if (storedSync === null) return null;

  const pendingSync = JSON.parse(storedSync);
  if (
    !pendingSync
    || typeof pendingSync.targetUserId !== "string"
    || typeof pendingSync.idempotencyKey !== "string"
    || !Array.isArray(pendingSync.items)
    || !Array.isArray(pendingSync.baseCart)
  ) {
    throw new Error("Stored pending cart sync is invalid");
  }

  return pendingSync;
};

export const readCartSnapshotForUser = (storage, userId) => {
  const pendingSync = readPendingCartSync(storage);

  if (pendingSync) {
    if (
      userId == null
      || pendingSync.targetUserId !== String(userId)
    ) {
      return {
        status: "belongs-to-another-user",
        items: [],
        pendingSync: null,
        guestItems: [],
      };
    }

    return {
      status: "pending",
      items: restorePendingCart(pendingSync.baseCart, pendingSync),
      pendingSync,
      guestItems: readGuestCart(storage),
    };
  }

  const guestItems = readGuestCart(storage);
  return {
    status: guestItems.length > 0 ? "guest" : "empty",
    items: guestItems,
    pendingSync: null,
    guestItems,
  };
};

export const assertCartMutationAllowed = (storage, userId) => {
  const pendingSync = readPendingCartSync(storage);
  if (
    pendingSync
    && (
      userId == null
      || pendingSync.targetUserId === String(userId)
    )
  ) {
    throw new Error(
      "Корзина синхронизируется. Изменения временно недоступны; повторите попытку позже.",
    );
  }
};

const createIdempotencyKey = () => {
  if (typeof globalThis.crypto?.randomUUID !== "function") {
    throw new Error("Secure random UUID generation is unavailable");
  }

  return globalThis.crypto.randomUUID();
};

export const syncPersistedGuestCart = async (
  storage,
  userId,
  syncCart,
  baseCart = [],
) => {
  const targetUserId = String(userId);
  const snapshot = readCartSnapshotForUser(storage, targetUserId);
  const guestItems = snapshot.guestItems;
  let pendingSync = snapshot.pendingSync;

  if (snapshot.status === "belongs-to-another-user") {
    return { status: "belongs-to-another-user", cart: null };
  }

  if (!pendingSync && guestItems.length === 0) {
    return { status: "empty", cart: baseCart };
  }

  if (!pendingSync) {
    pendingSync = {
      targetUserId,
      idempotencyKey: createIdempotencyKey(),
      items: guestItems,
      baseCart,
    };
    storage.setItem(
      PENDING_CART_SYNC_STORAGE_KEY,
      JSON.stringify(pendingSync),
    );
  } else if (
    guestItems.length > 0
    && JSON.stringify(guestItems) !== JSON.stringify(pendingSync.items)
  ) {
    throw new Error("Guest cart changed while a sync is pending");
  }

  const cart = await syncCart(
    pendingSync.items,
    pendingSync.idempotencyKey,
  );

  const currentSnapshot = readCartSnapshotForUser(storage, targetUserId);
  const currentPendingSync = currentSnapshot.pendingSync;
  const currentGuestItems = currentSnapshot.guestItems;
  const stillSameOperation = currentSnapshot.status === "pending"
    && currentPendingSync
    && currentPendingSync.targetUserId === targetUserId
    && currentPendingSync.idempotencyKey === pendingSync.idempotencyKey
    && JSON.stringify(currentPendingSync.items) === JSON.stringify(pendingSync.items)
    && (
      currentGuestItems.length === 0
      || JSON.stringify(currentGuestItems) === JSON.stringify(pendingSync.items)
    );

  if (stillSameOperation) {
    storage.removeItem(GUEST_CART_STORAGE_KEY);
    storage.removeItem(PENDING_CART_SYNC_STORAGE_KEY);
  }

  return { status: "synced", cart };
};

export const retryPendingCartSync = async (storage, userId, syncCart) => {
  const snapshot = readCartSnapshotForUser(storage, userId);
  if (snapshot.status !== "pending") {
    return { status: snapshot.status, cart: null };
  }

  return syncPersistedGuestCart(
    storage,
    userId,
    syncCart,
    snapshot.pendingSync.baseCart,
  );
};

export const runSingleFlight = (pendingByKey, key, task) => {
  const existingPromise = pendingByKey.get(key);
  if (existingPromise) return existingPromise;

  let operationPromise;
  let resolveOperation;
  let rejectOperation;
  operationPromise = new Promise((resolve, reject) => {
    resolveOperation = resolve;
    rejectOperation = reject;
  });
  pendingByKey.set(key, operationPromise);

  const clearFlight = () => {
    if (pendingByKey.get(key) === operationPromise) {
      pendingByKey.delete(key);
    }
  };

  Promise.resolve()
    .then(task)
    .then(
      (result) => {
        clearFlight();
        resolveOperation(result);
      },
      (error) => {
        clearFlight();
        rejectOperation(error);
      },
    );

  return operationPromise;
};

export const isCurrentCartOwner = (activeUserId, responseUserId) => (
  activeUserId != null
  && responseUserId != null
  && String(activeUserId) === String(responseUserId)
);

export const mergeCartItems = (baseItems, additionalItems) => {
  const mergedItems = baseItems.map((item) => ({ ...item }));

  additionalItems.forEach((additionalItem) => {
    const itemKey = getSkuKey(additionalItem);
    const existingIndex = itemKey
      ? mergedItems.findIndex((item) => getSkuKey(item) === itemKey)
      : -1;

    if (existingIndex === -1) {
      mergedItems.push({ ...additionalItem });
      return;
    }

    const quantity = mergedItems[existingIndex].quantity
      + additionalItem.quantity;
    if (!Number.isSafeInteger(quantity)) {
      throw new Error("Merged cart quantity exceeds the safe integer range");
    }

    mergedItems[existingIndex] = {
      ...mergedItems[existingIndex],
      quantity,
    };
  });

  return mergedItems;
};

export const restorePendingCart = (serverItems, pendingSync) => {
  const desiredItems = mergeCartItems(
    pendingSync.baseCart,
    pendingSync.items,
  );
  const restoredItems = serverItems.map((item) => ({ ...item }));

  desiredItems.forEach((desiredItem) => {
    const itemKey = getSkuKey(desiredItem);
    const existingIndex = itemKey
      ? restoredItems.findIndex((item) => getSkuKey(item) === itemKey)
      : -1;

    if (existingIndex === -1) {
      restoredItems.push({ ...desiredItem });
      return;
    }

    const quantity = Math.max(
      restoredItems[existingIndex].quantity,
      desiredItem.quantity,
    );
    if (!Number.isSafeInteger(quantity)) {
      throw new Error("Restored cart quantity exceeds the safe integer range");
    }

    restoredItems[existingIndex] = {
      ...restoredItems[existingIndex],
      quantity,
    };
  });

  return restoredItems;
};
