export type UserRole = 'customer' | 'shop_owner' | 'admin' | 'staff';

export interface UserProfile {
  uid: string;
  email: string;
  name: string;
  phone?: string;
  role: UserRole;
  district?: string;
  createdAt: string;
  photoURL?: string;
  associatedShopId?: string;
  isSuspended?: boolean;
  emailVerified?: boolean;
  lastLoginAt?: string;
  activeSessionsCount?: number;
  wishlistProductIds?: string[];
  savedShopIds?: string[];
}

export interface District {
  id: string;
  name: string;
  state: string;
  activeShopsCount: number;
  latitude: number;
  longitude: number;
}

export interface Shop {
  id: string;
  ownerId: string;
  ownerName?: string;
  ownerPhotoUrl?: string;
  name: string;
  category: string;
  district: string;
  address: string;
  phone: string;
  latitude: number;
  longitude: number;
  logoUrl?: string;
  bannerUrl?: string;
  images?: string[];
  isVerified?: boolean;
  isOpen?: boolean;
  manualOverrideStatus?: 'auto' | 'open' | 'closed';
  isHolidayMode?: boolean;
  holidayNote?: string;
  ownerAway?: boolean;
  openingHours: string;
  closedDays?: string[]; // e.g. ['Sunday']
  deliveryRadiusKm?: number;
  upiId?: string;

  // Verification Documents
  aadhaarNumber?: string;
  aadhaarDocUrl?: string;
  gstin?: string;
  gstDocUrl?: string;
  panNumber?: string;
  licenseDocUrl?: string;
  rejectionReason?: string;

  rating: number;
  reviewCount: number;
  createdAt: string;
  description?: string;
  distanceKm?: number;
}

export interface ProductVariant {
  id: string;
  name: string; // e.g., '500ml', '1 Litre', 'XL'
  price: number;
  stockCount: number;
  sku?: string;
}

export interface Product {
  id: string;
  shopId: string;
  shopName: string;
  district: string;
  name: string;
  category: string;
  description: string;
  price: number;
  offerPrice?: number;
  inStock: boolean;
  stockCount: number;
  lowStockThreshold?: number; // default 5
  unit: string; // e.g., 'pcs', 'kg', 'g', 'l', 'ml', 'pack', 'box'
  weight?: string; // e.g., '500g', '1kg'
  imageUrls: string[];
  barcode?: string;
  sku?: string;
  brand?: string;
  batchNumber?: string;
  manufacturingDate?: string;
  expiryDate?: string;
  gstPercent?: number; // e.g. 5, 12, 18
  discountPercent?: number;
  variants?: ProductVariant[];
  isAvailableForReservation: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Category {
  id: string;
  name: string;
  iconName: string;
  image?: string;
  description: string;
}

export type BookingStatus = 'pending' | 'confirmed' | 'ready_for_pickup' | 'completed' | 'cancelled' | 'expired';
export type PaymentMethod = 'counter_cash' | 'upi_qr' | 'razorpay' | 'deposit';

export interface Booking {
  id: string;
  bookingCode: string;
  customerId: string;
  customerName: string;
  customerPhone: string;
  shopId: string;
  shopName: string;
  shopAddress: string;
  shopPhone: string;
  productId: string;
  productName: string;
  productPrice: number;
  productImage?: string;
  quantity: number;
  totalAmount: number;
  depositAmount?: number;
  paymentMethod?: PaymentMethod;
  paymentStatus?: 'pending' | 'paid' | 'refunded';
  transactionId?: string;
  status: BookingStatus;
  createdAt: string;
  expiresAt: string;
  pickupTimeNote?: string;
  notes?: string;
  extensionRequested?: boolean;
  extendedByMinutes?: number;
  cancellationReason?: string;
}

export interface Review {
  id: string;
  shopId: string;
  productId?: string;
  customerId: string;
  customerName: string;
  customerPhoto?: string;
  rating: number;
  comment: string;
  photos?: string[];
  isVerifiedBuyer?: boolean;
  isReported?: boolean;
  reportReason?: string;
  createdAt: string;
}

export interface NotificationItem {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: 'booking' | 'stock' | 'verification' | 'system' | 'offer' | 'complaint';
  read: boolean;
  createdAt: string;
  link?: string;
}

export interface Offer {
  id: string;
  shopId: string;
  shopName: string;
  district: string;
  title: string;
  description: string;
  discountPercent: number;
  validTill: string;
  code: string;
  bannerUrl?: string;
  productIds?: string[];
}

export interface StaffAccount {
  id: string;
  shopId: string;
  name: string;
  email: string;
  phone: string;
  role: 'counter_staff' | 'inventory_manager';
  createdAt: string;
}

export interface InventoryLog {
  id: string;
  shopId: string;
  productId: string;
  productName: string;
  changeType: 'add' | 'manual_edit' | 'reservation' | 'fulfillment' | 'cancellation' | 'csv_import';
  quantityChanged: number; // e.g. -1 or +10
  newStockCount: number;
  performedBy: string;
  timestamp: string;
  notes?: string;
}

export interface Complaint {
  id: string;
  customerId: string;
  customerName: string;
  customerEmail: string;
  shopId?: string;
  shopName?: string;
  subject: string;
  description: string;
  status: 'open' | 'investigating' | 'resolved' | 'rejected';
  adminNotes?: string;
  createdAt: string;
}

export interface AnalyticsData {
  id: string;
  shopId: string;
  views: number;
  reservationsCount: number;
  completedOrdersCount: number;
  revenue: number;
  date: string;
}

