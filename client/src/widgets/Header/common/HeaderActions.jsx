"use client";

import { useRouter } from "next/navigation";
import { useLocaleSwitcher, useTranslations, useModals, useAuth } from "@shared";
import { useTheme } from "../hooks/useTheme";
import { getHeaderActions } from "../config/actions";

export const HeaderActions = () => {
  const router = useRouter();
  const { switchLocale } = useLocaleSwitcher();
  const { locale } = useTranslations();
  const { setIsModalOpen } = useModals();
  const { toggleTheme } = useTheme();
  const { user } = useAuth();

  const handleAuthClick = () => {
    if (user) {
      // Если авторизован - переход в профиль
      router.push(`/${locale}/profile`);
    } else {
      // Если не авторизован - открыть модалку
      setIsModalOpen("auth");
    }
  };

  const actions = getHeaderActions({
    locale,
    onSearch: () => setIsModalOpen("search"),
    onCart: () => setIsModalOpen("cart"),
    onWishlist: () => router.push(`/${locale}/wishlist`),
    onAuth: handleAuthClick,
    onTheme: toggleTheme,
    onLocale: switchLocale,
    isAuthenticated: !!user, // Передаём статус авторизации
  });

  return (
    <ul className="header__actions">
      {actions.map((action, index) => (
        <li
          key={index}
          className={`header__action header__action--${action.type}`}
          onClick={action.onClick}
        >
          {action.label}
        </li>
      ))}
    </ul>
  );
};
