'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Lock,
  ArrowRight,
  AlertCircle,
  KeyRound,
  Mail,
  Eye,
  EyeOff,
  Sparkles,
  Shield,
} from 'lucide-react';
import { asset } from '@/lib/asset';
import {
  adminInquiryService,
  DEFAULT_ADMIN_EMAIL,
  DEFAULT_ADMIN_PASSWORD,
  DEFAULT_ADMIN_PIN,
} from '../services/AdminInquiryService';

export default function AdminAuthModal({ onAuthenticated }) {
  const [authMode, setAuthMode] = useState('password'); // 'password' | 'pin'
  const [email, setEmail] = useState('admin@brandbits.in');
  const [password, setPassword] = useState('');
  const [pin, setPin] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(true);
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');
    setIsSubmitting(true);

    setTimeout(() => {
      let success = false;
      if (authMode === 'password') {
        success = adminInquiryService.login({
          email: email.trim(),
          password: password.trim(),
          remember,
        });
      } else {
        success = adminInquiryService.login({
          pin: pin.trim(),
          remember,
        });
      }

      if (success) {
        onAuthenticated();
      } else {
        setError(
          authMode === 'password'
            ? 'Invalid email or password. Please check your details and try again.'
            : 'Invalid PIN. Please check and try again.'
        );
        setIsSubmitting(false);
      }
    }, 350);
  };

  const handleDemoLogin = () => {
    setIsSubmitting(true);
    setError('');
    setTimeout(() => {
      adminInquiryService.login({
        email: DEFAULT_ADMIN_EMAIL,
        password: DEFAULT_ADMIN_PASSWORD,
        remember: true,
      });
      onAuthenticated();
    }, 300);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-md overflow-y-auto no-scrollbar">
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
        className="w-full max-w-md bg-white border border-slate-200/90 rounded-3xl p-7 sm:p-9 shadow-[0_20px_50px_rgba(0,0,0,0.12)] relative overflow-hidden m-auto"
      >
        {/* Subtle decorative blue top border */}
        <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-blue-500 via-blue-600 to-indigo-600" />

        <div className="flex flex-col items-center text-center relative z-10">
          {/* Brandbits Logo */}
          <div className="mb-4 p-2.5 bg-slate-50 border border-slate-200/80 rounded-2xl shadow-xs">
            <img
              src={asset('/assets/theme/Brandbits_logo.png')}
              alt="BrandBits"
              className="h-9 w-auto object-contain mx-auto"
            />
          </div>

          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 border border-blue-200/80 text-blue-700 text-xs font-semibold mb-2.5">
            <Shield className="w-3.5 h-3.5 text-blue-600" />
            <span>Admin Login</span>
          </div>

          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Sign In to Admin
          </h2>
          <p className="text-sm text-slate-500 mt-1 max-w-xs leading-relaxed">
            Manage inquiries, portfolio, testimonials, and website settings.
          </p>
        </div>

        {/* Auth Mode Tabs (Password vs PIN) */}
        <div className="mt-6 p-1 bg-slate-100 rounded-2xl flex items-center gap-1 border border-slate-200/70">
          <button
            type="button"
            onClick={() => {
              setAuthMode('password');
              setError('');
            }}
            className={`flex-1 py-2.5 text-sm font-semibold rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
              authMode === 'password'
                ? 'bg-white text-slate-900 shadow-sm border border-slate-200/60 font-bold'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Lock className="w-4 h-4" />
            <span>Password</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setAuthMode('pin');
              setError('');
            }}
            className={`flex-1 py-2.5 text-sm font-semibold rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
              authMode === 'pin'
                ? 'bg-white text-slate-900 shadow-sm border border-slate-200/60 font-bold'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <KeyRound className="w-4 h-4" />
            <span>PIN Code</span>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          {authMode === 'password' ? (
            <>
              <div>
                <label className="block text-sm font-bold text-slate-800 mb-1.5">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      setError('');
                    }}
                    placeholder="admin@brandbits.in"
                    required
                    className="w-full bg-slate-50 focus:bg-white border border-slate-200 focus:border-blue-500 rounded-xl pl-10 pr-4 py-2.5 text-sm text-slate-900 placeholder-slate-400 font-medium outline-none"
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="block text-sm font-bold text-slate-800">
                    Password
                  </label>
                  <span className="text-xs text-slate-400">
                    Default: <span className="font-mono text-blue-700 font-bold">BrandBits@2026!</span>
                  </span>
                </div>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      setError('');
                    }}
                    placeholder="Enter password..."
                    required
                    className="w-full bg-slate-50 focus:bg-white border border-slate-200 focus:border-blue-500 rounded-xl pl-10 pr-10 py-2.5 text-sm text-slate-900 placeholder-slate-400 font-medium outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>
            </>
          ) : (
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-sm font-bold text-slate-800">
                  Login PIN
                </label>
                <span className="text-xs text-slate-400">
                  Default: <strong className="font-mono text-blue-700 font-bold">{DEFAULT_ADMIN_PIN}</strong>
                </span>
              </div>
              <div className="relative">
                <KeyRound className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={pin}
                  onChange={(e) => {
                    setPin(e.target.value);
                    setError('');
                  }}
                  placeholder="Enter 8-digit PIN..."
                  autoFocus
                  required
                  className="w-full bg-slate-50 focus:bg-white border border-slate-200 focus:border-blue-500 rounded-xl pl-10 pr-10 py-2.5 text-sm text-slate-900 placeholder-slate-400 font-medium outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>
          )}

          {/* Remember session checkbox */}
          <div className="flex items-center justify-between text-sm pt-1">
            <label className="flex items-center gap-2 text-slate-700 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={remember}
                onChange={(e) => setRemember(e.target.checked)}
                className="w-4 h-4 rounded text-blue-600 focus:ring-blue-500 border-slate-300"
              />
              <span>Keep me signed in</span>
            </label>
          </div>

          <AnimatePresence>
            {error && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="flex items-center gap-2 p-3 text-sm text-rose-700 bg-rose-50 border border-rose-200 rounded-xl"
              >
                <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
                <span>{error}</span>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Main Submit Button */}
          <button
            type="submit"
            disabled={isSubmitting || (authMode === 'password' ? !password : !pin)}
            className="w-full py-3 px-4 rounded-xl font-bold text-sm bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white shadow-md shadow-blue-600/20 transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
          >
            {isSubmitting ? (
              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
            ) : (
              <>
                <span>Sign In</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>

          {/* Quick Demo Login One-Click Button */}
          <button
            type="button"
            onClick={handleDemoLogin}
            disabled={isSubmitting}
            className="w-full py-2.5 px-3 rounded-xl text-sm font-semibold bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 transition-all flex items-center justify-center gap-2 cursor-pointer"
          >
            <Sparkles className="w-4 h-4 text-blue-600" />
            <span>One-Click Quick Login</span>
          </button>
        </form>

        {/* Footer & Back to Website */}
        <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
          <a
            href="/"
            className="hover:text-blue-700 font-semibold transition-colors inline-flex items-center gap-1"
          >
            &larr; Back to Website
          </a>
          <span className="text-slate-400 font-medium">BrandBits Admin</span>
        </div>
      </motion.div>
    </div>
  );
}
