import ProductSkeleton from "@shared/ui/ProductSkeleton/ProductSkeleton";

export default function CatalogSkeleton({ label }) {
  return (
    <div className="catalog-swiper__skeleton" role="status" aria-label={label}>
      {Array.from({ length: 4 }, (_, index) => (
        <ProductSkeleton key={index} />
      ))}
    </div>
  );
}
