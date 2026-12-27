import React, { useEffect, useState } from 'react';
import { Plus, Save, Trash2 } from 'lucide-react';
import { api } from '../../lib/api.ts';
import { setPageSeo } from '../../lib/format.ts';
import type { SiteSettings, Testimonial } from '../../types/index.ts';
import { AdminLayout } from '../../components/layout/AdminLayout.tsx';

interface AdminSettingsPageProps {
  settings: SiteSettings;
  onSettingsUpdated: (next: SiteSettings) => void;
  onLoggedOut: () => void;
}

export function AdminSettingsPage({
  settings,
  onSettingsUpdated,
  onLoggedOut,
}: AdminSettingsPageProps) {
  const [form, setForm] = useState({
    businessName: settings.businessName,
    businessPhone: settings.businessPhone,
    whatsappNumber: settings.whatsappNumber,
    businessEmail: settings.businessEmail,
    officeAddress: settings.officeAddress,
    businessHours: settings.businessHours,
    heroHeading: settings.heroHeading,
    heroDescription: settings.heroDescription,
    facebookUrl: settings.facebookUrl,
    instagramUrl: settings.instagramUrl,
    linkedinUrl: settings.linkedinUrl,
  });

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
  const [tName, setTName] = useState('');
  const [tRole, setTRole] = useState('');
  const [tQuote, setTQuote] = useState('');
  const [tApproved, setTApproved] = useState(true);

  useEffect(() => {
    setPageSeo('Website Settings | Americh Admin', 'Update dynamic company details and hero content.');
    api
      .adminListTestimonials()
      .then((res) => setTestimonials(res))
      .catch(() => {});
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    setSuccess('');
    try {
      const updated = await api.adminUpdateSettings(form);
      onSettingsUpdated(updated);
      setSuccess('Website settings updated successfully.');
    } catch (err: unknown) {
      if ((err as { status?: number })?.status === 401) {
        onLoggedOut();
        return;
      }
      setError(err instanceof Error ? err.message : 'Unable to save settings.');
    } finally {
      setSaving(false);
    }
  };

  const handleAddTestimonial = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      const created = await api.adminCreateTestimonial({
        clientName: tName,
        clientRole: tRole,
        quote: tQuote,
        approved: tApproved,
      });
      setTestimonials((prev) => [created, ...prev]);
      setTName('');
      setTRole('');
      setTQuote('');
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Unable to add testimonial.');
    }
  };

  const handleDeleteTestimonial = async (id: string) => {
    try {
      await api.adminDeleteTestimonial(id);
      setTestimonials((prev) => prev.filter((t) => t.id !== id));
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Delete failed.');
    }
  };

  const inputCls =
    'w-full h-11 px-3.5 text-sm bg-[#091828] border border-white/15 rounded-lg text-white placeholder-white/35 outline-none focus:border-[#C5A15A]';

  return (
    <AdminLayout
      title="Settings"
      subtitle="Update dynamic business contact details, hero text, and verified testimonials"
      onLoggedOut={onLoggedOut}
    >
      <div className="max-w-4xl space-y-8">
        {error && (
          <div className="p-4 rounded-lg bg-red-500/15 border border-red-400/40 text-red-200 text-sm">
            {error}
          </div>
        )}
        {success && (
          <div className="p-4 rounded-lg bg-emerald-500/15 border border-emerald-400/40 text-emerald-200 text-sm">
            {success}
          </div>
        )}

        <form
          onSubmit={handleSave}
          className="bg-[#0A1A2B] border border-white/10 rounded-xl p-6 space-y-5"
        >
          <h2 className="font-sans text-sm font-semibold text-[#C5A15A]">
            Business & Contact Information
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs text-white/70 mb-1.5">Business Name</label>
              <input
                required
                value={form.businessName}
                onChange={(e) => setForm({ ...form, businessName: e.target.value })}
                className={inputCls}
              />
            </div>
            <div>
              <label className="block text-xs text-white/70 mb-1.5">Business Phone</label>
              <input
                required
                value={form.businessPhone}
                onChange={(e) => setForm({ ...form, businessPhone: e.target.value })}
                className={inputCls}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs text-white/70 mb-1.5">WhatsApp Number</label>
              <input
                required
                value={form.whatsappNumber}
                onChange={(e) => setForm({ ...form, whatsappNumber: e.target.value })}
                className={inputCls}
              />
            </div>
            <div>
              <label className="block text-xs text-white/70 mb-1.5">Business Email</label>
              <input
                type="email"
                value={form.businessEmail}
                onChange={(e) => setForm({ ...form, businessEmail: e.target.value })}
                placeholder="info@yourcompany.com"
                className={inputCls}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs text-white/70 mb-1.5">Office Address</label>
              <input
                value={form.officeAddress}
                onChange={(e) => setForm({ ...form, officeAddress: e.target.value })}
                placeholder="Enter verified office address"
                className={inputCls}
              />
            </div>
            <div>
              <label className="block text-xs text-white/70 mb-1.5">Business Hours</label>
              <input
                value={form.businessHours}
                onChange={(e) => setForm({ ...form, businessHours: e.target.value })}
                placeholder="e.g. Mon – Fri: 8:30 AM – 5:30 PM"
                className={inputCls}
              />
            </div>
          </div>

          <div className="pt-4 border-t border-white/10 space-y-4">
            <h2 className="font-sans text-sm font-semibold text-[#C5A15A]">
              Homepage Hero Copy
            </h2>
            <div>
              <label className="block text-xs text-white/70 mb-1.5">Hero Headline</label>
              <input
                required
                value={form.heroHeading}
                onChange={(e) => setForm({ ...form, heroHeading: e.target.value })}
                className={inputCls}
              />
            </div>
            <div>
              <label className="block text-xs text-white/70 mb-1.5">Hero Description</label>
              <textarea
                required
                rows={3}
                value={form.heroDescription}
                onChange={(e) => setForm({ ...form, heroDescription: e.target.value })}
                className="w-full p-3.5 text-sm bg-[#091828] border border-white/15 rounded-lg text-white outline-none focus:border-[#C5A15A]"
              />
            </div>
          </div>

          <div className="pt-4 border-t border-white/10 space-y-4">
            <h2 className="font-sans text-sm font-semibold text-[#C5A15A]">
              Social Media Links (Optional)
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <input
                value={form.facebookUrl}
                onChange={(e) => setForm({ ...form, facebookUrl: e.target.value })}
                placeholder="https://facebook.com/..."
                className={inputCls}
              />
              <input
                value={form.instagramUrl}
                onChange={(e) => setForm({ ...form, instagramUrl: e.target.value })}
                placeholder="https://instagram.com/..."
                className={inputCls}
              />
              <input
                value={form.linkedinUrl}
                onChange={(e) => setForm({ ...form, linkedinUrl: e.target.value })}
                placeholder="https://linkedin.com/..."
                className={inputCls}
              />
            </div>
          </div>

          <div className="flex justify-end pt-2">
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 px-6 py-2.5 bg-[#C5A15A] hover:bg-[#B08E48] text-[#091828] text-sm font-semibold rounded-lg cursor-pointer disabled:opacity-60"
            >
              <Save className="w-4 h-4" />
              {saving ? 'Saving...' : 'Save Settings'}
            </button>
          </div>
        </form>

        {/* Verified Testimonials Manager */}
        <section className="bg-[#0A1A2B] border border-white/10 rounded-xl p-6 space-y-5">
          <div>
            <h2 className="font-sans text-sm font-semibold text-[#C5A15A]">
              Client Testimonials
            </h2>
            <p className="text-xs text-white/55 mt-0.5">
              Publish only genuine, consented client quotes. Empty by default until you add real testimonials.
            </p>
          </div>

          <form onSubmit={handleAddTestimonial} className="space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                required
                value={tName}
                onChange={(e) => setTName(e.target.value)}
                placeholder="Client name"
                className={inputCls}
              />
              <input
                value={tRole}
                onChange={(e) => setTRole(e.target.value)}
                placeholder="Role / Location (optional)"
                className={inputCls}
              />
            </div>
            <textarea
              required
              rows={2}
              value={tQuote}
              onChange={(e) => setTQuote(e.target.value)}
              placeholder="Client feedback quote..."
              className="w-full p-3 text-sm bg-[#091828] border border-white/15 rounded-lg text-white placeholder-white/35 outline-none focus:border-[#C5A15A]"
            />
            <div className="flex items-center justify-between">
              <label className="inline-flex items-center gap-2 text-xs text-white/80 cursor-pointer">
                <input
                  type="checkbox"
                  checked={tApproved}
                  onChange={(e) => setTApproved(e.target.checked)}
                  className="accent-[#C5A15A]"
                />
                Approve for public homepage
              </label>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 px-4 py-2 bg-white/10 hover:bg-white/20 text-white text-xs font-medium rounded-lg cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                Add Testimonial
              </button>
            </div>
          </form>

          {testimonials.length > 0 && (
            <div className="divide-y divide-white/10 pt-2">
              {testimonials.map((t) => (
                <div key={t.id} className="py-3 flex items-start justify-between gap-4">
                  <div>
                    <p className="text-sm text-white/85 italic">&ldquo;{t.quote}&rdquo;</p>
                    <p className="text-xs text-[#C5A15A] mt-1">
                      {t.clientName}
                      {t.clientRole ? ` · ${t.clientRole}` : ''}
                      {t.approved ? ' · Approved' : ' · Draft'}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDeleteTestimonial(t.id)}
                    className="p-1.5 rounded bg-red-500/15 hover:bg-red-500/25 text-red-300 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </AdminLayout>
  );
}
