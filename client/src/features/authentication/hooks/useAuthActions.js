"use client";

import { useRouter } from "next/navigation";

import { authApi } from "../api/authApi";
import { getApiError } from "../lib/getApiError";

import {
  useAuth,
  useCart,
  useModals,
  useToast,
  useTranslations,
  MODALS,
} from "@shared";

export const useAuthActions = () => {
  const router = useRouter();

  const { locale } = useTranslations();

  const { checkAuth } = useAuth();

  const { mergeGuestCart } = useCart();

  const { openModal, closeModal } = useModals();

  const { showSuccess, showError } = useToast();

  const login = async (values) => {
    try {
      const response =
        await authApi.login(values);

      await mergeGuestCart(response.cart || []);

      await checkAuth();

      closeModal();

      router.push(`/${locale}/profile`);

      return {
        success: true,
      };
    } catch (error) {
      const message = getApiError(error);

      showError(message);

      return {
        success: false,
        message,
      };
    }
  };

  const register = async (values) => {
    try {
      const { confirmPassword, ...data } = values;

      await authApi.register(data);

      showSuccess("Акаунт успішно створено");

      openModal(MODALS.LOGIN);

      return {
        success: true,
      };
    } catch (error) {
      const message = getApiError(error);

      showError(message);

      return {
        success: false,
        message,
      };
    }
  };

  const logout = async () => {
    try {
      await authApi.logout();

      await checkAuth();

      router.push(`/${locale}`);

      showSuccess("Ви вийшли з акаунта");

      return true;
    } catch (error) {
      showError(getApiError(error));

      return false;
    }
  };

  //   const restorePassword = async (email) => {
  //     try {
  //       await authApi.restorePassword({
  //         email,
  //       });

  //       showSuccess("Лист відправлено");

  //       openModal(MODALS.LOGIN);

  //       return {
  //         success: true,
  //       };
  //     } catch (error) {
  //       const message = getApiError(error);

  //       showError(message);

  //       return {
  //         success: false,
  //         message,
  //       };
  //     }
  //   };

  return {
    login,
    register,
    logout,
    // restorePassword,
  };
};
