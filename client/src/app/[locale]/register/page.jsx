"use client";

import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { AUTH_TABS, MODALS, useModals } from "@shared";

export default function RegisterPage() {
  const router = useRouter();
  const { modal, setModal } = useModals();
  const authModalWasOpen = useRef(false);

  useEffect(() => {
    setModal({
      type: MODALS.AUTH,
      data: { tab: AUTH_TABS.REGISTER },
    });
  }, [setModal]);

  useEffect(() => {
    if (modal.type === MODALS.AUTH) {
      authModalWasOpen.current = true;
    } else if (authModalWasOpen.current) {
      authModalWasOpen.current = false;
      router.push("/");
    }
  }, [modal.type, router]);

  return (
    <div style={{ minHeight: "80vh" }} />
  );
}
