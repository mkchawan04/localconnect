import React, { useState } from 'react';
import { ArrowRight, Eye, EyeOff, LockKeyhole, Mail, MapPin, ShieldCheck, Store, UserRound, X } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useAppStore } from '../../store/useAppStore';

export const AuthModal: React.FC = () => {
  const { isAuthModalOpen, setIsAuthModalOpen, authModalDefaultTab } = useAppStore();
  const { loginWithEmail, signupWithEmail, loginWithGoogle, resetPassword } = useAuth();
  const [isSignUp, setIsSignUp] = useState(authModalDefaultTab === 'signup');
  const [isForgotPassword, setIsForgotPassword] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [district, setDistrict] = useState('Koppal');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [busy, setBusy] = useState(false);

  if (!isAuthModalOpen) return null;

  const close = () => {
    setIsAuthModalOpen(false);
    setError('');
    setSuccess('');
  };

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError('');
    setSuccess('');
    setBusy(true);
    try {
      if (isForgotPassword) {
        await resetPassword(email);
        setSuccess('If an account exists for this email, a password reset link has been sent.');
      } else if (isSignUp) {
        if (password.length < 8) throw new Error('Use a password with at least 8 characters.');
        await signupWithEmail(email, password, name, 'customer', district, phone);
        setSuccess('Account created. Check your inbox to verify your email.');
      } else {
        await loginWithEmail(email, password);
        close();
      }
    } catch (cause: unknown) {
      const authError = cause as { code?: string; message?: string };
      const messages: Record<string, string> = {
        'auth/invalid-credential': 'Email or password is incorrect.',
        'auth/user-not-found': 'No account was found. Create an account to continue.',
        'auth/email-already-in-use': 'This email is already registered. Sign in instead.',
        'auth/invalid-email': 'Enter a valid email address.',
        'auth/weak-password': 'Choose a stronger password with at least 8 characters.',
        'auth/too-many-requests': 'Too many attempts. Please wait and try again.'
      };
      setError(messages[authError.code || ''] || authError.message || 'We could not complete that request. Please try again.');
    } finally {
      setBusy(false);
    }
  };

  const googleSignIn = async () => {
    setError('');
    setBusy(true);
    try {
      await loginWithGoogle('customer', district);
      close();
    } catch (cause: unknown) {
      const authError = cause as { message?: string };
      setError(authError.message || 'Google sign-in could not be completed.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/60 p-4 backdrop-blur-sm" onMouseDown={event => {
      if (event.target === event.currentTarget) close();
    }}>
      <section role="dialog" aria-modal="true" aria-labelledby="auth-title" className="relative my-auto w-full max-w-md overflow-hidden rounded-3xl border border-white/70 bg-white shadow-2xl">
        <button type="button" onClick={close} aria-label="Close sign in" className="absolute right-4 top-4 z-10 rounded-full bg-white/15 p-2 text-white transition hover:bg-white/25 focus:outline-none focus:ring-2 focus:ring-white">
          <X className="h-5 w-5" />
        </button>

        <header className="bg-gradient-to-br from-emerald-700 via-emerald-600 to-teal-700 px-7 pb-7 pt-8 text-white">
          <div className="mb-5 flex h-11 w-11 items-center justify-center rounded-2xl bg-white/15 ring-1 ring-white/20">
            <Store className="h-6 w-6" />
          </div>
          <p className="mb-2 text-xs font-bold uppercase tracking-[0.18em] text-emerald-100">LocalConnect Marketplace</p>
          <h2 id="auth-title" className="text-2xl font-extrabold tracking-tight">
            {isForgotPassword ? 'Reset your password' : isSignUp ? 'Create your account' : 'Welcome back'}
          </h2>
          <p className="mt-2 max-w-xs text-sm leading-6 text-emerald-50">
            {isForgotPassword ? 'We’ll email you a secure link to choose a new password.' : isSignUp ? 'Discover trusted local shops and products around your district.' : 'Sign in to explore local shops and manage your reservations.'}
          </p>
        </header>

        <div className="p-6 sm:p-7">
          {!isForgotPassword && (
            <div className="mb-6 grid grid-cols-2 rounded-xl bg-slate-100 p-1" role="tablist" aria-label="Account access">
              <button type="button" role="tab" aria-selected={!isSignUp} onClick={() => { setIsSignUp(false); setError(''); setSuccess(''); }} className={`rounded-lg px-3 py-2.5 text-sm font-bold transition ${!isSignUp ? 'bg-white text-emerald-800 shadow-sm' : 'text-slate-500 hover:text-slate-800'}`}>Sign in</button>
              <button type="button" role="tab" aria-selected={isSignUp} onClick={() => { setIsSignUp(true); setError(''); setSuccess(''); }} className={`rounded-lg px-3 py-2.5 text-sm font-bold transition ${isSignUp ? 'bg-white text-emerald-800 shadow-sm' : 'text-slate-500 hover:text-slate-800'}`}>Create account</button>
            </div>
          )}

          {error && <div role="alert" className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-800">{error}</div>}
          {success && <div role="status" className="mb-4 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800">{success}</div>}

          <form onSubmit={submit} className="space-y-4">
            {isSignUp && !isForgotPassword && (
              <>
                <label className="block">
                  <span className="mb-1.5 block text-sm font-semibold text-slate-700">Full name</span>
                  <span className="relative block">
                    <UserRound className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input required autoComplete="name" value={name} onChange={event => setName(event.target.value)} placeholder="Your full name" className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-10 pr-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-emerald-500 focus:bg-white focus:ring-4 focus:ring-emerald-500/10" />
                  </span>
                </label>
                <label className="block">
                  <span className="mb-1.5 block text-sm font-semibold text-slate-700">District</span>
                  <span className="relative block">
                    <MapPin className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <select value={district} onChange={event => setDistrict(event.target.value)} className="w-full appearance-none rounded-xl border border-slate-200 bg-slate-50 py-3 pl-10 pr-3 text-sm text-slate-900 outline-none transition focus:border-emerald-500 focus:bg-white focus:ring-4 focus:ring-emerald-500/10">
                      <option>Koppal</option><option>Gangavathi</option><option>Hospet</option><option>Raichur</option>
                    </select>
                  </span>
                </label>
                <label className="block">
                  <span className="mb-1.5 block text-sm font-semibold text-slate-700">Phone number <span className="font-normal text-slate-400">(optional)</span></span>
                  <input type="tel" autoComplete="tel" value={phone} onChange={event => setPhone(event.target.value)} placeholder="+91 98XXXXXXXX" className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-emerald-500 focus:bg-white focus:ring-4 focus:ring-emerald-500/10" />
                </label>
              </>
            )}

            <label className="block">
              <span className="mb-1.5 block text-sm font-semibold text-slate-700">Email address</span>
              <span className="relative block">
                <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input required type="email" autoComplete="email" value={email} onChange={event => setEmail(event.target.value)} placeholder="you@example.com" className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-10 pr-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-emerald-500 focus:bg-white focus:ring-4 focus:ring-emerald-500/10" />
              </span>
            </label>

            {!isForgotPassword && (
              <label className="block">
                <span className="mb-1.5 block text-sm font-semibold text-slate-700">Password</span>
                <span className="relative block">
                  <LockKeyhole className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input required minLength={isSignUp ? 8 : 1} type={showPassword ? 'text' : 'password'} autoComplete={isSignUp ? 'new-password' : 'current-password'} value={password} onChange={event => setPassword(event.target.value)} placeholder={isSignUp ? 'At least 8 characters' : 'Enter your password'} className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-10 pr-12 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-emerald-500 focus:bg-white focus:ring-4 focus:ring-emerald-500/10" />
                  <button type="button" onClick={() => setShowPassword(value => !value)} aria-label={showPassword ? 'Hide password' : 'Show password'} className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-1 text-slate-400 hover:text-slate-700">
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </span>
              </label>
            )}

            <button type="submit" disabled={busy} className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-3.5 text-sm font-bold text-white shadow-lg shadow-emerald-600/20 transition hover:bg-emerald-700 focus:outline-none focus:ring-4 focus:ring-emerald-500/25 disabled:cursor-not-allowed disabled:opacity-60">
              {busy ? 'Please wait…' : isForgotPassword ? 'Send reset link' : isSignUp ? 'Create account' : 'Sign in'}
              {!busy && <ArrowRight className="h-4 w-4" />}
            </button>
          </form>

          {!isSignUp && !isForgotPassword && (
            <button type="button" onClick={() => { setIsForgotPassword(true); setError(''); setSuccess(''); }} className="mt-4 w-full text-center text-sm font-semibold text-emerald-700 hover:text-emerald-900">Forgot password?</button>
          )}

          {!isForgotPassword && (
            <>
              <div className="my-5 flex items-center gap-3"><span className="h-px flex-1 bg-slate-200" /><span className="text-xs font-medium uppercase tracking-wider text-slate-400">or continue with</span><span className="h-px flex-1 bg-slate-200" /></div>
              <button type="button" disabled={busy} onClick={googleSignIn} className="flex w-full items-center justify-center gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-bold text-slate-700 transition hover:border-slate-300 hover:bg-slate-50 disabled:opacity-60">
                <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5"><path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.04 5.04 0 0 1-2.2 3.31v2.77h3.57c2.08-1.92 3.27-4.74 3.27-8.09Z"/><path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23Z"/><path fill="#FBBC05" d="M5.84 14.09a6.98 6.98 0 0 1 0-4.18V7.06H2.18a11 11 0 0 0 0 9.88l3.66-2.85Z"/><path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84C6.71 7.3 9.14 5.38 12 5.38Z"/></svg>
                Continue with Google
              </button>
            </>
          )}

          <div className="mt-6 flex items-center justify-center gap-2 text-xs text-slate-400">
            <ShieldCheck className="h-4 w-4 text-emerald-600" />
            <span>Protected by Firebase Authentication</span>
          </div>
          {isForgotPassword && <button type="button" onClick={() => { setIsForgotPassword(false); setSuccess(''); setError(''); }} className="mt-4 w-full text-sm font-semibold text-slate-500 hover:text-slate-800">Back to sign in</button>}
          {isSignUp && !isForgotPassword && <p className="mt-4 text-center text-xs leading-5 text-slate-500">New accounts start with customer access. Shop-owner access is granted after administrator verification.</p>}
        </div>
      </section>
    </div>
  );
};
