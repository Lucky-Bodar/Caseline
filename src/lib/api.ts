import { BuyerAccount, ContactInquiryPayload, ContactInquiryRecord, Hub, OrderMetrics, OrderRecord, Product, RfqPayload, RfqRecord } from '../types';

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
  const data = contentType.includes('application/json')
    ? await res.json().catch(() => ({}))
    : {};
  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status})`);
  }
  if (!contentType.includes('application/json')) {
    throw new Error(`Non-JSON response from API (${res.status})`);
  }
  return data as T;
}

export const api = {
  getProducts: (params?: { category?: string; search?: string }) => {
    const qs = new URLSearchParams();
    if (params?.category && params.category !== 'all') qs.set('category', params.category);
    if (params?.search) qs.set('search', params.search);
    const suffix = qs.toString() ? `?${qs.toString()}` : '';
    return request<{ products: Product[]; stats: { totalUnitsShipped: number; activeCorporateClients: number; dispatchHubs: number } }>(`/products${suffix}`);
  },

  getHubs: () => request<{ hubs: Hub[] }>('/hubs'),

  createOrder: (payload: {
    companyName: string;
    gstin: string;
    poNumber: string;
    contactName: string;
    email: string;
    phone: string;
    deliveryAddress: string;
    city: string;
    pincode: string;
    hubCode: string;
    freightMode: 'PTL_PALLET' | 'FTL_DEDICATED' | 'AIR_EXPEDITE';
    items: Array<{ productId: string; quantity: number; variant?: string }>;
  }) =>
    request<{ order: OrderRecord }>('/orders', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  trackOrder: (query: string) =>
    request<{ order: OrderRecord }>(`/orders/track/${encodeURIComponent(query.trim())}`),

  listOrders: (email?: string) => {
    const qs = email ? `?email=${encodeURIComponent(email.trim())}` : '';
    return request<{ orders: OrderRecord[]; metrics: OrderMetrics }>(`/orders${qs}`);
  },

  advanceOrderStatus: (orderNumber: string, status?: string) =>
    request<{ order: OrderRecord }>(`/orders/${encodeURIComponent(orderNumber)}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    }),

  submitRfq: (payload: RfqPayload) =>
    request<{ rfq: RfqRecord }>('/rfqs', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  listRfqs: () => request<{ rfqs: RfqRecord[] }>('/rfqs'),

  saveBuyerAccount: (payload: Omit<BuyerAccount, 'creditTier'>) =>
    request<{ account: BuyerAccount }>('/accounts', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  getBuyerAccount: (email: string) =>
    request<{ account: BuyerAccount }>(`/accounts/${encodeURIComponent(email.trim())}`),

  subscribeNewsletter: (payload: { email: string; company?: string }) =>
    request<{ message: string; subscriber: { email: string; company: string } }>('/subscribe', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  submitContact: (payload: ContactInquiryPayload) =>
    request<{ inquiry: ContactInquiryRecord }>('/contact', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
};
