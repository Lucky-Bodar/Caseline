import {
  CartItem,
  ContactPayload,
  CustomRequestPayload,
  CustomRequestRecord,
  OrderRecord,
  OrderSummary,
  Product,
} from '../types';

const API_BASE = '/api';

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(options?.headers || {}),
    },
    ...options,
  });

  const contentType = res.headers.get('content-type') || '';
  const data = contentType.includes('application/json') ? await res.json().catch(() => ({})) : {};

  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status})`);
  }
  if (!contentType.includes('application/json')) {
    throw new Error(`Unexpected response from server (${res.status})`);
  }
  return data as T;
}

export function resolveUnitPrice(product: Product, quantity: number): number {
  const sorted = [...product.tiers].sort((a, b) => b.minQty - a.minQty);
  for (const t of sorted) {
    if (quantity >= t.minQty) return t.unitPrice;
  }
  return product.tiers[0].unitPrice;
}

export function calculateCartTotals(items: CartItem[], deliveryMethod: string) {
  let subtotal = 0;
  for (const it of items) {
    subtotal += resolveUnitPrice(it.product, it.quantity) * it.quantity;
  }
  subtotal = Math.round(subtotal * 100) / 100;
  // Retail catalog prices include GST cleanly; Free Shipping on all Standard orders
  const gstAmount = Math.round(((subtotal * 18) / 118) * 100) / 100;
  const shippingFee =
    items.length === 0 ? 0 : deliveryMethod === 'Express Delivery' ? 350 : 0;
  const totalAmount = Math.round((subtotal + shippingFee) * 100) / 100;
  return { subtotal, gstAmount, shippingFee, totalAmount };
}

export const api = {
  getProducts: (params?: { category?: string; search?: string }) => {
    const qs = new URLSearchParams();
    if (params?.category && params.category !== 'all') qs.set('category', params.category);
    if (params?.search) qs.set('search', params.search);
    const suffix = qs.toString() ? `?${qs.toString()}` : '';
    return request<{ products: Product[] }>(`/products${suffix}`);
  },

  createOrder: (payload: {
    customerName: string;
    companyName?: string;
    gstin?: string;
    email: string;
    phone: string;
    deliveryAddress: string;
    city: string;
    pincode: string;
    deliveryMethod: 'Standard Delivery' | 'Express Delivery';
    paymentMethod: 'UPI / Online' | 'Cash on Delivery' | 'Bank Transfer';
    items: Array<{ productId: string; quantity: number; variant?: string }>;
  }) =>
    request<{ order: OrderRecord }>('/orders', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  listOrders: (email?: string) => {
    const qs = email ? `?email=${encodeURIComponent(email.trim())}` : '';
    return request<{ orders: OrderRecord[]; summary: OrderSummary }>(`/orders${qs}`);
  },

  trackOrder: (code: string) =>
    request<{ order: OrderRecord }>(`/orders/track/${encodeURIComponent(code.trim())}`),

  advanceOrderStatus: (orderNumber: string) =>
    request<{ order: OrderRecord }>(`/orders/${encodeURIComponent(orderNumber)}/status`, {
      method: 'PATCH',
    }),

  submitCustomRequest: (payload: CustomRequestPayload) =>
    request<{ request: CustomRequestRecord }>('/custom-requests', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  submitContact: (payload: ContactPayload) =>
    request<{ inquiry: { inquiryCode: string } }>('/contact', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  subscribeNewsletter: (email: string) =>
    request<{ message: string }>('/subscribe', {
      method: 'POST',
      body: JSON.stringify({ email }),
    }),
};
