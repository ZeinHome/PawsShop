"use client";

import { useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  useAuth,
  useTranslations,
  IconPaw,
  UserIcon,
  BasketIcon,
  FavoriteIcon,
} from "@shared";
import { useAuthActions } from "@features/authentication";

function LockIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <rect x="4" y="10" width="16" height="12" rx="3" />
      <rect x="7" y="2" width="10" height="16" rx="5" clipPath="inset(0 0 50%)" />
      <circle cx="12" cy="16" r="1" />
    </svg>
  );
}

function ProfileNavigation({ user }) {
  const pathname = usePathname();
  const { locale, t } = useTranslations();
  const { logout } = useAuthActions();
  const { logoutPending } = useAuth();
  const links = [
    ["profile", "account.profile", UserIcon],
    ["profile/orders", "account.orders", BasketIcon],
    ["wishlist", "header.actions.wishlist", FavoriteIcon],
    ["profile/password", "auth.change.title", LockIcon],
  ];
  const initials = [user.firstName, user.lastName]
    .map((name) => name?.trim().charAt(0))
    .join("")
    .toUpperCase();

  return (
    <aside className="profile-nav">
      <div className="profile-nav__identity">
        <span className="profile-nav__paw" aria-hidden="true">
          <IconPaw />
        </span>
        <span className="profile-nav__initials" aria-hidden="true">
          {initials || <UserIcon />}
        </span>
        <div className="profile-nav__person">
          <strong>
            {user.firstName} {user.lastName}
          </strong>
          <span title={user.email}>{user.email}</span>
        </div>
      </div>
      <nav aria-label={t("footer.account")}>
        {links.map(([path, label, Icon]) => {
          const href = `/${locale}/${path}`;
          return (
            <Link
              key={path}
              href={href}
              aria-current={pathname === href ? "page" : undefined}
            >
              <span aria-hidden="true">
                <Icon />
              </span>
              {t(label)}
            </Link>
          );
        })}
      </nav>
      <button
        className="profile-nav__logout"
        type="button"
        onClick={logout}
        disabled={logoutPending}
        aria-label={t("account.logout")}
        title={t("account.logout")}
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M10 4H5a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h5M9 12h12m-5-5 5 5-5 5" />
        </svg>
        <span>{t("account.logout")}</span>
      </button>
    </aside>
  );
}

export default function ProfileLayout({ children }) {
  const { user, loading, status, checkAuth, logoutPending } = useAuth();
  const { t, locale } = useTranslations();
  const router = useRouter();

  useEffect(() => {
    if (status === "anonymous" && !logoutPending) router.replace(`/${locale}`);
  }, [status, logoutPending, locale, router]);

  return (
    <div className="profile-page container">
      <h1 className="section-title">{t("footer.account")}</h1>
      {loading ? (
        <div className="profile-loading" role="status">
          {t("account.loading")}
        </div>
      ) : status === "unavailable" ? (
        <div className="profile-panel" role="alert">
          <p>{t("account.loadFailed")}</p>
          <button type="button" className="profile-action" onClick={checkAuth}>
            {t("categoryMenu.retryLoadingCategories")}
          </button>
        </div>
      ) : user ? (
        <div className="profile-layout" key={user._id || user.id}>
          <ProfileNavigation user={user} />
          <div className="profile-content">{children}</div>
        </div>
      ) : null}
    </div>
  );
}
