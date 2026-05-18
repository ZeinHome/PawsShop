import ProductItem from "@entities/ProductItem";

const ProductGrid = ({ products }) => {
  if (!products.length) {
    return <p>Нет товаров</p>;
  }

  return (
    <div className="product-grid">
      {products.map((product) => (
        <ProductItem
          key={product._id || product.id}
          product={product}
        />
      ))}
    </div>
  );
};

export default ProductGrid;
