import styles from './page.module.css';
import ProductCard from './components/ProductCard';

// Mock product data - will be replaced with API call
const mockProducts = [
  {
    id: '1',
    name: 'Floral-Print Silk Shirt',
    brand: 'BALENCIAGA',
    price: 1690.00,
    image: 'https://images.unsplash.com/photo-1594938298603-c8148c4dae35?w=600',
    slug: 'floral-print-silk-shirt',
  },
  {
    id: '2',
    name: 'The Argo Lip-Print Shirt',
    brand: 'KHAITE',
    price: 640.00,
    originalPrice: 890.00,
    image: 'https://images.unsplash.com/photo-1485968579580-b6d095142e6e?w=600',
    slug: 'argo-lip-print-shirt',
  },
  {
    id: '3',
    name: 'La Chemise Galliga Blouse',
    brand: 'JACQUEMUS',
    price: 592.00,
    image: 'https://images.unsplash.com/photo-1551488831-00ddcb6c6bd3?w=600',
    slug: 'la-chemise-galliga-blouse',
  },
  {
    id: '4',
    name: 'Zip-Up Denim Corset',
    brand: 'ALEXANDER MCQUEEN',
    price: 1500.00,
    image: 'https://images.unsplash.com/photo-1509631179647-0177331693ae?w=600',
    slug: 'zip-up-denim-corset',
  },
  {
    id: '5',
    name: 'Striped Organic Blouse',
    brand: 'GANNI',
    price: 205.00,
    image: 'https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=600',
    slug: 'striped-organic-blouse',
  },
  {
    id: '6',
    name: 'Cropped Knitted Top',
    brand: 'PRADA',
    price: 1700.00,
    image: 'https://images.unsplash.com/photo-1434389677669-e08b4cac3105?w=600',
    slug: 'cropped-knitted-top',
  },
  {
    id: '7',
    name: 'Pussy-Bow Collar Silk Blouse',
    brand: 'DOLCE & GABBANA',
    price: 1104.00,
    image: 'https://images.unsplash.com/photo-1518622358385-8ea7d0794bf6?w=600',
    slug: 'pussy-bow-collar-silk-blouse',
  },
  {
    id: '8',
    name: 'Logo-Waistband Cropped Top',
    brand: 'PALM ANGELS',
    price: 355.00,
    image: 'https://images.unsplash.com/photo-1503342217505-b0a15ec3261c?w=600',
    slug: 'logo-waistband-cropped-top',
  },
];

const activeFilters = [
  { id: 'category', label: 'TOPS', removable: true },
  { id: 'size', label: 'SIZE M', removable: true },
  { id: 'price', label: '$300 – $720', removable: true },
];

export default function HomePage() {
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
          WOMEN'S TOPS <span className={styles.count}>139</span>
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
      <div className={styles.productGrid}>
        {mockProducts.map((product) => (
          <ProductCard key={product.id} {...product} />
        ))}
      </div>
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
