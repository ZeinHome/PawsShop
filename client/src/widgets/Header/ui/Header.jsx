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

  return (
    <header className="header ">
      <div className="container">
        <Link href="/">
          <h1 className="header__logo">
            Лапки Shop
          </h1>
        </Link>

        <HeaderNav items={config} />

        <HeaderActions
          menuTriggerRef={menuTriggerRef}
          renderMobileMenu={({
            isMobile,
            themeAction,
            localeAction,
          }) => (
            <MobileMenu
              isOpen={
                modal.type === MODALS.MOBILE_MENU
              }
              isMobile={isMobile}
              onClose={closeModal}
              navItems={config}
              categoryMenu={mobileCategoryMenu}
              triggerRef={menuTriggerRef}
              themeAction={themeAction}
              localeAction={localeAction}
            />
          )}
        />
      </div>
    </header>
  );
};

export default Header;
