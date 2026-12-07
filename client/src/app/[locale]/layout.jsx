import CategoryMenu from "@widgets/CategoryMenu";
import Header from "@widgets/Header";
import Footer from "@widgets/Footer";
import { Cart } from "@widgets/Cart";
import { CartProvider, ToastProvider, AuthProvider, PageLoader, WishlistProvider } from "@shared";
import { AuthModal } from "@features/authentication";
import { SearchModal } from "@features/search";

export default function LocaleLayout({ children }) {
  return (
    <AuthProvider>
      <ToastProvider>
        <WishlistProvider>
          <CartProvider>
            <PageLoader />
            <Header
              mobileCategoryMenu={
                <CategoryMenu variant="mobile" />
              }
            />

            <main>{children}</main>

            <Footer />

            <AuthModal />
            <SearchModal />
            <Cart />
          </CartProvider>
        </WishlistProvider>
      </ToastProvider>
    </AuthProvider>
  );
}
