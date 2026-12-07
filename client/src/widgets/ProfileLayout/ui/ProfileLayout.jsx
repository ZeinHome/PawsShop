"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth, useLocale } from "@shared";
import { useAuthActions } from "@features/authentication";
import "./ProfileLayout.scss";

const ProfileLayout = ({ children, user }) => {
  const pathname = usePathname();
  const locale = useLocale();
  const { logout } = useAuthActions();
  const { logoutPending } = useAuth();

  const menuItems = [
    {
      label: "Профиль",
      href: `/${locale}/profile`,
      icon: "👤",
    },
    {
      label: "Мои заказы",
      href: `/${locale}/profile/orders`,
      icon: "📦",
    },
  ];

  const handleLogout = async () => {
    try {
      await logout();
    } catch (error) {
      console.error("Logout error:", error);
    }
  };

  return (
    <div className="profile-layout">
      <aside className="profile-sidebar">
        <div className="profile-sidebar__user">
          <div className="profile-sidebar__avatar">
            {user?.firstName?.charAt(0).toUpperCase()}
          </div>
          <div className="profile-sidebar__info">
            <div className="profile-sidebar__name">
              {user?.firstName} {user?.lastName}
            </div>
            <div className="profile-sidebar__email">{user?.email}</div>
          </div>
        </div>

        <nav className="profile-sidebar__nav">
          {menuItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`profile-sidebar__link ${
                pathname === item.href ? "profile-sidebar__link--active" : ""
              }`}
            >
              <span className="profile-sidebar__icon">{item.icon}</span>
              <span>{item.label}</span>
            </Link>
          ))}
        </nav>

        <button
          onClick={handleLogout}
          disabled={logoutPending}
          className="profile-sidebar__logout"
        >
          <span className="profile-sidebar__icon">🚪</span>
          <span>{logoutPending ? "Выход..." : "Выйти"}</span>
        </button>
      </aside>

      <main className="profile-content">{children}</main>
    </div>
  );
};

export default ProfileLayout;
