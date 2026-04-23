const DiscountBadge = ({ variant }) => {
  const discount = variant?.price?.discount;
  if (!discount) return null;

  return (
    <div className="product-item__discount-badge">
      -{discount}%
    </div>
  );
};

export default DiscountBadge;
