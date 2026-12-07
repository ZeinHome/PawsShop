import assert from "node:assert/strict";
import { test } from "node:test";
import {
  completeAuthenticatedSession,
  createAuthRequestSequence,
  registerAndAuthenticate,
} from "../src/features/authentication/lib/authSession.js";

const user = {
  id: "user-1",
  email: "customer@example.com",
};

const cart = [{
  productId: "product-1",
  quantity: 1,
  variant: { sku: "sku-1" },
}];

test("successful registration authenticates the returned user and merges guest cart", async () => {
  const sequence = createAuthRequestSequence();
  const initialCheckAuth = sequence.next();
  const state = { user: null, status: "anonymous" };
  let mergedCart;
  let modalClosed = false;

  await registerAndAuthenticate(
    async (data) => {
      assert.deepEqual(data, {
        email: user.email,
        password: "password",
      });
      return { user, cart };
    },
    {
      email: user.email,
      password: "password",
      confirmPassword: "password",
    },
    {
      setAuthenticatedUser: (authenticatedUser) => {
        sequence.invalidate();
        state.user = authenticatedUser;
        state.status = "authenticated";
      },
      mergeGuestCart: async (targetUser, baseCart) => {
        mergedCart = { targetUser, baseCart };
        return { status: "synced", cart: baseCart };
      },
      closeModal: () => {
        modalClosed = true;
      },
    },
  );

  if (sequence.isCurrent(initialCheckAuth)) {
    state.user = null;
    state.status = "anonymous";
  }

  assert.equal(state.user, user);
  assert.equal(state.status, "authenticated");
  assert.deepEqual(mergedCart, { targetUser: user, baseCart: cart });
  assert.equal(modalClosed, true);
});

test("a stale checkAuth 401 cannot override registration", async () => {
  const sequence = createAuthRequestSequence();
  const staleRequest = sequence.next();
  let status = "checking";

  await completeAuthenticatedSession(
    { user },
    {
      setAuthenticatedUser: () => {
        sequence.invalidate();
        status = "authenticated";
      },
      mergeGuestCart: async () => ({ status: "empty", cart: [] }),
      closeModal: () => {},
    },
  );

  if (sequence.isCurrent(staleRequest)) {
    status = "anonymous";
  }

  assert.equal(status, "authenticated");
});

test("failed registration does not authenticate or close the modal", async () => {
  let authenticated = false;
  let modalClosed = false;

  await assert.rejects(
    registerAndAuthenticate(
      async () => {
        throw new Error("registration failed");
      },
      {
        email: user.email,
        password: "password",
        confirmPassword: "password",
      },
      {
        setAuthenticatedUser: () => {
          authenticated = true;
        },
        mergeGuestCart: async () => {},
        closeModal: () => {
          modalClosed = true;
        },
      },
    ),
    /registration failed/,
  );

  assert.equal(authenticated, false);
  assert.equal(modalClosed, false);
});

test("an invalid registration response does not authenticate", async () => {
  let authenticated = false;

  await assert.rejects(
    completeAuthenticatedSession(
      { message: "Registration successful" },
      {
        setAuthenticatedUser: () => {
          authenticated = true;
        },
        mergeGuestCart: async () => {},
        closeModal: () => {},
      },
    ),
    /не содержит пользователя/,
  );

  assert.equal(authenticated, false);
});
