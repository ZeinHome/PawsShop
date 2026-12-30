import "./globals.css";
import AuthProvider from "@/components/AuthProvider";
import Sidebar from "@/components/Sidebar";

export const metadata = {
  title: "PawsShop · Управление магазином",
  robots: { index: false, follow: false },
};

export default function RootLayout({ children }) {
  return (
    <html lang="ru">
      <body>
        <AuthProvider>
          <Sidebar />
          <main id="main">{children}</main>
        </AuthProvider>
      </body>
    </html>
  );
}
