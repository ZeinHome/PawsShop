export const getFooterConfig = (t) => [
  {
    id: "info",
    type: "info",
    title: t("footer.info"),
    items: [
      t("footer.news"),
      t("footer.blog"),
      t("footer.delivery"),
    ],
  },
  {
    id: "account",
    type: "account",
    title: t("footer.account"),
    items: [
      t("footer.profile"),
      t("footer.orders"),
      t("footer.recent"),
    ],
  },
  {
    id: "email",
    type: "email",
    title: t("footer.email"),
    text: t("footer.emailText"),
    emails: [
      "zoomir1984@gmail.com",
      "info@zoocat-dog.com",
    ],
  },
  {
    id: "support",
    type: "support",
    title: t("footer.support"),
    items: [
      t("footer.return"),
      t("footer.offer"),
      t("footer.privacy"),
    ],
  },
  {
    id: "work",
    type: "work",
    title: t("footer.work"),
    text: t("footer.workTime"),
  },
  {
    id: "phone",
    type: "phone",
    title: t("footer.phones"),
    items: ["+380985632615", "+380662274925"],
  },
];
