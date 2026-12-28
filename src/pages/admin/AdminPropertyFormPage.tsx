import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ImagePlus,
  Plus,
  RefreshCw,
  Save,
  Star,
  Trash2,
  X,
} from 'lucide-react';
import { api } from '../../lib/api.ts';
import { setPageSeo } from '../../lib/format.ts';
import { Link, useRouter } from '../../lib/router.tsx';
import type {
  PropertyCategory,
  PropertyImage,
  PropertyStatus,
  TransactionType,
  VerificationStatus,
} from '../../types/index.ts';
import { AdminLayout } from '../../components/layout/AdminLayout.tsx';
import { SmartImage } from '../../components/ui/SmartImage.tsx';

interface AdminPropertyFormPageProps {
  propertyId?: string;
  onLoggedOut: () => void;
}

const CATEGORIES: PropertyCategory[] = [
  'Houses',
  'Apartments',
  'Residential',
  'Commercial',
  'Land',
  'Rental',
];
const TRANSACTIONS: TransactionType[] = ['Sale', 'Rent', 'Lease'];
const STATUSES: PropertyStatus[] = ['Available', 'Under Offer', 'Sold', 'Rented'];
const VERIFICATIONS: VerificationStatus[] = ['Pending Review', 'Unverified', 'Verified'];

const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
const MAX_FILE_BYTES = 8 * 1024 * 1024;

function autoSlug(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .slice(0, 90);
}

export function AdminPropertyFormPage({
  propertyId,
  onLoggedOut,
}: AdminPropertyFormPageProps) {
  const isEditing = Boolean(propertyId);
  const { navigate } = useRouter();
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const replaceInputRef = useRef<HTMLInputElement | null>(null);
  const [replaceTargetIdx, setReplaceTargetIdx] = useState<number | null>(null);

  const [loading, setLoading] = useState(isEditing);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadProgressText, setUploadProgressText] = useState('');
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const [title, setTitle] = useState('');
  const [slug, setSlug] = useState('');
  const [slugTouched, setSlugTouched] = useState(false);
  const [category, setCategory] = useState<PropertyCategory>('Houses');
  const [transactionType, setTransactionType] = useState<TransactionType>('Sale');
  const [price, setPrice] = useState('');
  const [currency, setCurrency] = useState<'GHS' | 'USD'>('GHS');
  const [location, setLocation] = useState('');
  const [region, setRegion] = useState('Greater Accra');
  const [description, setDescription] = useState('');
  const [bedrooms, setBedrooms] = useState('');
  const [bathrooms, setBathrooms] = useState('');
  const [landSize, setLandSize] = useState('');
  const [buildingSize, setBuildingSize] = useState('');
  const [amenityInput, setAmenityInput] = useState('');
  const [amenities, setAmenities] = useState<string[]>([]);
  const [status, setStatus] = useState<PropertyStatus>('Available');
  const [verificationStatus, setVerificationStatus] =
    useState<VerificationStatus>('Pending Review');
  const [featured, setFeatured] = useState(false);
  const [published, setPublished] = useState(true);
  const [isSample, setIsSample] = useState(false);
  const [images, setImages] = useState<PropertyImage[]>([]);

  useEffect(() => {
    setPageSeo(
      isEditing ? 'Edit Property | Americh Admin' : 'Add Property | Americh Admin',
      'Create or edit a real estate listing.'
    );
    if (!propertyId) return;
    setLoading(true);
    api
      .adminGetProperty(propertyId)
      .then((prop) => {
        setTitle(prop.title);
        setSlug(prop.slug);
        setSlugTouched(true);
        setCategory(prop.category);
        setTransactionType(prop.transactionType);
        setPrice(String(prop.price));
        setCurrency(prop.currency);
        setLocation(prop.location);
        setRegion(prop.region);
        setDescription(prop.description);
        setBedrooms(prop.bedrooms !== null ? String(prop.bedrooms) : '');
        setBathrooms(prop.bathrooms !== null ? String(prop.bathrooms) : '');
        setLandSize(prop.landSize || '');
        setBuildingSize(prop.buildingSize || '');
        setAmenities(prop.amenities);
        setStatus(prop.status);
        setVerificationStatus(prop.verificationStatus);
        setFeatured(prop.featured);
        setPublished(prop.published);
        setIsSample(prop.isSample);
        setImages(prop.images);
      })
      .catch((err: unknown) => {
        if ((err as { status?: number })?.status === 401) {
          onLoggedOut();
          return;
        }
        setError(err instanceof Error ? err.message : 'Unable to load property.');
      })
      .finally(() => setLoading(false));
  }, [isEditing, propertyId, onLoggedOut]);

  const handleTitleChange = (val: string) => {
    setTitle(val);
    if (!slugTouched) {
      setSlug(autoSlug(val));
    }
  };

  const addAmenity = () => {
    const trimmed = amenityInput.trim();
    if (!trimmed || amenities.includes(trimmed)) return;
    setAmenities((prev) => [...prev, trimmed]);
    setAmenityInput('');
  };

  const validateFiles = (files: File[]): string | null => {
    for (const file of files) {
      if (!ALLOWED_TYPES.includes(file.type)) {
        return `"${file.name}" is not a supported image type. Use JPG, PNG, WebP, or GIF.`;
      }
      if (file.size > MAX_FILE_BYTES) {
        return `"${file.name}" exceeds the 8 MB limit.`;
      }
    }
    return null;
  };

  const handleUploadSelected = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = Array.from(e.target.files || []);
    e.target.value = '';
    if (selected.length === 0) return;

    const validationErr = validateFiles(selected);
    if (validationErr) {
      setError(validationErr);
      return;
    }

    setError('');
    setUploading(true);
    setUploadProgressText(`Uploading ${selected.length} ${selected.length === 1 ? 'image' : 'images'}...`);
    try {
      const res = await api.adminUploadImages(selected);
      const now = new Date().toISOString();
      setImages((prev) => {
        const next: PropertyImage[] = [
          ...prev,
          ...res.files.map((f, idx) => ({
            id: crypto.randomUUID(),
            propertyId: propertyId || '',
            path: f.path,
            alt: f.alt || title || 'Property photograph',
            sortOrder: prev.length + idx,
            isPrimary: prev.length === 0 && idx === 0,
            createdAt: now,
          })),
        ];
        return next;
      });
      setUploadProgressText('');
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Image upload failed.');
      setUploadProgressText('');
    } finally {
      setUploading(false);
    }
  };

  const handleReplaceImage = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || replaceTargetIdx === null) return;
    const validationErr = validateFiles([file]);
    if (validationErr) {
      setError(validationErr);
      return;
    }
    setUploading(true);
    setError('');
    setUploadProgressText('Replacing image...');
    try {
      const res = await api.adminUploadImages([file]);
      const replacement = res.files[0];
      if (replacement) {
        setImages((prev) =>
          prev.map((img, i) =>
            i === replaceTargetIdx
              ? { ...img, path: replacement.path, alt: replacement.alt || img.alt }
              : img
          )
        );
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Image replacement failed.');
    } finally {
      setUploading(false);
      setUploadProgressText('');
      setReplaceTargetIdx(null);
    }
  };

  const setPrimaryImage = (idx: number) => {
    setImages((prev) => prev.map((img, i) => ({ ...img, isPrimary: i === idx })));
  };

  const moveImage = (idx: number, direction: -1 | 1) => {
    setImages((prev) => {
      const target = idx + direction;
      if (target < 0 || target >= prev.length) return prev;
      const copy = [...prev];
      const [moved] = copy.splice(idx, 1);
      copy.splice(target, 0, moved);
      return copy.map((img, i) => ({ ...img, sortOrder: i }));
    });
  };

  const deleteImage = (idx: number) => {
    setImages((prev) => {
      const next = prev.filter((_, i) => i !== idx);
      if (next.length > 0 && !next.some((i) => i.isPrimary)) {
        next[0] = { ...next[0], isPrimary: true };
      }
      return next.map((img, i) => ({ ...img, sortOrder: i }));
    });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');
    const numPrice = Number(price);
    if (!Number.isFinite(numPrice) || numPrice < 0) {
      setError('Please enter a valid non-negative price.');
      return;
    }

    setSaving(true);
    try {
      const payload = {
        title,
        slug: slug || autoSlug(title),
        category,
        transactionType,
        price: numPrice,
        currency,
        location,
        region,
        description,
        bedrooms: bedrooms === '' ? null : Number(bedrooms),
        bathrooms: bathrooms === '' ? null : Number(bathrooms),
        landSize: landSize.trim() || null,
        buildingSize: buildingSize.trim() || null,
        amenities,
        status,
        verificationStatus,
        featured,
        published,
        isSample,
        images: images.map((img, i) => ({
          ...img,
          sortOrder: i,
        })),
      };
      if (isEditing && propertyId) {
        const updated = await api.adminUpdateProperty(propertyId, payload);
        setImages(updated.images);
        setSuccessMsg('Changes saved successfully.');
      } else {
        await api.adminCreateProperty(payload);
        navigate('/admin/properties', { replace: true });
      }
    } catch (err: unknown) {
      if ((err as { status?: number })?.status === 401) {
        onLoggedOut();
        return;
      }
      setError(err instanceof Error ? err.message : 'Unable to save property.');
    } finally {
      setSaving(false);
    }
  };

  const inputCls =
    'w-full h-11 px-3.5 text-sm bg-[#091828] border border-white/15 rounded-lg text-white placeholder-white/35 outline-none focus:border-[#C5A15A]';

  return (
    <AdminLayout
      title={isEditing ? 'Edit Property' : 'Add New Property'}
      subtitle="Upload photos from your device and manage all listing fields"
      onLoggedOut={onLoggedOut}
      headerAction={
        <Link
          to="/admin/properties"
          className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-white/80 border border-white/15 rounded-lg hover:bg-white/5"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back
        </Link>
      }
    >
      {loading ? (
        <div className="p-10 text-center text-sm text-white/60">Loading property...</div>
      ) : (
        <form onSubmit={handleSave} className="space-y-6 max-w-5xl">
          {error && (
            <div className="p-4 rounded-lg bg-red-500/15 border border-red-400/40 text-red-200 text-sm">
              {error}
            </div>
          )}
          {successMsg && (
            <div className="p-4 rounded-lg bg-emerald-500/15 border border-emerald-400/40 text-emerald-200 text-sm">
              {successMsg}
            </div>
          )}

          {/* Core Details */}
          <section className="bg-[#0A1A2B] border border-white/10 rounded-xl p-4 sm:p-6 space-y-5">
            <h2 className="font-sans text-sm font-semibold text-[#C5A15A]">
              Listing Information
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs text-white/70 mb-1.5">Property Title *</label>
                <input
                  required
                  type="text"
                  value={title}
                  onChange={(e) => handleTitleChange(e.target.value)}
                  placeholder="e.g. Cantonments 4-Bedroom Residence"
                  className={inputCls}
                />
              </div>
              <div>
                <label className="block text-xs text-white/70 mb-1.5">SEO URL Slug *</label>
                <input
                  required
                  type="text"
                  value={slug}
                  onChange={(e) => {
                    setSlugTouched(true);
                    setSlug(autoSlug(e.target.value));
                  }}
                  placeholder="auto-generated-from-title"
                  className={`${inputCls} font-mono text-xs`}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div>
                <label className="block text-xs text-white/70 mb-1.5">Category</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as PropertyCategory)}
                  className={inputCls}
                >
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs text-white/70 mb-1.5">Transaction Type</label>
                <select
                  value={transactionType}
                  onChange={(e) => setTransactionType(e.target.value as TransactionType)}
                  className={inputCls}
                >
                  {TRANSACTIONS.map((t) => (
                    <option key={t} value={t}>{t}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs text-white/70 mb-1.5">Price *</label>
                <input
                  required
                  type="number"
                  min="0"
                  step="any"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  placeholder="0"
                  className={`${inputCls} tabular-nums`}
                />
              </div>
              <div>
                <label className="block text-xs text-white/70 mb-1.5">Currency</label>
                <select
                  value={currency}
                  onChange={(e) => setCurrency(e.target.value as 'GHS' | 'USD')}
                  className={inputCls}
                >
                  <option value="GHS">GHS (GH₵)</option>
                  <option value="USD">USD ($)</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs text-white/70 mb-1.5">Location *</label>
                <input
                  required
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="e.g. East Legon, Accra"
                  className={inputCls}
                />
              </div>
              <div>
                <label className="block text-xs text-white/70 mb-1.5">Region *</label>
                <input
                  required
                  type="text"
                  value={region}
                  onChange={(e) => setRegion(e.target.value)}
                  placeholder="Greater Accra"
                  className={inputCls}
                />
              </div>
            </div>

            <div>
              <label className="block text-xs text-white/70 mb-1.5">Property Description *</label>
              <textarea
                required
                rows={4}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Provide accurate, clear details about the property..."
                className="w-full p-3.5 text-sm bg-[#091828] border border-white/15 rounded-lg text-white placeholder-white/35 outline-none focus:border-[#C5A15A]"
              />
            </div>
          </section>

          {/* Optional Specs & Amenities */}
          <section className="bg-[#0A1A2B] border border-white/10 rounded-xl p-4 sm:p-6 space-y-5">
            <h2 className="font-sans text-sm font-semibold text-[#C5A15A]">
              Specifications & Amenities (Optional)
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div>
                <label className="block text-xs text-white/70 mb-1.5">Bedrooms</label>
                <input
                  type="number"
                  min="0"
                  value={bedrooms}
                  onChange={(e) => setBedrooms(e.target.value)}
                  placeholder="—"
                  className={`${inputCls} tabular-nums`}
                />
              </div>
              <div>
                <label className="block text-xs text-white/70 mb-1.5">Bathrooms</label>
                <input
                  type="number"
                  min="0"
                  value={bathrooms}
                  onChange={(e) => setBathrooms(e.target.value)}
                  placeholder="—"
                  className={`${inputCls} tabular-nums`}
                />
              </div>
              <div>
                <label className="block text-xs text-white/70 mb-1.5">Land Size</label>
                <input
                  type="text"
                  value={landSize}
                  onChange={(e) => setLandSize(e.target.value)}
                  placeholder="e.g. 100 x 80 ft"
                  className={inputCls}
                />
              </div>
              <div>
                <label className="block text-xs text-white/70 mb-1.5">Building Size</label>
                <input
                  type="text"
                  value={buildingSize}
                  onChange={(e) => setBuildingSize(e.target.value)}
                  placeholder="e.g. 320 sqm"
                  className={inputCls}
                />
              </div>
            </div>

            <div>
              <label className="block text-xs text-white/70 mb-1.5">Amenities</label>
              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  type="text"
                  value={amenityInput}
                  onChange={(e) => setAmenityInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      addAmenity();
                    }
                  }}
                  placeholder="e.g. Backup Generator, Swimming Pool..."
                  className={`${inputCls} min-w-0 flex-1`}
                />
                <button
                  type="button"
                  onClick={addAmenity}
                  className="px-4 h-11 bg-white/10 hover:bg-white/20 text-white text-xs font-medium rounded-lg shrink-0 cursor-pointer inline-flex items-center justify-center gap-1"
                >
                  <Plus className="w-4 h-4" /> Add
                </button>
              </div>
              {amenities.length > 0 && (
                <div className="flex flex-wrap gap-2 mt-3">
                  {amenities.map((a) => (
                    <span
                      key={a}
                      className="inline-flex items-center gap-1.5 text-xs bg-[#091828] border border-white/15 px-3 py-1.5 rounded-md text-white/85"
                    >
                      {a}
                      <button
                        type="button"
                        onClick={() => setAmenities((prev) => prev.filter((item) => item !== a))}
                        className="text-white/50 hover:text-white cursor-pointer"
                        aria-label={`Remove ${a}`}
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </span>
                  ))}
                </div>
              )}
            </div>
          </section>

          {/* Status & Publishing Controls */}
          <section className="bg-[#0A1A2B] border border-white/10 rounded-xl p-4 sm:p-6 space-y-5">
            <h2 className="font-sans text-sm font-semibold text-[#C5A15A]">
              Status & Visibility
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs text-white/70 mb-1.5">Availability Status</label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value as PropertyStatus)}
                  className={inputCls}
                >
                  {STATUSES.map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs text-white/70 mb-1.5">Verification Status</label>
                <select
                  value={verificationStatus}
                  onChange={(e) =>
                    setVerificationStatus(e.target.value as VerificationStatus)
                  }
                  className={inputCls}
                >
                  {VERIFICATIONS.map((v) => (
                    <option key={v} value={v}>{v}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1 text-sm text-white/85">
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={published}
                  onChange={(e) => setPublished(e.target.checked)}
                  className="w-4 h-4 accent-[#C5A15A]"
                />
                Published on website
              </label>
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={featured}
                  onChange={(e) => setFeatured(e.target.checked)}
                  className="w-4 h-4 accent-[#C5A15A]"
                />
                Featured listing
              </label>
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={isSample}
                  onChange={(e) => setIsSample(e.target.checked)}
                  className="w-4 h-4 accent-[#C5A15A]"
                />
                Label as Sample Listing
              </label>
            </div>
          </section>

          {/* Direct Device Image Upload & Gallery Manager */}
          <section className="bg-[#0A1A2B] border border-white/10 rounded-xl p-4 sm:p-6 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="font-sans text-sm font-semibold text-[#C5A15A]">
                  Property Photographs
                </h2>
                <p className="text-xs text-white/55 mt-0.5">
                  Upload JPG, PNG, WebP, or GIF images directly from your device (max 8 MB each). Reorder or select a main cover photo.
                </p>
              </div>

              <div>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/gif"
                  multiple
                  onChange={handleUploadSelected}
                  className="hidden"
                />
                <input
                  ref={replaceInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/gif"
                  onChange={handleReplaceImage}
                  className="hidden"
                />
                <button
                  type="button"
                  disabled={uploading}
                  onClick={() => fileInputRef.current?.click()}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-[#C5A15A] hover:bg-[#B08E48] text-[#091828] text-xs font-semibold rounded-lg cursor-pointer disabled:opacity-60 whitespace-nowrap"
                >
                  <ImagePlus className="w-4 h-4" />
                  {uploading ? uploadProgressText || 'Uploading...' : 'Upload Images'}
                </button>
              </div>
            </div>

            {images.length === 0 ? (
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="w-full border border-dashed border-white/20 hover:border-[#C5A15A]/70 rounded-xl p-10 text-center text-white/60 hover:text-white transition-colors cursor-pointer"
              >
                <ImagePlus className="w-8 h-8 text-[#C5A15A] mx-auto mb-2" />
                <p className="text-sm font-medium">Tap to select photographs from your device</p>
                <p className="text-xs text-white/45 mt-1">Supports multiple image selection on phone, tablet, or desktop</p>
              </button>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
                {images.map((img, idx) => (
                  <div
                    key={img.id}
                    className={`bg-[#091828] border rounded-lg overflow-hidden ${
                      img.isPrimary ? 'border-[#C5A15A]' : 'border-white/10'
                    }`}
                  >
                    <div className="relative aspect-[4/3]">
                      <SmartImage src={img.path} alt={img.alt} className="w-full h-full object-cover" />
                      {img.isPrimary && (
                        <span className="absolute top-2 left-2 text-[10px] font-semibold bg-[#C5A15A] text-[#091828] px-2 py-0.5 rounded">
                          Main Cover
                        </span>
                      )}
                    </div>
                    <div className="p-2.5 flex flex-wrap items-center justify-between gap-1.5">
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          disabled={idx === 0}
                          onClick={() => moveImage(idx, -1)}
                          className="p-1.5 rounded bg-white/5 hover:bg-white/15 disabled:opacity-30 cursor-pointer"
                          aria-label="Move image left"
                        >
                          <ArrowLeft className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          disabled={idx === images.length - 1}
                          onClick={() => moveImage(idx, 1)}
                          className="p-1.5 rounded bg-white/5 hover:bg-white/15 disabled:opacity-30 cursor-pointer"
                          aria-label="Move image right"
                        >
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setPrimaryImage(idx)}
                          title="Set as main cover image"
                          className={`p-1.5 rounded bg-white/5 hover:bg-white/15 cursor-pointer ${
                            img.isPrimary ? 'text-[#C5A15A]' : 'text-white/60'
                          }`}
                        >
                          <Star className={`w-3.5 h-3.5 ${img.isPrimary ? 'fill-[#C5A15A]' : ''}`} />
                        </button>
                      </div>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => {
                            setReplaceTargetIdx(idx);
                            replaceInputRef.current?.click();
                          }}
                          title="Replace image"
                          className="p-1.5 rounded bg-white/5 hover:bg-white/15 text-white/75 cursor-pointer"
                        >
                          <RefreshCw className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteImage(idx)}
                          title="Delete image"
                          className="p-1.5 rounded bg-red-500/15 hover:bg-red-500/30 text-red-300 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          <div className="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end gap-3 pt-2 pb-4">
            <Link
              to="/admin/properties"
              className="w-full sm:w-auto text-center px-5 py-3 text-sm font-medium text-white/75 border border-white/15 rounded-lg hover:bg-white/5"
            >
              Cancel
            </Link>
            <button
              type="submit"
              disabled={saving || uploading}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3 bg-[#C5A15A] hover:bg-[#B08E48] text-[#091828] text-sm font-semibold rounded-lg transition-colors disabled:opacity-60 cursor-pointer"
            >
              <Save className="w-4 h-4" />
              {saving ? 'Saving...' : isEditing ? 'Save Changes' : 'Create Property'}
            </button>
          </div>
        </form>
      )}
    </AdminLayout>
  );
}
