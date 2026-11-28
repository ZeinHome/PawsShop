export const getHeaderConfig = (t, locale) => {
  return [
    {
      key: "catalog",
      label: t("header.catalog"),
      href: `/${locale}/categories`,
    },
    {
      key: "about",
      label: t("header.about"),
      href: `/${locale}/#about`,
    },
    {
      key: "contacts",
      label: t("header.contacts"),
      href: `/${locale}/#contacts`,
    },
    // {
    //   key: "blog",
    //   label: t("header.blog"),
    //   href: `/${locale}/blogs`,
    // },
  ];
};
