"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { getAdminSession, logoutAdmin } from "@/lib/api";
import { useAdminAuth } from "@/components/AuthProvider";

import {
  PawPrint,
  LayoutDashboard,
  Package,
  Folders,
  ShoppingBag,
  Users,
  Menu,
  X,
  LogOut,
  Plus,
} from "lucide-react";
import * as Dialog from "@radix-ui/react-dialog";

const routes = [
  ["/", "Обзор", LayoutDashboard],
  ["/orders", "Заказы", ShoppingBag],
  ["/products", "Товары", Package],
  ["/categories", "Категории", Folders],
  ["/users", "Пользователи", Users],
];
export function Brand() {
  return (
    <span className="brand">
      <PawPrint />
      PawsShop
    </span>
  );
}

function Navigation({ close }) {
  const pathname = usePathname();
  const router = useRouter();
  const { admin, status, markLoggedOut } = useAdminAuth();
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
        setLogoutError(
          "Не удалось выйти: административная сессия всё ещё активна.",
        );
      } catch (sessionError) {
        if (
          sessionError.response?.status === 401 ||
          sessionError.response?.status === 403
        ) {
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

  return (
    <>
      <div className="flex items-center justify-between">
        <Link href="/" onClick={close}>
          <Brand />
        </Link>
        {close && (
          <Dialog.Close className="icon-btn" aria-label="Закрыть меню">
            <X />
          </Dialog.Close>
        )}
      </div>
      <nav aria-label="Разделы магазина">
        {routes.map(([href, name, Icon]) => {
          const active = pathname === href || pathname.startsWith(href + "/");
          return (
            <Link
              key={href}
              href={href}
              aria-current={active ? "page" : undefined}
              onClick={close}
            >
              <Icon />
              {name}
            </Link>
          );
        })}
      </nav>
      <Link className="btn rail-add" href="/products/create" onClick={close}>
        <Plus />
        Создать товар
      </Link>
      <footer className="mt-auto pt-8">
        {logoutError && (
          <p role="alert" className="mb-3 text-red-200">
            {logoutError}
          </p>
        )}
        {status === "authenticated" && (
          <div className="flex items-center justify-between gap-2 border-t border-white/20 pt-4">
            <div className="min-w-0">
              <strong className="block truncate">
                {admin?.login || "Администратор"}
              </strong>
              <span className="text-xs text-[#b7ccc8]">
                Управление магазином
              </span>
            </div>
            <button
              type="button"
              className="icon-btn"
              aria-label="Выйти"
              title="Выйти"
              disabled={isLoggingOut}
              onClick={handleLogout}
            >
              <LogOut />
            </button>
          </div>
        )}
      </footer>
    </>
  );
}

export default function Sidebar() {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  if (path === "/login") return null;
  return (
    <div className="shell">
      <a className="skip" href="#main">
        К содержимому
      </a>
      <aside className="rail">
        <Navigation />
      </aside>
      <div className="mobile-bar">
        <Brand />
        <Dialog.Root open={open} onOpenChange={setOpen}>
          <Dialog.Trigger aria-label="Открыть меню" className="icon-btn">
            <Menu />
          </Dialog.Trigger>
          <Dialog.Portal>
            <Dialog.Overlay className="overlay" />
            <Dialog.Content
              className="rail drawer"
              aria-describedby={undefined}
            >
              <Dialog.Title className="sr-only">Меню</Dialog.Title>
              <Navigation close={() => setOpen(false)} />
            </Dialog.Content>
          </Dialog.Portal>
        </Dialog.Root>
      </div>
    </div>
  );
}
