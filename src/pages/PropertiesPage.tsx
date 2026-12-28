import { useEffect, useState } from 'react';
import { Building2, ChevronLeft, ChevronRight, RotateCcw, Search, SlidersHorizontal, X } from 'lucide-react';
import { api } from '../lib/api.ts';
import { setPageSeo } from '../lib/format.ts';
import { useRouter } from '../lib/router.tsx';
import type { Property } from '../types/index.ts';
import { PropertyCard } from '../components/properties/PropertyCard.tsx';

const CATEGORIES = ['All', 'Residential', 'Commercial', 'Land', 'Apartments', 'Houses', 'Rental'];
const TRANSACTIONS = ['All', 'Sale', 'Rent', 'Lease'];

export function PropertiesPage() {
  const { search: urlSearch, navigate } = useRouter();
  const initialParams = new URLSearchParams(urlSearch);

  const [query, setQuery] = useState(initialParams.get('search') || '');
  const [category, setCategory] = useState(initialParams.get('category') || 'All');
  const [transactionType, setTransactionType] = useState(initialParams.get('transactionType') || 'All');
  const [location, setLocation] = useState(initialParams.get('location') || 'all');
  const [minPrice, setMinPrice] = useState(initialParams.get('minPrice') || '');
  const [maxPrice, setMaxPrice] = useState(initialParams.get('maxPrice') || '');
  const [bedrooms, setBedrooms] = useState(initialParams.get('bedrooms') || '');
  const [bathrooms, setBathrooms] = useState(initialParams.get('bathrooms') || '');
  const [featuredOnly, setFeaturedOnly] = useState(initialParams.get('featured') === 'true');
  const [sort, setSort] = useState(initialParams.get('sort') || 'newest');
  const [page, setPage] = useState(Number(initialParams.get('page')) || 1);

  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [items, setItems] = useState<Property[]>([]);
  const [locations, setLocations] = useState<string[]>([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    setPageSeo(
      'Properties Catalogue | Americh Co. Ltd',
      'Browse published residential houses, apartments, commercial properties, land plots, and rentals across Ghana with Americh Co. Ltd.'
    );
  }, []);

  // Sync URL query params cleanly when user navigates from Hero/Category tiles
  useEffect(() => {
    const p = new URLSearchParams(urlSearch);
    setQuery(p.get('search') || '');
    setCategory(p.get('category') || 'All');
    setTransactionType(p.get('transactionType') || 'All');
    setLocation(p.get('location') || 'all');
    setMinPrice(p.get('minPrice') || '');
    setMaxPrice(p.get('maxPrice') || '');
    setBedrooms(p.get('bedrooms') || '');
    setBathrooms(p.get('bathrooms') || '');
    setFeaturedOnly(p.get('featured') === 'true');
    setSort(p.get('sort') || 'newest');
    setPage(Number(p.get('page')) || 1);
  }, [urlSearch]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    api
      .getProperties({
        search: query || undefined,
        category: category !== 'All' ? category : undefined,
        transactionType: transactionType !== 'All' ? transactionType : undefined,
        location: location !== 'all' ? location : undefined,
        minPrice: minPrice || undefined,
        maxPrice: maxPrice || undefined,
        bedrooms: bedrooms || undefined,
        bathrooms: bathrooms || undefined,
        featured: featuredOnly ? true : undefined,
        sort,
        page,
        limit: 9,
      })
      .then((res) => {
        if (!active) return;
        setItems(Array.isArray(res?.items) ? res.items : []);
        setTotal(typeof res?.total === 'number' ? res.total : 0);
        setTotalPages(typeof res?.totalPages === 'number' && res.totalPages > 0 ? res.totalPages : 1);
        setLocations(Array.isArray(res?.locations) ? res.locations : []);
      })
      .catch((err: unknown) => {
        if (!active) return;
        setError(err instanceof Error ? err.message : 'Unable to load properties.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [query, category, transactionType, location, minPrice, maxPrice, bedrooms, bathrooms, featuredOnly, sort, page]);

  const applyFilterUrl = (overrides: Record<string, string | number | boolean | undefined> = {}) => {
    const next = {
      search: query,
      category,
      transactionType,
      location,
      minPrice,
      maxPrice,
      bedrooms,
      bathrooms,
      featured: featuredOnly ? 'true' : '',
      sort,
      page: 1,
      ...overrides,
    };
    const qs = new URLSearchParams();
    Object.entries(next).forEach(([k, v]) => {
      if (v !== undefined && v !== '' && v !== 'All' && v !== 'all' && !(k === 'page' && Number(v) <= 1)) {
        qs.set(k, String(v));
      }
    });
    navigate(`/properties${qs.toString() ? `?${qs.toString()}` : ''}`, { replace: true });
  };

  const resetFilters = () => {
    navigate('/properties', { replace: true });
  };

  const FilterControls = (
    <div className="space-y-5">
      <div>
        <label htmlFor="flt-search" className="block text-xs font-medium text-[#102B46] mb-1.5">
          Search
        </label>
        <div className="relative">
          <Search className="w-4 h-4 text-[#5A6B7B] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            id="flt-search"
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setPage(1);
            }}
            placeholder="Title, area, or feature..."
            className="w-full h-10 pl-9 pr-3 text-sm bg-white border border-[#E2E7EC] rounded-md focus:border-[#102B46] outline-none"
          />
        </div>
      </div>

      <div>
        <label htmlFor="flt-cat" className="block text-xs font-medium text-[#102B46] mb-1.5">
          Property Category
        </label>
        <select
          id="flt-cat"
          value={category}
          onChange={(e) => applyFilterUrl({ category: e.target.value })}
          className="w-full h-10 px-3 text-sm bg-white border border-[#E2E7EC] rounded-md focus:border-[#102B46] outline-none"
        >
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {c === 'All' ? 'All Categories' : c}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor="flt-tx" className="block text-xs font-medium text-[#102B46] mb-1.5">
          Transaction Type
        </label>
        <div className="grid grid-cols-2 gap-1.5 p-1 bg-[#F4F6F8] rounded-md border border-[#E2E7EC]">
          {TRANSACTIONS.map((tx) => (
            <button
              key={tx}
              type="button"
              onClick={() => applyFilterUrl({ transactionType: tx })}
              className={`h-8 text-xs font-medium rounded transition-colors cursor-pointer ${
                transactionType === tx
                  ? 'bg-[#102B46] text-white'
                  : 'text-[#5A6B7B] hover:text-[#102B46]'
              }`}
            >
              {tx === 'All' ? 'All' : tx}
            </button>
          ))}
        </div>
      </div>

      <div>
        <label htmlFor="flt-loc" className="block text-xs font-medium text-[#102B46] mb-1.5">
          Location
        </label>
        <select
          id="flt-loc"
          value={location}
          onChange={(e) => applyFilterUrl({ location: e.target.value })}
          className="w-full h-10 px-3 text-sm bg-white border border-[#E2E7EC] rounded-md focus:border-[#102B46] outline-none"
        >
          <option value="all">All Locations</option>
          {locations.map((loc) => (
            <option key={loc} value={loc}>
              {loc}
            </option>
          ))}
        </select>
      </div>

      <div className="grid grid-cols-2 gap-2.5">
        <div>
          <label htmlFor="flt-min" className="block text-xs font-medium text-[#102B46] mb-1.5">
            Min Price (₵)
          </label>
          <input
            id="flt-min"
            type="number"
            min="0"
            value={minPrice}
            onChange={(e) => {
              setMinPrice(e.target.value);
              setPage(1);
            }}
            placeholder="0"
            className="w-full h-10 px-3 text-sm bg-white border border-[#E2E7EC] rounded-md tabular-nums focus:border-[#102B46] outline-none"
          />
        </div>
        <div>
          <label htmlFor="flt-max" className="block text-xs font-medium text-[#102B46] mb-1.5">
            Max Price (₵)
          </label>
          <input
            id="flt-max"
            type="number"
            min="0"
            value={maxPrice}
            onChange={(e) => {
              setMaxPrice(e.target.value);
              setPage(1);
            }}
            placeholder="Any"
            className="w-full h-10 px-3 text-sm bg-white border border-[#E2E7EC] rounded-md tabular-nums focus:border-[#102B46] outline-none"
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2.5">
        <div>
          <label htmlFor="flt-bed" className="block text-xs font-medium text-[#102B46] mb-1.5">
            Min Bedrooms
          </label>
          <select
            id="flt-bed"
            value={bedrooms}
            onChange={(e) => applyFilterUrl({ bedrooms: e.target.value })}
            className="w-full h-10 px-2.5 text-sm bg-white border border-[#E2E7EC] rounded-md focus:border-[#102B46] outline-none"
          >
            <option value="">Any</option>
            <option value="1">1+</option>
            <option value="2">2+</option>
            <option value="3">3+</option>
            <option value="4">4+</option>
            <option value="5">5+</option>
          </select>
        </div>
        <div>
          <label htmlFor="flt-bath" className="block text-xs font-medium text-[#102B46] mb-1.5">
            Min Bathrooms
          </label>
          <select
            id="flt-bath"
            value={bathrooms}
            onChange={(e) => applyFilterUrl({ bathrooms: e.target.value })}
            className="w-full h-10 px-2.5 text-sm bg-white border border-[#E2E7EC] rounded-md focus:border-[#102B46] outline-none"
          >
            <option value="">Any</option>
            <option value="1">1+</option>
            <option value="2">2+</option>
            <option value="3">3+</option>
            <option value="4">4+</option>
            <option value="5">5+</option>
          </select>
        </div>
      </div>

      <label className="flex items-center gap-2.5 text-sm text-[#263746] cursor-pointer pt-1">
        <input
          type="checkbox"
          checked={featuredOnly}
          onChange={(e) => applyFilterUrl({ featured: e.target.checked ? 'true' : '' })}
          className="w-4 h-4 accent-[#102B46]"
        />
        Featured properties only
      </label>

      <button
        type="button"
        onClick={resetFilters}
        className="w-full h-10 inline-flex items-center justify-center gap-2 text-xs font-medium text-[#5A6B7B] hover:text-[#102B46] border border-[#E2E7EC] rounded-md hover:border-[#102B46]/40 transition-colors cursor-pointer"
      >
        <RotateCcw className="w-3.5 h-3.5" />
        Reset All Filters
      </button>
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-8 py-8 sm:py-12 lg:py-16">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 sm:pb-8 border-b border-[#E2E7EC]">
        <div>
          <p className="text-xs font-semibold text-[#8F6F2E] tracking-wide mb-2">
            Americh Co. Ltd Catalogue
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-semibold text-[#102B46]">
            Properties in Ghana
          </h1>
          <p className="mt-2 text-sm text-[#5A6B7B] max-w-xl">
            Filter published residential, commercial, land, and rental listings. Demonstration items are clearly marked as sample listings.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 sm:gap-3 w-full md:w-auto">
          <button
            type="button"
            onClick={() => setMobileFiltersOpen(true)}
            className="lg:hidden flex-1 sm:flex-none inline-flex items-center justify-center gap-2 h-10 px-4 text-sm font-medium text-[#102B46] border border-[#E2E7EC] rounded-md"
          >
            <SlidersHorizontal className="w-4 h-4" />
            Filters
          </button>
          <label htmlFor="sort-select" className="sr-only">
            Sort listings
          </label>
          <select
            id="sort-select"
            value={sort}
            onChange={(e) => applyFilterUrl({ sort: e.target.value })}
            className="flex-1 sm:flex-none h-10 px-3 text-sm bg-white text-[#102B46] border border-[#E2E7EC] rounded-md focus:border-[#102B46] outline-none"
          >
            <option value="newest">Sort: Newest</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
          </select>
        </div>
      </div>

      {/* Category quick bar */}
      <div className="flex items-center gap-2 overflow-x-auto py-5 border-b border-[#E2E7EC]">
        {CATEGORIES.map((c) => (
          <button
            key={c}
            type="button"
            onClick={() => applyFilterUrl({ category: c })}
            className={`px-4 py-2 text-xs font-medium rounded-md whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
              category === c
                ? 'bg-[#102B46] text-white'
                : 'bg-[#F4F6F8] text-[#5A6B7B] hover:text-[#102B46]'
            }`}
          >
            {c === 'All' ? 'All Properties' : c}
          </button>
        ))}
        <span className="ml-auto text-xs text-[#5A6B7B] whitespace-nowrap pl-4 tabular-nums">
          {loading ? 'Loading...' : `${total} ${total === 1 ? 'listing' : 'listings'}`}
        </span>
      </div>

      <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Desktop Sidebar Filters */}
        <aside className="hidden lg:block lg:col-span-3">
          <div className="sticky top-24 bg-[#F4F6F8]/60 border border-[#E2E7EC] rounded-xl p-5">
            <h2 className="font-sans text-sm font-semibold text-[#102B46] mb-4">
              Refine Search
            </h2>
            {FilterControls}
          </div>
        </aside>

        {/* Results Grid */}
        <div className="lg:col-span-9">
          {error && (
            <div className="p-4 mb-6 border border-red-200 bg-red-50 text-red-800 rounded-md text-sm">
              {error}
            </div>
          )}

          {loading ? (
            <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:gap-5">
              {[1, 2, 3, 4, 5, 6].map((n) => (
                <div key={n} className="border border-[#E2E7EC] rounded-lg overflow-hidden animate-pulse">
                  <div className="aspect-[4/3] bg-[#F4F6F8]" />
                  <div className="p-2 sm:p-4 space-y-2">
                    <div className="h-3 w-12 sm:w-20 bg-[#F4F6F8] rounded" />
                    <div className="h-3 w-full bg-[#F4F6F8] rounded" />
                    <div className="h-2.5 w-3/4 bg-[#F4F6F8] rounded" />
                  </div>
                </div>
              ))}
            </div>
          ) : items.length === 0 ? (
            <div className="border border-[#E2E7EC] rounded-xl p-12 text-center bg-[#F4F6F8]/40">
              <Building2 className="w-10 h-10 text-[#C5A15A] mx-auto mb-3" />
              <h2 className="font-serif text-2xl font-semibold text-[#102B46]">
                No matching properties found
              </h2>
              <p className="mt-2 text-sm text-[#5A6B7B] max-w-md mx-auto">
                Try broadening your price range, location, or category filter to explore available listings.
              </p>
              <button
                type="button"
                onClick={resetFilters}
                className="mt-6 inline-flex items-center gap-2 px-5 py-2.5 bg-[#102B46] text-white text-sm font-medium rounded-md hover:bg-[#193E63] cursor-pointer"
              >
                Clear All Filters
              </button>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:gap-5">
                {items.map((property, idx) => (
                  <PropertyCard
                    key={property.id}
                    property={property}
                    priority={idx < 4}
                    sizes="(max-width: 1023px) 48vw, 31vw"
                  />
                ))}
              </div>

              {totalPages > 1 && (
                <div className="mt-8 sm:mt-10 flex flex-wrap items-center justify-center gap-2.5 sm:gap-3">
                  <button
                    type="button"
                    disabled={page <= 1}
                    onClick={() => applyFilterUrl({ page: page - 1 })}
                    className="inline-flex items-center gap-1 px-3.5 sm:px-4 py-2 text-xs sm:text-sm border border-[#E2E7EC] rounded-md text-[#102B46] disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
                  >
                    <ChevronLeft className="w-4 h-4" />
                    Previous
                  </button>
                  <span className="text-xs sm:text-sm text-[#5A6B7B] tabular-nums px-2">
                    Page {page} of {totalPages}
                  </span>
                  <button
                    type="button"
                    disabled={page >= totalPages}
                    onClick={() => applyFilterUrl({ page: page + 1 })}
                    className="inline-flex items-center gap-1 px-3.5 sm:px-4 py-2 text-xs sm:text-sm border border-[#E2E7EC] rounded-md text-[#102B46] disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
                  >
                    Next
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* Mobile Filter Drawer */}
      {mobileFiltersOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="absolute inset-0 bg-[#0B1E32]/50"
            onClick={() => setMobileFiltersOpen(false)}
          />
          <div className="relative ml-auto w-full max-w-sm bg-white h-full overflow-y-auto p-6 shadow-xl">
            <div className="flex items-center justify-between mb-6 pb-4 border-b border-[#E2E7EC]">
              <h2 className="font-serif text-xl font-semibold text-[#102B46]">Filter Properties</h2>
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                className="p-2 text-[#5A6B7B] hover:text-[#102B46]"
                aria-label="Close filters"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            {FilterControls}
            <button
              type="button"
              onClick={() => setMobileFiltersOpen(false)}
              className="mt-6 w-full h-11 bg-[#102B46] text-white text-sm font-medium rounded-md"
            >
              Show {total} Results
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
