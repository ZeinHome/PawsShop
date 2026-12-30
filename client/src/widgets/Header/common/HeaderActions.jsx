"use client";

import { useRouter } from "next/navigation";

import {
  useLocaleSwitcher,
  useTranslations,
  useModals,
  useAuth,
  useCart,
  useWishlist,
  MODALS,
  AUTH_TABS,
} from "@shared";

import { useTheme } from "../hooks/useTheme";
import { useIsMobile } from "../hooks/useMediaQuery";
import { getHeaderActions } from "../config/actions";

export const HeaderActions = ({
  menuTriggerRef,
  renderMobileMenu,
}) => {
  const router = useRouter();

  const { locale } = useTranslations();
  const { switchLocale } = useLocaleSwitcher();

  const { modal, openModal, closeModal } =
    useModals();

  const { toggleTheme } = useTheme();

  const { user } = useAuth();

  const { getTotalItems: getCartTotal } =
    useCart();

  const { getTotalItems: getWishlistTotal } =
    useWishlist();

  const isMobile = useIsMobile();

  const handleAuthClick = () => {
    if (user) {
      router.push(`/${locale}/profile`);
      return;
    }

    openModal(MODALS.AUTH, {
      tab: AUTH_TABS.LOGIN,
    });
  };

  const actions = getHeaderActions({
    locale,

    onSearch: () => openModal(MODALS.SEARCH),

    onCart: () => openModal(MODALS.CART),

    onWishlist: () =>
      router.push(`/${locale}/wishlist`),

    onAuth: handleAuthClick,

    onTheme: toggleTheme,

    onLocale: switchLocale,

    isAuthenticated: !!user,

    cartCount: getCartTotal(),

    wishlistCount: getWishlistTotal(),
  });

  const themeAction = actions.find(
    (action) => action.type === "theme",
  );
  const localeAction = actions.find(
    (action) => action.type === "locale",
  );

  const wishlistAction = actions.find(
    (action) => action.type === "wishlist",
  );

  return (
    <>
      <ul className="header__actions">
        {actions
          .filter(
            (action) =>
              ![
                "theme",
                "locale",
                "wishlist",
              ].includes(action.type),
          )
          .map((action) => (
            <li
              key={action.type}
              className={`header__action header__action--${action.type}`}
              onClick={action.onClick}
            >
              {action.label}

              {action.count > 0 && (
                <span className="header__action-badge">
                  {action.count}
                </span>
              )}
            </li>
          ))}

        {!isMobile && (
          <>
            {wishlistAction && (
              <li
                className="header__action header__action--wishlist"
                onClick={wishlistAction.onClick}
              >
                {wishlistAction.label}
                {wishlistAction.count > 0 && (
                  <span className="header__action-badge">
                    {wishlistAction.count}
                  </span>
                )}
              </li>
            )}

            <li
              className="header__action header__action--theme"
              onClick={themeAction.onClick}
            >
              {themeAction.label}
            </li>

            <li
              className="header__action header__action--locale"
              onClick={localeAction.onClick}
            >
              {localeAction.label}
            </li>
          </>
        )}

        {isMobile && (
          <li className="header__action header__action--burger">
            <button
              ref={menuTriggerRef}
              type="button"
              aria-label={
                modal.type === MODALS.MOBILE_MENU
                  ? "Закрыть меню"
                  : "Открыть меню"
              }
              aria-expanded={
                modal.type === MODALS.MOBILE_MENU
              }
              aria-controls="mobile-menu"
              onClick={() =>
                modal.type === MODALS.MOBILE_MENU
                  ? closeModal()
                  : openModal(MODALS.MOBILE_MENU)
              }
            >
              <svg
                width="24"
                height="24"
                viewBox="0 0 24 24"
                fill="none"
              >
                <path
                  d="M3 12H21M3 6H21M3 18H21"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>
          </li>
        )}
      </ul>

      {renderMobileMenu?.({
        isMobile,
        mobileActions: [localeAction, themeAction, wishlistAction].filter(Boolean),
      })}
    </>
  );
};
