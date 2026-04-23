"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  useRef,
} from "react";

const ModalsContext = createContext();

export const ModalsProvider = ({ children }) => {
  const [isModalOpen, setIsModalOpen] =
    useState(null);
  const [isProd, setIsProd] = useState(false);
  const [isProdModalId, setIsProdModalId] =
    useState(null);
  const [isTxt, setIsTxt] = useState(false);

  const activeModalRef = useRef(null);

  const registerModalRef = (ref) => {
    activeModalRef.current = ref;
  };

  const clearModalRef = () => {
    activeModalRef.current = null;
  };

  useEffect(() => {
    const body = document.body;
    const stickyHeader =
      document.querySelector(".header");

    if (isModalOpen) {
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
  }, [isModalOpen]);

  useEffect(() => {
    const onEsc = (e) => {
      if (e.key === "Escape")
        setIsModalOpen(null);
    };

    document.addEventListener("keydown", onEsc);
    return () =>
      document.removeEventListener(
        "keydown",
        onEsc,
      );
  }, []);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (
        isModalOpen &&
        activeModalRef.current &&
        !activeModalRef.current.contains(e.target)
      ) {
        setIsModalOpen(null);
      }
    };

    if (isModalOpen) {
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
  }, [isModalOpen]);

  return (
    <ModalsContext.Provider
      value={{
        isModalOpen,
        setIsModalOpen,
        isProd,
        setIsProd,
        isProdModalId,
        setIsProdModalId,
        activeModalRef,
        registerModalRef,
        clearModalRef,
        isTxt,
        setIsTxt,
      }}
    >
      {children}
    </ModalsContext.Provider>
  );
};

export const useModals = () =>
  useContext(ModalsContext);
