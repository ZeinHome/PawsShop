import {
  IconInfo,
  IconProfile,
  IconMail,
  IconSupport,
  IconClock,
  IconPhone,
} from "@shared";

export const getFooterConfig = (t) => [
  {
    id: "info",
    type: "info",
    icon: <IconInfo />,
    title: t("footer.info"),
    items: [
      t("footer.news"),
      // t("footer.blog"),
      t("footer.delivery"),
    ],
  },
  {
    id: "account",
    type: "account",
    icon: <IconProfile />,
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
    icon: <IconMail />,
    title: t("footer.email"),
    emails: [
      "zoomir1984@gmail.com",
      "info@zoocat-dog.com",
    ],
  },
  {
    id: "support",
    type: "support",
    icon: <IconSupport />,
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
    icon: <IconClock />,
    title: t("footer.work"),
    text: t("footer.workTime"),
  },
  {
    id: "phone",
    type: "phone",
    icon: <IconPhone />,
    title: t("footer.phones"),
    items: [
      "+(098) 563-26-15",
      "+(066) 227-49-25",
    ],
  },
];
