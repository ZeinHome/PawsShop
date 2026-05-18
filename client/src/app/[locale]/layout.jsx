import "../styles/global.scss";
import { sofia, poppins } from "../fonts";

import Header from "@widgets/Header";
import Footer from "@widgets/Footer";
import { Cart } from "@widgets/Cart";
import { ModalsProvider, CartProvider, ToastProvider, AuthProvider, PageLoader } from "@shared";
import { AuthModal } from "@features/authentication";
import { SearchModal } from "@features/search";

export default async function Layout({
  children,
  params,
}) {
  const { locale = "uk" } = await params;

  return (
    <html
      lang={locale}
      className={`${sofia.variable} ${poppins.variable} u-smooth-scroll`}
    >
      <body className="u-smooth-scroll layout">
        <AuthProvider>
          <ToastProvider>
            <CartProvider>
              <ModalsProvider>
                <PageLoader />
                <Header />

                <main>{children}</main>

                <Footer />

                <AuthModal />
                <SearchModal />
                <Cart />
              </ModalsProvider>
            </CartProvider>
          </ToastProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
