export const getCatalogBreadcrumbs = (
  t,
  locale,
) => [
  {
    label: t("breadcrumbs.home"),
    href: `/${locale}`,
  },
  {
    label: t("breadcrumbs.catalog"),
    href: `/${locale}/categories`,
  },
];
