import { useEffect } from 'react';
import { ArrowLeft } from 'lucide-react';
import { setPageSeo } from '../lib/format.ts';
import { Link } from '../lib/router.tsx';

export function PrivacyPage() {
  useEffect(() => {
    setPageSeo(
      'Privacy Policy | Americh Co. Ltd',
      'Draft privacy policy explaining how Americh Co. Ltd collects and handles inquiry and inspection request details.'
    );
  }, []);

  return (
    <article className="max-w-3xl mx-auto px-4 sm:px-8 py-10 lg:py-20 space-y-6 text-[#263746]">
      <p className="text-xs font-semibold text-[#8F6F2E]">Legal Information · Initial Draft for Review</p>
      <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-[#102B46]">Privacy Policy</h1>
      <p className="text-sm text-[#5A6B7B]">
        This initial policy template is provided for Americh Co. Ltd to review and customize with legal counsel prior to commercial launch.
      </p>

      <section className="space-y-3 pt-4 border-t border-[#E2E7EC]">
        <h2 className="font-serif text-2xl font-semibold text-[#102B46]">1. Information We Collect</h2>
        <p className="text-sm leading-relaxed">
          When you submit a property inquiry, consultation brief, or inspection request on this website, we collect the details you voluntarily provide, including your full name, phone or WhatsApp number, optional email address, property of interest, preferred viewing schedule, and message.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="font-serif text-2xl font-semibold text-[#102B46]">2. How We Use Information</h2>
        <p className="text-sm leading-relaxed">
          Information is used solely to respond to your inquiry, coordinate property inspections, provide requested real estate advisory information, and maintain internal service records. We do not sell personal contact information to third parties.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="font-serif text-2xl font-semibold text-[#102B46]">3. WhatsApp & Third-Party Links</h2>
        <p className="text-sm leading-relaxed">
          If you choose to continue a conversation through WhatsApp, your communication is governed by WhatsApp&apos;s own privacy policy and terms.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="font-serif text-2xl font-semibold text-[#102B46]">4. Data Security & Access</h2>
        <p className="text-sm leading-relaxed">
          Submitted inquiries and inspection records are restricted to authorized administrators behind server-side authentication. To request correction or removal of your submitted details, contact Americh Co. Ltd directly.
        </p>
      </section>
    </article>
  );
}

export function TermsPage() {
  useEffect(() => {
    setPageSeo(
      'Terms of Use | Americh Co. Ltd',
      'Terms of use and property listing disclaimers for Americh Co. Ltd website visitors.'
    );
  }, []);

  return (
    <article className="max-w-3xl mx-auto px-4 sm:px-8 py-10 lg:py-20 space-y-6 text-[#263746]">
      <p className="text-xs font-semibold text-[#8F6F2E]">Legal Information · Initial Draft for Review</p>
      <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-[#102B46]">Terms of Use</h1>
      <p className="text-sm text-[#5A6B7B]">
        This initial terms template is provided for Americh Co. Ltd to review and customize with legal counsel prior to commercial launch.
      </p>

      <section className="space-y-3 pt-4 border-t border-[#E2E7EC]">
        <h2 className="font-serif text-2xl font-semibold text-[#102B46]">1. Informational Listings</h2>
        <p className="text-sm leading-relaxed">
          Property descriptions, prices, dimensions, and availability displayed on this website are provided for general informational purposes and may change without prior notice. Listings marked as &ldquo;Sample Listing&rdquo; are illustrative demonstration records only and do not constitute active offers for sale, rent, or lease.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="font-serif text-2xl font-semibold text-[#102B46]">2. Independent Due Diligence</h2>
        <p className="text-sm leading-relaxed">
          Prospective buyers, tenants, and investors are advised to conduct independent legal, survey, structural, and title searches with licensed professionals before entering into any binding agreement or transferring funds.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="font-serif text-2xl font-semibold text-[#102B46]">3. No Financial Return Guarantees</h2>
        <p className="text-sm leading-relaxed">
          Nothing published on this website constitutes financial, tax, or legal advice, nor a guarantee of rental yield, appreciation, or investment outcome.
        </p>
      </section>
    </article>
  );
}

export function NotFoundPage() {
  useEffect(() => {
    setPageSeo('Page Not Found | Americh Co. Ltd', 'The page you requested could not be found.');
  }, []);

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-5 py-20 sm:py-28 text-center">
      <p className="text-xs font-semibold text-[#8F6F2E] mb-3 tabular-nums">404</p>
      <h1 className="font-serif text-3xl sm:text-5xl font-semibold text-[#102B46]">
        Page Not Found
      </h1>
      <p className="mt-4 text-sm sm:text-base text-[#5A6B7B]">
        The page you are looking for may have moved or no longer exists.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link
          to="/"
          className="inline-flex items-center gap-2 px-6 py-3 bg-[#102B46] text-white text-sm font-medium rounded-md hover:bg-[#193E63]"
        >
          <ArrowLeft className="w-4 h-4" />
          Return Home
        </Link>
        <Link
          to="/properties"
          className="inline-flex items-center gap-2 px-6 py-3 border border-[#E2E7EC] text-[#102B46] text-sm font-medium rounded-md hover:border-[#102B46]"
        >
          Browse Properties
        </Link>
      </div>
    </div>
  );
}
