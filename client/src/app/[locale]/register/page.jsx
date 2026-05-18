"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useModals } from "@shared";
import AuthModal from "@features/authentication/ui/AuthModal";

export default function RegisterPage() {
  const router = useRouter();
  const { setIsModalOpen } = useModals();

  useEffect(() => {
    // Открываем модалку регистрации при загрузке страницы
    setIsModalOpen("auth");
  }, [setIsModalOpen]);

  const handleClose = () => {
    // При закрытии модалки перенаправляем на главную
    router.push("/");
  };

  return (
    <div style={{ minHeight: "80vh", display: "flex", alignItems: "center", justifyContent: "center" }}>
      <AuthModal onClose={handleClose} defaultTab="register" />
    </div>
  );
}
