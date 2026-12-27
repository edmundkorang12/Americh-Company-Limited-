import { useEffect, useState } from 'react';
import {
  Bath,
  BedDouble,
  Eye,
  EyeOff,
  Maximize2,
  Pencil,
  Plus,
  Search,
  Star,
  Trash2,
} from 'lucide-react';
import { api } from '../../lib/api.ts';
import { formatPrice, setPageSeo } from '../../lib/format.ts';
import { Link } from '../../lib/router.tsx';
import type { Property } from '../../types/index.ts';
import { AdminLayout } from '../../components/layout/AdminLayout.tsx';
import { SmartImage } from '../../components/ui/SmartImage.tsx';

interface AdminPropertiesPageProps {
  onLoggedOut: () => void;
}

const STATUS_TABS = ['All', 'Available', 'Under Offer', 'Sold', 'Rented'];

export function AdminPropertiesPage({ onLoggedOut }: AdminPropertiesPageProps) {
  const [properties, setProperties] = useState<Property[]>([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<Property | null>(null);
  const [deleting, setDeleting] = useState(false);

  const loadList = async (q = search, s = statusFilter) => {
    setLoading(true);
    setError('');
    try {
      const list = await api.adminListProperties({ search: q, status: s });
      setProperties(list);
    } catch (err: unknown) {
      if ((err as { status?: number })?.status === 401) {
        onLoggedOut();
        return;
      }
      setError(err instanceof Error ? err.message : 'Unable to load properties.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setPageSeo('Manage Properties | Americh Admin', 'Add, edit, publish, and remove property listings.');
    loadList('', 'All');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleToggleFlag = async (
    prop: Property,
    field: 'published' | 'featured'
  ) => {
    try {
      const updated = await api.adminTogglePropertyFlags(prop.id, {
        [field]: !prop[field],
      });
      setProperties((prev) => prev.map((p) => (p.id === prop.id ? updated : p)));
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Update failed.');
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await api.adminDeleteProperty(deleteTarget.id);
      setProperties((prev) => prev.filter((p) => p.id !== deleteTarget.id));
      setDeleteTarget(null);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Delete failed.');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <AdminLayout
      title="Properties"
      subtitle="Manage your residential, commercial, land, and rental listings"
      onLoggedOut={onLoggedOut}
      headerAction={
        <Link
          to="/admin/properties/new"
          className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#C5A15A] hover:bg-[#B08E48] text-[#091828] text-xs font-semibold rounded-lg transition-colors whitespace-nowrap"
        >
          <Plus className="w-4 h-4" />
          Add Property
        </Link>
      }
    >
      {/* Toolbar styled after admin_f4bee3a0.jpg in Deep Navy + Champagne Gold */}
      <div className="bg-[#0A1A2B] border border-white/10 rounded-xl p-3 sm:p-4 mb-6 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-white/40 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              const v = e.target.value;
              setSearch(v);
              loadList(v, statusFilter);
            }}
            placeholder="Search properties..."
            className="w-full h-10 pl-9 pr-3 bg-[#091828] border border-white/10 rounded-lg text-sm text-white placeholder-white/40 outline-none focus:border-[#C5A15A]"
          />
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto">
          {STATUS_TABS.map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => {
                setStatusFilter(tab);
                loadList(search, tab);
              }}
              className={`px-3.5 py-2 text-xs font-medium rounded-lg whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                statusFilter === tab
                  ? 'bg-[#C5A15A] text-[#091828]'
                  : 'text-white/65 hover:text-white hover:bg-white/5'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {error && (
        <div className="mb-5 p-3.5 rounded-lg bg-red-500/15 border border-red-400/40 text-red-200 text-sm">
          {error}
        </div>
      )}

      {loading ? (
        <div className="grid grid-cols-3 gap-2 sm:gap-4 lg:gap-5 animate-pulse">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <div key={n} className="h-44 sm:h-72 bg-[#0A1A2B] border border-white/10 rounded-xl" />
          ))}
        </div>
      ) : properties.length === 0 ? (
        <div className="bg-[#0A1A2B] border border-white/10 rounded-xl p-12 text-center">
          <p className="font-serif text-2xl text-white mb-2">No properties found</p>
          <p className="text-sm text-white/60 mb-5">
            Add your first listing or clear the search filter.
          </p>
          <Link
            to="/admin/properties/new"
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#C5A15A] text-[#091828] text-sm font-semibold rounded-lg"
          >
            <Plus className="w-4 h-4" />
            Add Property
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-3 gap-2 sm:gap-4 lg:gap-5">
          {properties.map((prop) => {
            const img = prop.images.find((i) => i.isPrimary) || prop.images[0];
            return (
              <div
                key={prop.id}
                className="min-w-0 bg-[#0A1A2B] border border-white/10 rounded-lg sm:rounded-xl overflow-hidden flex flex-col hover:border-[#C5A15A]/50 transition-colors"
              >
                <div className="relative aspect-[4/3] bg-[#091828] overflow-hidden">
                  <SmartImage
                    src={img?.path}
                    alt={prop.title}
                    className="w-full h-full object-cover"
                  />
                  <span className="absolute top-1.5 left-1.5 sm:top-2.5 sm:left-2.5 text-[8px] sm:text-[10px] font-medium bg-[#091828]/85 text-white px-1.5 py-0.5 sm:px-2 sm:py-1 rounded">
                    {prop.category}
                  </span>
                </div>

                <div className="p-2 sm:p-4 flex flex-col flex-1 min-w-0">
                  <p className="text-[11px] sm:text-base font-semibold text-[#C5A15A] tabular-nums truncate">
                    {formatPrice(prop.price, prop.currency)}
                  </p>
                  <h2 className="mt-0.5 text-[10px] sm:text-sm font-semibold text-white line-clamp-1">
                    {prop.title}
                  </h2>
                  <p className="mt-0.5 text-[9px] sm:text-xs text-white/55 line-clamp-2 leading-snug">
                    {prop.description}
                  </p>

                  <div className="mt-1.5 pt-1.5 sm:mt-2.5 sm:pt-2.5 border-t border-white/10 flex flex-wrap items-center gap-x-2 sm:gap-x-3 gap-y-0.5 text-[8px] sm:text-[11px] text-white/60 tabular-nums">
                    {prop.bedrooms !== null && (
                      <span className="inline-flex items-center gap-0.5 sm:gap-1">
                        <BedDouble className="w-2.5 h-2.5 sm:w-3.5 sm:h-3.5" /> {prop.bedrooms}
                      </span>
                    )}
                    {prop.bathrooms !== null && (
                      <span className="inline-flex items-center gap-0.5 sm:gap-1">
                        <Bath className="w-2.5 h-2.5 sm:w-3.5 sm:h-3.5" /> {prop.bathrooms}
                      </span>
                    )}
                    {(prop.buildingSize || prop.landSize) && (
                      <span className="hidden sm:inline-flex items-center gap-1 truncate">
                        <Maximize2 className="w-3 h-3" /> {prop.buildingSize || prop.landSize}
                      </span>
                    )}
                  </div>

                  <div className="mt-auto pt-2 sm:pt-3 flex items-center justify-between gap-1">
                    <div className="flex items-center gap-0.5 sm:gap-1">
                      <button
                        type="button"
                        onClick={() => handleToggleFlag(prop, 'published')}
                        title={prop.published ? 'Unpublish' : 'Publish'}
                        className="p-1 sm:p-1.5 rounded bg-white/5 hover:bg-white/10 text-white/80 cursor-pointer"
                      >
                        {prop.published ? (
                          <Eye className="w-2.5 h-2.5 sm:w-3.5 sm:h-3.5 text-emerald-400" />
                        ) : (
                          <EyeOff className="w-2.5 h-2.5 sm:w-3.5 sm:h-3.5 text-white/50" />
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleToggleFlag(prop, 'featured')}
                        title={prop.featured ? 'Remove featured' : 'Mark featured'}
                        className="p-1 sm:p-1.5 rounded bg-white/5 hover:bg-white/10 text-white/80 cursor-pointer"
                      >
                        <Star
                          className={`w-2.5 h-2.5 sm:w-3.5 sm:h-3.5 ${
                            prop.featured ? 'text-[#C5A15A] fill-[#C5A15A]' : 'text-white/50'
                          }`}
                        />
                      </button>
                    </div>
                    <div className="flex items-center gap-1">
                      <Link
                        to={`/admin/properties/${prop.id}/edit`}
                        className="inline-flex items-center gap-1 px-1.5 py-1 sm:px-2.5 sm:py-1.5 rounded bg-white/10 hover:bg-white/20 text-[9px] sm:text-xs font-medium text-white"
                      >
                        <Pencil className="w-2.5 h-2.5 sm:w-3 sm:h-3" />
                        <span className="hidden sm:inline">Edit</span>
                      </Link>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(prop)}
                        className="p-1 sm:p-1.5 rounded bg-red-500/15 hover:bg-red-500/25 text-red-300 cursor-pointer"
                        aria-label={`Delete ${prop.title}`}
                      >
                        <Trash2 className="w-2.5 h-2.5 sm:w-3.5 sm:h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Delete confirmation modal */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-[#0E2236] border border-white/15 rounded-xl p-6 space-y-4">
            <h2 className="font-serif text-xl font-semibold text-white">Delete Property?</h2>
            <p className="text-sm text-white/70">
              Are you sure you want to permanently remove <strong>{deleteTarget.title}</strong> and clean up any unreferenced uploaded photos?
            </p>
            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="px-4 py-2 text-xs font-medium text-white/75 border border-white/15 rounded-lg cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={confirmDelete}
                className="px-4 py-2 text-xs font-semibold bg-red-600 hover:bg-red-500 text-white rounded-lg cursor-pointer disabled:opacity-60"
              >
                {deleting ? 'Deleting...' : 'Delete Permanently'}
              </button>
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
