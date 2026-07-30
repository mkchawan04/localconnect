import { collection, getDocs, doc, setDoc, writeBatch } from 'firebase/firestore';
import { db } from './firebase';
import { Category, District, Product, Shop, Offer } from '../types';

export const INITIAL_DISTRICTS: District[] = [
  { id: 'koppal', name: 'Koppal', state: 'Karnataka', activeShopsCount: 12, latitude: 15.3524, longitude: 76.1548 },
  { id: 'gangavathi', name: 'Gangavathi', state: 'Karnataka', activeShopsCount: 15, latitude: 15.4300, longitude: 76.5300 },
  { id: 'hospet', name: 'Hospet', state: 'Karnataka', activeShopsCount: 18, latitude: 15.2689, longitude: 76.3909 },
  { id: 'raichur', name: 'Raichur', state: 'Karnataka', activeShopsCount: 14, latitude: 16.2076, longitude: 77.3463 },
];

export const INITIAL_CATEGORIES: Category[] = [
  { id: 'cat-1', name: 'Electronics & Mobiles', iconName: 'Smartphone', description: 'Smartphones, accessories, repair parts, and home appliances' },
  { id: 'cat-2', name: 'Groceries & Provisions', iconName: 'ShoppingBag', description: 'Fresh rice, pulses, cooking oils, snacks and daily kitchen needs' },
  { id: 'cat-3', name: 'Medicines & Health', iconName: 'Pill', description: 'Prescription drugs, healthcare supplements, and wellness tools' },
  { id: 'cat-4', name: 'Hardware & Tools', iconName: 'Wrench', description: 'Electrical fittings, plumbing items, power tools and construction materials' },
  { id: 'cat-5', name: 'Fashion & Apparel', iconName: 'Shirt', description: 'Traditional wear, casual clothing, footwear and accessories' },
  { id: 'cat-6', name: 'Automobile & Spares', iconName: 'Car', description: 'Bike and car batteries, lubricants, helmets and spare parts' },
];

export const INITIAL_SHOPS: Shop[] = [
  {
    id: 'shop-koppal-elec',
    ownerId: 'demo-owner-1',
    ownerName: 'Ramesh Kumar',
    name: 'Koppal Digital & Mobiles',
    category: 'Electronics & Mobiles',
    district: 'Koppal',
    address: 'Near Clock Tower, Main Bazaar Road, Koppal',
    phone: '+91 98450 12345',
    latitude: 15.3530,
    longitude: 76.1552,
    logoUrl: 'https://images.unsplash.com/photo-1550009158-9ebf69173e03?w=300&auto=format&fit=crop&q=80',
    images: [
      'https://images.unsplash.com/photo-1526738549149-8e07eca6c147?w=800&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=800&auto=format&fit=crop&q=80'
    ],
    isVerified: true,
    isOpen: true,
    openingHours: '09:00 AM - 09:00 PM',
    rating: 4.8,
    reviewCount: 34,
    createdAt: new Date().toISOString(),
    description: 'Authorized seller for Samsung, Xiaomi, Realme, and genuine mobile accessories in Koppal.'
  },
  {
    id: 'shop-gangavathi-mart',
    ownerId: 'demo-owner-2',
    ownerName: 'Manjunath Swamy',
    name: 'Gangavathi Super Traders',
    category: 'Groceries & Provisions',
    district: 'Gangavathi',
    address: 'Opp. New Bus Stand, MG Road, Gangavathi',
    phone: '+91 99012 34567',
    latitude: 15.4312,
    longitude: 76.5320,
    logoUrl: 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=300&auto=format&fit=crop&q=80',
    images: [
      'https://images.unsplash.com/photo-1604719312566-8912e9227c6a?w=800&auto=format&fit=crop&q=80'
    ],
    isVerified: true,
    isOpen: true,
    openingHours: '08:00 AM - 09:30 PM',
    rating: 4.7,
    reviewCount: 52,
    createdAt: new Date().toISOString(),
    description: 'Premium Sona Masoori Rice directly from Gangavathi mills, pure ghee, and organic spices.'
  },
  {
    id: 'shop-hospet-hardware',
    ownerId: 'demo-owner-3',
    ownerName: 'Venkatesh Rao',
    name: 'Hospet Electricals & Hardware',
    category: 'Hardware & Tools',
    district: 'Hospet',
    address: 'Station Road, Near Railway Circle, Hospet',
    phone: '+91 97310 98765',
    latitude: 15.2695,
    longitude: 76.3915,
    logoUrl: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?w=300&auto=format&fit=crop&q=80',
    images: [
      'https://images.unsplash.com/photo-1581092335397-9583fe92d232?w=800&auto=format&fit=crop&q=80'
    ],
    isVerified: true,
    isOpen: true,
    openingHours: '08:30 AM - 08:30 PM',
    rating: 4.9,
    reviewCount: 41,
    createdAt: new Date().toISOString(),
    description: 'Complete electrical wiring, Finolex cables, Bosch power tools, and plumbing supplies.'
  },
  {
    id: 'shop-raichur-meds',
    ownerId: 'demo-owner-4',
    ownerName: 'Dr. Suresh Patil',
    name: 'Raichur Sanjeevani Pharmacy',
    category: 'Medicines & Health',
    district: 'Raichur',
    address: 'Near Government Hospital, Station Road, Raichur',
    phone: '+91 94480 65432',
    latitude: 16.2085,
    longitude: 77.3470,
    logoUrl: 'https://images.unsplash.com/photo-1631549916768-4119b2e5f926?w=300&auto=format&fit=crop&q=80',
    images: [
      'https://images.unsplash.com/photo-1586015555751-63c3d0c41091?w=800&auto=format&fit=crop&q=80'
    ],
    isVerified: true,
    isOpen: true,
    openingHours: '24 Hours Open',
    rating: 4.9,
    reviewCount: 68,
    createdAt: new Date().toISOString(),
    description: '24/7 medicine availability, medical devices, BP monitors, and insulin storage.'
  },
  {
    id: 'shop-koppal-fashion',
    ownerId: 'demo-owner-5',
    ownerName: 'Anil Kumar',
    name: 'Royal Fashion House Koppal',
    category: 'Fashion & Apparel',
    district: 'Koppal',
    address: 'Gavitayi Temple Road, Koppal',
    phone: '+91 96112 88990',
    latitude: 15.3515,
    longitude: 76.1540,
    logoUrl: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=300&auto=format&fit=crop&q=80',
    images: [
      'https://images.unsplash.com/photo-1441984904996-e0b6ba687e04?w=800&auto=format&fit=crop&q=80'
    ],
    isVerified: true,
    isOpen: true,
    openingHours: '10:00 AM - 09:00 PM',
    rating: 4.6,
    reviewCount: 19,
    createdAt: new Date().toISOString(),
    description: 'Exclusive silk sarees, festive ethnic wear, and brand denim jeans.'
  }
];

export const INITIAL_PRODUCTS: Product[] = [
  // Koppal Electronics
  {
    id: 'prod-1',
    shopId: 'shop-koppal-elec',
    shopName: 'Koppal Digital & Mobiles',
    district: 'Koppal',
    name: 'Samsung Galaxy M34 5G (8GB RAM, 128GB)',
    category: 'Electronics & Mobiles',
    description: '6000mAh Battery, 50MP No Shake Cam, Super AMOLED 120Hz display. Genuine bill & brand warranty.',
    price: 18999,
    offerPrice: 16499,
    inStock: true,
    stockCount: 3,
    unit: 'pcs',
    imageUrls: ['https://images.unsplash.com/photo-1610945265064-0e34e5519bbf?w=800&auto=format&fit=crop&q=80'],
    barcode: '8806091234567',
    isAvailableForReservation: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    brand: 'Samsung'
  },
  {
    id: 'prod-2',
    shopId: 'shop-koppal-elec',
    shopName: 'Koppal Digital & Mobiles',
    district: 'Koppal',
    name: 'boAt Airdopes 141 Bluetooth Earbuds',
    category: 'Electronics & Mobiles',
    description: '42 Hours Playback, ENx Tech for clear calls, IPX4 sweat resistance.',
    price: 1499,
    offerPrice: 999,
    inStock: true,
    stockCount: 12,
    unit: 'pcs',
    imageUrls: ['https://images.unsplash.com/photo-1590658268037-6bf12165a8df?w=800&auto=format&fit=crop&q=80'],
    barcode: '8906080001112',
    isAvailableForReservation: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    brand: 'boAt'
  },
  {
    id: 'prod-3',
    shopId: 'shop-koppal-elec',
    shopName: 'Koppal Digital & Mobiles',
    district: 'Koppal',
    name: 'Realme 33W Fast Charger with Type-C Cable',
    category: 'Electronics & Mobiles',
    description: 'Original SuperVOOC charging adapter with heavy duty cable.',
    price: 899,
    offerPrice: 699,
    inStock: true,
    stockCount: 8,
    unit: 'pcs',
    imageUrls: ['https://images.unsplash.com/photo-1583863788434-e58a36330cf0?w=800&auto=format&fit=crop&q=80'],
    barcode: '6901234567890',
    isAvailableForReservation: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    brand: 'Realme'
  },

  // Gangavathi Rice & Groceries
  {
    id: 'prod-4',
    shopId: 'shop-gangavathi-mart',
    shopName: 'Gangavathi Super Traders',
    district: 'Gangavathi',
    name: 'Gangavathi Royal Sona Masoori Rice (25 kg)',
    category: 'Groceries & Provisions',
    description: 'Aged 12+ months, high aroma, silky texture rice directly sourced from local Gangavathi mills.',
    price: 1650,
    offerPrice: 1520,
    inStock: true,
    stockCount: 45,
    unit: 'bag',
    imageUrls: ['https://images.unsplash.com/photo-1586201375761-83865001e31c?w=800&auto=format&fit=crop&q=80'],
    barcode: '8901001002003',
    isAvailableForReservation: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    brand: 'Gangavathi Choice'
  },
  {
    id: 'prod-5',
    shopId: 'shop-gangavathi-mart',
    shopName: 'Gangavathi Super Traders',
    district: 'Gangavathi',
    name: 'Pure Cow Ghee 1 Litre Pack',
    category: 'Groceries & Provisions',
    description: 'Traditional granular texture, aromatic cow ghee pack.',
    price: 680,
    offerPrice: 630,
    inStock: true,
    stockCount: 15,
    unit: 'litre',
    imageUrls: ['https://images.unsplash.com/photo-1601004890684-d8cbf643f5f2?w=800&auto=format&fit=crop&q=80'],
    barcode: '8901234111223',
    isAvailableForReservation: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    brand: 'KMF Nandini'
  },

  // Hospet Hardware
  {
    id: 'prod-6',
    shopId: 'shop-hospet-hardware',
    shopName: 'Hospet Electricals & Hardware',
    district: 'Hospet',
    name: 'Bosch Professional GSB 500W Impact Drill Kit',
    category: 'Hardware & Tools',
    description: '500 Watt motor, 10mm drill bit kit with carrying case and 50 accessories.',
    price: 3499,
    offerPrice: 2890,
    inStock: true,
    stockCount: 2, // Low stock indicator!
    unit: 'set',
    imageUrls: ['https://images.unsplash.com/photo-1504148455328-c376907d081c?w=800&auto=format&fit=crop&q=80'],
    barcode: '3165140000000',
    isAvailableForReservation: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    brand: 'Bosch'
  },
  {
    id: 'prod-7',
    shopId: 'shop-hospet-hardware',
    shopName: 'Hospet Electricals & Hardware',
    district: 'Hospet',
    name: 'Finolex 1.5 sq mm Copper Wire Box (90m)',
    category: 'Hardware & Tools',
    description: 'Flame retardant PVC insulated copper wire for domestic electrical wiring.',
    price: 1850,
    offerPrice: 1690,
    inStock: true,
    stockCount: 18,
    unit: 'box',
    imageUrls: ['https://images.unsplash.com/photo-1544724569-5f546fd6f2b5?w=800&auto=format&fit=crop&q=80'],
    barcode: '8904000112233',
    isAvailableForReservation: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    brand: 'Finolex'
  },

  // Raichur Pharmacy
  {
    id: 'prod-8',
    shopId: 'shop-raichur-meds',
    shopName: 'Raichur Sanjeevani Pharmacy',
    district: 'Raichur',
    name: 'Omron Hem-7120 Fully Automatic Digital Blood Pressure Monitor',
    category: 'Medicines & Health',
    description: 'Accurate arm cuff BP monitor with hypertension indicator and memory retention.',
    price: 2450,
    offerPrice: 1980,
    inStock: true,
    stockCount: 5,
    unit: 'pcs',
    imageUrls: ['https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=800&auto=format&fit=crop&q=80'],
    barcode: '4975479400000',
    isAvailableForReservation: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    brand: 'Omron'
  },
  {
    id: 'prod-9',
    shopId: 'shop-raichur-meds',
    shopName: 'Raichur Sanjeevani Pharmacy',
    district: 'Raichur',
    name: 'Accu-Chek Active Blood Glucose Monitor Kit (with 10 Strips)',
    category: 'Medicines & Health',
    description: 'Fast 5 second result glucometer for home diabetes monitoring.',
    price: 1599,
    offerPrice: 1290,
    inStock: true,
    stockCount: 9,
    unit: 'kit',
    imageUrls: ['https://images.unsplash.com/photo-1579165466741-7f35e4755660?w=800&auto=format&fit=crop&q=80'],
    barcode: '4015630000000',
    isAvailableForReservation: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    brand: 'Accu-Chek'
  },

  // Koppal Fashion
  {
    id: 'prod-10',
    shopId: 'shop-koppal-fashion',
    shopName: 'Royal Fashion House Koppal',
    district: 'Koppal',
    name: 'Koppal Handloom Pure Silk Saree (Green & Gold Border)',
    category: 'Fashion & Apparel',
    description: 'Authentic hand-woven pure silk saree with grand zari pallu and blouse piece included.',
    price: 4999,
    offerPrice: 4250,
    inStock: true,
    stockCount: 4,
    unit: 'pcs',
    imageUrls: ['https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=800&auto=format&fit=crop&q=80'],
    barcode: '8900000099887',
    isAvailableForReservation: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    brand: 'Koppal Weaves'
  }
];

export const INITIAL_OFFERS: Offer[] = [
  {
    id: 'offer-1',
    shopId: 'shop-gangavathi-mart',
    shopName: 'Gangavathi Super Traders',
    district: 'Gangavathi',
    title: 'Festival Rice Bonanza',
    description: 'Flat ₹130 Off on 25kg Sona Masoori Rice Bag when reserved online.',
    discountPercent: 10,
    validTill: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
    code: 'RICE130',
    bannerUrl: 'https://images.unsplash.com/photo-1586201375761-83865001e31c?w=800&auto=format&fit=crop&q=80'
  },
  {
    id: 'offer-2',
    shopId: 'shop-koppal-elec',
    shopName: 'Koppal Digital & Mobiles',
    district: 'Koppal',
    title: 'Mobile Accessories Combo',
    description: 'Reserve Samsung 5G Phone & Get boAt Earbuds at 40% discount!',
    discountPercent: 15,
    validTill: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString(),
    code: 'KOPPAL5G',
    bannerUrl: 'https://images.unsplash.com/photo-1550009158-9ebf69173e03?w=800&auto=format&fit=crop&q=80'
  }
];

export async function seedFirestoreDatabaseIfNeeded() {
  try {
    const shopsSnap = await getDocs(collection(db, 'shops'));
    if (!shopsSnap.empty) {
      console.log('Firestore already contains data. Skipping seed.');
      return;
    }

    console.log('Seeding initial Firestore collections for Local Connect...');

    // Seed Districts
    for (const district of INITIAL_DISTRICTS) {
      await setDoc(doc(db, 'districts', district.id), district);
    }

    // Seed Categories
    for (const cat of INITIAL_CATEGORIES) {
      await setDoc(doc(db, 'categories', cat.id), cat);
    }

    // Seed Shops
    for (const shop of INITIAL_SHOPS) {
      await setDoc(doc(db, 'shops', shop.id), shop);
    }

    // Seed Products
    for (const prod of INITIAL_PRODUCTS) {
      await setDoc(doc(db, 'products', prod.id), prod);
    }

    // Seed Offers
    for (const offer of INITIAL_OFFERS) {
      await setDoc(doc(db, 'offers', offer.id), offer);
    }

    console.log('Successfully seeded Firestore database for Local Connect!');
  } catch (error) {
    console.error('Error seeding Firestore database:', error);
  }
}
