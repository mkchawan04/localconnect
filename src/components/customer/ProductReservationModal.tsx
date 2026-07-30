import React, { useState } from 'react';
import { X, ShoppingBag, ShieldCheck, Clock, CheckCircle2, QrCode, AlertCircle } from 'lucide-react';
import { addDoc, collection, doc, updateDoc, increment } from 'firebase/firestore';
import { db } from '../../lib/firebase';
import { useAuth } from '../../context/AuthContext';
import { useAppStore } from '../../store/useAppStore';
import { Product, Booking, PaymentMethod } from '../../types';

export const ProductReservationModal: React.FC = () => {
  const { selectedProductForModal, setSelectedProductForModal, setSelectedBookingForQR } = useAppStore();
  const { userProfile, currentUser } = useAuth();

  const [quantity, setQuantity] = useState(1);
  const [pickupNote, setPickupNote] = useState('Will collect within 2 hours');
  const [customerPhone, setCustomerPhone] = useState(userProfile?.phone || '');
  const [customerName, setCustomerName] = useState(userProfile?.name || '');
  const [isReserving, setIsReserving] = useState(false);
  const [error, setError] = useState('');

  if (!selectedProductForModal) return null;

  const product = selectedProductForModal;
  const unitPrice = product.offerPrice && product.offerPrice > 0 ? product.offerPrice : product.price;
  const totalAmount = unitPrice * quantity;

  // Generate unique booking code
  const generateBookingCode = () => {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let code = 'LC-';
    for (let i = 0; i < 5; i++) {
      code += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return code;
  };

  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('counter_cash');
  const [upiQrCodeUrl, setUpiQrCodeUrl] = useState('');

  const handleConfirmReservation = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerPhone.trim()) {
      setError('Please provide a contact phone number for pickup verification.');
      return;
    }

    if (!userProfile && !currentUser) {
      setError('Please sign in to reserve items.');
      return;
    }

    setIsReserving(true);
    setError('');

    try {
      const code = generateBookingCode();
      const expiresAt = new Date(Date.now() + 3 * 60 * 60 * 1000).toISOString(); // 3 Hours hold

      const newBooking: Omit<Booking, 'id'> = {
        bookingCode: code,
        customerId: userProfile?.uid || currentUser?.uid || 'guest-user',
        customerName: customerName || userProfile?.name || 'Customer',
        customerPhone: customerPhone,
        shopId: product.shopId,
        shopName: product.shopName,
        shopAddress: product.district + ' Market',
        shopPhone: '+91 98450 12345',
        productId: product.id,
        productName: product.name,
        productPrice: unitPrice,
        productImage: product.imageUrls?.[0] || 'https://images.unsplash.com/photo-1526738549149-8e07eca6c147?w=500&auto=format&fit=crop&q=80',
        quantity: quantity,
        totalAmount: totalAmount,
        paymentMethod: paymentMethod,
        paymentStatus: paymentMethod === 'counter_cash' ? 'pending' : 'paid',
        transactionId: paymentMethod !== 'counter_cash' ? `TXN-${Date.now()}` : undefined,
        status: 'pending',
        createdAt: new Date().toISOString(),
        expiresAt: expiresAt,
        pickupTimeNote: pickupNote
      };

      // 1. Add booking to Firestore
      const docRef = await addDoc(collection(db, 'bookings'), newBooking);
      
      // 2. Decrement stock count in Firestore
      const productRef = doc(db, 'products', product.id);
      await updateDoc(productRef, {
        stockCount: increment(-quantity)
      });

      // 3. Log stock movement in inventory_logs
      await addDoc(collection(db, 'inventory_logs'), {
        shopId: product.shopId,
        productId: product.id,
        productName: product.name,
        changeType: 'reservation',
        quantityChanged: -quantity,
        newStockCount: Math.max(0, product.stockCount - quantity),
        performedBy: userProfile?.name || 'Customer',
        timestamp: new Date().toISOString(),
        notes: `Reserved by ${customerName} (Code: ${code})`
      });

      // 4. Create Notification for Customer
      await addDoc(collection(db, 'notifications'), {
        userId: newBooking.customerId,
        title: 'Reservation Confirmed!',
        message: `Your booking for ${product.name} (Code: ${code}) at ${product.shopName} is reserved for 3 hours.`,
        type: 'booking',
        read: false,
        createdAt: new Date().toISOString()
      });

      // 5. Create Notification for Shop Owner
      await addDoc(collection(db, 'notifications'), {
        userId: product.shopId,
        title: 'New Product Reservation!',
        message: `${customerName} reserved ${quantity}x ${product.name}. Booking Code: ${code}.`,
        type: 'booking',
        read: false,
        createdAt: new Date().toISOString()
      });

      const fullBooking: Booking = { ...newBooking, id: docRef.id };
      
      setSelectedProductForModal(null);
      setSelectedBookingForQR(fullBooking); // Open QR Code modal
    } catch (err: any) {
      setError(err.message || 'Failed to complete reservation');
    } finally {
      setIsReserving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl shadow-2xl border border-slate-100 w-full max-w-lg overflow-hidden relative animate-in fade-in zoom-in-95 duration-200 my-8">
        
        {/* Header */}
        <div className="p-4 bg-gradient-to-r from-emerald-600 to-teal-700 text-white flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ShoppingBag className="w-5 h-5 text-emerald-200" />
            <h3 className="font-bold text-base">Reserve Item for Shop Pickup</h3>
          </div>
          <button
            onClick={() => setSelectedProductForModal(null)}
            className="p-1.5 text-white/80 hover:text-white bg-white/10 hover:bg-white/20 rounded-lg transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleConfirmReservation} className="p-5 space-y-4">
          
          {/* Product summary card */}
          <div className="flex gap-3 bg-slate-50 p-3 rounded-xl border border-slate-200">
            <img
              src={product.imageUrls?.[0] || 'https://images.unsplash.com/photo-1526738549149-8e07eca6c147?w=300&auto=format&fit=crop&q=80'}
              alt={product.name}
              className="w-16 h-16 object-cover rounded-lg border border-slate-200 shrink-0"
            />
            <div className="flex-1 min-w-0">
              <span className="text-[10px] font-bold text-emerald-700 uppercase bg-emerald-100 px-2 py-0.5 rounded">
                {product.shopName} ({product.district})
              </span>
              <h4 className="text-xs font-bold text-slate-800 line-clamp-2 mt-1">{product.name}</h4>
              <div className="flex items-center gap-2 mt-1">
                <span className="text-sm font-extrabold text-slate-900">₹{unitPrice}</span>
                {product.offerPrice && product.offerPrice > 0 && (
                  <span className="text-xs text-slate-400 line-through">₹{product.price}</span>
                )}
                <span className="text-[10px] font-semibold text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-200">
                  {product.stockCount} in stock
                </span>
              </div>
            </div>
          </div>

          {error && (
            <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-lg flex items-center gap-2 font-medium">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Quantity selector */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">Select Quantity</label>
            <div className="flex items-center gap-3">
              <div className="flex items-center border border-slate-200 rounded-lg overflow-hidden bg-slate-50">
                <button
                  type="button"
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  className="px-3 py-1.5 text-slate-700 hover:bg-slate-200 font-bold transition"
                >
                  -
                </button>
                <span className="px-4 py-1.5 text-xs font-extrabold text-slate-800 min-w-10 text-center">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity(Math.min(product.stockCount, quantity + 1))}
                  className="px-3 py-1.5 text-slate-700 hover:bg-slate-200 font-bold transition"
                >
                  +
                </button>
              </div>
              <span className="text-xs text-slate-500 font-medium">
                Max available: {product.stockCount} {product.unit}
              </span>
            </div>
          </div>

          {/* Pickup Details */}
          <div className="space-y-3 pt-2 border-t border-slate-100">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Your Full Name</label>
              <input
                type="text"
                required
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="e.g. Anand Kumar"
                className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg font-medium text-slate-800"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Phone Number (For Pickup Verification)</label>
              <input
                type="tel"
                required
                value={customerPhone}
                onChange={(e) => setCustomerPhone(e.target.value)}
                placeholder="e.g. 9845012345"
                className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg font-medium text-slate-800"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Pickup Time Note</label>
              <input
                type="text"
                value={pickupNote}
                onChange={(e) => setPickupNote(e.target.value)}
                placeholder="e.g. Will arrive in 1 hour"
                className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg font-medium text-slate-800"
              />
            </div>

            {/* Payment Method Selector */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">Payment Mode</label>
              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => setPaymentMethod('counter_cash')}
                  className={`p-2 rounded-xl text-[11px] font-bold border transition text-center ${
                    paymentMethod === 'counter_cash'
                      ? 'bg-emerald-50 border-emerald-500 text-emerald-800'
                      : 'bg-slate-50 border-slate-200 text-slate-600'
                  }`}
                >
                  💵 Cash at Counter
                </button>
                <button
                  type="button"
                  onClick={() => setPaymentMethod('upi')}
                  className={`p-2 rounded-xl text-[11px] font-bold border transition text-center ${
                    paymentMethod === 'upi'
                      ? 'bg-emerald-50 border-emerald-500 text-emerald-800'
                      : 'bg-slate-50 border-slate-200 text-slate-600'
                  }`}
                >
                  📱 UPI Direct Scan
                </button>
                <button
                  type="button"
                  onClick={() => setPaymentMethod('token_advance')}
                  className={`p-2 rounded-xl text-[11px] font-bold border transition text-center ${
                    paymentMethod === 'token_advance'
                      ? 'bg-emerald-50 border-emerald-500 text-emerald-800'
                      : 'bg-slate-50 border-slate-200 text-slate-600'
                  }`}
                >
                  🪙 ₹20 Hold Deposit
                </button>
              </div>

              {paymentMethod === 'upi' && (
                <div className="mt-3 p-3 bg-slate-900 text-white rounded-xl text-center space-y-2">
                  <p className="text-[11px] font-bold text-emerald-400">Scan UPI QR to Pay ₹{totalAmount}</p>
                  <img
                    src={`https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=upi://pay?pa=shop${product.shopId}@upi%26pn=${encodeURIComponent(product.shopName)}%26am=${totalAmount}%26cu=INR`}
                    alt="UPI QR Code"
                    className="w-28 h-28 mx-auto rounded-lg bg-white p-1 border"
                  />
                  <p className="text-[10px] text-slate-400">GPay • PhonePe • Paytm • BHIM</p>
                </div>
              )}
            </div>
          </div>

          {/* Guarantee Box */}
          <div className="bg-emerald-50/80 p-3 rounded-xl border border-emerald-100 flex items-start gap-2 text-xs text-emerald-900">
            <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
            <div>
              <p className="font-bold">Zero Advance Payment Required</p>
              <p className="text-[11px] text-emerald-700">
                Pay directly at {product.shopName} when you inspect and collect your product. Stock held for 3 hours.
              </p>
            </div>
          </div>

          {/* Summary & Submit */}
          <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
            <div>
              <span className="text-[11px] font-semibold text-slate-500 block">Total Payable at Shop</span>
              <span className="text-lg font-extrabold text-slate-900">₹{totalAmount}</span>
            </div>

            <button
              type="submit"
              disabled={isReserving}
              className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl transition shadow-md shadow-emerald-600/20 flex items-center gap-2"
            >
              {isReserving ? 'Reserving Item...' : 'Confirm Reservation'}
            </button>
          </div>

        </form>

      </div>
    </div>
  );
};
