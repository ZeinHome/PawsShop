import { Suspense } from "react";
import { API_URL } from "@shared/api/baseUrl";
import CategoryGrid from "@widgets/CategoryGrid";
import { CatalogSlides, CatalogSkeleton } from "@widgets/CatalogSwiper";
import About from "@widgets/About";
import Contacts from "@widgets/Contacts";

import {
  getCatalogConfig,
  getLocalizedProducts,
  getTranslations,
  SectionTitle,
} from "@shared";

async function HomeProducts({ locale }) {
  const t = getTranslations(locale);

  let products;
  try {
    const res = await fetch(`${API_URL}/products`, { cache: "no-store" });
    if (!res.ok) throw new Error(`Products API: ${res.status}`);
    products = await res.json();
    if (!Array.isArray(products)) throw new Error("Invalid products response");
  } catch (error) {
    console.error("Failed to load home products", error);
    return <p className="catalog-page__empty" role="alert">{t("catalog.error")}</p>;
  }

  if (!products.length) {
    return <p className="catalog-page__empty">{t("catalog.empty")}</p>;
  }

  return <CatalogSlides products={getLocalizedProducts(products, locale)} />;
}

export default async function Home({ params }) {
  const { locale = "uk" } = await params;
  const catalog = getCatalogConfig(locale);
  const t = getTranslations(locale);

  return (
    <>
      <div className="container">
        <CategoryGrid />
        <section className="catalog-swiper__section section-margin">
          <SectionTitle
            title={catalog.title}
            link={`/${locale}/categories`}
            linkText={catalog.all}
          />
          <Suspense fallback={<CatalogSkeleton label={t("catalog.loading")} />}>
            <HomeProducts locale={locale} />
          </Suspense>
        </section>
        <Contacts />
      </div>

      <About />
    </>
  );
}
