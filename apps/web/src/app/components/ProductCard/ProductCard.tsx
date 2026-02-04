'use client';

import Image from 'next/image';
import Link from 'next/link';
import styles from './ProductCard.module.css';

export interface ProductCardProps {
  id: string;
  name: string;
  brand: string;
  price: number;
  originalPrice?: number;
  image: string;
  slug: string;
}

export default function ProductCard({
  id,
  name,
  brand,
  price,
  originalPrice,
  image,
  slug,
}: ProductCardProps) {
  const isOnSale = originalPrice && originalPrice > price;

  return (
    <article className={styles.card}>
      <Link href={`/products/${slug}`} className={styles.imageLink}>
        <div className={styles.imageContainer}>
          <Image
            src={image || '/placeholder-product.jpg'}
            alt={name}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
            className={styles.image}
          />
          {isOnSale && <span className={styles.saleBadge}>Sale</span>}
          <button className={styles.wishlistBtn} aria-label="Add to wishlist">
            <HeartIcon />
          </button>
        </div>
      </Link>
      <div className={styles.details}>
        <span className={styles.brand}>{brand}</span>
        <Link href={`/products/${slug}`}>
          <h3 className={styles.name}>{name}</h3>
        </Link>
        <div className={styles.priceContainer}>
          {isOnSale && (
            <span className={styles.originalPrice}>
              ${originalPrice.toFixed(2)}
            </span>
          )}
          <span className={isOnSale ? styles.salePrice : styles.price}>
            ${price.toFixed(2)}
          </span>
        </div>
      </div>
    </article>
  );
}

function HeartIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
    </svg>
  );
}
