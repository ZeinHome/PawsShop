import {
  SunIcon,
  MoonIcon,
  SearchIcon,
  FavoriteIcon,
  UserIcon,
  UkFlagIcon,
  BasketIcon,
} from "@shared";

export const getHeaderActions = ({ locale, onSearch, onCart, onWishlist, onAuth, onTheme, onLocale, isAuthenticated }) => {
  const CurrentLocaleIcon = locale === "uk" ? UkFlagIcon : null;

  const actions = [
    {
      type: "search",
      label: <SearchIcon className="icon" />,
      onClick: onSearch,
    },
    {
      type: "basket",
      label: <BasketIcon className="icon" />,
      onClick: onCart,
    },
  ];

  // Показываем wishlist только для авторизованных
  if (isAuthenticated) {
    actions.push({
      type: "wishlist",
      label: <FavoriteIcon className="icon" />,
      onClick: onWishlist,
    });
  }

  actions.push(
    {
      type: "profile",
      label: <UserIcon className="icon" />,
      onClick: onAuth,
    },
    {
      type: "theme",
      label: (
        <div className="theme-toggle">
          <SunIcon className="icon" />
          <MoonIcon className="icon" />
        </div>
      ),
      onClick: onTheme,
    },
    {
      type: "locale",
      label: (
        <div className="header__locale">
          {CurrentLocaleIcon && <CurrentLocaleIcon className="icon" />}
          <span className="header__locale-label">{locale.toUpperCase()}</span>
        </div>
      ),
      onClick: onLocale,
    }
  );

  return actions;
};
