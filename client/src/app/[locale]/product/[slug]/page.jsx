import { notFound } from "next/navigation";
import { API_URL } from "@shared/api/baseUrl";

import {
  Breadcrumbs,
  getLocalizedProducts,
} from "@shared";
import ProductDetailView from "@widgets/ProductDetailView";
import { getProductDetailT } from "@widgets/ProductDetailView/productDetail.i18n";

const ProductPage = async ({ params }) => {
  const { locale, slug } = await params;

  const res = await fetch(
    `${API_URL}/products/slug/${encodeURIComponent(slug)}`,
    {
      cache: "no-store",
    },
  );

  if (res.status === 404) notFound();
  if (!res.ok)
    throw new Error(
      `Failed to load product: ${res.status}`,
    );

  const product = await res.json();
  const [localizedProduct] = getLocalizedProducts(
    [product],
    locale,
  );

  const t = getProductDetailT(locale);

  const breadcrumbs = [
    { label: t.home, href: `/${locale}` },
    {
      label: t.catalog,
      href: `/${locale}/categories`,
    },
    { label: localizedProduct.title },
  ];

  return (
    <div className="product-page section-margin">
      <div className="container">
        <Breadcrumbs items={breadcrumbs} />
        <ProductDetailView
          product={localizedProduct}
          locale={locale}
        />
      </div>
    </div>
  );
};

export default ProductPage;
