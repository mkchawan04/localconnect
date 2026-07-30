import React, { useState, useEffect } from 'react';
import { 
  Plus, 
  Search, 
  Edit3, 
  Trash2, 
  CheckCircle2, 
  XCircle, 
  Barcode, 
  ShoppingBag, 
  Layers,
  Sparkles,
  AlertTriangle,
  X
} from 'lucide-react';
import { collection, query, where, onSnapshot, doc, updateDoc, deleteDoc, addDoc } from 'firebase/firestore';
import { db } from '../../lib/firebase';
import { useAuth } from '../../context/AuthContext';
import { Product } from '../../types';
import { ImageUploader } from '../common/ImageUploader';

export const InventoryManager: React.FC<{ shopId: string; shopName: string; district: string }> = ({
  shopId,
  shopName,
  district
}) => {
  const { userProfile } = useAuth();
  const [products, setProducts] = useState<Product[]>([]);
  const [search, setSearch] = useState('');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

  // Form State
  const [name, setName] = useState('');
  const [category, setCategory] = useState('Electronics & Mobiles');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState<number>(100);
  const [offerPrice, setOfferPrice] = useState<number>(0);
  const [stockCount, setStockCount] = useState<number>(10);
  const [unit, setUnit] = useState('pcs');
  const [imageUrl, setImageUrl] = useState('');
  const [barcode, setBarcode] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!shopId) return;

    const q = query(collection(db, 'products'), where('shopId', '==', shopId));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const items: Product[] = [];
      snapshot.forEach((doc) => {
        items.push({ ...doc.data(), id: doc.id } as Product);
      });
      setProducts(items);
    }, (err) => console.warn('InventoryManager snapshot error:', err.message));

    return () => unsubscribe();
  }, [shopId]);

  const handleStockAdjust = async (productId: string, currentCount: number, delta: number) => {
    const newCount = Math.max(0, currentCount + delta);
    try {
      await updateDoc(doc(db, 'products', productId), {
        stockCount: newCount,
        inStock: newCount > 0,
        updatedAt: new Date().toISOString()
      });
    } catch (err) {
      console.error('Failed to update stock:', err);
    }
  };

  const handleToggleStock = async (productId: string, currentInStock: boolean) => {
    try {
      await updateDoc(doc(db, 'products', productId), {
        inStock: !currentInStock,
        stockCount: !currentInStock ? 5 : 0,
        updatedAt: new Date().toISOString()
      });
    } catch (err) {
      console.error('Failed to toggle stock:', err);
    }
  };

  const handleDeleteProduct = async (productId: string) => {
    if (!window.confirm('Delete this product permanently from inventory?')) return;
    try {
      await deleteDoc(doc(db, 'products', productId));
    } catch (err) {
      console.error('Failed to delete product:', err);
    }
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    setIsSubmitting(true);
    try {
      const productData: any = {
        shopId: shopId || 'shop-koppal-elec',
        shopName: shopName || 'Local Shop',
        district: district || 'Koppal',
        name,
        category,
        description,
        price: Number(price),
        inStock: Number(stockCount) > 0,
        stockCount: Number(stockCount),
        unit,
        imageUrls: imageUrl ? [imageUrl] : ['https://images.unsplash.com/photo-1526738549149-8e07eca6c147?w=500&auto=format&fit=crop&q=80'],
        isAvailableForReservation: true,
        updatedAt: new Date().toISOString()
      };
      if (Number(offerPrice) > 0) {
        productData.offerPrice = Number(offerPrice);
      }
      if (barcode) {
        productData.barcode = barcode;
      }

      if (editingProduct) {
        await updateDoc(doc(db, 'products', editingProduct.id), productData);
      } else {
        await addDoc(collection(db, 'products'), {
          ...productData,
          createdAt: new Date().toISOString()
        });
      }

      setIsAddModalOpen(false);
      setEditingProduct(null);
      resetForm();
    } catch (err) {
      console.error('Failed to save product:', err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const resetForm = () => {
    setName('');
    setCategory('Electronics & Mobiles');
    setDescription('');
    setPrice(100);
    setOfferPrice(0);
    setStockCount(10);
    setUnit('pcs');
    setImageUrl('');
    setBarcode('');
  };

  const openEditModal = (p: Product) => {
    setEditingProduct(p);
    setName(p.name);
    setCategory(p.category);
    setDescription(p.description || '');
    setPrice(p.price);
    setOfferPrice(p.offerPrice || 0);
    setStockCount(p.stockCount);
    setUnit(p.unit || 'pcs');
    setImageUrl(p.imageUrls?.[0] || '');
    setBarcode(p.barcode || '');
    setIsAddModalOpen(true);
  };

  const filtered = products.filter(p =>
    p.name.toLowerCase().includes(search.toLowerCase()) ||
    p.category.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      
      {/* Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 bg-white p-4 rounded-2xl border border-slate-200 shadow-2xs">
        <div>
          <h2 className="text-lg font-black text-slate-900">Live Inventory Manager</h2>
          <p className="text-xs text-slate-500">1-Tap Live Stock updates synced instantly with local customer searches.</p>
        </div>

        <button
          onClick={() => {
            setEditingProduct(null);
            resetForm();
            setIsAddModalOpen(true);
          }}
          className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl transition shadow-md shadow-emerald-600/20 flex items-center gap-1.5"
        >
          <Plus className="w-4 h-4" /> Add New Item
        </button>
      </div>

      {/* Search Input */}
      <div className="relative">
        <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          placeholder="Search products in your inventory by name or category..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full bg-white text-xs pl-9 pr-3 py-2.5 rounded-xl border border-slate-200 text-slate-800 shadow-2xs"
        />
      </div>

      {/* Inventory List Table / Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filtered.map((p) => (
          <div
            key={p.id}
            className="bg-white rounded-2xl border border-slate-200 p-4 shadow-2xs space-y-3 hover:border-emerald-300 transition"
          >
            <div className="flex items-start gap-3">
              <img
                src={p.imageUrls?.[0] || 'https://images.unsplash.com/photo-1526738549149-8e07eca6c147?w=300&auto=format&fit=crop&q=80'}
                alt={p.name}
                className="w-16 h-16 object-cover rounded-xl border border-slate-200 shrink-0"
              />

              <div className="min-w-0 flex-1 space-y-1">
                <span className="text-[10px] font-bold text-slate-500 uppercase bg-slate-100 px-1.5 py-0.2 rounded">
                  {p.category}
                </span>
                <h3 className="font-bold text-xs text-slate-900 truncate">{p.name}</h3>
                
                <div className="flex items-center gap-2">
                  <span className="text-xs font-black text-slate-900">₹{p.offerPrice || p.price}</span>
                  {p.offerPrice && p.offerPrice > 0 && (
                    <span className="text-[10px] text-slate-400 line-through">₹{p.price}</span>
                  )}
                  {p.barcode && (
                    <span className="text-[10px] font-mono bg-slate-100 text-slate-600 px-1 py-0.2 rounded flex items-center gap-0.5">
                      <Barcode className="w-2.5 h-2.5" /> {p.barcode}
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* LIVE STOCK CONTROLLER TOOLBAR */}
            <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-200 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-slate-700">Stock Count:</span>
                <div className="flex items-center border border-slate-300 rounded-lg overflow-hidden bg-white">
                  <button
                    onClick={() => handleStockAdjust(p.id, p.stockCount, -1)}
                    className="px-2.5 py-1 text-slate-700 hover:bg-slate-100 font-bold text-xs transition"
                  >
                    -
                  </button>
                  <span className="px-3 py-1 font-extrabold text-xs text-slate-900 min-w-8 text-center">
                    {p.stockCount}
                  </span>
                  <button
                    onClick={() => handleStockAdjust(p.id, p.stockCount, 1)}
                    className="px-2.5 py-1 text-slate-700 hover:bg-slate-100 font-bold text-xs transition"
                  >
                    +
                  </button>
                </div>
              </div>

              {/* Toggle Stock Status */}
              <button
                onClick={() => handleToggleStock(p.id, p.inStock && p.stockCount > 0)}
                className={`px-3 py-1 text-xs font-bold rounded-lg border transition ${
                  p.inStock && p.stockCount > 0
                    ? 'bg-emerald-100 text-emerald-800 border-emerald-300'
                    : 'bg-rose-100 text-rose-800 border-rose-300'
                }`}
              >
                {p.inStock && p.stockCount > 0 ? 'In Stock' : 'Out of Stock'}
              </button>
            </div>

            {/* Actions */}
            <div className="flex items-center justify-end gap-2 pt-1">
              <button
                onClick={() => openEditModal(p)}
                className="p-1.5 text-slate-600 hover:text-emerald-700 hover:bg-emerald-50 rounded-lg text-xs font-semibold transition flex items-center gap-1"
              >
                <Edit3 className="w-3.5 h-3.5" /> Edit
              </button>
              <button
                onClick={() => handleDeleteProduct(p.id)}
                className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg text-xs font-semibold transition flex items-center gap-1"
              >
                <Trash2 className="w-3.5 h-3.5" /> Delete
              </button>
            </div>

          </div>
        ))}
      </div>

      {/* ADD / EDIT PRODUCT MODAL */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl shadow-2xl border border-slate-100 w-full max-w-lg overflow-hidden relative animate-in fade-in zoom-in-95 duration-200 my-8">
            <div className="p-4 bg-slate-900 text-white flex items-center justify-between">
              <h3 className="font-bold text-sm">
                {editingProduct ? 'Edit Inventory Item' : 'Add New Item to Shop'}
              </h3>
              <button
                onClick={() => setIsAddModalOpen(false)}
                className="p-1 text-slate-400 hover:text-white bg-slate-800 rounded-lg"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveProduct} className="p-5 space-y-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Product Title</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Sona Masoori Rice 25kg"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg font-medium text-slate-800"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Category</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg font-semibold text-slate-800"
                  >
                    <option value="Electronics & Mobiles">Electronics & Mobiles</option>
                    <option value="Groceries & Provisions">Groceries & Provisions</option>
                    <option value="Medicines & Health">Medicines & Health</option>
                    <option value="Hardware & Tools">Hardware & Tools</option>
                    <option value="Fashion & Apparel">Fashion & Apparel</option>
                    <option value="Automobile & Spares">Automobile & Spares</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Unit (e.g. pcs, kg, box)</label>
                  <input
                    type="text"
                    value={unit}
                    onChange={(e) => setUnit(e.target.value)}
                    placeholder="pcs"
                    className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg font-medium text-slate-800"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">MRP Price (₹)</label>
                  <input
                    type="number"
                    required
                    value={price}
                    onChange={(e) => setPrice(Number(e.target.value))}
                    className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg font-medium text-slate-800"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Offer Price (₹)</label>
                  <input
                    type="number"
                    value={offerPrice}
                    onChange={(e) => setOfferPrice(Number(e.target.value))}
                    placeholder="Optional"
                    className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg font-medium text-slate-800"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Initial Stock</label>
                  <input
                    type="number"
                    required
                    value={stockCount}
                    onChange={(e) => setStockCount(Number(e.target.value))}
                    className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg font-medium text-slate-800"
                  />
                </div>
              </div>

              <ImageUploader
                label="Product Photo"
                folder="products"
                value={imageUrl}
                onChange={setImageUrl}
              />

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Barcode / SKU Number</label>
                <input
                  type="text"
                  placeholder="e.g. 8901234567890"
                  value={barcode}
                  onChange={(e) => setBarcode(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg font-medium text-slate-800"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Description</label>
                <textarea
                  rows={2}
                  placeholder="Describe warranty, features, or brand details..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg font-medium text-slate-800"
                />
              </div>

              <div className="pt-2 border-t border-slate-100 flex gap-2">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="flex-1 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="flex-1 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl transition shadow-md shadow-emerald-600/20"
                >
                  {isSubmitting ? 'Saving...' : 'Save Product'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
