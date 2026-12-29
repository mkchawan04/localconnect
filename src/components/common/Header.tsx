import React, { useState, useEffect } from 'react';
import { 
  MapPin, 
  Search, 
  Store, 
  UserCheck, 
  Shield, 
  Bell, 
  LogOut, 
  User as UserIcon, 
  SlidersHorizontal,
  PlusCircle,
  Tag,
  CheckCircle2,
  Mic,
  MicOff,
  HelpCircle,
  FileText,
  ShieldCheck,
  AlertTriangle
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useAppStore } from '../../store/useAppStore';
import { collection, query, where, onSnapshot } from 'firebase/firestore';
import { db } from '../../lib/firebase';
import { NotificationItem } from '../../types';

export const Header: React.FC<{ onOpenNotifications: () => void }> = ({ onOpenNotifications }) => {
  const { userProfile, logout, resendEmailVerification } = useAuth();
  const { 
    selectedDistrict, 
    setSelectedDistrict, 
    searchQuery, 
    setSearchQuery, 
    activeRoleView, 
    setActiveRoleView,
    onlyInStock,
    setOnlyInStock,
    setIsAuthModalOpen,
    setAuthModalDefaultTab,
    unreadNotificationCount,
    setUnreadNotificationCount,
    setActiveLegalModal
  } = useAppStore();

  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [isListening, setIsListening] = useState(false);
  const [verificationSent, setVerificationSent] = useState(false);

  // Voice Search Handler (Web Speech API)
  const handleVoiceSearch = () => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert('Voice search is not supported in this browser. Please type your query.');
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = 'kn-IN'; // Default to Kannada, falls back to English
    recognition.continuous = false;
    recognition.interimResults = false;

    recognition.onstart = () => setIsListening(true);
    recognition.onend = () => setIsListening(false);
    recognition.onerror = () => setIsListening(false);

    recognition.onresult = (event: any) => {
      const transcript = event.results[0][0].transcript;
      if (transcript) {
        setSearchQuery(transcript);
      }
      setIsListening(false);
    };

    recognition.start();
  };

  // Listen to live notifications for current user
  useEffect(() => {
    if (!userProfile) {
      setNotifications([]);
      setUnreadNotificationCount(0);
      return;
    }

    const q = query(collection(db, 'notifications'), where('userId', '==', userProfile.uid));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const items: NotificationItem[] = [];
      let unread = 0;
      snapshot.forEach((doc) => {
        const data = doc.data() as NotificationItem;
        items.push({ ...data, id: doc.id });
        if (!data.read) unread++;
      });
      setNotifications(items);
      setUnreadNotificationCount(unread);
    }, (err) => console.warn('Notifications snapshot error:', err.message));

    return () => unsubscribe();
  }, [userProfile, setUnreadNotificationCount]);

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200 shadow-xs">
      {/* Email Verification Banner */}
      {userProfile && userProfile.emailVerified === false && (
        <div className="bg-amber-500 text-slate-900 text-[11px] font-bold px-4 py-1 flex items-center justify-between">
          <div className="flex items-center gap-1.5 max-w-7xl mx-auto w-full">
            <AlertTriangle className="w-3.5 h-3.5 shrink-0 text-slate-950" />
            <span>Please verify your email address (<span className="underline">{userProfile.email}</span>) to unlock full feature access.</span>
            <button
              onClick={async () => {
                try {
                  await resendEmailVerification();
                  setVerificationSent(true);
                } catch (err: any) {
                  if (err?.code === 'auth/too-many-requests') {
                    alert('Too many verification email requests. Please wait a few minutes before retrying.');
                  } else {
                    alert(err?.message || 'Could not resend email.');
                  }
                }
              }}
              className="ml-2 underline hover:text-white"
            >
              {verificationSent ? 'Verification Email Sent!' : 'Resend Email'}
            </button>
          </div>
        </div>
      )}

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-4">
          
          {/* Logo & Brand */}
          <div className="flex items-center gap-3 shrink-0">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-600 to-teal-700 flex items-center justify-center text-white font-bold text-xl shadow-md shadow-emerald-600/20">
              LC
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-extrabold text-xl text-slate-900 tracking-tight">Local Connect</span>
                <span className="hidden sm:inline-flex items-center gap-1 text-[11px] font-semibold bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded-full border border-emerald-200">
                  <CheckCircle2 className="w-3 h-3" /> Live Stock
                </span>
              </div>
              <p className="text-xs text-slate-500 font-medium hidden md:block">
                No Wasted Trips • Verify & Reserve Nearby
              </p>
            </div>
          </div>

          {/* Search & Location Bar */}
          <div className="flex-1 max-w-2xl mx-2 hidden md:flex items-center gap-2">
            
            {/* District Selector */}
            <div className="relative group">
              <div className="flex items-center gap-1.5 bg-slate-100 hover:bg-slate-200/80 px-3 py-2 rounded-lg text-xs font-semibold text-slate-700 transition cursor-pointer border border-slate-200">
                <MapPin className="w-3.5 h-3.5 text-emerald-600" />
                <span>{selectedDistrict}</span>
              </div>
              <select
                value={selectedDistrict}
                onChange={(e) => setSelectedDistrict(e.target.value)}
                className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
                title="Select District"
              >
                <option value="Koppal">Koppal District</option>
                <option value="Gangavathi">Gangavathi District</option>
                <option value="Hospet">Hospet District</option>
                <option value="Raichur">Raichur District</option>
                <option value="All">All Karnataka</option>
              </select>
            </div>

            {/* Search Input with Voice Search Button */}
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search products, items (e.g. Dolo 650, mobile charger, milk)..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-slate-100 focus:bg-white text-xs pl-9 pr-9 py-2.5 rounded-lg border border-transparent focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100 transition outline-hidden font-medium text-slate-800 placeholder-slate-400"
              />
              <button
                type="button"
                onClick={handleVoiceSearch}
                className={`absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded-full transition ${
                  isListening ? 'bg-rose-500 text-white animate-bounce' : 'text-slate-400 hover:text-emerald-700'
                }`}
                title="Kannada & English Voice Search"
              >
                {isListening ? <MicOff className="w-3.5 h-3.5" /> : <Mic className="w-3.5 h-3.5" />}
              </button>
            </div>

            {/* In-Stock Filter Toggle */}
            <button
              onClick={() => setOnlyInStock(!onlyInStock)}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold transition border ${
                onlyInStock 
                  ? 'bg-emerald-600 text-white border-emerald-600 shadow-xs' 
                  : 'bg-slate-100 text-slate-600 border-slate-200 hover:bg-slate-200'
              }`}
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span>In Stock Only</span>
            </button>
          </div>

          {/* Role Switcher & User Control */}
          <div className="flex items-center gap-3">
            
            {/* View Mode Switcher (Customer / Owner / Admin) */}
            <div className="hidden lg:flex bg-slate-100 p-1 rounded-lg border border-slate-200">
              <button
                onClick={() => setActiveRoleView('customer')}
                className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-bold transition ${
                  activeRoleView === 'customer'
                    ? 'bg-white text-emerald-700 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <UserCheck className="w-3.5 h-3.5" />
                <span>Customer</span>
              </button>
              {(userProfile?.role === 'shop_owner' || userProfile?.role === 'admin') && <button
                onClick={() => setActiveRoleView('shop_owner')}
                className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-bold transition ${
                  activeRoleView === 'shop_owner'
                    ? 'bg-white text-emerald-700 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Store className="w-3.5 h-3.5" />
                <span>Shop Owner</span>
              </button>}
              {userProfile?.role === 'admin' && <button
                onClick={() => setActiveRoleView('admin')}
                className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-bold transition ${
                  activeRoleView === 'admin'
                    ? 'bg-white text-emerald-700 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Shield className="w-3.5 h-3.5" />
                <span>Admin</span>
              </button>}
            </div>

            {/* Help & Legal Trigger */}
            <button
              onClick={() => setActiveLegalModal('complaint')}
              className="p-2 text-slate-500 hover:text-amber-600 hover:bg-slate-100 rounded-lg transition"
              title="Help & Complaints"
            >
              <HelpCircle className="w-5 h-5" />
            </button>

            {/* Notification Bell */}
            {userProfile && (
              <button
                onClick={onOpenNotifications}
                className="relative p-2 text-slate-600 hover:text-emerald-700 hover:bg-slate-100 rounded-lg transition"
                title="Notifications"
              >
                <Bell className="w-5 h-5" />
                {unreadNotificationCount > 0 && (
                  <span className="absolute top-1 right-1 w-4 h-4 bg-rose-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center animate-pulse">
                    {unreadNotificationCount}
                  </span>
                )}
              </button>
            )}

            {/* User Account / Auth */}
            {userProfile ? (
              <div className="flex items-center gap-2 border-l border-slate-200 pl-3">
                <div className="text-right hidden sm:block">
                  <p className="text-xs font-bold text-slate-800 leading-tight">{userProfile.name}</p>
                  <span className="text-[10px] font-medium text-emerald-600 capitalize bg-emerald-50 px-1.5 py-0.2 rounded border border-emerald-100">
                    {userProfile.role.replace('_', ' ')}
                  </span>
                </div>
                <button
                  onClick={logout}
                  className="p-2 text-slate-500 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition"
                  title="Sign Out"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <button
                  onClick={() => {
                    setAuthModalDefaultTab('login');
                    setIsAuthModalOpen(true);
                  }}
                  className="px-3.5 py-2 text-xs font-bold text-slate-700 hover:bg-slate-100 rounded-lg transition"
                >
                  Sign In
                </button>
                <button
                  onClick={() => {
                    setAuthModalDefaultTab('signup');
                    setIsAuthModalOpen(true);
                  }}
                  className="px-3.5 py-2 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg transition shadow-xs"
                >
                  Register
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Mobile Search & Mobile District Selector */}
        <div className="py-2 flex md:hidden items-center gap-2 border-t border-slate-100">
          <div className="relative flex-1">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search products or shops..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-slate-100 text-xs pl-8 pr-7 py-1.5 rounded-md border border-slate-200 text-slate-800"
            />
            <button
              onClick={handleVoiceSearch}
              className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400"
            >
              <Mic className="w-3.5 h-3.5" />
            </button>
          </div>

          <select
            value={selectedDistrict}
            onChange={(e) => setSelectedDistrict(e.target.value)}
            className="bg-slate-100 text-xs font-semibold text-slate-700 px-2 py-1.5 rounded-md border border-slate-200"
          >
            <option value="Koppal">Koppal</option>
            <option value="Gangavathi">Gangavathi</option>
            <option value="Hospet">Hospet</option>
            <option value="Raichur">Raichur</option>
            <option value="All">All</option>
          </select>
        </div>
      </div>
    </header>
  );
};

