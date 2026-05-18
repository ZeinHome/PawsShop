"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useModals } from "@shared";
import AuthModal from "@features/authentication/ui/AuthModal";

export default function LoginPage() {
  const router = useRouter();
  const { setIsModalOpen } = useModals();

  useEffect(() => {
    // Открываем модалку авторизации при загрузке страницы
    setIsModalOpen("auth");
  }, [setIsModalOpen]);

  const handleClose = () => {
    // При закрытии модалки перенаправляем на главную
    router.push("/");
  };

  return (
    <div style={{ minHeight: "80vh", display: "flex", alignItems: "center", justifyContent: "center" }}>
      <AuthModal onClose={handleClose} />
    </div>
  );
}
