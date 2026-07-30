import React, { useState, useEffect } from 'react';
import { 
  Search, 
  MapPin, 
  CheckCircle2, 
  Shield, 
  ShoppingBag, 
  Sparkles, 
  Star, 
  Clock, 
  Tag, 
  Navigation,
  SlidersHorizontal,
  ChevronRight,
  Flame,
  Power
} from 'lucide-react';
import { collection, query, where, onSnapshot } from 'firebase/firestore';
import { db } from '../../lib/firebase';
import { useAppStore } from '../../store/useAppStore';
import { Product, Shop, Category, Offer } from '../../types';
import { isShopCurrentlyOpen } from '../../lib/shopUtils';

export const CustomerHome: React.FC = () => {
  const { 
    selectedDistrict, 
    setSelectedDistrict, 
    searchQuery, 
    setSearchQuery,
    selectedCategory,
    setSelectedCategory,
    onlyInStock,
    setOnlyInStock,
    setSelectedProductForModal,
    setSelectedShopForModal,
    setMapTargetShop
  } = useAppStore();

  const [products, setProducts] = useState<Product[]>([]);
  const [shops, setShops] = useState<Shop[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [offers, setOffers] = useState<Offer[]>([]);
  const [loading, setLoading] = useState(true);

  // Real-time Firestore Listeners
  useEffect(() => {
    // 1. Fetch Categories
    const unsubCat = onSnapshot(collection(db, 'categories'), (snap) => {
      const cats: Category[] = [];
      snap.forEach((doc) => cats.push({ ...doc.data(), id: doc.id } as Category));
      setCategories(cats);
    }, (err) => console.warn('Categories snapshot listener error:', err.message));

    // 2. Fetch Shops
    const unsubShops = onSnapshot(collection(db, 'shops'), (snap) => {
      const shps: Shop[] = [];
      snap.forEach((doc) => shps.push({ ...doc.data(), id: doc.id } as Shop));
      setShops(shps);
    }, (err) => console.warn('Shops snapshot listener error:', err.message));

    // 3. Fetch Products
    const unsubProds = onSnapshot(collection(db, 'products'), (snap) => {
      const prods: Product[] = [];
      snap.forEach((doc) => prods.push({ ...doc.data(), id: doc.id } as Product));
      setProducts(prods);
      setLoading(false);
    }, (err) => console.warn('Products snapshot listener error:', err.message));

    // 4. Fetch Offers
    const unsubOffers = onSnapshot(collection(db, 'offers'), (snap) => {
      const offs: Offer[] = [];
      snap.forEach((doc) => offs.push({ ...doc.data(), id: doc.id } as Offer));
      setOffers(offs);
    }, (err) => console.warn('Offers snapshot listener error:', err.message));

    return () => {
      unsubCat();
      unsubShops();
      unsubProds();
      unsubOffers();
    };
  }, []);

  // Filter logic
  const verifiedShopIds = new Set(shops.filter(s => s.isVerified !== false).map(s => s.id));

  const filteredProducts = products.filter((p) => {
    // Only show products from verified (admin approved) shops
    if (!verifiedShopIds.has(p.shopId)) return false;

    const matchesDistrict = selectedDistrict === 'All' || p.district.toLowerCase() === selectedDistrict.toLowerCase();
    const matchesCategory = !selectedCategory || p.category.toLowerCase() === selectedCategory.toLowerCase();
    const matchesStock = !onlyInStock || (p.inStock && p.stockCount > 0);
    const matchesSearch = 
      p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.shopName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.category.toLowerCase().includes(searchQuery.toLowerCase());

    return matchesDistrict && matchesCategory && matchesStock && matchesSearch;
  });

  const filteredShops = shops.filter((s) => {
    // Only show approved/verified shops to customers
    const isApproved = s.isVerified !== false;
    const matchesDistrict = selectedDistrict === 'All' || s.district.toLowerCase() === selectedDistrict.toLowerCase();
    return isApproved && matchesDistrict;
  });

  return (
    <div className="space-y-8 pb-12">
      
      {/* HERO SECTION */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-slate-900 via-teal-950 to-emerald-950 text-white p-6 sm:p-10 shadow-xl border border-slate-800">
        <div className="relative z-10 max-w-3xl space-y-4">
          
          <div className="inline-flex items-center gap-2 bg-emerald-500/20 text-emerald-300 px-3 py-1 rounded-full text-xs font-bold border border-emerald-500/30 backdrop-blur-md">
            <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
            <span>Eliminating Wasted Trips in Koppal, Gangavathi, Hospet & Raichur</span>
          </div>

          <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight leading-tight">
            Verify Live Stock in Local Markets. <br className="hidden sm:inline" />
            <span className="text-emerald-400">Reserve & Pickup in 3 Hours.</span>
          </h1>

          <p className="text-xs sm:text-sm text-slate-300 font-medium max-w-2xl leading-relaxed">
            Never travel to a shop only to find items out of stock. Search real-time inventory from verified local shopkeepers in your city, hold your product, and collect directly from the counter.
          </p>

          {/* District Quick Pills */}
          <div className="flex flex-wrap items-center gap-2 pt-2">
            <span className="text-xs font-bold text-slate-400 mr-1">Select City:</span>
            {['Koppal', 'Gangavathi', 'Hospet', 'Raichur', 'All'].map((dist) => (
              <button
                key={dist}
                onClick={() => setSelectedDistrict(dist)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1 ${
                  selectedDistrict === dist
                    ? 'bg-emerald-500 text-slate-950 shadow-md shadow-emerald-500/30'
                    : 'bg-white/10 hover:bg-white/20 text-white border border-white/10'
                }`}
              >
                <MapPin className="w-3 h-3" />
                {dist}
              </button>
            ))}
          </div>

        </div>

        {/* Decorative Grid SVG */}
        <div className="absolute top-0 right-0 w-96 h-96 opacity-10 pointer-events-none">
          <svg viewBox="0 0 200 200" fill="none" className="w-full h-full stroke-emerald-400">
            <pattern id="grid" width="20" height="20" patternUnits="userSpaceOnUse">
              <path d="M 20 0 L 0 0 0 20" fill="none" strokeWidth="1" />
            </pattern>
            <rect width="200" height="200" fill="url(#grid)" />
          </svg>
        </div>
      </section>

      {/* OFFERS BANNER CAROUSEL */}
      {offers.length > 0 && (
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-extrabold text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
              <Flame className="w-4 h-4 text-amber-500" /> Live Deals in {selectedDistrict} Markets
            </h3>
            <span className="text-xs font-bold text-emerald-700">Special Discounts</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {offers.map((offer) => (
              <div
                key={offer.id}
                className="bg-gradient-to-r from-amber-500 to-orange-600 rounded-2xl p-4 text-white shadow-md flex items-center justify-between relative overflow-hidden"
              >
                <div className="space-y-1 relative z-10 max-w-[70%]">
                  <span className="bg-white/20 px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider">
                    {offer.shopName} ({offer.district})
                  </span>
                  <h4 className="font-extrabold text-sm leading-tight">{offer.title}</h4>
                  <p className="text-xs text-amber-100 line-clamp-1">{offer.description}</p>
                  <div className="pt-1 flex items-center gap-2">
                    <span className="bg-white text-orange-600 font-mono font-bold text-xs px-2 py-0.5 rounded shadow-xs">
                      CODE: {offer.code}
                    </span>
                    <span className="text-[10px] font-semibold text-amber-100">
                      Save {offer.discountPercent}%
                    </span>
                  </div>
                </div>

                <div className="text-right font-black text-3xl opacity-20 uppercase tracking-widest pointer-events-none">
                  DEAL
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* CATEGORY SHORTCUTS */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-extrabold text-slate-900 uppercase tracking-wider">
            Explore Categories
          </h3>
          {selectedCategory && (
            <button
              onClick={() => setSelectedCategory(null)}
              className="text-xs font-bold text-emerald-700 hover:underline"
            >
              Clear Category Filter
            </button>
          )}
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3">
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(selectedCategory === cat.name ? null : cat.name)}
              className={`p-3 rounded-2xl border text-left transition flex flex-col justify-between h-24 ${
                selectedCategory === cat.name
                  ? 'bg-emerald-600 text-white border-emerald-600 shadow-md ring-2 ring-emerald-300'
                  : 'bg-white text-slate-800 border-slate-200 hover:border-emerald-400 hover:shadow-xs'
              }`}
            >
              <div className="flex items-center justify-between">
                <ShoppingBag className={`w-5 h-5 ${selectedCategory === cat.name ? 'text-white' : 'text-emerald-600'}`} />
                {selectedCategory === cat.name && <CheckCircle2 className="w-4 h-4 text-white" />}
              </div>
              <div>
                <span className="font-bold text-xs block leading-tight">{cat.name}</span>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* VERIFIED SHOPS IN DISTRICT */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-sm font-extrabold text-slate-900 uppercase tracking-wider flex items-center gap-2">
              <Shield className="w-4 h-4 text-emerald-600" /> Verified Shops in {selectedDistrict}
            </h3>
            <p className="text-xs text-slate-500 font-medium">Connect directly with trusted local vendors</p>
          </div>
        </div>

        <div className="flex gap-4 overflow-x-auto pb-2 scrollbar-none">
          {filteredShops.map((shop) => {
            const openInfo = isShopCurrentlyOpen(shop);
            return (
              <div
                key={shop.id}
                onClick={() => setSelectedShopForModal(shop)}
                className="min-w-64 max-w-72 bg-white rounded-2xl p-3 border border-slate-200 shadow-2xs hover:shadow-md hover:border-emerald-300 transition cursor-pointer flex flex-col justify-between shrink-0"
              >
                <div className="flex items-start gap-3">
                  <img
                    src={shop.logoUrl || 'https://images.unsplash.com/photo-1550009158-9ebf69173e03?w=200&auto=format&fit=crop&q=80'}
                    alt={shop.name}
                    className="w-12 h-12 rounded-xl object-cover border border-slate-200 shrink-0"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1">
                      <h4 className="font-bold text-xs text-slate-900 truncate">{shop.name}</h4>
                      {shop.isVerified && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />}
                    </div>
                    <p className="text-[11px] text-slate-500 truncate mt-0.5">{shop.address}</p>
                    
                    <div className="flex items-center justify-between gap-1 mt-1.5">
                      <span className="text-[10px] font-semibold text-emerald-700 bg-emerald-50 px-1.5 py-0.2 rounded border border-emerald-100 truncate">
                        {shop.category}
                      </span>
                      <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full flex items-center gap-1 shrink-0 ${
                        openInfo.isOpen
                          ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                          : 'bg-rose-100 text-rose-800 border border-rose-200'
                      }`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${openInfo.isOpen ? 'bg-emerald-600 animate-pulse' : 'bg-rose-600'}`}></span>
                        {openInfo.isOpen ? 'Open Now' : 'Closed'}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="mt-3 pt-2 border-t border-slate-100 flex items-center justify-between text-xs">
                  <span className="font-bold text-slate-700 flex items-center gap-1">
                    <Star className="w-3 h-3 fill-amber-400 text-amber-400" /> {shop.rating}
                  </span>
                  <span className="text-[11px] font-bold text-emerald-700 hover:underline flex items-center gap-0.5">
                    View Inventory <ChevronRight className="w-3 h-3" />
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* LIVE PRODUCTS INVENTORY GRID */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-base font-black text-slate-900">
              Live Available Products ({filteredProducts.length})
            </h3>
            <p className="text-xs text-slate-500 font-medium">
              Showing live stock status from shopkeepers in {selectedDistrict}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setOnlyInStock(!onlyInStock)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition border ${
                onlyInStock
                  ? 'bg-emerald-600 text-white border-emerald-600'
                  : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
              }`}
            >
              In Stock Only
            </button>
          </div>
        </div>

        {loading ? (
          <div className="py-16 text-center text-slate-400 text-xs font-medium">
            Loading live inventory from Firestore...
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="p-12 text-center bg-white rounded-2xl border border-slate-200 text-slate-500">
            <ShoppingBag className="w-10 h-10 mx-auto text-slate-300 mb-2" />
            <p className="font-bold text-sm text-slate-800">No products matching your filters.</p>
            <p className="text-xs text-slate-500 mt-1">Try switching districts or clearing search terms.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {filteredProducts.map((p) => {
              const isOutOfStock = !p.inStock || p.stockCount <= 0;
              const isLowStock = p.inStock && p.stockCount > 0 && p.stockCount <= 5;

              return (
                <div
                  key={p.id}
                  className="bg-white rounded-2xl border border-slate-200 p-3 shadow-2xs hover:shadow-md hover:border-emerald-300 transition flex flex-col justify-between relative group"
                >
                  
                  {/* Image & Stock Badge */}
                  <div className="relative rounded-xl overflow-hidden bg-slate-100 h-40 mb-3">
                    <img
                      src={p.imageUrls?.[0] || 'https://images.unsplash.com/photo-1526738549149-8e07eca6c147?w=500&auto=format&fit=crop&q=80'}
                      alt={p.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                    />

                    {/* Stock status Pill */}
                    <div className="absolute top-2 left-2">
                      {isOutOfStock ? (
                        <span className="bg-slate-900/90 text-white text-[10px] font-extrabold px-2 py-0.5 rounded-md backdrop-blur-md">
                          Out of Stock
                        </span>
                      ) : isLowStock ? (
                        <span className="bg-amber-500 text-slate-950 text-[10px] font-black px-2 py-0.5 rounded-md shadow-xs animate-pulse">
                          Low Stock: {p.stockCount} Left!
                        </span>
                      ) : (
                        <span className="bg-emerald-600 text-white text-[10px] font-extrabold px-2 py-0.5 rounded-md shadow-xs">
                          In Stock ({p.stockCount} {p.unit})
                        </span>
                      )}
                    </div>

                    {/* Brand Badge */}
                    {p.brand && (
                      <span className="absolute bottom-2 right-2 bg-slate-900/80 text-slate-200 text-[9px] font-bold px-1.5 py-0.5 rounded">
                        {p.brand}
                      </span>
                    )}
                  </div>

                  {/* Body Info */}
                  <div className="space-y-1">
                    <button
                      onClick={() => {
                        const s = shops.find(sh => sh.id === p.shopId);
                        if (s) setSelectedShopForModal(s);
                      }}
                      className="text-[10px] font-bold text-emerald-700 uppercase tracking-wider block hover:underline text-left truncate"
                    >
                      {p.shopName} ({p.district})
                    </button>

                    <h4 className="font-bold text-xs text-slate-900 line-clamp-2 leading-tight">
                      {p.name}
                    </h4>

                    <p className="text-[11px] text-slate-500 line-clamp-1">
                      {p.description}
                    </p>
                  </div>

                  {/* Pricing & Reservation Button */}
                  <div className="mt-3 pt-2 border-t border-slate-100 space-y-2">
                    <div className="flex items-center justify-between">
                      <div>
                        <span className="text-sm font-extrabold text-slate-900">
                          ₹{p.offerPrice || p.price}
                        </span>
                        {p.offerPrice && p.offerPrice > 0 && (
                          <span className="text-xs text-slate-400 line-through ml-1.5">
                            ₹{p.price}
                          </span>
                        )}
                      </div>

                      <button
                        onClick={() => {
                          const s = shops.find(sh => sh.id === p.shopId);
                          if (s) setMapTargetShop(s);
                        }}
                        className="p-1.5 text-slate-400 hover:text-emerald-700 hover:bg-emerald-50 rounded-lg transition"
                        title="Shop Map Location"
                      >
                        <Navigation className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    {!isOutOfStock ? (
                      <button
                        onClick={() => setSelectedProductForModal(p)}
                        className="w-full py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl transition shadow-xs shadow-emerald-600/20 flex items-center justify-center gap-1.5"
                      >
                        <ShoppingBag className="w-3.5 h-3.5" /> Reserve for Pickup
                      </button>
                    ) : (
                      <button
                        disabled
                        className="w-full py-2 bg-slate-100 text-slate-400 font-bold text-xs rounded-xl cursor-not-allowed"
                      >
                        Currently Unavailable
                      </button>
                    )}
                  </div>

                </div>
              );
            })}
          </div>
        )}

      </section>

    </div>
  );
};
