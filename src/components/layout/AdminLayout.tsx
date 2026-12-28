import React, { useState } from 'react';
import {
  Building2,
  Calendar,
  ExternalLink,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquareText,
  Plus,
  Settings,
  X,
} from 'lucide-react';
import { api, setMemoryAdminToken } from '../../lib/api.ts';
import { Link, useRouter } from '../../lib/router.tsx';
import { AmerichLogo } from '../ui/AmerichLogo.tsx';

interface AdminLayoutProps {
  title: string;
  subtitle?: string;
  headerAction?: React.ReactNode;
  children: React.ReactNode;
  onLoggedOut: () => void;
}

const NAV_ITEMS = [
  { label: 'Overview', to: '/admin', icon: LayoutDashboard },
  { label: 'Properties', to: '/admin/properties', icon: Building2 },
  { label: 'Inquiries', to: '/admin/inquiries', icon: MessageSquareText },
  { label: 'Inspections', to: '/admin/inspections', icon: Calendar },
  { label: 'Settings', to: '/admin/settings', icon: Settings },
];

export function AdminLayout({
  title,
  subtitle,
  headerAction,
  children,
  onLoggedOut,
}: AdminLayoutProps) {
  const { pathname, navigate } = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const isActive = (to: string) =>
    to === '/admin' ? pathname === '/admin' : pathname === to || pathname.startsWith(`${to}/`);

  const handleLogout = async () => {
    try {
      await api.adminLogout();
    } catch {
      // Clear local state regardless
    }
    setMemoryAdminToken(null);
    onLoggedOut();
    navigate('/admin/login', { replace: true });
  };

  const SidebarContent = (
    <div className="flex flex-col h-full bg-[#091828] text-white border-r border-white/10 overflow-y-auto">
      <div className="h-16 px-5 flex items-center justify-between border-b border-white/10 shrink-0">
        <Link to="/admin" onClick={() => setSidebarOpen(false)}>
          <AmerichLogo tone="light" />
        </Link>
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          className="lg:hidden p-1.5 text-white/70 hover:text-white cursor-pointer"
          aria-label="Close menu"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <div className="px-4 py-5 flex-1 space-y-1">
        <p className="px-3 text-[11px] font-medium text-white/40 mb-2">Menu</p>
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = isActive(item.to);
          return (
            <Link
              key={item.to}
              to={item.to}
              onClick={() => setSidebarOpen(false)}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
                active
                  ? 'bg-[#C5A15A] text-[#091828]'
                  : 'text-white/75 hover:text-white hover:bg-white/5'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span>{item.label}</span>
            </Link>
          );
        })}

        <div className="pt-6 mt-6 border-t border-white/10 space-y-1">
          <Link
            to="/admin/properties/new"
            onClick={() => setSidebarOpen(false)}
            className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-[#C5A15A] hover:bg-white/5 transition-colors whitespace-nowrap"
          >
            <Plus className="w-4 h-4 shrink-0" />
            <span>Add Property</span>
          </Link>
          <Link
            to="/"
            onClick={() => setSidebarOpen(false)}
            className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-white/70 hover:text-white hover:bg-white/5 transition-colors whitespace-nowrap"
          >
            <ExternalLink className="w-4 h-4 shrink-0" />
            <span>View Public Site</span>
          </Link>
        </div>
      </div>

      <div className="p-4 border-t border-white/10 shrink-0">
        <button
          type="button"
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-white/75 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
        >
          <LogOut className="w-4 h-4 shrink-0" />
          <span>Sign Out</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen w-full overflow-x-clip bg-[#0D2136] text-white flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 sticky top-0 h-screen">
        {SidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="absolute inset-0 bg-black/60"
            onClick={() => setSidebarOpen(false)}
          />
          <div className="relative w-72 max-w-[85vw] h-full">{SidebarContent}</div>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 h-16 bg-[#0B1E32]/95 backdrop-blur border-b border-white/10 px-3 sm:px-6 lg:px-8 flex items-center justify-between gap-2 sm:gap-4">
          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 -ml-1 text-white/80 hover:text-white shrink-0 cursor-pointer"
              aria-label="Open navigation"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <h1 className="font-sans text-base sm:text-lg font-semibold text-white truncate">
                {title}
              </h1>
              {subtitle && (
                <p className="hidden sm:block text-xs text-white/55 truncate">{subtitle}</p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">{headerAction}</div>
        </header>

        <main className="flex-1 min-w-0 p-3.5 sm:p-6 lg:p-8 pb-24 lg:pb-8 max-w-[1440px] w-full mx-auto">
          {children}
        </main>

        {/* Mobile Bottom Tab Bar for effortless thumb navigation */}
        <nav
          aria-label="Admin mobile navigation"
          className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#091828]/98 backdrop-blur border-t border-white/10 grid grid-cols-5 px-1 pb-[env(safe-area-inset-bottom)]"
        >
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.to);
            return (
              <Link
                key={item.to}
                to={item.to}
                className={`flex flex-col items-center justify-center gap-1 py-2.5 px-1 text-[10px] font-medium transition-colors min-w-0 ${
                  active ? 'text-[#C5A15A]' : 'text-white/60 hover:text-white'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span className="truncate max-w-full">{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>
    </div>
  );
}
