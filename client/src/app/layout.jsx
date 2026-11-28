import { headers } from "next/headers";

import { ModalsProvider } from "@shared";
import { sofia, poppins } from "./fonts";
import "./styles/global.scss";

export default async function RootLayout({ children }) {
  const localeHeader = (await headers()).get(
    "x-pawsshop-locale",
  );
  const lang = localeHeader === "ru" ? "ru" : "uk";

  return (
    <html
      lang={lang}
      className={`${sofia.variable} ${poppins.variable} u-smooth-scroll`}
    >
      <body className="u-smooth-scroll layout">
        <ModalsProvider>{children}</ModalsProvider>
      </body>
    </html>
  );
}
