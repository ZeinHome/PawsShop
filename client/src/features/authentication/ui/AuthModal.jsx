"use client";

import {
  useModals,
  MODALS,
  AUTH_TABS,
} from "@shared";

import LoginForm from "./LoginForm";
import RegisterForm from "./RegisterForm";
import RestorePasswordForm from "./RestorePasswordForm";

const AuthModal = () => {
  const { modal, closeModal, registerModalRef } =
    useModals();

  if (modal.type !== MODALS.AUTH) {
    return null;
  }

  const currentTab =
    modal.data?.tab || AUTH_TABS.LOGIN;

  return (
    <div className="modal-overlay">
      <div
        className="modal-content auth-modal"
        ref={registerModalRef}
      >
        <button
          className="modal-close"
          onClick={closeModal}
          aria-label="Закрити"
        >
          ×
        </button>

        {currentTab === AUTH_TABS.LOGIN && (
          <LoginForm />
        )}

        {currentTab === AUTH_TABS.REGISTER && (
          <RegisterForm />
        )}

        {currentTab === AUTH_TABS.RESTORE && (
          <RestorePasswordForm />
        )}
      </div>
    </div>
  );
};

export default AuthModal;
