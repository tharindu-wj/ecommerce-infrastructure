'use client';

import { useEffect, useState } from 'react';
import { ProductCard } from './components';
import { productsApi, Product } from '../lib/api';
import styles from './page.module.css';

const activeFilters = [
  { id: 'category', label: 'TOPS', removable: true },
  { id: 'size', label: 'SIZE M', removable: true },
  { id: 'price', label: '$300 – $720', removable: true },
];

export default function HomePage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function loadProducts() {
      try {
        const data = await productsApi.getAll();
        setProducts(data);
      } catch (err) {
        setError('Failed to load products');
      } finally {
        setLoading(false);
      }
    }
    loadProducts();
  }, []);

  return (
    <div className={styles.page}>
      {/* Breadcrumb */}
      <nav className={styles.breadcrumb}>
        <a href="/">WOMEN</a>
        <span className={styles.separator}>→</span>
        <a href="/women/clothes">CLOTHES</a>
        <span className={styles.separator}>→</span>
        <span>TOPS</span>
      </nav>

      {/* Page Header */}
      <div className={styles.pageHeader}>
        <h1 className={styles.title}>
          WOMEN'S TOPS <span className={styles.count}>{products.length}</span>
        </h1>
      </div>

      {/* Filters Bar */}
      <div className={styles.filtersBar}>
        <div className={styles.filtersLeft}>
          <button className={styles.filterButton}>
            <FilterIcon />
            FILTERS
            <span className={styles.filterCount}>3</span>
          </button>
          <div className={styles.activeFilters}>
            {activeFilters.map((filter) => (
              <span key={filter.id} className={styles.filterPill}>
                {filter.label}
                {filter.removable && (
                  <button className={styles.filterRemove}>×</button>
                )}
              </span>
            ))}
          </div>
        </div>
        <button className={styles.sortButton}>
          SORT BY
          <ChevronDownIcon />
        </button>
      </div>

      {/* Product Grid */}
      {loading ? (
        <div className={styles.loading}>Loading products...</div>
      ) : error ? (
        <div className={styles.error}>{error}</div>
      ) : (
        <div className={styles.productGrid}>
          {products.length === 0 ? (
             <p>No products found. (Run seed script to populate data)</p>
          ) : (
            products.map((product) => (
              <ProductCard 
                key={product._id} 
                id={product._id}
                name={product.name}
                brand={product.brand || 'HEAVENLY'}
                price={product.price}
                image={product.images?.[0] || '/placeholder.jpg'}
                slug={product.slug}
              />
            ))
          )}
        </div>
      )}
    </div>
  );
}

function FilterIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <line x1="4" y1="21" x2="4" y2="14" />
      <line x1="4" y1="10" x2="4" y2="3" />
      <line x1="12" y1="21" x2="12" y2="12" />
      <line x1="12" y1="8" x2="12" y2="3" />
      <line x1="20" y1="21" x2="20" y2="16" />
      <line x1="20" y1="12" x2="20" y2="3" />
      <line x1="1" y1="14" x2="7" y2="14" />
      <line x1="9" y1="8" x2="15" y2="8" />
      <line x1="17" y1="16" x2="23" y2="16" />
    </svg>
  );
}

function ChevronDownIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <polyline points="6 9 12 15 18 9" />
    </svg>
  );
}
