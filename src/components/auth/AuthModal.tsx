import React, { useState } from 'react';
import { X, Mail, Lock, Phone, User, Store, Shield, Sparkles, ArrowRight, CheckCircle } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useAppStore } from '../../store/useAppStore';
import { UserRole } from '../../types';

export const AuthModal: React.FC = () => {
  const { isAuthModalOpen, setIsAuthModalOpen, authModalDefaultTab } = useAppStore();
  const { loginWithEmail, signupWithEmail, loginWithGoogle, demoLoginAs, loginWithTruecaller, resetPassword } = useAuth();

  const [isSignUp, setIsSignUp] = useState(authModalDefaultTab === 'signup');
  const [role, setRole] = useState<UserRole>('customer');
  const [authMode, setAuthMode] = useState<'email' | 'phone'>('email');

  const [isForgotPasswordView, setIsForgotPasswordView] = useState(false);
  const [resetSentMsg, setResetSentMsg] = useState('');
  const [isTruecallerVerifying, setIsTruecallerVerifying] = useState(false);

  // Form states
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [district, setDistrict] = useState('Koppal');
  const [otpCode, setOtpCode] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) {
      setErrorMsg('Please enter your email address');
      return;
    }
    setErrorMsg('');
    setIsSubmitting(true);
    try {
      await resetPassword(email);
      setResetSentMsg(`Password reset link sent to ${email}. Please check your inbox.`);
    } catch (err: any) {
      let friendlyMsg = err.message || 'Failed to send password reset email.';
      if (err.code === 'auth/too-many-requests') {
        friendlyMsg = 'Too many password reset requests. Please wait a few minutes before trying again.';
      }
      setErrorMsg(friendlyMsg);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleTruecallerLogin = async () => {
    setIsTruecallerVerifying(true);
    setErrorMsg('');
    try {
      // Simulate Truecaller 1-tap auto-fill and login
      const simName = name || 'Verified Truecaller User';
      const simPhone = phone || '+91 98765 43210';
      await loginWithTruecaller(simName, simPhone, role, district);
      setIsAuthModalOpen(false);
    } catch (err: any) {
      setErrorMsg(err.message || 'Truecaller login failed.');
    } finally {
      setIsTruecallerVerifying(false);
    }
  };

  if (!isAuthModalOpen) return null;

  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setIsSubmitting(true);

    try {
      if (isSignUp) {
        if (!name.trim()) throw new Error('Please enter your full name');
        if (password.length < 6) throw new Error('Password must be at least 6 characters');
        await signupWithEmail(email, password, name, role, district, phone);
      } else {
        await loginWithEmail(email, password);
      }
      setIsAuthModalOpen(false);
    } catch (err: any) {
      let friendlyMsg = err.message || 'Authentication failed. Please check your details.';
      if (err.code === 'auth/email-already-in-use') {
        friendlyMsg = 'This email address is already registered. Please sign in instead.';
      } else if (err.code === 'auth/wrong-password' || err.code === 'auth/invalid-credential') {
        friendlyMsg = 'Invalid email or password. Please check your credentials.';
      } else if (err.code === 'auth/user-not-found') {
        friendlyMsg = 'No account found with this email. Please sign up first.';
      } else if (err.code === 'auth/invalid-email') {
        friendlyMsg = 'Please enter a valid email address.';
      } else if (err.code === 'auth/weak-password') {
        friendlyMsg = 'Password is too weak. Please use at least 6 characters.';
      } else if (err.code === 'auth/too-many-requests') {
        friendlyMsg = 'Firebase rate limit reached due to multiple attempts. Please try again in a few minutes or click one of the 1-Tap Demo logins below.';
      }
      setErrorMsg(friendlyMsg);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSendOTP = (e: React.FormEvent) => {
    e.preventDefault();
    if (!phone || phone.length < 10) {
      setErrorMsg('Please enter a valid 10-digit mobile phone number');
      return;
    }
    setErrorMsg('');
    setOtpSent(true);
  };

  const handleVerifyOTP = async (e: React.FormEvent) => {
    e.preventDefault();
    if (otpCode !== '123456' && otpCode.length !== 6) {
      setErrorMsg('Invalid OTP code. Enter 123456 or any 6-digit code for verification.');
      return;
    }
    setIsSubmitting(true);
    try {
      // Simulate phone auth login / signup
      const phoneEmail = `${phone.replace(/\D/g, '')}@localconnect.in`;
      if (isSignUp) {
        await signupWithEmail(phoneEmail, 'PhoneAuth123!', name || 'Phone User', role, district, phone);
      } else {
        await demoLoginAs(role, phoneEmail);
      }
      setIsAuthModalOpen(false);
    } catch (err: any) {
      setErrorMsg(err.message || 'OTP Verification failed');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleGoogleLogin = async () => {
    try {
      await loginWithGoogle(role, district);
      setIsAuthModalOpen(false);
    } catch (err: any) {
      setErrorMsg(err.message || 'Google sign-in failed');
    }
  };

  const handleDemoLogin = async (demoRole: UserRole) => {
    setErrorMsg('');
    setIsSubmitting(true);
    try {
      await demoLoginAs(demoRole);
      setIsAuthModalOpen(false);
    } catch (err: any) {
      setErrorMsg(err.message || 'Demo login failed');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl shadow-2xl border border-slate-100 w-full max-w-md overflow-hidden relative animate-in fade-in zoom-in-95 duration-200 my-8">
        
        {/* Close Button */}
        <button
          onClick={() => setIsAuthModalOpen(false)}
          className="absolute top-4 right-4 p-2 text-slate-400 hover:text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-full transition"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Modal Header */}
        <div className="bg-gradient-to-br from-emerald-600 to-teal-800 text-white p-6">
          <div className="flex items-center gap-2 mb-2">
            <span className="bg-white/20 px-2 py-0.5 rounded-full text-[11px] font-bold tracking-wide uppercase">
              Local Connect
            </span>
          </div>
          <h2 className="text-xl font-bold tracking-tight">
            {isSignUp ? 'Create your Account' : 'Welcome Back'}
          </h2>
          <p className="text-xs text-emerald-100 mt-1">
            {isSignUp ? 'Join shop owners & customers in Koppal, Gangavathi, Hospet & Raichur' : 'Access live stock, reserve products, and manage orders'}
          </p>
        </div>

        <div className="p-6">
          
          {/* Account Role Selector */}
          <div className="mb-4">
            <label className="block text-xs font-bold text-slate-700 mb-1.5">Select Account Role</label>
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => setRole('customer')}
                className={`py-2 px-3 rounded-lg text-xs font-bold border flex flex-col items-center gap-1 transition ${
                  role === 'customer'
                    ? 'bg-emerald-50 border-emerald-600 text-emerald-800 ring-1 ring-emerald-600'
                    : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                }`}
              >
                <User className="w-4 h-4 text-emerald-600" />
                Customer
              </button>
              <button
                type="button"
                onClick={() => setRole('shop_owner')}
                className={`py-2 px-3 rounded-lg text-xs font-bold border flex flex-col items-center gap-1 transition ${
                  role === 'shop_owner'
                    ? 'bg-emerald-50 border-emerald-600 text-emerald-800 ring-1 ring-emerald-600'
                    : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                }`}
              >
                <Store className="w-4 h-4 text-emerald-600" />
                Shop Owner
              </button>
              <button
                type="button"
                onClick={() => setRole('admin')}
                className={`py-2 px-3 rounded-lg text-xs font-bold border flex flex-col items-center gap-1 transition ${
                  role === 'admin'
                    ? 'bg-emerald-50 border-emerald-600 text-emerald-800 ring-1 ring-emerald-600'
                    : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                }`}
              >
                <Shield className="w-4 h-4 text-emerald-600" />
                Admin
              </button>
            </div>
          </div>

          {/* Auth Method Toggle (Email vs Phone) */}
          <div className="flex border-b border-slate-200 mb-4">
            <button
              type="button"
              onClick={() => setAuthMode('email')}
              className={`flex-1 py-2 text-xs font-bold border-b-2 transition ${
                authMode === 'email'
                  ? 'border-emerald-600 text-emerald-700'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              Email & Password
            </button>
            <button
              type="button"
              onClick={() => setAuthMode('phone')}
              className={`flex-1 py-2 text-xs font-bold border-b-2 transition ${
                authMode === 'phone'
                  ? 'border-emerald-600 text-emerald-700'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              Phone OTP
            </button>
          </div>

          {errorMsg && (
            <div className="mb-4 p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-lg font-medium">
              {errorMsg}
            </div>
          )}

          {/* EMAIL & PASSWORD FORM */}
          {authMode === 'email' && (
            <form onSubmit={handleEmailSubmit} className="space-y-3">
              {isSignUp && (
                <>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Full Name</label>
                    <div className="relative">
                      <User className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        required
                        placeholder="e.g. Ramesh Patil"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        className="w-full pl-9 pr-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-hidden focus:border-emerald-500 font-medium text-slate-800"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Launch District</label>
                    <select
                      value={district}
                      onChange={(e) => setDistrict(e.target.value)}
                      className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-hidden focus:border-emerald-500 font-semibold text-slate-800"
                    >
                      <option value="Koppal">Koppal</option>
                      <option value="Gangavathi">Gangavathi</option>
                      <option value="Hospet">Hospet</option>
                      <option value="Raichur">Raichur</option>
                    </select>
                  </div>
                </>
              )}

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Email Address</label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    required
                    placeholder="name@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full pl-9 pr-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-hidden focus:border-emerald-500 font-medium text-slate-800"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Password</label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="password"
                    required
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full pl-9 pr-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-hidden focus:border-emerald-500 font-medium text-slate-800"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-lg transition shadow-md shadow-emerald-600/20 flex items-center justify-center gap-2 mt-2"
              >
                {isSubmitting ? 'Authenticating...' : isSignUp ? 'Create Account' : 'Sign In'}
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          )}

          {/* PHONE OTP FORM */}
          {authMode === 'phone' && (
            <div className="space-y-3">
              {!otpSent ? (
                <form onSubmit={handleSendOTP} className="space-y-3">
                  {isSignUp && (
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">Full Name</label>
                      <input
                        type="text"
                        placeholder="e.g. Anand Kumar"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg"
                      />
                    </div>
                  )}

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Mobile Phone Number</label>
                    <div className="flex items-center gap-2">
                      <span className="px-2.5 py-2 text-xs font-bold bg-slate-100 border border-slate-200 rounded-lg text-slate-700">
                        +91
                      </span>
                      <input
                        type="tel"
                        required
                        maxLength={10}
                        placeholder="9845012345"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        className="flex-1 px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg font-medium text-slate-800"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-lg transition shadow-md shadow-emerald-600/20"
                  >
                    Send OTP Verification Code
                  </button>
                </form>
              ) : (
                <form onSubmit={handleVerifyOTP} className="space-y-3">
                  <div className="p-3 bg-emerald-50 text-emerald-800 rounded-lg text-xs font-medium">
                    OTP sent to <span className="font-bold">+91 {phone}</span>. (Demo code: <span className="font-bold">123456</span>)
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">6-Digit OTP Code</label>
                    <input
                      type="text"
                      maxLength={6}
                      required
                      placeholder="123456"
                      value={otpCode}
                      onChange={(e) => setOtpCode(e.target.value)}
                      className="w-full text-center tracking-widest text-lg font-mono py-2 bg-slate-50 border border-slate-200 rounded-lg"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-lg transition shadow-md shadow-emerald-600/20"
                  >
                    {isSubmitting ? 'Verifying...' : 'Verify & Log In'}
                  </button>
                </form>
              )}
            </div>
          )}

          {/* Social & 1-Tap Sign-In */}
          <div className="mt-4 pt-4 border-t border-slate-200 space-y-2">
            <button
              onClick={handleTruecallerLogin}
              disabled={isTruecallerVerifying}
              className="w-full py-2 px-3 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-lg transition flex items-center justify-center gap-2 shadow-sm"
            >
              <Phone className="w-4 h-4" />
              {isTruecallerVerifying ? 'Verifying with Truecaller...' : '1-Tap Truecaller Login'}
            </button>

            <button
              onClick={handleGoogleLogin}
              className="w-full py-2 px-3 border border-slate-200 hover:bg-slate-50 text-slate-700 font-bold text-xs rounded-lg transition flex items-center justify-center gap-2"
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" />
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" />
              </svg>
              Continue with Google
            </button>
          </div>

          {/* Forgot Password / Toggle Login/Signup */}
          <div className="mt-4 text-center space-y-1">
            {!isSignUp && (
              <div>
                <button
                  onClick={() => setIsForgotPasswordView(!isForgotPasswordView)}
                  className="text-[11px] font-semibold text-slate-500 hover:text-slate-800 hover:underline"
                >
                  {isForgotPasswordView ? 'Back to Login' : 'Forgot Password?'}
                </button>
              </div>
            )}

            {isForgotPasswordView && (
              <form onSubmit={handleForgotPassword} className="mt-3 p-3 bg-slate-50 rounded-xl border border-slate-200 text-left space-y-2">
                <p className="text-xs font-bold text-slate-700">Reset Password</p>
                {resetSentMsg ? (
                  <p className="text-xs text-emerald-700 font-medium">{resetSentMsg}</p>
                ) : (
                  <>
                    <input
                      type="email"
                      required
                      placeholder="Enter registered email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full px-3 py-1.5 text-xs bg-white border border-slate-200 rounded-lg"
                    />
                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="w-full py-1.5 bg-slate-800 text-white text-xs font-bold rounded-lg hover:bg-slate-900 transition"
                    >
                      Send Password Reset Email
                    </button>
                  </>
                )}
              </form>
            )}

            <div>
              <button
                onClick={() => {
                  setIsSignUp(!isSignUp);
                  setIsForgotPasswordView(false);
                  setErrorMsg('');
                }}
                className="text-xs font-semibold text-emerald-700 hover:underline"
              >
                {isSignUp ? 'Already have an account? Sign In' : "Don't have an account? Sign Up"}
              </button>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};
