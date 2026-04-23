"use client";

import { useState } from "react";
import { useModals } from "@shared";
import LoginForm from "./LoginForm";
import RegisterForm from "./RegisterForm";
import RestorePasswordForm from "./RestorePasswordForm";

const AuthModal = () => {
  const {
    isModalOpen,
    setIsModalOpen,
    registerModalRef,
  } = useModals();
  const [activeForm, setActiveForm] =
    useState("login");

  if (isModalOpen !== "auth") return null;

  const handleClose = () => {
    setIsModalOpen(null);
    setActiveForm("login");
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
          />
        )}

        {activeForm === "register" && (
          <RegisterForm
            onSwitchToLogin={() =>
              setActiveForm("login")
            }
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
