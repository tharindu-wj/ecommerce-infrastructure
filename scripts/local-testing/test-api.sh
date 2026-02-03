#!/bin/bash

# Backend API Test Script
# Prerequisites: API server running on localhost:3000

BASE_URL="http://localhost:3000/api"

echo "============================================"
echo "Backend API Test Suite"
echo "============================================"

# Phase 1: Health Check
echo ""
echo "Phase 1: Health Check"
echo "--------------------------------------------"
HEALTH=$(curl -s "$BASE_URL/health")
echo "GET /api/health: $HEALTH"

# Phase 2: Authentication
echo ""
echo "Phase 2: Authentication"
echo "--------------------------------------------"

# Register
REGISTER_RESULT=$(curl -s -X POST "$BASE_URL/auth/register" \
  -H "Content-Type: application/json" \
  -d '{"email":"testuser@example.com","password":"password123","name":"Test User"}')
echo "POST /api/auth/register: $REGISTER_RESULT"

# Login
LOGIN_RESULT=$(curl -s -X POST "$BASE_URL/auth/login" \
  -H "Content-Type: application/json" \
  -d '{"email":"testuser@example.com","password":"password123"}')
echo "POST /api/auth/login: $LOGIN_RESULT"

# Extract token (using grep and sed)
TOKEN=$(echo $LOGIN_RESULT | grep -o '"access_token":"[^"]*"' | sed 's/"access_token":"//;s/"//')
echo "Extracted Token: ${TOKEN:0:20}..."

if [ -z "$TOKEN" ]; then
  echo "ERROR: Failed to get token, stopping tests"
  exit 1
fi

# Phase 3: Catalog (Admin operations)
echo ""
echo "Phase 3: Catalog"
echo "--------------------------------------------"

# Create Category
CATEGORY_RESULT=$(curl -s -X POST "$BASE_URL/categories" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{"name":"Electronics","slug":"electronics","description":"Electronic devices"}')
echo "POST /api/categories: $CATEGORY_RESULT"

# List Categories (public)
CATEGORIES=$(curl -s "$BASE_URL/categories")
echo "GET /api/categories: $CATEGORIES"

# Create Product
PRODUCT_RESULT=$(curl -s -X POST "$BASE_URL/products" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{"name":"Smartphone","slug":"smartphone","description":"Latest smartphone","price":999.99,"stock":100}')
echo "POST /api/products: $PRODUCT_RESULT"

# Extract product ID
PRODUCT_ID=$(echo $PRODUCT_RESULT | grep -o '"_id":"[^"]*"' | head -1 | sed 's/"_id":"//;s/"//')
echo "Product ID: $PRODUCT_ID"

# List Products (public)
PRODUCTS=$(curl -s "$BASE_URL/products")
echo "GET /api/products: $PRODUCTS"

# Phase 4: Cart
echo ""
echo "Phase 4: Cart"
echo "--------------------------------------------"

# Get Cart
CART=$(curl -s "$BASE_URL/cart" -H "Authorization: Bearer $TOKEN")
echo "GET /api/cart: $CART"

# Add Item to Cart
if [ -n "$PRODUCT_ID" ]; then
  ADD_RESULT=$(curl -s -X POST "$BASE_URL/cart/items" \
    -H "Content-Type: application/json" \
    -H "Authorization: Bearer $TOKEN" \
    -d "{\"productId\":\"$PRODUCT_ID\",\"quantity\":2,\"price\":999.99}")
  echo "POST /api/cart/items: $ADD_RESULT"
fi

# Get Cart again
CART_UPDATED=$(curl -s "$BASE_URL/cart" -H "Authorization: Bearer $TOKEN")
echo "GET /api/cart (after add): $CART_UPDATED"

# Phase 5: Orders
echo ""
echo "Phase 5: Orders"
echo "--------------------------------------------"

# Create Order
ORDER_RESULT=$(curl -s -X POST "$BASE_URL/orders" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{"shippingAddress":{"street":"123 Main St","city":"Sydney","state":"NSW","zip":"2000"}}')
echo "POST /api/orders: $ORDER_RESULT"

# Extract Order ID
ORDER_ID=$(echo $ORDER_RESULT | grep -o '"_id":"[^"]*"' | head -1 | sed 's/"_id":"//;s/"//')
echo "Order ID: $ORDER_ID"

# List Orders
ORDERS=$(curl -s "$BASE_URL/orders" -H "Authorization: Bearer $TOKEN")
echo "GET /api/orders: $ORDERS"

# Phase 6: Payments
echo ""
echo "Phase 6: Payments"
echo "--------------------------------------------"

if [ -n "$ORDER_ID" ]; then
  PAYMENT_RESULT=$(curl -s -X POST "$BASE_URL/payments/create-intent" \
    -H "Content-Type: application/json" \
    -H "Authorization: Bearer $TOKEN" \
    -d "{\"orderId\":\"$ORDER_ID\"}")
  echo "POST /api/payments/create-intent: $PAYMENT_RESULT"
fi

echo ""
echo "============================================"
echo "Test Suite Complete"
echo "============================================"
