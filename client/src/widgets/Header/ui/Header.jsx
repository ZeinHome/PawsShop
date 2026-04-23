"use client";

import Link from "next/link";
import {
  HeaderNav,
  HeaderActions,
} from "../index";
import {
  useTranslations,
  getHeaderConfig,
} from "@shared";

const Header = () => {
  const { t, locale } = useTranslations();
  const config = getHeaderConfig(t, locale);
  return (
    <header className="header">
      <div className="container">
        <Link href="/">
          <h1 className="header__logo">
            Лапки Shop
          </h1>
        </Link>

        <HeaderNav items={config} />
        <HeaderActions />
      </div>
    </header>
  );
};

export default Header;
