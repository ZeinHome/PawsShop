import { getValidPriceDetails } from "@shared/lib/cartPricing";

const ProductPrice = ({ variant }) => {
  const { current, old, currency } = variant?.price || {
    current: 0,
    old: 0,
    currency: "UAH",
  };
  const { currentPrice, oldPrice } = getValidPriceDetails(current, old);

  return (
    <div className="product-item__price">
      <p className="product-item__price-current">
        {currentPrice} {currency}
      </p>

      {oldPrice !== null && (
        <p className="product-item__price-old">
          {oldPrice} {currency}
        </p>
      )}
    </div>
  );
};

export default ProductPrice;
