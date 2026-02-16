'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { loadStripe } from '@stripe/stripe-js';
import {
  Elements,
  PaymentElement,
  useStripe,
  useElements,
} from '@stripe/react-stripe-js';
import styles from './page.module.css';
import { useCart, LocalCartItem } from '../../context/CartContext';
import { paymentsApi } from '../../lib/api';

/* ────────────────────────────────────
   Stripe initialisation
   ──────────────────────────────────── */

const stripePromise = loadStripe(
  process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY || ''
);

/* ────────────────────────────────────
   Types
   ──────────────────────────────────── */

const STEPS = ['Shipping', 'Payment', 'Review'] as const;
type Step = (typeof STEPS)[number];

const FREE_SHIPPING_THRESHOLD = 150;

interface ShippingForm {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  address: string;
  apartment: string;
  city: string;
  state: string;
  zip: string;
  country: string;
}

const emptyShipping: ShippingForm = {
  firstName: '', lastName: '', email: '', phone: '',
  address: '', apartment: '', city: '', state: '', zip: '', country: 'Australia',
};

/* ────────────────────────────────────
   Main Checkout Page
   ──────────────────────────────────── */

export default function CheckoutPage() {
  // router used in StripePaymentStep
  const { items, itemCount, subtotal, clearCart } = useCart();
  const [step, setStep] = useState<Step>('Shipping');
  const [shipping, setShipping] = useState<ShippingForm>(emptyShipping);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [clientSecret, setClientSecret] = useState<string | null>(null);
  const [orderId, setOrderId] = useState<string | null>(null);
  const [paymentError, setPaymentError] = useState<string | null>(null);
  const [creatingIntent, setCreatingIntent] = useState(false);

  const shippingCost = subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : 15;
  const tax = subtotal * 0.1;
  const total = subtotal + shippingCost + tax;
  const stepIndex = STEPS.indexOf(step);

  // Redirect if cart is empty
  if (itemCount === 0 && !clientSecret) {
    return (
      <div className={styles.page}>
        <div className={styles.container}>
          <div className={styles.emptyState}>
            <h2>Your bag is empty</h2>
            <p>Add items to your bag before checking out.</p>
            <Link href="/" className={styles.shopLink}>CONTINUE SHOPPING</Link>
          </div>
        </div>
      </div>
    );
  }

  const validateShipping = () => {
    const errs: Record<string, string> = {};
    if (!shipping.firstName.trim()) errs.firstName = 'Required';
    if (!shipping.lastName.trim()) errs.lastName = 'Required';
    if (!shipping.email.trim()) errs.email = 'Required';
    else if (!/\S+@\S+\.\S+/.test(shipping.email)) errs.email = 'Invalid email';
    if (!shipping.address.trim()) errs.address = 'Required';
    if (!shipping.city.trim()) errs.city = 'Required';
    if (!shipping.state.trim()) errs.state = 'Required';
    if (!shipping.zip.trim()) errs.zip = 'Required';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleContinueToPayment = async () => {
    if (!validateShipping()) return;

    setCreatingIntent(true);
    setPaymentError(null);

    try {
      // Call guest-checkout to create order + payment intent
      const result = await paymentsApi.guestCheckout({
        items: items.map((i) => ({
          productId: i.productId,
          quantity: i.quantity,
          price: i.price,
        })),
        email: shipping.email,
        phone: shipping.phone || undefined,
        shippingAddress: {
          firstName: shipping.firstName,
          lastName: shipping.lastName,
          address: shipping.address,
          apartment: shipping.apartment,
          city: shipping.city,
          state: shipping.state,
          zip: shipping.zip,
          country: shipping.country,
        },
      });

      setClientSecret(result.clientSecret);
      setOrderId(result.orderId);
      setStep('Payment');
    } catch (err) {
      setPaymentError(err instanceof Error ? err.message : 'Failed to create checkout session');
    } finally {
      setCreatingIntent(false);
    }
  };

  const handleShippingChange = (field: keyof ShippingForm, value: string) => {
    setShipping((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) setErrors((prev) => { const n = { ...prev }; delete n[field]; return n; });
  };

  return (
    <div className={styles.page}>
      <div className={styles.container}>
        {/* Header */}
        <div className={styles.header}>
          <Link href="/cart" className={styles.backLink}>← Back to Bag</Link>
          <h1 className={styles.title}>CHECKOUT</h1>
        </div>

        {/* Steps Indicator */}
        <div className={styles.steps}>
          {STEPS.map((s, i) => (
            <div key={s} className={`${styles.step} ${i <= stepIndex ? styles.stepActive : ''} ${i < stepIndex ? styles.stepComplete : ''}`}>
              <span className={styles.stepNumber}>{i < stepIndex ? '✓' : i + 1}</span>
              <span className={styles.stepLabel}>{s}</span>
              {i < STEPS.length - 1 && <div className={`${styles.stepLine} ${i < stepIndex ? styles.stepLineActive : ''}`} />}
            </div>
          ))}
        </div>

        <div className={styles.layout}>
          {/* Form Area */}
          <div className={styles.formArea}>
            {step === 'Shipping' && (
              <div className={styles.stepContent}>
                <h2 className={styles.stepTitle}>Shipping Address</h2>
                <div className={styles.formGrid}>
                  <Field label="First Name" value={shipping.firstName} error={errors.firstName}
                    onChange={(v) => handleShippingChange('firstName', v)} />
                  <Field label="Last Name" value={shipping.lastName} error={errors.lastName}
                    onChange={(v) => handleShippingChange('lastName', v)} />
                  <Field label="Email" value={shipping.email} error={errors.email} type="email" span={2}
                    onChange={(v) => handleShippingChange('email', v)} />
                  <Field label="Phone (optional)" value={shipping.phone}
                    onChange={(v) => handleShippingChange('phone', v)} span={2} />
                  <Field label="Address" value={shipping.address} error={errors.address} span={2}
                    onChange={(v) => handleShippingChange('address', v)} />
                  <Field label="Apartment, suite (optional)" value={shipping.apartment} span={2}
                    onChange={(v) => handleShippingChange('apartment', v)} />
                  <Field label="City" value={shipping.city} error={errors.city}
                    onChange={(v) => handleShippingChange('city', v)} />
                  <Field label="State" value={shipping.state} error={errors.state}
                    onChange={(v) => handleShippingChange('state', v)} />
                  <Field label="Postcode" value={shipping.zip} error={errors.zip}
                    onChange={(v) => handleShippingChange('zip', v)} />
                  <Field label="Country" value={shipping.country}
                    onChange={(v) => handleShippingChange('country', v)} />
                </div>

                {paymentError && (
                  <div className={styles.errorBanner}>{paymentError}</div>
                )}

                <div className={styles.formActions}>
                  <button
                    className={styles.nextBtn}
                    onClick={handleContinueToPayment}
                    disabled={creatingIntent}
                  >
                    {creatingIntent ? (
                      <span className={styles.processingText}>
                        <span className={styles.spinner} /> Creating checkout...
                      </span>
                    ) : (
                      'Continue to Payment'
                    )}
                  </button>
                </div>
              </div>
            )}

            {step === 'Payment' && clientSecret && (
              <Elements
                stripe={stripePromise}
                options={{
                  clientSecret,
                  appearance: {
                    theme: 'stripe',
                    variables: {
                      fontFamily: '"Inter", system-ui, sans-serif',
                      borderRadius: '0px',
                      colorPrimary: '#000000',
                    },
                    rules: {
                      '.Input': {
                        border: '1px solid #e5e5e5',
                        boxShadow: 'none',
                        padding: '12px 16px',
                      },
                      '.Input:focus': {
                        border: '1px solid #000000',
                        boxShadow: 'none',
                      },
                      '.Label': {
                        fontSize: '11px',
                        fontWeight: '500',
                        textTransform: 'uppercase',
                        letterSpacing: '0.08em',
                        color: '#737373',
                      },
                    },
                  },
                }}
              >
                <StripePaymentStep
                  orderId={orderId!}
                  shipping={shipping}
                  items={items}
                  subtotal={subtotal}
                  shippingCost={shippingCost}
                  tax={tax}
                  total={total}
                  clearCart={clearCart}
                  onBack={() => setStep('Shipping')}
                />
              </Elements>
            )}
          </div>

          {/* Order Summary Sidebar */}
          <OrderSummary
            items={items}
            subtotal={subtotal}
            shippingCost={shippingCost}
            tax={tax}
            total={total}
          />
        </div>
      </div>
    </div>
  );
}

/* ────────────────────────────────────
   Stripe Payment Step (inside Elements)
   ──────────────────────────────────── */

function StripePaymentStep({
  orderId,
  shipping,
  items,
  subtotal,
  shippingCost,
  tax,
  total,
  clearCart,
  onBack,
}: {
  orderId: string;
  shipping: ShippingForm;
  items: LocalCartItem[];
  subtotal: number;
  shippingCost: number;
  tax: number;
  total: number;
  clearCart: () => void;
  onBack: () => void;
}) {
  const stripe = useStripe();
  const elements = useElements();
  const router = useRouter();
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showReview, setShowReview] = useState(false);

  if (showReview) {
    return (
      <div className={styles.stepContent}>
        <h2 className={styles.stepTitle}>Review Your Order</h2>

        <div className={styles.reviewSection}>
          <h3 className={styles.reviewLabel}>Shipping</h3>
          <p className={styles.reviewValue}>
            {shipping.firstName} {shipping.lastName}<br />
            {shipping.address}{shipping.apartment ? `, ${shipping.apartment}` : ''}<br />
            {shipping.city}, {shipping.state} {shipping.zip}<br />
            {shipping.country}
          </p>
        </div>

        <div className={styles.reviewSection}>
          <h3 className={styles.reviewLabel}>Items ({items.length})</h3>
          <div className={styles.reviewItems}>
            {items.map((item) => (
              <div key={item.productId} className={styles.reviewItem}>
                <span className={styles.reviewItemName}>
                  {item.product?.name || 'Product'} × {item.quantity}
                </span>
                <span>${(item.price * item.quantity).toFixed(2)}</span>
              </div>
            ))}
          </div>
        </div>

        <div className={styles.reviewTotals}>
          <div className={styles.summaryRow}><span>Subtotal</span><span>${subtotal.toFixed(2)}</span></div>
          <div className={styles.summaryRow}>
            <span>Shipping</span>
            <span>{shippingCost === 0 ? 'FREE' : `$${shippingCost.toFixed(2)}`}</span>
          </div>
          <div className={styles.summaryRow}><span>GST (10%)</span><span>${tax.toFixed(2)}</span></div>
          <div className={styles.summaryTotal}><span>Total</span><span>${total.toFixed(2)}</span></div>
        </div>

        {error && <div className={styles.errorBanner}>{error}</div>}

        <div className={styles.formActions}>
          <button className={styles.backBtn} onClick={() => setShowReview(false)}>← Back</button>
          <button
            className={styles.placeOrderBtn}
            onClick={handleConfirmPayment}
            disabled={processing}
          >
            {processing ? (
              <span className={styles.processingText}>
                <span className={styles.spinner} /> Processing payment...
              </span>
            ) : (
              `PAY $${total.toFixed(2)}`
            )}
          </button>
        </div>
      </div>
    );
  }

  async function handleConfirmPayment() {
    if (!stripe || !elements) return;

    setProcessing(true);
    setError(null);

    const { error: stripeError } = await stripe.confirmPayment({
      elements,
      confirmParams: {
        return_url: `${window.location.origin}/checkout/confirmation?order=${orderId}`,
        receipt_email: shipping.email,
      },
      redirect: 'if_required',
    });

    if (stripeError) {
      setError(stripeError.message || 'Payment failed. Please try again.');
      setProcessing(false);
    } else {
      // Payment succeeded without redirect
      clearCart();
      router.push(`/checkout/confirmation?order=${orderId}`);
    }
  }

  return (
    <div className={styles.stepContent}>
      <h2 className={styles.stepTitle}>Payment</h2>
      <p className={styles.stepSubtitle}>All transactions are secure and encrypted.</p>

      <div className={styles.stripeElement}>
        <PaymentElement
          options={{
            layout: 'tabs',
          }}
        />
      </div>

      {error && <div className={styles.errorBanner}>{error}</div>}

      <div className={styles.formActions}>
        <button className={styles.backBtn} onClick={onBack}>← Back</button>
        <button
          className={styles.nextBtn}
          onClick={() => setShowReview(true)}
          disabled={!stripe || !elements}
        >
          Review Order
        </button>
      </div>
    </div>
  );
}

/* ────────────────────────────────────
   Order Summary Sidebar
   ──────────────────────────────────── */

function OrderSummary({
  items,
  subtotal,
  shippingCost,
  tax,
  total,
}: {
  items: LocalCartItem[];
  subtotal: number;
  shippingCost: number;
  tax: number;
  total: number;
}) {
  return (
    <div className={styles.sidebar}>
      <div className={styles.summary}>
        <h2 className={styles.summaryTitle}>ORDER SUMMARY</h2>
        <div className={styles.summaryItems}>
          {items.map((item) => (
            <div key={item.productId} className={styles.summaryItem}>
              <div className={styles.summaryItemImage}>
                <Image
                  src={item.product?.images?.[0] || '/placeholder.jpg'}
                  alt={item.product?.name || 'Product'}
                  fill
                  sizes="56px"
                />
                <span className={styles.summaryItemQty}>{item.quantity}</span>
              </div>
              <div className={styles.summaryItemInfo}>
                <span className={styles.summaryItemName}>{item.product?.name || 'Product'}</span>
                <span className={styles.summaryItemPrice}>${(item.price * item.quantity).toFixed(2)}</span>
              </div>
            </div>
          ))}
        </div>

        <div className={styles.summaryRows}>
          <div className={styles.summaryRow}>
            <span>Subtotal</span>
            <span>${subtotal.toFixed(2)}</span>
          </div>
          <div className={styles.summaryRow}>
            <span>Shipping</span>
            <span className={shippingCost === 0 ? styles.freeLabel : ''}>
              {shippingCost === 0 ? 'FREE' : `$${shippingCost.toFixed(2)}`}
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
      </div>

      <div className={styles.trustBadges}>
        <div className={styles.trustItem}>
          <LockIcon /> Secure 256-bit encryption
        </div>
        <div className={styles.trustItem}>
          <ShieldIcon /> Buyer protection guaranteed
        </div>
      </div>
    </div>
  );
}

/* ────────────────────────────────────
   Field Component
   ──────────────────────────────────── */

function Field({ label, value, error, onChange, type = 'text', span, placeholder }: {
  label: string;
  value: string;
  error?: string;
  onChange: (v: string) => void;
  type?: string;
  span?: number;
  placeholder?: string;
}) {
  return (
    <div className={`${styles.field} ${span === 2 ? styles.fieldSpan2 : ''}`}>
      <label className={styles.fieldLabel}>{label}</label>
      <input
        className={`${styles.fieldInput} ${error ? styles.fieldError : ''}`}
        type={type}
        value={value}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
      />
      {error && <span className={styles.fieldErrorText}>{error}</span>}
    </div>
  );
}

/* ────────────────────────────────────
   Icons
   ──────────────────────────────────── */

function LockIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
      <path d="M7 11V7a5 5 0 0 1 10 0v4" />
    </svg>
  );
}

function ShieldIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
    </svg>
  );
}
