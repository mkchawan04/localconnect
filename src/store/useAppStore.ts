import { create } from 'zustand';
import { Product, Shop, Booking, UserRole } from '../types';

interface AppState {
  selectedDistrict: string;
  setSelectedDistrict: (district: string) => void;

  searchQuery: string;
  setSearchQuery: (query: string) => void;

  selectedCategory: string | null;
  setSelectedCategory: (cat: string | null) => void;

  onlyInStock: boolean;
  setOnlyInStock: (value: boolean) => void;

  radiusKmFilter: number; // e.g. 0 means all, or 5, 10, 25
  setRadiusKmFilter: (radius: number) => void;

  activeRoleView: UserRole;
  setActiveRoleView: (role: UserRole) => void;

  selectedProductForModal: Product | null;
  setSelectedProductForModal: (product: Product | null) => void;

  selectedShopForModal: Shop | null;
  setSelectedShopForModal: (shop: Shop | null) => void;

  selectedBookingForQR: Booking | null;
  setSelectedBookingForQR: (booking: Booking | null) => void;

  userLocation: { latitude: number; longitude: number; name?: string } | null;
  setUserLocation: (loc: { latitude: number; longitude: number; name?: string } | null) => void;

  isAuthModalOpen: boolean;
  setIsAuthModalOpen: (open: boolean) => void;
  authModalDefaultTab: 'login' | 'signup';
  setAuthModalDefaultTab: (tab: 'login' | 'signup') => void;

  isMapModalOpen: boolean;
  setIsMapModalOpen: (open: boolean) => void;
  mapTargetShop: Shop | null;
  setMapTargetShop: (shop: Shop | null) => void;

  unreadNotificationCount: number;
  setUnreadNotificationCount: (count: number) => void;

  // Wishlist and Saved Shops
  wishlistProductIds: string[];
  toggleWishlistProduct: (productId: string) => void;
  savedShopIds: string[];
  toggleSavedShop: (shopId: string) => void;

  // Recently Viewed Products
  recentlyViewedProducts: Product[];
  addRecentlyViewedProduct: (product: Product) => void;

  // Legal & Support Modals
  activeLegalModal: 'privacy' | 'terms' | 'deletion' | 'complaint' | null;
  setActiveLegalModal: (modal: 'privacy' | 'terms' | 'deletion' | 'complaint' | null) => void;
}

export const useAppStore = create<AppState>((set, get) => ({
  selectedDistrict: 'Koppal',
  setSelectedDistrict: (district) => set({ selectedDistrict: district }),

  searchQuery: '',
  setSearchQuery: (query) => set({ searchQuery: query }),

  selectedCategory: null,
  setSelectedCategory: (cat) => set({ selectedCategory: cat }),

  onlyInStock: false,
  setOnlyInStock: (value) => set({ onlyInStock: value }),

  radiusKmFilter: 0,
  setRadiusKmFilter: (radius) => set({ radiusKmFilter: radius }),

  activeRoleView: 'customer',
  setActiveRoleView: (role) => set({ activeRoleView: role }),

  selectedProductForModal: null,
  setSelectedProductForModal: (product) => {
    if (product) {
      get().addRecentlyViewedProduct(product);
    }
    set({ selectedProductForModal: product });
  },

  selectedShopForModal: null,
  setSelectedShopForModal: (shop) => set({ selectedShopForModal: shop }),

  selectedBookingForQR: null,
  setSelectedBookingForQR: (booking) => set({ selectedBookingForQR: booking }),

  userLocation: { latitude: 15.3524, longitude: 76.1548, name: 'Koppal Center' },
  setUserLocation: (loc) => set({ userLocation: loc }),

  isAuthModalOpen: false,
  setIsAuthModalOpen: (open) => set({ isAuthModalOpen: open }),
  authModalDefaultTab: 'login',
  setAuthModalDefaultTab: (tab) => set({ authModalDefaultTab: tab }),

  isMapModalOpen: false,
  setIsMapModalOpen: (open) => set({ isMapModalOpen: open }),
  mapTargetShop: null,
  setMapTargetShop: (shop) => set({ mapTargetShop: shop, isMapModalOpen: true }),

  unreadNotificationCount: 0,
  setUnreadNotificationCount: (count) => set({ unreadNotificationCount: count }),

  wishlistProductIds: [],
  toggleWishlistProduct: (productId) => set((state) => ({
    wishlistProductIds: state.wishlistProductIds.includes(productId)
      ? state.wishlistProductIds.filter(id => id !== productId)
      : [...state.wishlistProductIds, productId]
  })),

  savedShopIds: [],
  toggleSavedShop: (shopId) => set((state) => ({
    savedShopIds: state.savedShopIds.includes(shopId)
      ? state.savedShopIds.filter(id => id !== shopId)
      : [...state.savedShopIds, shopId]
  })),

  recentlyViewedProducts: [],
  addRecentlyViewedProduct: (product) => set((state) => {
    const filtered = state.recentlyViewedProducts.filter(p => p.id !== product.id);
    return { recentlyViewedProducts: [product, ...filtered].slice(0, 10) };
  }),

  activeLegalModal: null,
  setActiveLegalModal: (modal) => set({ activeLegalModal: modal }),
}));

