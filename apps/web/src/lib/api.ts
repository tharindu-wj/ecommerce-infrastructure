// API Client for E-commerce Frontend
// Connects to NestJS backend at localhost:3000/api

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000/api';

// Types
export interface Product {
  _id: string;
  name: string;
  slug: string;
  description: string;
  price: number;
  stock: number;
  images?: string[];
  categoryId?: string;
  brand?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Category {
  _id: string;
  name: string;
  slug: string;
  description?: string;
}

export interface CartItem {
  productId: string;
  quantity: number;
  price: number;
}

export interface Cart {
  _id: string;
  userId: string;
  items: CartItem[];
  createdAt: string;
  updatedAt: string;
}

export interface User {
  _id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: string;
}

export interface AuthResponse {
  access_token: string;
  user?: User;
}

export interface Order {
  _id: string;
  userId: string;
  items: CartItem[];
  total: number;
  tax: number;
  status: string;
  shippingAddress: {
    street: string;
    city: string;
    state: string;
    zip: string;
  };
  createdAt: string;
}

// API Error class
export class ApiError extends Error {
  constructor(public status: number, message: string) {
    super(message);
    this.name = 'ApiError';
  }
}

// Helper function for API requests
async function apiRequest<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const token = typeof window !== 'undefined' ? localStorage.getItem('auth_token') : null;
  
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
    ...(token && { Authorization: `Bearer ${token}` }),
    ...options.headers,
  };

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers,
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new ApiError(response.status, errorData.message || 'API request failed');
  }

  return response.json();
}

// Auth API
export const authApi = {
  async login(email: string, password: string): Promise<AuthResponse> {
    const response = await apiRequest<AuthResponse>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    if (response.access_token) {
      localStorage.setItem('auth_token', response.access_token);
    }
    return response;
  },

  async register(data: { email: string; password: string; firstName: string; lastName: string }): Promise<AuthResponse> {
    const response = await apiRequest<AuthResponse>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(data),
    });
    if (response.access_token) {
      localStorage.setItem('auth_token', response.access_token);
    }
    return response;
  },

  logout(): void {
    localStorage.removeItem('auth_token');
  },

  isAuthenticated(): boolean {
    return typeof window !== 'undefined' && !!localStorage.getItem('auth_token');
  },
};

// Products API
export const productsApi = {
  async getAll(params?: { categoryId?: string; limit?: number; offset?: number }): Promise<Product[]> {
    const searchParams = new URLSearchParams();
    if (params?.categoryId) searchParams.set('categoryId', params.categoryId);
    if (params?.limit) searchParams.set('limit', params.limit.toString());
    if (params?.offset) searchParams.set('offset', params.offset.toString());
    
    const query = searchParams.toString();
    return apiRequest<Product[]>(`/products${query ? `?${query}` : ''}`);
  },

  async getBySlug(slug: string): Promise<Product> {
    return apiRequest<Product>(`/products/slug/${slug}`);
  },

  async getById(id: string): Promise<Product> {
    return apiRequest<Product>(`/products/${id}`);
  },
};

// Categories API
export const categoriesApi = {
  async getAll(): Promise<Category[]> {
    return apiRequest<Category[]>('/categories');
  },

  async getBySlug(slug: string): Promise<Category> {
    return apiRequest<Category>(`/categories/slug/${slug}`);
  },
};

// Cart API
export const cartApi = {
  async get(): Promise<Cart> {
    return apiRequest<Cart>('/cart');
  },

  async addItem(productId: string, quantity: number, price: number): Promise<Cart> {
    return apiRequest<Cart>('/cart/items', {
      method: 'POST',
      body: JSON.stringify({ productId, quantity, price }),
    });
  },

  async updateItem(productId: string, quantity: number): Promise<Cart> {
    return apiRequest<Cart>(`/cart/items/${productId}`, {
      method: 'PUT',
      body: JSON.stringify({ quantity }),
    });
  },

  async removeItem(productId: string): Promise<Cart> {
    return apiRequest<Cart>(`/cart/items/${productId}`, {
      method: 'DELETE',
    });
  },

  async clear(): Promise<void> {
    return apiRequest<void>('/cart', {
      method: 'DELETE',
    });
  },
};

// Orders API
export const ordersApi = {
  async create(shippingAddress: { street: string; city: string; state: string; zip: string }): Promise<Order> {
    return apiRequest<Order>('/orders', {
      method: 'POST',
      body: JSON.stringify({ shippingAddress }),
    });
  },

  async getAll(): Promise<Order[]> {
    return apiRequest<Order[]>('/orders');
  },

  async getById(id: string): Promise<Order> {
    return apiRequest<Order>(`/orders/${id}`);
  },
};

// Payments API
export const paymentsApi = {
  async createPaymentIntent(orderId: string): Promise<{ clientSecret: string }> {
    return apiRequest<{ clientSecret: string }>('/payments/create-intent', {
      method: 'POST',
      body: JSON.stringify({ orderId }),
    });
  },

  async guestCheckout(data: {
    items: { productId: string; quantity: number; price: number }[];
    email: string;
    phone?: string;
    shippingAddress: Record<string, string>;
  }): Promise<{ clientSecret: string; orderId: string }> {
    return apiRequest<{ clientSecret: string; orderId: string }>('/payments/guest-checkout', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },
};

// Health API
export const healthApi = {
  async check(): Promise<{ status: string }> {
    return apiRequest<{ status: string }>('/health');
  },
};
