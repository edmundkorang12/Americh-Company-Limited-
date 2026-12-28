import React, { useEffect, useRef, useState } from 'react';
import { Menu, X } from 'lucide-react';
import { Link, useRouter } from '../../lib/router.tsx';
import { buildGeneralWhatsappUrl, safeExternalHref } from '../../lib/format.ts';
import type { SiteSettings } from '../../types/index.ts';
import { AmerichLogo } from '../ui/AmerichLogo.tsx';

interface PublicLayoutProps {
  settings: SiteSettings;
  children: React.ReactNode;
}

const NAV_ITEMS = [
  { label: 'Home', to: '/' },
  { label: 'Properties', to: '/properties' },
  { label: 'Services', to: '/services' },
  { label: 'Investments', to: '/investments' },
  { label: 'About', to: '/about' },
];

export function PublicLayout({ settings, children }: PublicLayoutProps) {
  const { pathname, navigate } = useRouter();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const logoTapRef = useRef<{ count: number; lastAt: number }>({ count: 0, lastAt: 0 });

  const isHome = pathname === '/';
  const overlayHeader = isHome && !scrolled && !mobileMenuOpen;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 48);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === 'a') {
        e.preventDefault();
        navigate('/admin/login');
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [navigate]);

  const handleFooterLogoTap = () => {
    const now = Date.now();
    if (now - logoTapRef.current.lastAt > 800) {
      logoTapRef.current.count = 1;
    } else {
      logoTapRef.current.count += 1;
    }
    logoTapRef.current.lastAt = now;
    if (logoTapRef.current.count >= 3) {
      logoTapRef.current.count = 0;
      navigate('/admin/login');
    }
  };

  const isActive = (to: string) =>
    to === '/' ? pathname === '/' : pathname === to || pathname.startsWith(`${to}/`);

  const waHref = buildGeneralWhatsappUrl(settings.whatsappNumber);
  const fbHref = safeExternalHref(settings.facebookUrl);
  const igHref = safeExternalHref(settings.instagramUrl);
  const liHref = safeExternalHref(settings.linkedinUrl);

  return (
    <div className="min-h-screen w-full overflow-x-clip flex flex-col bg-white text-[#263746]">
      {/* Strict 3-Zone Top Bar Contract — overlays hero cleanly on Home */}
      <header
        className={`${
          isHome ? 'fixed top-0 left-0 right-0' : 'sticky top-0'
        } z-40 transition-colors duration-300 ${
          overlayHeader
            ? 'bg-gradient-to-b from-[#06111D]/80 via-[#06111D]/35 to-transparent border-b border-transparent'
            : 'bg-white/95 backdrop-blur border-b border-[#E2E7EC]'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-8 h-16 lg:h-[74px] flex items-center justify-between gap-3 sm:gap-8">
          <Link to="/" className="whitespace-nowrap shrink-0 focus:outline-none">
            <AmerichLogo tone={overlayHeader ? 'light' : 'dark'} />
          </Link>

          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-7 text-sm font-medium"
          >
            {NAV_ITEMS.map((item) => {
              const active = isActive(item.to);
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  className={`whitespace-nowrap shrink-0 py-1 border-b transition-colors duration-200 ${
                    overlayHeader
                      ? active
                        ? 'text-white border-[#C5A15A]'
                        : 'text-white/80 border-transparent hover:text-white hover:border-white/50'
                      : active
                      ? 'text-[#102B46] border-[#C5A15A]'
                      : 'text-[#5A6B7B] border-transparent hover:text-[#102B46] hover:border-[#102B46]/30'
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-3 shrink-0">
            <Link
              to="/contact"
              className={`hidden sm:inline-flex items-center justify-center px-5 py-2 text-sm font-medium rounded-[50px] transition-colors duration-200 whitespace-nowrap shrink-0 ${
                overlayHeader
                  ? 'bg-white text-[#0B1E32] hover:bg-[#C5A15A] hover:text-[#0B1E32]'
                  : 'text-white bg-[#102B46] hover:bg-[#193E63]'
              }`}
            >
              Contact Us
            </Link>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              className={`md:hidden inline-flex items-center justify-center w-11 h-11 rounded-md border transition-colors ${
                overlayHeader
                  ? 'text-white border-white/30 bg-[#0B1E32]/40'
                  : 'text-[#102B46] border-[#E2E7EC]'
              }`}
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileMenuOpen}
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <div className="md:hidden border-t border-[#E2E7EC] bg-white px-4 py-4 space-y-1 max-h-[calc(100dvh-4rem)] overflow-y-auto shadow-lg">
            {NAV_ITEMS.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                onClick={() => setMobileMenuOpen(false)}
                className={`block py-3 px-2 text-base font-medium border-b border-[#F4F6F8] ${
                  isActive(item.to) ? 'text-[#102B46]' : 'text-[#5A6B7B]'
                }`}
              >
                {item.label}
              </Link>
            ))}
            <Link
              to="/inspection"
              onClick={() => setMobileMenuOpen(false)}
              className="block py-3 px-2 text-base font-medium text-[#5A6B7B] border-b border-[#F4F6F8]"
            >
              Book Inspection
            </Link>
            <div className="pt-3">
              <Link
                to="/contact"
                onClick={() => setMobileMenuOpen(false)}
                className="block w-full text-center py-3 px-4 text-sm font-medium text-white bg-[#102B46] rounded-[50px]"
              >
                Contact Us
              </Link>
            </div>
          </div>
        )}
      </header>

      <main className="flex-1 min-w-0">{children}</main>

      {/* Editorial Footer */}
      <footer className="bg-[#0B1E32] text-white/85 border-t border-white/10">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 py-14 lg:py-16">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 lg:gap-12">
            <div className="space-y-4">
              <div onClick={handleFooterLogoTap} className="inline-block select-none">
                <AmerichLogo tone="light" />
              </div>
              <p className="text-sm text-white/70 leading-relaxed max-w-xs">
                Secure Property Investments. Premium Living. Professional Guidance.
              </p>
              <p className="text-xs text-white/55">
                Ghana · Residential, Commercial & Land Advisory
              </p>
            </div>

            <div>
              <h3 className="font-sans text-sm font-semibold text-white mb-4">Navigation</h3>
              <ul className="space-y-2.5 text-sm text-white/70">
                <li><Link to="/" className="hover:text-[#C5A15A] transition-colors">Home</Link></li>
                <li><Link to="/properties" className="hover:text-[#C5A15A] transition-colors">Properties</Link></li>
                <li><Link to="/services" className="hover:text-[#C5A15A] transition-colors">Services</Link></li>
                <li><Link to="/investments" className="hover:text-[#C5A15A] transition-colors">Investments</Link></li>
                <li><Link to="/about" className="hover:text-[#C5A15A] transition-colors">About Us</Link></li>
                <li><Link to="/inspection" className="hover:text-[#C5A15A] transition-colors">Book Inspection</Link></li>
              </ul>
            </div>

            <div>
              <h3 className="font-sans text-sm font-semibold text-white mb-4">Contact</h3>
              <ul className="space-y-2.5 text-sm text-white/70">
                <li>
                  <a
                    href={`tel:${settings.businessPhone.replace(/\s+/g, '')}`}
                    className="hover:text-[#C5A15A] transition-colors tabular-nums"
                  >
                    Phone: {settings.businessPhone}
                  </a>
                </li>
                <li>
                  <a
                    href={waHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-[#C5A15A] transition-colors tabular-nums"
                  >
                    WhatsApp: {settings.whatsappNumber}
                  </a>
                </li>
                {settings.businessEmail && (
                  <li>
                    <a
                      href={`mailto:${settings.businessEmail}`}
                      className="hover:text-[#C5A15A] transition-colors break-all"
                    >
                      {settings.businessEmail}
                    </a>
                  </li>
                )}
                {settings.officeAddress && (
                  <li className="text-white/65">{settings.officeAddress}</li>
                )}
                {settings.businessHours && (
                  <li className="text-white/55 text-xs pt-1">{settings.businessHours}</li>
                )}
              </ul>
              {(fbHref || igHref || liHref) && (
                <div className="flex items-center gap-4 pt-4 text-xs text-white/70">
                  {fbHref && (
                    <a href={fbHref} target="_blank" rel="noopener noreferrer" className="hover:text-[#C5A15A]">
                      Facebook
                    </a>
                  )}
                  {igHref && (
                    <a href={igHref} target="_blank" rel="noopener noreferrer" className="hover:text-[#C5A15A]">
                      Instagram
                    </a>
                  )}
                  {liHref && (
                    <a href={liHref} target="_blank" rel="noopener noreferrer" className="hover:text-[#C5A15A]">
                      LinkedIn
                    </a>
                  )}
                </div>
              )}
            </div>

            <div>
              <h3 className="font-sans text-sm font-semibold text-white mb-4">Company & Legal</h3>
              <ul className="space-y-2.5 text-sm text-white/70">
                <li><Link to="/contact" className="hover:text-[#C5A15A] transition-colors">Send an Inquiry</Link></li>
                <li><Link to="/privacy" className="hover:text-[#C5A15A] transition-colors">Privacy Policy</Link></li>
                <li><Link to="/terms" className="hover:text-[#C5A15A] transition-colors">Terms of Use</Link></li>
              </ul>
            </div>
          </div>

          <div className="mt-12 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-white/50">
            <p>© {new Date().getFullYear()} {settings.businessName}. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
