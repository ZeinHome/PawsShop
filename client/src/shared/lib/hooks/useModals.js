"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  useRef,
} from "react";

const ModalsContext = createContext(null);

export const ModalsProvider = ({ children }) => {
  const [modal, setModal] = useState({
    type: null,
    data: null,
  });

  const activeModalRef = useRef(null);

  const registerModalRef = (ref) => {
    activeModalRef.current = ref;
  };

  const clearModalRef = () => {
    activeModalRef.current = null;
  };

  const openModal = (type, data = null) => {
    setModal({
      type,
      data,
    });
  };

  const closeModal = () => {
    setModal({
      type: null,
      data: null,
    });
  };

  // Блокировка скролла
  useEffect(() => {
    const body = document.body;
    const stickyHeader =
      document.querySelector(".header");

    if (modal.type) {
      const scrollbarWidth =
        window.innerWidth -
        document.documentElement.clientWidth;

      body.style.overflow = "hidden";
      body.style.paddingRight = `${scrollbarWidth}px`;

      if (stickyHeader) {
        stickyHeader.style.paddingRight = `${scrollbarWidth}px`;
      }
    } else {
      body.style.overflow = "";
      body.style.paddingRight = "";

      if (stickyHeader) {
        stickyHeader.style.paddingRight = "";
      }
    }

    return () => {
      body.style.overflow = "";
      body.style.paddingRight = "";

      if (stickyHeader) {
        stickyHeader.style.paddingRight = "";
      }
    };
  }, [modal.type]);

  // Закрытие по Esc
  useEffect(() => {
    const onEsc = (e) => {
      if (e.key === "Escape") {
        closeModal();
      }
    };

    document.addEventListener("keydown", onEsc);

    return () => {
      document.removeEventListener(
        "keydown",
        onEsc,
      );
    };
  }, []);

  // Закрытие по клику вне окна
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (
        modal.type &&
        activeModalRef.current &&
        !activeModalRef.current.contains(e.target)
      ) {
        closeModal();
      }
    };

    if (modal.type) {
      document.addEventListener(
        "mousedown",
        handleClickOutside,
      );
    }

    return () => {
      document.removeEventListener(
        "mousedown",
        handleClickOutside,
      );
    };
  }, [modal.type]);

  return (
    <ModalsContext.Provider
      value={{
        modal,
        openModal,
        closeModal,
        setModal,
        activeModalRef,
        registerModalRef,
        clearModalRef,
      }}
    >
      {children}
    </ModalsContext.Provider>
  );
};

export const useModals = () => {
  const context = useContext(ModalsContext);

  if (!context) {
    throw new Error(
      "useModals must be used inside ModalsProvider",
    );
  }

  return context;
};
