"use client";

import { useRef } from "react";
import Link from "next/link";

import {
  HeaderNav,
  HeaderActions,
  MobileMenu,
} from "../index";

import {
  MODALS,
  useModals,
  useTranslations,
  getHeaderConfig,
} from "@shared";

const Header = ({ mobileCategoryMenu }) => {
  const { t, locale } = useTranslations();
  const { modal, closeModal } = useModals();
  const menuTriggerRef = useRef(null);

  const config = getHeaderConfig(t, locale);
  const homeHref = `/${locale}`;

  const handleLogoNavigate = (event) => {
    if (window.location.pathname !== homeHref) return;

    event.preventDefault();
    if (window.location.hash || window.location.search) {
      window.history.replaceState(null, "", homeHref);
    }
    window.scrollTo({ top: 0, left: 0 });
  };

  return (
    <header className="header ">
      <div className="container">
        <Link href={homeHref} onNavigate={handleLogoNavigate}>
          <h1 className="header__logo">
            Лапки Shop
          </h1>
        </Link>

        <HeaderNav items={config} />

        <HeaderActions
          menuTriggerRef={menuTriggerRef}
          renderMobileMenu={({ isMobile, mobileActions }) => (
            <MobileMenu
              isOpen={
                modal.type === MODALS.MOBILE_MENU
              }
              isMobile={isMobile}
              onClose={closeModal}
              navItems={config}
              categoryMenu={mobileCategoryMenu}
              triggerRef={menuTriggerRef}
              actions={mobileActions}
            />
          )}
        />
      </div>
    </header>
  );
};

export default Header;
