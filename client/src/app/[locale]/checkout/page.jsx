"use client";

import { useEffect, useRef, useState } from "react";
import { Formik, Form, useFormikContext } from "formik";
import {
  checkoutSchema,
  getCheckoutValues,
  getShippingAddress,
} from "@features/checkout/model/checkoutForm";
import ContactFields from "@features/checkout/ui/ContactFields";
import { useRouter } from "next/navigation";
import { useAuth, useCart, orderApi, useToast, useTranslations, IconPaw } from "@shared";
import {
  getCartItemPriceDetails,
  getCartItemPriceKey,
  getCartTotalPrice,
} from "@shared/lib/cartPricing";
import OrderSummary from "@widgets/OrderSummary";
import PaymentMethods from "@features/checkout/ui/PaymentMethods";
import DeliveryMethods from "@features/checkout/ui/DeliveryMethods";
import "./checkout.scss";

const CHECKOUT_ATTEMPT_STORAGE_KEY = "paws-shop:checkout-attempt";
const CHECKOUT_ADDRESS_FIELDS = [
  "fullName",
  "phone",
  "email",
  "deliveryMethod",
  "city",
  "address",
  "postalCode",
  "comment",
];
const CHECKOUT_TOKEN_PATTERN = /^[a-f0-9]{64}$/;

const createCheckoutToken = () => {
  if (!globalThis.crypto?.getRandomValues) {
    throw new Error("Secure random generator is unavailable");
  }

  return Array.from(globalThis.crypto.getRandomValues(new Uint8Array(32)))
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
};

const createCheckoutFingerprint = async (orderData) => {
  if (!globalThis.crypto?.subtle?.digest) {
    throw new Error("Secure checkout fingerprinting is unavailable");
  }

  const items = orderData.items
    .map((item) => ({
      productId:
        typeof item.productId === "string"
          ? item.productId.toLowerCase()
          : (item.productId ?? null),
      sku:
        typeof item.variant?.sku === "string"
          ? item.variant.sku.trim()
          : (item.variant?.sku ?? null),
      quantity: item.quantity ?? null,
    }))
    .sort((left, right) => {
      const leftValue = JSON.stringify(left);
      const rightValue = JSON.stringify(right);
      return leftValue < rightValue ? -1 : leftValue > rightValue ? 1 : 0;
    });
  const shippingAddress = Object.fromEntries(
    CHECKOUT_ADDRESS_FIELDS.map((field) => {
      const value = orderData.shippingAddress?.[field];
      return [
        field,
        typeof value === "string" ? value.trim() : (value ?? null),
      ];
    }),
  );
  const payload = JSON.stringify({
    items,
    shippingAddress,
    paymentMethod:
      typeof orderData.paymentMethod === "string"
        ? orderData.paymentMethod.trim()
        : (orderData.paymentMethod ?? null),
  });
  const digest = await globalThis.crypto.subtle.digest(
    "SHA-256",
    new TextEncoder().encode(payload),
  );

  return Array.from(new Uint8Array(digest))
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
};

const loadCheckoutAttempt = () => {
  try {
    const stored = sessionStorage.getItem(CHECKOUT_ATTEMPT_STORAGE_KEY);
    if (!stored) return null;

    const attempt = JSON.parse(stored);
    if (
      typeof attempt.fingerprint === "string" &&
      CHECKOUT_TOKEN_PATTERN.test(attempt.idempotencyKey) &&
      CHECKOUT_TOKEN_PATTERN.test(attempt.guestOrderToken)
    ) {
      return attempt;
    }

    sessionStorage.removeItem(CHECKOUT_ATTEMPT_STORAGE_KEY);
  } catch (error) {}

  return null;
};

const saveCheckoutAttempt = (attempt) => {
  try {
    sessionStorage.setItem(
      CHECKOUT_ATTEMPT_STORAGE_KEY,
      JSON.stringify({
        fingerprint: attempt.fingerprint,
        idempotencyKey: attempt.idempotencyKey,
        guestOrderToken: attempt.guestOrderToken,
      }),
    );
  } catch (error) {}
};

const clearCheckoutAttempt = () => {
  try {
    sessionStorage.removeItem(CHECKOUT_ATTEMPT_STORAGE_KEY);
  } catch (error) {}
};

function FocusInvalidField() {
  const { isSubmitting, submitCount, isValid } = useFormikContext();
  const lastSubmit = useRef(0);
  useEffect(() => {
    if (isSubmitting || lastSubmit.current === submitCount) return;
    lastSubmit.current = submitCount;
    if (!isValid)
      document
        .querySelector('.checkout [aria-describedby$="-error"]:enabled')
        ?.focus();
  }, [isSubmitting, submitCount, isValid]);
  return null;
}

export default function CheckoutPage() {
  const router = useRouter();
  const { t, locale } = useTranslations();
  const { user, status } = useAuth();
  const { items, isCartLoading, completeCheckout, activeOwnerId } = useCart();
  const [orderPlaced, setOrderPlaced] = useState(false);
  const { showError, showWarning } = useToast();
  const [priceOverrides, setPriceOverrides] = useState({});
  const checkoutAttemptRef = useRef(null);

  const shipping = 0; // Безкоштовна доставка

  const handleSubmit = async (values) => {
    const checkoutOwnerId = activeOwnerId;

    try {
      // Подготовка данных заказа
      const orderData = {
        items: items.map((item) => {
          const { currentPrice } = getCartItemPriceDetails(
            item,
            priceOverrides,
          );
          return {
            productId: item.productId || item._id || item.id,
            title: item.name || item.title,
            price: currentPrice,
            quantity: item.quantity,
            image: item.image,
            category: item.category,
            variant: item.variant,
          };
        }),
        shippingAddress: getShippingAddress(values),
        paymentMethod: values.paymentMethod,
        total: getCartTotalPrice(items, priceOverrides) + shipping,
      };

      const fingerprint = await createCheckoutFingerprint(orderData);
      let checkoutAttempt = checkoutAttemptRef.current || loadCheckoutAttempt();

      if (!checkoutAttempt || checkoutAttempt.fingerprint !== fingerprint) {
        checkoutAttempt = {
          fingerprint,
          idempotencyKey: createCheckoutToken(),
          guestOrderToken: createCheckoutToken(),
        };
        saveCheckoutAttempt(checkoutAttempt);
      }

      checkoutAttemptRef.current = checkoutAttempt;

      // Отправка заказа на сервер
      const response = await orderApi.createOrder(orderData, {
        idempotencyKey: checkoutAttempt.idempotencyKey,
        guestOrderToken: checkoutAttempt.guestOrderToken,
      });

      const localCartStatus = completeCheckout({
        serverCart: response.cartCleanup?.cart,
        expectedItems: orderData.items,
        expectedOwnerId: checkoutOwnerId,
      });
      const checkoutStateApplied = [
        "server-cart-applied",
        "guest-cart-cleared",
      ].includes(localCartStatus);
      const cleanupNeedsAttention =
        ["conflict", "failed", "mismatch", "not-attempted"].includes(
          response.cartCleanup?.status,
        ) ||
        [
          "cart-changed",
          "not-cleared",
          "owner-changed",
          "server-cart-unavailable",
        ].includes(localCartStatus);

      if (cleanupNeedsAttention) {
        showWarning(t("checkout.cartWarning"));
      }

      if (checkoutStateApplied && !cleanupNeedsAttention) {
        checkoutAttemptRef.current = null;
        clearCheckoutAttempt();
      }

      // Перенаправление на страницу успеха с данными заказа
      setOrderPlaced(true);
      router.push(
        `/${locale}/order-success?orderId=${response.orderId}&total=${response.order.total}`,
      );
    } catch (error) {
      // Обработка различных типов ошибок
      if (error.response?.data?.code === "PRICE_CHANGED") {
        const quotes = error.response.data.priceQuotes;
        const nextPriceOverrides = {};
        let validQuotes =
          Array.isArray(quotes) && quotes.length === items.length;

        if (validQuotes) {
          for (const quote of quotes) {
            const key = getCartItemPriceKey({
              productId: quote.productId,
              variant: { sku: quote.sku },
            });
            if (
              !key ||
              !Number.isFinite(quote.currentPrice) ||
              (quote.oldPrice !== null && !Number.isFinite(quote.oldPrice))
            ) {
              validQuotes = false;
              break;
            }

            nextPriceOverrides[key] = {
              price: quote.currentPrice,
              salePrice: quote.oldPrice,
            };
          }
        }

        const allItemsQuoted =
          validQuotes &&
          items.every((item) => {
            const key = getCartItemPriceKey(item);
            return key && Object.hasOwn(nextPriceOverrides, key);
          });

        if (allItemsQuoted) {
          setPriceOverrides(nextPriceOverrides);
          showWarning(t("checkout.priceChanged"));
        } else {
          showError(t("checkout.priceFailed"));
        }
      } else if (error.authRefreshFailed || error.response?.status === 401) {
        showError(t("checkout.expired"));
        setTimeout(() => {
          router.push(`/${locale}/login`);
        }, 2000);
      } else if (error.response) {
        const status = error.response.status;
        const message = error.response.data?.message;

        if (status === 400) {
          showWarning(message || t("checkout.checkForm"));
        } else if (status >= 500) {
          showError(t("checkout.serverError"));
        } else {
          showError(message || t("checkout.failed"));
        }
      } else if (error.request) {
        // Ошибка соединения
        showError(t("checkout.connection"));
      } else {
        showError(t("checkout.failed"));
      }
    }
  };

  if (orderPlaced || (isCartLoading && !items.length)) {
    return (
      <div className="checkout container">
        <div className="checkout__empty" role="status">
          <IconPaw />
          <p>{t(orderPlaced ? "checkout.success" : "checkout.loading")}</p>
        </div>
      </div>
    );
  }

  if (!items.length) {
    return (
      <div className="checkout container">
        <div className="checkout__empty">
          <IconPaw />
          <h1 className="section-title">{t("checkout.empty")}</h1>
          <p>{t("checkout.emptyHint")}</p>
          <button
            type="button"
            className="checkout__submit"
            onClick={() => router.push(`/${locale}`)}
          >
            {t("checkout.continue")}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="checkout container">
      <h1 className="section-title">{t("checkout.title")}</h1>
      <Formik
        key={activeOwnerId}
        initialValues={getCheckoutValues(status === "authenticated" ? user : null)}
        validationSchema={checkoutSchema}
        onSubmit={handleSubmit}
      >
        {({ isSubmitting }) => (
          <Form className="checkout__content" noValidate>
            <FocusInvalidField />
            <fieldset className="checkout__main" disabled={isSubmitting}>
              <ContactFields />
              <DeliveryMethods />
              <PaymentMethods />
            </fieldset>
            <aside className="checkout__sidebar">
              <OrderSummary
                shipping={shipping}
                priceOverrides={priceOverrides}
              />
              <button
                type="submit"
                disabled={isSubmitting}
                className="checkout__submit"
              >
                {t(isSubmitting ? "checkout.submitting" : "checkout.submit")}
              </button>
            </aside>
          </Form>
        )}
      </Formik>
    </div>
  );
}
