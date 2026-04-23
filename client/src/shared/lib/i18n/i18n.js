import uk from "@shared/i18n/uk.json";
import ru from "@shared/i18n/ru.json";

const messages = {
  uk,
  ru,
};

export const getMessages = (locale) => {
  return messages[locale] || messages.uk;
};
