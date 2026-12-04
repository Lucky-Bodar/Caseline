export interface PricePack {
  minQty: number;
  label: string;
  unitPrice: number;
}

export interface Product {
  id: string;
  sku: string;
  name: string;
  categoryId: string;
  categoryName: string;
  shortDesc: string;
  fullDesc: string;
  imageUrl: string;
  secondaryImageUrl: string;
  specMaterial: string;
  specDimensions: string;
  specStrength: string;
  unitWeightGrams: number;
  packMultiple: number;
  palletCapacity: number;
  leadTimeDays: number;
  badge: string;
  variants?: string[];
  tiers: PricePack[];
  highlights: string[];
}

export interface CartItem {
  product: Product;
  quantity: number;
  selectedVariant?: string;
}

export interface TrackingEvent {
  timestamp: string;
  location: string;
  status: string;
  detail: string;
}

export interface OrderItemSnapshot {
  sku: string;
  name: string;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
}

export interface OrderRecord {
  orderNumber: string;
  trackingCode: string;
  customerName: string;
  companyName: string;
  gstin: string;
  email: string;
  phone: string;
  deliveryAddress: string;
  city: string;
  pincode: string;
  deliveryMethod: string;
  paymentMethod: string;
  items: OrderItemSnapshot[];
  subtotal: number;
  gstAmount: number;
  shippingFee: number;
  totalAmount: number;
  status: string;
  trackingEvents: TrackingEvent[];
  createdAt: string;
}

export interface OrderSummary {
  totalOrders: number;
  totalRevenue: number;
  totalItemsOrdered: number;
  activeOrders: number;
}

export interface CustomRequestPayload {
  name: string;
  companyName?: string;
  email: string;
  phone: string;
  category: string;
  sizeDetails: string;
  quantity: number;
  notes?: string;
}

export interface CustomRequestRecord extends CustomRequestPayload {
  requestCode: string;
  status: string;
  createdAt: string;
}

export interface ContactPayload {
  name: string;
  email: string;
  phone?: string;
  message: string;
}
