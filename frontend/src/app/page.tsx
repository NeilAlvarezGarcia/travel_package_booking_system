'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { fetchPackages, Package, PackagesResponse } from '@/lib/api';

function PackageCard({ pkg }: { pkg: Package }) {
  const availabilityStatus = () => {
    if (pkg.availability === 0) return { text: 'Sold Out', class: 'badge-error' };
    if (pkg.availability <= 5) return { text: `Only ${pkg.availability} left`, class: 'badge-warning' };
    return { text: `${pkg.availability} available`, class: 'badge-success' };
  };

  const status = availabilityStatus();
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
  const [cachedAt, setCachedAt] = useState<string | null>(null);
  const [isCached, setIsCached] = useState(false);

  useEffect(() => {
    loadPackages();
  }, []);

  async function loadPackages() {
    try {
      setLoading(true);
      const result: PackagesResponse = await fetchPackages();
      setPackages(result.data);
      setCachedAt(result.cachedAt || null);
      setIsCached(result.cached);
    } catch (err) {
      setError('Failed to load packages. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-bold sm:text-2xl">Available Packages</h2>
          {cachedAt && (
            <p className="mt-1 text-xs text-slate-500 sm:text-sm">
              {isCached ? '📦 From cache' : '🔄 Fresh data'} • Last updated: {new Date(cachedAt).toLocaleTimeString()}
            </p>
          )}
        </div>
        <button onClick={loadPackages} className="btn-secondary self-start sm:self-auto" disabled={loading}>
          {loading ? 'Loading...' : 'Refresh'}
        </button>
      </div>

      {error && (
        <div className="mb-4 rounded-lg bg-red-100 p-4 text-sm text-red-800 sm:text-base">{error}</div>
      )}

      {loading ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-6 xl:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <SkeletonCard key={i} />
          ))}
        </div>
      ) : packages.length === 0 ? (
        <div className="px-4 py-16 text-center text-slate-500 sm:py-24">
          <h2 className="mb-2 text-xl font-semibold sm:text-2xl">No packages available</h2>
          <p>Check back later for new travel packages.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-6 xl:grid-cols-3">
          {packages.map((pkg) => (
            <PackageCard key={pkg.id} pkg={pkg} />
          ))}
        </div>
      )}
    </div>
  );
}
