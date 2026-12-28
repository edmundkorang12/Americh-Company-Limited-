/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Suspense, lazy, useCallback, useEffect, useState } from 'react';
import { MotionConfig } from 'framer-motion';
import { api } from './lib/api.ts';
import { RouterProvider, useRouter } from './lib/router.tsx';
import type { SiteSettings } from './types/index.ts';
import { PublicLayout } from './components/layout/PublicLayout.tsx';
import { ErrorBoundary } from './components/ui/ErrorBoundary.tsx';
import { HomePage } from './pages/HomePage.tsx';

// Lazy-load secondary public pages and the entire admin panel so visitors only
// download the code for the page they open.
const PropertiesPage = lazy(() =>
  import('./pages/PropertiesPage.tsx').then((m) => ({ default: m.PropertiesPage }))
);
const PropertyDetailPage = lazy(() =>
  import('./pages/PropertyDetailPage.tsx').then((m) => ({ default: m.PropertyDetailPage }))
);
const AboutPage = lazy(() =>
  import('./pages/AboutPage.tsx').then((m) => ({ default: m.AboutPage }))
);
const ServicesPage = lazy(() =>
  import('./pages/ServicesPage.tsx').then((m) => ({ default: m.ServicesPage }))
);
const InvestmentsPage = lazy(() =>
  import('./pages/InvestmentsPage.tsx').then((m) => ({ default: m.InvestmentsPage }))
);
const InspectionPage = lazy(() =>
  import('./pages/InspectionPage.tsx').then((m) => ({ default: m.InspectionPage }))
);
const ContactPage = lazy(() =>
  import('./pages/ContactPage.tsx').then((m) => ({ default: m.ContactPage }))
);
const NotFoundPage = lazy(() =>
  import('./pages/LegalPages.tsx').then((m) => ({ default: m.NotFoundPage }))
);
const PrivacyPage = lazy(() =>
  import('./pages/LegalPages.tsx').then((m) => ({ default: m.PrivacyPage }))
);
const TermsPage = lazy(() =>
  import('./pages/LegalPages.tsx').then((m) => ({ default: m.TermsPage }))
);
const AdminLoginPage = lazy(() =>
  import('./pages/admin/AdminLoginPage.tsx').then((m) => ({ default: m.AdminLoginPage }))
);
const AdminOverviewPage = lazy(() =>
  import('./pages/admin/AdminOverviewPage.tsx').then((m) => ({ default: m.AdminOverviewPage }))
);
const AdminPropertiesPage = lazy(() =>
  import('./pages/admin/AdminPropertiesPage.tsx').then((m) => ({ default: m.AdminPropertiesPage }))
);
const AdminPropertyFormPage = lazy(() =>
  import('./pages/admin/AdminPropertyFormPage.tsx').then((m) => ({
    default: m.AdminPropertyFormPage,
  }))
);
const AdminInquiriesPage = lazy(() =>
  import('./pages/admin/AdminInquiriesPage.tsx').then((m) => ({ default: m.AdminInquiriesPage }))
);
const AdminInspectionsPage = lazy(() =>
  import('./pages/admin/AdminInspectionsPage.tsx').then((m) => ({
    default: m.AdminInspectionsPage,
  }))
);
const AdminSettingsPage = lazy(() =>
  import('./pages/admin/AdminSettingsPage.tsx').then((m) => ({ default: m.AdminSettingsPage }))
);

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

    const adminFallback = (
      <div className="min-h-screen bg-[#091828] text-white/70 flex items-center justify-center text-sm">
        Loading admin panel...
      </div>
    );

    let adminView;
    if (pathname === '/admin/login') {
      if (authenticated) {
        return null;
      }
      adminView = (
        <AdminLoginPage
          setupRequired={setupRequired}
          envConfigured={envConfigured}
          onAuthenticated={() => {
            setAuthenticated(true);
            setSetupRequired(false);
          }}
        />
      );
    } else if (!authenticated) {
      adminView = (
        <AdminLoginPage
          setupRequired={setupRequired}
          envConfigured={envConfigured}
          onAuthenticated={() => {
            setAuthenticated(true);
            setSetupRequired(false);
          }}
        />
      );
    } else if (pathname === '/admin') {
      adminView = <AdminOverviewPage onLoggedOut={handleLoggedOut} />;
    } else if (pathname === '/admin/properties') {
      adminView = <AdminPropertiesPage onLoggedOut={handleLoggedOut} />;
    } else if (pathname === '/admin/properties/new') {
      adminView = <AdminPropertyFormPage onLoggedOut={handleLoggedOut} />;
    } else {
      const editMatch = pathname.match(/^\/admin\/properties\/([^/]+)\/edit$/);
      if (editMatch) {
        adminView = (
          <AdminPropertyFormPage
            propertyId={decodeURIComponent(editMatch[1])}
            onLoggedOut={handleLoggedOut}
          />
        );
      } else if (pathname === '/admin/inquiries') {
        adminView = <AdminInquiriesPage onLoggedOut={handleLoggedOut} />;
      } else if (pathname === '/admin/inspections') {
        adminView = <AdminInspectionsPage onLoggedOut={handleLoggedOut} />;
      } else if (pathname === '/admin/settings') {
        adminView = (
          <AdminSettingsPage
            settings={settings}
            onSettingsUpdated={(next) => setSettings(next)}
            onLoggedOut={handleLoggedOut}
          />
        );
      } else {
        adminView = <AdminOverviewPage onLoggedOut={handleLoggedOut} />;
      }
    }

    return <Suspense fallback={adminFallback}>{adminView}</Suspense>;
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

  return (
    <PublicLayout settings={settings}>
      <Suspense
        fallback={
          <div className="min-h-[50vh] flex items-center justify-center text-sm text-[#5A6B7B]">
            Loading page...
          </div>
        }
      >
        {content}
      </Suspense>
    </PublicLayout>
  );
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
