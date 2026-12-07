"use client";

import { useRouter } from "next/navigation";

import { authApi } from "../api/authApi";
import { getApiError } from "../lib/getApiError";
import {
  completeAuthenticatedSession,
  registerAndAuthenticate,
} from "../lib/authSession";

import {
  useAuth,
  useCart,
  useModals,
  useToast,
  useTranslations,
} from "@shared";

export const useAuthActions = () => {
  const router = useRouter();

  const { locale } = useTranslations();

  const {
    setAuthenticatedUser,
    setAnonymous,
    setLogoutPending,
  } = useAuth();

  const { mergeGuestCart } = useCart();

  const { closeModal } = useModals();

  const { showSuccess, showError } = useToast();

  const login = async (values) => {
    try {
      const response =
        await authApi.login(values);

      await completeAuthenticatedSession(response, {
        setAuthenticatedUser,
        mergeGuestCart,
        closeModal,
      });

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
      await registerAndAuthenticate(
        (data) => authApi.register(data),
        values,
        {
          setAuthenticatedUser,
          mergeGuestCart,
          closeModal,
        },
      );

      showSuccess("Акаунт успішно створено");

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
    setLogoutPending(true);

    try {
      await authApi.logout();
    } catch (error) {
      setLogoutPending(false);
      showError(getApiError(error));

      return false;
    }

    setAnonymous();
    router.push(`/${locale}`);
    showSuccess("Ви вийшли з акаунта");

    return true;
  };

  //   const restorePassword = async (email) => {
  //     try {
  //       await authApi.restorePassword({
  //         email,
  //       });

  //       showSuccess("Лист відправлено");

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
