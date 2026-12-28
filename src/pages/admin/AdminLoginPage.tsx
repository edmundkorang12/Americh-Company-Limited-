import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, Eye, EyeOff, ShieldCheck } from 'lucide-react';
import { api, setMemoryAdminToken } from '../../lib/api.ts';
import { setPageSeo } from '../../lib/format.ts';
import { Link, useRouter } from '../../lib/router.tsx';
import { AmerichLogo } from '../../components/ui/AmerichLogo.tsx';

interface AdminLoginPageProps {
  setupRequired: boolean;
  envConfigured: boolean;
  onAuthenticated: () => void;
}

const LOGIN_SLIDES = [
  {
    id: 'osu-commercial',
    image: '/src/assets/images/prop_osu_commercial_1798306519818.jpg',
    headline: 'Manage Smarter. List Faster. Grow Anywhere.',
    description:
      'Oversee Americh Estates listings, property photography, inquiries, and inspections from one secure workspace.',
  },
  {
    id: 'modern-estate',
    image: '/src/assets/images/hero_americh_estate_v2_1798307695160.jpg',
    headline: 'Secure Property Control. Seamless Updates.',
    description:
      'Publish verified residences, review inspection bookings, and keep client communication organized across Ghana.',
  },
  {
    id: 'twilight-residence',
    image: '/src/assets/images/hero_accra_residence_1798306519220.jpg',
    headline: 'Trusted Real Estate Operations.',
    description:
      'Built for speed, clarity, and private server-side protection so every listing stays accurate and up to date.',
  },
];

export function AdminLoginPage({
  setupRequired,
  envConfigured,
  onAuthenticated,
}: AdminLoginPageProps) {
  const { navigate } = useRouter();
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [slideIdx, setSlideIdx] = useState(0);

  useEffect(() => {
    setPageSeo(
      setupRequired
        ? 'Set Up Admin Password | Americh Estates'
        : 'Administrator Login | Americh Estates',
      'Secure administrator sign-in for Americh Co. Ltd property management dashboard.'
    );
  }, [setupRequired]);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setSlideIdx((prev) => (prev + 1) % LOGIN_SLIDES.length);
    }, 6000);
    return () => window.clearInterval(timer);
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (setupRequired) {
      if (password.length < 8) {
        setError('Please choose a password with at least 8 characters.');
        return;
      }
      if (password !== confirmPassword) {
        setError('Passwords do not match.');
        return;
      }
    }
    setSubmitting(true);
    try {
      const res = setupRequired
        ? await api.adminSetup(password)
        : await api.adminLogin(password);
      if (res.token) {
        setMemoryAdminToken(res.token);
      }
      onAuthenticated();
      navigate('/admin', { replace: true });
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Authentication failed.');
    } finally {
      setSubmitting(false);
    }
  };

  const activeSlide = LOGIN_SLIDES[slideIdx];

  return (
    <div className="min-h-screen w-full relative overflow-x-hidden overflow-y-auto bg-[#091828] flex items-stretch">
      {/* Full-bleed architectural background */}
      <div className="absolute inset-0 z-0">
        <AnimatePresence mode="wait">
          <motion.img
            key={activeSlide.id}
            src={activeSlide.image}
            alt="Americh Estates luxury architecture"
            initial={{ opacity: 0.4, scale: 1.04 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0.25 }}
            transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover object-center"
          />
        </AnimatePresence>
        {/* Warm twilight-to-navy scrim preserving golden architectural warmth */}
        <div
          className="absolute inset-0 bg-gradient-to-br from-[#091828]/78 via-[#0B1E32]/52 to-[#091828]/80"
          aria-hidden="true"
        />
        <div
          className="absolute inset-0 bg-gradient-to-t from-[#06111D]/90 via-transparent to-[#06111D]/45"
          aria-hidden="true"
        />
      </div>

      {/* Main Split-Screen Layout */}
      <div className="relative z-10 w-full min-h-screen grid grid-cols-1 lg:grid-cols-12 items-stretch">
        {/* Left Editorial Showcase Panel */}
        <div className="hidden lg:flex lg:col-span-6 xl:col-span-6 flex-col justify-between p-10 xl:p-14 text-white">
          <div className="flex items-center justify-between gap-6">
            <Link to="/" className="shrink-0 focus:outline-none">
              <AmerichLogo tone="light" />
            </Link>
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-[#C5A15A] hover:text-white transition-colors whitespace-nowrap"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to Website
            </Link>
          </div>

          <div className="max-w-lg pb-4">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeSlide.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
              >
                <h2 className="font-serif text-4xl xl:text-[2.8rem] font-medium leading-[1.12] tracking-tight text-white [text-wrap:balance]">
                  {activeSlide.headline}
                </h2>
                <p className="mt-4 text-sm xl:text-[15px] text-white/80 leading-relaxed max-w-md">
                  {activeSlide.description}
                </p>
              </motion.div>
            </AnimatePresence>

            {/* 3-segment carousel indicator matching reference */}
            <div className="mt-8 flex items-center gap-2" role="tablist" aria-label="Showcase slides">
              {LOGIN_SLIDES.map((s, idx) => (
                <button
                  key={s.id}
                  type="button"
                  role="tab"
                  aria-selected={idx === slideIdx}
                  aria-label={`View slide ${idx + 1}`}
                  onClick={() => setSlideIdx(idx)}
                  className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                    idx === slideIdx
                      ? 'w-8 bg-[#C5A15A]'
                      : 'w-2 bg-white/55 hover:bg-white/85'
                  }`}
                />
              ))}
            </div>
          </div>
        </div>

        {/* Right Floating White Card Panel */}
        <div className="lg:col-span-6 xl:col-span-6 flex flex-col justify-center p-4 sm:p-6 lg:p-8 xl:p-10">
          {/* Mobile top bar */}
          <div className="flex lg:hidden items-center justify-between gap-4 mb-5 px-1">
            <Link to="/" className="shrink-0">
              <AmerichLogo tone="light" />
            </Link>
            <Link
              to="/"
              className="inline-flex items-center gap-1 text-xs font-medium text-[#C5A15A] hover:text-white whitespace-nowrap"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Back to Website
            </Link>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
            className="w-full h-full max-w-xl mx-auto lg:max-w-none bg-white text-[#102B46] rounded-2xl sm:rounded-[28px] shadow-[0_24px_70px_rgba(6,17,29,0.45)] px-5 py-7 sm:px-11 sm:py-12 xl:px-14 flex flex-col justify-center"
          >
            <div className="w-full max-w-md mx-auto">
              <h1 className="font-serif text-3xl sm:text-[2.2rem] font-semibold text-[#0B1E32] tracking-tight">
                {setupRequired ? 'Create Admin Password' : 'Welcome Back!'}
              </h1>
              <p className="mt-2 text-sm text-[#5A6B7B] leading-relaxed">
                {setupRequired
                  ? 'First-run setup: choose a strong password to claim the Americh Estates admin dashboard.'
                  : 'Log in to manage your property listings, images, inquiries, and inspections.'}
              </p>

              <form onSubmit={handleSubmit} className="mt-8 space-y-5">
                {error && (
                  <div
                    role="alert"
                    className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm"
                  >
                    {error}
                  </div>
                )}

                <div>
                  <label
                    htmlFor="admin-pass"
                    className="block text-sm font-medium text-[#0B1E32] mb-2"
                  >
                    {setupRequired ? 'New Administrator Password' : 'Password'}
                  </label>
                  <div className="relative">
                    <input
                      id="admin-pass"
                      type={showPassword ? 'text' : 'password'}
                      required
                      autoComplete={setupRequired ? 'new-password' : 'current-password'}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Input your password"
                      className="w-full h-12 pl-4 pr-12 rounded-xl bg-white border border-[#D8DFE6] text-[#0B1E32] placeholder-[#8A99A8] text-sm focus:border-[#102B46] focus:ring-2 focus:ring-[#102B46]/10 outline-none transition-all"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((v) => !v)}
                      className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#6B7B8B] hover:text-[#0B1E32] transition-colors cursor-pointer"
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                    >
                      {showPassword ? (
                        <EyeOff className="w-[18px] h-[18px]" />
                      ) : (
                        <Eye className="w-[18px] h-[18px]" />
                      )}
                    </button>
                  </div>
                </div>

                {setupRequired && (
                  <div>
                    <label
                      htmlFor="admin-confirm"
                      className="block text-sm font-medium text-[#0B1E32] mb-2"
                    >
                      Confirm Password
                    </label>
                    <input
                      id="admin-confirm"
                      type={showPassword ? 'text' : 'password'}
                      required
                      autoComplete="new-password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Re-enter your password"
                      className="w-full h-12 px-4 rounded-xl bg-white border border-[#D8DFE6] text-[#0B1E32] placeholder-[#8A99A8] text-sm focus:border-[#102B46] focus:ring-2 focus:ring-[#102B46]/10 outline-none transition-all"
                    />
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#5A6B7B]">
                  <span className="inline-flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4 text-[#C5A15A] shrink-0" />
                    Password-only admin access
                  </span>
                  <span className="text-[#8A99A8]">HTTP-only session</span>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full h-12 bg-[#0B1E32] hover:bg-[#102B46] text-[#C5A15A] font-semibold text-sm rounded-[50px] transition-colors disabled:opacity-60 cursor-pointer shadow-sm"
                >
                  {submitting
                    ? 'Verifying...'
                    : setupRequired
                    ? 'Save Password & Enter Dashboard'
                    : 'Login'}
                </button>
              </form>

              <div className="mt-7 pt-6 border-t border-[#E6ECF2] text-center space-y-2">
                {!envConfigured && setupRequired ? (
                  <p className="text-xs text-[#6B7B8B] leading-relaxed">
                    For production deployments, you can set{' '}
                    <code className="px-1.5 py-0.5 rounded bg-[#F4F6F8] text-[#102B46]">
                      ADMIN_PASSWORD_HASH
                    </code>{' '}
                    in your server environment variables.
                  </p>
                ) : (
                  <p className="text-xs text-[#6B7B8B]">
                    Authorized Americh Estates personnel only.
                  </p>
                )}
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
