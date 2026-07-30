import React, { useState, useEffect } from 'react';
import { X, MapPin, Phone, Star, CheckCircle2, Clock, Search, ShoppingBag, MessageSquare, Send } from 'lucide-react';
import { collection, query, where, onSnapshot, addDoc } from 'firebase/firestore';
import { db } from '../../lib/firebase';
import { useAuth } from '../../context/AuthContext';
import { useAppStore } from '../../store/useAppStore';
import { Product, Review } from '../../types';
import { isShopCurrentlyOpen } from '../../lib/shopUtils';

export const ShopDetailModal: React.FC = () => {
  const { selectedShopForModal, setSelectedShopForModal, setSelectedProductForModal, setMapTargetShop } = useAppStore();
  const { userProfile } = useAuth();

  const [products, setProducts] = useState<Product[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [shopSearch, setShopSearch] = useState('');
  const [activeTab, setActiveTab] = useState<'inventory' | 'reviews'>('inventory');

  // Review form
  const [newRating, setNewRating] = useState(5);
  const [newComment, setNewComment] = useState('');
  const [isSubmittingReview, setIsSubmittingReview] = useState(false);

  useEffect(() => {
    if (!selectedShopForModal) return;

    // Listen to live products in this shop
    const qProd = query(collection(db, 'products'), where('shopId', '==', selectedShopForModal.id));
    const unsubProd = onSnapshot(qProd, (snap) => {
      const items: Product[] = [];
      snap.forEach((doc) => {
        items.push({ ...doc.data(), id: doc.id } as Product);
      });
      setProducts(items);
    });

    // Listen to live reviews for this shop
    const qRev = query(collection(db, 'reviews'), where('shopId', '==', selectedShopForModal.id));
    const unsubRev = onSnapshot(qRev, (snap) => {
      const revs: Review[] = [];
      snap.forEach((doc) => {
        revs.push({ ...doc.data(), id: doc.id } as Review);
      });
      setReviews(revs);
    });

    return () => {
      unsubProd();
      unsubRev();
    };
  }, [selectedShopForModal]);

  if (!selectedShopForModal) return null;

  const shop = selectedShopForModal;

  const filteredProducts = products.filter(p =>
    p.name.toLowerCase().includes(shopSearch.toLowerCase()) ||
    p.category.toLowerCase().includes(shopSearch.toLowerCase())
  );

  const handleAddReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim()) return;

    setIsSubmittingReview(true);
    try {
      await addDoc(collection(db, 'reviews'), {
        shopId: shop.id,
        customerId: userProfile?.uid || 'guest-user',
        customerName: userProfile?.name || 'Verified Customer',
        rating: newRating,
        comment: newComment,
        createdAt: new Date().toISOString()
      });
      setNewComment('');
    } catch (err) {
      console.error('Error posting review:', err);
    } finally {
      setIsSubmittingReview(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl shadow-2xl border border-slate-100 w-full max-w-2xl overflow-hidden relative animate-in fade-in zoom-in-95 duration-200 my-8">
        
        {/* Banner & Header */}
        <div className="relative h-44 bg-slate-800">
          <img
            src={shop.images?.[0] || 'https://images.unsplash.com/photo-1526738549149-8e07eca6c147?w=1000&auto=format&fit=crop&q=80'}
            alt={shop.name}
            className="w-full h-full object-cover opacity-80"
          />
          <button
            onClick={() => setSelectedShopForModal(null)}
            className="absolute top-4 right-4 p-2 text-white bg-slate-900/60 hover:bg-slate-900 rounded-full transition"
          >
            <X className="w-4 h-4" />
          </button>

          {/* Logo Badge */}
          <div className="absolute -bottom-6 left-6 flex items-end gap-3">
            <img
              src={shop.logoUrl || 'https://images.unsplash.com/photo-1550009158-9ebf69173e03?w=200&auto=format&fit=crop&q=80'}
              alt={shop.name}
              className="w-16 h-16 rounded-xl border-2 border-white shadow-md object-cover bg-white"
            />
          </div>
        </div>

        {/* Shop Metadata */}
        <div className="pt-8 px-6 pb-4 border-b border-slate-200">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-xl font-black text-slate-900">{shop.name}</h2>
                {shop.isVerified && (
                  <span className="flex items-center gap-1 text-[11px] font-bold bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full border border-emerald-200">
                    <CheckCircle2 className="w-3 h-3 text-emerald-600" /> Verified Shop
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-500 font-medium flex items-center gap-1.5 mt-1">
                <MapPin className="w-3.5 h-3.5 text-emerald-600" /> {shop.address} ({shop.district})
              </p>
            </div>

            <div className="flex items-center gap-2">
              <a
                href={`tel:${shop.phone}`}
                className="px-3 py-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 font-bold text-xs rounded-lg border border-emerald-200 transition flex items-center gap-1.5"
              >
                <Phone className="w-3.5 h-3.5" /> Call Shop
              </a>
              <button
                onClick={() => setMapTargetShop(shop)}
                className="px-3 py-1.5 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs rounded-lg transition flex items-center gap-1.5"
              >
                <MapPin className="w-3.5 h-3.5" /> Navigation
              </button>
            </div>
          </div>

          {(() => {
            const openInfo = isShopCurrentlyOpen(shop);
            return (
              <div className="flex flex-wrap items-center gap-3 mt-3 text-xs text-slate-600">
                <span className="flex items-center gap-1 font-bold text-slate-800 bg-amber-50 px-2 py-0.5 rounded border border-amber-200">
                  <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" /> {shop.rating} ({reviews.length} reviews)
                </span>
                
                <span className={`flex items-center gap-1 font-bold px-2 py-0.5 rounded-full border ${
                  openInfo.isOpen
                    ? 'bg-emerald-100 text-emerald-800 border-emerald-200'
                    : 'bg-rose-100 text-rose-800 border-rose-200'
                }`}>
                  <span className={`w-1.5 h-1.5 rounded-full ${openInfo.isOpen ? 'bg-emerald-600 animate-pulse' : 'bg-rose-600'}`}></span>
                  {openInfo.isOpen ? 'Open Now' : 'Closed'} ({shop.openingHours})
                </span>

                <span className="font-semibold text-slate-600 bg-slate-100 px-2 py-0.5 rounded">
                  {shop.category}
                </span>
              </div>
            );
          })()}

          {shop.description && (
            <p className="text-xs text-slate-600 mt-2 font-medium leading-relaxed">
              {shop.description}
            </p>
          )}
        </div>

        {/* Tab Selection */}
        <div className="flex border-b border-slate-200 bg-slate-50">
          <button
            onClick={() => setActiveTab('inventory')}
            className={`flex-1 py-2.5 text-xs font-bold border-b-2 transition flex items-center justify-center gap-2 ${
              activeTab === 'inventory'
                ? 'border-emerald-600 text-emerald-700 bg-white'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <ShoppingBag className="w-4 h-4" /> Live Products ({filteredProducts.length})
          </button>
          <button
            onClick={() => setActiveTab('reviews')}
            className={`flex-1 py-2.5 text-xs font-bold border-b-2 transition flex items-center justify-center gap-2 ${
              activeTab === 'reviews'
                ? 'border-emerald-600 text-emerald-700 bg-white'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <MessageSquare className="w-4 h-4" /> Customer Reviews ({reviews.length})
          </button>
        </div>

        {/* Tab Content */}
        <div className="p-6 max-h-[50vh] overflow-y-auto">
          {activeTab === 'inventory' ? (
            <div className="space-y-4">
              {/* Search in shop */}
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Search products in this shop..."
                  value={shopSearch}
                  onChange={(e) => setShopSearch(e.target.value)}
                  className="w-full bg-slate-50 text-xs pl-9 pr-3 py-2 rounded-lg border border-slate-200 text-slate-800"
                />
              </div>

              {filteredProducts.length === 0 ? (
                <div className="py-8 text-center text-slate-400 text-xs font-medium">
                  No products matching search in this shop.
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {filteredProducts.map((p) => (
                    <div key={p.id} className="p-3 bg-slate-50 rounded-xl border border-slate-200 flex gap-3 hover:border-emerald-300 transition">
                      <img
                        src={p.imageUrls?.[0] || 'https://images.unsplash.com/photo-1526738549149-8e07eca6c147?w=200&auto=format&fit=crop&q=80'}
                        alt={p.name}
                        className="w-16 h-16 object-cover rounded-lg border border-slate-200 shrink-0"
                      />
                      <div className="flex-1 min-w-0 flex flex-col justify-between">
                        <div>
                          <h4 className="text-xs font-bold text-slate-800 line-clamp-1">{p.name}</h4>
                          <div className="flex items-center gap-1.5 mt-1">
                            <span className="text-xs font-black text-slate-900">
                              ₹{p.offerPrice || p.price}
                            </span>
                            {p.inStock && p.stockCount > 0 ? (
                              <span className="text-[10px] font-semibold text-emerald-700 bg-emerald-100 px-1.5 py-0.2 rounded">
                                {p.stockCount} left
                              </span>
                            ) : (
                              <span className="text-[10px] font-semibold text-rose-600 bg-rose-50 px-1.5 py-0.2 rounded">
                                Out of Stock
                              </span>
                            )}
                          </div>
                        </div>

                        {p.inStock && p.stockCount > 0 && (
                          <button
                            onClick={() => setSelectedProductForModal(p)}
                            className="mt-2 text-[11px] font-bold text-white bg-emerald-600 hover:bg-emerald-700 py-1 px-2.5 rounded-md transition shadow-2xs"
                          >
                            Reserve Now
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <div className="space-y-4">
              {/* Add review form */}
              <form onSubmit={handleAddReview} className="p-3 bg-slate-50 rounded-xl border border-slate-200 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-800">Write a Review</span>
                  <div className="flex items-center gap-1">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        type="button"
                        key={star}
                        onClick={() => setNewRating(star)}
                        className="p-0.5 text-amber-400 focus:outline-hidden"
                      >
                        <Star className={`w-4 h-4 ${star <= newRating ? 'fill-amber-400' : 'text-slate-300'}`} />
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex gap-2">
                  <input
                    type="text"
                    required
                    placeholder="Share your experience at this shop..."
                    value={newComment}
                    onChange={(e) => setNewComment(e.target.value)}
                    className="flex-1 bg-white text-xs px-3 py-1.5 rounded-lg border border-slate-200 text-slate-800"
                  />
                  <button
                    type="submit"
                    disabled={isSubmittingReview}
                    className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-lg transition flex items-center gap-1"
                  >
                    <Send className="w-3.5 h-3.5" /> Post
                  </button>
                </div>
              </form>

              {/* Reviews List */}
              {reviews.length === 0 ? (
                <p className="text-xs text-slate-400 text-center py-4">No customer reviews yet. Be the first to review!</p>
              ) : (
                <div className="space-y-2">
                  {reviews.map((rev) => (
                    <div key={rev.id} className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-xs space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-slate-800">{rev.customerName}</span>
                        <div className="flex items-center text-amber-400">
                          {Array.from({ length: rev.rating }).map((_, i) => (
                            <Star key={i} className="w-3 h-3 fill-amber-400" />
                          ))}
                        </div>
                      </div>
                      <p className="text-slate-600 font-medium">{rev.comment}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

      </div>
    </div>
  );
};
