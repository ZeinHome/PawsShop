import { getMessages } from "./i18n";

export const getTranslations = (locale) => {
  const messages = getMessages(locale);

  const t = (key) => {
    const keys = key.split(".");
    let value = messages;

    for (const k of keys) {
      value = value?.[k];
    }

    if (typeof value === 'object' && value !== null) {
      return value[locale] || value.uk || key;
    }

    return value || key;
  };

  return t;
};
