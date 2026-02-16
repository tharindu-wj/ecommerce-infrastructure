# HEAVENLY — Fashion E-Commerce Platform

A full-stack e-commerce platform for a premium Australian fashion brand, built with an Nx monorepo architecture.

## Tech Stack

| Layer           | Technology                            |
| --------------- | ------------------------------------- |
| **Frontend**    | Next.js 16, React 19, Stripe Elements |
| **Backend**     | NestJS 11, Mongoose ODM               |
| **Database**    | MongoDB                               |
| **Payments**    | Stripe (PaymentElement + Webhooks)    |
| **Cloud**       | AWS CDK (S3, SQS, Secrets Manager)    |
| **Local Cloud** | LocalStack                            |
| **Monorepo**    | Nx 22                                 |

## Project Structure

```
ecommerce-infra/
├── apps/
│   ├── api/          # NestJS REST API (port 3000)
│   ├── web/          # Next.js storefront (port 3001)
│   ├── worker/       # SQS consumer for async tasks
│   └── infra/        # AWS CDK infrastructure stacks
├── libs/
│   ├── shared/       # Config module, validation schemas
│   └── contracts/    # Shared TypeScript interfaces
├── scripts/
│   └── seed-local.js # Database seeder with sample products
└── docker-compose.yml
```

### Backend Modules (`apps/api`)

| Module           | Purpose                                 |
| ---------------- | --------------------------------------- |
| `AuthModule`     | JWT authentication, registration, login |
| `CatalogModule`  | Products & categories CRUD              |
| `CartModule`     | Server-side shopping cart               |
| `OrdersModule`   | Order creation (auth + guest)           |
| `PaymentsModule` | Stripe PaymentIntents + webhooks        |
| `EventsModule`   | SQS event publisher                     |
| `HealthModule`   | Health check endpoint                   |

### Frontend Pages (`apps/web`)

| Route                    | Page                                              |
| ------------------------ | ------------------------------------------------- |
| `/`                      | Homepage with featured products                   |
| `/[category]`            | Category listing with filters                     |
| `/products/[slug]`       | Product detail (images, sizes, add to cart)       |
| `/cart`                  | Shopping bag with order summary                   |
| `/checkout`              | Multi-step checkout (Shipping → Payment → Review) |
| `/checkout/confirmation` | Order confirmation with delivery timeline         |
| `/login`                 | Authentication page                               |

---

## Getting Started

### Prerequisites

- **Node.js** ≥ 20
- **Docker** (for MongoDB and LocalStack)
- **Stripe account** ([dashboard.stripe.com](https://dashboard.stripe.com)) for test API keys

### 1. Install Dependencies

```bash
npm install
```

### 2. Start Infrastructure

```bash
docker compose up -d
```

This starts:

- **MongoDB** on `localhost:27017`
- **LocalStack** on `localhost:4566` (S3, SQS, Secrets Manager)

### 3. Configure Environment

Copy and edit the environment file:

```bash
cp .env .env.local
```

Edit `.env.local` with your values:

```env
# MongoDB
MONGODB_URI=mongodb://localhost:27017/ecom

# Auth
AUTH_SECRET=<at-least-32-characters-secret>

# AWS / LocalStack
AWS_REGION=us-east-1
AWS_ENDPOINT_URL=http://localhost:4566
SQS_QUEUE_URL=http://localhost:4566/000000000000/ecom-events
S3_BUCKET_NAME=ecom-assets

# Stripe
STRIPE_SECRET_KEY=sk_test_your_key_here
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_your_key_here
STRIPE_WEBHOOK_SECRET=whsec_your_webhook_secret

# Frontend
APP_ORIGIN=http://localhost:3001
API_BASE_URL=http://localhost:3000/api
```

### 4. Seed the Database

```bash
node scripts/seed-local.js
```

This creates sample categories and products with images.

### 5. Build & Run the Backend

```bash
npx nx build api
node dist/apps/api/main.js
```

API runs at `http://localhost:3000/api`

### 6. Run the Frontend

```bash
npx nx run web:dev --port 3001
```

Storefront runs at `http://localhost:3001`

---

## API Endpoints

### Public

| Method | Endpoint                       | Description                                           |
| ------ | ------------------------------ | ----------------------------------------------------- |
| `GET`  | `/api/health`                  | Health check                                          |
| `GET`  | `/api/products`                | List products (with pagination & filters)             |
| `GET`  | `/api/products/:id`            | Get product by ID                                     |
| `GET`  | `/api/products/slug/:slug`     | Get product by slug                                   |
| `GET`  | `/api/categories`              | List categories                                       |
| `POST` | `/api/auth/register`           | Register new user                                     |
| `POST` | `/api/auth/login`              | Login (returns JWT)                                   |
| `POST` | `/api/payments/guest-checkout` | Guest checkout (creates order + Stripe PaymentIntent) |
| `POST` | `/api/payments/webhook`        | Stripe webhook handler                                |

### Authenticated (JWT required)

| Method   | Endpoint                      | Description                           |
| -------- | ----------------------------- | ------------------------------------- |
| `GET`    | `/api/cart`                   | Get user's cart                       |
| `POST`   | `/api/cart/items`             | Add item to cart                      |
| `PUT`    | `/api/cart/items/:productId`  | Update cart item quantity             |
| `DELETE` | `/api/cart/items/:productId`  | Remove item from cart                 |
| `POST`   | `/api/orders`                 | Create order from cart                |
| `GET`    | `/api/orders`                 | List user's orders                    |
| `GET`    | `/api/orders/:id`             | Get order by ID                       |
| `POST`   | `/api/payments/create-intent` | Create Stripe PaymentIntent for order |

---

## Checkout Flow

The checkout supports **guest checkout** (no login required):

1. **Cart** — Items stored in `localStorage`; enriched with product data on load
2. **Shipping** — Address form with validation
3. **Payment** — Stripe `PaymentElement` (supports cards, bank transfers, etc.)
4. **Review** — Order summary before payment confirmation
5. **Confirmation** — Order number and delivery timeline

### Stripe Test Cards

| Card Number           | Scenario                 |
| --------------------- | ------------------------ |
| `4242 4242 4242 4242` | Successful payment       |
| `4000 0000 0000 3220` | 3D Secure authentication |
| `4000 0000 0000 9995` | Declined payment         |

Use any future expiry date and any 3-digit CVC.

---

## Development Commands

```bash
# Build
npx nx build api              # Build backend
npx nx build web              # Build frontend
npx nx run-many -t build      # Build all projects

# Dev servers
npx nx run web:dev --port 3001        # Frontend dev server
node dist/apps/api/main.js            # Backend (build first)

# Lint & Format
npx nx run-many -t lint        # Lint all
npx prettier --write .         # Format all

# Testing
npx nx test api                # Backend unit tests
npx nx test web                # Frontend tests

# Infrastructure
npx nx run infra:deploy        # Deploy CDK stacks to LocalStack
npx nx run infra:destroy       # Tear down CDK stacks

# Database
node scripts/seed-local.js     # Seed products & categories
```

---

## Architecture

```
┌─────────────┐    ┌─────────────┐    ┌─────────────┐
│   Next.js   │───▶│   NestJS    │───▶│   MongoDB   │
│  Storefront │    │     API     │    │             │
└─────────────┘    └──────┬──────┘    └─────────────┘
                          │
                    ┌─────┴─────┐
                    │           │
              ┌─────▼─────┐ ┌──▼──────────┐
              │   Stripe  │ │  SQS Queue  │
              │ Payments  │ │  (Events)   │
              └───────────┘ └──────┬──────┘
                                   │
                            ┌──────▼──────┐
                            │   Worker    │
                            │ (Inventory) │
                            └─────────────┘
```

## License

MIT
