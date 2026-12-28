import React, { useEffect, useState } from 'react';
import { Calendar, CheckCircle2, MessageCircle } from 'lucide-react';
import { api } from '../lib/api.ts';
import { buildInspectionWhatsappUrl, setPageSeo } from '../lib/format.ts';
import { useRouter } from '../lib/router.tsx';
import type { Property, SiteSettings } from '../types/index.ts';

interface InspectionPageProps {
  settings: SiteSettings;
}

const TIME_SLOTS = [
  '09:00 AM',
  '10:30 AM',
  '12:00 PM',
  '02:00 PM',
  '03:30 PM',
  '05:00 PM',
];

export function InspectionPage({ settings }: InspectionPageProps) {
  const { search } = useRouter();
  const params = new URLSearchParams(search);
  const presetPropId = params.get('propertyId') || '';
  const presetPropTitle = params.get('propertyTitle') || '';

  const [properties, setProperties] = useState<Property[]>([]);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [propertyId, setPropertyId] = useState(presetPropId);
  const [preferredDate, setPreferredDate] = useState('');
  const [preferredTime, setPreferredTime] = useState('10:30 AM');
  const [message, setMessage] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [confirmation, setConfirmation] = useState<{
    name: string;
    propertyTitle: string;
    preferredDate: string;
    preferredTime: string;
  } | null>(null);

  useEffect(() => {
    setPageSeo(
      'Request Property Inspection | Americh Co. Ltd',
      'Schedule an accompanied property viewing in Ghana with Americh Co. Ltd. Pick your preferred date and time.'
    );
    api
      .getProperties({ limit: 50 })
      .then((res) => setProperties(Array.isArray(res?.items) ? res.items : []))
      .catch(() => {});
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    const matched = properties.find((p) => p.id === propertyId);
    const chosenTitle = matched?.title || presetPropTitle || 'General Property Viewing';
    try {
      await api.submitInspection({
        name,
        phone,
        email,
        propertyId: matched?.id || null,
        propertyTitle: chosenTitle,
        preferredDate,
        preferredTime,
        message,
      });
      setConfirmation({
        name,
        propertyTitle: chosenTitle,
        preferredDate,
        preferredTime,
      });
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Unable to save inspection request.');
    } finally {
      setSubmitting(false);
    }
  };

  const todayStr = new Date().toISOString().slice(0, 10);

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-8 py-10 lg:py-20">
      <div className="mb-8 sm:mb-10">
        <p className="text-xs font-semibold text-[#8F6F2E] tracking-wide mb-2">
          Property Viewing
        </p>
        <h1 className="font-serif text-3xl sm:text-5xl font-semibold text-[#102B46]">
          Request a Property Inspection
        </h1>
        <p className="mt-3 text-sm sm:text-base text-[#5A6B7B] max-w-2xl">
          Every valid inspection request is saved directly to our scheduling desk before you optionally continue to WhatsApp for faster confirmation.
        </p>
      </div>

      {confirmation ? (
        <div className="bg-[#F4F6F8] border border-[#C5A15A]/70 rounded-2xl p-8 sm:p-10 space-y-5">
          <CheckCircle2 className="w-10 h-10 text-[#1D6B4A]" />
          <h2 className="font-serif text-3xl font-semibold text-[#102B46]">
            Inspection Request Received
          </h2>
          <p className="text-sm sm:text-base text-[#263746] leading-relaxed">
            Thank you, <strong>{confirmation.name}</strong>. Your request to inspect{' '}
            <strong>{confirmation.propertyTitle}</strong> on{' '}
            <strong className="tabular-nums">{confirmation.preferredDate}</strong> at{' '}
            <strong className="tabular-nums">{confirmation.preferredTime}</strong> has been saved.
          </p>
          <div className="pt-2 flex flex-wrap gap-3">
            <a
              href={buildInspectionWhatsappUrl(settings.whatsappNumber, confirmation)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-6 py-3 bg-[#102B46] hover:bg-[#193E63] text-white text-sm font-medium rounded-md transition-colors"
            >
              <MessageCircle className="w-4 h-4 text-[#C5A15A]" />
              Continue to WhatsApp
            </a>
            <button
              type="button"
              onClick={() => {
                setConfirmation(null);
                setName('');
                setPhone('');
                setEmail('');
                setMessage('');
              }}
              className="px-6 py-3 border border-[#E2E7EC] bg-white text-[#102B46] text-sm font-medium rounded-md cursor-pointer"
            >
              Submit Another Request
            </button>
          </div>
        </div>
      ) : (
        <form
          onSubmit={handleSubmit}
          className="bg-white border border-[#E2E7EC] rounded-2xl p-4 sm:p-8 lg:p-10 space-y-5 sm:space-y-6"
        >
          {error && (
            <div className="p-3.5 bg-red-50 border border-red-200 text-red-800 rounded-md text-sm">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label htmlFor="insp-name" className="block text-xs font-medium text-[#102B46] mb-1.5">
                Full Name *
              </label>
              <input
                id="insp-name"
                required
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full h-11 px-3.5 text-sm border border-[#E2E7EC] rounded-md outline-none focus:border-[#102B46]"
              />
            </div>
            <div>
              <label htmlFor="insp-phone" className="block text-xs font-medium text-[#102B46] mb-1.5">
                Phone / WhatsApp Number *
              </label>
              <input
                id="insp-phone"
                required
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="e.g. 0537301072"
                className="w-full h-11 px-3.5 text-sm border border-[#E2E7EC] rounded-md outline-none focus:border-[#102B46]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label htmlFor="insp-email" className="block text-xs font-medium text-[#102B46] mb-1.5">
                Email Address (optional)
              </label>
              <input
                id="insp-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full h-11 px-3.5 text-sm border border-[#E2E7EC] rounded-md outline-none focus:border-[#102B46]"
              />
            </div>
            <div>
              <label htmlFor="insp-prop" className="block text-xs font-medium text-[#102B46] mb-1.5">
                Property of Interest
              </label>
              <select
                id="insp-prop"
                value={propertyId}
                onChange={(e) => setPropertyId(e.target.value)}
                className="w-full h-11 px-3.5 text-sm bg-white border border-[#E2E7EC] rounded-md outline-none focus:border-[#102B46]"
              >
                <option value="">
                  {presetPropTitle ? presetPropTitle : 'General Viewing / Not Listed'}
                </option>
                {properties.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.title} — {p.location}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label htmlFor="insp-date" className="block text-xs font-medium text-[#102B46] mb-1.5">
                Preferred Inspection Date *
              </label>
              <input
                id="insp-date"
                required
                type="date"
                min={todayStr}
                value={preferredDate}
                onChange={(e) => setPreferredDate(e.target.value)}
                className="w-full h-11 px-3.5 text-sm border border-[#E2E7EC] rounded-md outline-none focus:border-[#102B46] tabular-nums"
              />
            </div>
            <div>
              <label htmlFor="insp-time" className="block text-xs font-medium text-[#102B46] mb-1.5">
                Preferred Time *
              </label>
              <select
                id="insp-time"
                value={preferredTime}
                onChange={(e) => setPreferredTime(e.target.value)}
                className="w-full h-11 px-3.5 text-sm bg-white border border-[#E2E7EC] rounded-md outline-none focus:border-[#102B46]"
              >
                {TIME_SLOTS.map((slot) => (
                  <option key={slot} value={slot}>
                    {slot}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="insp-msg" className="block text-xs font-medium text-[#102B46] mb-1.5">
              Additional Message (optional)
            </label>
            <textarea
              id="insp-msg"
              rows={4}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Share any questions, accessibility notes, or remote viewing preferences..."
              className="w-full p-3.5 text-sm border border-[#E2E7EC] rounded-md outline-none focus:border-[#102B46]"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3.5 bg-[#102B46] hover:bg-[#193E63] text-white text-sm font-medium rounded-md transition-colors disabled:opacity-60 cursor-pointer"
          >
            <Calendar className="w-4 h-4 text-[#C5A15A] shrink-0" />
            {submitting ? 'Saving Request...' : 'Submit Inspection Request'}
          </button>
        </form>
      )}
    </div>
  );
}
