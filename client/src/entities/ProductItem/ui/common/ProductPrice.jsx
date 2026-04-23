const ProductPrice = ({ variant }) => {
  const { current, old, currency } = variant?.price || {
    current: 0,
    old: 0,
    currency: "UAH",
  };

  return (
    <div className="product-item__price">
      <p className="product-item__price-current">
        {current} {currency}
      </p>

      {old && (
        <p className="product-item__price-old">
          {old} {currency}
        </p>
      )}
    </div>
  );
};

export default ProductPrice;
