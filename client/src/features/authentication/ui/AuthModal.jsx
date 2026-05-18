"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useModals, useAuth } from "@shared";
import LoginForm from "./LoginForm";
import RegisterForm from "./RegisterForm";
import RestorePasswordForm from "./RestorePasswordForm";

const AuthModal = () => {
  const router = useRouter();
  const {
    isModalOpen,
    setIsModalOpen,
    registerModalRef,
  } = useModals();
  const { checkAuth } = useAuth();
  const [activeForm, setActiveForm] =
    useState("login");

  if (isModalOpen !== "auth") return null;

  const handleClose = () => {
    setIsModalOpen(null);
    setActiveForm("login");
  };

  const handleAuthSuccess = async (user) => {
    console.log("Auth success, user:", user);
    // Обновляем состояние авторизации
    await checkAuth();
    handleClose();
    // Перенаправляем на страницу профиля
    if (typeof window !== "undefined") {
      const locale = window.location.pathname.split('/')[1] || 'uk';
      router.push(`/${locale}/profile`);
    }
  };

  return (
    <div
      className="modal-overlay"
      onClick={handleClose}
    >
      <div
        className="modal-content auth-modal"
        ref={registerModalRef}
        onClick={(e) => e.stopPropagation()}
      >
        <button
          className="modal-close"
          onClick={handleClose}
          aria-label="Закрыть"
        >
          ×
        </button>

        {activeForm === "login" && (
          <LoginForm
            onSwitchToRegister={() =>
              setActiveForm("register")
            }
            onSwitchToRestore={() =>
              setActiveForm("restore")
            }
            onSuccess={handleAuthSuccess}
          />
        )}

        {activeForm === "register" && (
          <RegisterForm
            onSwitchToLogin={() =>
              setActiveForm("login")
            }
            onSuccess={handleAuthSuccess}
          />
        )}

        {activeForm === "restore" && (
          <RestorePasswordForm
            onSwitchToLogin={() =>
              setActiveForm("login")
            }
          />
        )}
      </div>
    </div>
  );
};

export default AuthModal;
