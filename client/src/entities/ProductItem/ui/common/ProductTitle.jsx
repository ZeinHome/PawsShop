const ProductTitle = ({ title }) => {
  return (
    <h3 className="product-item__title">
      {title || "Без назви"}
    </h3>
  );
};

export default ProductTitle;
