"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useLocale, useAuth } from "@shared";
import "./ProfileLayout.scss";

const ProfileLayout = ({ children, user }) => {
  const pathname = usePathname();
  const router = useRouter();
  const locale = useLocale();
  const { logout } = useAuth();
  const [isLoggingOut, setIsLoggingOut] = useState(false);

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
      setIsLoggingOut(true);
      await logout();
      router.push(`/${locale}`);
    } catch (error) {
      console.error("Logout error:", error);
    } finally {
      setIsLoggingOut(false);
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
          disabled={isLoggingOut}
          className="profile-sidebar__logout"
        >
          <span className="profile-sidebar__icon">🚪</span>
          <span>{isLoggingOut ? "Выход..." : "Выйти"}</span>
        </button>
      </aside>

      <main className="profile-content">{children}</main>
    </div>
  );
};

export default ProfileLayout;
