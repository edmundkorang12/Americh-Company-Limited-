import React, { useEffect, useState } from 'react';
import { CheckCircle2, Clock, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { api } from '../lib/api.ts';
import { buildGeneralWhatsappUrl, setPageSeo } from '../lib/format.ts';
import { useRouter } from '../lib/router.tsx';
import type { SiteSettings } from '../types/index.ts';

interface ContactPageProps {
  settings: SiteSettings;
}

export function ContactPage({ settings }: ContactPageProps) {
  const { search } = useRouter();
  const params = new URLSearchParams(search);
  const initialCategory = params.get('category') || 'General';
  const initialSubject = params.get('subject') || '';

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [category, setCategory] = useState(initialCategory);
  const [message, setMessage] = useState(
    initialSubject ? `Hello Americh Co. Ltd, I would like to inquire about ${initialSubject}.` : ''
  );
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    setPageSeo(
      'Contact Americh Co. Ltd | Ghana Real Estate',
      `Contact Americh Co. Ltd on ${settings.businessPhone} or WhatsApp ${settings.whatsappNumber} for real estate inquiries in Ghana.`
    );
  }, [settings.businessPhone, settings.whatsappNumber]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      await api.submitInquiry({
        name,
        phone,
        email,
        category,
        message,
      });
      setSubmitted(true);
      setName('');
      setPhone('');
      setEmail('');
      setMessage('');
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Unable to send your message.');
    } finally {
      setSubmitting(false);
    }
  };

  const waHref = buildGeneralWhatsappUrl(settings.whatsappNumber);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-8 py-10 lg:py-20">
      <div className="max-w-2xl mb-8 sm:mb-12">
        <p className="text-xs font-semibold text-[#8F6F2E] tracking-wide mb-2">
          Get In Touch
        </p>
        <h1 className="font-serif text-3xl sm:text-5xl font-semibold text-[#102B46]">
          Contact Americh Co. Ltd
        </h1>
        <p className="mt-3 text-sm sm:text-base text-[#5A6B7B]">
          Reach our real estate advisory team directly by phone, WhatsApp, or through the inquiry form below.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
        <div className="lg:col-span-5 space-y-6 min-w-0">
          <div className="bg-[#0B1E32] text-white rounded-2xl p-5 sm:p-8 space-y-5 sm:space-y-6">
            <div>
              <p className="text-xs text-[#C5A15A] mb-1">Direct Phone</p>
              <a
                href={`tel:${settings.businessPhone.replace(/\s+/g, '')}`}
                className="inline-flex items-center gap-2.5 text-lg sm:text-xl font-semibold text-white hover:text-[#C5A15A] tabular-nums break-all"
              >
                <Phone className="w-5 h-5 text-[#C5A15A] shrink-0" />
                {settings.businessPhone}
              </a>
            </div>
            <div>
              <p className="text-xs text-[#C5A15A] mb-1">WhatsApp</p>
              <a
                href={waHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2.5 text-lg sm:text-xl font-semibold text-white hover:text-[#C5A15A] tabular-nums break-all"
              >
                <MessageCircle className="w-5 h-5 text-[#C5A15A] shrink-0" />
                {settings.whatsappNumber}
              </a>
            </div>
            {settings.businessEmail && (
              <div>
                <p className="text-xs text-[#C5A15A] mb-1">Business Email</p>
                <a
                  href={`mailto:${settings.businessEmail}`}
                  className="inline-flex items-center gap-2.5 text-sm text-white/90 hover:text-[#C5A15A] break-all"
                >
                  <Mail className="w-4 h-4 text-[#C5A15A] shrink-0" />
                  {settings.businessEmail}
                </a>
              </div>
            )}
            {settings.officeAddress && (
              <div>
                <p className="text-xs text-[#C5A15A] mb-1">Office Address</p>
                <p className="inline-flex items-start gap-2.5 text-sm text-white/85">
                  <MapPin className="w-4 h-4 text-[#C5A15A] shrink-0 mt-0.5" />
                  <span>{settings.officeAddress}</span>
                </p>
              </div>
            )}
            {settings.businessHours && (
              <div>
                <p className="text-xs text-[#C5A15A] mb-1">Business Hours</p>
                <p className="inline-flex items-start gap-2.5 text-sm text-white/85">
                  <Clock className="w-4 h-4 text-[#C5A15A] shrink-0 mt-0.5" />
                  <span>{settings.businessHours}</span>
                </p>
              </div>
            )}

            <div className="pt-4 border-t border-white/15">
              <a
                href={waHref}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full h-11 inline-flex items-center justify-center gap-2 bg-[#C5A15A] hover:bg-[#B08E48] text-[#0B1E32] text-sm font-semibold rounded-md transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                Chat on WhatsApp
              </a>
            </div>
          </div>
          {!settings.officeAddress && !settings.businessEmail && (
            <p className="text-xs text-[#5A6B7B] leading-relaxed">
              Office address, email, and hours can be configured by the administrator inside <strong>/admin/settings</strong> once ready for publication.
            </p>
          )}
        </div>

        <div className="lg:col-span-7">
          {submitted ? (
            <div className="bg-[#F4F6F8] border border-[#C5A15A]/70 rounded-2xl p-8 space-y-4">
              <CheckCircle2 className="w-9 h-9 text-[#1D6B4A]" />
              <h2 className="font-serif text-3xl font-semibold text-[#102B46]">
                Message Saved
              </h2>
              <p className="text-sm text-[#263746] leading-relaxed">
                Thank you for contacting Americh Co. Ltd. Your message has been recorded and our team will reach out shortly.
              </p>
              <div className="flex flex-wrap gap-3 pt-2">
                <a
                  href={waHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#102B46] text-white text-sm font-medium rounded-md"
                >
                  <MessageCircle className="w-4 h-4 text-[#C5A15A]" />
                  Continue on WhatsApp
                </a>
                <button
                  type="button"
                  onClick={() => setSubmitted(false)}
                  className="px-5 py-2.5 border border-[#E2E7EC] bg-white text-[#102B46] text-sm font-medium rounded-md cursor-pointer"
                >
                  Send Another Message
                </button>
              </div>
            </div>
          ) : (
            <form
              onSubmit={handleSubmit}
              className="bg-white border border-[#E2E7EC] rounded-2xl p-4 sm:p-8 lg:p-10 space-y-5"
            >
              {error && (
                <div className="p-3 bg-red-50 border border-red-200 text-red-800 rounded-md text-sm">
                  {error}
                </div>
              )}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label htmlFor="cnt-name" className="block text-xs font-medium text-[#102B46] mb-1.5">
                    Full Name *
                  </label>
                  <input
                    id="cnt-name"
                    required
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full h-11 px-3.5 text-sm border border-[#E2E7EC] rounded-md outline-none focus:border-[#102B46]"
                  />
                </div>
                <div>
                  <label htmlFor="cnt-phone" className="block text-xs font-medium text-[#102B46] mb-1.5">
                    Phone / WhatsApp *
                  </label>
                  <input
                    id="cnt-phone"
                    required
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full h-11 px-3.5 text-sm border border-[#E2E7EC] rounded-md outline-none focus:border-[#102B46]"
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label htmlFor="cnt-email" className="block text-xs font-medium text-[#102B46] mb-1.5">
                    Email Address (optional)
                  </label>
                  <input
                    id="cnt-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full h-11 px-3.5 text-sm border border-[#E2E7EC] rounded-md outline-none focus:border-[#102B46]"
                  />
                </div>
                <div>
                  <label htmlFor="cnt-cat" className="block text-xs font-medium text-[#102B46] mb-1.5">
                    Inquiry Category
                  </label>
                  <select
                    id="cnt-cat"
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full h-11 px-3.5 text-sm bg-white border border-[#E2E7EC] rounded-md outline-none focus:border-[#102B46]"
                  >
                    <option value="General">General Inquiry</option>
                    <option value="Property">Property Purchase / Rental</option>
                    <option value="Service">Real Estate Service</option>
                    <option value="Investment">Investment Advisory</option>
                    <option value="Diaspora Advisory">Diaspora Inquiry</option>
                  </select>
                </div>
              </div>
              <div>
                <label htmlFor="cnt-msg" className="block text-xs font-medium text-[#102B46] mb-1.5">
                  Message *
                </label>
                <textarea
                  id="cnt-msg"
                  required
                  rows={5}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="How can Americh Co. Ltd assist you?"
                  className="w-full p-3.5 text-sm border border-[#E2E7EC] rounded-md outline-none focus:border-[#102B46]"
                />
              </div>
              <button
                type="submit"
                disabled={submitting}
                className="w-full sm:w-auto px-7 py-3 bg-[#102B46] hover:bg-[#193E63] text-white text-sm font-medium rounded-md transition-colors disabled:opacity-60 cursor-pointer"
              >
                {submitting ? 'Sending...' : 'Send Message'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
