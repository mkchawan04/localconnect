import React, { useState, useEffect } from 'react';
import { collection, query, where, onSnapshot, doc, updateDoc, increment } from 'firebase/firestore';
import { db } from '../../lib/firebase';
import { useAuth } from '../../context/AuthContext';
import { useAppStore } from '../../store/useAppStore';
import { Booking } from '../../types';
import { QrCode, Clock, MapPin, Phone, CheckCircle2, AlertCircle, XCircle } from 'lucide-react';

export const CustomerBookings: React.FC = () => {
  const { userProfile, currentUser } = useAuth();
  const { setSelectedBookingForQR } = useAppStore();

  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const userId = userProfile?.uid || currentUser?.uid;
    if (!userId) {
      setBookings([]);
      setLoading(false);
      return;
    }

    const q = query(collection(db, 'bookings'), where('customerId', '==', userId));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const items: Booking[] = [];
      snapshot.forEach((doc) => {
        items.push({ ...doc.data(), id: doc.id } as Booking);
      });
      // Sort newest first
      items.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      setBookings(items);
      setLoading(false);
    }, (err) => {
      console.warn('Customer bookings snapshot error:', err.message);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [userProfile, currentUser]);

  const handleCancelBooking = async (booking: Booking) => {
    if (!window.confirm('Are you sure you want to cancel this reservation? Stock will be released back to the shop.')) {
      return;
    }

    try {
      // 1. Update booking status
      await updateDoc(doc(db, 'bookings', booking.id), {
        status: 'cancelled'
      });

      // 2. Restore stock in Firestore
      await updateDoc(doc(db, 'products', booking.productId), {
        stockCount: increment(booking.quantity)
      });
    } catch (err) {
      console.error('Error cancelling reservation:', err);
    }
  };

  const getStatusBadge = (status: Booking['status']) => {
    switch (status) {
      case 'pending':
        return <span className="bg-amber-100 text-amber-800 border border-amber-300 text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1"><Clock className="w-3 h-3" /> Awaiting Shop Confirmation</span>;
      case 'confirmed':
        return <span className="bg-emerald-100 text-emerald-800 border border-emerald-300 text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1"><CheckCircle2 className="w-3 h-3 text-emerald-600" /> Reserved (Pay at Shop)</span>;
      case 'ready_for_pickup':
        return <span className="bg-teal-600 text-white text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1 shadow-2xs"><CheckCircle2 className="w-3 h-3" /> Ready for Pickup!</span>;
      case 'completed':
        return <span className="bg-slate-100 text-slate-700 border border-slate-300 text-[10px] font-bold px-2 py-0.5 rounded-full">Completed / Collected</span>;
      case 'cancelled':
        return <span className="bg-rose-100 text-rose-700 border border-rose-300 text-[10px] font-bold px-2 py-0.5 rounded-full">Cancelled</span>;
      default:
        return null;
    }
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto pb-12">
      <div>
        <h2 className="text-xl font-black text-slate-900">My Product Reservations</h2>
        <p className="text-xs text-slate-500 font-medium">
          Show your 6-digit Booking Code or QR code at the shop counter to collect your item.
        </p>
      </div>

      {loading ? (
        <div className="py-12 text-center text-slate-400 text-xs">Loading reservations...</div>
      ) : bookings.length === 0 ? (
        <div className="p-12 text-center bg-white rounded-2xl border border-slate-200 text-slate-500 space-y-2">
          <QrCode className="w-10 h-10 mx-auto text-slate-300" />
          <p className="font-bold text-sm text-slate-800">No active reservations found.</p>
          <p className="text-xs text-slate-500">Explore products in Koppal, Gangavathi, Hospet & Raichur to reserve!</p>
        </div>
      ) : (
        <div className="space-y-4">
          {bookings.map((b) => (
            <div
              key={b.id}
              className="bg-white rounded-2xl border border-slate-200 p-4 shadow-2xs space-y-3"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-sm font-black bg-slate-900 text-emerald-400 px-2.5 py-1 rounded-lg">
                    {b.bookingCode}
                  </span>
                  {getStatusBadge(b.status)}
                </div>

                <span className="text-xs text-slate-400 font-medium">
                  Reserved on {new Date(b.createdAt).toLocaleDateString()}
                </span>
              </div>

              <div className="flex items-start gap-3">
                {b.productImage && (
                  <img
                    src={b.productImage}
                    alt={b.productName}
                    className="w-16 h-16 object-cover rounded-xl border border-slate-200 shrink-0"
                  />
                )}
                <div className="min-w-0 flex-1 space-y-1">
                  <h3 className="font-bold text-sm text-slate-900">{b.productName}</h3>
                  <div className="text-xs text-slate-600 flex items-center gap-1 font-medium">
                    <MapPin className="w-3.5 h-3.5 text-emerald-600" /> {b.shopName} ({b.shopAddress})
                  </div>
                  <div className="text-xs text-slate-500">
                    Quantity: <span className="font-bold text-slate-800">{b.quantity}</span> • Total Payable: <span className="font-extrabold text-slate-900">₹{b.totalAmount}</span>
                  </div>
                </div>
              </div>

              {/* Action Toolbar */}
              <div className="pt-2 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
                <a
                  href={`tel:${b.shopPhone}`}
                  className="text-xs font-bold text-slate-600 hover:text-emerald-700 flex items-center gap-1"
                >
                  <Phone className="w-3.5 h-3.5 text-emerald-600" /> Call Shop ({b.shopPhone})
                </a>

                <div className="flex items-center gap-2">
                  {b.status !== 'cancelled' && b.status !== 'completed' && (
                    <button
                      onClick={() => handleCancelBooking(b)}
                      className="px-3 py-1.5 text-xs font-bold text-rose-600 hover:bg-rose-50 rounded-lg transition"
                    >
                      Cancel
                    </button>
                  )}

                  <button
                    onClick={() => setSelectedBookingForQR(b)}
                    className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-lg transition shadow-2xs flex items-center gap-1.5"
                  >
                    <QrCode className="w-3.5 h-3.5" /> View QR / Passcode
                  </button>
                </div>
              </div>

            </div>
          ))}
        </div>
      )}
    </div>
  );
};
