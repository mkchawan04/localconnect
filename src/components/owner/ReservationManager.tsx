import React, { useState, useEffect } from 'react';
import { 
  CheckCircle2, 
  Clock, 
  Phone, 
  Search, 
  QrCode, 
  User, 
  AlertCircle, 
  Check, 
  X, 
  ShoppingBag,
  Camera,
  Printer
} from 'lucide-react';
import { collection, query, where, onSnapshot, doc, updateDoc } from 'firebase/firestore';
import { db } from '../../lib/firebase';
import { Booking } from '../../types';
import { BarcodeScannerModal } from '../common/BarcodeScannerModal';

export const ReservationManager: React.FC<{ shopId: string }> = ({ shopId }) => {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [searchCode, setSearchCode] = useState('');
  const [isScannerOpen, setIsScannerOpen] = useState(false);

  useEffect(() => {
    if (!shopId) return;

    const q = query(collection(db, 'bookings'), where('shopId', '==', shopId));
    const unsubscribe = onSnapshot(q, (snap) => {
      const items: Booking[] = [];
      snap.forEach((doc) => items.push({ ...doc.data(), id: doc.id } as Booking));
      items.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      setBookings(items);
    }, (err) => console.warn('ReservationManager snapshot error:', err.message));

    return () => unsubscribe();
  }, [shopId]);

  const updateBookingStatus = async (bookingId: string, status: Booking['status']) => {
    try {
      await updateDoc(doc(db, 'bookings', bookingId), { status });
    } catch (err) {
      console.error('Failed to update reservation status:', err);
    }
  };

  const handleScanSuccess = (scannedText: string) => {
    setSearchCode(scannedText);
    setIsScannerOpen(false);
  };

  const filteredBookings = bookings.filter((b) =>
    b.bookingCode.toLowerCase().includes(searchCode.toLowerCase()) ||
    b.customerName.toLowerCase().includes(searchCode.toLowerCase()) ||
    b.productName.toLowerCase().includes(searchCode.toLowerCase())
  );

  return (
    <div className="space-y-6">
      
      {/* Code verification quick bar */}
      <div className="bg-slate-900 text-white p-5 rounded-2xl shadow-lg border border-slate-800 space-y-3">
        <div className="flex items-center gap-2">
          <QrCode className="w-5 h-5 text-emerald-400" />
          <h3 className="font-bold text-sm">Counter Pickup Code Verification</h3>
        </div>
        <p className="text-xs text-slate-300">
          Enter customer's 6-character booking code (e.g. <span className="font-mono font-bold text-emerald-400">LC-89241</span>) when they arrive at your shop.
        </p>

        <div className="flex gap-2 max-w-md">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Type code or customer name..."
              value={searchCode}
              onChange={(e) => setSearchCode(e.target.value)}
              className="w-full bg-slate-800 text-xs pl-9 pr-3 py-2.5 rounded-xl border border-slate-700 text-white font-mono placeholder-slate-500 uppercase tracking-wider"
            />
          </div>
          <button
            onClick={() => setIsScannerOpen(true)}
            className="px-3.5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl transition flex items-center gap-1.5 shrink-0"
            title="Scan QR Code via Camera"
          >
            <Camera className="w-4 h-4" /> Scan QR
          </button>
        </div>
      </div>

      <BarcodeScannerModal
        isOpen={isScannerOpen}
        onClose={() => setIsScannerOpen(false)}
        onScanSuccess={handleScanSuccess}
        title="Scan Customer Pickup QR Code"
      />

      {/* Bookings Queue */}
      <div className="space-y-3">
        <h3 className="text-sm font-extrabold text-slate-900 uppercase tracking-wider">
          Live Customer Reservations Queue ({filteredBookings.length})
        </h3>

        {filteredBookings.length === 0 ? (
          <div className="p-8 text-center bg-white rounded-2xl border border-slate-200 text-slate-400 text-xs font-medium">
            No incoming reservations found.
          </div>
        ) : (
          <div className="space-y-3">
            {filteredBookings.map((b) => (
              <div
                key={b.id}
                className="bg-white rounded-2xl border border-slate-200 p-4 shadow-2xs space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-100">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-sm font-black bg-emerald-100 text-emerald-900 px-2.5 py-0.5 rounded-md">
                      {b.bookingCode}
                    </span>
                    <span className="text-xs font-semibold text-slate-600 capitalize bg-slate-100 px-2 py-0.5 rounded">
                      Status: {b.status.replace('_', ' ')}
                    </span>
                  </div>

                  <span className="text-[11px] text-slate-400 font-medium">
                    {new Date(b.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>

                <div className="flex items-start justify-between gap-4">
                  <div className="space-y-1 text-xs">
                    <div className="font-bold text-slate-900 flex items-center gap-1.5">
                      <User className="w-3.5 h-3.5 text-emerald-600" /> {b.customerName}
                      <a href={`tel:${b.customerPhone}`} className="text-emerald-700 font-normal hover:underline ml-1">
                        ({b.customerPhone})
                      </a>
                    </div>

                    <div className="text-slate-700 font-medium">
                      Item: <span className="font-bold">{b.productName}</span> (Qty: {b.quantity})
                    </div>

                    {b.pickupTimeNote && (
                      <div className="text-[11px] text-slate-500 italic">
                        Note: "{b.pickupTimeNote}"
                      </div>
                    )}
                  </div>

                  <div className="text-right shrink-0">
                    <span className="text-xs text-slate-500 block">Collect Amount</span>
                    <span className="text-base font-extrabold text-slate-900">₹{b.totalAmount}</span>
                  </div>
                </div>

                {/* Status Updater Actions */}
                <div className="pt-2 border-t border-slate-100 flex flex-wrap items-center justify-end gap-2">
                  {b.status === 'pending' && (
                    <button
                      onClick={() => updateBookingStatus(b.id, 'confirmed')}
                      className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-lg transition"
                    >
                      Confirm Holding Stock
                    </button>
                  )}

                  {b.status === 'confirmed' && (
                    <button
                      onClick={() => updateBookingStatus(b.id, 'ready_for_pickup')}
                      className="px-3 py-1.5 bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold rounded-lg transition"
                    >
                      Mark Item Ready at Counter
                    </button>
                  )}

                  {(b.status === 'confirmed' || b.status === 'ready_for_pickup') && (
                    <button
                      onClick={() => updateBookingStatus(b.id, 'completed')}
                      className="px-3.5 py-1.5 bg-slate-900 hover:bg-slate-800 text-emerald-400 text-xs font-bold rounded-lg transition flex items-center gap-1"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" /> Customer Paid & Collected
                    </button>
                  )}

                  {b.status !== 'completed' && b.status !== 'cancelled' && (
                    <button
                      onClick={() => updateBookingStatus(b.id, 'cancelled')}
                      className="px-3 py-1.5 text-xs font-bold text-rose-600 hover:bg-rose-50 rounded-lg transition"
                    >
                      Cancel Reservation
                    </button>
                  )}
                </div>

              </div>
            ))}
          </div>
        )}
      </div>

    </div>
  );
};
