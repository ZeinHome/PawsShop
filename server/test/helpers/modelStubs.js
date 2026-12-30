const User = require("../../src/models/User");
const Cart = require("../../src/models/Cart");
const Order = require("../../src/models/Order");
const Product = require("../../src/models/Product");
const Admin = require("../../src/models/Admin");
const AdminSession = require("../../src/models/AdminSession");
const Category = require("../../src/models/Category");

function createQuery(resolve) {
  return {
    sort() {
      return this;
    },
    select() {
      return this;
    },
    populate() {
      return this;
    },
    lean() {
      return this;
    },
    then(onFulfilled, onRejected) {
      return Promise.resolve().then(resolve).then(onFulfilled, onRejected);
    },
  };
}

function matchesFilter(document, filter) {
  return Object.entries(filter).every(([key, expected]) => {
    const actual = document[key];

    if (expected && typeof expected === "object" && "$gt" in expected) {
      return actual instanceof Date && actual > expected.$gt;
    }

    if (expected === null) {
      return actual === null;
    }

    return String(actual) === String(expected);
  });
}

function stubModels(t, options = {}) {
  const users = new Map();
  const used = new Set();
  t.mock.method(require("mongoose").model("UsedRefresh"), "create", async ({ _id }) => {
    if (used.has(_id)) throw Object.assign(new Error("Duplicate"), { code: 11000 });
    used.add(_id);
  });
  const carts = new Map();
  const orders = new Map();
  const products = new Map();
  const calls = {
    productFinds: 0,
    productFindById: 0,
    cartSaves: 0,
    cartClears: 0,
    orderSaves: 0,
  };
  let initialIdempotencyLookups = 0;
  let releaseInitialIdempotencyLookups;
  const initialIdempotencyLookupBarrier = new Promise((resolve) => {
    releaseInitialIdempotencyLookups = resolve;
  });

  t.mock.method(User, "findOne", async ({ email }) => {
    return [...users.values()].find((user) => user.email === email) || null;
  });

  t.mock.method(User, "findById", (id) => ({
    select(projection) {
      const user = users.get(String(id));

      if (!user) {
        return Promise.resolve(null);
      }

      const result = user.toObject();
      if (projection !== "password") delete result.password;
      delete result.passwordReset;
      if (projection !== "sessionVersion") delete result.sessionVersion;
      return Promise.resolve(result);
    },
  }));

  t.mock.method(User.prototype, "save", async function saveUser() {
    users.set(String(this._id), this);
    return this;
  });

  t.mock.method(Cart, "findOne", async ({ userId }) => {
    return carts.get(String(userId)) || null;
  });

  t.mock.method(Cart.prototype, "save", async function saveCart() {
    calls.cartSaves += 1;
    carts.set(String(this.userId), this);
    return this;
  });

  let orderCartClearFailuresRemaining = options.failOrderCartClears || 0;
  t.mock.method(Cart, "findOneAndUpdate", async (filter, update) => {
    const snapshotCart = [...carts.values()].find((candidate) => (
      String(candidate._id) === String(filter._id)
    ));
    const isOrderCartClear = (
      Array.isArray(update.$set?.items)
      && update.$set.items.length === 0
      && update.$inc?.syncRevision
    );

    if (isOrderCartClear) {
      calls.cartClears += 1;
      if (options.beforeOrderCartClear) {
        await options.beforeOrderCartClear(snapshotCart);
      }
      if (orderCartClearFailuresRemaining > 0) {
        orderCartClearFailuresRemaining -= 1;
        throw new Error("Cart clear failed");
      }
    }

    const cart = [...carts.values()].find((candidate) => {
      if (String(candidate._id) !== String(filter._id)) return false;
      if (filter.userId && String(candidate.userId) !== String(filter.userId)) {
        return false;
      }

      if (filter.syncRevision !== undefined) {
        return candidate.syncRevision === filter.syncRevision;
      }

      if (filter.$or) {
        const revisionMatches = filter.$or.some((condition) => (
          condition.syncRevision?.$exists === false
            ? candidate.syncRevision === undefined
            : candidate.syncRevision === condition.syncRevision
        ));
        if (!revisionMatches) return false;
      }

      const operationConstraint = filter["syncOperations.key"];
      if (
        operationConstraint?.$ne
        && candidate.syncOperations?.some(
          (operation) => operation.key === operationConstraint.$ne,
        )
      ) {
        return false;
      }

      return true;
    });

    if (!cart) return null;

    calls.cartSaves += 1;
    if (update.$set?.items) cart.items = update.$set.items;
    if (update.$inc?.syncRevision) {
      cart.syncRevision = (cart.syncRevision || 0) + update.$inc.syncRevision;
    }
    if (update.$push?.syncOperations) {
      cart.syncOperations = [
        ...(cart.syncOperations || []),
        update.$push.syncOperations,
      ];
    }

    return cart;
  });

  t.mock.method(Product, "find", (filter = {}) => {
    calls.productFinds += 1;
    return createQuery(() => {
      let results = [...products.values()];

      if (filter._id && filter._id.$in) {
        const ids = filter._id.$in;
        results = results.filter((product) => (
          ids.some((id) => String(id) === String(product._id))
        ));
      }

      if (typeof filter["variants.availability"] === "string") {
        const expected = filter["variants.availability"];
        results = results.filter((product) => (
          product.variants?.some((variant) => variant.availability === expected)
        ));
      } else if (filter["variants.availability"]?.$ne) {
        const expected = filter["variants.availability"].$ne;
        results = results.filter((product) => (
          !product.variants?.some((variant) => variant.availability === expected)
        ));
      }

      return results;
    });
  });

  t.mock.method(Product, "findById", async (id) => {
    calls.productFindById += 1;
    return products.get(String(id)) || null;
  });

  t.mock.method(Order, "find", (filter = {}) => createQuery(() => {
    return [...orders.values()].filter((order) => {
      return !filter.userId || String(order.userId) === String(filter.userId);
    });
  }));

  t.mock.method(Order, "findOne", (filter = {}) => createQuery(async () => {
    if (
      options.raceIdempotencyLookups
      && filter.idempotencyOwner
      && filter.idempotencyKey
      && initialIdempotencyLookups < 2
    ) {
      initialIdempotencyLookups += 1;
      const lookupNumber = initialIdempotencyLookups;

      if (lookupNumber === 2) releaseInitialIdempotencyLookups();
      await initialIdempotencyLookupBarrier;
      return null;
    }

    return [...orders.values()].find((order) => matchesFilter(order, filter)) || null;
  }));

  t.mock.method(Order.prototype, "save", async function saveOrder() {
    calls.orderSaves += 1;
    const duplicate = [...orders.values()].find((order) => (
      order.idempotencyOwner === this.idempotencyOwner
      && order.idempotencyKey === this.idempotencyKey
    ));

    if (duplicate) {
      const error = new Error("Duplicate idempotency key");
      error.code = 11000;
      throw error;
    }

    orders.set(String(this._id), this);
    return this;
  });

  return { users, carts, orders, products, calls };
}

function stubAdminModels(t) {
  const admins = new Map();
  const sessions = new Map();

  t.mock.method(Admin, "findOne", (filter = {}) => createQuery(() => {
    return [...admins.values()].find((admin) => matchesFilter(admin, filter)) || null;
  }));

  t.mock.method(Admin, "findById", (id) => createQuery(() => {
    return admins.get(String(id)) || null;
  }));

  t.mock.method(AdminSession, "findOne", (filter = {}) => createQuery(() => {
    return [...sessions.values()].find((session) => matchesFilter(session, filter)) || null;
  }));

  t.mock.method(AdminSession, "findOneAndUpdate", (filter = {}, update = {}) => {
    const session = [...sessions.values()].find((candidate) => (
      matchesFilter(candidate, filter)
    ));

    if (!session) {
      return Promise.resolve(null);
    }

    for (const [key, value] of Object.entries(update.$set || {})) {
      session.set(key, value);
    }

    return Promise.resolve(session);
  });

  t.mock.method(AdminSession.prototype, "save", async function saveAdminSession() {
    sessions.set(String(this.sessionId), this);
    return this;
  });

  return { admins, sessions };
}

function stubAdminDataModels(t) {
  const calls = {
    countUsers: 0,
    countOrders: 0,
    aggregateOrders: 0,
    findOrders: 0,
    findUsers: 0,
    updateOrderStatus: 0,
    updateManyOrders: 0,
  };

  t.mock.method(User, "countDocuments", async () => {
    calls.countUsers += 1;
    return 0;
  });

  t.mock.method(User, "find", () => {
    calls.findUsers += 1;
    return createQuery(() => []);
  });

  t.mock.method(Order, "countDocuments", async () => {
    calls.countOrders += 1;
    return 0;
  });

  t.mock.method(Order, "aggregate", async () => {
    calls.aggregateOrders += 1;
    return [];
  });

  t.mock.method(Order, "find", () => {
    calls.findOrders += 1;
    return createQuery(() => []);
  });

  t.mock.method(Order, "findByIdAndUpdate", () => {
    calls.updateOrderStatus += 1;
    return createQuery(() => null);
  });

  t.mock.method(Order, "updateMany", async () => {
    calls.updateManyOrders += 1;
    return { matchedCount: 0, modifiedCount: 0 };
  });

  return calls;
}

function stubCatalogModels(t) {
  t.mock.method(Product, "exists", async () => null);
  const calls = {
    getProducts: 0,
    getProductById: 0,
    getProductBySlug: 0,
    createProduct: 0,
    updateProduct: 0,
    deleteProduct: 0,
    getCategories: 0,
    getCategoryBySlug: 0,
    createCategory: 0,
    updateCategory: 0,
    deleteCategory: 0,
  };

  t.mock.method(Product, "find", () => {
    calls.getProducts += 1;
    return createQuery(() => []);
  });
  t.mock.method(Product, "findById", (id) => {
    calls.getProductById += 1;
    return createQuery(() => ({
      toObject: () => ({ _id: id, characteristics: {} }),
    }));
  });
  t.mock.method(Product, "findOne", ({ slug }) => {
    calls.getProductBySlug += 1;
    return createQuery(() => ({ slug }));
  });
  t.mock.method(Product.prototype, "save", async function saveProduct() {
    calls.createProduct += 1;
    return this;
  });
  t.mock.method(Product, "findByIdAndUpdate", (id, data) => {
    calls.updateProduct += 1;
    return createQuery(() => ({ _id: id, ...data }));
  });
  t.mock.method(Product, "findByIdAndDelete", (id) => {
    calls.deleteProduct += 1;
    return createQuery(() => ({ _id: id }));
  });

  t.mock.method(Category, "find", () => {
    calls.getCategories += 1;
    return createQuery(() => []);
  });
  t.mock.method(Category, "findOne", ({ slug }) => {
    calls.getCategoryBySlug += 1;
    return createQuery(() => ({ slug }));
  });
  t.mock.method(Category.prototype, "save", async function saveCategory() {
    calls.createCategory += 1;
    return this;
  });
  t.mock.method(Category, "findOneAndUpdate", (filter, data) => {
    calls.updateCategory += 1;
    return createQuery(() => ({ ...filter, ...data }));
  });
  t.mock.method(Category, "findOneAndDelete", (filter) => {
    calls.deleteCategory += 1;
    return createQuery(() => filter);
  });

  return calls;
}

module.exports = {
  stubAdminDataModels,
  stubAdminModels,
  stubCatalogModels,
  stubModels,
};
