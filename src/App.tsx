/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useState } from 'react';
import { MotionConfig } from 'framer-motion';
import { api } from './lib/api.ts';
import { RouterProvider, useRouter } from './lib/router.tsx';
import type { SiteSettings } from './types/index.ts';
import { PublicLayout } from './components/layout/PublicLayout.tsx';
import { ErrorBoundary } from './components/ui/ErrorBoundary.tsx';
import { HomePage } from './pages/HomePage.tsx';
import { PropertiesPage } from './pages/PropertiesPage.tsx';
import { PropertyDetailPage } from './pages/PropertyDetailPage.tsx';
import { AboutPage } from './pages/AboutPage.tsx';
import { ServicesPage } from './pages/ServicesPage.tsx';
import { InvestmentsPage } from './pages/InvestmentsPage.tsx';
import { InspectionPage } from './pages/InspectionPage.tsx';
import { ContactPage } from './pages/ContactPage.tsx';
import { NotFoundPage, PrivacyPage, TermsPage } from './pages/LegalPages.tsx';
import { AdminLoginPage } from './pages/admin/AdminLoginPage.tsx';
import { AdminOverviewPage } from './pages/admin/AdminOverviewPage.tsx';
import { AdminPropertiesPage } from './pages/admin/AdminPropertiesPage.tsx';
import { AdminPropertyFormPage } from './pages/admin/AdminPropertyFormPage.tsx';
import { AdminInquiriesPage } from './pages/admin/AdminInquiriesPage.tsx';
import { AdminInspectionsPage } from './pages/admin/AdminInspectionsPage.tsx';
import { AdminSettingsPage } from './pages/admin/AdminSettingsPage.tsx';

const DEFAULT_SETTINGS: SiteSettings = {
  businessName: 'Americh Co. Ltd',
  businessPhone: '0537301072',
  whatsappNumber: '+233537301072',
  businessEmail: '',
  officeAddress: '',
  businessHours: '',
  heroHeading: 'Find Your Place. Secure Your Future.',
  heroDescription:
    'Americh Co. Ltd guides individuals, families, diaspora clients, and investors through residential and commercial real estate, leasing, land acquisition, and property management in Ghana.',
  facebookUrl: '',
  instagramUrl: '',
  linkedinUrl: '',
  updatedAt: '',
};

function AppShell() {
  const { pathname, navigate } = useRouter();
  const [settings, setSettings] = useState<SiteSettings>(DEFAULT_SETTINGS);
  const [authChecked, setAuthChecked] = useState(false);
  const [authenticated, setAuthenticated] = useState(false);
  const [setupRequired, setSetupRequired] = useState(false);
  const [envConfigured, setEnvConfigured] = useState(false);

  const isAdminRoute = pathname === '/admin' || pathname.startsWith('/admin/');

  useEffect(() => {
    api
      .getSettings()
      .then((res) => {
        if (res && typeof res === 'object' && 'businessName' in res && typeof res.businessName === 'string') {
          setSettings({ ...DEFAULT_SETTINGS, ...res });
        }
      })
      .catch(() => {});
  }, []);

  const refreshAuth = useCallback(async () => {
    try {
      const status = await api.adminAuthStatus();
      setAuthenticated(status.authenticated);
      setSetupRequired(status.setupRequired);
      setEnvConfigured(status.envConfigured);
    } catch {
      setAuthenticated(false);
    } finally {
      setAuthChecked(true);
    }
  }, []);

  useEffect(() => {
    if (isAdminRoute) {
      refreshAuth();
    }
  }, [isAdminRoute, refreshAuth]);

  useEffect(() => {
    if (authChecked && authenticated && pathname === '/admin/login') {
      navigate('/admin', { replace: true });
    }
  }, [authChecked, authenticated, pathname, navigate]);

  const handleLoggedOut = useCallback(() => {
    setAuthenticated(false);
    navigate('/admin/login', { replace: true });
  }, [navigate]);

  // Admin routes use a separate protected layout
  if (isAdminRoute) {
    if (!authChecked) {
      return (
        <div className="min-h-screen bg-[#091828] text-white/70 flex items-center justify-center text-sm">
          Checking session...
        </div>
      );
    }

    if (pathname === '/admin/login') {
      if (authenticated) {
        return null;
      }
      return (
        <AdminLoginPage
          setupRequired={setupRequired}
          envConfigured={envConfigured}
          onAuthenticated={() => {
            setAuthenticated(true);
            setSetupRequired(false);
          }}
        />
      );
    }

    if (!authenticated) {
      return (
        <AdminLoginPage
          setupRequired={setupRequired}
          envConfigured={envConfigured}
          onAuthenticated={() => {
            setAuthenticated(true);
            setSetupRequired(false);
          }}
        />
      );
    }

    if (pathname === '/admin') {
      return <AdminOverviewPage onLoggedOut={handleLoggedOut} />;
    }
    if (pathname === '/admin/properties') {
      return <AdminPropertiesPage onLoggedOut={handleLoggedOut} />;
    }
    if (pathname === '/admin/properties/new') {
      return <AdminPropertyFormPage onLoggedOut={handleLoggedOut} />;
    }
    const editMatch = pathname.match(/^\/admin\/properties\/([^/]+)\/edit$/);
    if (editMatch) {
      return (
        <AdminPropertyFormPage
          propertyId={decodeURIComponent(editMatch[1])}
          onLoggedOut={handleLoggedOut}
        />
      );
    }
    if (pathname === '/admin/inquiries') {
      return <AdminInquiriesPage onLoggedOut={handleLoggedOut} />;
    }
    if (pathname === '/admin/inspections') {
      return <AdminInspectionsPage onLoggedOut={handleLoggedOut} />;
    }
    if (pathname === '/admin/settings') {
      return (
        <AdminSettingsPage
          settings={settings}
          onSettingsUpdated={(next) => setSettings(next)}
          onLoggedOut={handleLoggedOut}
        />
      );
    }

    return <AdminOverviewPage onLoggedOut={handleLoggedOut} />;
  }

  // Public routes
  let content;
  const propDetailMatch = pathname.match(/^\/properties\/([^/]+)$/);

  if (pathname === '/') {
    content = <HomePage settings={settings} />;
  } else if (pathname === '/properties') {
    content = <PropertiesPage />;
  } else if (propDetailMatch) {
    content = (
      <PropertyDetailPage
        slug={decodeURIComponent(propDetailMatch[1])}
        settings={settings}
      />
    );
  } else if (pathname === '/about') {
    content = <AboutPage />;
  } else if (pathname === '/services') {
    content = <ServicesPage />;
  } else if (pathname === '/investments') {
    content = <InvestmentsPage settings={settings} />;
  } else if (pathname === '/inspection') {
    content = <InspectionPage settings={settings} />;
  } else if (pathname === '/contact') {
    content = <ContactPage settings={settings} />;
  } else if (pathname === '/privacy') {
    content = <PrivacyPage />;
  } else if (pathname === '/terms') {
    content = <TermsPage />;
  } else {
    content = <NotFoundPage />;
  }

  return <PublicLayout settings={settings}>{content}</PublicLayout>;
}

export default function App() {
  return (
    <ErrorBoundary>
      <MotionConfig reducedMotion="user">
        <RouterProvider>
          <AppShell />
        </RouterProvider>
      </MotionConfig>
    </ErrorBoundary>
  );
}
