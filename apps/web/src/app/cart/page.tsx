'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useState } from 'react';
import styles from './page.module.css';
import { useCart } from '../../context/CartContext';
import { ordersApi } from '../../lib/api';

export default function CartPage() {
  const { cart, updateItem, removeItem, clearCart, itemCount, subtotal } = useCart();
  const [checkingOut, setCheckingOut] = useState(false);

  const shipping = subtotal >= 100 ? 0 : 15;
  const tax = subtotal * 0.1;
  const total = subtotal + shipping + tax;

  const handleCheckout = async () => {
    setCheckingOut(true);
    try {
      // Mock address
      const address = {
        street: '123 Fashion St',
        city: 'Sydney',
        state: 'NSW',
        zip: '2000'
      };
      await ordersApi.create(address);
      await clearCart();
      alert('Order placed successfully! Thank you for your purchase.');
      window.location.href = '/'; 
    } catch (err) {
      alert('Checkout failed: ' + (err instanceof Error ? err.message : 'Unknown error'));
    } finally {
      setCheckingOut(false);
    }
  };

  if (!cart || itemCount === 0) {
    return (
      <div className={styles.page}>
        <div className={styles.container}>
          <h1 className={styles.title}>SHOPPING BAG</h1>
          <div className={styles.emptyCart}>
            <p>Your shopping bag is empty</p>
            <Link href="/" className={styles.continueShopping}>
              Continue Shopping
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.page}>
      <div className={styles.container}>
        <h1 className={styles.title}>SHOPPING BAG</h1>

        <div className={styles.cartLayout}>
          {/* Cart Items */}
          <div className={styles.cartItems}>
            <div className={styles.cartHeader}>
              <span>Product</span>
              <span>Quantity</span>
              <span>Total</span>
            </div>

            {cart.items.map((item) => {
              // Safety casts in case populated product is loose type
              const product = item.productId as any; 
              const name = product?.name || 'Product';
              const image = product?.images?.[0] || '/placeholder.jpg';
              const brand = product?.brand || 'HEAVENLY';
              
              return (
                <div key={item.productId} className={styles.cartItem}>
                  <div className={styles.itemDetails}>
                    <div className={styles.itemImage}>
                      <Image
                        src={image}
                        alt={name}
                        fill
                        sizes="120px"
                      />
                    </div>
                    <div className={styles.itemInfo}>
                      <span className={styles.itemBrand}>{brand}</span>
                      <Link href={`/products/${product?.slug || ''}`} className={styles.itemName}>
                        {name}
                      </Link>
                      <span className={styles.itemPrice}>${item.price.toFixed(2)}</span>
                    </div>
                  </div>

                  <div className={styles.itemQuantity}>
                    <button
                      className={styles.quantityBtn}
                      onClick={() => updateItem(product._id || item.productId, item.quantity - 1)}
                      disabled={item.quantity <= 1}
                    >
                      −
                    </button>
                    <span className={styles.quantityValue}>{item.quantity}</span>
                    <button
                      className={styles.quantityBtn}
                      onClick={() => updateItem(product._id || item.productId, item.quantity + 1)}
                    >
                      +
                    </button>
                  </div>

                  <div className={styles.itemTotal}>
                    <span className={styles.totalPrice}>
                      ${(item.price * item.quantity).toFixed(2)}
                    </span>
                    <button
                      className={styles.removeBtn}
                      onClick={() => removeItem(product._id || item.productId)}
                    >
                      Remove
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Order Summary */}
          <div className={styles.orderSummary}>
            <h2 className={styles.summaryTitle}>ORDER SUMMARY</h2>

            <div className={styles.summaryRows}>
              <div className={styles.summaryRow}>
                <span>Subtotal</span>
                <span>${subtotal.toFixed(2)}</span>
              </div>
              <div className={styles.summaryRow}>
                <span>Shipping</span>
                <span>{shipping === 0 ? 'FREE' : `$${shipping.toFixed(2)}`}</span>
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
          </div>
        </div>
      </div>
    </div>
  );
}
