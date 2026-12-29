import React, { useEffect, useState } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { useAppStore } from './store/useAppStore';
import { seedFirestoreDatabaseIfNeeded } from './lib/seed';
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
import { Home, QrCode, Shield, Store } from 'lucide-react';

function MainAppContent() {
  const { activeRoleView, setActiveRoleView } = useAppStore();
  const { userProfile, loading } = useAuth();
  const [customerTab, setCustomerTab] = useState<'home' | 'bookings'>('home');
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);

  const canManageShop = userProfile?.role === 'shop_owner' || userProfile?.role === 'admin';
  const canAdminister = userProfile?.role === 'admin';
  const visibleRoleView =
    activeRoleView === 'admin' && canAdminister ? 'admin' :
    activeRoleView === 'shop_owner' && canManageShop ? 'shop_owner' : 'customer';

  useEffect(() => {
    if (!loading && activeRoleView !== visibleRoleView) setActiveRoleView(visibleRoleView);
  }, [activeRoleView, visibleRoleView, loading, setActiveRoleView]);

  // Seed reference data only from the trusted administrator session.
  useEffect(() => {
    if (userProfile?.role === 'admin') {
      void seedFirestoreDatabaseIfNeeded().catch(error => {
        console.error('Administrator data initialization failed:', error);
      });
    }
  }, [userProfile?.role]);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans selection:bg-emerald-200 selection:text-emerald-950">
      <Header onOpenNotifications={() => setIsNotificationsOpen(true)} />

      {visibleRoleView === 'customer' && (
        <div className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/95 backdrop-blur">
          <div className="mx-auto flex h-12 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
            <div className="flex items-center gap-1">
              <button onClick={() => setCustomerTab('home')} aria-current={customerTab === 'home' ? 'page' : undefined} className={`inline-flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-bold transition sm:text-sm ${customerTab === 'home' ? 'bg-emerald-50 text-emerald-800' : 'text-slate-500 hover:bg-slate-50 hover:text-slate-800'}`}>
                <Home className="h-4 w-4" /> Explore
              </button>
              <button onClick={() => setCustomerTab('bookings')} aria-current={customerTab === 'bookings' ? 'page' : undefined} className={`inline-flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-bold transition sm:text-sm ${customerTab === 'bookings' ? 'bg-emerald-50 text-emerald-800' : 'text-slate-500 hover:bg-slate-50 hover:text-slate-800'}`}>
                <QrCode className="h-4 w-4" /> Reservations
              </button>
            </div>
            <p className="hidden text-xs font-medium text-slate-500 md:block">Koppal · Gangavathi · Hospet · Raichur</p>
          </div>
        </div>
      )}

      <main className="mx-auto min-h-[65vh] w-full max-w-7xl flex-1 px-4 pb-24 pt-5 sm:px-6 sm:pt-7 lg:px-8 lg:pb-12">
        {loading ? (
          <div className="flex min-h-[45vh] items-center justify-center" role="status">
            <div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white px-5 py-4 text-sm font-semibold text-slate-600 shadow-sm">
              <span className="h-5 w-5 animate-spin rounded-full border-2 border-emerald-600 border-t-transparent" />
              Loading your LocalConnect workspace…
            </div>
          </div>
        ) : (
          <>
            {visibleRoleView === 'customer' && (customerTab === 'home' ? <CustomerHome /> : <CustomerBookings />)}
            {visibleRoleView === 'shop_owner' && <OwnerDashboard />}
            {visibleRoleView === 'admin' && <AdminDashboard />}
          </>
        )}
      </main>

      <footer className="border-t border-slate-800 bg-slate-950 py-7 text-slate-400">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 text-center sm:px-6 md:flex-row md:text-left lg:px-8">
          <div>
            <p className="text-sm font-bold text-white">LocalConnect</p>
            <p className="mt-1 text-xs text-slate-400">Discover and support trusted neighbourhood businesses.</p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-xs font-semibold">
            <button onClick={() => useAppStore.getState().setActiveLegalModal('privacy')} className="transition hover:text-emerald-300">Privacy</button>
            <button onClick={() => useAppStore.getState().setActiveLegalModal('terms')} className="transition hover:text-emerald-300">Terms</button>
            <button onClick={() => useAppStore.getState().setActiveLegalModal('deletion')} className="transition hover:text-rose-300">Delete account</button>
            <button onClick={() => useAppStore.getState().setActiveLegalModal('complaint')} className="transition hover:text-amber-300">Support</button>
          </div>
        </div>
      </footer>

      <AuthModal />
      <MapModal />
      <ProductReservationModal />
      <BookingQRModal />
      <ShopDetailModal />
      <LegalModal />
      <NotificationsModal isOpen={isNotificationsOpen} onClose={() => setIsNotificationsOpen(false)} notifications={[]} />

      <nav aria-label="Mobile navigation" className="fixed inset-x-0 bottom-0 z-40 border-t border-slate-200 bg-white/95 px-3 pb-[max(0.5rem,env(safe-area-inset-bottom))] pt-2 shadow-[0_-8px_30px_rgba(15,23,42,0.08)] backdrop-blur lg:hidden">
        <div className="mx-auto flex max-w-md items-center justify-around">
          <button onClick={() => { setActiveRoleView('customer'); setCustomerTab('home'); }} className={`flex min-w-16 flex-col items-center gap-1 rounded-xl px-3 py-1.5 text-[11px] font-bold transition ${visibleRoleView === 'customer' && customerTab === 'home' ? 'text-emerald-700' : 'text-slate-500'}`}>
            <Home className="h-5 w-5" /><span>Explore</span>
          </button>
          <button onClick={() => { setActiveRoleView('customer'); setCustomerTab('bookings'); }} className={`flex min-w-16 flex-col items-center gap-1 rounded-xl px-3 py-1.5 text-[11px] font-bold transition ${visibleRoleView === 'customer' && customerTab === 'bookings' ? 'text-emerald-700' : 'text-slate-500'}`}>
            <QrCode className="h-5 w-5" /><span>Bookings</span>
          </button>
          {canManageShop && <button onClick={() => setActiveRoleView('shop_owner')} className={`flex min-w-16 flex-col items-center gap-1 rounded-xl px-3 py-1.5 text-[11px] font-bold transition ${visibleRoleView === 'shop_owner' ? 'text-emerald-700' : 'text-slate-500'}`}>
            <Store className="h-5 w-5" /><span>My shop</span>
          </button>}
          {canAdminister && <button onClick={() => setActiveRoleView('admin')} className={`flex min-w-16 flex-col items-center gap-1 rounded-xl px-3 py-1.5 text-[11px] font-bold transition ${visibleRoleView === 'admin' ? 'text-emerald-700' : 'text-slate-500'}`}>
            <Shield className="h-5 w-5" /><span>Admin</span>
          </button>}
        </div>
      </nav>
    </div>
  );
}

export default function App() {
  return <AuthProvider><MainAppContent /></AuthProvider>;
}
