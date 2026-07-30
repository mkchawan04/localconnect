import React from 'react';
import { X, QrCode, CheckCircle2, Clock, MapPin, Phone, ExternalLink } from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';

export const BookingQRModal: React.FC = () => {
  const { selectedBookingForQR, setSelectedBookingForQR, setMapTargetShop } = useAppStore();

  if (!selectedBookingForQR) return null;

  const booking = selectedBookingForQR;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl shadow-2xl border border-slate-100 w-full max-w-md overflow-hidden relative animate-in fade-in zoom-in-95 duration-200 my-8 text-center">
        
        {/* Header */}
        <div className="bg-gradient-to-br from-emerald-600 to-teal-800 text-white p-6 relative">
          <button
            onClick={() => setSelectedBookingForQR(null)}
            className="absolute top-4 right-4 p-1.5 text-white/80 hover:text-white bg-white/10 hover:bg-white/20 rounded-full transition"
          >
            <X className="w-4 h-4" />
          </button>
          
          <div className="w-12 h-12 bg-white/20 backdrop-blur-md rounded-2xl flex items-center justify-center mx-auto mb-3">
            <CheckCircle2 className="w-7 h-7 text-emerald-200" />
          </div>
          <h2 className="text-xl font-extrabold tracking-tight">Product Reserved Successfully!</h2>
          <p className="text-xs text-emerald-100 mt-1">Show this Booking Code or QR at the shop to collect your item.</p>
        </div>

        <div className="p-6 space-y-5">
          
          {/* Booking Code Card */}
          <div className="bg-slate-900 text-white p-4 rounded-xl shadow-inner relative overflow-hidden">
            <span className="text-[10px] uppercase tracking-widest text-emerald-400 font-bold block mb-1">
              Your Verification Passcode
            </span>
            <div className="text-2xl font-mono font-black tracking-wider text-white">
              {booking.bookingCode}
            </div>
            <p className="text-[11px] text-slate-400 mt-1">
              Quantity: <span className="font-bold text-white">{booking.quantity}</span> • Total: <span className="font-bold text-emerald-400">₹{booking.totalAmount}</span>
            </p>
          </div>

          {/* Visual QR Pass Code */}
          <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 flex flex-col items-center justify-center">
            <div className="w-36 h-36 bg-white p-2 rounded-lg border border-slate-300 shadow-xs flex items-center justify-center">
              {/* QR Code SVG */}
              <svg className="w-full h-full text-slate-900" viewBox="0 0 100 100" fill="currentColor">
                <path d="M0,0 h35 v35 h-35 z M5,5 v25 h25 v-25 z M10,10 h15 v15 h-15 z" />
                <path d="M65,0 h35 v35 h-35 z M70,5 v25 h25 v-25 z M75,10 h15 v15 h-15 z" />
                <path d="M0,65 h35 v35 h-35 z M5,70 v25 h25 v-25 z M10,75 h15 v15 h-15 z" />
                <rect x="45" y="10" width="10" height="20" />
                <rect x="10" y="45" width="25" height="10" />
                <rect x="45" y="45" width="15" height="15" />
                <rect x="70" y="45" width="20" height="10" />
                <rect x="45" y="70" width="20" height="20" />
                <rect x="75" y="75" width="15" height="15" />
              </svg>
            </div>
            <p className="text-[11px] font-semibold text-slate-500 mt-2">
              Scan at {booking.shopName} counter
            </p>
          </div>

          {/* Shop Details */}
          <div className="text-left bg-slate-50 p-3 rounded-xl border border-slate-200 space-y-1.5 text-xs">
            <div className="font-bold text-slate-800">{booking.productName}</div>
            <div className="text-slate-600 flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5 text-emerald-600 shrink-0" /> {booking.shopName} ({booking.shopAddress})
            </div>
            <div className="text-emerald-700 font-semibold flex items-center gap-1">
              <Clock className="w-3.5 h-3.5 shrink-0" /> Valid for 3 hours (Pay at shop)
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-2">
            <a
              href={`tel:${booking.shopPhone}`}
              className="flex-1 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs rounded-xl transition flex items-center justify-center gap-1.5"
            >
              <Phone className="w-4 h-4 text-emerald-600" /> Call Shop
            </a>
            <button
              onClick={() => setSelectedBookingForQR(null)}
              className="flex-1 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl transition shadow-md shadow-emerald-600/20"
            >
              Done
            </button>
          </div>

        </div>

      </div>
    </div>
  );
};
