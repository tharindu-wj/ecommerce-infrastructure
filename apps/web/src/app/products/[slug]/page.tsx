'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import styles from './page.module.css';
import { productsApi, Product } from '../../../lib/api';
import { useCart } from '../../../context/CartContext';

const COLORS = [
  { id: 'black', name: 'Black', hex: '#1a1a1a' },
  { id: 'ivory', name: 'Ivory', hex: '#fffff0' },
  { id: 'navy', name: 'Navy', hex: '#1e3a5f' },
  { id: 'olive', name: 'Olive', hex: '#6b7c3e' },
];
const SIZES = ['XS', 'S', 'M', 'L', 'XL'];

export default function ProductDetailPage() {
  const params = useParams();
  const slug = params?.slug as string;
  const { addItem } = useCart();

  const [product, setProduct] = useState<Product | null>(null);
  const [relatedProducts, setRelatedProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedImage, setSelectedImage] = useState(0);
  const [selectedColor, setSelectedColor] = useState('black');
  const [selectedSize, setSelectedSize] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [adding, setAdding] = useState(false);
  const [added, setAdded] = useState(false);

  useEffect(() => {
    async function loadProduct() {
      if (!slug) return;
      try {
        setLoading(true);
        const data = await productsApi.getBySlug(slug);
        setProduct(data);

        // Load related products (all products except current)
        const all = await productsApi.getAll({ limit: 5 });
        setRelatedProducts(all.filter((p) => p._id !== data._id).slice(0, 4));
      } catch {
        setError('Product not found');
      } finally {
        setLoading(false);
      }
    }
    loadProduct();
  }, [slug]);

  const handleAddToCart = async () => {
    if (!product || !selectedSize) return;
    setAdding(true);
    try {
      await addItem(product._id, quantity, product.price);
      setAdded(true);
      setTimeout(() => setAdded(false), 2500);
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Failed to add to cart');
    } finally {
      setAdding(false);
    }
  };

  const incrementQty = () => setQuantity((q) => Math.min(q + 1, product?.stock || 10));
  const decrementQty = () => setQuantity((q) => Math.max(1, q - 1));

  // Loading skeleton
  if (loading) {
    return (
      <div className={styles.page}>
        <div className={styles.container}>
          <div className={styles.skeleton}>
            <div className={styles.skeletonGallery}>
              <div className={styles.skeletonThumbs}>
                {[0, 1, 2].map((i) => (
                  <div key={i} className={styles.skeletonThumb} />
                ))}
              </div>
              <div className={styles.skeletonMainImage} />
            </div>
            <div className={styles.skeletonInfo}>
              <div className={styles.skeletonLine} style={{ width: '60%', height: 24 }} />
              <div className={styles.skeletonLine} style={{ width: '30%', height: 20 }} />
              <div className={styles.skeletonLine} style={{ width: '100%', height: 14 }} />
              <div className={styles.skeletonLine} style={{ width: '80%', height: 14 }} />
              <div className={styles.skeletonLine} style={{ width: '40%', height: 40, marginTop: 32 }} />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className={styles.page}>
        <div className={styles.container}>
          <div className={styles.errorState}>
            <div className={styles.errorIcon}>
              <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1">
                <circle cx="12" cy="12" r="10" />
                <path d="m15 9-6 6M9 9l6 6" />
              </svg>
            </div>
            <h2>Product Not Found</h2>
            <p>The product you&apos;re looking for doesn&apos;t exist or has been removed.</p>
            <Link href="/" className={styles.backLink}>
              ← Back to Shop
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const images =
    product.images && product.images.length > 0 ? product.images : ['/placeholder.jpg'];

  return (
    <div className={styles.page}>
      <div className={styles.container}>
        {/* Breadcrumb */}
        <nav className={styles.breadcrumb}>
          <Link href="/">HOME</Link>
          <span className={styles.separator}>/</span>
          <Link href="/">WOMEN</Link>
          <span className={styles.separator}>/</span>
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
                sizes="(max-width: 768px) 100vw, 55vw"
                priority
                className={styles.mainImageImg}
              />
              {/* Image zoom indicator */}
              <div className={styles.zoomHint}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                  <circle cx="11" cy="11" r="8" />
                  <path d="m21 21-4.35-4.35M11 8v6M8 11h6" />
                </svg>
              </div>
            </div>
          </div>

          {/* Product Info */}
          <div className={styles.productInfo}>
            <span className={styles.brand}>{product.brand || 'HEAVENLY'}</span>
            <h1 className={styles.productName}>{product.name}</h1>

            <div className={styles.priceSection}>
              <span className={styles.price}>${product.price.toFixed(2)}</span>
              {product.stock > 0 ? (
                <span className={styles.stockBadge}>In Stock</span>
              ) : (
                <span className={styles.outOfStockBadge}>Out of Stock</span>
              )}
            </div>

            <p className={styles.description}>{product.description}</p>

            {/* Color Selection */}
            <div className={styles.optionGroup}>
              <label className={styles.optionLabel}>
                COLOUR — <span className={styles.optionValue}>{COLORS.find((c) => c.id === selectedColor)?.name}</span>
              </label>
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
                <label className={styles.optionLabel}>
                  SIZE{selectedSize && <> — <span className={styles.optionValue}>{selectedSize}</span></>}
                </label>
                <button className={styles.sizeGuideLink}>Size Guide</button>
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
              {!selectedSize && (
                <p className={styles.sizeHint}>Please select a size</p>
              )}
            </div>

            {/* Quantity + Add to Cart */}
            <div className={styles.actions}>
              <div className={styles.quantitySelector}>
                <button className={styles.qtyBtn} onClick={decrementQty} disabled={quantity <= 1}>
                  −
                </button>
                <span className={styles.qtyValue}>{quantity}</span>
                <button className={styles.qtyBtn} onClick={incrementQty} disabled={quantity >= (product.stock || 10)}>
                  +
                </button>
              </div>
              <button
                className={`${styles.addToCartBtn} ${added ? styles.addedToCart : ''}`}
                onClick={handleAddToCart}
                disabled={adding || !selectedSize || product.stock === 0}
              >
                {added ? (
                  <>
                    <CheckIcon /> ADDED TO BAG
                  </>
                ) : adding ? (
                  'ADDING...'
                ) : (
                  'ADD TO BAG'
                )}
              </button>
              <button className={styles.wishlistBtn} aria-label="Add to wishlist">
                <HeartIcon />
              </button>
            </div>

            {/* Trust badges */}
            <div className={styles.trustBadges}>
              <div className={styles.trustBadge}>
                <TruckIcon />
                <span>Free shipping over $150</span>
              </div>
              <div className={styles.trustBadge}>
                <ReturnIcon />
                <span>Free 30-day returns</span>
              </div>
              <div className={styles.trustBadge}>
                <ShieldIcon />
                <span>2-year warranty</span>
              </div>
            </div>

            {/* Accordion Sections */}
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

              <details className={styles.accordion}>
                <summary className={styles.accordionHeader}>
                  DETAILS & CARE
                  <ChevronIcon />
                </summary>
                <div className={styles.accordionContent}>
                  <dl className={styles.detailsList}>
                    <div className={styles.detailRow}>
                      <dt>Brand</dt>
                      <dd>{product.brand || 'HEAVENLY'}</dd>
                    </div>
                    <div className={styles.detailRow}>
                      <dt>Material</dt>
                      <dd>100% Premium Cotton</dd>
                    </div>
                    <div className={styles.detailRow}>
                      <dt>Care</dt>
                      <dd>Machine wash cold, tumble dry low</dd>
                    </div>
                    <div className={styles.detailRow}>
                      <dt>Made in</dt>
                      <dd>Australia</dd>
                    </div>
                  </dl>
                </div>
              </details>

              <details className={styles.accordion}>
                <summary className={styles.accordionHeader}>
                  SHIPPING & RETURNS
                  <ChevronIcon />
                </summary>
                <div className={styles.accordionContent}>
                  <p>Standard delivery: 3-5 business days — Free over $150</p>
                  <p>Express delivery: 1-2 business days — $15</p>
                  <p style={{ marginTop: '0.5rem' }}>
                    Free returns within 30 days. Items must be unworn with tags attached.
                  </p>
                </div>
              </details>
            </div>
          </div>
        </div>

        {/* Related Products */}
        {relatedProducts.length > 0 && (
          <section className={styles.relatedSection}>
            <h2 className={styles.relatedTitle}>YOU MAY ALSO LIKE</h2>
            <div className={styles.relatedGrid}>
              {relatedProducts.map((rp) => (
                <Link
                  key={rp._id}
                  href={`/products/${rp.slug}`}
                  className={styles.relatedCard}
                >
                  <div className={styles.relatedImage}>
                    <Image
                      src={rp.images?.[0] || '/placeholder.jpg'}
                      alt={rp.name}
                      fill
                      sizes="(max-width: 768px) 50vw, 25vw"
                    />
                  </div>
                  <span className={styles.relatedBrand}>{rp.brand || 'HEAVENLY'}</span>
                  <span className={styles.relatedName}>{rp.name}</span>
                  <span className={styles.relatedPrice}>${rp.price.toFixed(2)}</span>
                </Link>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}

/* ─── Icon Components ─── */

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

function CheckIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ marginRight: 6 }}>
      <polyline points="20 6 9 17 4 12" />
    </svg>
  );
}

function TruckIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path d="M1 3h15v13H1z" />
      <path d="M16 8h4l3 3v5h-7V8z" />
      <circle cx="5.5" cy="18.5" r="2.5" />
      <circle cx="18.5" cy="18.5" r="2.5" />
    </svg>
  );
}

function ReturnIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <polyline points="1 4 1 10 7 10" />
      <path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10" />
    </svg>
  );
}

function ShieldIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
      <polyline points="9 12 11 14 15 10" />
    </svg>
  );
}
