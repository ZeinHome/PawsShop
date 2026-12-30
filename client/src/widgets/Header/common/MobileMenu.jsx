"use client";

import {
  cloneElement,
  isValidElement,
  useEffect,
  useRef,
} from "react";

import Link from "next/link";

import { useModals, useTranslations } from "@shared";
import IconCloseButton from "@shared/icons/IconCloseButton";

export const MobileMenu = ({
  isOpen,
  isMobile,
  onClose,
  navItems,
  categoryMenu,
  triggerRef,
  actions,
}) => {
  const { t } = useTranslations();
  const menuRef = useRef(null);
  const wasOpenRef = useRef(false);

  const { registerModalRef, clearModalRef } =
    useModals();

  const categoryMenuContent = isValidElement(
    categoryMenu,
  )
    ? cloneElement(categoryMenu, {
        onNavigate: onClose,
      })
    : categoryMenu;

  useEffect(() => {
    if (isOpen) {
      registerModalRef(menuRef.current);
      wasOpenRef.current = true;
      menuRef.current
        ?.querySelector("button, a[href]")
        ?.focus();
    } else {
      clearModalRef();

      if (wasOpenRef.current) {
        wasOpenRef.current = false;
        triggerRef?.current?.focus();
      }
    }

    return clearModalRef;
  }, [
    isOpen,
    registerModalRef,
    clearModalRef,
    triggerRef,
  ]);

  const handleNavClick = () => {
    onClose();
  };

  const handleKeyDown = (event) => {
    if (event.key !== "Tab") {
      return;
    }

    const focusableElements =
      menuRef.current?.querySelectorAll(
        'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])',
      );
    const firstElement = focusableElements?.[0];
    const lastElement =
      focusableElements?.[
        focusableElements.length - 1
      ];

    if (!firstElement || !lastElement) {
      event.preventDefault();
      menuRef.current?.focus();
      return;
    }

    if (
      event.shiftKey &&
      document.activeElement === firstElement
    ) {
      event.preventDefault();
      lastElement.focus();
    } else if (
      !event.shiftKey &&
      document.activeElement === lastElement
    ) {
      event.preventDefault();
      firstElement.focus();
    } else if (
      !menuRef.current?.contains(
        document.activeElement,
      )
    ) {
      event.preventDefault();
      (event.shiftKey
        ? lastElement
        : firstElement
      ).focus();
    }
  };

  return (
    <>
      {isOpen && (
        <div
          className="mobile-menu__overlay"
          aria-hidden="true"
          onClick={onClose}
        />
      )}

      <div
        id="mobile-menu"
        ref={menuRef}
        role="dialog"
        aria-label="Меню"
        aria-modal={isOpen || undefined}
        aria-hidden={!isOpen}
        inert={!isOpen}
        tabIndex={-1}
        className={`mobile-menu ${
          isOpen ? "mobile-menu--open" : ""
        }`}
        onKeyDown={
          isOpen ? handleKeyDown : undefined
        }
      >
        <div className="mobile-menu__header">
          <h2 className="mobile-menu__title">
            Меню
          </h2>

          <button
            className="mobile-menu__close"
            type="button"
            aria-label="Закрыть меню"
            onClick={onClose}
          >
            <IconCloseButton />
          </button>
        </div>

        <nav className="mobile-menu__nav">
          <ul className="mobile-menu__list">
            {navItems.map(
              ({ key, label, href }) => (
                <li
                  key={key}
                  className="mobile-menu__item"
                >
                  <Link
                    href={href}
                    onClick={handleNavClick}
                  >
                    {label}
                  </Link>
                </li>
              ),
            )}
          </ul>
        </nav>

        {isMobile && isOpen && categoryMenuContent}

        {isMobile && (
          <div className="mobile-menu__actions">
            {actions.map((action) => {
              const label = t(`header.actions.${action.type}`);
              return (
                <button
                  key={action.type}
                  type="button"
                  className={`header__action header__action--${action.type} mobile-menu__action`}
                  aria-label={action.count > 0 ? `${label} (${action.count})` : label}
                  onClick={() => {
                    if (action.type === "wishlist") onClose();
                    action.onClick();
                  }}
                >
                  {action.label}
                  {action.count > 0 && (
                    <span className="header__action-badge">
                      {action.count}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        )}
      </div>
    </>
  );
};
