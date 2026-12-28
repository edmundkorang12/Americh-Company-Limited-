import React, { useEffect, useState } from 'react';
import { ArrowRight, Globe2, MessageCircle, ShieldCheck } from 'lucide-react';
import { api } from '../lib/api.ts';
import { buildGeneralWhatsappUrl, setPageSeo } from '../lib/format.ts';
import { Link } from '../lib/router.tsx';
import type { Property, SiteSettings } from '../types/index.ts';
import { PropertyCard } from '../components/properties/PropertyCard.tsx';
import { SmartImage } from '../components/ui/SmartImage.tsx';

interface InvestmentsPageProps {
  settings: SiteSettings;
}

export function InvestmentsPage({ settings }: InvestmentsPageProps) {
  const [opportunities, setOpportunities] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [category, setCategory] = useState<'Investment' | 'Diaspora Advisory'>('Investment');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    setPageSeo(
      'Real Estate Investments & Diaspora Advisory | Americh Co. Ltd',
      'Explore investment-oriented properties and diaspora real estate guidance in Ghana with Americh Co. Ltd.'
    );
    api
      .getProperties({ limit: 6 })
      .then((res) => {
        const list = Array.isArray(res?.items) ? res.items : [];
        const focused = list.filter(
          (p) => p.category === 'Land' || p.category === 'Commercial' || p.featured
        );
        setOpportunities((focused.length > 0 ? focused : list).slice(0, 3));
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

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
      setError(err instanceof Error ? err.message : 'Could not send consultation request.');
    } finally {
      setSubmitting(false);
    }
  };

  const waHref = buildGeneralWhatsappUrl(
    settings.whatsappNumber,
    'Hello Americh Co. Ltd, I would like to request a real estate investment consultation for Ghana. Thank you.'
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-8 py-10 lg:py-20 space-y-12 lg:space-y-20">
      {/* Header Split */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
        <div className="lg:col-span-6 flex flex-col justify-center min-w-0">
          <p className="text-xs font-semibold text-[#8F6F2E] tracking-wide mb-2">
            Investment Advisory
          </p>
          <h1 className="font-serif text-3xl sm:text-5xl font-semibold text-[#102B46] leading-tight">
            Disciplined Property Acquisition for Local & Diaspora Investors
          </h1>
          <p className="mt-4 sm:mt-5 text-sm sm:text-base text-[#5A6B7B] leading-relaxed">
            Americh Co. Ltd helps business owners, Nigerian residents in Ghana, diaspora professionals, and international buyers evaluate residential, commercial, and land opportunities in Ghana.
          </p>
          <p className="mt-3 text-xs sm:text-sm text-[#5A6B7B] leading-relaxed">
            Important disclosure: Real estate markets carry risk. We do not guarantee financial returns, rental yields, or appreciation rates — our role is clear information, accompanied inspections, and encouraging independent legal verification before every commitment.
          </p>
          <div className="mt-6 sm:mt-8 flex flex-wrap gap-3">
            <a
              href="#consultation-form"
              className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-5 sm:px-6 py-3 bg-[#102B46] hover:bg-[#193E63] text-white text-sm font-medium rounded-md transition-colors whitespace-nowrap"
            >
              Request Consultation
              <ArrowRight className="w-4 h-4 shrink-0" />
            </a>
            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-5 sm:px-6 py-3 border border-[#E2E7EC] hover:border-[#C5A15A] text-[#102B46] text-sm font-medium rounded-md transition-colors whitespace-nowrap"
            >
              <MessageCircle className="w-4 h-4 text-[#C5A15A] shrink-0" />
              WhatsApp Advisory
            </a>
          </div>
        </div>
        <div className="lg:col-span-6 rounded-xl overflow-hidden min-h-[240px] sm:min-h-[360px]">
          <SmartImage
            src="/src/assets/images/prop_osu_commercial_1798306519818.jpg"
            alt="Modern commercial real estate building"
            priority
            sizes="(max-width: 1023px) 100vw, 50vw"
            className="w-full h-full object-cover"
          />
        </div>
      </section>

      {/* Diaspora Investor Information */}
      <section className="grid grid-cols-1 sm:grid-cols-3 gap-5 sm:gap-6 py-8 sm:py-12 border-y border-[#E2E7EC]">
        <div className="min-w-0">
          <Globe2 className="w-5 h-5 text-[#C5A15A] mb-2" />
          <h2 className="font-serif text-lg sm:text-xl font-semibold text-[#102B46] leading-snug">
            Remote Buyers
          </h2>
          <p className="mt-1.5 sm:mt-2 text-sm text-[#5A6B7B] leading-relaxed">
            Clear property briefs, photos, and coordinated viewing schedules before travel.
          </p>
        </div>
        <div className="min-w-0">
          <ShieldCheck className="w-5 h-5 text-[#C5A15A] mb-2" />
          <h2 className="font-serif text-lg sm:text-xl font-semibold text-[#102B46] leading-snug">
            Verification Focus
          </h2>
          <p className="mt-1.5 sm:mt-2 text-sm text-[#5A6B7B] leading-relaxed">
            Independent legal, title, and survey checks encouraged before commitment.
          </p>
        </div>
        <div className="min-w-0">
          <ArrowRight className="w-5 h-5 text-[#C5A15A] mb-2" />
          <h2 className="font-serif text-lg sm:text-xl font-semibold text-[#102B46] leading-snug">
            Ongoing Oversight
          </h2>
          <p className="mt-1.5 sm:mt-2 text-sm text-[#5A6B7B] leading-relaxed">
            Property management and tenant coordination for non-resident owners.
          </p>
        </div>
      </section>

      {/* Available Investment Properties */}
      <section>
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-xs font-semibold text-[#8F6F2E] tracking-wide mb-1">
              Selected Listings
            </p>
            <h2 className="font-serif text-3xl font-semibold text-[#102B46]">
              Sample Investment Opportunities
            </h2>
          </div>
          <Link
            to="/properties"
            className="text-sm font-medium text-[#102B46] border-b border-[#C5A15A] pb-0.5 self-start sm:self-auto"
          >
            View All Properties
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4 lg:gap-5 animate-pulse">
            {[1, 2, 3].map((n) => (
              <div key={n} className="h-52 sm:h-72 bg-[#F4F6F8] rounded-lg" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4 lg:gap-5">
            {opportunities.map((prop, idx) => (
              <PropertyCard
                key={prop.id}
                property={prop}
                priority={idx < 2}
                sizes="(max-width: 1023px) 48vw, 31vw"
              />
            ))}
          </div>
        )}
      </section>

      {/* Consultation Form */}
      <section id="consultation-form" className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 bg-[#F4F6F8] border border-[#E2E7EC] rounded-2xl p-5 sm:p-8 lg:p-12">
        <div className="lg:col-span-5">
          <p className="text-xs font-semibold text-[#8F6F2E] tracking-wide mb-2">
            Start a Conversation
          </p>
          <h2 className="font-serif text-3xl font-semibold text-[#102B46]">
            Investment Inquiry & Consultation
          </h2>
          <p className="mt-3 text-sm text-[#5A6B7B] leading-relaxed">
            Share your budget range, target locations, and preferred asset type (land, residential rental, or commercial). Our team responds directly.
          </p>
        </div>
        <div className="lg:col-span-7">
          {submitted ? (
            <div className="bg-white border border-[#C5A15A]/60 rounded-xl p-6 space-y-3">
              <h3 className="font-serif text-2xl font-semibold text-[#102B46]">
                Consultation Request Saved
              </h3>
              <p className="text-sm text-[#5A6B7B]">
                Thank you. Our team has received your investment brief and will follow up using your contact details.
              </p>
              <a
                href={waHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#102B46] text-white text-sm font-medium rounded-md"
              >
                <MessageCircle className="w-4 h-4 text-[#C5A15A]" />
                Continue on WhatsApp
              </a>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {error && (
                <div className="p-3 bg-red-50 border border-red-200 text-red-800 rounded-md text-sm">
                  {error}
                </div>
              )}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="inv-name" className="block text-xs font-medium text-[#102B46] mb-1.5">
                    Full Name *
                  </label>
                  <input
                    id="inv-name"
                    required
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full h-11 px-3 text-sm bg-white border border-[#E2E7EC] rounded-md outline-none focus:border-[#102B46]"
                  />
                </div>
                <div>
                  <label htmlFor="inv-phone" className="block text-xs font-medium text-[#102B46] mb-1.5">
                    Phone / WhatsApp *
                  </label>
                  <input
                    id="inv-phone"
                    required
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full h-11 px-3 text-sm bg-white border border-[#E2E7EC] rounded-md outline-none focus:border-[#102B46]"
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="inv-email" className="block text-xs font-medium text-[#102B46] mb-1.5">
                    Email Address
                  </label>
                  <input
                    id="inv-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full h-11 px-3 text-sm bg-white border border-[#E2E7EC] rounded-md outline-none focus:border-[#102B46]"
                  />
                </div>
                <div>
                  <label htmlFor="inv-cat" className="block text-xs font-medium text-[#102B46] mb-1.5">
                    Inquiry Focus
                  </label>
                  <select
                    id="inv-cat"
                    value={category}
                    onChange={(e) =>
                      setCategory(e.target.value as 'Investment' | 'Diaspora Advisory')
                    }
                    className="w-full h-11 px-3 text-sm bg-white border border-[#E2E7EC] rounded-md outline-none focus:border-[#102B46]"
                  >
                    <option value="Investment">Local Investment Advisory</option>
                    <option value="Diaspora Advisory">Diaspora / International Buyer</option>
                  </select>
                </div>
              </div>
              <div>
                <label htmlFor="inv-msg" className="block text-xs font-medium text-[#102B46] mb-1.5">
                  Investment Goals & Preferred Locations *
                </label>
                <textarea
                  id="inv-msg"
                  required
                  rows={4}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Tell us what kind of asset, budget, and timeline you are exploring..."
                  className="w-full p-3 text-sm bg-white border border-[#E2E7EC] rounded-md outline-none focus:border-[#102B46]"
                />
              </div>
              <button
                type="submit"
                disabled={submitting}
                className="w-full sm:w-auto px-7 py-3 bg-[#102B46] hover:bg-[#193E63] text-white text-sm font-medium rounded-md transition-colors disabled:opacity-60 cursor-pointer"
              >
                {submitting ? 'Submitting...' : 'Submit Consultation Request'}
              </button>
            </form>
          )}
        </div>
      </section>
    </div>
  );
}
