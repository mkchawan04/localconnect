import React, { useState, useEffect } from 'react';
import { 
  Store, 
  ShoppingBag, 
  QrCode, 
  AlertTriangle, 
  Plus, 
  TrendingUp, 
  CheckCircle2, 
  Settings, 
  Tag, 
  MapPin, 
  Phone, 
  Clock,
  Power,
  ShieldAlert,
  Sparkles
} from 'lucide-react';
import { collection, query, where, onSnapshot, doc, setDoc, updateDoc } from 'firebase/firestore';
import { db } from '../../lib/firebase';
import { useAuth } from '../../context/AuthContext';
import { InventoryManager } from './InventoryManager';
import { ReservationManager } from './ReservationManager';
import { Shop, Product, Booking, Category } from '../../types';
import { ImageUploader } from '../common/ImageUploader';
import { isShopCurrentlyOpen } from '../../lib/shopUtils';

export const OwnerDashboard: React.FC = () => {
  const { userProfile, updateShopId } = useAuth();

  const [shop, setShop] = useState<Shop | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [activeTab, setActiveTab] = useState<'inventory' | 'reservations' | 'settings'>('reservations');
  const [loading, setLoading] = useState(true);

  // Shop registration form state
  const [shopName, setShopName] = useState('');
  const [district, setDistrict] = useState('Koppal');
  const [address, setAddress] = useState('');
  const [phone, setPhone] = useState('');
  const [category, setCategory] = useState('Electronics & Mobiles');
  const [openingHours, setOpeningHours] = useState('09:00 AM - 09:00 PM');
  const [description, setDescription] = useState('');
  const [logoUrl, setLogoUrl] = useState('');
  const [isManualOpen, setIsManualOpen] = useState(true);
  const [isRegistering, setIsRegistering] = useState(false);

  // Fetch all categories for shop registration dropdown
  useEffect(() => {
    const unsubCat = onSnapshot(collection(db, 'categories'), (snap) => {
      const items: Category[] = [];
      snap.forEach((doc) => items.push({ ...doc.data(), id: doc.id } as Category));
      setCategories(items);
      if (items.length > 0 && !category) {
        setCategory(items[0].name);
      }
    }, (err) => console.warn('Categories snapshot in owner dashboard warning:', err.message));

    return () => unsubCat();
  }, []);

  // Listen to owner's shop in Firestore
  useEffect(() => {
    if (!userProfile) return;

    const q = query(collection(db, 'shops'), where('ownerId', '==', userProfile.uid));
    const unsubscribe = onSnapshot(q, (snap) => {
      if (!snap.empty) {
        const docSnap = snap.docs[0];
        const shopData = { ...docSnap.data(), id: docSnap.id } as Shop;
        setShop(shopData);
        setShopName(shopData.name);
        setDistrict(shopData.district);
        setAddress(shopData.address);
        setPhone(shopData.phone);
        setCategory(shopData.category);
        setOpeningHours(shopData.openingHours || '09:00 AM - 09:00 PM');
        setDescription(shopData.description || '');
        setLogoUrl(shopData.logoUrl || '');
        setIsManualOpen(shopData.isOpen !== false);
        updateShopId(shopData.id);
      } else {
        setShop(null);
        setActiveTab('settings');
      }
      setLoading(false);
    }, (err) => {
      console.warn('Owner shop listener warning:', err.message);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [userProfile]);

  // Listen to shop products & bookings
  useEffect(() => {
    if (!shop) return;

    const qProd = query(collection(db, 'products'), where('shopId', '==', shop.id));
    const unsubProd = onSnapshot(qProd, (snap) => {
      const items: Product[] = [];
      snap.forEach((doc) => items.push({ ...doc.data(), id: doc.id } as Product));
      setProducts(items);
    }, (err) => console.warn('Owner products listener warning:', err.message));

    const qBook = query(collection(db, 'bookings'), where('shopId', '==', shop.id));
    const unsubBook = onSnapshot(qBook, (snap) => {
      const items: Booking[] = [];
      snap.forEach((doc) => items.push({ ...doc.data(), id: doc.id } as Booking));
      setBookings(items);
    }, (err) => console.warn('Owner bookings listener warning:', err.message));

    return () => {
      unsubProd();
      unsubBook();
    };
  }, [shop]);

  const handleToggleShopOpenClose = async () => {
    if (!shop) return;
    const newStatus = !shop.isOpen;
    try {
      await updateDoc(doc(db, 'shops', shop.id), {
        isOpen: newStatus
      });
      setIsManualOpen(newStatus);
    } catch (err) {
      console.error('Failed to toggle open/close:', err);
    }
  };

  const handleRegisterOrUpdateShop = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!shopName.trim() || !address.trim() || !phone.trim()) return;

    setIsRegistering(true);
    try {
      const isNew = !shop;
      const newShopData = {
        ownerId: userProfile?.uid || 'demo-owner',
        ownerName: userProfile?.name || 'Shop Owner',
        name: shopName,
        district,
        address,
        phone,
        category,
        openingHours,
        description,
        logoUrl: logoUrl || 'https://images.unsplash.com/photo-1550009158-9ebf69173e03?w=300&auto=format&fit=crop&q=80',
        latitude: district === 'Gangavathi' ? 15.4300 : district === 'Hospet' ? 15.2689 : district === 'Raichur' ? 16.2076 : 15.3524,
        longitude: district === 'Gangavathi' ? 76.5300 : district === 'Hospet' ? 76.3909 : district === 'Raichur' ? 77.3463 : 76.1548,
        isVerified: shop ? shop.isVerified : false, // Requires Admin approval for new shops
        isOpen: isManualOpen,
        rating: shop?.rating || 5.0,
        reviewCount: shop?.reviewCount || 0,
        createdAt: shop?.createdAt || new Date().toISOString()
      };

      if (shop) {
        await updateDoc(doc(db, 'shops', shop.id), newShopData);
        alert('Shop details updated successfully!');
      } else {
        const shopRef = doc(collection(db, 'shops'));
        await setDoc(shopRef, { ...newShopData, id: shopRef.id });
        alert('Shop registered successfully! It is now pending Admin approval before going live.');
      }
    } catch (err) {
      console.error('Error saving shop:', err);
      alert('Error saving shop details. Please try again.');
    } finally {
      setIsRegistering(false);
    }
  };

  const activeReservationsCount = bookings.filter(b => b.status === 'pending' || b.status === 'confirmed' || b.status === 'ready_for_pickup').length;
  const lowStockProducts = products.filter(p => p.stockCount <= 3);
  const totalRevenue = bookings.filter(b => b.status === 'completed').reduce((sum, b) => sum + b.totalAmount, 0);

  const shopOpenStatus = shop ? isShopCurrentlyOpen(shop) : null;

  return (
    <div className="space-y-8 pb-12">
      
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-teal-950 to-slate-900 text-white rounded-3xl p-6 sm:p-8 shadow-xl border border-slate-800 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="bg-emerald-500/20 text-emerald-300 text-[11px] font-bold px-2.5 py-0.5 rounded-full border border-emerald-500/30">
                Shop Owner Portal
              </span>
              {shop?.isVerified ? (
                <span className="bg-emerald-500/20 text-emerald-300 text-[11px] font-bold px-2.5 py-0.5 rounded-full border border-emerald-500/30 flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" /> LIVE & Approved by Admin
                </span>
              ) : (
                <span className="bg-amber-500/20 text-amber-300 text-[11px] font-bold px-2.5 py-0.5 rounded-full border border-amber-500/30 flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5 text-amber-400" /> Pending Admin Approval
                </span>
              )}

              {shop && shopOpenStatus && (
                <span className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full border flex items-center gap-1 ${
                  shopOpenStatus.isOpen
                    ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30'
                    : 'bg-rose-500/20 text-rose-300 border-rose-500/30'
                }`}>
                  <span className={`w-2 h-2 rounded-full ${shopOpenStatus.isOpen ? 'bg-emerald-400 animate-pulse' : 'bg-rose-400'}`}></span>
                  {shopOpenStatus.statusText}
                </span>
              )}
            </div>

            <h1 className="text-2xl font-black">{shop?.name || 'Register Your Local Shop'}</h1>
            <p className="text-xs text-slate-300 flex items-center gap-2 font-medium">
              <MapPin className="w-3.5 h-3.5 text-emerald-400" /> {shop?.address || 'Set your shop location in settings'} ({shop?.district || 'Koppal'})
            </p>
          </div>

          {shop && (
            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={handleToggleShopOpenClose}
                className={`px-3 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 border ${
                  shop.isOpen
                    ? 'bg-rose-500/20 hover:bg-rose-500/30 text-rose-200 border-rose-500/40'
                    : 'bg-emerald-500 hover:bg-emerald-400 text-slate-950 border-emerald-400'
                }`}
                title="Toggle Shop Open/Closed Status"
              >
                <Power className="w-4 h-4" />
                {shop.isOpen ? 'Set Shop Closed' : 'Set Shop Open'}
              </button>

              <button
                onClick={() => setActiveTab('reservations')}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 ${
                  activeTab === 'reservations'
                    ? 'bg-emerald-500 text-slate-950 shadow-md'
                    : 'bg-white/10 hover:bg-white/20 text-white'
                }`}
              >
                <QrCode className="w-4 h-4" /> Reservations Queue ({activeReservationsCount})
              </button>

              <button
                onClick={() => setActiveTab('inventory')}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 ${
                  activeTab === 'inventory'
                    ? 'bg-emerald-500 text-slate-950 shadow-md'
                    : 'bg-white/10 hover:bg-white/20 text-white'
                }`}
              >
                <ShoppingBag className="w-4 h-4" /> Live Inventory ({products.length})
              </button>
            </div>
          )}
        </div>
      </div>

      {/* PENDING ADMIN APPROVAL BANNER */}
      {shop && !shop.isVerified && (
        <div className="bg-amber-50 border-2 border-amber-300 rounded-2xl p-5 shadow-sm space-y-2">
          <div className="flex items-center gap-2 font-black text-amber-900 text-sm">
            <ShieldAlert className="w-5 h-5 text-amber-600 shrink-0" />
            <span>⏳ Pending Admin Approval & Verification</span>
          </div>
          <p className="text-xs text-amber-800 font-medium leading-relaxed">
            Your shop registration has been received! It is currently awaiting review by system administration. Once approved by Admin, your shop will go live and become visible to all customers across Koppal, Gangavathi, Hospet & Raichur.
          </p>
        </div>
      )}

      {/* METRICS SUMMARY GRID */}
      {shop && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-2xs space-y-1">
            <span className="text-xs font-bold text-slate-500 block">Active Reservations</span>
            <div className="text-2xl font-black text-slate-900">{activeReservationsCount}</div>
            <span className="text-[10px] text-emerald-600 font-bold">Pending counter pickup</span>
          </div>

          <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-2xs space-y-1">
            <span className="text-xs font-bold text-slate-500 block">Total Listed Products</span>
            <div className="text-2xl font-black text-slate-900">{products.length}</div>
            <span className="text-[10px] text-slate-500 font-medium">Live in search results</span>
          </div>

          <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-2xs space-y-1">
            <span className="text-xs font-bold text-slate-500 block">Low Stock Alerts</span>
            <div className="text-2xl font-black text-amber-600">{lowStockProducts.length}</div>
            <span className="text-[10px] text-amber-700 font-bold">Needs restock soon</span>
          </div>

          <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-2xs space-y-1">
            <span className="text-xs font-bold text-slate-500 block">Fulfilled Sales</span>
            <div className="text-2xl font-black text-emerald-700">₹{totalRevenue}</div>
            <span className="text-[10px] text-emerald-600 font-bold">From Local Connect</span>
          </div>
        </div>
      )}

      {/* LOW STOCK WARNING BANNER */}
      {lowStockProducts.length > 0 && (
        <div className="bg-amber-50 p-4 rounded-2xl border border-amber-200 text-xs space-y-2">
          <div className="flex items-center gap-2 font-bold text-amber-900">
            <AlertTriangle className="w-4 h-4 text-amber-600" /> Restock Alert for {lowStockProducts.length} Products
          </div>
          <p className="text-amber-800 text-[11px]">
            The following products have 3 or fewer units left in inventory:
          </p>
          <div className="flex flex-wrap gap-2 pt-1">
            {lowStockProducts.map(p => (
              <span key={p.id} className="bg-white text-slate-800 font-semibold px-2 py-1 rounded-lg border border-amber-200 text-[11px] flex items-center gap-1">
                {p.name} (<span className="text-amber-700 font-bold">{p.stockCount} left</span>)
              </span>
            ))}
          </div>
        </div>
      )}

      {/* SUB-TAB NAV */}
      <div className="flex border-b border-slate-200 bg-white rounded-xl p-1">
        {shop && (
          <>
            <button
              onClick={() => setActiveTab('reservations')}
              className={`flex-1 py-2 text-xs font-bold rounded-lg transition ${
                activeTab === 'reservations' ? 'bg-emerald-600 text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Customer Reservations Queue
            </button>
            <button
              onClick={() => setActiveTab('inventory')}
              className={`flex-1 py-2 text-xs font-bold rounded-lg transition ${
                activeTab === 'inventory' ? 'bg-emerald-600 text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Live Inventory & Stock Manager
            </button>
          </>
        )}
        <button
          onClick={() => setActiveTab('settings')}
          className={`flex-1 py-2 text-xs font-bold rounded-lg transition ${
            activeTab === 'settings' || !shop ? 'bg-emerald-600 text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          {shop ? 'Shop Profile & Location Settings' : 'Register New Shop'}
        </button>
      </div>

      {/* TAB CONTENT */}
      {shop && activeTab === 'reservations' && (
        <ReservationManager shopId={shop.id} />
      )}

      {shop && activeTab === 'inventory' && (
        <InventoryManager
          shopId={shop.id}
          shopName={shop.name}
          district={shop.district}
        />
      )}

      {(activeTab === 'settings' || !shop) && (
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-2xs max-w-xl mx-auto space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-extrabold text-base text-slate-900">
              {shop ? 'Edit Shop Profile & Hours' : 'Register Your Shop on Local Connect'}
            </h3>
            {shop?.isVerified && (
              <span className="text-xs font-bold text-emerald-600 flex items-center gap-1 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-100">
                <CheckCircle2 className="w-3.5 h-3.5" /> Approved & Live
              </span>
            )}
          </div>

          <form onSubmit={handleRegisterOrUpdateShop} className="space-y-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Shop Name</label>
              <input
                type="text"
                required
                placeholder="e.g. Laxmi Electricals & Mobiles"
                value={shopName}
                onChange={(e) => setShopName(e.target.value)}
                className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg font-medium text-slate-800"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">District Location</label>
                <select
                  value={district}
                  onChange={(e) => setDistrict(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg font-bold text-slate-800"
                >
                  <option value="Koppal">Koppal</option>
                  <option value="Gangavathi">Gangavathi</option>
                  <option value="Hospet">Hospet</option>
                  <option value="Raichur">Raichur</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Category</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg font-bold text-slate-800"
                >
                  {categories.length > 0 ? (
                    categories.map((cat) => (
                      <option key={cat.id} value={cat.name}>
                        {cat.name}
                      </option>
                    ))
                  ) : (
                    <>
                      <option value="Electronics & Mobiles">Electronics & Mobiles</option>
                      <option value="Groceries & Provisions">Groceries & Provisions</option>
                      <option value="Medicines & Health">Medicines & Health</option>
                      <option value="Hardware & Tools">Hardware & Tools</option>
                      <option value="Fashion & Apparel">Fashion & Apparel</option>
                      <option value="Books & Stationery">Books & Stationery</option>
                    </>
                  )}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Full Shop Address / Landmark</label>
              <input
                type="text"
                required
                placeholder="e.g. Shop #12, Main Bazaar Road, near Bus Stand"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg font-medium text-slate-800"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Shop Phone Number</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. +91 98450 12345"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg font-medium text-slate-800"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Operating Hours</label>
                <input
                  type="text"
                  placeholder="e.g. 08:00 AM - 09:00 PM"
                  value={openingHours}
                  onChange={(e) => setOpeningHours(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg font-medium text-slate-800"
                />
              </div>
            </div>

            <ImageUploader
              label="Shop Front Photo / Logo"
              folder="shops"
              value={logoUrl}
              onChange={setLogoUrl}
            />

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Shop Description</label>
              <textarea
                rows={2}
                placeholder="Describe your items, specialties, and counter pickup instructions..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg font-medium text-slate-800"
              />
            </div>

            <button
              type="submit"
              disabled={isRegistering}
              className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl transition shadow-md shadow-emerald-600/20"
            >
              {isRegistering ? 'Submitting Details...' : shop ? 'Save Shop Profile' : 'Register Shop for Admin Approval'}
            </button>
          </form>
        </div>
      )}

    </div>
  );
};
