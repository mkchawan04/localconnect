import React, { useState } from 'react';
import { X, ShieldCheck, FileText, Trash2, MessageSquare, CheckCircle } from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { useAuth } from '../../context/AuthContext';
import { addDoc, collection } from 'firebase/firestore';
import { db } from '../../lib/firebase';

export const LegalModal: React.FC = () => {
  const { activeLegalModal, setActiveLegalModal } = useAppStore();
  const { userProfile } = useAuth();

  const [subject, setSubject] = useState('');
  const [description, setDescription] = useState('');
  const [shopName, setShopName] = useState('');
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!activeLegalModal) return null;

  const handleSubmitComplaint = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!subject.trim() || !description.trim()) return;
    setIsSubmitting(true);
    try {
      await addDoc(collection(db, 'complaints'), {
        customerId: userProfile?.uid || 'guest',
        customerName: userProfile?.name || 'Customer',
        customerEmail: userProfile?.email || 'guest@localconnect.in',
        shopName: shopName.trim() || 'General District Marketplace',
        subject: subject.trim(),
        description: description.trim(),
        status: 'open',
        createdAt: new Date().toISOString()
      });
      setIsSubmitted(true);
    } catch (err) {
      console.error('Error filing complaint:', err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleAccountDeletionRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      await addDoc(collection(db, 'complaints'), {
        customerId: userProfile?.uid || 'user',
        customerName: userProfile?.name || 'User',
        customerEmail: userProfile?.email || 'user@localconnect.in',
        subject: 'ACCOUNT_DELETION_REQUEST',
        description: `User requested permanent account and data deletion for UID: ${userProfile?.uid || 'unknown'} and Email: ${userProfile?.email || 'unknown'}`,
        status: 'open',
        createdAt: new Date().toISOString()
      });
      setIsSubmitted(true);
    } catch (err) {
      console.error('Error requesting deletion:', err);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl shadow-2xl border border-slate-100 w-full max-w-xl overflow-hidden relative my-8 animate-in fade-in zoom-in-95">
        
        {/* Header */}
        <div className="bg-slate-900 text-white p-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            {activeLegalModal === 'privacy' && <ShieldCheck className="w-5 h-5 text-emerald-400" />}
            {activeLegalModal === 'terms' && <FileText className="w-5 h-5 text-emerald-400" />}
            {activeLegalModal === 'deletion' && <Trash2 className="w-5 h-5 text-rose-400" />}
            {activeLegalModal === 'complaint' && <MessageSquare className="w-5 h-5 text-amber-400" />}
            
            <h3 className="font-bold text-sm capitalize">
              {activeLegalModal === 'privacy' && 'Privacy Policy & Data Security'}
              {activeLegalModal === 'terms' && 'Terms of Service & Usage Rules'}
              {activeLegalModal === 'deletion' && 'Request Account & Data Deletion'}
              {activeLegalModal === 'complaint' && 'Report Issue or Submit Complaint'}
            </h3>
          </div>

          <button
            onClick={() => {
              setIsSubmitted(false);
              setActiveLegalModal(null);
            }}
            className="p-1 rounded-full text-slate-400 hover:text-white hover:bg-slate-800"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-6 max-h-[75vh] overflow-y-auto text-xs text-slate-700 leading-relaxed space-y-4">
          
          {/* PRIVACY POLICY */}
          {activeLegalModal === 'privacy' && (
            <div className="space-y-3">
              <h4 className="font-bold text-slate-900 text-sm">Local Connect Privacy Policy</h4>
              <p>
                Local Connect is committed to safeguarding your privacy in Koppal, Gangavathi, Hospet, Raichur, and surrounding districts. This policy outlines how we handle user data and shop inventory listings.
              </p>
              <div className="space-y-2 bg-slate-50 p-3 rounded-xl border border-slate-200">
                <p className="font-bold text-slate-800">1. Information We Collect</p>
                <p>We collect essential user profile details (Name, Mobile Phone, District, Email) and GPS location coordinates strictly for proximity calculations between customers and shops.</p>

                <p className="font-bold text-slate-800">2. Shopkeeper Identity & License Verification</p>
                <p>To prevent fraudulent shops, shop owners provide Aadhaar numbers, GSTIN, and store photos. These verification documents are encrypted and accessible only by verified District Administrators.</p>

                <p className="font-bold text-slate-800">3. Data Retention & Privacy Rights</p>
                <p>Users have full control to edit profile details or request complete account & data deletion at any time via the Support menu.</p>
              </div>
            </div>
          )}

          {/* TERMS OF SERVICE */}
          {activeLegalModal === 'terms' && (
            <div className="space-y-3">
              <h4 className="font-bold text-slate-900 text-sm">Terms of Service</h4>
              <p>
                By accessing Local Connect, you agree to adhere to hyper-local reservation guidelines and fair trading standards.
              </p>
              <div className="space-y-2 bg-slate-50 p-3 rounded-xl border border-slate-200">
                <p className="font-bold text-slate-800">1. Product Reservations & Pickup Holds</p>
                <p>Product reservations lock shop inventory for a default period (e.g. 2 hours). Customers are expected to complete physical pickup or inform shopkeepers in advance if cancelling.</p>

                <p className="font-bold text-slate-800">2. Verified Reviews & Counter Discipline</p>
                <p>Reviews are restricted to verified buyers who have completed a reservation at the shop. Abusive or fake reviews are flagged and removed by District Admins.</p>
              </div>
            </div>
          )}

          {/* ACCOUNT DELETION */}
          {activeLegalModal === 'deletion' && (
            <div className="space-y-3">
              {isSubmitted ? (
                <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-xl text-center space-y-2">
                  <CheckCircle className="w-8 h-8 text-emerald-600 mx-auto" />
                  <p className="font-bold text-emerald-900 text-sm">Account Deletion Request Received</p>
                  <p className="text-emerald-700">District Admin will erase all personal logs and user records within 24 hours.</p>
                </div>
              ) : (
                <form onSubmit={handleAccountDeletionRequest} className="space-y-3">
                  <p className="text-slate-600">
                    Pursuant to digital privacy laws, you can submit a request to permanently delete your Local Connect account, phone number, and reservation logs.
                  </p>
                  <div className="p-3 bg-rose-50 border border-rose-200 text-rose-800 rounded-xl font-medium">
                    Warning: Deleting your account will remove your saved shop history, wishlist items, and past booking records.
                  </div>
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full py-2.5 bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs rounded-xl transition"
                  >
                    {isSubmitting ? 'Submitting...' : 'Confirm & Request Account Deletion'}
                  </button>
                </form>
              )}
            </div>
          )}

          {/* COMPLAINT / REPORT FORM */}
          {activeLegalModal === 'complaint' && (
            <div>
              {isSubmitted ? (
                <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-xl text-center space-y-2">
                  <CheckCircle className="w-8 h-8 text-emerald-600 mx-auto" />
                  <p className="font-bold text-emerald-900 text-sm">Complaint Submitted to Admin Queue</p>
                  <p className="text-emerald-700">Our District Administrator will investigate the report and take appropriate action against the shop or product listing.</p>
                </div>
              ) : (
                <form onSubmit={handleSubmitComplaint} className="space-y-3">
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Target Shop / Seller Name (Optional)</label>
                    <input
                      type="text"
                      placeholder="e.g. Koppal Electronics"
                      value={shopName}
                      onChange={(e) => setShopName(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Complaint Subject</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Out of stock upon pickup / Wrong pricing"
                      value={subject}
                      onChange={(e) => setSubject(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Detailed Description</label>
                    <textarea
                      required
                      rows={4}
                      placeholder="Explain what happened at the shop or during reservation..."
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg"
                    ></textarea>
                  </div>

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full py-2.5 bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs rounded-xl transition"
                  >
                    {isSubmitting ? 'Submitting...' : 'Submit Report to Admin'}
                  </button>
                </form>
              )}
            </div>
          )}

        </div>

      </div>
    </div>
  );
};
