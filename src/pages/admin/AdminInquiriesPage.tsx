import { useEffect, useState } from 'react';
import { Search, Trash2 } from 'lucide-react';
import { api } from '../../lib/api.ts';
import { formatShortDate, setPageSeo } from '../../lib/format.ts';
import type { Inquiry, InquiryStatus } from '../../types/index.ts';
import { AdminLayout } from '../../components/layout/AdminLayout.tsx';

interface AdminInquiriesPageProps {
  onLoggedOut: () => void;
}

const STATUSES: InquiryStatus[] = [
  'New',
  'Contacted',
  'Inspection Scheduled',
  'Negotiation',
  'Closed',
  'Not Interested',
];

export function AdminInquiriesPage({ onLoggedOut }: AdminInquiriesPageProps) {
  const [items, setItems] = useState<Inquiry[]>([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<Inquiry | null>(null);

  const load = async (q = search, s = statusFilter) => {
    setLoading(true);
    setError('');
    try {
      const data = await api.adminListInquiries({ search: q, status: s });
      setItems(data);
    } catch (err: unknown) {
      if ((err as { status?: number })?.status === 401) {
        onLoggedOut();
        return;
      }
      setError(err instanceof Error ? err.message : 'Unable to load inquiries.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setPageSeo('Inquiries | Americh Admin', 'Manage client property inquiries.');
    load('', 'All');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleStatusChange = async (id: string, nextStatus: InquiryStatus) => {
    try {
      const updated = await api.adminUpdateInquiry(id, nextStatus);
      setItems((prev) => prev.map((i) => (i.id === id ? updated : i)));
    } catch (err: unknown) {
      if ((err as { status?: number })?.status === 401) {
        onLoggedOut();
        return;
      }
      setError(err instanceof Error ? err.message : 'Status update failed.');
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      await api.adminDeleteInquiry(deleteTarget.id);
      setItems((prev) => prev.filter((i) => i.id !== deleteTarget.id));
      setDeleteTarget(null);
    } catch (err: unknown) {
      if ((err as { status?: number })?.status === 401) {
        onLoggedOut();
        return;
      }
      setError(err instanceof Error ? err.message : 'Delete failed.');
    }
  };

  return (
    <AdminLayout
      title="Inquiries"
      subtitle="Review and track incoming property and advisory inquiries"
      onLoggedOut={onLoggedOut}
    >
      <div className="bg-[#0A1A2B] border border-white/10 rounded-xl p-4 mb-6 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="relative flex-1 w-full lg:max-w-md">
          <Search className="w-4 h-4 text-white/40 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              const v = e.target.value;
              setSearch(v);
              load(v, statusFilter);
            }}
            placeholder="Search name, phone, property..."
            className="w-full h-10 pl-9 pr-3 bg-[#091828] border border-white/10 rounded-lg text-sm text-white placeholder-white/40 outline-none focus:border-[#C5A15A]"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value);
            load(search, e.target.value);
          }}
          className="h-10 px-3 bg-[#091828] border border-white/10 rounded-lg text-sm text-white outline-none focus:border-[#C5A15A]"
        >
          <option value="All">All Statuses</option>
          {STATUSES.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
      </div>

      {error && (
        <div className="mb-5 p-3.5 rounded-lg bg-red-500/15 border border-red-400/40 text-red-200 text-sm">
          {error}
        </div>
      )}

      {loading ? (
        <div className="p-10 text-center text-sm text-white/60">Loading inquiries...</div>
      ) : items.length === 0 ? (
        <div className="bg-[#0A1A2B] border border-white/10 rounded-xl p-12 text-center text-white/60 text-sm">
          No inquiries match this filter yet.
        </div>
      ) : (
        <div className="space-y-3">
          {items.map((inq) => (
            <div
              key={inq.id}
              className="bg-[#0A1A2B] border border-white/10 rounded-xl p-4 sm:p-5 flex flex-col lg:flex-row lg:items-start justify-between gap-4"
            >
              <div className="space-y-1.5 min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-white/55">
                  <span className="text-white font-semibold text-sm">{inq.name}</span>
                  <span aria-hidden="true">·</span>
                  <span>{inq.category}</span>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums">{formatShortDate(inq.createdAt)}</span>
                </div>
                <p className="text-xs text-[#C5A15A] tabular-nums break-all">
                  {inq.phone}
                  {inq.email ? ` · ${inq.email}` : ''}
                </p>
                {inq.propertyTitle && (
                  <p className="text-xs text-white/75 break-words">
                    Property: <span className="font-medium text-white">{inq.propertyTitle}</span>
                  </p>
                )}
                <p className="text-sm text-white/80 leading-relaxed pt-1 break-words">{inq.message}</p>
              </div>
              <div className="flex items-center gap-2 w-full lg:w-auto shrink-0">
                <select
                  value={inq.status}
                  onChange={(e) => handleStatusChange(inq.id, e.target.value as InquiryStatus)}
                  className="flex-1 lg:flex-initial h-10 lg:h-9 px-3 bg-[#091828] border border-white/15 rounded-lg text-xs text-white outline-none focus:border-[#C5A15A]"
                >
                  {STATUSES.map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={() => setDeleteTarget(inq)}
                  className="p-2.5 lg:p-2 rounded-lg bg-red-500/15 hover:bg-red-500/25 text-red-300 cursor-pointer shrink-0"
                  aria-label={`Delete inquiry from ${inq.name}`}
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {deleteTarget && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-[#0E2236] border border-white/15 rounded-xl p-6 space-y-4">
            <h2 className="font-serif text-xl font-semibold text-white">Delete Inquiry?</h2>
            <p className="text-sm text-white/70">
              Remove the inquiry from <strong>{deleteTarget.name}</strong> permanently?
            </p>
            <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2.5 sm:gap-3 pt-2">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="px-4 py-2 text-xs font-medium text-white/75 border border-white/15 rounded-lg cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={confirmDelete}
                className="px-4 py-2 text-xs font-semibold bg-red-600 hover:bg-red-500 text-white rounded-lg cursor-pointer"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
