"use client";

import { useState, useEffect } from "react";

import {
  SunIcon,
  MoonIcon,
  SearchIcon,
  FavoriteIcon,
  UserIcon,
  UkFlagIcon,
  applyTheme,
  saveTheme,
  getSavedTheme,
  toggleThemeValue,
  useLocaleSwitcher,
  useTranslations,
  useModals,
} from "@shared";

export const HeaderActions = () => {
  const [theme, setTheme] = useState("system");
  const { switchLocale } = useLocaleSwitcher();
  const { locale } = useTranslations();
  const { setIsModalOpen } = useModals();

  const CurrentLocaleIcon =
    locale === "uk" ? UkFlagIcon : null;

  useEffect(() => {
    const savedTheme = getSavedTheme();
    setTheme(savedTheme);
    applyTheme(savedTheme);
  }, []);

  const handleToggleTheme = () => {
    const newTheme = toggleThemeValue(theme);

    setTheme(newTheme);
    applyTheme(newTheme);
    saveTheme(newTheme);
  };

  const actions = [
    {
      type: "search",
      label: <SearchIcon className="icon" />,
      onClick: () => setIsModalOpen("search"),
    },
    {
      type: "wishlist",
      label: <FavoriteIcon className="icon" />,
    },
    {
      type: "profile",
      label: <UserIcon className="icon" />,
      onClick: () => setIsModalOpen("auth"),
    },
    {
      type: "theme",
      label: (
        <div className="theme-toggle">
          <SunIcon className="icon" />
          <MoonIcon className="icon" />
        </div>
      ),
      onClick: handleToggleTheme,
    },
    {
      type: "locale",
      label: (
        <div className="header__locale">
          {CurrentLocaleIcon && (
            <CurrentLocaleIcon className="icon" />
          )}
          <span className="header__locale-label">
            {locale.toUpperCase()}
          </span>
        </div>
      ),
      onClick: switchLocale,
    },
  ];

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
