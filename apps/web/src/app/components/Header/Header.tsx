'use client';

import Link from 'next/link';
import { useState } from 'react';
import { usePathname } from 'next/navigation';
import styles from './Header.module.css';
import { useCart } from '../../../context/CartContext';
import { useAuth } from '../../../context/AuthContext';

const NAV_LINKS = [
  { href: '/women', label: 'WOMEN' },
  { href: '/men', label: 'MEN' },
  { href: '/kids', label: 'KIDS' },
  { href: '/brands', label: 'BRANDS' },
];

export default function Header() {
  const [searchOpen, setSearchOpen] = useState(false);
  const { itemCount } = useCart();
  const { isAuthenticated, logout } = useAuth();
  const pathname = usePathname();

  return (
    <header className={styles.header}>
      <div className={styles.container}>
        {/* Navigation */}
        <nav className={styles.nav}>
          {NAV_LINKS.map(({ href, label }) => (
            <Link
              key={href}
              href={href}
              className={`${styles.navLink} ${pathname === href ? styles.navLinkActive : ''}`}
            >
              {label}
            </Link>
          ))}
        </nav>

        {/* Logo */}
        <Link href="/" className={styles.logo}>
          HEAVENLY
        </Link>

        {/* Actions */}
        <div className={styles.actions}>
          <button 
            className={styles.iconBtn}
            onClick={() => setSearchOpen(!searchOpen)}
            aria-label="Search"
          >
            <SearchIcon />
          </button>
          {isAuthenticated ? (
            <button onClick={logout} className={styles.iconBtn} aria-label="Logout">
              <UserIcon />
            </button>
          ) : (
            <Link href="/login" className={styles.iconBtn} aria-label="Login">
              <UserIcon />
            </Link>
          )}
          <Link href="/wishlist" className={styles.iconBtn} aria-label="Wishlist">
            <HeartIcon />
          </Link>
          <Link href="/cart" className={styles.iconBtn} aria-label="Cart">
            <CartIcon />
            {itemCount > 0 && <span className={styles.cartBadge}>{itemCount}</span>}
          </Link>
        </div>
      </div>

      {/* Search Overlay */}
      {searchOpen && (
        <div className={styles.searchOverlay}>
          <div className={styles.searchContainer}>
            <input
              type="text"
              placeholder="Search products..."
              className={styles.searchInput}
              autoFocus
            />
            <button 
              className={styles.searchClose}
              onClick={() => setSearchOpen(false)}
            >
              ✕
            </button>
          </div>
        </div>
      )}
    </header>
  );
}

// Icon Components
function SearchIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <circle cx="11" cy="11" r="8" />
      <line x1="21" y1="21" x2="16.65" y2="16.65" />
    </svg>
  );
}

function UserIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
      <circle cx="12" cy="7" r="4" />
    </svg>
  );
}

function HeartIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
    </svg>
  );
}

function CartIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" />
      <line x1="3" y1="6" x2="21" y2="6" />
      <path d="M16 10a4 4 0 0 1-8 0" />
    </svg>
  );
}
