"use client";

import {
  useModals,
  MODALS,
  AUTH_TABS,
  IconPaw,
  useTranslations,
} from "@shared";

import LoginForm from "./LoginForm";
import RegisterForm from "./RegisterForm";
import RestorePasswordForm from "./RestorePasswordForm";

const AuthModal = () => {
  const { modal, closeModal, registerModalRef } =
    useModals();
  const { t } = useTranslations();

  if (modal.type !== MODALS.AUTH) {
    return null;
  }

  const currentTab =
    modal.data?.tab || AUTH_TABS.LOGIN;

  return (
    <div className="modal-overlay auth-modal-overlay">
      <div
        className="modal-content auth-modal"
        ref={registerModalRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="auth-title"
      >
        <button
          className="modal-close"
          onClick={closeModal}
          aria-label={t("auth.close")}
        >
          ×
        </button>

        <div className="auth-modal__badge">
          <IconPaw />
        </div>

        {currentTab === AUTH_TABS.LOGIN && (
          <LoginForm email={modal.data?.email} />
        )}
        {currentTab === AUTH_TABS.REGISTER && (
          <RegisterForm />
        )}
        {currentTab === AUTH_TABS.RESTORE && (
          <RestorePasswordForm email={modal.data?.email} />
        )}
      </div>
    </div>
  );
};

export default AuthModal;
