import React, { useEffect, useState } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { useAppStore } from './store/useAppStore';
import { seedFirestoreDatabaseIfNeeded } from './lib/seed';

// Components
import { Header } from './components/common/Header';
import { AuthModal } from './components/auth/AuthModal';
import { MapModal } from './components/common/MapModal';
import { NotificationsModal } from './components/common/NotificationsModal';
import { LegalModal } from './components/common/LegalModal';

import { CustomerHome } from './components/customer/CustomerHome';
import { CustomerBookings } from './components/customer/CustomerBookings';
import { ProductReservationModal } from './components/customer/ProductReservationModal';
import { BookingQRModal } from './components/customer/BookingQRModal';
import { ShopDetailModal } from './components/customer/ShopDetailModal';

import { OwnerDashboard } from './components/owner/OwnerDashboard';
import { AdminDashboard } from './components/admin/AdminDashboard';

import { ShoppingBag, QrCode, Store, Shield, Home } from 'lucide-react';
import { NotificationItem } from './types';

function MainAppContent() {
  const { activeRoleView, setActiveRoleView } = useAppStore();
  const { userProfile } = useAuth();

  const [customerTab, setCustomerTab] = useState<'home' | 'bookings'>('home');
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);

  // Seed database if empty on startup
  useEffect(() => {
    seedFirestoreDatabaseIfNeeded();
  }, []);

  // Auto-switch to admin view if logged in as admin user
  useEffect(() => {
    if (userProfile?.uid === 'AGVpmeDn7nOtVyqT8fZi7Ot60YM2' || userProfile?.role === 'admin') {
      setActiveRoleView('admin');
    }
  }, [userProfile, setActiveRoleView]);

  return (
    <div className="min-h-screen bg-slate-100/70 text-slate-900 font-sans flex flex-col selection:bg-emerald-500 selection:text-white">
      
      {/* Top Navigation Header */}
      <Header onOpenNotifications={() => setIsNotificationsOpen(true)} />

      {/* Primary Customer Tab Bar (When in Customer View) */}
      {activeRoleView === 'customer' && (
        <div className="bg-white border-b border-slate-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between h-11">
            <div className="flex items-center gap-2">
              <button
                onClick={() => setCustomerTab('home')}
                className={`py-2 px-3 text-xs font-bold border-b-2 transition flex items-center gap-1.5 ${
                  customerTab === 'home'
                    ? 'border-emerald-600 text-emerald-700'
                    : 'border-transparent text-slate-500 hover:text-slate-800'
                }`}
              >
                <Home className="w-3.5 h-3.5" /> Explore Products & Shops
              </button>

              <button
                onClick={() => setCustomerTab('bookings')}
                className={`py-2 px-3 text-xs font-bold border-b-2 transition flex items-center gap-1.5 ${
                  customerTab === 'bookings'
                    ? 'border-emerald-600 text-emerald-700'
                    : 'border-transparent text-slate-500 hover:text-slate-800'
                }`}
              >
                <QrCode className="w-3.5 h-3.5" /> My Product Reservations
              </button>
            </div>

            <div className="text-[11px] font-semibold text-slate-500 hidden sm:block">
              Initial Launch Cities: <span className="font-bold text-slate-800">Koppal • Gangavathi • Hospet • Raichur</span>
            </div>
          </div>
        </div>
      )}

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-20">
        {activeRoleView === 'customer' && (
          customerTab === 'home' ? <CustomerHome /> : <CustomerBookings />
        )}

        {activeRoleView === 'shop_owner' && <OwnerDashboard />}

        {activeRoleView === 'admin' && <AdminDashboard />}
      </main>

      {/* Footer */}
      <footer className="bg-slate-900 text-slate-400 text-xs py-8 border-t border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-4">
          <div>
            <p className="font-bold text-slate-200">Local Connect — District Inventory Verification Platform</p>
            <p className="text-[11px] text-slate-500 mt-0.5">Serving Koppal • Gangavathi • Hospet • Raichur Markets</p>
          </div>

          <div className="flex items-center gap-4 text-xs font-semibold">
            <button
              onClick={() => useAppStore.getState().setActiveLegalModal('privacy')}
              className="hover:text-emerald-400 transition"
            >
              Privacy Policy
            </button>
            <span>•</span>
            <button
              onClick={() => useAppStore.getState().setActiveLegalModal('terms')}
              className="hover:text-emerald-400 transition"
            >
              Terms of Service
            </button>
            <span>•</span>
            <button
              onClick={() => useAppStore.getState().setActiveLegalModal('deletion')}
              className="hover:text-rose-400 transition"
            >
              Delete Account
            </button>
            <span>•</span>
            <button
              onClick={() => useAppStore.getState().setActiveLegalModal('complaint')}
              className="hover:text-amber-400 transition"
            >
              File Complaint
            </button>
          </div>
        </div>
      </footer>

      {/* Modals */}
      <AuthModal />
      <MapModal />
      <ProductReservationModal />
      <BookingQRModal />
      <ShopDetailModal />
      <LegalModal />
      <NotificationsModal
        isOpen={isNotificationsOpen}
        onClose={() => setIsNotificationsOpen(false)}
        notifications={[]}
      />

      {/* Bottom Floating Navigation Bar for Mobile */}
      <nav className="fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200 px-4 py-2 lg:hidden shadow-lg">
        <div className="flex items-center justify-around max-w-md mx-auto text-xs font-bold text-slate-600">
          <button
            onClick={() => {
              setActiveRoleView('customer');
              setCustomerTab('home');
            }}
            className={`flex flex-col items-center gap-1 py-1 px-3 rounded-xl transition ${
              activeRoleView === 'customer' && customerTab === 'home' ? 'text-emerald-700 font-extrabold' : ''
            }`}
          >
            <Home className="w-4 h-4" />
            <span>Explore</span>
          </button>

          <button
            onClick={() => {
              setActiveRoleView('customer');
              setCustomerTab('bookings');
            }}
            className={`flex flex-col items-center gap-1 py-1 px-3 rounded-xl transition ${
              activeRoleView === 'customer' && customerTab === 'bookings' ? 'text-emerald-700 font-extrabold' : ''
            }`}
          >
            <QrCode className="w-4 h-4" />
            <span>Bookings</span>
          </button>

          <button
            onClick={() => setActiveRoleView('shop_owner')}
            className={`flex flex-col items-center gap-1 py-1 px-3 rounded-xl transition ${
              activeRoleView === 'shop_owner' ? 'text-emerald-700 font-extrabold' : ''
            }`}
          >
            <Store className="w-4 h-4" />
            <span>Shop Owner</span>
          </button>

          <button
            onClick={() => setActiveRoleView('admin')}
            className={`flex flex-col items-center gap-1 py-1 px-3 rounded-xl transition ${
              activeRoleView === 'admin' ? 'text-emerald-700 font-extrabold' : ''
            }`}
          >
            <Shield className="w-4 h-4" />
            <span>Admin</span>
          </button>
        </div>
      </nav>

    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <MainAppContent />
    </AuthProvider>
  );
}
