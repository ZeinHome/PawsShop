import { redirect } from "next/navigation";

export default async function CategoryPage({ params }) {
  const { locale, slug } = await params;
  const query = slug === "sale" ? "sale=true" : "category=" + encodeURIComponent(slug);
  redirect("/" + (locale === "ru" ? "ru" : "uk") + "/categories?" + query);
}
