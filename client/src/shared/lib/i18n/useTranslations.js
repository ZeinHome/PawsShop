"use client";

import { useParams } from "next/navigation";
import { getMessages } from "./i18n";

export const useTranslations = () => {
  const params = useParams();
  const locale = params.locale || "uk";

  const messages = getMessages(locale);

  const t = (key) => {
    const keys = key.split(".");
    let value = messages;

    for (const k of keys) {
      value = value?.[k];
    }

    return value || key;
  };

  return { t, locale };
};
