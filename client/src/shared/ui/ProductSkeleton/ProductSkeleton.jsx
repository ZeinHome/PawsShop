import styles from "./ProductSkeleton.module.scss";

const ProductSkeleton = () => {
  return (
    <div className={styles.skeleton} aria-hidden="true">
      <div className={styles.image} />
      <div className={styles.title} />
      <div className={styles.variant} />
      <div className={styles.price} />
      <div className={styles.button} />
    </div>
  );
};

export default ProductSkeleton;
