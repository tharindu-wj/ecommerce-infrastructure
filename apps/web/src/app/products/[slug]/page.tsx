'use client';

import Image from 'next/image';
import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import styles from './page.module.css';
import { productsApi, Product } from '../../../lib/api';
import { useCart } from '../../../context/CartContext';

// Hardcoded options for UI demo
const COLORS = [
  { id: 'black', name: 'Black', hex: '#000000' },
  { id: 'white', name: 'White', hex: '#FFFFFF' },
];
const SIZES = ['XS', 'S', 'M', 'L', 'XL'];

export default function ProductDetailPage() {
  const params = useParams();
  const slug = params?.slug as string;
  const { addItem } = useCart();
  
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedImage, setSelectedImage] = useState(0);
  const [selectedColor, setSelectedColor] = useState('black');
  const [selectedSize, setSelectedSize] = useState('');
  const [adding, setAdding] = useState(false);

  useEffect(() => {
    async function loadProduct() {
      if (!slug) return;
      try {
        const data = await productsApi.getBySlug(slug);
        setProduct(data);
      } catch (err) {
        setError('Product not found');
      } finally {
        setLoading(false);
      }
    }
    loadProduct();
  }, [slug]);

  const handleAddToCart = async () => {
    if (!product) return;
    setAdding(true);
    try {
      await addItem(product._id, 1, product.price);
      alert('Added to cart!');
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Failed to add to cart');
    } finally {
      setAdding(false);
    }
  };

  if (loading) return <div className={styles.page}><div className={styles.container}>Loading...</div></div>;
  if (error || !product) return <div className={styles.page}><div className={styles.container}>Product not found</div></div>;

  const images = product.images && product.images.length > 0 ? product.images : ['/placeholder.jpg'];

  return (
    <div className={styles.page}>
      <div className={styles.container}>
        {/* Breadcrumb */}
        <nav className={styles.breadcrumb}>
          <a href="/">WOMEN</a>
          <span className={styles.separator}>→</span>
          <span>{product.name.toUpperCase()}</span>
        </nav>

        <div className={styles.productLayout}>
          {/* Image Gallery */}
          <div className={styles.gallery}>
            <div className={styles.thumbnails}>
              {images.map((img, idx) => (
                <button
                  key={idx}
                  className={`${styles.thumbnail} ${selectedImage === idx ? styles.thumbnailActive : ''}`}
                  onClick={() => setSelectedImage(idx)}
                >
                  <Image src={img} alt={`${product.name} view ${idx + 1}`} fill sizes="80px" />
                </button>
              ))}
            </div>
            <div className={styles.mainImage}>
              <Image
                src={images[selectedImage]}
                alt={product.name}
                fill
                sizes="(max-width: 768px) 100vw, 50vw"
                priority
              />
            </div>
          </div>

          {/* Product Info */}
          <div className={styles.productInfo}>
            <h1 className={styles.productName}>{product.name.toUpperCase()} {product.brand || 'HEAVENLY'}</h1>
            
            <div className={styles.priceSection}>
              <span className={styles.price}>
                ${product.price.toFixed(2)}
              </span>
            </div>

            <p className={styles.description}>{product.description}</p>

            {/* Color Selection */}
            <div className={styles.optionGroup}>
              <label className={styles.optionLabel}>Color</label>
              <div className={styles.colorOptions}>
                {COLORS.map((color) => (
                  <button
                    key={color.id}
                    className={`${styles.colorSwatch} ${selectedColor === color.id ? styles.colorSwatchActive : ''}`}
                    style={{ backgroundColor: color.hex }}
                    onClick={() => setSelectedColor(color.id)}
                    aria-label={color.name}
                    title={color.name}
                  />
                ))}
              </div>
            </div>

            {/* Size Selection */}
            <div className={styles.optionGroup}>
              <div className={styles.sizeHeader}>
                <label className={styles.optionLabel}>Size</label>
              </div>
              <div className={styles.sizeOptions}>
                {SIZES.map((size) => (
                  <button
                    key={size}
                    className={`${styles.sizeButton} ${selectedSize === size ? styles.sizeButtonActive : ''}`}
                    onClick={() => setSelectedSize(size)}
                  >
                    {size}
                  </button>
                ))}
              </div>
            </div>

            {/* Add to Cart */}
            <div className={styles.actions}>
              <button 
                className={styles.addToCartBtn} 
                onClick={handleAddToCart}
                disabled={adding}
              >
                {adding ? 'ADDING...' : 'ADD TO CART'}
              </button>
              <button className={styles.wishlistBtn} aria-label="Add to wishlist">
                <HeartIcon />
              </button>
            </div>

            {/* Accordion */}
            <div className={styles.accordionGroup}>
              <details className={styles.accordion} open>
                <summary className={styles.accordionHeader}>
                  DESCRIPTION
                  <ChevronIcon />
                </summary>
                <div className={styles.accordionContent}>
                  <p>{product.description}</p>
                </div>
              </details>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function HeartIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
    </svg>
  );
}

function ChevronIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <polyline points="6 9 12 15 18 9" />
    </svg>
  );
}
