import React, { useEffect, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  ImagePlus,
  Loader2,
  Plus,
  Save,
  Trash2,
  UserRound,
} from 'lucide-react';
import { api } from '../../lib/api.ts';
import type { AboutOwner } from '../../types/index.ts';

interface AboutOwnersEditorProps {
  onLoggedOut: () => void;
}

interface EditableOwner {
  localKey: string;
  id?: string;
  name: string;
  role: string;
  bio: string;
  image: string;
}

function toEditable(list: AboutOwner[]): EditableOwner[] {
  return list.map((o, idx) => ({
    localKey: o.id || `owner-${idx}-${Date.now()}`,
    id: o.id,
    name: o.name,
    role: o.role,
    bio: o.bio,
    image: o.image,
  }));
}

export function AboutOwnersEditor({ onLoggedOut }: AboutOwnersEditorProps) {
  const [owners, setOwners] = useState<EditableOwner[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingKey, setUploadingKey] = useState<string | null>(null);
  const [needsMigration, setNeedsMigration] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    let active = true;
    api
      .adminListOwners()
      .then((res) => {
        if (!active) return;
        setOwners(Array.isArray(res?.owners) ? toEditable(res.owners) : []);
        setNeedsMigration(Boolean(res?.needsMigration));
      })
      .catch((err: unknown) => {
        if (!active) return;
        if ((err as { status?: number })?.status === 401) {
          onLoggedOut();
          return;
        }
        setError(err instanceof Error ? err.message : 'Unable to load owner profiles.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [onLoggedOut]);

  const updateOwner = (
    localKey: string,
    field: keyof Omit<EditableOwner, 'localKey' | 'id'>,
    value: string
  ) => {
    setSuccess('');
    setOwners((prev) => prev.map((o) => (o.localKey === localKey ? { ...o, [field]: value } : o)));
  };

  const handlePhotoUpload = async (localKey: string, fileList: FileList | null) => {
    const file = fileList?.[0];
    if (!file) return;
    setError('');
    setSuccess('');
    setUploadingKey(localKey);
    try {
      const res = await api.adminUploadImages([file]);
      const uploadedPath = res?.files?.[0]?.path;
      if (uploadedPath) {
        updateOwner(localKey, 'image', uploadedPath);
      } else {
        setError('Image upload did not return a file URL.');
      }
    } catch (err: unknown) {
      if ((err as { status?: number })?.status === 401) {
        onLoggedOut();
        return;
      }
      setError(err instanceof Error ? err.message : 'Photo upload failed.');
    } finally {
      setUploadingKey(null);
    }
  };

  const moveOwner = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= owners.length) return;
    setSuccess('');
    setOwners((prev) => {
      const copy = [...prev];
      const [moved] = copy.splice(index, 1);
      copy.splice(target, 0, moved);
      return copy;
    });
  };

  const addOwner = () => {
    if (owners.length >= 12) return;
    setSuccess('');
    setOwners((prev) => [
      ...prev,
      {
        localKey: `new-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        name: '',
        role: '',
        bio: '',
        image: '',
      },
    ]);
  };

  const removeOwner = (localKey: string) => {
    setSuccess('');
    setOwners((prev) => prev.filter((o) => o.localKey !== localKey));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    for (let i = 0; i < owners.length; i++) {
      if (owners[i].name.trim().length < 2) {
        setError(`Owner #${i + 1}: please enter a full name (at least 2 characters).`);
        return;
      }
      if (owners[i].role.trim().length < 2) {
        setError(`Owner #${i + 1}: please enter a role or title.`);
        return;
      }
    }

    setSaving(true);
    try {
      const payload = owners.map((o) => ({
        id: o.id,
        name: o.name.trim(),
        role: o.role.trim(),
        bio: o.bio.trim(),
        image: o.image.trim(),
      }));
      const res = await api.adminUpdateOwners(payload);
      setOwners(Array.isArray(res?.owners) ? toEditable(res.owners) : []);
      setNeedsMigration(Boolean(res?.needsMigration));
      setSuccess('About page owners updated successfully.');
    } catch (err: unknown) {
      if ((err as { status?: number })?.status === 401) {
        onLoggedOut();
        return;
      }
      setError(err instanceof Error ? err.message : 'Unable to save owners.');
    } finally {
      setSaving(false);
    }
  };

  const inputCls =
    'w-full h-11 px-3.5 text-sm bg-[#091828] border border-white/15 rounded-lg text-white placeholder-white/35 outline-none focus:border-[#C5A15A]';

  return (
    <section
      id="about-owners"
      className="bg-[#0A1A2B] border border-white/10 rounded-xl p-4 sm:p-6 space-y-5 scroll-mt-20"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="font-sans text-sm font-semibold text-[#C5A15A]">
            About Page — Owners & Leadership
          </h2>
          <p className="text-xs text-white/55 mt-0.5">
            Upload owner photos and edit names, titles, and short bios shown in the &ldquo;Meet the Owners&rdquo; section.
          </p>
        </div>
        <button
          type="button"
          onClick={addOwner}
          disabled={owners.length >= 12 || loading}
          className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-4 py-2 bg-white/10 hover:bg-white/20 text-white text-xs font-medium rounded-lg cursor-pointer disabled:opacity-50 shrink-0"
        >
          <Plus className="w-3.5 h-3.5" />
          Add Owner
        </button>
      </div>

      {needsMigration && (
        <div className="p-3.5 rounded-lg bg-amber-500/15 border border-amber-400/40 text-amber-100 text-xs leading-relaxed">
          To save owner changes in Supabase, run{' '}
          <code className="px-1 py-0.5 rounded bg-black/30">
            supabase/migrations/002_about_owners.sql
          </code>{' '}
          once in your Supabase SQL Editor.
        </div>
      )}

      {error && (
        <div className="p-3.5 rounded-lg bg-red-500/15 border border-red-400/40 text-red-200 text-xs sm:text-sm">
          {error}
        </div>
      )}

      {success && (
        <div className="p-3.5 rounded-lg bg-emerald-500/15 border border-emerald-400/40 text-emerald-200 text-xs sm:text-sm">
          {success}
        </div>
      )}

      {loading ? (
        <div className="flex items-center gap-2 py-8 justify-center text-xs text-white/60">
          <Loader2 className="w-4 h-4 animate-spin text-[#C5A15A]" />
          Loading owner profiles...
        </div>
      ) : (
        <form onSubmit={handleSave} className="space-y-4">
          {owners.length === 0 ? (
            <div className="py-8 px-4 text-center border border-dashed border-white/15 rounded-xl text-xs text-white/60">
              No owners listed. Click <strong>Add Owner</strong> above to create a profile for the About page.
            </div>
          ) : (
            <div className="space-y-4">
              {owners.map((owner, index) => {
                const isCenterHighlight = owners.length === 3 && index === 1;
                const isUploading = uploadingKey === owner.localKey;
                return (
                  <div
                    key={owner.localKey}
                    className={`rounded-xl border p-3.5 sm:p-4 space-y-4 bg-[#091828]/60 ${
                      isCenterHighlight ? 'border-[#C5A15A]/50' : 'border-white/10'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-white/10">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="text-xs font-semibold text-white/85">
                          Owner {index + 1}
                        </span>
                        {isCenterHighlight && (
                          <span className="text-[10px] font-medium text-[#C5A15A]">
                            · Center spotlight
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => moveOwner(index, -1)}
                          disabled={index === 0}
                          className="p-2 sm:p-1.5 rounded bg-white/5 hover:bg-white/15 text-white/75 disabled:opacity-30 cursor-pointer"
                          aria-label={`Move owner ${index + 1} up`}
                          title="Move earlier"
                        >
                          <ArrowUp className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => moveOwner(index, 1)}
                          disabled={index === owners.length - 1}
                          className="p-2 sm:p-1.5 rounded bg-white/5 hover:bg-white/15 text-white/75 disabled:opacity-30 cursor-pointer"
                          aria-label={`Move owner ${index + 1} down`}
                          title="Move later"
                        >
                          <ArrowDown className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => removeOwner(owner.localKey)}
                          className="p-2 sm:p-1.5 rounded bg-red-500/15 hover:bg-red-500/25 text-red-300 cursor-pointer"
                          aria-label={`Remove owner ${index + 1}`}
                          title="Remove owner"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    <div className="flex flex-col sm:flex-row gap-4">
                      {/* Photo preview & uploader */}
                      <div className="flex sm:flex-col items-center sm:items-stretch gap-3 sm:w-36 shrink-0">
                        <div className="w-20 h-20 sm:w-36 sm:h-36 rounded-lg overflow-hidden bg-[#0D2136] border border-white/15 flex items-center justify-center shrink-0">
                          {owner.image ? (
                            <img
                              key={owner.image}
                              src={owner.image}
                              alt={owner.name || `Owner ${index + 1}`}
                              className="w-full h-full object-cover object-top"
                              referrerPolicy="no-referrer"
                            />
                          ) : (
                            <UserRound className="w-8 h-8 text-white/30" />
                          )}
                        </div>
                        <div className="flex-1 min-w-0 sm:flex-none flex flex-col gap-2">
                          <label
                            className={`inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium bg-[#C5A15A]/15 hover:bg-[#C5A15A]/25 text-[#C5A15A] border border-[#C5A15A]/30 cursor-pointer transition-colors ${
                              isUploading ? 'opacity-60 pointer-events-none' : ''
                            }`}
                          >
                            {isUploading ? (
                              <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            ) : (
                              <ImagePlus className="w-3.5 h-3.5" />
                            )}
                            <span>{isUploading ? 'Uploading...' : 'Upload Photo'}</span>
                            <input
                              type="file"
                              accept="image/jpeg,image/png,image/webp,image/gif"
                              className="hidden"
                              onChange={(e) => {
                                handlePhotoUpload(owner.localKey, e.target.files);
                                e.target.value = '';
                              }}
                            />
                          </label>
                          {owner.image && (
                            <button
                              type="button"
                              onClick={() => updateOwner(owner.localKey, 'image', '')}
                              className="text-[11px] text-white/50 hover:text-red-300 text-center cursor-pointer"
                            >
                              Remove photo
                            </button>
                          )}
                        </div>
                      </div>

                      {/* Text fields */}
                      <div className="flex-1 min-w-0 space-y-3">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <div>
                            <label className="block text-xs text-white/70 mb-1">Full Name</label>
                            <input
                              required
                              maxLength={100}
                              value={owner.name}
                              onChange={(e) => updateOwner(owner.localKey, 'name', e.target.value)}
                              placeholder="e.g. Kwame Mensah"
                              className={inputCls}
                            />
                          </div>
                          <div>
                            <label className="block text-xs text-white/70 mb-1">Role / Title</label>
                            <input
                              required
                              maxLength={120}
                              value={owner.role}
                              onChange={(e) => updateOwner(owner.localKey, 'role', e.target.value)}
                              placeholder="e.g. Co-Founder & Managing Director"
                              className={inputCls}
                            />
                          </div>
                        </div>

                        <div>
                          <label className="block text-xs text-white/70 mb-1">Short Bio</label>
                          <textarea
                            rows={2}
                            maxLength={600}
                            value={owner.bio}
                            onChange={(e) => updateOwner(owner.localKey, 'bio', e.target.value)}
                            placeholder="Brief description of their leadership role..."
                            className="w-full p-3 text-sm bg-[#091828] border border-white/15 rounded-lg text-white placeholder-white/35 outline-none focus:border-[#C5A15A]"
                          />
                        </div>

                        <div>
                          <label className="block text-xs text-white/55 mb-1">
                            Photo URL (auto-filled when you upload, or paste a direct image link)
                          </label>
                          <input
                            maxLength={1000}
                            value={owner.image}
                            onChange={(e) => updateOwner(owner.localKey, 'image', e.target.value)}
                            placeholder="https://... or upload from device above"
                            className={`${inputCls} h-9 text-xs text-white/80`}
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          <div className="flex justify-end pt-2">
            <button
              type="submit"
              disabled={saving || uploadingKey !== null}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-2.5 bg-[#C5A15A] hover:bg-[#B08E48] text-[#091828] text-sm font-semibold rounded-lg cursor-pointer disabled:opacity-60"
            >
              <Save className="w-4 h-4" />
              {saving ? 'Saving...' : 'Save Owners'}
            </button>
          </div>
        </form>
      )}
    </section>
  );
}
