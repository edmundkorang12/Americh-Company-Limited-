import { useEffect, useState } from 'react';
import { ArrowRight, Plus } from 'lucide-react';
import { api } from '../../lib/api.ts';
import { formatPrice, formatShortDate, setPageSeo } from '../../lib/format.ts';
import { Link } from '../../lib/router.tsx';
import type { AdminStats, InspectionRequest, Inquiry, Property } from '../../types/index.ts';
import { AdminLayout } from '../../components/layout/AdminLayout.tsx';
import { SmartImage } from '../../components/ui/SmartImage.tsx';

interface AdminOverviewPageProps {
  onLoggedOut: () => void;
}

export function AdminOverviewPage({ onLoggedOut }: AdminOverviewPageProps) {
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [recentProperties, setRecentProperties] = useState<Property[]>([]);
  const [recentInquiries, setRecentInquiries] = useState<Inquiry[]>([]);
  const [recentInspections, setRecentInspections] = useState<InspectionRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    setPageSeo('Dashboard Overview | Americh Admin', 'Property and inquiry overview.');
    api
      .adminOverview()
      .then((res) => {
        setStats(res.stats);
        setRecentProperties(res.recentProperties);
        setRecentInquiries(res.recentInquiries);
        setRecentInspections(res.recentInspections);
      })
      .catch((err: unknown) => {
        if ((err as { status?: number })?.status === 401) {
          onLoggedOut();
          return;
        }
        setError(err instanceof Error ? err.message : 'Unable to load dashboard.');
      })
      .finally(() => setLoading(false));
  }, [onLoggedOut]);

  return (
    <AdminLayout
      title="Overview"
      subtitle="Portfolio summary, inquiries, and inspection requests"
      onLoggedOut={onLoggedOut}
      headerAction={
        <Link
          to="/admin/properties/new"
          className="inline-flex items-center gap-1.5 px-2.5 sm:px-4 py-1.5 sm:py-2 bg-[#C5A15A] hover:bg-[#B08E48] text-[#091828] text-xs font-semibold rounded-lg transition-colors whitespace-nowrap"
        >
          <Plus className="w-4 h-4" />
          Add Property
        </Link>
      }
    >
      {error && (
        <div className="mb-6 p-4 rounded-lg bg-red-500/15 border border-red-400/40 text-red-200 text-sm">
          {error}
        </div>
      )}

      {/* 7 KPI Metrics */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-7 gap-2.5 sm:gap-3 mb-6 sm:mb-8">
        {[
          { label: 'Total Properties', value: stats?.totalProperties ?? '—' },
          { label: 'Available', value: stats?.availableProperties ?? '—' },
          { label: 'Sold', value: stats?.soldProperties ?? '—' },
          { label: 'Rented', value: stats?.rentedProperties ?? '—' },
          { label: 'Total Inquiries', value: stats?.totalInquiries ?? '—' },
          { label: 'New Inquiries', value: stats?.newInquiries ?? '—', accent: true },
          { label: 'Pending Inspections', value: stats?.pendingInspections ?? '—', accent: true },
        ].map((metric, idx) => (
          <div
            key={metric.label}
            className={`min-w-0 bg-[#0A1A2B] border border-white/10 rounded-xl p-3.5 sm:p-4 ${
              idx === 6 ? 'col-span-2 sm:col-span-1' : ''
            }`}
          >
            <p className="text-[11px] sm:text-xs text-white/55 truncate">{metric.label}</p>
            <p
              className={`mt-1.5 sm:mt-2 text-xl sm:text-2xl font-semibold tabular-nums ${
                metric.accent ? 'text-[#C5A15A]' : 'text-white'
              }`}
            >
              {loading ? '...' : metric.value}
            </p>
          </div>
        ))}
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 sm:gap-3 mb-6 sm:mb-8">
        <Link
          to="/admin/properties"
          className="bg-[#0A1A2B] hover:bg-[#102840] border border-white/10 rounded-xl p-3.5 sm:p-4 flex items-center justify-between gap-2 transition-colors min-w-0"
        >
          <div className="min-w-0">
            <p className="text-sm font-semibold text-white truncate">Manage Listings</p>
            <p className="text-xs text-white/55 mt-0.5 truncate">Edit prices, photos, and status</p>
          </div>
          <ArrowRight className="w-4 h-4 text-[#C5A15A] shrink-0" />
        </Link>
        <Link
          to="/admin/inquiries"
          className="bg-[#0A1A2B] hover:bg-[#102840] border border-white/10 rounded-xl p-3.5 sm:p-4 flex items-center justify-between gap-2 transition-colors min-w-0"
        >
          <div className="min-w-0">
            <p className="text-sm font-semibold text-white truncate">Inquiries</p>
            <p className="text-xs text-white/55 mt-0.5 truncate">Follow up and update pipeline status</p>
          </div>
          <ArrowRight className="w-4 h-4 text-[#C5A15A] shrink-0" />
        </Link>
        <Link
          to="/admin/settings"
          className="bg-[#0A1A2B] hover:bg-[#102840] border border-white/10 rounded-xl p-3.5 sm:p-4 flex items-center justify-between gap-2 transition-colors min-w-0"
        >
          <div className="min-w-0">
            <p className="text-sm font-semibold text-white truncate">Site Settings</p>
            <p className="text-xs text-white/55 mt-0.5 truncate">Update phone, email, address & hero copy</p>
          </div>
          <ArrowRight className="w-4 h-4 text-[#C5A15A] shrink-0" />
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Recent Properties */}
        <section className="lg:col-span-7 bg-[#0A1A2B] border border-white/10 rounded-xl overflow-hidden">
          <div className="px-5 py-4 border-b border-white/10 flex items-center justify-between">
            <h2 className="font-sans text-sm font-semibold text-white">Recent Properties</h2>
            <Link to="/admin/properties" className="text-xs text-[#C5A15A] hover:underline">
              View all
            </Link>
          </div>
          <div className="divide-y divide-white/10">
            {recentProperties.length === 0 ? (
              <p className="p-6 text-sm text-white/55">No properties added yet.</p>
            ) : (
              recentProperties.map((prop) => {
                const img = prop.images.find((i) => i.isPrimary) || prop.images[0];
                return (
                  <Link
                    key={prop.id}
                    to={`/admin/properties/${prop.id}/edit`}
                    className="flex items-center gap-3 sm:gap-4 p-3.5 sm:p-4 hover:bg-white/[0.03] transition-colors min-w-0"
                  >
                    <div className="w-14 h-11 sm:w-16 sm:h-12 rounded-md overflow-hidden bg-[#102B46] shrink-0">
                      <SmartImage src={img?.path} alt={prop.title} className="w-full h-full object-cover" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium text-white truncate">{prop.title}</p>
                      <p className="text-xs text-white/55 truncate">
                        {prop.location} · {prop.status} · {prop.published ? 'Published' : 'Draft'}
                      </p>
                      <p className="sm:hidden text-xs font-semibold text-[#C5A15A] tabular-nums mt-0.5">
                        {formatPrice(prop.price, prop.currency)}
                      </p>
                    </div>
                    <span className="hidden sm:inline text-sm font-semibold text-[#C5A15A] tabular-nums whitespace-nowrap shrink-0">
                      {formatPrice(prop.price, prop.currency)}
                    </span>
                  </Link>
                );
              })
            )}
          </div>
        </section>

        {/* Recent Inquiries & Inspections */}
        <div className="lg:col-span-5 space-y-6">
          <section className="bg-[#0A1A2B] border border-white/10 rounded-xl overflow-hidden">
            <div className="px-5 py-4 border-b border-white/10 flex items-center justify-between">
              <h2 className="font-sans text-sm font-semibold text-white">Recent Inquiries</h2>
              <Link to="/admin/inquiries" className="text-xs text-[#C5A15A] hover:underline">
                View all
              </Link>
            </div>
            <div className="divide-y divide-white/10">
              {recentInquiries.length === 0 ? (
                <p className="p-6 text-sm text-white/55">No inquiries received yet.</p>
              ) : (
                recentInquiries.map((inq) => (
                  <div key={inq.id} className="p-4">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-sm font-medium text-white truncate">{inq.name}</p>
                      <span className="text-[11px] text-[#C5A15A] shrink-0">{inq.status}</span>
                    </div>
                    <p className="text-xs text-white/55 mt-0.5 truncate">
                      {inq.category} · {inq.phone} · {formatShortDate(inq.createdAt)}
                    </p>
                  </div>
                ))
              )}
            </div>
          </section>

          <section className="bg-[#0A1A2B] border border-white/10 rounded-xl overflow-hidden">
            <div className="px-5 py-4 border-b border-white/10 flex items-center justify-between">
              <h2 className="font-sans text-sm font-semibold text-white">Recent Inspections</h2>
              <Link to="/admin/inspections" className="text-xs text-[#C5A15A] hover:underline">
                View all
              </Link>
            </div>
            <div className="divide-y divide-white/10">
              {recentInspections.length === 0 ? (
                <p className="p-6 text-sm text-white/55">No inspection requests yet.</p>
              ) : (
                recentInspections.map((insp) => (
                  <div key={insp.id} className="p-4">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-sm font-medium text-white truncate">{insp.name}</p>
                      <span className="text-[11px] text-[#C5A15A] shrink-0">{insp.status}</span>
                    </div>
                    <p className="text-xs text-white/55 mt-0.5 truncate tabular-nums">
                      {insp.preferredDate} · {insp.preferredTime}
                    </p>
                  </div>
                ))
              )}
            </div>
          </section>
        </div>
      </div>
    </AdminLayout>
  );
}
