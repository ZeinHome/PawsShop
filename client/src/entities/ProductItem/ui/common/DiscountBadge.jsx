import { hasDiscount } from "@shared/lib/utils/getSaleProducts";

const DiscountBadge = ({ variant }) => {
  if (!hasDiscount(variant)) return null;
  const { current, old } = variant.price;
  const discount = Math.floor(((old - current) * 100) / old);
  if (discount < 1) return null;

  return (
    <div className="product-item__discount-badge">
      -{discount}%
    </div>
  );
};

export default DiscountBadge;
