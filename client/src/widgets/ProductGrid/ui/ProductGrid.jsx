import ProductItem from "@entities/ProductItem";
import { lowestVariant } from "@shared/lib/utils/filterProducts";

const ProductGrid = ({ products, preferSale = false, sort = "" }) => {
  return (
    <div className="product-grid">
      {products.map((product) => (
        <ProductItem
          key={`${product._id || product.id}-${sort}`}
          product={product}
          initialSku={
            sort ? lowestVariant(product.variants ?? [])?.sku : undefined
          }
          preferSale={preferSale}
        />
      ))}
    </div>
  );
};

export default ProductGrid;
