import assert from "node:assert/strict";
import { test } from "node:test";
import {
  GUEST_CART_STORAGE_KEY,
  PENDING_CART_SYNC_STORAGE_KEY,
  assertCartMutationAllowed,
  isCurrentCartOwner,
  mergeCartItems,
  readAnonymousGuestCart,
  readCartSnapshotForUser,
  readGuestCart,
  readPendingCartSync,
  restorePendingCart,
  retryPendingCartSync,
  runSingleFlight,
  syncPersistedGuestCart,
  writeGuestCart,
} from "../src/shared/lib/cartSession.js";

class MemoryStorage {
  values = new Map();

  getItem(key) {
    return this.values.get(key) ?? null;
  }

  setItem(key, value) {
    this.values.set(key, String(value));
  }

  removeItem(key) {
    this.values.delete(key);
  }
}

const guestItem = {
  productId: "product-1",
  quantity: 2,
  variant: { sku: "sku-1" },
};

test("legacy shared cart is not imported as a guest cart", () => {
  const storage = new MemoryStorage();
  storage.setItem("cart", JSON.stringify([guestItem]));

  assert.deepEqual(readGuestCart(storage), []);
  assert.equal(storage.getItem("cart"), JSON.stringify([guestItem]));
});

test("a guest snapshot pending for one account is not exposed after logout", () => {
  const storage = new MemoryStorage();
  writeGuestCart(storage, [guestItem]);
  storage.setItem(PENDING_CART_SYNC_STORAGE_KEY, JSON.stringify({
    targetUserId: "user-a",
    idempotencyKey: "pending-key",
    items: [guestItem],
    baseCart: [],
  }));

  assert.deepEqual(readAnonymousGuestCart(storage), []);
  assert.deepEqual(readGuestCart(storage), [guestItem]);
});

test("pending sync for account A is hidden from account B, including GET-error recovery", () => {
  const storage = new MemoryStorage();
  writeGuestCart(storage, [guestItem]);
  storage.setItem(PENDING_CART_SYNC_STORAGE_KEY, JSON.stringify({
    targetUserId: "user-a",
    idempotencyKey: "pending-key",
    items: [guestItem],
    baseCart: [],
  }));

  const recovery = readCartSnapshotForUser(storage, "user-b");

  assert.equal(recovery.status, "belongs-to-another-user");
  assert.deepEqual(recovery.items, []);
  assert.equal(recovery.pendingSync, null);
});

test("failed sync retains guest items and the exact pending operation", async () => {
  const storage = new MemoryStorage();
  writeGuestCart(storage, [guestItem]);

  await assert.rejects(
    syncPersistedGuestCart(
      storage,
      "user-a",
      async () => {
        throw new Error("offline");
      },
    ),
    /offline/,
  );

  assert.deepEqual(readGuestCart(storage), [guestItem]);
  assert.equal(readPendingCartSync(storage).targetUserId, "user-a");
  assert.ok(readPendingCartSync(storage).idempotencyKey);
});

test("pending quantity cannot be changed under its existing idempotency key", () => {
  const storage = new MemoryStorage();
  writeGuestCart(storage, [guestItem]);
  const pending = {
    targetUserId: "user-a",
    idempotencyKey: "original-key",
    items: [guestItem],
    baseCart: [],
  };
  storage.setItem(PENDING_CART_SYNC_STORAGE_KEY, JSON.stringify(pending));

  assert.throws(
    () => assertCartMutationAllowed(storage, "user-a"),
    /синхронизируется/,
  );

  const afterReload = readCartSnapshotForUser(storage, "user-a");
  assert.equal(afterReload.items[0].quantity, 2);
  assert.equal(afterReload.pendingSync.idempotencyKey, "original-key");
  assert.deepEqual(afterReload.pendingSync.items, [guestItem]);
});

test("pending position deletion is blocked without changing the saved payload or key", async () => {
  const storage = new MemoryStorage();
  writeGuestCart(storage, [guestItem]);
  const pending = {
    targetUserId: "user-a",
    idempotencyKey: "original-key",
    items: [guestItem],
    baseCart: [],
  };
  storage.setItem(PENDING_CART_SYNC_STORAGE_KEY, JSON.stringify(pending));

  assert.throws(
    () => assertCartMutationAllowed(storage, "user-a"),
    /синхронизируется/,
  );

  const persisted = readPendingCartSync(storage);
  assert.equal(persisted.idempotencyKey, "original-key");
  assert.deepEqual(persisted.items, [guestItem]);

  let sentPayload;
  await syncPersistedGuestCart(storage, "user-a", async (items, key) => {
    sentPayload = { items, key };
    return [];
  });
  assert.equal(sentPayload.key, "original-key");
  assert.deepEqual(sentPayload.items, [guestItem]);
});

test("pending guest data is never synced to a different account", async () => {
  const storage = new MemoryStorage();
  writeGuestCart(storage, [guestItem]);
  await assert.rejects(
    syncPersistedGuestCart(storage, "user-a", async () => {
      throw new Error("temporary failure");
    }),
    /temporary failure/,
  );

  let syncCalls = 0;
  const result = await syncPersistedGuestCart(
    storage,
    "user-b",
    async () => {
      syncCalls += 1;
      return [];
    },
  );

  assert.equal(result.status, "belongs-to-another-user");
  assert.equal(syncCalls, 0);
  assert.deepEqual(readGuestCart(storage), [guestItem]);
});

test("GET failure recovery retries pending sync after the network returns with the same key", async () => {
  const storage = new MemoryStorage();
  writeGuestCart(storage, [guestItem]);
  const appliedKeys = new Set();
  let serverQuantity = 0;
  let retriedKey;
  const sendSync = async (items, key) => {
    retriedKey = key;
    if (!appliedKeys.has(key)) {
      appliedKeys.add(key);
      serverQuantity += items[0].quantity;
    }
    return [{ ...items[0], quantity: serverQuantity }];
  };

  await assert.rejects(
    syncPersistedGuestCart(storage, "user-a", async () => {
      throw new Error("offline");
    }),
    /offline/,
  );
  const originalKey = readPendingCartSync(storage).idempotencyKey;

  const result = await retryPendingCartSync(storage, "user-a", sendSync);

  assert.equal(readPendingCartSync(storage), null);
  assert.equal(appliedKeys.size, 1);
  assert.equal(retriedKey, originalKey);
  assert.equal(serverQuantity, guestItem.quantity);
  assert.equal(result.cart[0].quantity, guestItem.quantity);
  assert.equal(result.status, "synced");
  assert.equal(originalKey.length > 0, true);
});

test("retry after a lost response reuses the key and applies the sync once", async () => {
  const storage = new MemoryStorage();
  writeGuestCart(storage, [guestItem]);
  const processed = new Map();
  let serverCart = [];
  let requestNumber = 0;
  let firstKey;

  const mockServerSync = async (items, idempotencyKey) => {
    requestNumber += 1;
    if (requestNumber === 1) firstKey = idempotencyKey;

    if (!processed.has(idempotencyKey)) {
      serverCart = mergeCartItems(serverCart, items);
      processed.set(idempotencyKey, serverCart);
    }

    if (requestNumber === 1) {
      throw new Error("response lost after server commit");
    }

    return serverCart;
  };

  await assert.rejects(
    syncPersistedGuestCart(storage, "user-a", mockServerSync),
    /response lost/,
  );
  const pendingKeyAfterFailure =
    readPendingCartSync(storage).idempotencyKey;
  const result = await syncPersistedGuestCart(
    storage,
    "user-a",
    mockServerSync,
  );

  assert.equal(firstKey, pendingKeyAfterFailure);
  assert.equal(readPendingCartSync(storage), null);
  assert.equal(storage.getItem(GUEST_CART_STORAGE_KEY), null);
  assert.equal(storage.getItem(PENDING_CART_SYNC_STORAGE_KEY), null);
  assert.equal(result.cart.length, 1);
  assert.equal(result.cart[0].quantity, 2);
});

test("logout during an in-flight sync prevents its response from changing guest UI state", async () => {
  const storage = new MemoryStorage();
  writeGuestCart(storage, [guestItem]);
  let activeUserId = "user-a";
  let resolveRequest;
  let appliedResponse = false;
  const request = syncPersistedGuestCart(
    storage,
    "user-a",
    () => new Promise((resolve) => {
      resolveRequest = resolve;
    }),
  );
  const guardedResponse = request.then(() => {
    if (isCurrentCartOwner(activeUserId, "user-a")) {
      appliedResponse = true;
    }
  });

  activeUserId = null;
  resolveRequest([{ ...guestItem }]);
  await guardedResponse;

  assert.equal(appliedResponse, false);
  assert.equal(readPendingCartSync(storage), null);
});

test("an old account response cannot update the new account cart", () => {
  assert.equal(isCurrentCartOwner("user-b", "user-a"), false);
  assert.equal(isCurrentCartOwner("user-b", "user-b"), true);
});

test("concurrent same-account retries share one sync operation", async () => {
  const pendingByUser = new Map();
  let operationCount = 0;
  let releaseOperation;
  const operation = () => {
    operationCount += 1;
    return new Promise((resolve) => {
      releaseOperation = resolve;
    });
  };

  const first = runSingleFlight(pendingByUser, "user-a", operation);
  const second = runSingleFlight(pendingByUser, "user-a", operation);

  assert.equal(first, second);
  await Promise.resolve();
  assert.equal(operationCount, 1);
  releaseOperation("synced");
  assert.equal(await first, "synced");
  assert.equal(pendingByUser.size, 0);
});

test("pending sync survives reload and is completed with its original key", async () => {
  const persistedValues = new Map();
  const storageBeforeReload = new MemoryStorage();
  storageBeforeReload.values = persistedValues;
  writeGuestCart(storageBeforeReload, [guestItem]);

  await assert.rejects(
    syncPersistedGuestCart(storageBeforeReload, "user-a", async () => {
      throw new Error("offline");
    }),
    /offline/,
  );
  const pendingKey = readPendingCartSync(storageBeforeReload).idempotencyKey;

  const storageAfterReload = new MemoryStorage();
  storageAfterReload.values = persistedValues;
  let retriedKey;
  const result = await syncPersistedGuestCart(
    storageAfterReload,
    "user-a",
    async (_items, key) => {
      retriedKey = key;
      return [{ ...guestItem }];
    },
  );

  assert.equal(retriedKey, pendingKey);
  assert.equal(result.status, "synced");
  assert.deepEqual(readGuestCart(storageAfterReload), []);
});

test("server cart refresh preserves pending guest items without double-counting an applied sync", () => {
  const pendingSync = {
    targetUserId: "user-a",
    idempotencyKey: "pending-key",
    items: [guestItem],
    baseCart: [{
      ...guestItem,
      quantity: 3,
    }],
  };
  const serverCartAfterCommit = [{
    ...guestItem,
    quantity: 5,
  }];
  const serverCartBeforeCommit = [{
    ...guestItem,
    quantity: 3,
  }];

  assert.equal(
    restorePendingCart(serverCartAfterCommit, pendingSync)[0].quantity,
    5,
  );
  assert.equal(
    restorePendingCart(serverCartBeforeCommit, pendingSync)[0].quantity,
    5,
  );
});
