import { useEffect, useState } from 'react';
import { Save, Trash2 } from 'lucide-react';
import { api } from '../../lib/api.ts';
import { setPageSeo } from '../../lib/format.ts';
import type { InspectionRequest, InspectionStatus } from '../../types/index.ts';
import { AdminLayout } from '../../components/layout/AdminLayout.tsx';

interface AdminInspectionsPageProps {
  onLoggedOut: () => void;
}

const STATUSES: InspectionStatus[] = [
  'Pending',
  'Confirmed',
  'Completed',
  'Rescheduled',
  'Cancelled',
];

export function AdminInspectionsPage({ onLoggedOut }: AdminInspectionsPageProps) {
  const [items, setItems] = useState<InspectionRequest[]>([]);
  const [notesDraft, setNotesDraft] = useState<Record<string, string>>({});
  const [statusFilter, setStatusFilter] = useState('All');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = async (s = statusFilter) => {
    setLoading(true);
    setError('');
    try {
      const data = await api.adminListInspections(s);
      setItems(data);
      const drafts: Record<string, string> = {};
      data.forEach((d) => {
        drafts[d.id] = d.adminNotes || '';
      });
      setNotesDraft(drafts);
    } catch (err: unknown) {
      if ((err as { status?: number })?.status === 401) {
        onLoggedOut();
        return;
      }
      setError(err instanceof Error ? err.message : 'Unable to load inspection requests.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setPageSeo('Inspections | Americh Admin', 'Manage property inspection requests.');
    load('All');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const updateItem = async (
    id: string,
    payload: { status?: InspectionStatus; adminNotes?: string }
  ) => {
    try {
      const updated = await api.adminUpdateInspection(id, payload);
      setItems((prev) => prev.map((i) => (i.id === id ? updated : i)));
    } catch (err: unknown) {
      if ((err as { status?: number })?.status === 401) {
        onLoggedOut();
        return;
      }
      setError(err instanceof Error ? err.message : 'Update failed.');
    }
  };

  const removeItem = async (id: string) => {
    try {
      await api.adminDeleteInspection(id);
      setItems((prev) => prev.filter((i) => i.id !== id));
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
      title="Inspections"
      subtitle="Coordinate viewing dates, statuses, and internal notes"
      onLoggedOut={onLoggedOut}
      headerAction={
        <select
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value);
            load(e.target.value);
          }}
          className="h-9 px-2.5 sm:px-3 max-w-[130px] sm:max-w-none bg-[#091828] border border-white/15 rounded-lg text-xs text-white outline-none focus:border-[#C5A15A]"
        >
          <option value="All">All Statuses</option>
          {STATUSES.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
      }
    >
      {error && (
        <div className="mb-5 p-3.5 rounded-lg bg-red-500/15 border border-red-400/40 text-red-200 text-sm">
          {error}
        </div>
      )}

      {loading ? (
        <div className="p-10 text-center text-sm text-white/60">Loading inspections...</div>
      ) : items.length === 0 ? (
        <div className="bg-[#0A1A2B] border border-white/10 rounded-xl p-12 text-center text-white/60 text-sm">
          No inspection requests yet.
        </div>
      ) : (
        <div className="space-y-4">
          {items.map((item) => (
            <div
              key={item.id}
              className="bg-[#0A1A2B] border border-white/10 rounded-xl p-4 sm:p-5 space-y-4"
            >
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                <div className="space-y-1 min-w-0 flex-1">
                  <h2 className="text-base font-semibold text-white break-words">{item.name}</h2>
                  <p className="text-xs text-[#C5A15A] tabular-nums break-all">
                    {item.phone}
                    {item.email ? ` · ${item.email}` : ''}
                  </p>
                  <p className="text-xs text-white/75 break-words">
                    Property:{' '}
                    <span className="font-medium text-white">
                      {item.propertyTitle || 'General Viewing'}
                    </span>
                  </p>
                  <p className="text-xs text-white/65 tabular-nums">
                    Requested Slot: {item.preferredDate} at {item.preferredTime}
                  </p>
                  {item.message && (
                    <p className="text-sm text-white/80 pt-1 break-words">{item.message}</p>
                  )}
                </div>
                <div className="flex items-center gap-2 w-full sm:w-auto shrink-0">
                  <select
                    value={item.status}
                    onChange={(e) =>
                      updateItem(item.id, { status: e.target.value as InspectionStatus })
                    }
                    className="flex-1 sm:flex-initial h-10 sm:h-9 px-3 bg-[#091828] border border-white/15 rounded-lg text-xs text-white outline-none focus:border-[#C5A15A]"
                  >
                    {STATUSES.map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={() => removeItem(item.id)}
                    className="p-2.5 sm:p-2 rounded-lg bg-red-500/15 hover:bg-red-500/25 text-red-300 cursor-pointer shrink-0"
                    aria-label="Delete inspection request"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-2 pt-3 border-t border-white/10">
                <input
                  type="text"
                  value={notesDraft[item.id] ?? ''}
                  onChange={(e) =>
                    setNotesDraft((prev) => ({ ...prev, [item.id]: e.target.value }))
                  }
                  placeholder="Add internal scheduling notes..."
                  className="flex-1 min-w-0 h-10 sm:h-9 px-3 bg-[#091828] border border-white/10 rounded-lg text-xs text-white placeholder-white/35 outline-none focus:border-[#C5A15A]"
                />
                <button
                  type="button"
                  onClick={() =>
                    updateItem(item.id, { adminNotes: notesDraft[item.id] ?? '' })
                  }
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-4 h-10 sm:h-9 bg-white/10 hover:bg-white/20 text-white text-xs font-medium rounded-lg cursor-pointer shrink-0"
                >
                  <Save className="w-3.5 h-3.5" />
                  Save Note
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </AdminLayout>
  );
}
