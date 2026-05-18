import CategoryMenu from "@widgets/CategoryMenu";
import Hero from "@widgets/Hero";
import CatalogSwiper from "@widgets/CatalogSwiper";
import About from "@widgets/About";
import Contacts from "@widgets/Contacts";

import {
  getCatalogConfig,
  getLocalizedProducts,
} from "@shared";

export default async function Home({ params }) {
  const { locale = "uk" } = await params;
  const catalog = getCatalogConfig(locale);

  const res = await fetch(
    "http://localhost:5000/api/products",
    {
      cache: "no-store",
    },
  );
  const products = await res.json();
  const localizedProducts = getLocalizedProducts(
    products,
    locale,
  );

  return (
    <main>
      <div className="container">
        <CategoryMenu />
        <Hero />

        <CatalogSwiper
          title={catalog.title}
          link={`/${locale}/categories`}
          linkText={catalog.all}
          products={localizedProducts}
        />

        <Contacts />
      </div>

      <About />
    </main>
  );
}
