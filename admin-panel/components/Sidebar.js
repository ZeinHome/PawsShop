"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { getAdminSession, logoutAdmin } from "@/lib/api";
import { useAdminAuth } from "@/components/AuthProvider";

export default function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { status, markLoggedOut } = useAdminAuth();
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [logoutError, setLogoutError] = useState("");

  const handleLogout = async () => {
    if (isLoggingOut) {
      return;
    }

    setIsLoggingOut(true);
    setLogoutError("");

    try {
      await logoutAdmin();
      markLoggedOut();
      router.replace("/login");
    } catch {
      try {
        await getAdminSession();
        setLogoutError("Не удалось выйти: административная сессия всё ещё активна.");
      } catch (sessionError) {
        if (sessionError.response?.status === 401 || sessionError.response?.status === 403) {
          markLoggedOut();
          router.replace("/login");
          return;
        }

        setLogoutError(
          "Не удалось подтвердить состояние сессии. Проверьте соединение и попробуйте снова.",
        );
      }
    } finally {
      setIsLoggingOut(false);
    }
  };

  const isActive = (path) => pathname === path;

  const menuItems = [
    {
      name: "Главная",
      path: "/",
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
        </svg>
      ),
    },
    {
      name: "Товары",
      path: "/products",
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
        </svg>
      ),
    },
    {
      name: "Категории",
      path: "/categories",
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
        </svg>
      ),
    },
    {
      name: "Заказы",
      path: "/orders",
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
        </svg>
      ),
    },
    {
      name: "Пользователи",
      path: "/users",
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
        </svg>
      ),
    },
  ];

  const quickActions = [
    {
      name: "Создать товар",
      path: "/products/create",
      color: "bg-blue-600 hover:bg-blue-700",
    },
    {
      name: "Все товары",
      path: "/products",
      color: "bg-gray-600 hover:bg-gray-700",
    },
    {
      name: "Все категории",
      path: "/categories",
      color: "bg-gray-600 hover:bg-gray-700",
    },
  ];

  if (pathname === "/login") {
    return null;
  }

  return (
    <aside className="fixed left-0 top-0 h-screen w-64 bg-gray-900 text-white flex flex-col">
      {/* Логотип */}
      <div className="p-6 border-b border-gray-700">
        <Link href="/" className="flex items-center gap-2">
          <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center">
            <span className="text-xl font-bold">PS</span>
          </div>
          <div>
            <h1 className="text-lg font-bold">PawsShoop</h1>
            <p className="text-xs text-gray-400">Админ-панель</p>
          </div>
        </Link>
      </div>

      {/* Навигация */}
      <nav className="flex-1 p-4 overflow-y-auto">
        <div className="space-y-1">
          {menuItems.map((item) => (
            <Link
              key={item.path}
              href={item.path}
              className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                isActive(item.path)
                  ? "bg-blue-600 text-white"
                  : "text-gray-300 hover:bg-gray-800 hover:text-white"
              }`}
            >
              {item.icon}
              <span className="font-medium">{item.name}</span>
            </Link>
          ))}
        </div>

        {/* Быстрые действия */}
        <div className="mt-8">
          <h3 className="px-4 text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">
            Быстрые действия
          </h3>
          <div className="space-y-2">
            {quickActions.map((action) => (
              <Link
                key={action.path}
                href={action.path}
                className={`block px-4 py-2 rounded-lg text-sm font-medium text-white transition-colors ${action.color}`}
              >
                {action.name}
              </Link>
            ))}
          </div>
        </div>
      </nav>

      {/* Футер */}
      <div className="p-4 border-t border-gray-700">
        {pathname !== "/login" && status === "authenticated" && (
          <div className="mb-4">
            {logoutError && (
              <p className="mb-2 text-sm text-red-300" role="alert">
                {logoutError}
              </p>
            )}
            <button
              type="button"
              onClick={handleLogout}
              disabled={isLoggingOut}
              className="w-full rounded-lg px-4 py-2 text-left text-sm font-medium text-gray-300 transition-colors hover:bg-gray-800 hover:text-white disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isLoggingOut ? "Выход..." : "Выйти"}
            </button>
          </div>
        )}
        <p className="text-xs text-gray-400 text-center">
          © 2026 PawsShoop
        </p>
      </div>
    </aside>
  );
}
