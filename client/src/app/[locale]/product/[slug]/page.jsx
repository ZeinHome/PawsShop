import { Breadcrumbs, getLocalizedProducts } from "@shared";
import ProductDetailView from "@widgets/ProductDetailView";

const ProductPage = async ({ params }) => {
  const { locale, slug } = await params;

  const res = await fetch(`http://localhost:5000/api/products/slug/${slug}`, {
    cache: "no-store",
  });

  if (!res.ok) {
    return <div>Продукт не найден</div>;
  }

  const product = await res.json();
  const [localizedProduct] = getLocalizedProducts([product], locale);

  const breadcrumbs = [
    { label: "Главная", href: `/${locale}` },
    { label: "Каталог", href: `/${locale}/categories` },
    { label: localizedProduct.title },
  ];

  return (
    <div className="product-page section-margin">
      <div className="container">
        <Breadcrumbs items={breadcrumbs} />
        <ProductDetailView product={localizedProduct} locale={locale} />
      </div>
    </div>
  );
};

export default ProductPage;
