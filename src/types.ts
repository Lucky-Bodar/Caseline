export interface PriceTier {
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
  tiers: PriceTier[];
  highlights: string[];
}

export interface ManifestItem {
  product: Product;
  quantity: number;
  selectedVariant?: string;
}

export interface Hub {
  code: string;
  city: string;
  facilityName: string;
  corridor: string;
  dispatchSla: string;
  dailyPalletCapacity: number;
  activeTrucks: number;
  cutoffTime: string;
  serviceZones: string[];
  imageUrl: string;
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
  items: OrderItemSnapshot[];
  subtotal: number;
  gstAmount: number;
  freightFee: number;
  totalAmount: number;
  status: string;
  trackingEvents: TrackingEvent[];
  createdAt: string;
}

export interface RfqPayload {
  companyName: string;
  gstin: string;
  contactName: string;
  email: string;
  phone: string;
  category: string;
  dimensions: string;
  monthlyVolume: number;
  printSpec: string;
  destinationPincode: string;
  notes: string;
}

export interface RfqRecord extends RfqPayload {
  rfqCode: string;
  estimatedUnitRange: string;
  status: string;
  createdAt: string;
}

export interface BuyerAccount {
  email: string;
  companyName: string;
  gstin: string;
  contactName: string;
  phone: string;
  defaultAddress: string;
  defaultCity: string;
  defaultPincode: string;
  creditTier: string;
}

export interface OrderMetrics {
  totalOrders: number;
  totalRevenue: number;
  totalUnitsOrdered: number;
  activeDispatches: number;
}

export interface ContactInquiryPayload {
  name: string;
  companyName: string;
  email: string;
  phone: string;
  topic: string;
  message: string;
}

export interface ContactInquiryRecord extends ContactInquiryPayload {
  inquiryCode: string;
  status: string;
  createdAt: string;
}
