const ProductList = ({ properties }) => {
  if (!properties || properties.length === 0)
    return null;

  return (
    <ul className="product-item__property">
      {properties.map((prop) => (
        <li key={prop.key}>
          <p className="product-item__property-label">
            {prop.label}:
          </p>

          <p className="product-item__property-value">
            {prop.value}
          </p>
        </li>
      ))}
    </ul>
  );
};

export default ProductList;
