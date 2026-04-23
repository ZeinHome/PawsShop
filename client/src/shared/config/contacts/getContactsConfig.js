export const getContactsConfig = (t) => ({
  title: t("contacts.title"),

  workingHours: {
    title: t("contacts.workingHours.title"),
    schedule: t("contacts.workingHours.schedule"),
    extra: t("contacts.workingHours.extra"),
  },

  phones: {
    title: t("contacts.phones.title"),
    list: ["+380985632615", "+380662274925"],
  },

  minOrder: t("contacts.minOrder"),

  socials: {
    title: t("contacts.socials"),
  },
});
