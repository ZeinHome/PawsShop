import { headers } from "next/headers";

import { DEFAULT_THEME, ModalsProvider } from "@shared";
import { sofia, poppins } from "./fonts";
import "./styles/global.scss";

// Восстанавливаем выбор до первой отрисовки. Без доступа к хранилищу остаётся тема из HTML.
const restoreTheme = `
  try {
    const theme = localStorage.getItem("theme");
    if (theme === "light" || theme === "dark") {
      document.documentElement.dataset.theme = theme;
    } else if (theme === "system") {
      document.documentElement.dataset.theme =
        matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
    }
  } catch {}
`;

export default async function RootLayout({ children }) {
  const localeHeader = (await headers()).get(
    "x-pawsshop-locale",
  );
  const lang = localeHeader === "ru" ? "ru" : "uk";

  return (
    <html
      lang={lang}
      data-theme={DEFAULT_THEME}
      suppressHydrationWarning
      className={`${sofia.variable} ${poppins.variable} u-smooth-scroll`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: restoreTheme }} />
      </head>
      <body className="u-smooth-scroll layout">
        <ModalsProvider>{children}</ModalsProvider>
      </body>
    </html>
  );
}
