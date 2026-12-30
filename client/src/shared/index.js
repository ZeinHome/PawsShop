// config
export { getHeaderConfig } from "./config/header/getHeaderConfig";
export { getCategoryMenuConfig } from "./config/catalog-menu/getCategoryMenuConfig";
export { getCatalogConfig } from "./config/catalog/getCatalogConfig";
export { getFooterConfig } from "./config/footer/getFooterConfig";
export { getCatalogBreadcrumbs } from "./config/getCatalogBreadcrumbs";
export { BREAKPOINTS } from "./config/BREAKPOINTS";
export {
  MODALS,
  AUTH_TABS,
} from "./config/modal/modals";

// Icon
export { default as SunIcon } from "./icons/SunIcon";
export { default as MoonIcon } from "./icons/MoonIcon";
export { default as SearchIcon } from "./icons/SearchIcon";
export { default as FavoriteIcon } from "./icons/FavoriteIcon";
export { default as UserIcon } from "./icons/UserIcon";
export { default as LocaleSwitcherIcon } from "./icons/LocaleSwitcherIcon";
export { default as UkFlagIcon } from "./icons/UkFlagIcon";
export { default as RuFlagIcon } from "./icons/RuFlagIcon";
export { default as ArrowIcon } from "./icons/ArrowIcon";
export { default as ArrowSwiperIcon } from "./icons/ArrowSwiperIcon";
export { default as DogIcon } from "./icons/catalog/DogIcon";
export { default as CatIcon } from "./icons/catalog/CatIcon";
export { default as FishIcon } from "./icons/catalog/FishIcon";
export { default as PondIcon } from "./icons/catalog/PondIcon";
export { default as SaleIcon } from "./icons/catalog/SaleIcon";
export { default as InstagramIcon } from "./icons/social-media/InstagramIcon";
export { default as FaceBookIcon } from "./icons/social-media/FaceBookIcon";
export { default as YouTubeIcon } from "./icons/social-media/YouTubeIcon";
export { default as BasketIcon } from "./icons/BasketIcon";
export { default as IconDeleteTrash } from "./icons/IconDeleteTrash";
export { default as IconPaw } from "./icons/IconPaw";

// footer
export { default as IconMail } from "./icons/footer/IconMail";
export { default as IconInfo } from "./icons/footer/IconInfo";
export { default as IconClock } from "./icons/footer/IconClock";
export { default as IconSupport } from "./icons/footer/IconSupport";
export { default as IconPhone } from "./icons/footer/IconPhone";
export { default as IconProfile } from "./icons/footer/IconProfile";
export { default as IconJoin } from "./icons/footer/IconJoin";

// icon

// lib
export {
  DEFAULT_THEME,
  getSystemTheme,
  applyTheme,
  saveTheme,
  getSavedTheme,
  toggleThemeValue,
} from "./lib/theme";

export {
  useLocaleSwitcher,
  useTranslations,
  useLocale,
  getTranslations,
} from "./lib/i18n";

export { updatePaginationPosition } from "./lib/swiper";

export { filterProducts } from "./lib/utils/filterProducts";
export { getLocalizedProducts } from "./lib/utils/getLocalizedProducts";

export {
  ModalsProvider,
  useModals,
} from "./lib/hooks/useModals";

// contexts
export {
  CartProvider,
  useCart,
} from "./contexts/CartContext";
export {
  ToastProvider,
  useToast,
} from "./contexts/ToastContext";
export {
  AuthProvider,
  useAuth,
} from "./contexts/AuthContext";
export {
  WishlistProvider,
  useWishlist,
} from "./contexts/WishlistContext";

// api
export { productsApi } from "./api/productsApi";
export { orderApi } from "./api/orderApi";
export { wishlistApi } from "./api/wishlistApi";

// ui

export {
  SwiperControls,
  SwiperButton,
  SwiperPagination,
} from "./ui/swiper";

export { default as SectionTitle } from "./ui/section-title/SectionTitle";
export { default as Breadcrumbs } from "./ui/breadcrumbs";
export { default as ProductCounter } from "./ui/ProductCounter/ProductCounter";
export { default as Loader } from "./ui/Loader";
export { default as PageLoader } from "./ui/PageLoader";
