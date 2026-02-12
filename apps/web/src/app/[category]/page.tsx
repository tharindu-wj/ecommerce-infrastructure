'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { ProductCard } from '../components';
import { productsApi, categoriesApi, Product } from '../../lib/api';
import styles from './page.module.css';

const CATEGORY_META: Record<string, { title: string; description: string }> = {
  women: {
    title: "WOMEN'S COLLECTION",
    description: 'Curated essentials and statement pieces for the modern woman.',
  },
  men: {
    title: "MEN'S COLLECTION",
    description: 'Refined wardrobe staples built to last.',
  },
  kids: {
    title: "KIDS' COLLECTION",
    description: 'Playful, durable pieces for little ones.',
  },
  accessories: {
    title: 'ACCESSORIES',
    description: 'The finishing touches that elevate every outfit.',
  },
  brands: {
    title: 'ALL BRANDS',
    description: 'Explore our curated selection of premium brands.',
  },
};

export default function CategoryPage() {
  const params = useParams();
  const slug = params?.category as string;

  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const meta = CATEGORY_META[slug] || {
    title: slug?.toUpperCase().replace(/-/g, ' ') || '',
    description: '',
  };

  useEffect(() => {
    async function load() {
      if (!slug) return;
      try {
        setLoading(true);
        setError(null);

        if (slug === 'brands') {
          // "Brands" shows all products
          const data = await productsApi.getAll();
          setProducts(data);
        } else {
          // Fetch category, then products in that category
          const category = await categoriesApi.getBySlug(slug);
          const data = await productsApi.getAll({ categoryId: category._id });
          setProducts(data);
        }
      } catch {
        setError('Category not found');
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [slug]);

  return (
    <div className={styles.page}>
      {/* Breadcrumb */}
      <nav className={styles.breadcrumb}>
        <Link href="/">HOME</Link>
        <span className={styles.separator}>/</span>
        <span>{meta.title}</span>
      </nav>

      {/* Page Header */}
      <div className={styles.pageHeader}>
        <h1 className={styles.title}>
          {meta.title}
          <span className={styles.count}>{!loading && !error ? products.length : ''}</span>
        </h1>
        {meta.description && <p className={styles.subtitle}>{meta.description}</p>}
      </div>

      {/* Sort Bar */}
      <div className={styles.sortBar}>
        <span className={styles.resultCount}>
          {loading ? 'Loading...' : `${products.length} products`}
        </span>
        <button className={styles.sortButton}>
          SORT BY
          <ChevronDownIcon />
        </button>
      </div>

      {/* Product Grid */}
      {loading ? (
        <div className={styles.gridSkeleton}>
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className={styles.skeletonCard}>
              <div className={styles.skeletonImage} />
              <div className={styles.skeletonText} style={{ width: '40%' }} />
              <div className={styles.skeletonText} style={{ width: '70%' }} />
              <div className={styles.skeletonText} style={{ width: '30%' }} />
            </div>
          ))}
        </div>
      ) : error ? (
        <div className={styles.emptyState}>
          <h2>Category not found</h2>
          <p>We couldn&apos;t find the category you&apos;re looking for.</p>
          <Link href="/" className={styles.backLink}>← Back to Shop</Link>
        </div>
      ) : products.length === 0 ? (
        <div className={styles.emptyState}>
          <h2>No products yet</h2>
          <p>This category is coming soon. Check back later!</p>
          <Link href="/" className={styles.backLink}>← Back to Shop</Link>
        </div>
      ) : (
        <div className={styles.productGrid}>
          {products.map((product) => (
            <ProductCard
              key={product._id}
              id={product._id}
              name={product.name}
              brand={product.brand || 'HEAVENLY'}
              price={product.price}
              image={product.images?.[0] || '/placeholder.jpg'}
              slug={product.slug}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function ChevronDownIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <polyline points="6 9 12 15 18 9" />
    </svg>
  );
}
