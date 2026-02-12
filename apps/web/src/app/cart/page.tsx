'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useState } from 'react';
import styles from './page.module.css';
import { useCart } from '../../context/CartContext';

const FREE_SHIPPING_THRESHOLD = 150;

export default function CartPage() {
  const { items, updateQuantity, removeItem, clearCart, itemCount, subtotal, loading } = useCart();
  const [checkingOut, setCheckingOut] = useState(false);

  const shipping = subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : 15;
  const tax = subtotal * 0.1;
  const total = subtotal + shipping + tax;
  const shippingProgress = Math.min((subtotal / FREE_SHIPPING_THRESHOLD) * 100, 100);
  const amountToFreeShipping = Math.max(FREE_SHIPPING_THRESHOLD - subtotal, 0);

  const handleCheckout = async () => {
    setCheckingOut(true);
    // TODO: integrate with payment provider
    setTimeout(() => {
      alert('Checkout coming soon! This is a demo.');
      setCheckingOut(false);
    }, 1000);
  };

  if (loading) {
    return (
      <div className={styles.page}>
        <div className={styles.container}>
          <h1 className={styles.title}>SHOPPING BAG</h1>
          <div className={styles.loadingState}>
            {[0, 1, 2].map((i) => (
              <div key={i} className={styles.skeletonItem}>
                <div className={styles.skeletonImage} />
                <div className={styles.skeletonLines}>
                  <div className={styles.skeletonLine} style={{ width: '40%' }} />
                  <div className={styles.skeletonLine} style={{ width: '60%' }} />
                  <div className={styles.skeletonLine} style={{ width: '25%' }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (itemCount === 0) {
    return (
      <div className={styles.page}>
        <div className={styles.container}>
          <h1 className={styles.title}>SHOPPING BAG</h1>
          <div className={styles.emptyCart}>
            <div className={styles.emptyIcon}>
              <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1">
                <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" />
                <line x1="3" y1="6" x2="21" y2="6" />
                <path d="M16 10a4 4 0 0 1-8 0" />
              </svg>
            </div>
            <h2>Your bag is empty</h2>
            <p>Looks like you haven&apos;t added anything to your bag yet.</p>
            <Link href="/" className={styles.continueShopping}>
              CONTINUE SHOPPING
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.page}>
      <div className={styles.container}>
        <div className={styles.titleRow}>
          <h1 className={styles.title}>SHOPPING BAG</h1>
          <span className={styles.itemCountLabel}>{itemCount} {itemCount === 1 ? 'item' : 'items'}</span>
        </div>

        {/* Free Shipping Progress */}
        {amountToFreeShipping > 0 && (
          <div className={styles.shippingBanner}>
            <TruckIcon />
            <span>
              You&apos;re <strong>${amountToFreeShipping.toFixed(2)}</strong> away from free shipping!
            </span>
            <div className={styles.progressBar}>
              <div className={styles.progressFill} style={{ width: `${shippingProgress}%` }} />
            </div>
          </div>
        )}
        {amountToFreeShipping === 0 && (
          <div className={`${styles.shippingBanner} ${styles.shippingBannerSuccess}`}>
            <CheckCircleIcon />
            <span>You qualify for <strong>free shipping!</strong></span>
          </div>
        )}

        <div className={styles.cartLayout}>
          {/* Cart Items */}
          <div className={styles.cartItems}>
            <div className={styles.cartHeader}>
              <span>Product</span>
              <span>Quantity</span>
              <span>Total</span>
            </div>

            {items.map((item) => {
              const name = item.product?.name || 'Product';
              const image = item.product?.images?.[0] || '/placeholder.jpg';
              const brand = item.product?.brand || 'HEAVENLY';
              const slug = item.product?.slug || '';

              return (
                <div key={item.productId} className={styles.cartItem}>
                  <div className={styles.itemDetails}>
                    <Link href={`/products/${slug}`} className={styles.itemImage}>
                      <Image src={image} alt={name} fill sizes="100px" />
                    </Link>
                    <div className={styles.itemInfo}>
                      <span className={styles.itemBrand}>{brand}</span>
                      <Link href={`/products/${slug}`} className={styles.itemName}>
                        {name}
                      </Link>
                      <span className={styles.itemPrice}>${item.price.toFixed(2)}</span>
                      <button
                        className={styles.removeBtn}
                        onClick={() => removeItem(item.productId)}
                      >
                        <TrashIcon /> Remove
                      </button>
                    </div>
                  </div>

                  <div className={styles.itemQuantity}>
                    <button
                      className={styles.quantityBtn}
                      onClick={() => updateQuantity(item.productId, item.quantity - 1)}
                      disabled={item.quantity <= 1}
                    >
                      −
                    </button>
                    <span className={styles.quantityValue}>{item.quantity}</span>
                    <button
                      className={styles.quantityBtn}
                      onClick={() => updateQuantity(item.productId, item.quantity + 1)}
                    >
                      +
                    </button>
                  </div>

                  <div className={styles.itemTotal}>
                    <span className={styles.totalPrice}>
                      ${(item.price * item.quantity).toFixed(2)}
                    </span>
                  </div>
                </div>
              );
            })}

            <div className={styles.cartActions}>
              <Link href="/" className={styles.continueLink}>
                ← Continue Shopping
              </Link>
              <button className={styles.clearBtn} onClick={clearCart}>
                Clear Bag
              </button>
            </div>
          </div>

          {/* Order Summary */}
          <div className={styles.summaryWrapper}>
            <div className={styles.orderSummary}>
              <h2 className={styles.summaryTitle}>ORDER SUMMARY</h2>

              <div className={styles.summaryRows}>
                <div className={styles.summaryRow}>
                  <span>Subtotal</span>
                  <span>${subtotal.toFixed(2)}</span>
                </div>
                <div className={styles.summaryRow}>
                  <span>Shipping</span>
                  <span className={shipping === 0 ? styles.freeLabel : ''}>
                    {shipping === 0 ? 'FREE' : `$${shipping.toFixed(2)}`}
                  </span>
                </div>
                <div className={styles.summaryRow}>
                  <span>GST (10%)</span>
                  <span>${tax.toFixed(2)}</span>
                </div>
              </div>

              <div className={styles.summaryTotal}>
                <span>Total</span>
                <span>${total.toFixed(2)}</span>
              </div>

              <button
                className={styles.checkoutBtn}
                onClick={handleCheckout}
                disabled={checkingOut}
              >
                {checkingOut ? 'PROCESSING...' : 'PROCEED TO CHECKOUT'}
              </button>

              {/* Trust badges */}
              <div className={styles.trustRow}>
                <LockIcon />
                <span>Secure checkout</span>
              </div>

              <div className={styles.paymentMethods}>
                <span>We accept</span>
                <div className={styles.paymentIcons}>
                  <span>💳</span>
                  <span>🍎</span>
                  <span>🅿️</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ─── Icons ─── */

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

function CheckCircleIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#16a34a" strokeWidth="1.5">
      <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
      <polyline points="22 4 12 14.01 9 11.01" />
    </svg>
  );
}

function TrashIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <polyline points="3 6 5 6 21 6" />
      <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
    </svg>
  );
}

function LockIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
      <path d="M7 11V7a5 5 0 0 1 10 0v4" />
    </svg>
  );
}
