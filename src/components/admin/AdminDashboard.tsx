import React, { useState, useEffect } from 'react';
import { 
  Shield, 
  Store, 
  Users, 
  ShoppingBag, 
  CheckCircle2, 
  XCircle, 
  Plus, 
  MapPin, 
  Layers, 
  Search,
  FileText,
  Image as ImageIcon,
  ExternalLink,
  X,
  Calendar,
  Mail,
  UserCheck,
  HardDrive,
  AlertTriangle
} from 'lucide-react';
import { collection, onSnapshot, doc, updateDoc, addDoc } from 'firebase/firestore';
import { db } from '../../lib/firebase';
import { useAuth } from '../../context/AuthContext';
import { Shop, District, Category, UserProfile, Booking, Product } from '../../types';

interface FileDoc {
  id: string;
  userId?: string;
  userEmail?: string;
  url: string;
  name?: string;
  size?: number;
  type?: string;
  folder?: string;
  createdAt?: string;
}

interface UserFileItem {
  id: string;
  url: string;
  name: string;
  source: string;
  createdAt?: string;
  size?: number;
}

interface ComplaintDoc {
  id: string;
  customerId: string;
  customerName: string;
  customerEmail: string;
  shopName: string;
  subject: string;
  description: string;
  status: 'open' | 'resolved' | 'dismissed';
  createdAt: string;
}

export const AdminDashboard: React.FC = () => {
  const { userProfile, currentUser, demoLoginAs } = useAuth();
  const isAdmin = currentUser?.uid === 'AGVpmeDn7nOtVyqT8fZi7Ot60YM2' || userProfile?.uid === 'AGVpmeDn7nOtVyqT8fZi7Ot60YM2' || userProfile?.role === 'admin';

  const [shops, setShops] = useState<Shop[]>([]);
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [districts, setDistricts] = useState<District[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [fileDocs, setFileDocs] = useState<FileDoc[]>([]);
  const [complaints, setComplaints] = useState<ComplaintDoc[]>([]);

  const [activeTab, setActiveTab] = useState<'users' | 'shops' | 'districts' | 'categories' | 'complaints'>('users');
  const [newDistrictName, setNewDistrictName] = useState('');
  const [newCategoryName, setNewCategoryName] = useState('');
  const [searchShop, setSearchShop] = useState('');
  const [searchUser, setSearchUser] = useState('');

  const [selectedUserForFiles, setSelectedUserForFiles] = useState<UserProfile | null>(null);

  useEffect(() => {
    // 1. Listen to Shops
    const unsubShops = onSnapshot(collection(db, 'shops'), (snap) => {
      const items: Shop[] = [];
      snap.forEach((doc) => items.push({ ...doc.data(), id: doc.id } as Shop));
      setShops(items);
    }, (err) => console.warn('Admin shops snapshot warning:', err.message));

    // 3. Listen to Districts
    const unsubDistricts = onSnapshot(collection(db, 'districts'), (snap) => {
      const items: District[] = [];
      snap.forEach((doc) => items.push({ ...doc.data(), id: doc.id } as District));
      setDistricts(items);
    }, (err) => console.warn('Admin districts snapshot warning:', err.message));

    // 4. Listen to Categories
    const unsubCategories = onSnapshot(collection(db, 'categories'), (snap) => {
      const items: Category[] = [];
      snap.forEach((doc) => items.push({ ...doc.data(), id: doc.id } as Category));
      setCategories(items);
    }, (err) => console.warn('Admin categories snapshot warning:', err.message));

    // 6. Listen to Products
    const unsubProducts = onSnapshot(collection(db, 'products'), (snap) => {
      const items: Product[] = [];
      snap.forEach((doc) => items.push({ ...doc.data(), id: doc.id } as Product));
      setProducts(items);
    }, (err) => console.warn('Admin products snapshot warning:', err.message));

    // Subscriptions only for Admin authenticated users
    let unsubUsers = () => {};
    let unsubBookings = () => {};
    let unsubFiles = () => {};
    let unsubComplaints = () => {};

    if (isAdmin) {
      unsubUsers = onSnapshot(collection(db, 'users'), (snap) => {
        const items: UserProfile[] = [];
        snap.forEach((doc) => items.push({ uid: doc.id, ...doc.data() } as UserProfile));
        setUsers(items);
      }, (err) => console.warn('Admin users snapshot warning:', err.message));

      unsubBookings = onSnapshot(collection(db, 'bookings'), (snap) => {
        const items: Booking[] = [];
        snap.forEach((doc) => items.push({ ...doc.data(), id: doc.id } as Booking));
        setBookings(items);
      }, (err) => console.warn('Admin bookings snapshot warning:', err.message));

      unsubFiles = onSnapshot(collection(db, 'files'), (snap) => {
        const items: FileDoc[] = [];
        snap.forEach((doc) => items.push({ ...doc.data(), id: doc.id } as FileDoc));
        setFileDocs(items);
      }, (err) => console.warn('Admin files snapshot warning:', err.message));

      unsubComplaints = onSnapshot(collection(db, 'complaints'), (snap) => {
        const items: ComplaintDoc[] = [];
        snap.forEach((doc) => items.push({ ...doc.data(), id: doc.id } as ComplaintDoc));
        items.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
        setComplaints(items);
      }, (err) => console.warn('Admin complaints snapshot warning:', err.message));
    }

    return () => {
      unsubShops();
      unsubUsers();
      unsubDistricts();
      unsubCategories();
      unsubBookings();
      unsubProducts();
      unsubFiles();
      unsubComplaints();
    };
  }, [isAdmin]);

  const handleUpdateComplaintStatus = async (complaintId: string, status: 'resolved' | 'dismissed') => {
    try {
      await updateDoc(doc(db, 'complaints', complaintId), { status });
    } catch (err) {
      console.error('Error updating complaint status:', err);
    }
  };

  const toggleShopVerification = async (shopId: string, currentVerified: boolean) => {
    try {
      await updateDoc(doc(db, 'shops', shopId), {
        isVerified: !currentVerified
      });
    } catch (err) {
      console.error(err);
    }
  };

  const handleAddDistrict = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDistrictName.trim()) return;

    try {
      await addDoc(collection(db, 'districts'), {
        name: newDistrictName,
        state: 'Karnataka',
        activeShopsCount: 0,
        latitude: 15.3,
        longitude: 76.1
      });
      setNewDistrictName('');
    } catch (err) {
      console.error(err);
    }
  };

  const handleAddCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCategoryName.trim()) return;

    try {
      await addDoc(collection(db, 'categories'), {
        name: newCategoryName,
        iconName: 'ShoppingBag',
        description: 'New category'
      });
      setNewCategoryName('');
    } catch (err) {
      console.error(err);
    }
  };

  // Helper to resolve all files uploaded/associated with a specific user
  const getUserFiles = (user: UserProfile): UserFileItem[] => {
    const result: UserFileItem[] = [];
    const seenUrls = new Set<string>();

    // Direct files uploaded to Firebase Storage
    fileDocs.forEach((f) => {
      if ((f.userId === user.uid || f.userEmail === user.email) && f.url && !seenUrls.has(f.url)) {
        seenUrls.add(f.url);
        result.push({
          id: f.id || Math.random().toString(),
          url: f.url,
          name: f.name || f.folder || 'Firebase Storage Asset',
          source: f.folder ? `Storage bucket (${f.folder})` : 'Firebase Storage Upload',
          createdAt: f.createdAt,
          size: f.size
        });
      }
    });

    // User Profile picture
    if (user.photoURL && !seenUrls.has(user.photoURL)) {
      seenUrls.add(user.photoURL);
      result.push({
        id: `profile-${user.uid}`,
        url: user.photoURL,
        name: 'Profile Picture / Avatar',
        source: 'User Profile Asset',
        createdAt: user.createdAt
      });
    }

    // Shop logo files
    const userShops = shops.filter((s) => s.ownerId === user.uid || user.associatedShopId === s.id);
    userShops.forEach((s) => {
      if (s.logoUrl && !seenUrls.has(s.logoUrl)) {
        seenUrls.add(s.logoUrl);
        result.push({
          id: `shop-logo-${s.id}`,
          url: s.logoUrl,
          name: `${s.name} Logo Photo`,
          source: 'Shop Branding Asset'
        });
      }
    });

    // Product catalog images
    const userShopIds = userShops.map((s) => s.id);
    products.forEach((p) => {
      if (userShopIds.includes(p.shopId) || (p as any).createdBy === user.uid) {
        if (p.imageUrls && p.imageUrls.length > 0) {
          p.imageUrls.forEach((imgUrl, idx) => {
            if (imgUrl && !seenUrls.has(imgUrl)) {
              seenUrls.add(imgUrl);
              result.push({
                id: `product-img-${p.id}-${idx}`,
                url: imgUrl,
                name: `${p.name} Image #${idx + 1}`,
                source: `Inventory Catalog (${p.name})`,
                createdAt: p.createdAt
              });
            }
          });
        }
      }
    });

    return result;
  };

  const filteredShops = shops.filter((s) =>
    s.name.toLowerCase().includes(searchShop.toLowerCase()) ||
    s.district.toLowerCase().includes(searchShop.toLowerCase())
  );

  const filteredUsers = users.filter((u) =>
    (u.name || '').toLowerCase().includes(searchUser.toLowerCase()) ||
    (u.email || '').toLowerCase().includes(searchUser.toLowerCase()) ||
    (u.uid || '').toLowerCase().includes(searchUser.toLowerCase()) ||
    (u.role || '').toLowerCase().includes(searchUser.toLowerCase())
  );

  return (
    <div className="space-y-8 pb-12">
      
      {/* Header with Admin Badge & Status Indicator */}
      <div className="bg-gradient-to-r from-slate-900 via-teal-950 to-slate-900 text-white rounded-3xl p-6 sm:p-8 shadow-xl border border-slate-800 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Shield className="w-6 h-6 text-emerald-400 shrink-0" />
            <span className="bg-emerald-500/20 text-emerald-300 text-xs font-extrabold px-3 py-1 rounded-full border border-emerald-500/40 tracking-wider flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
              ADMIN VIEW ACTIVE
            </span>
          </div>

          <div className="flex items-center gap-2 bg-slate-800/80 px-3 py-1.5 rounded-xl border border-slate-700 text-xs font-mono text-slate-300">
            <UserCheck className="w-4 h-4 text-emerald-400" />
            <span>Admin UID: <strong className="text-emerald-300 font-bold">AGVpmeDn7nOtVyqT8fZi7Ot60YM2</strong></span>
          </div>
        </div>

        <div>
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight">System Master Administration Panel</h1>
          <p className="text-xs sm:text-sm text-slate-300 font-medium mt-1">
            Firestore Database User Registry, Uploaded Storage Files, Verification Approvals & District Management.
          </p>
        </div>
      </div>

      {/* STATS OVERVIEW */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-2xs space-y-1">
          <span className="text-xs font-bold text-slate-500 block">Registered Firestore Users</span>
          <div className="text-2xl font-black text-slate-900">{users.length}</div>
          <span className="text-[10px] text-emerald-600 font-bold">Full Database Access</span>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-2xs space-y-1">
          <span className="text-xs font-bold text-slate-500 block">Total Active Shops</span>
          <div className="text-2xl font-black text-slate-900">{shops.length}</div>
          <span className="text-[10px] text-emerald-600 font-bold">{shops.filter(s => s.isVerified).length} Verified Partners</span>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-2xs space-y-1">
          <span className="text-xs font-bold text-slate-500 block">Uploaded Storage Files</span>
          <div className="text-2xl font-black text-emerald-600">
            {users.reduce((acc, u) => acc + getUserFiles(u).length, 0)}
          </div>
          <span className="text-[10px] text-slate-500 font-medium">Images & Documents</span>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-2xs space-y-1">
          <span className="text-xs font-bold text-slate-500 block">Product Reservations</span>
          <div className="text-2xl font-black text-teal-700">{bookings.length}</div>
          <span className="text-[10px] text-emerald-600 font-bold">System Bookings</span>
        </div>
      </div>

      {/* SUB-TABS NAVIGATION */}
      <div className="flex border-b border-slate-200 bg-white rounded-xl p-1 shadow-2xs">
        <button
          onClick={() => setActiveTab('users')}
          className={`flex-1 py-2.5 text-xs font-bold rounded-lg transition flex items-center justify-center gap-1.5 ${
            activeTab === 'users' ? 'bg-emerald-600 text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <Users className="w-4 h-4" /> Users & Uploaded Files
        </button>
        <button
          onClick={() => setActiveTab('shops')}
          className={`flex-1 py-2.5 text-xs font-bold rounded-lg transition flex items-center justify-center gap-1.5 ${
            activeTab === 'shops' ? 'bg-emerald-600 text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <Store className="w-4 h-4" /> Shops & Approvals
        </button>
        <button
          onClick={() => setActiveTab('districts')}
          className={`flex-1 py-2.5 text-xs font-bold rounded-lg transition flex items-center justify-center gap-1.5 ${
            activeTab === 'districts' ? 'bg-emerald-600 text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <MapPin className="w-4 h-4" /> Districts Manager
        </button>
        <button
          onClick={() => setActiveTab('categories')}
          className={`flex-1 py-2.5 text-xs font-bold rounded-lg transition flex items-center justify-center gap-1.5 ${
            activeTab === 'categories' ? 'bg-emerald-600 text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <Layers className="w-4 h-4" /> Product Categories
        </button>
        <button
          onClick={() => setActiveTab('complaints')}
          className={`flex-1 py-2.5 text-xs font-bold rounded-lg transition flex items-center justify-center gap-1.5 ${
            activeTab === 'complaints' ? 'bg-emerald-600 text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <AlertTriangle className="w-4 h-4" /> Complaints ({complaints.filter(c => c.status === 'open').length})
        </button>
      </div>

      {/* USERS & UPLOADED FILES TAB */}
      {activeTab === 'users' && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-4 rounded-2xl border border-slate-200">
            <div className="relative max-w-md w-full">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search users by email, name, UID, or role..."
                value={searchUser}
                onChange={(e) => setSearchUser(e.target.value)}
                className="w-full bg-slate-50 text-xs pl-9 pr-3 py-2 rounded-xl border border-slate-200 text-slate-800 focus:outline-hidden focus:border-emerald-500"
              />
            </div>

            <div className="text-xs text-slate-500 font-bold">
              Showing <span className="text-emerald-700 font-extrabold">{filteredUsers.length}</span> registered users
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-2xs">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-slate-700">
                <thead className="bg-slate-50 border-b border-slate-200 font-bold text-slate-600 uppercase text-[10px] tracking-wider">
                  <tr>
                    <th className="px-4 py-3">User</th>
                    <th className="px-4 py-3">Email Address</th>
                    <th className="px-4 py-3">Account Creation Date</th>
                    <th className="px-4 py-3">Role & District</th>
                    <th className="px-4 py-3 text-center">Uploaded Files</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredUsers.map((user) => {
                    const userFiles = getUserFiles(user);
                    const isAdminUser = user.uid === 'AGVpmeDn7nOtVyqT8fZi7Ot60YM2' || user.role === 'admin';

                    return (
                      <tr key={user.uid} className="hover:bg-slate-50/80 transition">
                        <td className="px-4 py-3 font-medium">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-full bg-emerald-100 text-emerald-800 flex items-center justify-center font-bold text-xs shrink-0 overflow-hidden border border-emerald-200">
                              {user.photoURL ? (
                                <img src={user.photoURL} alt={user.name} className="w-full h-full object-cover" />
                              ) : (
                                (user.name || 'U').substring(0, 2).toUpperCase()
                              )}
                            </div>
                            <div>
                              <div className="font-bold text-slate-900 flex items-center gap-1.5">
                                {user.name || 'Local Connect User'}
                                {isAdminUser && (
                                  <span className="bg-purple-100 text-purple-800 text-[10px] font-bold px-1.5 py-0.2 rounded border border-purple-200">
                                    Admin
                                  </span>
                                )}
                              </div>
                              <div className="text-[10px] text-slate-400 font-mono">
                                UID: {user.uid}
                              </div>
                            </div>
                          </div>
                        </td>

                        <td className="px-4 py-3 font-semibold text-slate-800">
                          <div className="flex items-center gap-1.5">
                            <Mail className="w-3.5 h-3.5 text-slate-400" />
                            {user.email}
                          </div>
                        </td>

                        <td className="px-4 py-3 text-slate-600 font-medium">
                          <div className="flex items-center gap-1.5">
                            <Calendar className="w-3.5 h-3.5 text-slate-400" />
                            {user.createdAt ? new Date(user.createdAt).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' }) : 'July 2026'}
                          </div>
                        </td>

                        <td className="px-4 py-3">
                          <span className={`inline-block px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                            user.role === 'shop_owner'
                              ? 'bg-amber-100 text-amber-800 border border-amber-200'
                              : user.role === 'admin'
                              ? 'bg-purple-100 text-purple-800 border border-purple-200'
                              : 'bg-slate-100 text-slate-700 border border-slate-200'
                          }`}>
                            {user.role || 'customer'}
                          </span>
                          <span className="block text-[10px] text-slate-400 font-medium mt-0.5">
                            {user.district || 'Koppal'}
                          </span>
                        </td>

                        <td className="px-4 py-3 text-center">
                          <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold ${
                            userFiles.length > 0
                              ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                              : 'bg-slate-100 text-slate-400'
                          }`}>
                            <HardDrive className="w-3 h-3" />
                            {userFiles.length} {userFiles.length === 1 ? 'file' : 'files'}
                          </span>
                        </td>

                        <td className="px-4 py-3 text-right">
                          <button
                            onClick={() => setSelectedUserForFiles(user)}
                            className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-lg transition inline-flex items-center gap-1 shadow-xs"
                          >
                            <ImageIcon className="w-3.5 h-3.5" /> View Files
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* SHOPS TAB */}
      {activeTab === 'shops' && (
        <div className="space-y-6">
          <div className="relative max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Filter shops by name, category, or district..."
              value={searchShop}
              onChange={(e) => setSearchShop(e.target.value)}
              className="w-full bg-white text-xs pl-9 pr-3 py-2.5 rounded-xl border border-slate-200 text-slate-800 focus:outline-hidden focus:border-emerald-500"
            />
          </div>

          {/* Pending Approval Highlight Section */}
          {filteredShops.filter(s => !s.isVerified).length > 0 && (
            <div className="bg-amber-50 border-2 border-amber-300 p-5 rounded-2xl space-y-3">
              <div className="flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0" />
                <h3 className="font-extrabold text-amber-950 text-sm">
                  {filteredShops.filter(s => !s.isVerified).length} Pending Shop Approval Requests
                </h3>
              </div>
              <p className="text-xs text-amber-800 font-medium">
                Review and approve newly registered vendor shops below to publish them live for customers:
              </p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
                {filteredShops.filter(s => !s.isVerified).map((shop) => (
                  <div key={shop.id} className="bg-white p-4 rounded-xl border border-amber-200 shadow-xs space-y-3 flex flex-col justify-between">
                    <div className="flex items-start gap-3">
                      <img
                        src={shop.logoUrl || 'https://images.unsplash.com/photo-1550009158-9ebf69173e03?w=200&auto=format&fit=crop&q=80'}
                        alt={shop.name}
                        className="w-14 h-14 object-cover rounded-xl border border-slate-200 shrink-0"
                      />
                      <div className="min-w-0 flex-1 space-y-0.5">
                        <div className="flex items-center gap-1.5">
                          <h3 className="font-bold text-sm text-slate-900 truncate">{shop.name}</h3>
                          <span className="text-[10px] font-bold bg-amber-100 text-amber-800 px-1.5 py-0.2 rounded border border-amber-200">
                            Awaiting Approval
                          </span>
                        </div>
                        <p className="text-xs text-slate-500 font-medium truncate">{shop.address} ({shop.district})</p>
                        <span className="inline-block text-[10px] font-semibold text-emerald-700 bg-emerald-50 px-1.5 py-0.2 rounded">
                          {shop.category}
                        </span>
                      </div>
                    </div>

                    <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs">
                      <span className="text-slate-500">Phone: <strong className="text-slate-800">{shop.phone}</strong></span>
                      <button
                        onClick={() => toggleShopVerification(shop.id, false)}
                        className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-extrabold transition shadow-xs flex items-center gap-1"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" /> Approve & Launch Live
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div>
            <h3 className="font-extrabold text-sm text-slate-900 mb-3">All Registered Shops Directory</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredShops.map((shop) => (
                <div
                  key={shop.id}
                  className="bg-white p-4 rounded-2xl border border-slate-200 shadow-2xs space-y-3 flex flex-col justify-between"
                >
                  <div className="flex items-start gap-3">
                    <img
                      src={shop.logoUrl || 'https://images.unsplash.com/photo-1550009158-9ebf69173e03?w=200&auto=format&fit=crop&q=80'}
                      alt={shop.name}
                      className="w-14 h-14 object-cover rounded-xl border border-slate-200 shrink-0"
                    />
                    <div className="min-w-0 flex-1 space-y-0.5">
                      <div className="flex items-center gap-1.5">
                        <h3 className="font-bold text-sm text-slate-900 truncate">{shop.name}</h3>
                        {shop.isVerified ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                        ) : (
                          <span className="text-[10px] font-bold bg-amber-100 text-amber-800 px-1.5 py-0.2 rounded">Pending</span>
                        )}
                      </div>
                      <p className="text-xs text-slate-500 font-medium truncate">{shop.address} ({shop.district})</p>
                      <span className="inline-block text-[10px] font-semibold text-emerald-700 bg-emerald-50 px-1.5 py-0.2 rounded">
                        {shop.category}
                      </span>
                    </div>
                  </div>

                  <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs">
                    <span className="text-slate-500">Phone: <strong className="text-slate-800">{shop.phone}</strong></span>
                    
                    <button
                      onClick={() => toggleShopVerification(shop.id, shop.isVerified)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                        shop.isVerified
                          ? 'bg-rose-50 text-rose-700 hover:bg-rose-100 border border-rose-200'
                          : 'bg-emerald-600 text-white hover:bg-emerald-700 shadow-xs'
                      }`}
                    >
                      {shop.isVerified ? 'Revoke Verification' : 'Approve & Verify Badge'}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* DISTRICTS TAB */}
      {activeTab === 'districts' && (
        <div className="space-y-4 max-w-xl">
          <form onSubmit={handleAddDistrict} className="flex gap-2">
            <input
              type="text"
              required
              placeholder="Enter new District / City name (e.g. Ballari, Belagavi)..."
              value={newDistrictName}
              onChange={(e) => setNewDistrictName(e.target.value)}
              className="flex-1 bg-white text-xs px-3 py-2 rounded-xl border border-slate-200 text-slate-800"
            />
            <button
              type="submit"
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl transition flex items-center gap-1"
            >
              <Plus className="w-4 h-4" /> Add District
            </button>
          </form>

          <div className="space-y-2">
            {districts.map((d) => (
              <div key={d.id} className="p-3 bg-white rounded-xl border border-slate-200 text-xs flex items-center justify-between font-bold text-slate-800">
                <span className="flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-emerald-600" /> {d.name} ({d.state})
                </span>
                <span className="text-slate-500 font-normal">Active Launch Zone</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* CATEGORIES TAB */}
      {activeTab === 'categories' && (
        <div className="space-y-4 max-w-xl">
          <form onSubmit={handleAddCategory} className="flex gap-2">
            <input
              type="text"
              required
              placeholder="Enter new product category (e.g. Books & Stationery)..."
              value={newCategoryName}
              onChange={(e) => setNewCategoryName(e.target.value)}
              className="flex-1 bg-white text-xs px-3 py-2 rounded-xl border border-slate-200 text-slate-800"
            />
            <button
              type="submit"
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl transition flex items-center gap-1"
            >
              <Plus className="w-4 h-4" /> Add Category
            </button>
          </form>

          <div className="space-y-2">
            {categories.map((c) => (
              <div key={c.id} className="p-3 bg-white rounded-xl border border-slate-200 text-xs flex items-center justify-between font-bold text-slate-800">
                <span className="flex items-center gap-2">
                  <Layers className="w-4 h-4 text-emerald-600" /> {c.name}
                </span>
                <span className="text-slate-400 font-normal">{c.description}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* COMPLAINTS & SUPPORT TICKETS TAB */}
      {activeTab === 'complaints' && (
        <div className="space-y-4">
          <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-2xs flex items-center justify-between">
            <div>
              <h3 className="text-sm font-extrabold text-slate-900">Customer Support & Grievance Complaints</h3>
              <p className="text-xs text-slate-500 font-medium">Review reported shop issues or account grievance requests.</p>
            </div>
            <span className="text-xs font-bold text-amber-700 bg-amber-50 px-2.5 py-1 rounded-full border border-amber-200">
              {complaints.filter(c => c.status === 'open').length} Open Complaints
            </span>
          </div>

          {complaints.length === 0 ? (
            <div className="p-12 text-center bg-white rounded-2xl border border-slate-200 text-slate-400 text-xs font-medium">
              No customer complaints or grievance tickets recorded.
            </div>
          ) : (
            <div className="space-y-3">
              {complaints.map((comp) => (
                <div key={comp.id} className="bg-white rounded-2xl border border-slate-200 p-4 shadow-2xs space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-xs text-slate-900">{comp.subject || 'General Complaint'}</span>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase ${
                        comp.status === 'open' ? 'bg-amber-100 text-amber-800 border border-amber-200' :
                        comp.status === 'resolved' ? 'bg-emerald-100 text-emerald-800 border border-emerald-200' :
                        'bg-slate-100 text-slate-600 border border-slate-200'
                      }`}>
                        {comp.status}
                      </span>
                    </div>
                    <span className="text-[10px] text-slate-400 font-medium">
                      {comp.createdAt ? new Date(comp.createdAt).toLocaleString() : 'Recently'}
                    </span>
                  </div>

                  <p className="text-xs text-slate-600 font-medium leading-relaxed bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                    "{comp.description}"
                  </p>

                  <div className="flex items-center justify-between text-[11px] pt-1">
                    <div className="text-slate-500 font-medium">
                      Submitted by: <strong className="text-slate-800">{comp.customerName || comp.customerEmail}</strong> {comp.shopName && <span>(Ref Shop: <strong>{comp.shopName}</strong>)</span>}
                    </div>

                    {comp.status === 'open' && (
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleUpdateComplaintStatus(comp.id, 'dismissed')}
                          className="px-2.5 py-1 text-slate-600 hover:bg-slate-100 rounded-md font-bold transition"
                        >
                          Dismiss
                        </button>
                        <button
                          onClick={() => handleUpdateComplaintStatus(comp.id, 'resolved')}
                          className="px-3 py-1 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-md transition shadow-2xs"
                        >
                          Mark Resolved
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* USER UPLOADED FILES INSPECTOR MODAL */}
      {selectedUserForFiles && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-2xl w-full p-6 shadow-2xl border border-slate-100 space-y-5 max-h-[90vh] flex flex-col">
            
            {/* Modal Header */}
            <div className="flex items-start justify-between border-b border-slate-100 pb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-emerald-100 text-emerald-800 flex items-center justify-center font-bold text-sm shrink-0">
                  {selectedUserForFiles.name ? selectedUserForFiles.name.substring(0, 2).toUpperCase() : 'US'}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-bold text-base text-slate-900">{selectedUserForFiles.name}</h3>
                    <span className="bg-emerald-100 text-emerald-800 text-[10px] font-bold px-2 py-0.5 rounded-full">
                      {selectedUserForFiles.role}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 font-medium flex items-center gap-1 mt-0.5">
                    <Mail className="w-3 h-3 text-slate-400" /> {selectedUserForFiles.email}
                  </p>
                </div>
              </div>

              <button
                onClick={() => setSelectedUserForFiles(null)}
                className="p-1.5 text-slate-400 hover:text-slate-700 bg-slate-100 rounded-xl transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* User Details Summary */}
            <div className="bg-slate-50 p-3 rounded-xl border border-slate-200/80 grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs">
              <div>
                <span className="text-slate-400 block text-[10px] font-bold uppercase">UID</span>
                <span className="font-mono text-slate-800 font-bold truncate block">{selectedUserForFiles.uid}</span>
              </div>
              <div>
                <span className="text-slate-400 block text-[10px] font-bold uppercase">Account Created</span>
                <span className="font-medium text-slate-800">
                  {selectedUserForFiles.createdAt ? new Date(selectedUserForFiles.createdAt).toLocaleDateString() : 'N/A'}
                </span>
              </div>
              <div>
                <span className="text-slate-400 block text-[10px] font-bold uppercase">Total Files Found</span>
                <span className="font-bold text-emerald-700">
                  {getUserFiles(selectedUserForFiles).length} files
                </span>
              </div>
            </div>

            {/* Uploaded Files Grid */}
            <div className="flex-1 overflow-y-auto space-y-3 pr-1">
              <h4 className="text-xs font-extrabold text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
                <HardDrive className="w-4 h-4 text-emerald-600" /> Uploaded Assets & Files
              </h4>

              {getUserFiles(selectedUserForFiles).length === 0 ? (
                <div className="p-8 text-center bg-slate-50 rounded-2xl border border-dashed border-slate-200 space-y-2">
                  <ImageIcon className="w-8 h-8 text-slate-300 mx-auto" />
                  <p className="text-xs font-bold text-slate-600">No uploaded files for this user</p>
                  <p className="text-[11px] text-slate-400">This user hasn't uploaded product photos or shop media yet.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {getUserFiles(selectedUserForFiles).map((file) => (
                    <div
                      key={file.id}
                      className="p-3 bg-white rounded-2xl border border-slate-200 hover:border-emerald-300 transition space-y-2 flex flex-col justify-between"
                    >
                      <div className="flex items-start gap-3">
                        <div className="w-14 h-14 bg-slate-100 rounded-xl overflow-hidden border border-slate-200 shrink-0 flex items-center justify-center">
                          <img
                            src={file.url}
                            alt={file.name}
                            className="w-full h-full object-cover"
                            onError={(e) => {
                              (e.target as HTMLElement).style.display = 'none';
                            }}
                          />
                        </div>

                        <div className="min-w-0 flex-1 space-y-0.5">
                          <h5 className="font-bold text-xs text-slate-900 truncate">{file.name}</h5>
                          <p className="text-[10px] text-slate-500 font-medium">{file.source}</p>
                          {file.size && (
                            <span className="inline-block text-[9px] text-slate-400 font-mono">
                              {(file.size / 1024).toFixed(1)} KB
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[11px]">
                        <span className="text-[10px] text-slate-400">
                          {file.createdAt ? new Date(file.createdAt).toLocaleDateString() : 'Uploaded'}
                        </span>
                        
                        <a
                          href={file.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-2.5 py-1 bg-slate-100 hover:bg-emerald-50 hover:text-emerald-700 text-slate-700 font-bold rounded-lg transition inline-flex items-center gap-1"
                        >
                          Open File <ExternalLink className="w-3 h-3" />
                        </a>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="pt-2 border-t border-slate-100 flex justify-end">
              <button
                onClick={() => setSelectedUserForFiles(null)}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl transition"
              >
                Close File Inspector
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
};
