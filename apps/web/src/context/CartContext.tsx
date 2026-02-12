'use client';

import { createContext, useContext, useState, useEffect, ReactNode, useCallback } from 'react';
import { productsApi, Product } from '../lib/api';

/* ──────────────────────────────────────────
   Types
   ────────────────────────────────────────── */

export interface LocalCartItem {
  productId: string;
  quantity: number;
  price: number;
  /** Enriched product data (loaded async) */
  product?: Product;
}

interface CartContextType {
  items: LocalCartItem[];
  loading: boolean;
  itemCount: number;
  subtotal: number;
  addItem: (productId: string, quantity: number, price: number) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  removeItem: (productId: string) => void;
  clearCart: () => void;
}

const STORAGE_KEY = 'heavenly_cart';

/* ──────────────────────────────────────────
   Helpers
   ────────────────────────────────────────── */

function readCartFromStorage(): LocalCartItem[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function writeCartToStorage(items: LocalCartItem[]) {
  if (typeof window === 'undefined') return;
  // Strip product data before persisting (it's re-fetched on load)
  const slim = items.map(({ productId, quantity, price }) => ({ productId, quantity, price }));
  localStorage.setItem(STORAGE_KEY, JSON.stringify(slim));
}

/* ──────────────────────────────────────────
   Context
   ────────────────────────────────────────── */

const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<LocalCartItem[]>([]);
  const [loading, setLoading] = useState(true);

  // Load cart from localStorage + enrich with product data
  const hydrateCart = useCallback(async () => {
    setLoading(true);
    const stored = readCartFromStorage();

    // Fetch product details for each item
    const enriched = await Promise.all(
      stored.map(async (item) => {
        try {
          const product = await productsApi.getById(item.productId);
          return { ...item, product };
        } catch {
          // Product may have been deleted — keep the item but without product details
          return item;
        }
      })
    );

    setItems(enriched);
    setLoading(false);
  }, []);

  useEffect(() => {
    hydrateCart();
  }, [hydrateCart]);

  // Persist whenever items change (after initial hydration)
  useEffect(() => {
    if (!loading) {
      writeCartToStorage(items);
    }
  }, [items, loading]);

  const addItem = useCallback(
    async (productId: string, quantity: number, price: number) => {
      let product: Product | undefined;
      try {
        product = await productsApi.getById(productId);
      } catch { /* ignore */ }

      setItems((prev) => {
        const existing = prev.find((i) => i.productId === productId);
        if (existing) {
          return prev.map((i) =>
            i.productId === productId
              ? { ...i, quantity: i.quantity + quantity, product: product || i.product }
              : i
          );
        }
        return [...prev, { productId, quantity, price, product }];
      });
    },
    []
  );

  const updateQuantity = useCallback((productId: string, quantity: number) => {
    if (quantity <= 0) {
      setItems((prev) => prev.filter((i) => i.productId !== productId));
    } else {
      setItems((prev) =>
        prev.map((i) => (i.productId === productId ? { ...i, quantity } : i))
      );
    }
  }, []);

  const removeItem = useCallback((productId: string) => {
    setItems((prev) => prev.filter((i) => i.productId !== productId));
  }, []);

  const clearCart = useCallback(() => {
    setItems([]);
  }, []);

  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);

  return (
    <CartContext.Provider
      value={{
        items,
        loading,
        itemCount,
        subtotal,
        addItem,
        updateQuantity,
        removeItem,
        clearCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (context === undefined) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
}
