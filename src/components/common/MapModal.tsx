import React from 'react';
import { X, MapPin, Navigation, Phone, Clock, ExternalLink, CheckCircle2 } from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';

export const MapModal: React.FC = () => {
  const { isMapModalOpen, setIsMapModalOpen, mapTargetShop, userLocation } = useAppStore();

  if (!isMapModalOpen || !mapTargetShop) return null;

  // Approximate distance calculation
  const calculateDistanceKm = (lat1: number, lon1: number, lat2: number, lon2: number) => {
    const R = 6371; // Radius of the earth in km
    const dLat = (lat2 - lat1) * (Math.PI / 180);
    const dLon = (lon2 - lon1) * (Math.PI / 180);
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(lat1 * (Math.PI / 180)) * Math.cos(lat2 * (Math.PI / 180)) *
      Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return (R * c).toFixed(1);
  };

  const userLat = userLocation?.latitude || 15.3524;
  const userLng = userLocation?.longitude || 76.1548;
  const dist = calculateDistanceKm(userLat, userLng, mapTargetShop.latitude, mapTargetShop.longitude);

  const googleMapsUrl = `https://www.google.com/maps/dir/?api=1&destination=${mapTargetShop.latitude},${mapTargetShop.longitude}`;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4">
      <div className="bg-white rounded-2xl shadow-2xl border border-slate-100 w-full max-w-xl overflow-hidden relative animate-in fade-in zoom-in-95 duration-200">
        
        {/* Header */}
        <div className="p-4 bg-slate-900 text-white flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-emerald-600 flex items-center justify-center font-bold text-white">
              <Navigation className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-bold text-sm leading-tight">{mapTargetShop.name}</h3>
              <p className="text-xs text-slate-300 flex items-center gap-1">
                <MapPin className="w-3 h-3 text-emerald-400" /> {mapTargetShop.address}
              </p>
            </div>
          </div>
          <button
            onClick={() => setIsMapModalOpen(false)}
            className="p-1.5 text-slate-300 hover:text-white bg-slate-800 hover:bg-slate-700 rounded-lg transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Interactive Map Canvas Simulation */}
        <div className="relative bg-slate-100 h-64 border-b border-slate-200 flex flex-col items-center justify-center overflow-hidden">
          {/* Simulated Map Visual */}
          <div className="absolute inset-0 bg-[radial-gradient(#cbd5e1_1px,transparent_1px)] [background-size:16px_16px] opacity-70"></div>
          
          {/* Road grid lines */}
          <svg className="absolute inset-0 w-full h-full opacity-30 stroke-slate-400" strokeWidth="2">
            <line x1="10%" y1="20%" x2="90%" y2="80%" strokeDasharray="4" />
            <line x1="20%" y1="80%" x2="80%" y2="20%" />
            <circle cx="50%" cy="50%" r="90" fill="none" strokeDasharray="3" />
          </svg>

          {/* Shop Pin Marker */}
          <div className="relative z-10 flex flex-col items-center animate-bounce">
            <div className="px-2.5 py-1 bg-slate-900 text-white text-[11px] font-bold rounded-md shadow-md border border-slate-700 whitespace-nowrap mb-1 flex items-center gap-1">
              {mapTargetShop.isVerified && <CheckCircle2 className="w-3 h-3 text-emerald-400" />}
              {mapTargetShop.name}
            </div>
            <div className="w-9 h-9 bg-emerald-600 rounded-full flex items-center justify-center text-white ring-4 ring-emerald-200 shadow-lg">
              <MapPin className="w-5 h-5" />
            </div>
            <div className="w-2 h-2 bg-emerald-700 rounded-full mt-1"></div>
          </div>

          {/* Distance Badge */}
          <div className="absolute top-3 right-3 bg-white/90 backdrop-blur-md px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-bold text-slate-800 shadow-xs flex items-center gap-1.5">
            <Navigation className="w-3.5 h-3.5 text-emerald-600" />
            <span>{dist} km away</span>
          </div>

          <div className="absolute bottom-3 left-3 bg-slate-900/80 backdrop-blur-md px-2.5 py-1 rounded-md text-[11px] font-semibold text-slate-200">
            District: {mapTargetShop.district}
          </div>
        </div>

        {/* Navigation & Directions Panel */}
        <div className="p-5 space-y-4">
          <div className="grid grid-cols-2 gap-3 text-xs">
            <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
              <div className="text-slate-500 font-bold mb-1 flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-emerald-600" /> Opening Hours
              </div>
              <div className="font-extrabold text-slate-800">{mapTargetShop.openingHours}</div>
            </div>

            <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
              <div className="text-slate-500 font-bold mb-1 flex items-center gap-1">
                <Phone className="w-3.5 h-3.5 text-emerald-600" /> Shop Phone
              </div>
              <div className="font-extrabold text-slate-800">
                <a href={`tel:${mapTargetShop.phone}`} className="text-emerald-700 hover:underline">
                  {mapTargetShop.phone}
                </a>
              </div>
            </div>
          </div>

          {/* Turn by turn directions */}
          <div className="bg-emerald-50/60 p-3 rounded-xl border border-emerald-100 text-xs space-y-1.5">
            <p className="font-bold text-emerald-900 flex items-center gap-1">
              <Navigation className="w-3.5 h-3.5 text-emerald-600" /> Suggested Route from {userLocation?.name || mapTargetShop.district}:
            </p>
            <ul className="text-slate-700 list-disc list-inside space-y-0.5 text-[11px] font-medium">
              <li>Head towards {mapTargetShop.district} Main Market Circle.</li>
              <li>Turn towards {mapTargetShop.address}.</li>
              <li>Arrive at {mapTargetShop.name} ({mapTargetShop.isOpen ? 'Currently Open' : 'Closed'}).</li>
            </ul>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-2">
            <a
              href={googleMapsUrl}
              target="_blank"
              rel="noreferrer"
              className="flex-1 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl transition shadow-md shadow-emerald-600/20 flex items-center justify-center gap-2"
            >
              <ExternalLink className="w-4 h-4" /> Open in Google Maps
            </a>
            <button
              onClick={() => setIsMapModalOpen(false)}
              className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl transition"
            >
              Close
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};
