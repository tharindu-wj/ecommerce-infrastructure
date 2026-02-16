'use client';

import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { Suspense } from 'react';
import styles from './page.module.css';

function ConfirmationContent() {
  const searchParams = useSearchParams();
  const orderNumber = searchParams.get('order') || 'HVY-UNKNOWN';

  return (
    <div className={styles.page}>
      <div className={styles.container}>
        <div className={styles.card}>
          <div className={styles.checkmark}>
            <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="#16a34a" strokeWidth="2">
              <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
              <polyline points="22 4 12 14.01 9 11.01" />
            </svg>
          </div>

          <h1 className={styles.title}>Order Confirmed!</h1>
          <p className={styles.subtitle}>Thank you for your purchase.</p>

          <div className={styles.orderInfo}>
            <span className={styles.orderLabel}>Order Number</span>
            <span className={styles.orderNumber}>{orderNumber}</span>
          </div>

          <p className={styles.message}>
            We&apos;ve received your order and will begin processing it shortly.
            A confirmation email has been sent to your email address.
          </p>

          <div className={styles.timeline}>
            <div className={`${styles.timelineItem} ${styles.timelineActive}`}>
              <div className={styles.timelineDot} />
              <div>
                <strong>Order Placed</strong>
                <span>Just now</span>
              </div>
            </div>
            <div className={styles.timelineItem}>
              <div className={styles.timelineDot} />
              <div>
                <strong>Processing</strong>
                <span>1–2 business days</span>
              </div>
            </div>
            <div className={styles.timelineItem}>
              <div className={styles.timelineDot} />
              <div>
                <strong>Shipped</strong>
                <span>3–5 business days</span>
              </div>
            </div>
            <div className={styles.timelineItem}>
              <div className={styles.timelineDot} />
              <div>
                <strong>Delivered</strong>
                <span>5–7 business days</span>
              </div>
            </div>
          </div>

          <div className={styles.actions}>
            <Link href="/" className={styles.shopBtn}>CONTINUE SHOPPING</Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function ConfirmationPage() {
  return (
    <Suspense fallback={
      <div className={styles.page}>
        <div className={styles.container}>
          <div className={styles.card}>
            <p>Loading...</p>
          </div>
        </div>
      </div>
    }>
      <ConfirmationContent />
    </Suspense>
  );
}
