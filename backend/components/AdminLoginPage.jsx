'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Lock,
  ArrowRight,
  AlertCircle,
  Mail,
  Eye,
  EyeOff,
  ShieldCheck,
  KeyRound,
} from 'lucide-react';
import { asset } from '@/lib/asset';
import { adminInquiryService } from '../services/AdminInquiryService';

export default function AdminLoginPage({ onAuthenticated }) {
  const [email, setEmail] = useState('admin@brandbits.in');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(true);
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setIsSubmitting(true);

    try {
      const success = await adminInquiryService.login({
        email: email.trim(),
        password: password.trim(),
        remember,
      });

      if (success) {
        onAuthenticated();
      } else {
        setError('Invalid Admin ID or Password. Please check your credentials and try again.');
        setIsSubmitting(false);
      }
    } catch (err) {
      setError('An error occurred during authentication. Please try again.');
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen w-full relative overflow-x-hidden flex flex-col lg:flex-row font-sans selection:bg-blue-600 selection:text-white">
      {/* ===================================================================== */}
      {/* FULL-SCREEN VIDEO BACKGROUND (Higher Visibility, Natural & Vibrant)   */}
      {/* ===================================================================== */}
      <div className="fixed inset-0 w-full h-full overflow-hidden pointer-events-none z-0">
        <video
          autoPlay
          loop
          muted
          playsInline
          preload="auto"
          className="w-full h-full object-cover object-center"
        >
          <source src={asset('/assets/video/admin-bg.mp4')} type="video/mp4" />
        </video>

        {/* Softer, clearer cinematic tint so the video is clearly visible & vibrant */}
        <div className="absolute inset-0 bg-slate-950/20" />
        <div className="absolute inset-0 bg-gradient-to-r from-slate-950/70 via-slate-950/20 to-slate-950/40" />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/75 via-transparent to-slate-950/20" />
      </div>

      {/* ===================================================================== */}
      {/* LEFT PANEL: BRAND AUTHORITY & ARCHITECTURAL VISUAL (Clean PNG Logo)   */}
      {/* ===================================================================== */}
      <div className="relative z-10 flex-1 p-8 sm:p-12 lg:p-16 flex flex-col justify-between min-h-[500px] lg:min-h-screen">
        {/* Top: Clean PNG Logo (Direct PNG, No White Box) */}
        <div className="flex items-center">
          <img
            src={asset('/assets/theme/Brandbits_logo.png')}
            alt="BrandBits"
            className="h-12 sm:h-14 md:h-16 w-auto object-contain shrink-0 drop-shadow-md"
          />
        </div>

        {/* Center: Brand Statement & Capabilities */}
        <div className="my-10 lg:my-auto space-y-6 max-w-lg">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-500/20 border border-blue-400/30 text-blue-200 text-xs font-bold backdrop-blur-md shadow-sm">
            <ShieldCheck className="w-3.5 h-3.5 text-blue-400" />
            <span>BrandBits Enterprise Admin Console</span>
          </div>

          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-white tracking-tight leading-[1.15] drop-shadow-md">
            WE DESIGN.<br />
            WE BUILD.<br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-indigo-300 to-sky-300">
              WE DELIVER.
            </span>
          </h1>

          <p className="text-sm sm:text-base text-slate-200/90 leading-relaxed font-normal drop-shadow-sm">
            Centralized operations hub for exhibition stand fabrication, turnkey event environments, client briefs, and showcase portfolio management.
          </p>

          {/* Core Scale Metrics */}
          <div className="grid grid-cols-2 gap-3.5 pt-2">
            <div className="p-4 rounded-2xl bg-slate-900/60 backdrop-blur-md border border-white/15 shadow-xl">
              <span className="text-lg sm:text-xl font-black text-white block">15,000+ Sq. Ft.</span>
              <span className="text-xs text-slate-300 font-medium">In-House Production Facility</span>
            </div>
            <div className="p-4 rounded-2xl bg-slate-900/60 backdrop-blur-md border border-white/15 shadow-xl">
              <span className="text-lg sm:text-xl font-black text-white block">80+ Specialists</span>
              <span className="text-xs text-slate-300 font-medium">Fabrication &amp; On-Site Crew</span>
            </div>
          </div>
        </div>

        {/* Bottom: Clean Brand Footer */}
        <div className="pt-6 border-t border-white/15 flex items-center justify-between text-xs text-slate-300">
          <span>© {new Date().getFullYear()} BrandBits. All rights reserved.</span>
          <span className="text-[11px] font-mono text-slate-400">Enterprise Portal</span>
        </div>
      </div>

      {/* ===================================================================== */}
      {/* RIGHT PANEL: TRANSPARENT GLASSMORPHIC LOGIN FORM (Docked Right)       */}
      {/* ===================================================================== */}
      <div className="relative z-10 w-full lg:w-auto shrink-0 flex items-center justify-center lg:justify-end p-6 sm:p-10 lg:pr-14 xl:pr-20">
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="w-full max-w-md bg-slate-950/50 backdrop-blur-2xl rounded-3xl p-7 sm:p-10 shadow-[0_25px_60px_-15px_rgba(0,0,0,0.6)] border border-white/20 relative overflow-hidden"
        >
          {/* Subtle Top Accent Bar & Glow */}
          <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-blue-500 via-indigo-500 to-sky-400 rounded-t-3xl" />
          <div className="absolute -top-24 -right-24 w-48 h-48 bg-blue-500/20 rounded-full blur-3xl pointer-events-none" />

          {/* Form Header */}
          <div className="space-y-1.5 mb-6 relative z-10">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-blue-500/20 border border-blue-400/30 text-blue-300 text-xs font-bold mb-1 shadow-xs">
              <KeyRound className="w-3.5 h-3.5 text-blue-400" />
              <span>Restricted Access</span>
            </div>
            <h2 className="text-2xl font-extrabold text-white tracking-tight drop-shadow-sm">
              Sign In to Admin
            </h2>
            <p className="text-xs text-slate-300 leading-relaxed">
              Enter your master administrative credentials to access inquiries, categories, and site settings.
            </p>
          </div>

          {/* Error Message */}
          <AnimatePresence>
            {error && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="mb-4 p-3 rounded-2xl bg-rose-500/20 border border-rose-500/40 text-rose-200 text-xs font-semibold flex items-center gap-2 backdrop-blur-md"
              >
                <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
                <span>{error}</span>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Login Form */}
          <form onSubmit={handleSubmit} className="space-y-4 relative z-10">
            {/* ID / Email Input */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-200 mb-1.5">
                Admin ID / Email <span className="text-rose-400">*</span>
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                  <Mail className="w-4 h-4" />
                </div>
                <input
                  type="text"
                  required
                  placeholder="admin@brandbits.in"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-slate-900/60 border border-white/20 focus:bg-slate-900/85 focus:border-blue-400 focus:ring-4 focus:ring-blue-500/25 rounded-xl pl-10 pr-4 py-2.5 text-sm text-white placeholder-slate-400 outline-none transition-all font-medium backdrop-blur-md"
                />
              </div>
            </div>

            {/* Password Input */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-200 mb-1.5">
                Password <span className="text-rose-400">*</span>
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                  <Lock className="w-4 h-4" />
                </div>
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  placeholder="••••••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-slate-900/60 border border-white/20 focus:bg-slate-900/85 focus:border-blue-400 focus:ring-4 focus:ring-blue-500/25 rounded-xl pl-10 pr-11 py-2.5 text-sm text-white placeholder-slate-400 outline-none transition-all font-medium backdrop-blur-md"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-400 hover:text-white transition-colors cursor-pointer"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Remember Me */}
            <div className="flex items-center justify-between pt-1">
              <label className="flex items-center gap-2 cursor-pointer text-xs font-medium text-slate-300 select-none">
                <input
                  type="checkbox"
                  checked={remember}
                  onChange={(e) => setRemember(e.target.checked)}
                  className="w-4 h-4 rounded text-blue-600 focus:ring-blue-500 border-white/30 bg-white/10 cursor-pointer"
                />
                <span>Remember on this device</span>
              </label>

              <span className="text-[11px] text-slate-400">
                Encrypted Session
              </span>
            </div>

            {/* Sign In Button */}
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-3 px-5 rounded-2xl bg-gradient-to-r from-blue-600 via-blue-700 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold text-sm shadow-lg shadow-blue-500/30 hover:shadow-blue-500/45 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60 active:scale-[0.99] mt-2 border border-blue-400/30"
            >
              {isSubmitting ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  <span>Verifying Credentials...</span>
                </>
              ) : (
                <>
                  <span>Sign In to Dashboard</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          {/* Security & Disclaimer Footer */}
          <div className="mt-6 pt-5 border-t border-white/10 text-center relative z-10">
            <p className="text-[11px] text-slate-300/80 flex items-center justify-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
              <span>Protected by BrandBits Hacker Defense Matrix</span>
            </p>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
