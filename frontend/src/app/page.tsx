'use client';

import { useEffect, useMemo, useState, type ReactNode } from 'react';
import Link from 'next/link';
import { fetchPackages, Package, PackagesResponse } from '@/lib/api';

type AvailabilityKey = 'available' | 'selling-fast' | 'sold-out';
type StatusFilter = 'all' | AvailabilityKey;

function packageStatus(pkg: Package): { key: AvailabilityKey; text: string; class: string } {
  if (pkg.availability === 0) return { key: 'sold-out', text: 'Sold Out', class: 'badge-error' };
  if (pkg.availability <= 5) return { key: 'selling-fast', text: `Only ${pkg.availability} left`, class: 'badge-warning' };
  return { key: 'available', text: `${pkg.availability} available`, class: 'badge-success' };
}

const STATUS_FILTERS: { value: StatusFilter; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'available', label: 'Available' },
  { value: 'selling-fast', label: 'Selling fast' },
  { value: 'sold-out', label: 'Sold out' },
];

function FilterTag({ active, onClick, children }: { active: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={`inline-flex shrink-0 items-center whitespace-nowrap rounded-full border px-3 py-1.5 text-xs font-medium transition-colors sm:text-sm ${
        active
          ? 'border-primary bg-primary text-white'
          : 'border-slate-200 bg-white text-slate-600 hover:border-primary hover:text-primary'
      }`}
    >
      {children}
    </button>
  );
}

function PackageCard({ pkg }: { pkg: Package }) {
  const status = packageStatus(pkg);
  const totalPrice = pkg.items.reduce((sum, item) => sum + item.price * item.quantity, 0) + pkg.base_price;

  return (
    <Link href={`/packages/${pkg.id}`} className="block no-underline">
      <div className="card flex h-full cursor-pointer flex-col">
        <div className="mb-2 flex items-start justify-between gap-3">
          <h3 className="text-base font-semibold leading-snug sm:text-lg">{pkg.name}</h3>
          <span className={`badge ${status.class}`}>{status.text}</span>
        </div>
        <p className="mb-4 line-clamp-3 text-sm text-slate-500">{pkg.description}</p>
        <div className="mt-auto grid grid-cols-3 gap-2 text-xs sm:text-sm">
          <div>
            <span className="text-slate-500">Duration</span>
            <p className="font-medium">{pkg.duration_days} days</p>
          </div>
          <div>
            <span className="text-slate-500">Dates</span>
            <p className="font-medium">
              {new Date(pkg.start_date).toLocaleDateString()} - {new Date(pkg.end_date).toLocaleDateString()}
            </p>
          </div>
          <div>
            <span className="text-slate-500">Price</span>
            <p className="font-medium text-primary">${totalPrice.toFixed(2)}</p>
          </div>
        </div>
        {pkg.flights.length > 0 && (
          <div className="mt-3 text-xs text-slate-500">
            {pkg.flights[0].origin} → {pkg.flights[0].destination} • {pkg.flights[0].airline}
          </div>
        )}
      </div>
    </Link>
  );
}

function SkeletonCard() {
  return (
    <div className="card">
      <div className="mb-2 h-6 w-3/5 animate-pulse rounded-lg bg-slate-200" />
      <div className="mb-4 h-4 w-full animate-pulse rounded-lg bg-slate-200" />
      <div className="grid grid-cols-3 gap-2">
        <div className="h-10 animate-pulse rounded-lg bg-slate-200" />
        <div className="h-10 animate-pulse rounded-lg bg-slate-200" />
        <div className="h-10 animate-pulse rounded-lg bg-slate-200" />
      </div>
    </div>
  );
}

export default function HomePage() {
  const [packages, setPackages] = useState<Package[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<string | null>(null);
  const [isCached, setIsCached] = useState(false);
  const [query, setQuery] = useState('');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [destination, setDestination] = useState<string | null>(null);

  useEffect(() => {
    loadPackages();
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => setSearch(query.trim().toLowerCase()), 300);
    return () => clearTimeout(timer);
  }, [query]);

  async function loadPackages() {
    try {
      setLoading(true);
      const result: PackagesResponse = await fetchPackages();
      setPackages(result.data);
      setIsCached(result.cached);
      setLastUpdated(result.cachedAt || new Date().toISOString());
    } catch (err) {
      setError('Failed to load packages. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  const destinations = useMemo(() => {
    const set = new Set<string>();
    packages.forEach((pkg) => {
      const dest = pkg.flights[0]?.destination;
      if (dest) set.add(dest);
    });
    return Array.from(set).sort();
  }, [packages]);

  const filteredPackages = useMemo(() => {
    return packages.filter((pkg) => {
      if (statusFilter !== 'all' && packageStatus(pkg).key !== statusFilter) return false;
      if (destination && pkg.flights[0]?.destination !== destination) return false;
      if (!search) return true;
      const haystack = [
        pkg.name,
        pkg.description,
        pkg.flights.map((f) => `${f.origin} ${f.destination} ${f.airline} ${f.flight_number}`).join(' '),
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(search);
    });
  }, [packages, search, statusFilter, destination]);

  const hasActiveFilters = search !== '' || statusFilter !== 'all' || destination !== null;

  function clearFilters() {
    setQuery('');
    setSearch('');
    setStatusFilter('all');
    setDestination(null);
  }

  return (
    <div>
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-bold sm:text-2xl">Available Packages</h2>
          {lastUpdated && (
            <p className="mt-1 text-xs text-slate-500 sm:text-sm">
              {isCached ? '📦 From cache' : '🔄 Fresh data'} • Last updated: {new Date(lastUpdated).toLocaleTimeString()}
            </p>
          )}
        </div>
        <button onClick={loadPackages} className="btn-secondary self-start sm:self-auto" disabled={loading}>
          {loading ? 'Loading...' : 'Refresh'}
        </button>
      </div>

      <form role="search" onSubmit={(e) => e.preventDefault()} className="mb-4">
        <label htmlFor="package-search" className="sr-only">
          Search packages
        </label>
        <div className="relative">
          <svg
            className="pointer-events-none absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
            aria-hidden
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-4.35-4.35M17 11a6 6 0 11-12 0 6 6 0 0112 0z" />
          </svg>
          <input
            id="package-search"
            type="search"
            className="input pl-10 pr-10"
            placeholder="Search by name, destination, or airline..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            autoComplete="off"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Clear search"
              className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-600"
            >
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden>
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          )}
        </div>
      </form>

      <div className="mb-4 flex flex-wrap items-center gap-2">
        {STATUS_FILTERS.map((filter) => (
          <FilterTag
            key={filter.value}
            active={statusFilter === filter.value}
            onClick={() => setStatusFilter(filter.value)}
          >
            {filter.label}
          </FilterTag>
        ))}
        {destinations.length > 0 && (
          <span className="mx-1 hidden h-5 w-px bg-slate-200 sm:inline-block" aria-hidden />
        )}
        {destinations.map((dest) => (
          <FilterTag
            key={dest}
            active={destination === dest}
            onClick={() => setDestination(destination === dest ? null : dest)}
          >
            {dest}
          </FilterTag>
        ))}
      </div>

      {!loading && !error && (
        <p aria-live="polite" className="mb-4 text-sm text-slate-500">
          Showing {filteredPackages.length} of {packages.length} packages
        </p>
      )}

      {error && (
        <div className="mb-4 rounded-lg bg-red-100 p-4 text-sm text-red-800 sm:text-base">{error}</div>
      )}

      {loading ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-6 xl:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <SkeletonCard key={i} />
          ))}
        </div>
      ) : !error && filteredPackages.length === 0 ? (
        <div className="px-4 py-16 text-center text-slate-500 sm:py-24">
          {hasActiveFilters ? (
            <>
              <h2 className="mb-2 text-xl font-semibold sm:text-2xl">No packages match your filters</h2>
              <p>Try a different search term or clear the filters.</p>
              <button onClick={clearFilters} className="btn-secondary mt-4">
                Clear filters
              </button>
            </>
          ) : (
            <>
              <h2 className="mb-2 text-xl font-semibold sm:text-2xl">No packages available</h2>
              <p>Check back later for new travel packages.</p>
            </>
          )}
        </div>
      ) : (
        !error && (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-6 xl:grid-cols-3">
            {filteredPackages.map((pkg) => (
              <PackageCard key={pkg.id} pkg={pkg} />
            ))}
          </div>
        )
      )}
    </div>
  );
}
